const test = require('node:test'), A = require('node:assert/strict'), E = require('./engine.js');
const priya = { amount: 300000, tenure: 36, income: 55000, emis: 6000, work: 'salaried', months: 30, age: 29, purpose: 'home', scoreType: 'known', score: 762 };
const L = id => E.LENDERS.find(l => l.id === id);
const names = r => r.map(x => x.lender.id);

test('EMI matches the standard formula', () => { A.equal(Math.round(E.emi(100000, 12, 12)), 8885); });
test('principal reverses EMI', () => { A.ok(Math.abs(E.principal(E.emi(250000, 15, 24), 15, 24) - 250000) < 0.01); });
test('APR equals the rate with no fee, and exceeds it with one', () => {
  const e = E.emi(100000, 14, 24);
  A.ok(Math.abs(E.apr(100000, e, 24) - 14) < 0.001); A.ok(E.apr(97000, e, 24) > 14);
});
test('every lender appears exactly once', () => { const r = E.match(priya); A.equal(r.matches.length + r.smaller.length + r.none.length, E.LENDERS.length); });
test('no match breaks a lender rule, across 20,000 random borrowers', () => {
  let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + Math.floor(seed / 2147483647 * (b - a + 1)); };
  for (let i = 0; i < 20000; i++) {
    const b = { amount: rnd(2, 300) * 5000, tenure: E.TENURES[rnd(0, 6)], income: rnd(10, 200) * 1000, emis: rnd(0, 40) * 1000, work: ['salaried', 'self'][rnd(0, 1)], months: rnd(0, 60), age: rnd(18, 66), purpose: ['home', 'business'][rnd(0, 1)], scoreType: ['known', 'unknown', 'new'][rnd(0, 2)], score: rnd(550, 850) };
    const r = E.match(b);
    for (const m of [...r.matches, ...r.smaller]) {
      const l = m.lender, o = m.offer;
      A.ok(o.share <= l.foir + 1e-9 && o.amount >= l.min && o.amount <= l.max && b.income >= l.minIncome && l.work.includes(b.work) && b.months >= l.minMonths && b.age >= l.minAge && b.age + b.tenure / 12 <= l.maxAge && b.tenure >= l.tMin && b.tenure <= l.tMax);
      if (b.scoreType === 'known') A.ok(b.score >= l.minScore); if (b.scoreType === 'new') A.ok(l.ntc);
      A.ok(o.apr > o.rate);
    }
    r.none.forEach(n => A.ok(n.fails.length > 0));
    for (const s of E.improve(b)) A.equal(E.match({ ...b, ...s.change }).matches.length, r.matches.length + s.gain);
  }
});
test('thresholds are inclusive', () => {
  A.equal(E.evaluate({ ...priya, score: 750 }, L('marigold')).status, 'match');
  A.equal(E.evaluate({ ...priya, score: 749 }, L('marigold')).status, 'none');
});
test('sorting follows the chosen metric', () => {
  for (const k in E.SORTS) { const v = E.match(priya, k).matches.map(E.SORTS[k].key); A.deepEqual(v, [...v].sort((a, b) => a - b)); }
});
test('same input, same answer', () => A.deepEqual(names(E.match(priya).matches), names(E.match({ ...priya }).matches)));
test('clean drops bad AI output', () => {
  A.deepEqual(E.clean({ amount: '5 lakh', income: -4, age: 200, work: 'ceo', purpose: '<img>', tenure: 30, score: 9999 }), { tenure: 24 });
  A.deepEqual(E.clean(null), {});
});
test('basic reader', () => {
  A.deepEqual(E.readText('I need 3 lakh to renovate my house over 3 years. My salary is 55,000 a month, I pay EMIs of 6,000, I am 29 and my CIBIL score is 762. Working for 2 years.'),
    { amount: 300000, income: 55000, emis: 6000, months: 24, age: 29, score: 762, tenure: 36, work: 'salaried', purpose: 'home', scoreType: 'known' });
  const s = E.readText('I run a kirana shop for 4 years and want ₹1.5 lakh for stock. I earn 38k and have no loans.');
  A.equal(s.amount, 150000); A.equal(s.income, 38000); A.equal(s.emis, 0); A.equal(s.work, 'self'); A.equal(s.purpose, 'business'); A.equal(s.months, 48); A.equal(s.tenure, undefined);
  A.equal(E.readText('need a loan of 2 lakh for 24 months').tenure, 24);
  A.deepEqual(E.readText('hello'), {});
});
