# Launch checklist

What's left before lifestonelife.com is fully live. Work top to bottom. When an item is done, tell Claude (or edit this file) so it can be checked off and any site changes made.
The growth plan (database, landing pages, SEO, reviews) is in `ROADMAP.md`.

**Current plan:** Lifestone Life Insurance runs as a **DBA of Lifestone Settlements Inc.** (Robert's suggestion). David is contracted as an agent under Robert through Robert's IMOs.

---

## 1. Business setup (Robert, with the CPA)

- [ ] **Reinstate Lifestone Settlements Inc. on Sunbiz. Do this first.** It was administratively dissolved on 09/27/2024 for a missing 2024 annual report, and a dissolved corporation can't take on new business. File the reinstatement with all missing annual reports and fees.
- [ ] **Register the fictitious name "Lifestone Life Insurance"** on sunbiz.org, owned by Lifestone Settlements Inc. (about $50 for 5 years). Florida requires a one-time legal notice in a Broward County newspaper first.
- [ ] **Insurance agency license.** Confirm Lifestone Settlements Inc. holds an insurance agency license or registration with the Florida DFS (a life settlement license is different), and add the "Lifestone Life Insurance" name to it. Your IMO's licensing team can help.
- [ ] **E&O insurance** covering life insurance sales under the DBA.
- [ ] **Separate bank account** for Lifestone Life Insurance under the corporation.
- [ ] **Every year, Jan 1–May 1:** file the Sunbiz annual report, so the company is never dissolved again.

## 2. Written agreement (David, Robert, Adam)

- [ ] Put in writing:
  - David's contract level with the IMO and his commission split (and any profit share from Lifestone Life)
  - whether David gets ownership (shares) or **the right to spin Lifestone Life out into his own LLC later**, taking its clients, website, CRM and accounts with it
  - who owns the book of business (clients and renewals)
  - permission to use the "Lifestone" name
  - who pays the costs and owns the accounts (domain, Netlify, Supabase, Google Workspace, Quo, E&O), each with at least two admins
  - chargebacks, and what happens if anyone leaves (releases)
- [ ] Have a business attorney review it.

## 3. David's agent setup

- [ ] Get contracted and appointed with carriers through Robert's IMO, at the agreed contract level.
- [ ] Complete E&O, AML training, carrier product training and direct deposit, as the IMO requires.
- [ ] Annuities: complete Florida's required annuity training before selling them. Variable products need securities licenses, so they're out of scope for now.

## 4. Legal pages and consent

- [ ] **Privacy Policy and Terms review.** IMO compliance or a Florida insurance/TCPA attorney reviews `privacy.html`, `terms.html` and the consent checkbox text.
  - Tell the reviewer that the site remembers, in the visitor's browser for 90 days, which website referred them and the first page they saw, and saves that with the lead.
  - Send Claude the approved wording and the effective date. Claude applies it, fills in `[DATE]` and removes the "Pending compliance review" banners.
- [ ] **Texting the past settlement database.** Get the exact consent wording the settlement forms used, and have the reviewer confirm it covers marketing texts from Lifestone Settlements Inc. d/b/a Lifestone Life Insurance. Details are in ROADMAP.md, Phase 2.
- [ ] **Footer details.** Send Claude the legal name ("Lifestone Settlements Inc. d/b/a Lifestone Life Insurance"), the agency license number and David's NPN. Claude replaces `[AGENCY LEGAL NAME]` and `[AGENCY LICENSE #]` on every page.

## 5. Phones (Quo)

- [ ] **Lifestone Life gets its own number**, kept separate from the settlement numbers:
  - **Settlements (no change):** the office landline (954) 933-2412 and David's (754) 354-2480, for settlement and HubSpot leads only.
  - **Lifestone Life Insurance main number** (local 954/754): on lifestonelife.com and the Google Business Profile, with its own greeting ("Thank you for calling Lifestone Life Insurance…") and the caller ID name "Lifestone Life Insurance". Each greeting can offer "press 9" to transfer to the other business.
  - Ask Quo whether to put it in a **separate workspace** (cleanest: Life agents can't see settlement contacts) or in the existing account with access limited to Life users. Both work now that it's the same company.
  - **Each agent gets their own number** for their assigned leads. Numbers stay with the company when an agent leaves.
  - **Rule:** anyone from a Lifestone Life form is contacted from a Life number.
  - Business-texting (A2P 10DLC) registration for the Life number, under Lifestone Settlements Inc. d/b/a Lifestone Life Insurance.
  - Send Claude the main number. Claude replaces (954) 205-6233, a coworker's number, everywhere on the site, and writes the greeting.
- [ ] **Quo + CRM connection.** In Quo go to Settings → API, generate a key named "Lifestone CRM", and add it in Netlify as `QUO_API_KEY` (marked secret). Claude then builds:
  - new website leads become Quo contacts with the company set to "Lifestone Life Insurance"
  - calls and texts on Life numbers log automatically on the matching lead, under the right agent

## 6. Systems

- [ ] **New-lead email alerts:** a Resend account, verify lifestonelife.com, then add `RESEND_API_KEY` and `ALERT_FROM_EMAIL` in Netlify.
- [ ] **Supabase settings:** turn on leaked password protection, and set Email OTP expiration to 86400.
- [ ] **Backups:** upgrade Supabase to Pro (daily backups) before real client data.
- [ ] **Team:** invite agents from the CRM's Team page.
- [ ] **Live test:** submit a quote on your phone, confirm it reaches the CRM and the alert arrives, then archive it as "Duplicate / test".

## 7. Online presence

- [ ] **Google Business Profile** for "Lifestone Life Insurance". Choose "This doesn't match" when it offers the Lifestone Settlements listing. Use the Life number (not the landline), the website and the office address.
- [ ] **Google Search Console:** verify the site and submit `https://lifestonelife.com/sitemap.xml`.
- [ ] Add real reviews, and the carriers you're appointed with (carriers usually require advertising approval first).

---

## Done

- [x] Website live on lifestonelife.com, quotes saved to the Lifestone CRM
- [x] CRM: leads, board, tasks and reminders, policies, reports, templates, files, archive, search, and "Found us via" source tracking
- [x] Every lead handled by a licensed agent (online application removed)
- [x] SEO basics: sitemap, robots.txt, canonical tags, business details and FAQ markup for Google
- [x] Contact email policies@lifestonelife.com everywhere on the site (david@lifestonelife.com is an alias)
