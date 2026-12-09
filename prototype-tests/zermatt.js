// Gezielte Prüfungen für Zermatt: Gondel, Fixseil, Feder-/Schollenstellen per Skript
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
 await pg.goto(require('url').pathToFileURL(require('path').join(__dirname, '..', 'prototype.html')).href + '?test');
 const r = await pg.evaluate(() => { const A = __proto, P = A.P, out = {}; const none = { left:false, right:false, jump:false, down:false };
  A.hold(); A.start(2); A.input(none); A.step(70);
  for (const e of A.level.enemies) e.gone = true;   // Gegner aus: reine Mechanik-Prüfung
  const L = A.level, g = L.movers.find(m => m.kind === 'gondola'), S = Math.round(Math.min(g.ay, g.by) / 16);
  // 1 zur Gondel laufen, wenn sie unten ist
  let f = 0; for (; f < 1200; f++){ const down = g.y > Math.max(g.ay, g.by) - 4; A.input(Object.assign({}, none, { right:down || P.mover === g ? P.x < g.x + 4 : P.x < g.x - 40 })); A.step(1); if (P.mover === g) break; }
  out.boarded = P.mover === g;
  A.input(none); for (f = 0; f < 700 && g.y > Math.min(g.ay, g.by) + 2; f++) A.step(1);
  A.input(Object.assign({}, none, { left:true })); for (f = 0; f < 40; f++) A.step(1); A.input(none); A.step(20);
  out.gondolaTop = { feet:(P.y + P.h) / 16, S, og:P.onGround, st:A.G.state };
  // 2 Fixseil bei x=22 hinauf (Steinschlag ausgeschaltet für reine Mechanik-Prüfung)
  for (const z of L.haz) if (z.k === 'rock') z.period = 1e9;
  A.tp(21, S); A.step(5); A.input(Object.assign({}, none, { right:true })); for (f = 0; f < 30 && !P.rope; f++){ A.step(1); if (f > 3) A.input(Object.assign({}, none, { right:true, jump:true })); }
  out.grabbed = P.rope;
  A.input(Object.assign({}, none, { jump:true })); let topY = P.y; for (f = 0; f < 300; f++){ if (P.y + P.h < (S - 8) * 16) A.input(Object.assign({}, none, { jump:true, left:true })); A.step(1); topY = Math.min(topY, P.y); if (!P.rope) break; }
  A.input(Object.assign({}, none, { left:true })); for (f = 0; f < 40; f++) A.step(1); A.input(none); A.step(30);
  out.rope = { rows:(P.y + P.h) / 16, og:P.onGround, st:A.G.state, start:S };
  return out; });
 console.log(JSON.stringify(r, null, 1), errs); await b.close(); })();
