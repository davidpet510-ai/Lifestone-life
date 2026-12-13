#!/usr/bin/env python3
"""
Builds the Articles section: articles/index.html and one page per article.

Edit the ARTICLES list below, then run:  python3 scripts/build-learn.py
It rewrites articles/*.html and the <url> list in sitemap.xml. Commit the result.
Every article is educational; a licensed agent should read it before it goes live.
"""
import html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://rooklife.com'
UPDATED = '2026-12-13'
UPDATED_LABEL = 'December 2026'
REVIEWER = 'Reviewed by the licensed agents at Rook Life'


def cta(title='See your suggested coverage in about a minute.',
        text='Rook asks a few easy questions and suggests an amount and type. A licensed agent takes it from there. Free, no sign-up.'):
    return f'''<div class="art-cta"><b>{title}</b><p>{text}</p><a href="../start.html" data-track="Clicked “Get my estimate with Rook” in an article">Get my estimate with Rook <i aria-hidden="true">→</i></a></div>'''


ARTICLES = [
    {
        'slug': 'how-much-life-insurance-do-i-need',
        'image': 'how-much-life-insurance.jpg',
        'alt': 'A young family together on their front porch',
        'cat': 'Coverage basics',
        'title': 'How much life insurance do I need?',
        'seo_title': 'How Much Life Insurance Do I Need? A Simple Way to Figure It Out',
        'dek': 'Two simple ways to find a coverage amount that would actually take care of the people who count on you, with a real example.',
        'desc': 'Learn how much life insurance you need using the 10× income rule and the DIME method, with a step-by-step example. Free help from licensed agents.',
        'minutes': 6,
        'takeaways': [
            'A common starting point is 10 to 12 times your yearly income.',
            'The DIME method (debt, income, mortgage, education) gives a more personal number.',
            'Subtract coverage you already have, like a work policy, and savings your family could use.',
            'Stay-at-home parents need coverage too: replacing their work costs real money.',
        ],
        'body': f'''
<h2>Start with one question</h2>
<p>Life insurance isn’t really about you. It’s about the people who would feel it financially if you were gone. So the right amount starts with a simple question: <strong>if something happened to me tomorrow, what would my family need to keep their life on track?</strong></p>
<p>For most families, that means replacing income for a number of years, paying off the house and other debts, and covering big future costs like college. There are two easy ways to put a number on it.</p>

<h2>Method 1: the 10× income rule</h2>
<p>The quickest rule of thumb is <strong>10 to 12 times your yearly income</strong>. If you earn $70,000, that’s roughly $700,000 to $840,000 of coverage.</p>
<p>It’s a fine starting point, but it ignores the details that make your situation yours: a big mortgage, young kids, or savings you’ve already built. That’s where the second method helps.</p>

<h2>Method 2: the DIME method</h2>
<p>DIME stands for the four things your coverage usually needs to handle:</p>
<ul>
<li><strong>Debt:</strong> car loans, credit cards, student loans, plus final expenses like a funeral.</li>
<li><strong>Income:</strong> your yearly income times the number of years your family would need it. Ten years is a common choice.</li>
<li><strong>Mortgage:</strong> what’s left on your home loan, so your family can stay put.</li>
<li><strong>Education:</strong> what you’d like to set aside for your kids’ schooling.</li>
</ul>
<p>Add those up, then subtract what your family would already have: life insurance through work, other policies, and savings you’d want used this way.</p>

<div class="example">
<p><strong>Example: Maria, 38, married with two kids</strong></p>
<table class="math">
<tr><td>Debts and final expenses</td><td>$25,000</td></tr>
<tr><td>Income: $70,000 × 10 years</td><td>$700,000</td></tr>
<tr><td>Mortgage balance</td><td>$280,000</td></tr>
<tr><td>College: 2 kids × $50,000</td><td>$100,000</td></tr>
<tr><td>Minus life insurance through work</td><td>−$70,000</td></tr>
<tr><td>Minus savings set aside</td><td>−$35,000</td></tr>
<tr class="total"><td>Coverage to consider</td><td>about $1,000,000</td></tr>
</table>
</div>
<p>Notice how much higher that is than the simple rule. That’s normal for a young family with a mortgage, and it’s why a quick check of your own numbers is worth a minute.</p>

{cta()}

<h2>Don’t forget these</h2>
<h3>Work coverage usually isn’t enough</h3>
<p>Many employers offer life insurance worth one or two times your salary. It’s a great perk, but it’s usually far less than a family needs, and it typically ends if you leave or lose the job. Think of it as a bonus on top of your own policy, not a replacement.</p>
<h3>Stay-at-home parents need coverage too</h3>
<p>A parent who stays home doesn’t earn a paycheck, but childcare, driving, cooking and running a household cost real money to replace. Many families cover both parents for that reason.</p>
<h3>Match the length to the need</h3>
<p>With term life insurance, you also choose how long coverage lasts. A good rule is to cover the years your family would need you most: until the youngest child is on their own or the mortgage is paid off. For many families, that’s 20 to 30 years.</p>

<h2>The bottom line</h2>
<p>The right amount is the one that would let your family keep their home, their plans and their routine. Start with 10× your income, sharpen it with DIME, and then have a licensed agent check it against real quotes. It costs nothing to compare.</p>
''',
        'faq': [
            ('Is 10 times my income enough life insurance?', 'It’s a reasonable starting point, but it can fall short if you have a large mortgage, young children or other big debts. The DIME method gives a more personal number.'),
            ('Should a stay-at-home parent have life insurance?', 'Usually, yes. Replacing childcare, transportation and household work can cost a family a lot each year, so many families cover both parents.'),
            ('Can I have more than one life insurance policy?', 'Yes. Many people keep a work policy and their own policy, or combine policies of different lengths so coverage steps down as needs shrink.'),
        ],
    },
    {
        'slug': 'term-vs-permanent-life-insurance',
        'image': 'term-vs-permanent.jpg',
        'alt': 'An advisor going over coverage options with a couple',
        'cat': 'Types of coverage',
        'title': 'Term vs. permanent life insurance: which is right for you?',
        'seo_title': 'Term vs. Permanent Life Insurance: Whole, Universal and More, Explained',
        'dek': 'Term covers you for a set number of years. Permanent lasts your whole life. Here’s how they compare, including whole and universal life.',
        'desc': 'Compare term and permanent life insurance, including whole life and universal life. Learn how each works, what they cost and who each one fits best.',
        'minutes': 7,
        'takeaways': [
            'Term life covers a set period, often 10 to 30 years, and usually costs the least.',
            'Permanent life, including whole and universal life, is designed to last your whole life and can build cash value.',
            'Permanent coverage typically costs much more than term for the same amount.',
            'Many families start with term; permanent often fits lifelong needs like final expenses or leaving a legacy.',
        ],
        'body': f'''
<h2>The short version</h2>
<p>There are two main families of life insurance. <strong>Term life</strong> protects you for a set number of years. <strong>Permanent life</strong> is designed to protect you for your entire life and usually builds a savings-like cash value along the way. Neither is “better.” They do different jobs.</p>

<h2>How term life insurance works</h2>
<p>You pick a coverage amount and a length, often 10, 15, 20, 25 or 30 years. As long as you pay the premium, your beneficiaries receive the death benefit if you pass away during that term. With most level term policies, your price stays the same the whole time.</p>
<p>When the term ends, so does the coverage. Many policies let you keep it going year by year at a much higher price, and many include a <strong>conversion option</strong> that lets you switch to a permanent policy without new health questions, within a set window.</p>
<p><strong>Term fits best when</strong> you need a lot of coverage for a specific stretch of time: raising kids, paying off a mortgage, or replacing income until retirement.</p>

<h2>How permanent life insurance works</h2>
<p>Permanent coverage is designed to last your whole life as long as premiums are paid. Part of what you pay can build <strong>cash value</strong> over time, which you may be able to borrow against. There are a few main types:</p>
<ul>
<li><strong>Whole life:</strong> fixed premiums, a guaranteed death benefit and cash value that grows at a guaranteed rate. Simple and predictable, and usually the most expensive.</li>
<li><strong>Universal life (UL):</strong> more flexibility in how much and when you pay, with cash value that earns interest. Some versions, called guaranteed universal life, focus on a lifetime death benefit at a lower price with little cash value.</li>
<li><strong>Indexed universal life (IUL):</strong> a type of universal life where cash value growth is tied to a stock market index, with limits on both gains and losses.</li>
<li><strong>Final expense:</strong> a small whole life policy meant to cover funeral and end-of-life costs, often with no medical exam.</li>
</ul>
<p><strong>Permanent fits best when</strong> the need never goes away: covering final expenses, leaving money to children or a cause, or planning an estate.</p>

{cta('Not sure which type fits you?', 'Rook suggests a starting type and amount based on a few easy answers, and a licensed agent walks you through both options.')}

<h2>Side by side</h2>
<div class="cmp-wrap"><table class="cmp">
<tr><th></th><th>Term life</th><th>Permanent life</th></tr>
<tr><td>How long</td><td>A set period, often 10–30 years</td><td>Your whole life, as long as premiums are paid</td></tr>
<tr><td>Price</td><td>Usually the lowest for the most coverage</td><td>Usually much higher for the same amount</td></tr>
<tr><td>Cash value</td><td>None</td><td>Usually yes, it builds over time</td></tr>
<tr><td>Best for</td><td>Income, mortgage, raising kids</td><td>Final expenses, legacy, estate planning</td></tr>
<tr><td>Flexibility</td><td>Simple; often convertible to permanent</td><td>Varies by type; universal life is the most flexible</td></tr>
</table></div>

<h2>Can you mix them?</h2>
<p>Yes, and many families do. A common setup is a large term policy for the busy, high-need years plus a smaller permanent policy for lifelong needs. You might also convert part of a term policy to permanent later, if the policy allows it.</p>

<h2>The bottom line</h2>
<p>If you need the most protection for the lowest price during your working years, term is usually the place to start. If you want coverage that lasts no matter how long you live, or you’re planning for final costs or a legacy, permanent may be the better fit. A licensed agent can show you both side by side, with real quotes.</p>
''',
        'faq': [
            ('Can I convert term life insurance to permanent?', 'Many term policies include a conversion option that lets you switch to a permanent policy without new health questions, usually before a certain age or within a set window. Check your policy or ask your agent.'),
            ('What happens when my term policy ends?', 'Coverage stops. Some policies let you continue year to year at a much higher price, and some can be converted to permanent coverage. Others simply end.'),
            ('Do my beneficiaries get the cash value too?', 'With most permanent policies, beneficiaries receive the death benefit, and the cash value isn’t paid on top of it unless the policy is set up that way. Your agent can explain how a specific policy works.'),
        ],
    },
    {
        'slug': 'how-much-does-life-insurance-cost',
        'image': 'life-insurance-cost.jpg',
        'alt': 'A couple at sunset as one proposes',
        'cat': 'Pricing',
        'title': 'How much does life insurance cost? What goes into your price',
        'seo_title': 'How Much Does Life Insurance Cost? 9 Things That Affect Your Price',
        'dek': 'Your price comes down to a handful of things, some you can’t change and some you can. Here’s what insurers look at and how to keep costs down.',
        'desc': 'What affects the cost of life insurance: age, health, tobacco use, coverage amount, term length and more. Plus simple ways to lower your price.',
        'minutes': 6,
        'takeaways': [
            'Age, health and tobacco use are the biggest factors in your price.',
            'Term life is usually far less expensive than permanent coverage for the same amount.',
            'Buying sooner usually costs less, because rates are based on your age when you apply.',
            'Comparing several insurers matters: each one prices the same person differently.',
        ],
        'body': f'''
<h2>Why there’s no single price</h2>
<p>Life insurance is priced person by person. Two neighbors buying the same policy can pay very different amounts, because the insurer is estimating risk based on who you are. That’s also why “starting at” prices online rarely match what most people actually pay.</p>

<h2>What insurers look at</h2>
<ol>
<li><strong>Your age.</strong> The younger you are when you buy, the less you usually pay. Many insurers price by your age at your nearest birthday, so rates can go up a few months before your birthday.</li>
<li><strong>Your health.</strong> Insurers place you in a rating class based on your health history, current conditions, medications, and sometimes blood pressure and cholesterol.</li>
<li><strong>Tobacco and nicotine.</strong> One of the biggest factors. Smokers and vapers often pay two to three times as much or more. Many insurers want you nicotine-free for at least a year before giving non-tobacco rates.</li>
<li><strong>Coverage amount.</strong> More coverage costs more, though the price per dollar of coverage often gets better at higher amounts.</li>
<li><strong>Term length.</strong> A 30-year term costs more per year than a 10-year term, because the insurer covers you for longer.</li>
<li><strong>Type of policy.</strong> Permanent coverage like whole life costs much more than term for the same amount.</li>
<li><strong>Sex.</strong> Women usually pay less, because they live longer on average.</li>
<li><strong>Family history.</strong> Some insurers consider conditions that run in your family, like heart disease before a certain age.</li>
<li><strong>Driving record, job and hobbies.</strong> Serious violations, dangerous jobs or risky hobbies like skydiving can raise your price.</li>
</ol>

{cta('See what fits your situation', 'Rook suggests a coverage amount and type in about a minute. Then a licensed agent compares real prices from several insurers for you.')}

<h2>Ways to keep your price down</h2>
<ul>
<li><strong>Buy sooner rather than later.</strong> Your rate is generally locked in for the length of a level term policy, so buying younger keeps it lower for years.</li>
<li><strong>Choose the right amount and length.</strong> Covering what your family actually needs, not more, keeps premiums in check.</li>
<li><strong>Start with term if it fits.</strong> It usually gives the most coverage for the money.</li>
<li><strong>Quit tobacco.</strong> If you’ve quit, ask when you’d qualify for non-tobacco rates.</li>
<li><strong>Pay yearly if you can.</strong> Many insurers charge a little less when you pay once a year instead of monthly.</li>
<li><strong>Compare insurers.</strong> Each company weighs health and lifestyle differently, so the same person can get very different prices. An independent agent can compare them for you.</li>
</ul>

<h2>Do I need a medical exam?</h2>
<p>Not always. Many insurers can approve healthy applicants for a good amount of coverage using health questions and records checks instead of an exam. Larger amounts, older ages or certain health conditions may still call for an exam or bloodwork. When an exam is needed, the insurer typically pays for it.</p>

<h2>The bottom line</h2>
<p>Your price depends mostly on your age, health and tobacco use, plus how much coverage you choose and for how long. You can’t change your age, but you can buy sooner, right-size your coverage and compare insurers. Getting a quote is free.</p>
''',
        'faq': [
            ('Does my life insurance price go up every year?', 'With a level term policy, your price usually stays the same for the whole term. Some other policy types can change. Your agent will tell you exactly how your policy works.'),
            ('Is life insurance through work cheaper?', 'Basic work coverage is often free or low cost, but it’s usually a small amount, and it typically ends if you leave the job. Most people add their own policy for that reason.'),
            ('Who pays for the medical exam?', 'When an exam is required, the insurance company typically pays for it, and it can often be done at your home or office.'),
        ],
    },
    {
        'slug': 'life-insurance-for-seniors-over-60',
        'image': 'life-insurance-seniors.jpg',
        'alt': 'A grandparent walking hand in hand with a young child',
        'cat': 'Life stages',
        'title': 'Life insurance for seniors over 60: your options',
        'seo_title': 'Life Insurance for Seniors Over 60: Term, Final Expense and More',
        'dek': 'It’s not too late. Here are the main types of coverage available in your 60s, 70s and beyond, and what each one is good for.',
        'desc': 'Life insurance options for seniors over 60: term life, guaranteed universal life, final expense and guaranteed issue. What each covers and what to watch for.',
        'minutes': 6,
        'takeaways': [
            'Many people can still get coverage in their 60s and 70s, and some types into their 80s.',
            'Term and guaranteed universal life can cover larger amounts for those in reasonable health.',
            'Final expense policies are smaller whole life policies, often with no medical exam.',
            'Never cancel an existing policy until a new one is approved and in force.',
        ],
        'body': f'''
<h2>Why people buy life insurance later in life</h2>
<p>Needs change after 60, but they don’t always go away. Common reasons include:</p>
<ul>
<li><strong>Final expenses:</strong> funerals and end-of-life costs can easily run into the thousands.</li>
<li><strong>Protecting a spouse:</strong> a pension or Social Security check may shrink when one spouse passes away.</li>
<li><strong>Paying off debts:</strong> a mortgage, a car loan or medical bills.</li>
<li><strong>Leaving something behind:</strong> an inheritance for children or grandchildren, or a gift to a cause you care about.</li>
</ul>

<h2>Your main options</h2>
<h3>Term life insurance</h3>
<p>Many insurers still offer 10- or 20-year terms to people in their 60s and sometimes early 70s. It’s often the least expensive way to get a larger amount of coverage for a specific need, like a remaining mortgage. Choices narrow and prices rise with age.</p>
<h3>Guaranteed universal life</h3>
<p>A type of permanent coverage built mainly for the death benefit, designed to last to an advanced age such as 90, 100 or beyond. It usually costs less than whole life because it builds little cash value. It’s a popular choice for leaving an inheritance.</p>
<h3>Final expense (burial) insurance</h3>
<p>A small whole life policy, often in the range of a few thousand dollars up to around $25,000 to $50,000, meant to cover funeral and final costs. Approval is usually based on a few health questions, with no medical exam, and the coverage lasts for life.</p>
<h3>Guaranteed issue</h3>
<p>No health questions at all, so it’s an option when health makes other coverage hard to get. The trade-offs: higher prices for the amount, and usually a <strong>waiting period</strong>. If you pass away from natural causes in the first two years or so, the policy typically returns the premiums paid plus some interest instead of the full benefit.</p>

{cta('Find out what’s available at your age', 'Answer a few easy questions and Rook suggests a starting point. A licensed agent then checks which insurers fit your age and health.')}

<h2>What to watch out for</h2>
<ul>
<li><strong>Don’t cancel what you have first.</strong> Keep any existing policy until the new one is approved and active. Older policies can have features you can’t get again.</li>
<li><strong>Read “guaranteed acceptance” ads carefully.</strong> They’re real, but they usually come with waiting periods and smaller benefits. If you’re in fair health, you may qualify for better coverage.</li>
<li><strong>Make sure it’s affordable for the long run.</strong> Permanent coverage only works if premiums keep being paid.</li>
<li><strong>Update your beneficiaries.</strong> Check that every policy names the right people.</li>
</ul>

<h2>Health conditions don’t automatically rule you out</h2>
<p>Many people with well-managed conditions like high blood pressure, type 2 diabetes or a past heart issue can still get coverage. Each insurer looks at health differently, which is why comparing several matters more as you get older.</p>

<h2>The bottom line</h2>
<p>There are good options after 60, from term and guaranteed universal life for larger needs to final expense coverage for funeral costs. The right choice depends on what you want the coverage to do and on your health. A licensed agent can compare insurers for you, free.</p>
''',
        'faq': [
            ('Is there an age limit for life insurance?', 'It depends on the insurer and the type of policy. Term coverage gets harder to find in your 70s, while final expense and guaranteed issue policies are often available into your 80s.'),
            ('Do seniors need a medical exam?', 'Often not. Final expense and many smaller policies use health questions instead of an exam. Larger amounts may still require one.'),
            ('Is final expense insurance the same as burial insurance?', 'Yes. Both names describe a small whole life policy meant to cover funeral and end-of-life costs.'),
        ],
    },
    {
        'slug': 'should-life-insurance-cover-my-mortgage',
        'image': 'mortgage-life-insurance.jpg',
        'alt': 'A couple standing in front of their home',
        'cat': 'Homeowners',
        'title': 'Should life insurance cover my mortgage?',
        'seo_title': 'Should Life Insurance Cover My Mortgage? Term Life vs. Mortgage Protection',
        'dek': 'Your home is likely your family’s biggest expense. Here’s how to make sure they could keep it, and why the type of policy you choose matters.',
        'desc': 'Should your life insurance cover your mortgage? Compare term life and mortgage protection insurance, and learn how much coverage to get for your home.',
        'minutes': 5,
        'takeaways': [
            'Covering your mortgage helps your family stay in the home if something happens to you.',
            'A regular term life policy pays your family, who can decide how to use the money.',
            'Mortgage protection insurance often pays the lender, and the payout may shrink as your balance does.',
            'Match the term length to the years left on your mortgage, and add income needs on top.',
        ],
        'body': f'''
<h2>Why it matters</h2>
<p>For most families, the mortgage is the biggest monthly bill. If the person whose income helps pay it passes away, the family may face a hard choice: struggle to keep up with payments, or sell the home. Life insurance that covers the mortgage takes that choice off the table.</p>

<h2>Two ways to do it</h2>
<h3>Option 1: a term life insurance policy</h3>
<p>You buy a term policy at least as large as your mortgage balance, for about as many years as you have left to pay. If you pass away during the term, <strong>your family receives the money</strong>. They can pay off the house, keep making the payments and use the rest for living costs, or do whatever makes the most sense at the time.</p>
<h3>Option 2: mortgage protection insurance</h3>
<p>Mortgage protection insurance is often marketed to new homeowners by mail. It’s designed specifically to pay off your mortgage. Many of these policies <strong>pay the lender directly</strong>, and the benefit often <strong>decreases</strong> as your loan balance goes down, while the premium stays the same. Approval can be easier, which may help if you have health issues.</p>

<div class="cmp-wrap"><table class="cmp">
<tr><th></th><th>Term life insurance</th><th>Mortgage protection</th></tr>
<tr><td>Who gets paid</td><td>Your beneficiaries</td><td>Often the lender</td></tr>
<tr><td>Payout over time</td><td>Usually stays the same</td><td>Often shrinks with your loan</td></tr>
<tr><td>Flexibility</td><td>Family decides how to use it</td><td>Goes to the mortgage</td></tr>
<tr><td>If you refinance or move</td><td>Coverage stays with you</td><td>May need a new policy</td></tr>
<tr><td>Approval</td><td>Based on health; best prices if healthy</td><td>Often simpler, fewer questions</td></tr>
</table></div>
<p>For many healthy homeowners, a term life policy offers more flexibility for a similar or lower price. Mortgage protection can still make sense in some situations, especially when health makes regular coverage harder to get.</p>

{cta('How much coverage would protect your home?', 'Tell Rook about your mortgage and family, and see a suggested amount in about a minute. A licensed agent can compare both options for you.')}

<h2>How much coverage to get</h2>
<p>Start with your <strong>remaining mortgage balance</strong>, then think about what else your family would need. Paying off the house solves one big bill, but there are still groceries, utilities, insurance, property taxes and kids to raise.</p>
<div class="example">
<p><strong>Example:</strong> You owe $300,000 with 25 years left, and earn $65,000 a year. A 25-year term policy for at least $300,000 covers the house. Adding several years of income, say $300,000 to $500,000 more, helps your family keep up with everything else. That points to roughly $600,000 to $800,000 of coverage.</p>
</div>
<p>If you and a partner both earn income toward the mortgage, consider covering both of you.</p>

<h2>Don’t confuse it with PMI</h2>
<p>Private mortgage insurance (PMI) is something different. Lenders often require it when your down payment is under 20%, and it <strong>protects the lender</strong> if you stop making payments. It does nothing for your family if you pass away.</p>

<h2>The bottom line</h2>
<p>Covering your mortgage is one of the most practical reasons to own life insurance. For most families, a term policy sized to the mortgage plus some income does the job and keeps the money in your family’s hands.</p>
''',
        'faq': [
            ('Is mortgage protection insurance required?', 'No. Mortgage protection insurance is optional. Private mortgage insurance (PMI) may be required by your lender, but it protects the lender, not your family.'),
            ('What happens to my term policy if I refinance or move?', 'Nothing. A term life policy belongs to you, not your loan, so it keeps covering you whether you refinance, pay off early or buy a new home.'),
            ('Will the payout go to the bank?', 'With a regular term life policy, the money goes to the beneficiaries you name. They can use it to pay off the mortgage or for anything else.'),
        ],
    },
]

