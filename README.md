# Rook Life website

Static site hosted on Vercel. No build step. Lead handling runs in Vercel Functions (`api/`).

- `api/lead.js`, `api/admin.js`, `api/task-reminders.js`: thin Vercel wrappers. The logic lives in `api/_handlers/`, shared helpers in `api/_lib/` (files starting with `_` are never published or turned into endpoints).
- `api/ask.js`: **Ask Rook**, the homepage AI coverage suggestion (Claude). Needs `ANTHROPIC_API_KEY`; without it the homepage simply opens the quote form.
- `vercel.json`: redirects, security headers, and the every-15-minutes task reminder schedule.
- `netlify.toml`: only forwards the old Netlify site (lifestonelife.com) to rooklife.com.
- `.vercelignore`: keeps notes (`*.md`) and `supabase/` off the website.

## Pages

| Page | File |
|---|---|
| Homepage: Ask Rook + quote form | [index.html](index.html), [css/home.css](css/home.css), [js/home.js](js/home.js) |
| Agent callback | [agent-callback.html](agent-callback.html) |
| Thank you (`?path=agent`, `?path=review`) | [thank-you.html](thank-you.html) |
| Free Policy Review | [policy-review.html](policy-review.html) |
| Privacy / Terms (pending compliance review) | [privacy.html](privacy.html), [terms.html](terms.html) |
| Team CRM dashboard (login required) | [admin/](admin/) |

`life-insurance.html` only forwards old links to the homepage.

## How a quote flows

Every lead is handled by a licensed agent. There is no online application.

1. Optional: the visitor describes their situation to **Ask Rook** (`/api/ask`), which suggests a coverage type and amount. What they type is not saved; only the suggestion pre-fills the form.
2. The quote form (`#quote`) saves the lead **first**, through `/api/lead`, into the Rook Life CRM. (Old `/.netlify/functions/*` addresses still work through a rewrite.)
3. The visitor goes to `agent-callback.html` to pick a good time to call, then `thank-you.html?path=agent`.
4. If the function can't be reached, the browser keeps the lead and retries on the next page load.
5. Admins get an email and/or text for every new lead.

SSN, bank and card details are never collected on this site, and the quiz asks no health questions.
Old links to `/apply.html` redirect to the callback page.

## Rook Life CRM (`/admin`)

Our own lead dashboard at **/admin** on the live site. Agents sign in with a password plus a code from an authenticator app.

