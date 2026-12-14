import { describe, expect, it, vi } from "vitest";
import { handleTurn, isRepeatedAck, OUT_OF_AREA_SHORT, sanitizeReply, type Deps, type TurnResult } from "./handler";
import { detectGas, GAS_WARNING } from "./gas";
import { shouldStartFresh } from "./session";
import { applyUpdates, computeStep, initialState, nextField } from "./state";
import { centralToDate, generateSlots } from "@/lib/ghl/slots";

const slots = generateSlots(centralToDate(2025, 6, 2, 7), 7);

function makeDeps(llm: Deps["llm"]) {
  const createLead = vi.fn(async () => ({ ok: true, contactId: "c1", opportunityId: "o1" }));
  const bookLeadSlot = vi.fn(async (a: { slotStart: string }) => ({ ok: true, slot: slots.find((s) => s.start === a.slotStart) }));
  const deps: Deps = {
    llm,
    leads: {
      createLead,
      bookLeadSlot: bookLeadSlot as unknown as Deps["leads"]["bookLeadSlot"],
      getOpenSlots: async () => slots,
      addLeadNote: async () => {},
    },
  };
  return { deps, createLead, bookLeadSlot };
}

const json = (o: object) => JSON.stringify(o);
const noLlm = async () => {
  throw new Error("llm down");
};

async function say(deps: Deps, prev: TurnResult | null, message: string, extra: object = {}) {
  return handleTurn({ message, mode: "normal", state: prev?.state, history: [], ...extra }, deps);
}

describe("gas rule", () => {
  it("detects gas smells and ignores clear denials", () => {
    expect(detectGas("I smell gas in the kitchen")).toBe(true);
    expect(detectGas("there is a gas leak by the furnace")).toBe(true);
    expect(detectGas("smells like rotten eggs")).toBe(true);
    expect(detectGas("not sure if I smell gas")).toBe(true);
    expect(detectGas("no gas smell, just no heat")).toBe(false);
    expect(detectGas("my AC is broken")).toBe(false);
  });

  it("always sends the fixed warning and marks an emergency, even if the model fails", async () => {
    const { deps } = makeDeps(noLlm);
    const r = await say(deps, null, "I smell gas near my water heater");
    expect(r.reply).toContain(GAS_WARNING);
    expect(r.reply).toMatch(/leave the home/i);
    expect(r.reply).toMatch(/911/);
    expect(r.state.gas).toBe(true);
    expect(r.state.emergency).toBe(true);
  });

  it("does not let the model replace or contradict the warning", async () => {
    const { deps } = makeDeps(async () => json({ reply: "Stay calm, it is probably fine.", updates: { emergency: false }, action: "none" }));
    const r = await say(deps, null, "gas smell in the basement");
    expect(r.reply).toContain(GAS_WARNING);
    expect(r.reply).not.toContain("probably fine");
    expect(r.state.emergency).toBe(true);
  });

  it("repeats the warning every time gas is mentioned and still offers to book", async () => {
    const { deps } = makeDeps(noLlm);
    const a = await say(deps, null, "I smell gas");
    const b = await say(deps, a, "still smells like gas");
    expect(a.reply).toMatch(/book/i);
    expect(b.reply).toContain(GAS_WARNING);
  });
});

describe("state machine", () => {
  it("walks the fields in order", () => {
    let s = initialState("normal");
    expect(nextField(s)).toBe("issue");
    s = { ...s, issue: "AC warm", trade: "hvac" };
    expect(nextField(s)).toBe("emergency");
    s = { ...s, emergency: false };
    expect(nextField(s)).toBe("zip");
    s = { ...s, zip: "75024", inArea: true };
    expect(computeStep({ ...s })).toBe("contact");
    s = { ...s, name: "Sam", phone: "+12145550101", email: "s@x.com" };
    expect(nextField(s)).toBe("slot");
    expect(computeStep(s)).toBe("slots");
    s = { ...s, chosenSlot: slots[0].start };
    expect(computeStep(s)).toBe("confirm");
    expect(computeStep({ ...s, booked: true })).toBe("done");
    expect(computeStep({ ...s, inArea: false })).toBe("closed");
  });

  it("emergency mode still asks the emergency question", () => {
    expect(initialState("emergency").emergency).toBeUndefined();
  });

  it("drops invalid model updates and unsafe overrides", () => {
    const s = applyUpdates(initialState("normal"), { zip: "123", email: "nope", phone: "12", trade: "roofing", name: "Sam" });
    expect(s.zip).toBeUndefined();
    expect(s.email).toBeUndefined();
    expect(s.phone).toBeUndefined();
    expect(s.trade).toBeUndefined();
    expect(s.name).toBe("Sam");
    const e = applyUpdates({ ...initialState("normal") }, { emergency: true, handoff: true });
    expect(e.emergency).toBeUndefined();
    expect(e.handoff).toBeUndefined();
  });
});

