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

**Expectation:** many settlement prospects are "done" with life insurance, so treat this as a low-cost test, not the main engine. The best fits are final expense after selling a big policy, term policies near expiry or their conversion deadline, and family members. Run one email and mail campaign, measure it, and move on.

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

## Phase 2B: Organic growth engine (the main engine)

Pick a focus and stay consistent. Organic growth costs time, not money, and usually takes 3–6 months to build momentum.

**Niche (choose one to lead with)**
- [ ] Decide the lead niche. Recommended: **seniors / final expense and policy reviews** (it fits the settlement experience). Second choice: **new homeowners / mortgage protection**. If anyone on the team is bilingual, **Spanish-speaking families** is underserved and very referral-driven.

**Settlement pipeline → Lifestone Life (weekly, ongoing)**
- [ ] With Robert: every new settlement inquiry that doesn't qualify is asked, "Would you like a free review with our life insurance team?" A yes creates a consented Lifestone Life lead.
- [ ] Settlement clients after funding: offer a final expense review.
- [ ] Claude builds a "Send to Lifestone Life" step (or form) so the settlement team can pass these leads straight into the CRM, tagged `settlement-referral`, with results tracked in Reports.

**Short-form video (biggest organic channel for agents today)**
- [ ] Set up business profiles on TikTok, Instagram, YouTube (Shorts) and a Facebook Page, all named "Lifestone Life Insurance" and linking to lifestonelife.com.
- [ ] Post 3–5 short educational videos a week (30–60 seconds, filmed on your phone). Education, not hype; accurate claims; no carrier names or prices without approval.
- [ ] Every video ends with "Free review: lifestonelife.com" or "DM me REVIEW".
- [ ] Claude writes scripts in batches of 10. The idea bank is below.

**Client referrals and retention**
- [ ] At every policy delivery: thank the client, ask for a Google review, and ask "Who else in your family should have this checked?"
- [ ] Use the CRM's "Coming up" panel for birthday and policy-anniversary check-ins, and do a yearly review with every client.
- [ ] Claude adds CRM templates for the delivery thank-you, review request, referral ask, birthday and annual review.

**Community and local**
- [ ] Join the chamber of commerce and one networking group (e.g. BNI).
- [ ] Give one free "Protect your family" talk a month (church, senior center, community center, local employer).
- [ ] Be helpful (not salesy) in local Facebook groups, and answer questions on Reddit (r/LifeInsurance) and Quora.
- [ ] Local press pitch: "Third-generation Lighthouse Point family business expands into life insurance." Claude drafts it.

**LinkedIn**
- [ ] Update your profile (headline, About, license, experience) and post the license announcement. Claude wrote drafts.
- [ ] Create a LinkedIn Company Page for "Lifestone Life Insurance" once the DBA is registered.
- [ ] Post once a week: a tip, a story, or a myth busted.

**Optional: a starter lead test while organic builds**
- [ ] Buy a small batch (25–50) of **exclusive** final expense or mortgage protection leads, from vendors that provide proof of consent (TrustedForm or Jornaya certificates). Tag them `bought-[vendor]` in the CRM and track cost per policy.

**Video idea bank (first 30)**
1. What happens to your mortgage if you die?
2. Can you get life insurance at 70? At 80?
3. Term vs whole life in 60 seconds
4. The term conversion deadline nobody tells you about
5. Why your work life insurance probably isn't enough
6. How much life insurance do you actually need? (the quick math)
7. What is final expense insurance?
8. What a funeral really costs in Florida
9. 3 mistakes I see on old life insurance policies
10. Never cancel your old policy before this happens
11. Do you need a medical exam? (not always)
12. What "guaranteed issue" really means
13. Can you sell your life insurance policy? (yes: life settlements explained)
14. Who should be your beneficiary? (and who shouldn't)
15. Why naming a minor as beneficiary causes problems
16. Life insurance for stay-at-home parents
17. Mortgage protection explained
18. What is universal life insurance, simply?
19. Is whole life ever worth it?
20. Smokers: how it affects your price (and quitting)
21. How to check if a deceased parent had a policy
22. What to do when your term policy is about to end
23. Life insurance for small business owners
24. Myth: "I'm young, I don't need it"
25. Myth: "Life insurance is too expensive"
26. How an independent agent shops many carriers for you
27. A day in the life of a third-generation insurance family
28. Questions to ask before you buy any policy
29. What happens if you miss a payment (grace periods)
30. Your policy review checklist (comment REVIEW)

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

## Phase 4B: Team building (after about 6 months of personal production)

- [ ] **Know your numbers first** (CRM Reports): cost per lead, contact rate, close rate, average annual premium, chargeback rate, and policies per week by lead source.
- [ ] **Ask the IMO:** your contract level and how to move up, the level for agents under you (your override is the gap), who covers chargebacks and agent debt, the release policy, and whether they have lead programs or recruiting support.
- [ ] Build a **small, quality team (2–5 agents)**. The edge to recruit with: "we provide warm leads" (settlement referrals, database responses, inbound from video and Google), not "buy your own".
- [ ] For each agent: training, scripts, compliance basics, a Quo number, a CRM login, and weekly reviews of their numbers.
- [ ] Then scale with a vetted lead program: exclusive leads with proof of consent, bought through the agency at negotiated rates, or company-funded in exchange for a larger commission share.
- [ ] Put agent agreements in writing (commission splits, lead costs, chargebacks, who owns the book).

## Phase 5: Paid ads (later)

- [ ] Start only once landing pages convert organically and you know your numbers (cost per lead you can afford, close rate).
- [ ] Get ad copy approved by compliance or the carriers first.
- [ ] Add Google Ads and Meta conversion tracking (Claude) and update the privacy policy to match.

---

## Done

- [x] Website with quote quiz, callback and policy review flows
- [x] CRM with "Found us via" source tracking and Reports → By channel
- [x] Sitemap, canonical tags, business details and FAQ markup for Google
