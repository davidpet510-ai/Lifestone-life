/*
 * Ask Rook's guided questions and the coverage rule of thumb behind its suggestion.
 * Shared by the homepage (in the browser, instant answer) and api/ask.js (which double-checks the
 * answers and asks Claude to write a short personal note about the same suggestion).
 * Educational starting point only; a licensed agent confirms the real numbers.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RookCoverage = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // Each question: the answers a visitor can tap. `when` hides a question that doesn't apply.
  var QUESTIONS = [
    { key: 'goal', short: 'What they want coverage to do', ask: 'Hi, I’m Rook. I’ll help you find the right coverage in about a minute. What would you like your life insurance to do?',
      options: [
        ['income', 'Replace my income for my family'],
        ['mortgage', 'Pay off my mortgage'],
        ['final', 'Cover final expenses'],
        ['legacy', 'Leave money to loved ones'],
        ['not_sure', 'I’m not sure yet']
      ] },
    { key: 'age', short: 'Age', ask: 'Got it. How old are you?',
      options: [['u30', 'Under 30'], ['30s', '30–39'], ['40s', '40–49'], ['50s', '50–59'], ['60s', '60–69'], ['70p', '70+']] },
    { key: 'family', short: 'Who depends on them', ask: 'Who depends on you financially?', when: function (a) { return a.goal !== 'final'; },
      options: [['partner', 'My spouse or partner'], ['kids', 'My kids'], ['both', 'Spouse and kids'], ['none', 'No one right now']] },
    { key: 'income', short: 'Yearly income', ask: 'Roughly how much do you earn a year?', when: function (a) { return a.goal !== 'final'; },
      options: [['u40', 'Under $40k'], ['40_75', '$40k–75k'], ['75_125', '$75k–125k'], ['125_200', '$125k–200k'], ['200p', '$200k+'], ['skip', 'Rather not say']] },
    { key: 'debt', short: 'Mortgage or big debts', ask: 'Any mortgage or big debts left to pay?', when: function (a) { return a.goal !== 'final'; },
      options: [['none', 'None'], ['u100', 'Under $100k'], ['100_300', '$100k–300k'], ['300_500', '$300k–500k'], ['500p', '$500k+']] },
    { key: 'amount', short: 'Final expense amount', ask: 'About how much would you like to leave for final expenses?', when: function (a) { return a.goal === 'final'; },
      options: [['10000', '$10,000'], ['15000', '$15,000'], ['25000', '$25,000'], ['unsure', 'Not sure']] }
  ];

  var INCOME = { u40: 30000, '40_75': 57500, '75_125': 100000, '125_200': 160000, '200p': 250000, skip: null };
  var DEBT = { none: 0, u100: 60000, '100_300': 200000, '300_500': 400000, '500p': 600000 };
  var AGE = { u30: 0, '30s': 1, '40s': 2, '50s': 3, '60s': 4, '70p': 5 };

  function label(key, value) {
    var q = QUESTIONS.filter(function (x) { return x.key === key; })[0];
    var o = q && q.options.filter(function (x) { return x[0] === value; })[0];
    return o ? o[1] : '';
  }

  // The next question still to ask, or null when done.
  function next(answers) {
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i];
      if ((!q.when || q.when(answers)) && !answers[q.key]) return q;
    }
    return null;
  }

  // True when every answer that applies is one of the allowed choices.
  function valid(answers) {
    if (!answers || typeof answers !== 'object') return false;
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i], applies = !q.when || q.when(answers), v = answers[q.key];
      if (!applies) continue;
      if (!q.options.some(function (o) { return o[0] === v; })) return false;
    }
    return true;
  }

  function nice(n) {
    var step = n < 100000 ? 25000 : n < 1000000 ? 50000 : 250000;
    return Math.max(step, Math.round(n / step) * step);
  }
  function money(n) {
    if (n >= 1000000) return '$' + (Math.round(n / 10000) / 100).toString() + 'M';
    return '$' + Math.round(n / 1000) + 'k';
  }

  function suggest(a) {
    var age = AGE[a.age] == null ? 2 : AGE[a.age];
    var kids = a.family === 'kids' || a.family === 'both';
    var nobody = a.family === 'none';
    var income = INCOME[a.income] === undefined ? null : INCOME[a.income];
    var debt = DEBT[a.debt] || 0;
    var low, high, product = 'term', years = 0, reasons = [], goal = a.goal;

    if (a.goal === 'final') {
      var amt = Number(a.amount) || 0;
      low = amt || 10000; high = amt || 25000;
      return {
        goal: 'legacy', product: 'not_sure', product_label: 'Final expense coverage', term_years: 0,
        coverage_low: low, coverage_high: high,
        reasons: ['Covers funeral and final costs', 'Lasts for the rest of your life', 'Keeps the bill off your family']
      };
    }

    if (a.goal === 'legacy') {
      var base = income ? income * 3 : 150000;
      low = nice(base); high = nice(base * 2 + debt);
      product = 'universal';
      reasons = ['Permanent coverage that doesn’t expire', 'Leaves a set amount to the people you choose', 'Can build cash value over time'];
    } else if (a.goal === 'mortgage' && debt) {
      low = nice(debt); high = nice(debt + (income ? income * 2 : 100000));
      reasons = ['Pays off your remaining mortgage', 'Keeps your family in the home', 'Extra cushion for the first couple of years'];
    } else {
      var lowX = nobody ? 4 : 8, highX = nobody ? 6 : 12;
      var inc = income || 75000;
      low = nice(inc * lowX + debt); high = nice(inc * highX + debt);
      reasons.push(nobody ? 'Covers your debts and final costs' : 'Replaces about ' + (lowX + highX) / 2 + ' years of income');
      if (debt) reasons.push('Pays off your mortgage and debts');
      if (kids) reasons.push('Lasts until your kids are grown');
    }

    if (age >= 5 && product !== 'universal') {
      // At 70+, term is hard to get: point to a smaller permanent policy instead.
      product = 'not_sure';
      low = nice(Math.min(low, 50000)); high = nice(Math.min(Math.max(high, low), 150000));
      reasons = ['Permanent coverage you can still qualify for', 'Covers final costs and leaves something behind', 'Your agent will check which carriers fit best'];
    }
    if (product === 'term') {
      if (age >= 5) { product = 'not_sure'; }
      else if (age === 4) years = 10;
      else if (kids) years = age === 0 ? 30 : age === 1 ? 25 : 20;
      else if (debt) years = age <= 1 ? 30 : age === 2 ? 20 : 15;
      else years = age <= 1 ? 30 : 20;
      if (age <= 2 && reasons.length < 3) reasons.push('Locks in a lower rate while you’re younger');
    }
    if (reasons.length < 3 && product === 'term') reasons.push('Usually the most coverage for the price');

    low = Math.min(Math.max(low, 25000), 5000000); high = Math.min(Math.max(high, low), 5000000);
    return {
      goal: goal === 'final' ? 'legacy' : goal,
      product: product,
      product_label: product === 'universal' ? 'Universal life' : product === 'term' ? years + '-year term' : 'Permanent coverage',
      term_years: years,
      coverage_low: low,
      coverage_high: high,
      reasons: reasons.slice(0, 3)
    };
  }

  // A plain sentence for when the personal note isn't available.
  function summary(a, s) {
    var amount = s.coverage_low === s.coverage_high ? money(s.coverage_high) : money(s.coverage_low) + '–' + money(s.coverage_high);
    return 'Based on what you told me, ' + amount + ' of ' + s.product_label.toLowerCase().replace(/^(\d)/, '$1') +
      ' is a solid place to start. Your licensed agent will fine-tune it with real quotes.';
  }

  return { QUESTIONS: QUESTIONS, next: next, valid: valid, suggest: suggest, label: label, summary: summary, money: money };
});
