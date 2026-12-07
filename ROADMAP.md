# Lifestone Life growth roadmap

Goal: build Lifestone Life organically (your past database, search engines, referrals and reviews) before spending on ads.
Work top to bottom. Tell Claude when you finish something, or edit the boxes here, and it will update this file and do the website side.

Day-to-day launch items (alerts, legal review, backups) live in `LAUNCH-CHECKLIST.md`.

---

## Lessons from the leaders (what we're borrowing)

- **Ethos:** a fast, simple, digital experience. Our version: a 60-second quiz with a licensed agent behind it.
- **Policygenius:** grew on helpful content that ranks on Google. Our version: the learning center and landing pages in Phase 3 (SEO is patient work: steady, not fast).
- **Family First Life / Integrity:** grew by recruiting and supporting agents. Our version: the CRM, agent numbers and a team under Lifestone Life.
- **Globe Life:** direct response at scale (mail, simple offers). Our version: the database mailer and email sequences in Phase 2.
- **Lifestone's own edge:** three generations of trust, plus daily experience with settlements and term conversions that most agencies don't have.

## Phase 1: Foundations

- [ ] **Business setup and written agreement:** the DBA under Lifestone Settlements Inc. (after reinstatement), the agency license and your agreement with Robert. Details are in `LAUNCH-CHECKLIST.md`, sections 1–2.
- [ ] **Google Search Console.** Free. Add lifestonelife.com, verify it (Claude can add the verification tag), and submit `https://lifestonelife.com/sitemap.xml`. It shows which Google searches find you.
- [ ] **Google Business Profile.** Free, and the biggest local search win. List "Lifestone Life Insurance" at the Lighthouse Point office: category "Insurance agency", hours Mon–Fri 9–5, **the Lifestone Life number (not the landline)**, the website, and real office photos.
- [ ] **Licensing details on the site.** Send Claude the legal name, the agency license number and your NPN for the footer and the "Verify our license" link.
- [ ] **Email alerts on.** A Resend account plus your domain verified, so new leads reach you right away.
- [ ] **Choose an email marketing tool.** Recommended: MailerLite or Brevo (free tiers, built-in unsubscribe handling, good deliverability).
- [ ] **Set up a sending subdomain** such as `news.lifestonelife.com`, so marketing email never affects the deliverability of your everyday email. Claude can help with the DNS records.

## Phase 2: Reactivate the past settlement database

**Why this is easier now.** With Lifestone Life Insurance as a DBA of Lifestone Settlements Inc., it's the **same legal company** those people agreed to be contacted by. Confirm with your compliance reviewer before sending:
  - [ ] **Get the exact consent wording** the settlement forms used, and send it to the reviewer (and Claude).
    - Likely OK: it allowed calls and texts, including automated or marketing messages, from Lifestone Settlements.
    - Risky: it only allowed contact about the policy inquiry, or never mentioned texts or automated messages. If so, text only people who opt in again (2d).
  - [ ] Lifestone Settlements Inc. is **reinstated (active)** before anything is sent.
  - [ ] Email: allowed with an unsubscribe link and the company's mailing address (CAN-SPAM).
  - [ ] Never use medical or policy details from settlement files to target or personalize marketing.

**2a. Clean and load the list**
- [ ] Export the settlement database to a spreadsheet: name, email, phone, state, date of birth, why it didn't move forward (didn't qualify / no answer), and the date of last contact.
- [ ] Remove anyone who asked not to be contacted, anyone deceased, and duplicates.
- [ ] Split it into two segments: **Didn't qualify** and **Never answered**.
- [ ] Import into the email tool, and into the CRM (Settings → Import) tagged `settlement-db`, so replies and calls are tracked.

**2b. Email campaigns (Claude drafts all of these; you approve)**
- [ ] **Reintroduction email.** "Lifestone now helps families with life insurance too." One button to the Free Policy Review page.
- [ ] **Didn't-qualify sequence** (4 emails over 3 weeks). Lead with the **free term conversion check** ("your term policy may let you keep coverage for life without a medical exam, before a deadline most people don't know about"), then a policy fit and premium review, then final expense coverage.
- [ ] **Never-answered sequence** (3 emails over 2 weeks). Angles: "we tried to reach you", what's changed, and a no-pressure review.
- [ ] **Monthly newsletter** after that: one helpful tip, one story, one call to action.
- [ ] Every link uses tracking tags (e.g. `?utm_source=email&utm_campaign=reactivation`), so leads show "Email (reactivation)" in the CRM.

