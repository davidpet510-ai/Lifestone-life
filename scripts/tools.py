"""
Free tools: tools/index.html and one page per tool. Run scripts/build-site.py to rebuild.

Each tool runs entirely in the visitor's browser. Nothing typed into a tool is saved or sent;
js/tools.js only notes "Used the ..." in their site-activity list for the agent.
Figures are educational estimates, never price quotes.
"""
import html
from sitekit import SITE, head, FOOT, publisher, write

e = html.escape

ICON = {
    'calc': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11v6M8 15h.01M12 15h.01"/>',
    'calendar': '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M9 14h2v2H9z"/>',
    'flower': '<path d="M9 21h6V11H9z"/><path d="M12 11V8"/><path d="M12 3c1.3 1.5 1.3 2.7 0 4.2-1.3-1.5-1.3-2.7 0-4.2z"/><path d="M7 21h10"/>',  # candle
    'hourglass': '<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>',
    'home': '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
    'child': '<circle cx="12" cy="6" r="3"/><path d="M7 21v-5a5 5 0 0 1 10 0v5"/>',
    'umbrella': '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0"/>',
    'folder': '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8"/>',
    'check': '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 13l2 2 4-4"/>',
}


def icon(k):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[k]}</svg>'


# ---------- form helpers ----------
def money(id_, label, value, hint='', full=False):
    v = f'{value:,}' if value != '' else ''
    return f'''<label class="f{' full' if full else ''}" for="{id_}"><span>{label}</span><div class="in"><i>$</i><input id="{id_}" inputmode="numeric" autocomplete="off" data-money value="{v}"></div>{f'<small>{hint}</small>' if hint else ''}</label>'''


def number(id_, label, value, suffix='', hint='', step='1', full=False):
    return f'''<label class="f{' full' if full else ''}" for="{id_}"><span>{label}</span><div class="in"><input id="{id_}" type="number" inputmode="decimal" step="{step}" min="0" value="{value}">{f'<b>{suffix}</b>' if suffix else ''}</div>{f'<small>{hint}</small>' if hint else ''}</label>'''


def select(id_, label, options, value, hint='', full=False):
    opts = ''.join(f'<option value="{v}"{" selected" if str(v) == str(value) else ""}>{t}</option>' for v, t in options)
    return f'''<label class="f{' full' if full else ''}" for="{id_}"><span>{label}</span><div class="in"><select id="{id_}">{opts}</select></div>{f'<small>{hint}</small>' if hint else ''}</label>'''


def chips(name, options, value):
    return '<div class="chips" role="radiogroup">' + ''.join(
        f'<label><input type="radio" name="{name}" value="{v}"{" checked" if v == value else ""}>{t}</label>' for v, t in options) + '</div>'


def text(id_, label, placeholder='', full=False, area=False):
    field = (f'<textarea id="{id_}" rows="3" placeholder="{e(placeholder)}"></textarea>' if area
             else f'<input id="{id_}" autocomplete="off" placeholder="{e(placeholder)}">')
    return f'''<label class="f{' full' if full else ''}" for="{id_}"><span>{label}</span><div class="in">{field}</div></label>'''


def result(label, cta='Get my estimate with Rook', alt='', fine=''):
    return f'''<p class="r-lab">{label}</p><p class="r-big" id="r-big">…</p><p class="r-sub" id="r-sub"></p><div class="r-break" id="r-break"></div>
<a class="r-cta" id="r-cta" href="../start.html" data-track="Clicked {e(cta)} from a tool">{cta} <i aria-hidden="true">→</i></a>{alt}
<p class="r-fine">{fine or 'An educational estimate, not a quote or offer of coverage. A licensed agent can review your situation with you.'}</p>'''


AGE_OPTS = [('none', 'No kids at home')] + [(str(i), f'{i} year{"s" if i != 1 else ""} old' if i else 'Under 1') for i in range(0, 18)]

