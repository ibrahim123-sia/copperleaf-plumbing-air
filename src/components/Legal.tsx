import { PageHero, Section } from "./sections";

export function LegalPage({ title, intro, blocks }: { title: string; intro: string; blocks: { h: string; p: string }[] }) {
  return (
    <>
      <PageHero title={title} intro={intro}>
        <span />
      </PageHero>
      <Section>
        <div className="max-w-3xl space-y-8">
          {blocks.map((b) => (
            <div key={b.h}>
              <h2 className="text-2xl">{b.h}</h2>
              <p className="mt-2 text-muted">{b.p}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