**2c. Texts, if the reviewer approves the original consent**
- [ ] Business-texting registration for the Lifestone Life number (see the launch checklist, section 5).
- [ ] The first text is soft and permission-based, names "Lifestone Life Insurance, part of Lifestone Settlements", and always says "Reply STOP to opt out". Claude drafts it.
- [ ] Florida rules: 8am–8pm in the recipient's time zone, and no more than 3 messages per person in 24 hours. Honor STOP immediately.
- [ ] Start with a test batch of 50–100 people, check replies and opt-outs, then send the rest.

**2d. Fresh opt-ins (for anyone the old consent doesn't cover)**
- [ ] A "Text me updates" checkbox with its own consent wording on the policy review and callback forms (Claude builds it).
- [ ] In emails and mail: "Text REVIEW to [Life number]". People who text first can be answered.

**2e. Direct mail**
- [ ] A personal letter or postcard from the family agency ("Lifestone now helps with life insurance") with a tracked QR code to the term conversion or policy review page. Claude drafts it and makes the QR code. Mail isn't covered by the texting and calling laws, and older audiences respond well.

**Measure:** opens, clicks, policy review requests, appointments and policies placed from the `settlement-db` tag (the CRM's Reports → By channel).

## Phase 3: Landing pages + SEO (Claude builds, you review)

One page per need, each answering one search and leading to the same quote and callback flow. The homepage stays as the hub.

- [ ] **Free term conversion check** (`/term-conversion`). Lifestone already does conversions every day, which makes this the strongest angle for the settlement database.
- [ ] **Final expense / burial insurance** (`/final-expense`). Best fit for your past database and for seniors searching.
- [ ] **Life insurance for seniors (60–85)** (`/seniors`).
- [ ] **Free policy review** (already built). Polish it as the main destination for the database campaigns.
- [ ] **Term life insurance** (`/term-life`).
- [ ] **Whole life & universal life** (`/permanent-life`).
- [ ] **Mortgage protection** (`/mortgage-protection`).
- [ ] **About us: three generations** (`/about`). Your story, photos, licenses. A big trust signal for Google and people.
- [ ] **Florida page** (`/florida-life-insurance`), plus later one for each state you're licensed in.
- [ ] **Learning center:** 1–2 helpful articles a month answering real questions ("How much life insurance do I need?", "Can I get life insurance at 75?", "Term vs whole life"). Claude drafts them, and you review for accuracy and compliance.

How each page gets the right visitors:
- **Search:** each page targets its own phrases ("burial insurance for seniors", "free life insurance review").
- **Email:** each campaign links to the page that matches its message.
- **Google Business Profile posts:** link to whichever page fits the post.
- **Later, ads:** each ad goes to its matching page, never the homepage.

Website upgrades (when ready):
- [ ] **Carrier logo strip** ("We compare policies from top-rated carriers"). David sends the list of appointed carriers (only those available in the states served) and the IMO's approved logo pack, and checks which carriers allow logo use. Claude builds a scrolling strip (it pauses on hover and stays still for people whose device asks for less motion), with a trademark/no-endorsement note.
- [ ] **Instant price estimate** after the quiz, using a multi-carrier quoting tool (ask the IMO, e.g. Compulife).
- [ ] **Self-booking:** callers pick their own call time on the thank-you page.
- [ ] **E-signature applications** sent by the agent after recommending a carrier.

Website SEO checklist (Claude):
- [x] Sitemap, robots.txt, canonical tags, business details and FAQ markup for Google
- [ ] Unique title, description and FAQ markup for each new page
- [ ] Internal links between related pages
- [ ] Lighter homepage video for faster mobile loading (page speed is a ranking factor)
- [ ] Google Search Console verified, with no errors

## Phase 4: Reputation and referrals (ongoing)

- [ ] After every placed policy, send a review request linking to your Google Business Profile (Claude can add a "Policy placed → review request" email template to the CRM).
- [ ] Ask every happy client for one referral, and offer a free review for their family.
- [ ] Partners: local CPAs, estate attorneys, financial planners, funeral homes (final expense), mortgage brokers (mortgage protection).
- [ ] Post on Google Business Profile weekly (a tip, a photo, an update).
- [ ] Add real testimonials to the site once you have permission (Claude adds them).
- [ ] Get listed in directories: Better Business Bureau, Yelp, the Chamber of Commerce, and your IMO's agent locator.

## Phase 5: Paid ads (later)

- [ ] Start only once landing pages convert organically and you know your numbers (cost per lead you can afford, close rate).
- [ ] Get ad copy approved by compliance or the carriers first.
- [ ] Add Google Ads and Meta conversion tracking (Claude) and update the privacy policy to match.

---

## Done

- [x] Website with quote quiz, callback and policy review flows
- [x] CRM with "Found us via" source tracking and Reports → By channel
- [x] Sitemap, canonical tags, business details and FAQ markup for Google