TOOLS = [
    # ------------------------------------------------------------------ 1
    {
        'slug': 'life-insurance-calculator', 'icon': 'calc', 'featured': True,
        'name': 'life insurance calculator',
        'title': 'Life insurance calculator',
        'seo_title': 'Life Insurance Calculator: How Much Coverage Do I Need?',
        'desc': 'Free life insurance calculator. Add up income, mortgage, debts, college and final costs to see how much coverage your family may need. Takes 2 minutes.',
        'dek': 'See how much coverage would take care of the people who count on you. Change any number and your result updates instantly.',
        'card': 'Add up income, mortgage, debts and college to see how much coverage your family may need.',
        'pills': ['Free', 'No sign-up', 'About 2 minutes'],
        'form': f'''<h2>Income</h2><div class="fgrid">
{money('inc', 'Your yearly income', 70000)}
{select('yrs', 'Years to replace it', [(5, '5 years'), (10, '10 years'), (15, '15 years'), (20, '20 years')], 10, 'How long your family would need your paycheck.')}
</div><h2>Debts</h2><div class="fgrid">
{money('mort', 'Mortgage balance', 250000)}
{money('debt', 'Other debts', 20000, 'Car loans, credit cards, student loans.')}
</div><h2>Future costs</h2><div class="fgrid">
{select('kids', 'Kids to put through college', [(i, str(i)) for i in range(0, 6)], 2)}
{money('coll', 'College per child', 50000)}
{money('fin', 'Final expenses', 15000, 'Funeral and end-of-life costs.', full=True)}
</div><h2>What you already have</h2><div class="fgrid">
{money('have', 'Life insurance you already have', 0, 'Including coverage through work.')}
{money('save', 'Savings your family could use', 25000)}
</div>''',
        'result': result('Coverage to consider', 'Check it with Rook'),
        'js': r'''
var f = document.getElementById('tool');
RT.bind(f, function () {
  var inc = RT.val('inc'), yrs = RT.val('yrs'), mort = RT.val('mort'), debt = RT.val('debt'), kids = RT.val('kids'),
      coll = RT.val('coll'), fin = RT.val('fin'), have = RT.val('have'), save = RT.val('save');
  var parts = [['Income: ' + RT.short(inc) + ' × ' + yrs + ' years', inc * yrs], ['Mortgage', mort], ['Other debts', debt],
    ['College: ' + kids + ' × ' + RT.short(coll), kids * coll], ['Final expenses', fin]];
  var gross = parts.reduce(function (s, p) { return s + p[1]; }, 0), need = Math.max(0, gross - have - save);
  var shown = need >= 100000 ? RT.round(need, 25000) : RT.round(need, 5000);
  RT.text('r-big', need ? RT.money(shown) : '$0');
  RT.text('r-sub', need ? 'A rough rule of thumb, 10–12× income, would be ' + RT.short(inc * 10) + '–' + RT.short(inc * 12) + '. Your number is based on your own situation.'
    : 'What you already have may cover these needs. A licensed agent can double-check.');
  RT.set('r-break', parts.filter(function (p) { return p[1]; }).map(function (p) { return '<div><span>' + p[0] + '</span><b>' + RT.money(p[1]) + '</b></div>'; }).join('') +
    (have ? '<div class="minus"><span>Coverage you have</span><b>−' + RT.money(have) + '</b></div>' : '') +
    (save ? '<div class="minus"><span>Savings</span><b>−' + RT.money(save) + '</b></div>' : ''));
  RT.note('r-cta', 'Clicked “Check it with Rook” from the life insurance calculator (' + RT.short(shown) + ')');
}, 'life insurance calculator');''',
        'explain': '''<h2>How this calculator works</h2>
<p>It uses the <strong>DIME</strong> method many agents start with: <strong>D</strong>ebts, <strong>I</strong>ncome, <strong>M</strong>ortgage and <strong>E</strong>ducation, plus final expenses. Then it subtracts the coverage and savings your family would already have.</p>
<p>The result is a starting point, not a final answer. Things like a spouse’s income, Social Security survivor benefits or plans to downsize can change what you need. That’s what a quick conversation with a licensed agent is for.</p>
<h2>Tips for a better number</h2>
<ul><li><strong>Use take-home needs, not just salary.</strong> If your family could live on less, you may need fewer years of income.</li>
<li><strong>Don’t count on work coverage alone.</strong> It usually ends if you leave the job.</li>
<li><strong>Cover both parents.</strong> A stay-at-home parent’s work would cost real money to replace.</li></ul>''',
        'faq': [('How much life insurance do I need?', 'A common starting point is 10 to 12 times your income. Adding up your debts, mortgage, college plans and final costs, then subtracting what you already have, gives a more personal number.'),
                ('Should I include my mortgage?', 'Usually, yes. Paying off the mortgage lets your family stay in the home without your income.'),
                ('Is this calculator a quote?', 'No. It estimates how much coverage may fit your situation. Your price depends on your age, health and the insurer, and a licensed agent can get you real quotes.')],
        'related': ['term-length-calculator', 'insurance-age-calculator', 'cost-of-raising-a-child-calculator'],
        'article': 'how-much-life-insurance-do-i-need',
    },
    # ------------------------------------------------------------------ 2
    {
        'slug': 'insurance-age-calculator', 'icon': 'calendar', 'featured': True,
        'name': 'insurance age calculator',
        'title': 'Insurance age calculator',
        'seo_title': 'Insurance Age Calculator: When Does My Life Insurance Age Go Up?',
        'desc': 'Find your life insurance age (age nearest birthday) and the exact date it goes up. Many insurers raise your rate age about 6 months before your birthday.',
        'dek': 'Many insurers price you by the birthday you’re closest to, so your “insurance age” can go up about six months before your real birthday. Find out when yours changes.',
        'card': 'Find the date your life insurance age goes up. It’s often months before your birthday.',
        'pills': ['Free', 'Instant', 'No sign-up'],
        'form': f'''<h2>Your birthday</h2><div class="fgrid">
<label class="f full" for="dob"><span>Date of birth</span><div class="in"><input id="dob" type="date" value="1988-06-15"></div><small>We don’t save this. It stays on your device.</small></label>
</div>''',
        'result': result('Your insurance age', 'Lock in a rate with Rook'),
        'js': r'''
var f = document.getElementById('tool');
function fmt(d) { return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }
function addMonths(d, m) { var x = new Date(d.getTime()); x.setMonth(x.getMonth() + m); return x; }
RT.bind(f, function () {
  var v = document.getElementById('dob').value, today = new Date(); today.setHours(0, 0, 0, 0);
  var p = v.split('-').map(Number), dob = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
  if (!v || isNaN(dob) || dob >= today) { RT.text('r-big', '—'); RT.text('r-sub', 'Enter your date of birth to see your insurance age.'); RT.set('r-break', ''); return; }
  var age = today.getFullYear() - dob.getFullYear();
  var last = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
  if (last > today) { last.setFullYear(last.getFullYear() - 1); age--; }
  if (age < 0 || age > 110) { RT.text('r-big', '—'); RT.text('r-sub', 'Please check the date of birth.'); RT.set('r-break', ''); return; }
  var half = addMonths(last, 6), ins, change, nextAge;
  if (today < half) { ins = age; change = half; nextAge = age + 1; }
  else { ins = age + 1; change = addMonths(new Date(last.getFullYear() + 1, last.getMonth(), last.getDate()), 6); nextAge = age + 2; }
  var days = Math.round((change - today) / 86400000);
  RT.set('r-big', ins + ' <small>years</small>');
  RT.text('r-sub', 'It goes up to ' + nextAge + ' on ' + fmt(change) + ', in ' + days + ' day' + (days === 1 ? '' : 's') + '.' + (days <= 45 ? ' Applying before then could lock in a lower rate.' : ''));
  RT.set('r-break', '<div><span>Your actual age</span><b>' + age + '</b></div><div><span>Insurance age (nearest birthday)</span><b>' + ins + '</b></div><div><span>Next change</span><b>' + fmt(change) + '</b></div>');
  RT.note('r-cta', 'Clicked “Lock in a rate with Rook” from the insurance age calculator (changes in ' + days + ' days)');
}, 'insurance age calculator');''',
        'explain': '''<h2>What is insurance age?</h2>
<p>Many life insurance companies don’t use your actual age. They use your <strong>age nearest birthday</strong>: whichever birthday you’re closest to, past or upcoming. Once you’re more than six months past your last birthday, you’re priced as if you’d already had your next one.</p>
<p>Because rates are based on age, that “half-birthday” is often when your price goes up. If it’s coming soon, applying before then can save you money for the whole length of a level term policy.</p>
<h2>Do all insurers work this way?</h2>
<p>No. Some use <strong>age last birthday</strong>, your actual age. A licensed agent will know which method each insurer uses and can time your application.</p>''',
        'faq': [('What does age nearest birthday mean?', 'It means the insurer uses whichever birthday you are closest to. More than six months after your birthday, you are priced at your next age.'),
                ('Does my rate go up every year?', 'With a level term policy, your rate is usually set when you buy and stays the same for the whole term. Your age matters most when you apply.'),
                ('Can I lock in my current insurance age?', 'Generally, your rate is based on your age when the policy is issued or backdated, so applying before your insurance age changes can help. Ask your agent about timing.')],
        'related': ['life-insurance-calculator', 'term-length-calculator', 'policy-review-checkup'],
        'article': 'how-much-does-life-insurance-cost',
    },
    # ------------------------------------------------------------------ 3
    {
        'slug': 'funeral-cost-estimator', 'icon': 'flower', 'featured': True,
        'name': 'funeral cost estimator',
        'title': 'Funeral cost estimator',
        'seo_title': 'Funeral Cost Estimator: Burial and Cremation Costs Explained',
        'desc': 'Estimate funeral costs for a traditional burial, cremation with a service or direct cremation. See each typical cost and how to plan for it.',
        'dek': 'Choose the kind of service and what you’d include. You’ll see a typical total and where the money goes, so your family isn’t left guessing.',
        'card': 'Estimate the cost of a burial or cremation, item by item, so your family can plan ahead.',
        'pills': ['Free', 'Burial or cremation', 'No sign-up'],
        'form': f'''<h2>Type of service</h2>
{chips('ftype', [('burial', 'Traditional burial'), ('service', 'Cremation with a service'), ('direct', 'Direct cremation')], 'burial')}
<div id="casket-row" style="margin-top:16px"><div class="fgrid">{select('casket', 'Casket', [(1500, 'Basic, about $1,500'), (2500, 'Mid-range, about $2,500'), (5000, 'Premium, about $5,000')], 2500, full=True)}</div></div>
<h2>What to include</h2><div class="checks" id="items"></div>''',
        'result': result('Estimated total', 'Plan for it with Rook', '<a class="r-alt" href="../articles/life-insurance-for-seniors-over-60.html">Read: coverage options for final expenses →</a>',
                         'Typical national figures for planning only. Prices vary widely by funeral home, city and choices. Ask local providers for an itemized price list.'),
        'js': r'''
var f = document.getElementById('tool');
var ITEMS = {
  burial: [['Funeral home basic services', 2300, 'req'], ['Transfer of remains', 450, 'req'], ['Embalming and preparation', 1100, 'on'], ['Viewing or visitation', 500, 'on'],
    ['Funeral ceremony', 600, 'on'], ['Hearse and service vehicle', 550, 'on'], ['Burial vault or liner', 1700, 'on'], ['Cemetery plot, opening and closing', 3500, 'on'],
    ['Headstone or marker', 2000, 'on'], ['Flowers, obituary and printed programs', 450, 'on']],
  service: [['Funeral home basic services', 2300, 'req'], ['Transfer of remains', 450, 'req'], ['Cremation fee and container', 550, 'req'], ['Memorial service', 600, 'on'],
    ['Viewing with rental casket and embalming', 1600, 'off'], ['Urn', 300, 'on'], ['Burial of urn or columbarium niche', 1500, 'off'], ['Flowers, obituary and printed programs', 450, 'on']],
  direct: [['Direct cremation (no service)', 1800, 'req'], ['Urn', 300, 'on'], ['Memorial gathering', 600, 'off'], ['Obituary and printed materials', 250, 'off']]
};
var box = document.getElementById('items'), current = '';
function draw(type) {
  box.innerHTML = ITEMS[type].map(function (it, i) {
    var req = it[2] === 'req';
    return '<label class="' + (req ? 'req' : '') + '"><input type="checkbox" data-cost="' + it[1] + '"' + (it[2] !== 'off' ? ' checked' : '') + (req ? ' disabled' : '') + '>' + RT.esc(it[0]) + '<span>' + RT.money(it[1]) + '</span></label>';
  }).join('');
  document.getElementById('casket-row').hidden = type !== 'burial';
}
RT.bind(f, function () {
  var type = (f.querySelector('input[name=ftype]:checked') || {}).value || 'burial';
  if (type !== current) { current = type; draw(type); }
  var rows = [], total = 0;
  box.querySelectorAll('input').forEach(function (c) {
    if (!c.checked) return; var n = Number(c.getAttribute('data-cost')); total += n; rows.push([c.parentNode.childNodes[1].textContent, n]);
  });
  if (type === 'burial') { var ck = RT.val('casket'); total += ck; rows.splice(2, 0, ['Casket', ck]); }
  var lo = RT.round(total * 0.8, 100), hi = RT.round(total * 1.25, 100);
  RT.text('r-big', RT.money(total));
  RT.text('r-sub', 'Typical range: ' + RT.money(lo) + ' to ' + RT.money(hi) + ', depending on the funeral home and where you live.');
  RT.set('r-break', rows.map(function (r) { return '<div><span>' + RT.esc(r[0]) + '</span><b>' + RT.money(r[1]) + '</b></div>'; }).join(''));
  RT.note('r-cta', 'Clicked “Plan for it with Rook” from the funeral cost estimator (' + RT.money(total) + ')');
}, 'funeral cost estimator');''',
        'explain': '''<h2>Where funeral costs come from</h2>
<p>Most funeral homes charge a <strong>basic services fee</strong> plus separate charges for each item you choose. A traditional burial usually costs the most because it adds a casket, a vault and cemetery costs. Direct cremation, with no service beforehand, usually costs the least.</p>
<p>Cemetery costs vary the most from place to place, and they’re often not included in a funeral home’s price. By law, funeral homes must give you an itemized price list, so you can compare.</p>
<h2>How families pay for it</h2>
<p>Many people set aside savings, prepay through a funeral home, or buy a small <strong>final expense life insurance</strong> policy. A final expense policy pays your family directly, and they can use it for the funeral or anything else.</p>''',
        'faq': [('How much does a funeral cost?', 'A traditional funeral with burial often costs around $8,000 to $12,000 or more once cemetery costs are included. Cremation is usually less. Prices vary by location and choices.'),
                ('Is cremation cheaper than burial?', 'Usually, yes. Direct cremation avoids the casket, vault and cemetery costs, though adding a service, viewing or burial of the urn raises the price.'),
                ('Can life insurance pay for a funeral?', 'Yes. Any life insurance payout can be used for funeral costs. Final expense policies are smaller whole life policies designed for exactly this.')],
        'related': ['family-organizer', 'insurance-age-calculator', 'life-insurance-calculator'],
        'article': 'life-insurance-for-seniors-over-60',
    },
    # ------------------------------------------------------------------ 4
    {
        'slug': 'term-length-calculator', 'icon': 'hourglass',
        'name': 'term length calculator',
        'title': 'How long should my term be?',
        'seo_title': 'Term Length Calculator: 10, 20 or 30-Year Term Life Insurance?',
        'desc': 'Not sure whether you need a 10, 20 or 30-year term life policy? Enter your kids’ ages, mortgage and retirement plans to see the term length that fits.',
        'dek': 'Pick a term that lasts as long as the people who count on you need it. Answer four quick questions.',
        'card': 'Figure out whether a 10, 20 or 30-year term fits your family and mortgage.',
        'pills': ['Free', '30 seconds', 'No sign-up'],
        'form': f'''<div class="fgrid">
{number('age', 'Your age', 35, 'years')}
{select('kid', 'Youngest child’s age', AGE_OPTS, 3)}
{number('mleft', 'Years left on your mortgage', 25, 'years', 'Use 0 if you rent or own outright.')}
{number('ret', 'Age you plan to retire', 65, 'years')}
</div><h2>Does anyone count on your income?</h2>
{chips('dep', [('yes', 'Yes'), ('no', 'No')], 'yes')}''',
        'result': result('Term length to consider', 'See my coverage with Rook'),
        'js': r'''
var f = document.getElementById('tool');
RT.bind(f, function () {
  var age = RT.val('age'), kid = document.getElementById('kid').value, mleft = RT.val('mleft'), ret = RT.val('ret');
  var dep = (f.querySelector('input[name=dep]:checked') || {}).value === 'yes';
  var reasons = [];
  if (kid !== 'none') reasons.push(['Until your youngest is about 22', Math.max(0, 22 - Number(kid))]);
  if (mleft > 0) reasons.push(['Until the mortgage is paid off', mleft]);
  if (dep && ret > age) reasons.push(['Until you plan to retire', ret - age]);
  var need = reasons.reduce(function (m, r) { return Math.max(m, r[1]); }, 0);
  var term = [10, 15, 20, 25, 30].filter(function (t) { return t >= need; })[0] || 30;
  if (!need) { RT.text('r-big', 'Maybe none'); RT.text('r-sub', 'Without dependents or a mortgage, you may not need term coverage. A small permanent policy for final expenses could still make sense.'); }
  else {
    RT.set('r-big', term + '<small>-year term</small>');
    RT.text('r-sub', 'That covers you to about age ' + (age + term) + '.' + (need > 30 ? ' Your needs run longer than 30 years; an agent can show you how to layer policies.' : '') + (age + term > 80 ? ' Longer terms can be harder to get at your age, so ask about options.' : ''));
  }
  RT.set('r-break', reasons.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + ' yrs</b></div>'; }).join(''));
  RT.note('r-cta', 'Clicked “See my coverage with Rook” from the term length calculator (' + (need ? term + '-year term' : 'no term needed') + ')');
}, 'term length calculator');''',
        'explain': '''<h2>How to choose a term length</h2>
<p>A term policy should last as long as someone would struggle without your income. For most families, that’s the <strong>longest</strong> of three things: until your youngest child is on their own, until the mortgage is paid off, or until you retire.</p>
<p>Term policies usually come in 10, 15, 20, 25 and 30-year lengths, so we round up to the next one. Longer terms cost more each year, but they keep your rate locked in for longer.</p>''',
        'faq': [('Is a 20 or 30-year term better?', 'It depends on how long you need coverage. Young families with a new mortgage often choose 30 years, while people closer to retirement may only need 10 or 20.'),
                ('Can I have two term policies?', 'Yes. Some people layer a 30-year policy with a 15 or 20-year policy so coverage steps down as needs shrink.')],
        'related': ['life-insurance-calculator', 'mortgage-payoff-calculator', 'insurance-age-calculator'],
        'article': 'term-vs-permanent-life-insurance',
    },
    # ------------------------------------------------------------------ 5
    {
        'slug': 'mortgage-payoff-calculator', 'icon': 'home',
        'name': 'mortgage payoff calculator',
        'title': 'Mortgage payoff calculator',
        'seo_title': 'Mortgage Payoff Calculator: See How Extra Payments Save You Money',
        'desc': 'See how much faster you could pay off your mortgage, and how much interest you could save, by adding a little extra to your monthly payment.',
        'dek': 'See how a little extra each month could pay off your home sooner and save you interest.',
        'card': 'See how extra payments could pay off your home sooner and save on interest.',
        'pills': ['Free', 'Instant', 'No sign-up'],
        'form': f'''<div class="fgrid">
{money('bal', 'Mortgage balance', 280000)}
{number('rate', 'Interest rate', 6.5, '%', step='0.125')}
{number('left', 'Years left', 25, 'years')}
{money('extra', 'Extra payment each month', 200)}
</div>''',
        'result': result('You could pay it off', 'Protect your home with Rook', '<a class="r-alt" href="../articles/should-life-insurance-cover-my-mortgage.html">Read: should life insurance cover my mortgage? →</a>',
                         'Estimates principal and interest only, not taxes, insurance or escrow. Check with your lender before making extra payments.'),
        'js': r'''
var f = document.getElementById('tool');
function yrs(m) { var y = Math.floor(m / 12), r = m % 12; return (y ? y + ' yr' + (y > 1 ? 's' : '') : '') + (r ? ' ' + r + ' mo' : '') || '0 mo'; }
RT.bind(f, function () {
  var B = RT.val('bal'), r = RT.val('rate') / 1200, n = Math.round(RT.val('left') * 12), x = RT.val('extra');
  if (!B || !n) { RT.text('r-big', '—'); RT.text('r-sub', 'Enter your balance and years left.'); RT.set('r-break', ''); return; }
  var pay = r ? B * r / (1 - Math.pow(1 + r, -n)) : B / n;
  function run(extra) { var b = B, m = 0, i = 0; while (b > 0.005 && m < 1200) { var int = b * r; i += int; b = b + int - pay - extra; m++; } return { m: m, i: i }; }
  var base = run(0), fast = run(x), saved = base.m - fast.m;
  var done = new Date(); done.setMonth(done.getMonth() + fast.m);
  RT.text('r-big', x > 0 && saved > 0 ? yrs(saved).trim() + ' sooner' : done.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
  RT.text('r-sub', x > 0 && saved > 0 ? 'Paid off around ' + done.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + ', saving about ' + RT.money(base.i - fast.i) + ' in interest.' : 'Add an extra monthly payment to see how much sooner you could be done.');
  RT.set('r-break', '<div><span>Monthly principal and interest</span><b>' + RT.money(pay) + '</b></div><div><span>With your extra payment</span><b>' + RT.money(pay + x) + '</b></div><div><span>Interest left, as scheduled</span><b>' + RT.money(base.i) + '</b></div>' + (x > 0 ? '<div class="minus"><span>Interest saved</span><b>' + RT.money(base.i - fast.i) + '</b></div>' : ''));
  RT.note('r-cta', 'Clicked “Protect your home with Rook” from the mortgage payoff calculator (' + RT.short(B) + ' balance)');
}, 'mortgage payoff calculator');''',
        'explain': '''<h2>Why extra payments work</h2>
<p>Every extra dollar you pay goes straight to your loan balance. A smaller balance means less interest each month after that, so even small extra payments add up over years.</p>
<h2>Protecting the home while you pay it off</h2>
<p>Paying off your mortgage early is a great goal, but it takes years. A <strong>term life insurance</strong> policy sized to your mortgage makes sure your family could keep the home if something happened to you along the way.</p>''',
        'faq': [('Should I pay extra on my mortgage?', 'It can save a lot of interest, but many people first build an emergency fund and pay off higher-interest debt. Check that your loan has no prepayment penalty.'),
                ('How much life insurance do I need for my mortgage?', 'At least your remaining balance, for about as many years as you have left to pay. Many families add several years of income on top.')],
        'related': ['term-length-calculator', 'life-insurance-calculator', 'emergency-fund-calculator'],
        'article': 'should-life-insurance-cover-my-mortgage',
    },
    # ------------------------------------------------------------------ 6
    {
        'slug': 'cost-of-raising-a-child-calculator', 'icon': 'child',
        'name': 'cost of raising a child calculator',
        'title': 'Cost of raising a child calculator',
        'seo_title': 'Cost of Raising a Child Calculator: From Today to Age 18',
        'desc': 'Estimate what it will cost to raise your child to 18, including childcare, food, healthcare and more, with yearly price increases built in.',
        'dek': 'Enter what you spend each month. We’ll project the total to age 18, with prices rising a little each year.',
        'card': 'Project the cost of raising your child to 18, with your real monthly spending.',
        'pills': ['Free', 'No sign-up', 'Edit every number'],
        'form': f'''<div class="fgrid">
{select('cage', 'Child’s age today', [(str(i), f'{i} year{"s" if i != 1 else ""} old' if i else 'Under 1') for i in range(0, 18)], 0, full=True)}
</div><h2>Monthly costs</h2><div class="fgrid">
{money('cc', 'Childcare or school', 800)}
{money('food', 'Food', 300)}
{money('health', 'Healthcare', 150)}
{money('cloth', 'Clothing', 100)}
{money('act', 'Activities and fun', 100)}
{money('oth', 'Housing share and other', 300)}
</div><h2>Extras</h2><div class="fgrid">
{number('infl', 'Yearly price increase', 3, '%', step='0.5')}
{money('college', 'College savings goal', 0, 'Optional.')}
</div>''',
        'result': result('Estimated cost to age 18', 'Is my family covered?', '<a class="r-alt" href="life-insurance-calculator.html">Try the life insurance calculator →</a>'),
        'js': r'''
var f = document.getElementById('tool');
RT.bind(f, function () {
  var age = Number(document.getElementById('cage').value), years = Math.max(0, 18 - age), g = RT.val('infl') / 100;
  var monthly = ['cc', 'food', 'health', 'cloth', 'act', 'oth'].reduce(function (s, id) { return s + RT.val(id); }, 0), total = 0;
  for (var y = 0; y < years; y++) total += monthly * 12 * Math.pow(1 + g, y);
  var col = RT.val('college');
  RT.text('r-big', RT.money(total + col));
  RT.text('r-sub', 'About ' + RT.money(monthly) + ' a month today, for ' + years + ' more year' + (years === 1 ? '' : 's') + '. If you weren’t here, life insurance could help cover this.');
  RT.set('r-break', '<div><span>Monthly spending today</span><b>' + RT.money(monthly) + '</b></div><div><span>Years until 18</span><b>' + years + '</b></div><div><span>Total with price increases</span><b>' + RT.money(total) + '</b></div>' + (col ? '<div><span>College savings goal</span><b>' + RT.money(col) + '</b></div>' : ''));
  RT.note('r-cta', 'Clicked “Is my family covered?” from the cost of raising a child calculator (' + RT.short(total + col) + ')');
}, 'cost of raising a child calculator');''',
        'explain': '''<h2>What this includes</h2>
<p>We take what you spend on your child each month, multiply it over the years until they turn 18, and raise prices a little each year for inflation. Change any number to match your family.</p>
<p>It’s a big number for most families, and it’s exactly the kind of cost life insurance is meant to protect if a parent were gone.</p>''',
        'faq': [('How much does it cost to raise a child?', 'It depends heavily on where you live and your choices, especially childcare and housing. Many middle-income families spend well over $200,000 by age 18.'),
                ('Should both parents have life insurance?', 'Often, yes. Each parent’s income or work at home helps pay for raising a child.')],
        'related': ['life-insurance-calculator', 'term-length-calculator', 'emergency-fund-calculator'],
        'article': 'how-much-life-insurance-do-i-need',
    },
    # ------------------------------------------------------------------ 7
    {
        'slug': 'emergency-fund-calculator', 'icon': 'umbrella',
        'name': 'emergency fund calculator',
        'title': 'Emergency fund calculator',
        'seo_title': 'Emergency Fund Calculator: How Much Should I Save?',
        'desc': 'Find out how much to keep in your emergency fund based on your monthly essentials and how steady your income is.',
        'dek': 'Add up your must-pay monthly bills and see how much to keep set aside for a rainy day.',
        'card': 'See how much to keep in savings for a job loss, car repair or surprise bill.',
        'pills': ['Free', '1 minute', 'No sign-up'],
        'form': f'''<h2>Monthly essentials</h2><div class="fgrid">
{money('house', 'Rent or mortgage', 1800)}
{money('util', 'Utilities and phone', 300)}
{money('groc', 'Groceries', 600)}
{money('trans', 'Car and transportation', 400)}
{money('ins', 'Insurance', 300)}
{money('mins', 'Minimum debt payments', 300)}
{money('other', 'Other essentials', 200, full=True)}
</div><h2>How steady is your income?</h2>
{chips('stab', [('3', 'Very steady'), ('6', 'Average'), ('9', 'Self-employed or variable')], '6')}
<div class="fgrid" style="margin-top:16px">{money('have', 'Savings you have now', 3000, full=True)}</div>''',
        'result': result('Emergency fund goal', 'Protect the long term with Rook'),
        'js': r'''
var f = document.getElementById('tool');
RT.bind(f, function () {
  var m = ['house', 'util', 'groc', 'trans', 'ins', 'mins', 'other'].reduce(function (s, id) { return s + RT.val(id); }, 0);
  var months = Number((f.querySelector('input[name=stab]:checked') || {}).value || 6), goal = m * months, have = RT.val('have'), gap = Math.max(0, goal - have);
  RT.text('r-big', RT.money(goal));
  RT.text('r-sub', months + ' months of essentials. ' + (gap ? 'You’re ' + RT.money(gap) + ' away. Saving ' + RT.money(gap / 12) + ' a month gets you there in a year.' : 'You’re there. Nice work.'));
  RT.set('r-break', '<div><span>Monthly essentials</span><b>' + RT.money(m) + '</b></div><div><span>Months to cover</span><b>' + months + '</b></div><div class="minus"><span>Saved so far</span><b>' + RT.money(have) + '</b></div><div><span>Still to save</span><b>' + RT.money(gap) + '</b></div>');
  RT.note('r-cta', 'Clicked “Protect the long term with Rook” from the emergency fund calculator');
}, 'emergency fund calculator');''',
        'explain': '''<h2>How much is enough?</h2>
<p>A common guideline is <strong>three to six months</strong> of essential expenses, and more if your income is irregular or you’re self-employed. Count only what you must pay: housing, utilities, food, transportation, insurance and minimum debt payments.</p>
<h2>Savings cover months. Life insurance covers years.</h2>
<p>An emergency fund gets you through a short setback. If something happened to you, your family would need support for much longer, and that’s what life insurance is for.</p>''',
        'faq': [('Where should I keep my emergency fund?', 'Somewhere safe and easy to reach, like a high-yield savings account, separate from everyday spending.'),
                ('Should I save or pay off debt first?', 'Many people build a small starter fund first, then pay down high-interest debt, then finish the full emergency fund.')],
        'related': ['mortgage-payoff-calculator', 'life-insurance-calculator', 'cost-of-raising-a-child-calculator'],
        'article': 'how-much-does-life-insurance-cost',
    },
    # ------------------------------------------------------------------ 8
    {
        'slug': 'family-organizer', 'icon': 'folder', 'org': True,
        'name': 'family organizer',
        'title': '“If something happens to me” family organizer',
        'seo_title': 'Free Family Emergency Organizer: “If Something Happens to Me” Checklist',
        'desc': 'A free printable organizer to help your family find what they’d need: policies, accounts, contacts and your wishes. Fill it in and print or save it as a PDF.',
        'dek': 'Fill in what your family would need to know, then print it or save it as a PDF and keep it somewhere safe. Nothing you type is saved or sent anywhere.',
        'card': 'A printable checklist of policies, accounts, contacts and wishes for your family.',
        'pills': ['Free', 'Printable', 'Stays on your device'],
        'form': f'''<div class="org-warn"><span>🔒</span><div><b>Keep it safe:</b> don’t type Social Security numbers, full account numbers or passwords. Write where to find them instead. Nothing here is saved or sent; it disappears when you leave the page.</div></div>
<h2>About me</h2><div class="fgrid">{text('o-name', 'Full name')}{text('o-date', 'Date filled in', 'e.g. January 2027')}</div>
<h2>People to contact first</h2><div class="fgrid">
{text('o-c1', 'Contact 1', 'Name, relationship, phone')}{text('o-c2', 'Contact 2', 'Name, relationship, phone')}
{text('o-agent', 'Insurance agent', 'Name and phone')}{text('o-law', 'Attorney or financial advisor', 'Name and phone')}</div>
<h2>Life insurance</h2><div class="fgrid">
{text('o-p1', 'Policy 1', 'Company, last 4 of policy #, amount')}{text('o-p2', 'Policy 2', 'Company, last 4 of policy #, amount')}
{text('o-work', 'Coverage through work', 'Employer and HR phone', full=True)}</div>
<h2>Money and accounts</h2><div class="fgrid">
{text('o-bank', 'Banks', 'Bank names only')}{text('o-ret', 'Retirement accounts', '401(k), IRA: provider names')}
{text('o-bills', 'Regular bills and autopays', 'Mortgage, utilities, car…', full=True, area=True)}</div>
<h2>Important documents</h2><div class="fgrid">
{text('o-will', 'Will or trust', 'Where it’s kept')}{text('o-deeds', 'Deeds and titles', 'Where they’re kept')}
{text('o-digital', 'Digital accounts', 'Where to find your password manager or list', full=True)}</div>
<h2>My wishes</h2><div class="fgrid">
{text('o-wish', 'Funeral and final wishes', 'Burial or cremation, service, music…', full=True, area=True)}
{text('o-notes', 'Anything else my family should know', '', full=True, area=True)}</div>
<div class="org-actions"><button type="button" id="o-print">Print or save as PDF</button><button type="button" class="ghost" id="o-clear">Clear everything</button></div>''',
        'result': '''<p class="r-lab">Why this matters</p><p class="r-sub" style="font-size:16.5px;margin-top:10px">When someone passes away, families often spend weeks searching for policies, accounts and passwords. One page in a safe place saves them that stress.</p>
<div class="r-break"><div><span>Keep a copy with your will</span><b>✓</b></div><div><span>Tell someone you trust where it is</span><b>✓</b></div><div><span>Update it once a year</span><b>✓</b></div></div>
<a class="r-cta" id="r-cta" href="../start.html" data-track="Clicked “Make sure they’re covered” from the family organizer">Make sure they’re covered <i aria-hidden="true">→</i></a>
<p class="r-fine">This organizer is not a legal document and doesn’t replace a will. An attorney can help with estate planning.</p>''',
        'js': r'''
var f = document.getElementById('tool');
RT.bind(f, function () {}, 'family organizer');
document.getElementById('o-print').addEventListener('click', function () { RT.used('family organizer'); window.print(); });
document.getElementById('o-clear').addEventListener('click', function () { if (confirm('Clear everything you typed?')) f.querySelectorAll('input,textarea').forEach(function (i) { i.value = ''; }); });''',
        'explain': '''<h2>What to include</h2>
<p>Think about what your family would need in the first few weeks: who to call, which life insurance policies you have, where your money is, which bills come out automatically, and where your important papers are kept.</p>
<p>Write <strong>where</strong> to find sensitive information rather than the information itself. For example, “passwords are in my password manager; the master password is with my attorney.”</p>
<h2>Don’t forget the life insurance</h2>
<p>Billions of dollars in life insurance go unclaimed because families don’t know a policy exists. Listing every policy, including coverage through work, makes sure your family gets what you planned for them.</p>''',
        'faq': [('Is anything I type saved?', 'No. Everything stays in your browser and disappears when you leave the page. Print it or save it as a PDF to keep it.'),
                ('Is this the same as a will?', 'No. It’s a guide for your family, not a legal document. An attorney can help you create a will or trust.')],
        'related': ['funeral-cost-estimator', 'policy-review-checkup', 'life-insurance-calculator'],
        'article': 'life-insurance-for-seniors-over-60',
    },
    # ------------------------------------------------------------------ 9
    {
        'slug': 'policy-review-checkup', 'icon': 'check',
        'name': 'policy checkup',
        'title': 'Life insurance policy checkup',
        'seo_title': 'Life Insurance Policy Checkup: Is My Coverage Still Right?',
        'desc': 'Answer 8 quick questions to see whether your current life insurance still fits your life, and when it makes sense to get a free policy review.',
        'dek': 'Life changes, and coverage that fit five years ago may not fit today. Answer eight quick questions to find out.',
        'card': 'Eight quick questions to see if your current policy still fits your life.',
        'pills': ['Free', '1 minute', 'No sign-up'],
        'form': '<div>' + ''.join(
            f'<div class="qrow"><p>{q}</p>{chips("q" + str(i), [("yes", "Yes"), ("no", "No"), ("unsure", "Not sure")], "no")}</div>'
            for i, q in enumerate([
                'Has it been more than 3 years since you looked at your policy?',
                'Have you married, divorced or had a child since you bought it?',
                'Have you bought a home or taken on new debt?',
                'Has your income changed a lot?',
                'Does your term end within the next 5 years?',
                'Is your only coverage through work?',
                'Could your beneficiaries be out of date?',
                'Have you quit tobacco or gotten healthier since you applied?',
            ])) + '</div>',
        'result': '''<p class="r-lab">Your result</p><p class="r-big" id="r-big" style="font-size:40px">…</p><p id="r-tag"></p><p class="r-sub" id="r-sub" style="margin-top:12px"></p><div class="r-break" id="r-break"></div>
<a class="r-cta" id="r-cta" href="../agent-callback.html" data-track="Clicked “Have an agent review my policy” from the policy checkup">Have an agent review my policy <i aria-hidden="true">→</i></a>
<p class="r-fine">Never cancel a policy until a new one is approved and in force.</p>''',
        'js': r'''
var f = document.getElementById('tool');
var WHY = ['It’s been a while since your last review', 'Your family has changed', 'You have a new home or debt', 'Your income has changed',
  'Your term ends soon', 'Work coverage usually ends when you leave the job', 'Your beneficiaries may need updating', 'Better health can mean a better price'];
RT.bind(f, function () {
  var score = 0, why = [];
  for (var i = 0; i < 8; i++) { var v = (f.querySelector('input[name=q' + i + ']:checked') || {}).value; if (v === 'yes') { score += 1; why.push(WHY[i]); } else if (v === 'unsure') { score += 0.5; why.push(WHY[i] + ' (not sure)'); } }
  var level = score >= 3 ? ['Time for a review', 'high'] : score >= 1.5 ? ['Worth a quick look', 'mid'] : ['Looking good', 'good'];
  RT.text('r-big', level[0]);
  RT.set('r-tag', '<span class="r-tag ' + level[1] + '">' + why.length + ' of 8 flagged</span>');
  RT.text('r-sub', score >= 1.5 ? 'A free review can make sure your coverage still matches your life, and you may even find a better price.' : 'Your coverage may still fit. Check again after any big life change.');
  RT.set('r-break', why.map(function (w) { return '<div><span>' + w + '</span><b>!</b></div>'; }).join(''));
  RT.note('r-cta', 'Clicked “Have an agent review my policy” from the policy checkup (' + level[0] + ')');
}, 'policy checkup');''',
        'explain': '''<h2>When to review your life insurance</h2>
<p>A good rule is every few years, and after any big life change: marriage, divorce, a new baby, a new home, a big raise or a job change. Each one can change how much coverage your family needs and who should receive it.</p>
<p>A review doesn’t mean replacing your policy. Often it just means updating beneficiaries or adding a little coverage. If a change does make sense, keep your current policy until the new one is approved and active.</p>''',
        'faq': [('How often should I review my life insurance?', 'Every two to three years, and after major life events like marriage, a new child, a new home or a job change.'),
                ('Does a review cost anything?', 'No. Rook Life’s policy reviews are free, with no obligation.')],
        'related': ['life-insurance-calculator', 'family-organizer', 'insurance-age-calculator'],
        'article': 'term-vs-permanent-life-insurance',
    },
]

