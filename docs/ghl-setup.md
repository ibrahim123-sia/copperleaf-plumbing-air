# GoHighLevel setup (manual steps)

Verify every endpoint against the current GHL API v2 docs before going live. All paths live in `src/lib/ghl/endpoints.ts`.

## 1. Private Integration token
Settings → Private Integrations → Create. Scopes: contacts (view/edit), opportunities (view/edit), calendars and calendar events (view/edit), conversations and conversation messages (view/edit), locations (view). Copy the token to `GHL_PRIVATE_TOKEN`. Copy the sub-account ID to `GHL_LOCATION_ID`.

## 2. Pipeline
Opportunities → Pipelines → create **Copperleaf Jobs** with stages in this order: New Lead, Contacted, Appointment Booked, Estimate Sent, Job Scheduled, Job Completed, Review Requested. Put the pipeline ID in `GHL_PIPELINE_ID` and each stage ID in the matching `GHL_STAGE_*` variable (IDs are in the API response of `GET /opportunities/pipelines`).

## 3. Calendar
Calendars → create **Service Visits**: 2-hour slots, Mon–Sat, 8 AM–6 PM, timezone America/Chicago. Copy its ID to `GHL_CALENDAR_ID`.

## 4. Tags and custom field
Tags used: `website-chat`, `website-form`, `facebook`, `instagram`, `hvac`, `plumbing`, `emergency`. ZIP is saved in the standard postal code field; add a custom field "ZIP" only if you want it in reports.

## 5. Workflows to build
| Workflow | Trigger | Actions |
| --- | --- | --- |
| New lead speed-to-lead | Opportunity created in New Lead | Email the customer a short thanks; notify the team (email/SMS) |
| Emergency alert | Tag `emergency` added | Internal SMS + email; create a task "Call now" |
| Appointment confirmation and reminders | Appointment booked | Send confirmation; reminders 24 h and 2 h before |
| Estimate follow-up | Stage = Estimate Sent | Follow-ups on day 1, 3 and 7; stop when the stage changes |
| Review request | Stage = Job Completed | Wait 45 minutes; send review request; move to Review Requested |
| Reactivation | Lost, or no activity for 90 days | 3-message sequence over a few weeks |
| Missed call text back | Call status = missed | SMS: "Sorry we missed your call. How can we help?" Needs a phone number; shown in the walkthrough only |

## 6. FB / Instagram DMs (to be tested when the GHL account is live)
1. Connect the Facebook page and Instagram account in Settings → Integrations.
2. Create a workflow: trigger Customer Replied (channels FB and IG) → action Webhook.
3. Webhook: `POST https://<your-domain>/api/ghl/webhook`, header `x-webhook-secret: <GHL_WEBHOOK_SECRET>`, body with `contactId`, `conversationId`, `body`, `messageType`, `direction`.
4. The route runs the agent and replies with `POST /conversations/messages`. Check that the payload field names match what your workflow sends.
