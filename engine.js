// Matching engine: plain rules, no AI. Same inputs always give the same result.
// Every lender below is fictional. Rates and rules are illustrative.
(function (root) {
  const LENDERS = [
    { id: 'marigold', name: 'Marigold Bank', kind: 'Bank', work: ['salaried'], minIncome: 30000, minScore: 750, ntc: false, minAge: 23, maxAge: 60, min: 100000, max: 2500000, tMin: 12, tMax: 60, foir: 0.50, minMonths: 24, rate: 10.75, fee: 1.5, hours: 48, cool: 3, penal: 2 },
    { id: 'sandstone', name: 'Sandstone Bank', kind: 'Bank', work: ['salaried', 'self'], minIncome: 25000, minScore: 725, ntc: false, minAge: 21, maxAge: 65, min: 50000, max: 1500000, tMin: 12, tMax: 60, foir: 0.50, minMonths: 12, rate: 11.5, fee: 2, hours: 72, cool: 3, penal: 2 },
    { id: 'tamarind', name: 'Tamarind Credit', kind: 'NBFC', work: ['salaried', 'self'], minIncome: 20000, minScore: 675, ntc: false, minAge: 21, maxAge: 60, min: 25000, max: 800000, tMin: 6, tMax: 48, foir: 0.55, minMonths: 6, rate: 14, fee: 2.5, hours: 24, cool: 2, penal: 3 },
    { id: 'monsoon', name: 'Monsoon Finance', kind: 'NBFC', work: ['salaried', 'self'], minIncome: 15000, minScore: 650, ntc: true, minAge: 21, maxAge: 58, min: 10000, max: 300000, tMin: 6, tMax: 36, foir: 0.50, minMonths: 6, rate: 16, fee: 3, hours: 6, cool: 2, penal: 3 },
    { id: 'firstlight', name: 'Firstlight Finance', kind: 'NBFC', work: ['salaried'], minIncome: 15000, minScore: 700, ntc: true, minAge: 21, maxAge: 45, min: 10000, max: 200000, tMin: 6, tMax: 24, foir: 0.40, minMonths: 3, rate: 15, fee: 2, hours: 12, cool: 5, penal: 2 },
    { id: 'kite', name: 'Kite Lending', kind: 'NBFC', work: ['salaried', 'self'], minIncome: 40000, minScore: 700, ntc: false, minAge: 25, maxAge: 60, min: 200000, max: 2000000, tMin: 12, tMax: 60, foir: 0.60, minMonths: 12, rate: 13, fee: 2, hours: 24, cool: 3, penal: 2.5 },
    { id: 'banyan', name: 'Banyan Business Credit', kind: 'NBFC', work: ['self'], minIncome: 25000, minScore: 675, ntc: false, minAge: 23, maxAge: 65, min: 50000, max: 1500000, tMin: 6, tMax: 48, foir: 0.55, minMonths: 24, rate: 14.5, fee: 2, hours: 48, cool: 3, penal: 2, purposes: ['business'] },
    { id: 'courtyard', name: 'Courtyard Capital', kind: 'NBFC', work: ['salaried', 'self'], minIncome: 12000, minScore: 600, ntc: false, minAge: 21, maxAge: 60, min: 10000, max: 150000, tMin: 6, tMax: 24, foir: 0.45, minMonths: 6, rate: 17, fee: 3.5, hours: 4, cool: 1, penal: 3 },
  ];
  const TENURES = [6, 12, 18, 24, 36, 48, 60];
  const GST = 0.18, ASSUMED_SCORE = 700;
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

  const emi = (p, annual, n) => { const r = annual / 1200; return r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n; };
  const principal = (pay, annual, n) => { const r = annual / 1200; return r ? pay * (1 - Math.pow(1 + r, -n)) / r : pay * n; };
  // APR: the yearly rate at which the EMIs are worth what the borrower actually receives.
  function apr(net, pay, n) {
    let lo = 0, hi = 300;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; principal(pay, m, n) > net ? lo = m : hi = m; }
    return (lo + hi) / 2;
  }
  const markup = s => s >= 775 ? 0 : s >= 750 ? 1 : s >= 725 ? 2 : s >= 700 ? 3.5 : s >= 675 ? 5.5 : s >= 650 ? 8 : 11;

  // b: {amount, tenure, income, emis, work, months, age, purpose, scoreType:'known'|'unknown'|'new', score}
  function evaluate(b, L) {
    const score = b.scoreType === 'known' ? b.score : ASSUMED_SCORE;
    const rate = L.rate + (b.scoreType === 'new' ? 6 : markup(score));
    const fails = [];
    const no = (rule, why, fix) => fails.push({ rule, why, fix });

    if (L.purposes && !L.purposes.includes(b.purpose)) no('purpose', 'Only lends for business needs', '');
    if (!L.work.includes(b.work)) no('work', L.work[0] === 'self' ? 'Only lends to self-employed borrowers' : 'Only lends to salaried borrowers', '');
    if (b.income < L.minIncome) no('income', `Needs ${inr(L.minIncome)} monthly income; yours is ${inr(b.income)}`, '');
    if (b.scoreType === 'new') { if (!L.ntc) no('score', 'Needs a credit history, and you are new to credit', 'A small loan or secured card repaid on time builds one'); }
    else if (score < L.minScore) no('score', b.scoreType === 'unknown' ? `Needs a score of ${L.minScore}, above the ${ASSUMED_SCORE} we assumed` : `Needs a credit score of ${L.minScore}; yours is ${score}`, b.scoreType === 'unknown' ? 'Check your real score' : '');
    if (b.months < L.minMonths) no('months', `Needs ${L.minMonths} months in your current ${b.work === 'self' ? 'business' : 'job'}; you have ${b.months}`, `Eligible on this rule in ${L.minMonths - b.months} months`);
    if (b.age < L.minAge) no('age', `Minimum age is ${L.minAge}`, '');
    else if (b.age + b.tenure / 12 > L.maxAge) no('age', `The loan must end by age ${L.maxAge}`, b.age < L.maxAge ? 'A shorter loan may fit' : '');
    if (b.tenure < L.tMin) no('tenure', `Shortest loan is ${L.tMin} months`, `Choose ${L.tMin} months or more`);
    if (b.tenure > L.tMax) no('tenure', `Longest loan is ${L.tMax} months`, `Choose ${L.tMax} months or less`);
    if (b.amount < L.min) no('min', `Smallest loan is ${inr(L.min)}`, '');

    const room = L.foir * b.income - b.emis;
    const cap = Math.max(0, Math.floor(Math.min(L.max, principal(Math.max(0, room), rate, b.tenure)) / 5000) * 5000);
    const pay = emi(b.amount, rate, b.tenure);
    let smaller = false;
    if (b.amount > L.max) { smaller = true; no('max', `Largest loan is ${inr(L.max)}`, ''); }
    if (pay > room) { smaller = true; no('afford', `EMIs would take ${Math.round((b.emis + pay) / b.income * 100)}% of your income; the limit here is ${Math.round(L.foir * 100)}%`, ''); }

    const quote = amt => {
      const e = emi(amt, rate, b.tenure), fee = amt * L.fee / 100 * (1 + GST), net = amt - fee;
      return { amount: amt, rate, emi: e, fee, net, apr: apr(net, e, b.tenure), repay: e * b.tenure, cost: e * b.tenure - net, share: (b.emis + e) / b.income };
    };
    const r = { lender: L, fails, cap, assumed: b.scoreType === 'unknown' };
    if (!fails.length) {
      r.status = 'match'; r.offer = quote(b.amount);
      const slack = [L.foir - r.offer.share >= 0.05, b.scoreType === 'known' && score >= L.minScore + 15, b.income >= L.minIncome * 1.15, b.months >= L.minMonths + 3];
      r.fit = b.scoreType !== 'known' ? 'Needs a credit check' : slack.every(Boolean) ? 'Comfortable fit' : 'Close to the limit';
      r.reasons = [
        `EMIs would take ${Math.round(r.offer.share * 100)}% of your income, within this lender's ${Math.round(L.foir * 100)}% limit`,
        b.scoreType === 'known' ? `Your score of ${score} meets its minimum of ${L.minScore}` : b.scoreType === 'new' ? 'Accepts people with no credit history' : `Meets its minimum score of ${L.minScore} only if yours is about ${ASSUMED_SCORE}`,
        `${b.months} months in your ${b.work === 'self' ? 'business' : 'job'} meets its minimum of ${L.minMonths}`,
      ];
    } else if (smaller && fails.every(f => f.rule === 'max' || f.rule === 'afford') && cap >= L.min) {
      r.status = 'smaller'; r.offer = quote(cap);
    } else r.status = 'none';
    return r;
  }

  const SORTS = {
    apr: { label: 'Lowest APR', key: r => r.offer.apr },
    emi: { label: 'Lowest EMI', key: r => r.offer.emi },
    fast: { label: 'Fastest payout', key: r => r.lender.hours },
  };
  function match(b, sort = 'apr') {
    const all = LENDERS.map(L => evaluate(b, L)), k = SORTS[sort].key;
    const by = (x, y) => k(x) - k(y) || x.offer.apr - y.offer.apr || x.lender.name.localeCompare(y.lender.name);
    return {
      matches: all.filter(r => r.status === 'match').sort(by),
      smaller: all.filter(r => r.status === 'smaller').sort((x, y) => y.cap - x.cap),
      none: all.filter(r => r.status === 'none').sort((x, y) => x.fails.length - y.fails.length),
    };
  }

  // One change at a time: which single change opens up more lenders?
  function improve(b) {
    const count = x => match(x).matches.length, now = count(b), out = [];
    const add = (id, text, change) => { const gain = count({ ...b, ...change }) - now; if (gain > 0) out.push({ id, text, change, gain }); };
    let t = null;
    for (const n of TENURES) if (n !== b.tenure) { const g = count({ ...b, tenure: n }); if (g > now && (!t || g > t.g || (g === t.g && Math.abs(n - b.tenure) < Math.abs(t.n - b.tenure)))) t = { n, g }; }
    if (t) add('tenure', `Repay over ${t.n} months instead of ${b.tenure}`, { tenure: t.n });
    for (let p = 95; p >= 30; p -= 5) { const a = Math.floor(b.amount * p / 100 / 5000) * 5000; if (a >= 10000 && count({ ...b, amount: a }) > now) { add('amount', `Borrow ${inr(a)} instead of ${inr(b.amount)}`, { amount: a }); break; } }
    if (b.emis > 0) add('emis', `Clear your current EMIs of ${inr(b.emis)} first`, { emis: 0 });
    if (b.scoreType === 'known' && b.score < 750) add('score', 'Raise your credit score to 750', { score: 750 });
    return out.sort((x, y) => y.gain - x.gain);
  }

  // Turns untrusted values (typed text, AI output) into safe form values. Drops anything out of range.
  const RANGE = { amount: [10000, 2500000], income: [1000, 5000000], emis: [0, 5000000], months: [0, 600], age: [18, 80], score: [300, 900] };
  const PURPOSES = ['medical', 'home', 'education', 'wedding', 'business', 'debt', 'other'];
  function clean(o) {
    const v = {};
    if (!o || typeof o !== 'object') return v;
    for (const k in RANGE) { const n = o[k]; if (typeof n === 'number' && isFinite(n) && n >= RANGE[k][0] && n <= RANGE[k][1]) v[k] = Math.round(n); }
    if (typeof o.tenure === 'number' && o.tenure > 0 && o.tenure <= 120) v.tenure = TENURES.reduce((a, c) => Math.abs(c - o.tenure) < Math.abs(a - o.tenure) ? c : a);
    if (['salaried', 'self'].includes(o.work)) v.work = o.work;
    if (PURPOSES.includes(o.purpose)) v.purpose = o.purpose;
    if (v.score) v.scoreType = 'known'; else if (['unknown', 'new'].includes(o.scoreType)) v.scoreType = o.scoreType;
    return v;
  }

  // Basic reader used when Claude is not available: patterns only.
  function readText(text) {
    const s = ' ' + text.toLowerCase().replace(/(\d),(?=\d)/g, '$1').replace(/₹|\brs\.?|\binr\b/g, ' ') + ' ';
    const N = '(\\d+(?:\\.\\d+)?)\\s*(lakhs?|lacs?|crores?|cr|l|k|thousand)?\\b';
    const val = (n, u) => +n * (!u ? 1 : /^(la|l$)/.test(u) ? 1e5 : /^c/.test(u) ? 1e7 : 1e3);
    const first = (re, ok = () => true) => { for (const m of s.matchAll(new RegExp(re, 'g'))) { const x = val(m[1], m[2]); if (ok(x)) return x; } };
    const span = re => { const m = s.match(re); return m ? Math.round(+m[1] * (m[2][0] === 'y' ? 12 : 1)) : undefined; };
    const o = {};
    o.income = first(`(?:earn|salary|income|take home|make)[^\\d.]{0,25}${N}`, x => x >= 1000);
    o.emis = /\bno (?:other |existing |current )?(?:emis?|loans?)\b/.test(s) ? 0 : first(`\\bemis?\\b[^\\d.]{0,20}${N}`, x => x >= 100) ?? first(`${N}\\s*(?:in |of |as )?(?:existing |current )?emis?\\b`, x => x >= 100);
    o.amount = first(`(?:need|want|borrow|loan of|looking for)[^\\d.]{0,25}${N}`, x => x >= 10000) ?? first(`${N}\\s*(?:rupees? )?(?:personal |business )?loan`, x => x >= 10000);
    o.score = first(`(?:score|cibil)[^\\d.]{0,15}${N}`, x => x >= 300 && x <= 900);
    if (/new to credit|never (?:had|taken) a (?:loan|credit)|no credit history/.test(s)) o.scoreType = 'new';
    const age = s.match(/\b(\d{2})\s*(?:years?|yrs?)[ -]old/) || s.match(/\b(?:i am|i'm|age|aged)\s*(\d{2})\b(?!\s*(?:k|l|months?|years? in))/);
    if (age) o.age = +age[1];
    o.tenure = span(/\b(?:over|repay in|pay back in|within|(?:loan|lakhs?|lacs?|k|\d) for)\s+(\d+)\s*(months?|years?|yrs?)(?![ -]old)/);
    o.months = span(/\b(?:working|worked|job|business|shop|running|employed)[^\d.]{0,25}(\d+)\s*(months?|years?|yrs?)(?![ -]old)/);
    if (/\b(self[- ]employed|my (?:own )?(?:shop|business|store)|freelanc\w*|i run|i own)/.test(s)) o.work = 'self';
    else if (/\b(salaried|salary|my job|employed|i work)\b/.test(s)) o.work = 'salaried';
    const P = { medical: /medical|hospital|surgery|treatment/, wedding: /wedding|marriage|shaadi/, education: /education|college|course|fees|tuition/, home: /renovat|repair|house|home improvement/, debt: /consolidat|pay off|credit card (?:bill|debt|dues)/, business: /stock|inventory|working capital|business loan|for my (?:shop|business|store)|expand/ };
    for (const k in P) if (P[k].test(s)) { o.purpose = k; break; }
    return clean(o);
  }

  const api = { LENDERS, TENURES, SORTS, ASSUMED_SCORE, RANGE, inr, emi, principal, apr, evaluate, match, improve, clean, readText };
  if (typeof module !== 'undefined') module.exports = api; else root.LoanEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
