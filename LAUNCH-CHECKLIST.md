# Launch checklist

What's left before lifestonelife.com is fully live. When an item is done, tell Claude (or edit this file) so it can be checked off and any site changes made.

## Waiting on Lifestone

- [ ] **Decide ownership first (meeting with Robert and Adam).** Agree in writing on:
  - who owns Lifestone Life, and in what percentages
  - David's role and pay: commission split, salary, and/or ownership for building the platform
  - which licensed company the insurance business runs under, and who receives commissions (a life settlement license is not an insurance agency license, and Lifestone Settlements Inc. is currently dissolved)
  - who pays the costs and owns the accounts (domain, Netlify, Supabase, Google Workspace, Quo, E&O), each with at least two admins
  - the structure (a new LLC recommended) and who files it (the owners or their CPA)
- [ ] **Make the business name official (recommended: a new LLC).** Confirm with your CPA.
  - Check the name is free on sunbiz.org, then form **"Lifestone Life Insurance, LLC"** (about $125). The legal name matches the public name, so no DBA or newspaper notice is needed.
  - Get a free EIN from the IRS for the LLC. It's needed for the bank account, the Lifestone Life Quo account and its texting registration, and commissions.
  - Register the agency with the Florida Department of Financial Services (an agency license or registration, depending on ownership); your IMO's licensing team can help.
  - Update your E&O policy, carriers/IMO and bank with the LLC.
  - **Every year, Jan 1–May 1:** file the Sunbiz annual report (about $139), or the state dissolves the LLC.
  - Note for settlements: Lifestone Settlements Inc. was administratively dissolved on 09/27/2024 for a missing 2024 annual report. Robert should file a reinstatement on Sunbiz.
- [ ] **Agency details for the footer and legal pages.** Send: legal agency name, Florida agency license number, and founding year (optional, for "Serving families since 19XX").
  - Claude then replaces `[AGENCY LEGAL NAME]` and `[AGENCY LICENSE #]` on every page.
- [ ] **Privacy Policy and Terms review.** IMO/FMO compliance or a Florida insurance/TCPA attorney reviews `privacy.html`, `terms.html` and the consent checkbox text.
  - Tell the reviewer the site also remembers, in the visitor's browser for 90 days, which website referred them and the first page they saw, and saves that with the lead (used to know which marketing works).
  - Send Claude the approved wording (or "approved as written") and the effective date.
  - Claude then applies the changes, fills in `[DATE]`, and removes the "Pending compliance review" banners.
- [ ] **New-lead alerts.**
  - Email: Resend account, verify lifestonelife.com, add `RESEND_API_KEY` and `ALERT_FROM_EMAIL` in Netlify.
  - Text (optional): Twilio account plus A2P 10DLC business registration, then add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM_NUMBER` in Netlify.
- [ ] **Supabase settings.** Turn on leaked password protection, and set Email OTP expiration to 86400.
- [ ] **Backups.** Upgrade Supabase to Pro (daily backups) before real client data.
- [ ] **Team.** Invite agents from the CRM's Team page.
- [ ] **Phone numbers (decided structure).** Lifestone Life Insurance gets its own Quo account, separate from settlements:
  - **Settlements (no change):** the office landline (954) 933-2412 and David's (754) 354-2480 stay in the coworker's existing Quo account, for settlement and HubSpot leads only.
  - **New Quo account "Lifestone Life Insurance",** with David as owner. Reasons: a separate business with its own texting registration, caller ID and billing, settlement data kept private from insurance agents, and a CRM key that can only see Life data.
  - **Main number** (local 954/754): on lifestonelife.com and the Google Business Profile, ringing the whole team, with its own "Thank you for calling Lifestone Life Insurance…" greeting. Caller ID name "Lifestone Life Insurance".
  - **Each agent gets a seat with their own number** for calling and texting their assigned leads. Numbers stay with the company when an agent leaves.
  - Rule: anyone who came in through a Lifestone Life form is contacted from a Life number, never from a settlement number.
  - Complete business-texting (A2P 10DLC) registration under Lifestone Life's legal name and tax ID.
  - Send Claude the main number. Claude replaces (954) 205-6233, a coworker's number, everywhere on the site, and writes the greeting.
- [ ] **Quo + CRM connection.** In the Lifestone Life Quo account go to Settings → API, generate a key named "Lifestone CRM", and add it in Netlify as `QUO_API_KEY` (marked secret). Then Claude builds:
  - New website leads become Quo contacts, with the company set to "Lifestone Life".
  - Calls and texts on the Lifestone Life numbers (main and each agent's) log automatically on the matching lead, under the right agent.
- [ ] **Live test.** Submit a quote on your phone, confirm it reaches the CRM (and the alert arrives), then archive it as "Duplicate / test."

## Recommended after launch

- [ ] Ad conversion tracking (Google Ads / Meta) on the thank-you page. The privacy policy must mention it.
- [ ] Google Business Profile and Google Search Console (submit `https://lifestonelife.com/sitemap.xml`).
- [x] Use an @lifestonelife.com email: policies@lifestonelife.com (david@lifestonelife.com is an alias)
- [ ] Add real reviews and the carriers you're appointed with (carriers usually require advertising approval first).

## Done

- [x] Website live on lifestonelife.com, quotes saved to the Lifestone CRM
- [x] CRM: leads, board, tasks and reminders, policies, reports, templates, files, archive, search
- [x] Every lead handled by a licensed agent (online application removed)
- [x] Sitemap and robots.txt
