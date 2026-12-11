---
name: altiq-outbound-marketing
description: Outbound marketing workflow for Altiq Design (altiqdesign.com, Albion, Brisbane QLD). Use when given a Brisbane local business URL or name (plumbing, dental, HVAC/electrical, general) to audit their site, prepare the demo invite details, draft cold emails and a phone opener, and log the prospect in marketing/pipeline.md.
---

# Altiq Design Outbound Marketing

## Target
Brisbane local businesses (Plumbing, Dental Clinics, HVAC/Electrical, General) for Altiq Design (`altiqdesign.com`, Albion, Brisbane QLD).

## Offers
- **24/7 AI Receptionist**
  - $99 AUD 30-Day Brisbane Pilot ($0 setup, 100 voice minutes)
  - $149/mo Starter
  - $249/mo Growth
- Modern, high-converting website redesigns + online booking.

## Demo Personas
| Industry | Persona | Demo business name |
|---|---|---|
| Plumbing | Sam | `Brisbane Flow Plumbing` |
| Dental | Chloe | `Albion Smile Dental` |
| HVAC/Electrical | Sam | `Brisbane Air & Electrical` |
| General | Alex | `Brisbane Local Services` |

## Strict Honesty Rule
Never claim SMS alerts or direct dental EHR calendar sync are included out of the box. Stick to what is real: instant dashboard/email job summaries, call triage, and callback capture. Do not invent results, statistics, or client names.

## Compliance (Australian Spam Act 2003)
Every email must:
- Identify the sender: Serter Iyigunlu, Altiq Design, Albion, Brisbane.
- Include `altiqdesign.com`.
- End with a polite opt-out line (e.g. "If this isn't relevant, just reply 'no thanks' and I won't contact you again.").

Only contact business addresses that are publicly listed for business purposes. Honour opt-outs immediately and mark them in the pipeline.

## Tone
Natural, direct Australian English. No hype words (avoid "revolutionary", "game-changing", "cutting-edge", "skyrocket", "unlock", "supercharge", etc.). Plain, specific, respectful of their time.

## Workflow
When given a business URL or name:

1. **Audit.** Fetch their site with `WebFetch` (if only a name is given, find the site first). Note specifically:
   - Booking friction (no online booking, buried phone number, long forms, no clear CTA).
   - After-hours phone risk (calls likely missed outside business hours, voicemail only, emergency/urgent services without coverage).
   - UX gaps (mobile layout, speed, outdated design, trust signals, unclear services).
   Only report what you actually observed. If the fetch fails, say so rather than guessing.

2. **Invite details.** Output the exact values for the admin invite generator:
   - `Business Name:` (their real business name)
   - `Industry:` one of `plumbing`, `dental`, `hvac`, `general`
   Also state which persona applies. If the user asks, generate the demo invite directly instead.

3. **Outreach copy.**
   - **Email 1** — under 130 words, includes `[PASTE_DEMO_LINK]`, references one real finding from the audit, leads with the AI Receptionist pilot (or the redesign if the site is the bigger problem), plus the compliance footer.
   - **Email 2** — Day 3 follow-up, exactly 3 sentences, plus the compliance footer.
   - **Phone opener** — a 30-second morning phone script: who you are, one specific observation, one low-pressure ask.

4. **Log.** Append the prospect to `marketing/pipeline.md` (create it with a header table if missing):

   `| Date | Business | Industry | URL | Key finding | Persona | Email 1 sent | Email 2 due (Day 3) | Phone | Status | Notes |`

   Use today's date, set Status to `New`, and never overwrite existing rows.

## Output Format
Use these headings: **Audit**, **Invite Details**, **Email 1**, **Email 2**, **Phone Opener**, **Pipeline Entry**.