- **Admins** see every lead, assign leads, invite and turn off team members.
- **Agents** see only the leads assigned to them.
- Every lead has status, notes, call/text/email buttons and a full history.
- Files (PDFs, photos, Word, Excel, up to 25 MB) can be attached to a lead. They're stored in a private Supabase bucket; only people who can see the lead can open them, and downloads use links that expire after 60 seconds.
- **Tasks & appointments** with due dates, a week calendar, a "My day" list on the dashboard, and email/text reminders when one comes due (the `task-reminders` function runs every 15 minutes and uses each person's alert settings).
- **Call/text logging** with outcomes (no answer, left voicemail, talked, set appointment...) and a one-tap next follow-up. Contact attempts are counted.
- **Text and email templates** with fill-ins like `{first_name}`. Texts open in the agent's own Messages app; emails open in their email app.
- **Policies / pending business:** carrier, product, face amount, premium, status (submitted → underwriting → approved → issued → in force), underwriting requirements checklist, beneficiary and first-year commission. A lead's stage moves forward automatically to match its policy.
- **Client details:** date of birth (with birthday and price-age reminders), city/ZIP, hot/warm/cold, tags, Do not contact, and duplicate warnings.
- **Reports:** lead funnel, speed to lead, call outcomes, lead source, agent and carrier production.
- Bulk move/assign from the list view, and CSV import/export for admins (Settings).

The data lives in [Supabase](https://supabase.com). Access rules are enforced by the database ([supabase/schema.sql](supabase/schema.sql)), not just the page.
Lead statuses are in [config/lead-statuses.js](config/lead-statuses.js).

### One-time setup

1. **Create a Supabase project** (free tier is fine). Pick the US East region.
2. **Run the database setup:** Supabase → SQL Editor → New query → paste all of `supabase/schema.sql` → Run. (Or run `supabase/parts/1` to `7` in order.)
3. **Auth settings** (Supabase → Authentication):
   - Sign In / Providers → Email: turn **off** "Allow new users to sign up" (only invited people get in).
   - URL Configuration: Site URL `https://rooklife.com/admin/` (your live address), and add it, plus your `*.vercel.app` address while testing, to Redirect URLs.
   - Multi-Factor: make sure **TOTP (authenticator app)** is enabled.
4. **Add Vercel environment variables** (below), then redeploy.
5. **Create the first admin:** Supabase → Authentication → Users → Add user → Send invitation, using your email.
   The first account ever created becomes an admin automatically. Open the email, set a password, set up two-step verification.
6. Invite everyone else from the dashboard's **Team** page.

### Vercel environment variables

Vercel → your project → Settings → Environment Variables. Add each one for **Production** (and **Preview** if you want preview links to work too).

| Variable | Required | Where to find it |
|---|---|---|
| `SUPABASE_URL` | Yes | Supabase → Project Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Yes | Same page, the `anon` / publishable key (safe for browsers) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Same page, the `service_role` / secret key. **Never share this.** |
| `LEAD_SIGNING_SECRET` | Recommended | Any long random string |
| `SITE_URL` | Recommended | Your live address, e.g. `https://rooklife.com` (used in alert and invite links; defaults to Vercel's production domain) |
| `CRON_SECRET` | Yes, for task reminders | Any long random string. Vercel sends it with each scheduled run; without it reminders don't run |
| `ANTHROPIC_API_KEY` | For Ask Rook | [platform.claude.com](https://platform.claude.com) → API Keys. Set a monthly spend limit there too |
| `RESEND_API_KEY` | For email alerts | [resend.com](https://resend.com) → API Keys |
| `ALERT_FROM_EMAIL` | For email alerts | e.g. `Rook Life Leads <leads@rooklife.com>` (domain verified in Resend) |
| `QUO_API_KEY` | For text alerts and Quo contacts | Quo → Settings → API. New leads are saved as Quo contacts, and text alerts come from your Quo number |
| `QUO_FROM_NUMBER` | For text alerts | The Quo number texts come from, e.g. `+17542000500` |
| `SLACK_LEAD_WEBHOOK_URL` | For Slack lead posts | A Slack incoming-webhook URL for the channel that should get new leads |
| `TWILIO_ACCOUNT_SID` | For text alerts | [twilio.com](https://twilio.com) console |
| `TWILIO_AUTH_TOKEN` | For text alerts | Twilio console |
| `TWILIO_FROM_NUMBER` | For text alerts | Your Twilio number, e.g. `+19545550000` |

Each person picks email and/or text alerts on the dashboard's **Settings** page.

Mark `SUPABASE_SERVICE_ROLE_KEY`, `LEAD_SIGNING_SECRET`, `CRON_SECRET`, `ANTHROPIC_API_KEY`, `QUO_API_KEY`, `SLACK_LEAD_WEBHOOK_URL`, `RESEND_API_KEY` and `TWILIO_AUTH_TOKEN` as **Sensitive** in Vercel. After adding or changing any variable, redeploy so the functions pick it up.

Task reminders run every 15 minutes, which needs Vercel's Pro plan (Hobby only allows once a day).

### Automatic call tasks

Every new website lead gets a "Call" task right away (attempt 1 of 6). Marking it done adds the next attempt: 3 hours, then 1, 2, 4 and 7 days later, always inside office hours (Mon–Fri 9–5 Eastern). The calls stop when the lead leaves the "New" stage, is marked do-not-contact, or the open task is removed. Tasks go to the lead's agent (or the first admin while unassigned) and follow the lead when it's reassigned. Spreadsheet imports don't get them. Set up in `supabase/parts/6-auto-call-tasks.sql`.

### Common admin tasks

- **Someone lost their phone (2-step codes):** Supabase → Authentication → Users → their account → remove the MFA factor. They set it up again at next sign-in.
- **Someone leaves:** Team page → Account **Off** → Save. Their open leads go back to Unassigned.
- **Backups:** the free tier keeps none you can restore yourself. Supabase Pro (about $25/month) adds daily backups. Recommended once real leads are coming in.
