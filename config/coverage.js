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
  // Each question: the answers a visitor can tap. `when` hides a question that doesn't apply;
  // `optional` questions offer a Skip and only appear when they'd change the estimate.
  var QUESTIONS = [
    { key: 'age', short: 'Age', ask: 'Hi, I’m Rook. How old are you?',
      options: [['u30', 'Under 30'], ['30s', '30–39'], ['40s', '40–49'], ['50s', '50–59'], ['60s', '60–69'], ['70p', '70+']] },
    { key: 'family', short: 'Who counts on them', ask: 'Who counts on your income?',
      options: [['partner', 'My spouse or partner'], ['kids', 'My kids'], ['both', 'Spouse and kids'], ['none', 'No one']] },
    { key: 'home', short: 'Has a mortgage', ask: 'Do you have a mortgage?',
      options: [['mortgage', 'Yes'], ['owned', 'No, my home is paid off'], ['rent', 'No, I rent']] },
    { key: 'debt', short: 'Mortgage left', optional: true, ask: 'Roughly how much is left on it? Skip if you’re not sure.',
      when: function (a) { return a.home === 'mortgage'; },
      options: [['u100', 'Under $100k'], ['100_300', '$100k–300k'], ['300_500', '$300k–500k'], ['500p', '$500k+'], ['skip', 'Skip']] },
    { key: 'tobacco', short: 'Tobacco or nicotine', ask: 'Do you use tobacco or nicotine, including vaping?',
      options: [['no', 'No'], ['yes', 'Yes']] },
    { key: 'health', short: 'Overall health', ask: 'How would you describe your health overall?',
      options: [['excellent', 'Excellent'], ['good', 'Good'], ['fair', 'Fair'], ['conditions', 'I have some health conditions']] },
    { key: 'income', short: 'Yearly income', optional: true, ask: 'Last one, and it’s optional: about how much do you earn a year? It sharpens your estimate.',
      when: function (a) { return a.family && a.family !== 'none'; },
      options: [['u40', 'Under $40k'], ['40_75', '$40k–75k'], ['75_125', '$75k–125k'], ['125_200', '$125k–200k'], ['200p', '$200k+'], ['skip', 'Skip']] }
  ];

  var INCOME = { u40: 30000, '40_75': 57500, '75_125': 100000, '125_200': 160000, '200p': 250000, skip: null };
  var DEBT = { u100: 60000, '100_300': 200000, '300_500': 400000, '500p': 600000, skip: 200000 };
  var AGE = { u30: 0, '30s': 1, '40s': 2, '50s': 3, '60s': 4, '70p': 5 };

  function label(key, value) {
    var q = QUESTIONS.filter(function (x) { return x.key === key; })[0];
    var o = q && q.options.filter(function (x) { return x[0] === value; })[0];
    return o ? (o[0] === 'skip' ? 'Skipped' : o[1]) : '';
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

  // What the coverage is mostly for, worked out from the easy answers (we don't ask people to decide this).
  function goalOf(a) {
    var age = AGE[a.age] == null ? 2 : AGE[a.age];
    if (a.family && a.family !== 'none') return 'income';
    if (a.home === 'mortgage') return 'mortgage';
    return age >= 4 ? 'final' : 'basic';
  }

  function suggest(a) {
    var age = AGE[a.age] == null ? 2 : AGE[a.age];
    var kids = a.family === 'kids' || a.family === 'both';
    var income = INCOME[a.income] == null ? null : INCOME[a.income];
    var debt = a.home === 'mortgage' ? (DEBT[a.debt] || DEBT.skip) : 0;
    var goal = goalOf(a);
    var low, high, product = 'term', years = 0, reasons = [];

    if (goal === 'final') {
      return {
        goal: 'legacy', product: 'not_sure', product_label: 'Final expense coverage', term_years: 0,
        coverage_low: 10000, coverage_high: 25000,
        reasons: ['Covers funeral and final costs', 'Lasts for the rest of your life',
          a.health === 'fair' || a.health === 'conditions' ? 'Options exist even with health conditions' : 'Keeps the bill off your family']
      };
    }

    if (goal === 'mortgage') {
      low = nice(debt); high = nice(debt + 100000);
      reasons = ['Pays off your remaining mortgage', 'Keeps the home free and clear', 'A cushion for final costs'];
    } else if (goal === 'basic') {
      low = 100000; high = 250000;
      reasons = ['Covers final costs and any debts', 'Easy to add more as life changes'];
    } else {
      var inc = income || 75000;
      low = nice(inc * 8 + debt); high = nice(inc * 12 + debt);
      reasons.push('Replaces about 10 years of income');
      if (debt) reasons.push('Pays off your mortgage');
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

    // Health doesn't change the amount, but it changes which carriers and policies fit.
    if ((a.health === 'fair' || a.health === 'conditions') && reasons.length) {
      if (reasons.length >= 3) reasons[2] = 'Your agent will match carriers to your health';
      else reasons.push('Your agent will match carriers to your health');
    }

    low = Math.min(Math.max(low, 25000), 5000000); high = Math.min(Math.max(high, low), 5000000);
    return {
      goal: goal === 'basic' ? 'not_sure' : goal,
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