ORDER = [a['slug'] for a in ARTICLES]
BY = {a['slug']: a for a in ARTICLES}
STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg>'


def head(title, desc, canonical, image, og_type, extra_ld):
    ld = ''.join(f'\n<script type="application/ld+json">\n{json.dumps(x, ensure_ascii=False)}\n</script>' for x in extra_ld)
    e = html.escape
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{e(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canonical}">
<link rel="icon" href="../favicon.ico" sizes="any">
<link rel="icon" href="../favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="manifest" href="../site.webmanifest">
<meta name="theme-color" content="#14263F">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Rook Life">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{image}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;display=swap">
<link rel="stylesheet" href="../css/home.css">
<link rel="stylesheet" href="../css/inner.css">
<link rel="stylesheet" href="../css/articles.css">{ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="top" id="top">
  <div class="w">
    <a href="../index.html" class="brand" aria-label="Rook Life home"><img src="../images/brand/rook-life-horizontal-primary.svg" width="148" height="34" alt="Rook Life"></a>
    <nav aria-label="Main">
      <a href="../index.html#how">How it works</a>
      <a href="../index.html#why">Why Rook</a>
      <a href="../index.html#coverage">Coverage</a>
      <a href="./" aria-current="page">Articles</a>
      <a href="../index.html#faq">FAQ</a>
      <a href="../policy-review.html">Policy review</a>
    </nav>
    <div class="r">
      <a class="pill p-line" href="tel:+19542056233">(954) 205-6233</a>
      <a class="pill p-rook" href="../start.html" data-ask-rook>{STAR}Ask Rook</a>
    </div>
  </div>
</header>

<main id="main">
'''


FOOT = f'''</main>

<footer>
  <div class="w">
    <div class="ft-top">
      <div><img src="../images/brand/rook-life-horizontal-primary.svg" width="140" height="32" alt="Rook Life"><p>Life insurance, figured out in minutes. 50+ years in business.</p></div>
      <nav class="ft-col" aria-label="Footer"><p class="ft-h">Explore</p><a href="../index.html#how">How it works</a><a href="../index.html#why">Why Rook</a><a href="../index.html#coverage">Coverage options</a><a href="./">Articles</a><a href="../index.html#faq">FAQ</a><a href="../policy-review.html">Free policy review</a></nav>
      <div class="ft-col"><p class="ft-h">Contact</p><a href="tel:+19542056233">(954) 205-6233</a><a href="mailto:policies@rooklife.com" style="overflow-wrap:anywhere">policies@rooklife.com</a><span>Mon–Fri 9–5 EST</span><span>2211 E Sample Rd, Suite 205<br>Lighthouse Point, FL 33064</span></div>
    </div>
    <div class="ft-legal">
      <p>Rook Life is a trade name of [AGENCY LEGAL NAME], a licensed insurance agency headquartered in Florida, License #[AGENCY LICENSE #]. Insurance products are offered through licensed agents. <a href="https://licenseesearch.fldfs.com/" target="_blank" rel="noopener">Verify a Florida insurance license</a>.</p>
      <p>We are an insurance agency, not an insurance company. All coverage is subject to underwriting and approval by the issuing insurance carrier. Agents may receive compensation from insurance carriers for policies sold. Articles are for general education only and are not financial, legal or tax advice.</p>
      <div class="ft-bottom"><span>© 2026 [AGENCY LEGAL NAME]. All rights reserved.</span><span><a href="../privacy.html">Privacy Policy</a> · <a href="../terms.html">Terms &amp; Conditions</a></span></div>
    </div>
  </div>
</footer>

<div class="sticky"><a class="s1" href="tel:+19542056233">Call now</a><a class="s2 s-rook" href="../start.html" data-ask-rook>{STAR}Ask Rook</a></div>

<script src="../js/site.js"></script>
<script src="../js/quote-flow.js"></script>
</body>
</html>
'''


def card(a, feature=False):
    e = html.escape
    return f'''<a class="lcard{' feature' if feature else ''}" href="{a['slug']}.html"><img src="../images/articles/{a['image']}" alt="{e(a['alt'])}" loading="lazy" width="1600" height="900"><div class="in"><span class="cat">{e(a['cat'])}</span><h2>{e(a['title'])}</h2><p>{e(a['dek'])}</p><span class="more">Read article · {a['minutes']} min →</span></div></a>'''


def publisher():
    return {'@type': 'Organization', 'name': 'Rook Life', 'url': SITE + '/', 'logo': {'@type': 'ImageObject', 'url': SITE + '/icon-512.png'}}


def article_page(a):
    e = html.escape
    url = f'{SITE}/articles/{a["slug"]}.html'
    img = f'{SITE}/images/articles/{a["image"]}'
    ld = [
        {'@context': 'https://schema.org', '@type': 'Article', 'headline': a['title'], 'description': a['desc'], 'image': img,
         'datePublished': UPDATED, 'dateModified': UPDATED, 'author': publisher(), 'publisher': publisher(), 'mainEntityOfPage': url},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Articles', 'item': SITE + '/articles/'},
            {'@type': 'ListItem', 'position': 3, 'name': a['title'], 'item': url}]},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': ans}} for q, ans in a['faq']]},
    ]
    others = [BY[s] for s in ORDER if s != a['slug']][:3]
    take = ''.join(f'<li>{e(t)}</li>' for t in a['takeaways'])
    faq = ''.join(f'<details><summary>{e(q)}</summary><p>{e(ans)}</p></details>' for q, ans in a['faq'])
    return head(a['seo_title'] + ' | Rook Life', a['desc'], url, img, 'article', ld) + f'''<article>
<header class="art-head">
  <p class="crumbs"><a href="../index.html">Home</a> › <a href="./">Articles</a></p>
  <span class="kicker">{e(a['cat'])}</span>
  <h1>{e(a['title'])}</h1>
  <p class="dek">{e(a['dek'])}</p>
  <div class="byline"><img src="../images/brand/rook-life-icon-primary.svg" alt=""><div><b>{REVIEWER}</b>{a['minutes']} min read · Updated {UPDATED_LABEL}</div></div>
</header>
<div class="art-hero"><img src="../images/articles/{a['image']}" alt="{e(a['alt'])}" width="1600" height="900"></div>
<div class="prose">
<div class="takeaways"><p class="t">Key takeaways</p><ul>{take}</ul></div>
{a['body'].strip()}
</div>
<section class="art-faq" aria-labelledby="faq-title"><h2 id="faq-title">Common questions</h2>{faq}</section>
<p class="art-note">This article is for general education and isn’t financial, legal or tax advice. Coverage, prices and availability depend on the insurance company and your situation. A licensed agent can help you with your specific needs.</p>
</article>
<section class="related" aria-labelledby="rel-title"><h2 id="rel-title">Keep learning</h2><div class="lgrid">{''.join(card(o) for o in others)}</div></section>
''' + FOOT


def hub_page():
    url = SITE + '/articles/'
    ld = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Articles: life insurance in plain English', 'url': url,
           'hasPart': [{'@type': 'Article', 'headline': a['title'], 'url': f'{SITE}/articles/{a["slug"]}.html'} for a in ARTICLES]}]
    first, rest = ARTICLES[0], ARTICLES[1:]
    return head('Life Insurance Articles in Plain English | Rook Life',
                'Simple, honest guides to life insurance: how much you need, term vs. permanent, what it costs, coverage for seniors and protecting your mortgage.',
                url, f'{SITE}/images/articles/{first["image"]}', 'website', ld) + f'''<section class="lh">
  <div class="w">
    <span class="kicker">Articles</span>
    <h1>Life insurance,<br><em>in plain English.</em></h1>
    <p>Short, honest guides to help you understand your options before you talk to anyone. Reviewed by our licensed agents.</p>
  </div>
</section>
<section class="w"><div class="lgrid">{card(first, True)}{''.join(card(a) for a in rest)}</div></section>
''' + FOOT


def write(path, text):
    with open(os.path.join(ROOT, path), 'w', encoding='utf-8') as f:
        f.write(text)


def main():
    os.makedirs(os.path.join(ROOT, 'articles'), exist_ok=True)
    write('articles/index.html', hub_page())
    for a in ARTICLES:
        write(f'articles/{a["slug"]}.html', article_page(a))
    pages = ['/', '/start.html', '/policy-review.html', '/articles/'] + [f'/articles/{s}.html' for s in ORDER]
    urls = '\n'.join(f'  <url><loc>{SITE}{p}</loc><lastmod>{UPDATED}</lastmod></url>' for p in pages)
    write('sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n')
    print('built', len(ARTICLES), 'articles')


if __name__ == '__main__':
    main()
