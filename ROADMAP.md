# Lifestone Life growth roadmap

Goal: build Lifestone Life organically (your past database, search engines, referrals and reviews) before spending on ads.
Work top to bottom. Tell Claude when you finish something, or edit the boxes here, and it will update this file and do the website side.

Day-to-day launch items (alerts, legal review, backups) live in `LAUNCH-CHECKLIST.md`.

---

## Phase 1: Foundations (this week)

- [ ] **Google Search Console.** Free. Add lifestonelife.com, verify it (Claude can add the verification tag), and submit `https://lifestonelife.com/sitemap.xml`. It shows which Google searches find you.
- [ ] **Google Business Profile.** Free, and the biggest local search win. List "Lifestone Life Insurance" at the Lighthouse Point office: category "Insurance agency", hours Mon–Fri 9–5, the phone number, the website, and real office photos.
- [ ] **Your licensing details on the site.** Send Claude the agency legal name, the license numbers (yours and the agency's) and your NPN. These go in the footer and the "Verify our license" link. Google and visitors both look for them.
- [ ] **Email alerts on.** A Resend account plus your domain verified, so new leads reach you right away (see the launch checklist).
- [ ] **Choose an email marketing tool.** Recommended: MailerLite or Brevo (free tiers, built-in unsubscribe handling, good deliverability). Sending marketing email from the CRM isn't recommended yet.
- [ ] **Set up a sending subdomain** such as `news.lifestonelife.com`, so marketing email never affects the deliverability of your everyday email. The email tool walks you through the DNS records; Claude can help.

## Phase 2: Reactivate the past settlement database (email first)

**Check this first (compliance).** Those people agreed to be contacted by *Lifestone Settlements* about a *settlement*. Before marketing life insurance to them as *Lifestone Life*, confirm with your compliance contact or attorney (the same person reviewing the privacy policy):
  - [ ] Is Lifestone Life the same legal entity as Lifestone Settlements, or covered by the original consent and privacy notice?
  - [ ] Email: generally allowed with an unsubscribe link and your mailing address (CAN-SPAM), but confirm.
  - [ ] Texts: marketing texts need *written consent that names the business sending them*. Old consent given to the settlement company probably doesn't cover Lifestone Life texts. Plan to text only people who opt in again (Phase 2c).
  - [ ] Never use medical or policy details from settlement files to target or personalize marketing.

**2a. Clean and load the list**
- [ ] Export the settlement database to a spreadsheet: name, email, phone, state, date of birth, why it didn't move forward (didn't qualify / no answer), and the date of last contact.
- [ ] Remove anyone who asked not to be contacted, anyone deceased, and duplicates.
- [ ] Split it into two segments: **Didn't qualify** and **Never answered**.
- [ ] Import into the email tool. Optionally also import into the CRM (Settings → Import) tagged `settlement-db`, so replies and calls are tracked there.

**2b. Email campaigns (Claude drafts all of these; you approve)**
- [ ] **Welcome / reintroduction email.** "Lifestone is now helping families with life insurance too." Keep it short and friendly, with one button to the Free Policy Review page.
- [ ] **Didn't-qualify sequence** (4 emails over 3 weeks). Angles: is your current policy still the right fit, lowering premiums or adding coverage, final expense and burial coverage, and a free review. Links go to `/policy-review.html` and the final expense page.
- [ ] **Never-answered sequence** (3 emails over 2 weeks). Angles: "we tried to reach you", what's changed, and a no-pressure review.
- [ ] **Monthly newsletter** after that: one helpful tip, one story, one call to action.
- [ ] Every link uses tracking tags (e.g. `?utm_source=email&utm_campaign=reactivation`). Claude makes these for you, and leads then show "Email (reactivation)" in the CRM.

**2c. Texts, only after a fresh opt-in**
- [ ] Add a "Text me updates" checkbox, with its own consent wording, to the policy review and callback forms (Claude builds it).
- [ ] Register with Twilio for A2P 10DLC business texting (takes days to weeks).
- [ ] Then: appointment reminders and a short follow-up sequence for people who opted in. Texts go out 8am–8pm in the person's time zone only, with no more than the allowed number per day (the Florida FTSA rules are strict).

**Measure:** opens, clicks, policy review requests, appointments and policies placed from the `settlement-db` tag (the CRM's Reports → By channel).

## Phase 3: Landing pages + SEO (Claude builds, you review)

One page per need, each answering one search and leading to the same quote and callback flow. The homepage stays as the hub.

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