describe("reply rules", () => {
  it("blocks unpublished prices and strips questions", () => {
    expect(sanitizeReply("That repair is usually $450.")).toBe("");
    expect(sanitizeReply("The visit starts at $89.")).toBe("The visit starts at $89.");
    expect(sanitizeReply("Sorry to hear that. What is your ZIP?")).toBe("Sorry to hear that.");
  });
});

describe("full booking conversation", () => {
  it("collects details, offers slots, books and confirms", async () => {
    const script = [
      { reply: "Sorry to hear that.", updates: { issue: "AC blowing warm air", trade: "hvac" } },
      { reply: "Okay.", updates: { emergency: false } },
      { reply: "Thanks.", updates: { zip: "75024" } },
      { reply: "Nice to meet you.", updates: { name: "Sam" } },
      { reply: "Got it.", updates: { phone: "214-555-0101" } },
      { reply: "Thanks.", updates: { email: "sam@example.com" } },
    ];
    let i = 0;
    const { deps, createLead, bookLeadSlot } = makeDeps(async () => json({ ...script[i++], action: "none" }));

    let r = await say(deps, null, "my ac is blowing warm air");
    expect(r.reply).toMatch(/urgent/i);
    r = await say(deps, r, "no not urgent");
    expect(r.reply).toMatch(/ZIP/);
    r = await say(deps, r, "75024");
    expect(r.state.inArea).toBe(true);
    expect(r.reply).toMatch(/first name/i);
    r = await say(deps, r, "Sam");
    r = await say(deps, r, "214-555-0101");
    expect(r.state.phone).toBe("+12145550101");
    r = await say(deps, r, "sam@example.com");
    expect(createLead).toHaveBeenCalledTimes(1);
    expect(r.step).toBe("slots");
    expect(r.slots).toHaveLength(3);

    const pick = r.slots![1];
    r = await say(deps, r, pick.label, { slotStart: pick.start });
    expect(bookLeadSlot).toHaveBeenCalledTimes(1);
    expect(r.step).toBe("done");
    expect(r.done).toBe(true);
    expect(r.reply).toContain("Diagnostic visit from $89");
    expect(r.reply).toMatch(/technician will confirm/i);
    expect(r.reply).toContain(pick.label);
  });

  it("continues with scripted replies when the model returns invalid JSON twice", async () => {
    const llm = vi.fn(async () => "not json at all");
    const { deps } = makeDeps(llm);
    const r = await say(deps, null, "my toilet is clogged");
    expect(llm).toHaveBeenCalledTimes(2); // one retry
    expect(r.state.trade).toBe("plumbing");
    expect(r.reply).toMatch(/urgent/i);
  });

  it("ends politely when the ZIP is outside the area, then accepts a corrected ZIP", async () => {
    const { deps } = makeDeps(noLlm);
    let r = await say(deps, null, "AC is broken", { mode: "emergency" });
    r = await say(deps, r, "my zip is 90210");
    expect(r.state.inArea).toBe(false);
    expect(r.step).toBe("closed");
    expect(r.reply).toMatch(/outside our service area/i);
    r = await say(deps, r, "sorry, 75034");
    expect(r.state.inArea).toBe(true);
    expect(r.step).toBe("emergency");
  });

  it("captures contact details for a human handoff without booking", async () => {
    const { deps, createLead, bookLeadSlot } = makeDeps(noLlm);
    let r = await say(deps, null, "I want to talk to a real person");
    expect(r.state.handoff).toBe(true);
    r = await say(deps, r, "75024");
    r = await say(deps, r, "Sam");
    r = await say(deps, r, "214-555-0101");
    r = await say(deps, r, "sam@example.com");
    expect(createLead).toHaveBeenCalledTimes(1);
    expect(bookLeadSlot).not.toHaveBeenCalled();
    expect(r.step).toBe("done");
    expect(r.reply).toMatch(/team will reach out/i);
  });

  it("stops after 40 turns", async () => {
    const { deps } = makeDeps(noLlm);
    const r = await handleTurn({ message: "hello", mode: "normal", state: { ...initialState("normal"), turns: 40 } }, deps);
    expect(r.done).toBe(true);
    expect(r.reply).toMatch(/limit/i);
  });
});