ORDER = [t['slug'] for t in TOOLS]
BY = {t['slug']: t for t in TOOLS}
ART = {  # article titles for the "read next" link (kept here so this file doesn't import articles.py)
    'how-much-life-insurance-do-i-need': 'How much life insurance do I need?',
    'term-vs-permanent-life-insurance': 'Term vs. permanent life insurance',
    'how-much-does-life-insurance-cost': 'How much does life insurance cost?',
    'life-insurance-for-seniors-over-60': 'Life insurance for seniors over 60',
    'should-life-insurance-cover-my-mortgage': 'Should life insurance cover my mortgage?',
}


def tool_card(t, big=False, prefix=''):
    verb = 'Start the checkup' if t['slug'] == 'policy-review-checkup' else 'Open the organizer' if t.get('org') else 'Use the calculator' if 'calculator' in t['slug'] else 'Get an estimate'
    return f'''<a class="tcard{' big' if big else ''}" href="{prefix}{t['slug']}.html"><span class="ti">{icon(t['icon'])}</span><h3>{e(t['title'])}</h3><p>{e(t['card'])}</p><span class="go2">{verb} →</span></a>'''


def tool_page(t):
    url = f'{SITE}/tools/{t["slug"]}.html'
    ld = [
        {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': t['title'].replace('“', '').replace('”', ''), 'url': url, 'description': t['desc'],
         'applicationCategory': 'FinanceApplication', 'operatingSystem': 'Any', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'provider': publisher()},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Free tools', 'item': SITE + '/tools/'},
            {'@type': 'ListItem', 'position': 3, 'name': t['title'], 'item': url}]},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]},
    ]
    pills = ''.join(f'<span>{p}</span>' for p in t['pills'])
    faq = ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in t['faq'])
    rel = ''.join(tool_card(BY[s]) for s in t['related'])
    page = head(t['seo_title'] + ' | Rook Life', t['desc'], url, f'{SITE}/images/share-card.png', 'website', ld, 'Tools', ('articles.css', 'tools.css')) + f'''<section class="t-head">
  <p class="crumbs"><a href="../index.html">Home</a> › <a href="./">Free tools</a></p>
  <span class="kicker">Free tool</span>
  <h1>{e(t['title'])}</h1>
  <p class="dek">{e(t['dek'])}</p>
  <div class="t-pills">{pills}</div>
</section>
<form class="tool{' org' if t.get('org') else ''}" id="tool" autocomplete="off" novalidate>
  <div class="t-form">{t['form']}</div>
  <aside class="t-res" aria-live="polite">{t['result']}</aside>
</form>
<section class="t-more">
  <div class="prose">{t['explain']}<p><strong>Read next:</strong> <a href="../articles/{t['article']}.html">{e(ART[t['article']])}</a></p></div>
</section>
<section class="art-faq" aria-labelledby="faq-title"><h2 id="faq-title">Common questions</h2>{faq}</section>
<section class="t-rel" aria-labelledby="rel-title"><h2 id="rel-title">More free tools</h2><div class="tgrid">{rel}</div></section>
''' + FOOT
    return page.replace('</body>', f'<script src="../js/tools.js"></script>\n<script>\n(function(){{{t["js"]}\n}})();\n</script>\n</body>')


