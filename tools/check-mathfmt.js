#!/usr/bin/env node
/* OpenStax-style equation check (games/brand/mathfmt.v1.js). No browser: loads the game script in Node with a
   stub page (CHEM 1A and CHEM 1B), generates every topic many times and runs the page's own display transforms:
   mfTs on stems, steps and choices, mfDisp on Professor Tips, hints, worked solutions, wrong-choice reasons and
   the "sol" box. Fails if the wording changes (ddMath.verify), an equation line is empty or holds a block,
   an equation lands inside a button, or something other than D, n or the H of ΔH is set in italic (point D on the H₂ curve stays upright).
   Usage: node tools/check-mathfmt.js [questions per topic, default 40]   (MF_LIST=1 lists the centered lines) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const M = require('../../games/brand/mathfmt.v1.js');
const N = +process.argv[2] || 40;
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
if (/\(\?<[=!]/.test(html)) { console.log('FAIL index.html has a regex lookbehind: iOS Safari before 16.4 cannot parse it and the whole script fails'); process.exit(1); }
if (!html.includes('games/brand/mathfmt.v1.js')) { console.log('FAIL mathfmt.v1.js is not loaded by index.html'); process.exit(1); }
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const el = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'style' || k === 'dataset' || k === 'classList' ? new Proxy({}, { get: () => () => {}, set: () => true }) : k === 'value' || k === 'innerHTML' || k === 'textContent' ? '' : el(), apply: () => el(), set: () => true });
function load(search) {
  const ctx = { console, Math, JSON, Date, Number, String, Array, Object, Set, Map, RegExp, Error, Symbol, Proxy, Promise, isFinite, parseFloat, parseInt, URL, URLSearchParams,
    document: el(), navigator: { userAgent: 'node' }, location: { search, href: 'http://x/' + search, pathname: '/' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }), setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, requestAnimationFrame: () => 0, addEventListener() {},
    history: { replaceState() {} }, getComputedStyle: () => ({}), Image: function () {}, fetch: () => Promise.reject(new Error('offline')), ddMath: M };
  ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
  for (const s of scripts) { try { vm.runInContext(s, ctx, { timeout: 60000 }); } catch (e) { /* UI wiring needs a real page; the generators are defined before it */ } }
  return vm.runInContext('({generate, TOPICS, OPTS, mfTs, mfDisp, MF, answerText})', ctx);
}
const ans = (G, p) => { try { return G.answerText(p); } catch (e) { return typeof p.answer === 'string' ? p.answer : '…'; } };
let n = 0, eqs = 0, frs = 0, fails = 0; const seen = new Set(), lines = new Set();
const fail = (m, t) => { fails++; if (fails <= 15) console.log('FAIL', m, '\n     ', String(t).slice(0, 240)); };
function test(G, f, before, where) {
  if (!before || typeof before !== 'string') return; const key = f + before; if (seen.has(key)) return; seen.add(key); n++;
  const after = G[f](before);
  /* a bare < in the source (ΔH < 0) is text, as the browser reads it; escape it so verify does not take it for a tag */
  for (const p of M.verify(before.replace(/<(?![a-zA-Z\/!])/g, '&lt;'), after)) fail(where + ': ' + p, before);
  if (/<span class="dd-eq">\s*<\/span>/.test(after)) fail(where + ': empty equation', before);
  if (/<span class="dd-eq">(?:(?!<\/span><\/span>)[\s\S])*<(?:div|table|br|p\b)/.test(after)) fail(where + ': block inside an equation', after);
  if (/<button[^>]*>(?:(?!<\/button>)[\s\S])*dd-eq/.test(after)) fail(where + ': equation inside a button', after);
  for (const m of after.matchAll(/<i class="dd-v">([^<]*)<\/i>/g)) if (!['D', 'n', 'H'].includes(m[1])) fail(where + ': unexpected italic ' + m[1], after);
  if (/\(<i class="dd-v">[^<]*<\/i>\)/.test(after)) fail(where + ': phase label in italic', after);
  if (/<i class="dd-v">H<\/i>/.test(after.replace(/Δ<i class="dd-v">H<\/i>/g, ''))) fail(where + ': H italic outside ΔH', after);
  eqs += (after.match(/class="dd-eq"/g) || []).length; frs += (after.match(/class="dd-fr"/g) || []).length;
  if (process.env.MF_LIST) for (const m of after.matchAll(/<span class="dd-eq">((?:(?!<\/span><\/span>)[\s\S])*)/g)) { const l = M.plain(m[1]).replace(/\d+/g, '#'); lines.add(l); if (process.env.MF_FIND && new RegExp(process.env.MF_FIND).test(l)) console.log('FOUND', where, '|', before.slice(0, 300)); }
}
for (const search of ['', '?course=1B']) {
  const G = load(search);
  if (!G.MF) { console.log('FAIL ddMath was not picked up by the page script'); process.exit(1); }
  for (const t of Object.keys(G.TOPICS)) for (const expanded of [false, true]) for (let i = 0; i < N; i++) {
    G.OPTS.expanded = expanded; let q; try { q = G.generate(t); } catch (e) { fail(t + ' did not generate', e.message); break; }
    test(G, 'mfTs', q.stem, t + ' stem'); if (q.tip) test(G, 'mfDisp', q.tip, t + ' tip');
    for (const p of q.parts || []) {
      test(G, 'mfTs', p.ask, t + ' ask'); if (p.hint) test(G, 'mfDisp', `<b>Hint:</b> ${p.hint}`, t + ' hint');
      if (p.solution) { test(G, 'mfDisp', p.solution, t + ' solution'); test(G, 'mfDisp', `<b>Correct!</b> ${p.solution}`, t + ' feedback');
        test(G, 'mfDisp', `<b>Not quite.</b> Check that step.<div class="sol">Answer: <b>${ans(G, p)}</b>. ${p.solution}</div>`, t + ' sol box'); }
      for (const c of p.choices || []) { test(G, 'mfTs', c.html, t + ' choice'); if (c.why) test(G, 'mfDisp', `<b>Not quite.</b> ${c.why}`, t + ' choice why'); }
    }
  }
}
const M1 = load(''); const want = [['ΣD(broken) = 4(415) + 2(498) = <b>2656 kJ</b>. ΣD(formed) = 2(741) + 4(464) = <b>3338 kJ</b>.', 2], ['Bonding 8, antibonding 7: BO = ½ (8 − 7) = 0.5.', 1], ['One σ in each bond plus one π shared by both: (2 + 1) ÷ 2 = 1½.', 1]];
for (const [t, k] of want) { const a = M1.mfDisp(t); if ((a.match(/dd-eq/g) || []).length !== k) fail(`expected ${k} centered line(s)`, a); }
for (const t of ['At D the nuclei are too close and repel.', 'Point D is on the repulsion wall.', 'D']) if (/dd-v/.test(M1.mfDisp(t) + M1.mfTs(t))) fail('point D on the energy curve is italic', t);
if (!/dd-v/.test(M1.mfDisp('D is always positive.'))) fail('bond energy D is not italic', '');
if (!/dd-fr/.test(M1.mfDisp('4 bonds’ worth spread over 3 C–O links: 4 ÷ 3 = 1⅓.'))) fail('4 ÷ 3 is not a stacked fraction', '');
if (process.env.MF_LIST) console.log([...lines].sort().join('\n'));
console.log(`${fails ? 'FAILED' : 'OK'} mathfmt: ${n} distinct texts, ${eqs} centered equation lines, ${frs} stacked fractions, ${fails} problems`);
process.exit(fails ? 1 : 0);