describe("booking flow fixes", () => {
  const book = async (deps: Deps, msgs: string[], first = "Hi, my kitchen sink drain is slow. Can someone come this week?") => {
    let r = await say(deps, null, first);
    for (const m of msgs) r = await say(deps, r, m);
    return r;
  };

  it("asks the emergency question first and does not treat 'can someone come' as a handoff", async () => {
    const { deps } = makeDeps(noLlm);
    const r = await say(deps, null, "Hi, my kitchen sink drain is slow. Can someone come this week?");
    expect(r.state.handoff).toBeUndefined();
    expect(r.step).toBe("emergency");
    expect(r.reply).toMatch(/urgent/i);
  });

  it("offers slots after contact details on the non-urgent path, then books", async () => {
    const { deps, createLead, bookLeadSlot } = makeDeps(noLlm);
    let r = await book(deps, ["No, not an emergency", "75024", "Mike", "214-555-0101", "mike@example.com"]);
    expect(r.state.emergency).toBe(false);
    expect(r.step).toBe("slots");
    expect(r.slots).toHaveLength(3);
    expect(r.reply).not.toMatch(/urgent|reach out/i);
    expect(createLead).toHaveBeenCalledTimes(1);
    const pick = r.slots![0];
    r = await say(deps, r, pick.label, { slotStart: pick.start });
    expect(bookLeadSlot).toHaveBeenCalledTimes(1);
    expect(r.done).toBe(true);
    expect(r.reply).toContain(pick.label);
    expect(r.reply).not.toMatch(/urgent/i);
  });

  it("records an emergency answer given out of order and moves on", async () => {
    const { deps } = makeDeps(noLlm);
    let r = await say(deps, null, "My AC stopped cooling, can someone come tomorrow?", { mode: "emergency" });
    r = await say(deps, r, "75024");
    expect(r.state.zip).toBe("75024");
    r = await say(deps, r, "Not an emergency, just warm inside");
    expect(r.state.emergency).toBe(false);
    expect(r.state.name).toBeUndefined();
    expect(r.reply).toMatch(/first name/i);
    expect(r.reply).not.toMatch(/5-digit|doesn't look right/i);
  });

  it("never lets the model set urgency or end the flow with a handoff action", async () => {
    const { deps } = makeDeps(async () => json({ reply: "Okay.", updates: { emergency: true, handoff: true }, action: "handoff" }));
    const r = await say(deps, null, "my sink drain is slow");
    expect(r.state.emergency).toBeUndefined();
    expect(r.state.handoff).toBeUndefined();
    expect(r.step).toBe("emergency");
  });

  it("removes false promises from the model reply", () => {
    expect(sanitizeReply("I'll connect you with one of our team members right away.")).toBe("");
    expect(sanitizeReply("Our team will reach out soon. Sorry about the drain.")).toBe("Sorry about the drain.");
  });

  it("sends one closing message, not the model reply plus the scripted one", async () => {
    const { deps } = makeDeps(async () => json({ reply: "Thanks, Sam. You are booked.", updates: {}, action: "none" }));
    let r = await book(deps, ["no", "75024", "Sam", "214-555-0101", "sam@example.com"], "my toilet is clogged");
    const pick = r.slots![0];
    r = await say(deps, r, pick.label, { slotStart: pick.start });
    expect(r.reply.startsWith("You are all set")).toBe(true);
    expect(r.reply.match(/Thanks/g)).toBeNull();
  });
});

describe("natural slot choice, multi-field messages, gas and name", () => {
  const NOW = centralToDate(2025, 6, 2, 7); // Monday 7 AM Central, same clock as `slots`
  const reachSlots = async (deps: Deps) => {
    let r = await say(deps, null, "my sink drain is slow");
    r = await say(deps, r, "no not urgent");
    r = await say(deps, r, "75024");
    r = await say(deps, r, "Mike");
    r = await say(deps, r, "214-555-0188");
    r = await say(deps, r, "mike@example.com", { now: NOW });
    return r;
  };

  it("books the single slot that matches 'Tuesday morning' style text", async () => {
    const { deps, bookLeadSlot } = makeDeps(noLlm);
    let r = await reachSlots(deps);
    expect(r.step).toBe("slots");
    const o = r.slots![0];
    const day = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "long" }).format(new Date(o.start));
    const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(new Date(o.start)));
    r = await say(deps, r, `${day} ${hour < 12 ? "morning" : "afternoon"} works for me`, { now: NOW });
    expect(r.step).toBe("done");
    expect(r.reply).toContain(o.label);
    expect(bookLeadSlot).toHaveBeenCalledTimes(1);
  });

  it("matches single, ambiguous and unknown text against offered slots", async () => {
    const { matchOffered } = await import("./slotMatch");
    const offered = generateSlots(NOW, 7).slice(0, 3);
    expect(matchOffered(offered, "the first one", NOW)).toEqual([offered[0]]);
    expect(matchOffered(offered, "2", NOW)).toEqual([offered[1]]);
    expect(matchOffered(offered, offered[2].label, NOW)).toEqual([offered[2]]);
    expect(matchOffered(offered, "banana", NOW)).toBeNull();
    const many = generateSlots(NOW, 7);
    const monday = matchOffered(many, "monday", NOW)!;
    expect(monday.length).toBeGreaterThan(1);
    expect(monday.every((s) => /^Mon/.test(s.label))).toBe(true);
    const monAm = matchOffered(many, "Monday morning", NOW)!;
    expect(monAm.every((s) => /^Mon/.test(s.label))).toBe(true);
    expect(matchOffered(many, "tomorrow", NOW)!.every((s) => /^Tue/.test(s.label))).toBe(true);
    const single = matchOffered(many, "Tuesday 8 to 10", NOW)!;
    expect(single).toHaveLength(1);
    expect(single[0].label).toMatch(/^Tue.*8/);
  });

  it("confirms one matching slot and asks a short question when several match", async () => {
    const { deps } = makeDeps(noLlm);
    const base = await reachSlots(deps);
    const offered = base.state.offered!;
    const dayOf = (l: string) => l.slice(0, 3);
    const first = offered[0];
    const sameDay = offered.filter((o) => dayOf(o.label) === dayOf(first.label));
    // Ambiguous: the day shared by several offered slots.
    if (sameDay.length > 1 && sameDay.length < offered.length) {
      const amb = await say(deps, base, first.label.slice(0, 3), { now: NOW });
      expect(amb.reply).toMatch(/Which would you prefer/);
      expect(amb.slots).toHaveLength(sameDay.length);
      expect(amb.step).toBe("slots");
    }
    // Single: ordinal.
    const one = await say(deps, base, "the second one please", { now: NOW });
    expect(one.step).toBe("done");
    expect(one.reply).toContain(offered[1].label);
    // Nothing matches: full list again.
    const none = await say(deps, base, "whenever honestly", { now: NOW });
    expect(none.reply).toMatch(/pick one of these/i);
    expect(none.slots).toHaveLength(offered.length);
  });

  it("fills several fields from one message and skips answered questions", async () => {
    const { deps, createLead } = makeDeps(noLlm);
    let r = await say(deps, null, "water heater is banging and lukewarm");
    r = await say(deps, r, "no its not urgent");
    r = await say(deps, r, "I'm Mike, 214-555-0188, mike@example.com, ZIP 75024", { now: NOW });
    expect(r.state.name).toBe("Mike");
    expect(r.state.phone).toBe("+12145550188");
    expect(r.state.email).toBe("mike@example.com");
    expect(r.state.zip).toBe("75024");
    expect(createLead).toHaveBeenCalledTimes(1);
    expect(r.step).toBe("slots");
    expect(r.slots).toHaveLength(3);
  });

  it("uses model updates for several fields at once", async () => {
    const { deps } = makeDeps(async () =>
      json({ reply: "Nice to meet you, Sarah.", updates: { name: "Sarah", phone: "214-555-0177", zip: "75024", email: "s@example.com" }, action: "none" }),
    );
    let r = await say(deps, null, "my AC is warm");
    r = await say(deps, r, "no");
    r = await say(deps, r, "whatever details");
    expect(r.state.name).toBe("Sarah");
    expect(r.state.zip).toBe("75024");
    expect(r.step).toBe("slots");
  });

  it("keeps one short model acknowledgment before the scripted question", async () => {
    const { deps } = makeDeps(async () => json({ reply: "Sorry about the noisy water heater. That sounds stressful.", updates: {}, action: "none" }));
    const r = await say(deps, null, "my water heater is banging");
    expect(r.reply.startsWith("Sorry about the noisy water heater.")).toBe(true);
    expect(r.reply).not.toContain("stressful");
    expect(r.reply).toMatch(/urgent/i);
  });

  it("a gas message gets only the safety text, never a slot list or booking prompt", async () => {
    const { deps } = makeDeps(noLlm);
    let r = await reachSlots(deps);
    expect(r.slots).toBeDefined();
    r = await say(deps, r, "wait, now I smell gas", { now: NOW });
    expect(r.reply).toContain(GAS_WARNING);
    expect(r.slots).toBeUndefined();
    expect(r.reply).not.toMatch(/open times|which one works|ZIP code|phone number|email address/i);
    expect(r.reply.endsWith("booked for you.")).toBe(true);
  });

  it("keeps the name given while the emergency question is pending", async () => {
    const { deps } = makeDeps(noLlm);
    let r = await say(deps, null, "my AC stopped cooling");
    expect(r.step).toBe("emergency");
    r = await say(deps, r, "Sarah");
    expect(r.state.name).toBe("Sarah");
    expect(r.step).toBe("emergency");
    r = await say(deps, r, "not an emergency");
    r = await say(deps, r, "75024");
    expect(r.reply).toMatch(/phone/i);
  });
});