def hub_page():
    url = SITE + '/tools/'
    ld = [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Free life insurance and family finance tools', 'url': url,
           'hasPart': [{'@type': 'WebApplication', 'name': t['title'].replace('“', '').replace('”', ''), 'url': f'{SITE}/tools/{t["slug"]}.html'} for t in TOOLS]}]
    feat = ''.join(tool_card(t, True) for t in TOOLS if t.get('featured'))
    more = ''.join(tool_card(t) for t in TOOLS if not t.get('featured'))
    return head('Free Life Insurance Calculators and Family Planning Tools | Rook Life',
                'Free tools to plan for the people you love: life insurance calculator, insurance age calculator, funeral cost estimator, mortgage payoff calculator and more.',
                url, f'{SITE}/images/share-card.png', 'website', ld, 'Tools', ('articles.css', 'tools.css')) + f'''<section class="lh">
  <div class="w">
    <span class="kicker">Free tools</span>
    <h1>Plan for the people<br><em>you love.</em></h1>
    <p>Free calculators and checklists for life’s big money questions. No sign-up, and nothing you type is saved.</p>
  </div>
</section>
<section class="tsec" aria-labelledby="pop"><h2 id="pop">Most popular</h2><div class="tgrid">{feat}</div></section>
<section class="tsec" aria-labelledby="more"><h2 id="more">More planning tools</h2><div class="tgrid">{more}</div></section>
''' + FOOT


def build():
    import os
    from sitekit import ROOT
    os.makedirs(os.path.join(ROOT, 'tools'), exist_ok=True)
    write('tools/index.html', hub_page())
    for t in TOOLS:
        write(f'tools/{t["slug"]}.html', tool_page(t))
    import json
    lst = [{'slug': t['slug'], 'title': t['title'], 'card': t['card'], 'icon': icon(t['icon']),
            'go': 'Start the checkup' if t['slug'] == 'policy-review-checkup' else 'Open the organizer' if t.get('org') else 'Use the calculator' if 'calculator' in t['slug'] else 'Get an estimate'} for t in TOOLS]
    write('js/tool-list.js', '/* Generated by scripts/build-site.py from scripts/tools.py. Do not edit by hand. */\nwindow.ROOK_TOOLS = ' + json.dumps(lst, ensure_ascii=False) + ';\n')
    return ['/tools/'] + [f'/tools/{s}.html' for s in ORDER]