describe("chat sessions", () => {
  it("starts a fresh chat when the trigger mode changes or the chat is finished", () => {
    expect(shouldStartFresh({ mode: "normal", done: false }, "emergency")).toBe(true);
    expect(shouldStartFresh({ mode: "emergency", done: false }, "normal")).toBe(true);
    expect(shouldStartFresh({ mode: "normal", done: true }, "normal")).toBe(true);
    expect(shouldStartFresh({ mode: "normal", done: false }, "normal")).toBe(false);
  });
});

describe("out-of-area ZIP and repeated acknowledgments", () => {
  it("accepts 75093 (Plano) from 'ZIP is 75093, name Ali'", async () => {
    const { deps } = makeDeps(noLlm);
    let r = await say(deps, null, "hey my AC is blowing warm air since yesterday");
    r = await say(deps, r, "nah not urgent, we have fans");
    r = await say(deps, r, "ZIP is 75093, name Ali");
    expect(r.state.inArea).toBe(true);
    expect(r.state.name).toBe("Ali");
    expect(r.reply).toMatch(/phone/i);
  });

  it("explains once, then stays short, keeps details and resumes on a corrected ZIP", async () => {
    const { deps, createLead } = makeDeps(noLlm);
    let r = await say(deps, null, "my sink is leaking");
    r = await say(deps, r, "no");
    r = await say(deps, r, "I'm Sam, 214-555-0101, sam@example.com, ZIP 76102");
    expect(r.state.inArea).toBe(false);
    expect(r.reply).toMatch(/outside our service area/i);
    expect(createLead).not.toHaveBeenCalled();
    r = await say(deps, r, "can you still come?");
    expect(r.reply).toBe(OUT_OF_AREA_SHORT);
    r = await say(deps, r, "please?");
    expect(r.reply).toBe(OUT_OF_AREA_SHORT);
    expect(r.state.name).toBe("Sam");
    r = await say(deps, r, "sorry, it is 75024");
    expect(r.state.inArea).toBe(true);
    expect(createLead).toHaveBeenCalledTimes(1);
    expect(r.step).toBe("slots");
    expect(r.slots).toHaveLength(3);
  });

  it("detects repeated or near-identical acknowledgments", () => {
    const prev = [{ role: "assistant" as const, content: "I'm sorry to hear that your AC is blowing warm air. What is your ZIP code?" }];
    expect(isRepeatedAck("I'm sorry to hear that your AC is blowing warm air.", prev)).toBe(true);
    expect(isRepeatedAck("Sorry to hear your AC is blowing warm air.", prev)).toBe(true);
    expect(isRepeatedAck("Thanks, that helps.", prev)).toBe(false);
  });

  it("drops a model acknowledgment that repeats the previous one", async () => {
    const { deps } = makeDeps(async () => json({ reply: "I'm sorry to hear that your AC is blowing warm air.", updates: {}, action: "none" }));
    const first = await say(deps, null, "my AC is blowing warm air");
    expect(first.reply.startsWith("I'm sorry to hear")).toBe(true);
    const second = await handleTurn(
      { message: "no not urgent", mode: "normal", state: first.state, history: [{ role: "user", content: "my AC is blowing warm air" }, { role: "assistant", content: first.reply }] },
      deps,
    );
    expect(second.reply).not.toMatch(/sorry to hear/i);
    expect(second.reply).toMatch(/ZIP/);
  });
});

