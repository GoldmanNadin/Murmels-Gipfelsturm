// Jedes Fixseil aller Etappen: unten greifen, hochklettern, oben seitlich absteigen
// Aufruf: node ropes.js  – jede Zeile muss ok:true zeigen (Steinschlag/Wind/Gegner sind für diese Mechanik-Prüfung aus)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
 await pg.goto(require('url').pathToFileURL(require('path').join(__dirname, '..', 'prototype.html')).href + '?test');
 for (const si of [0, 1, 2]){
 const r = await pg.evaluate(si => { const A = __proto, P = A.P, none = { left:false, right:false, jump:false, down:false }, res = [];
  A.hold(); A.start(si); A.input(none); A.step(70); const L = A.level;
  const segs = []; for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) if (L.t[y][x] === '|' && (y === 0 || L.t[y - 1][x] !== '|')){ let y2 = y; while (L.t[y2 + 1] && L.t[y2 + 1][x] === '|') y2++; segs.push([x, y, y2]); }
  for (const [x, y0, y1] of segs){
    for (const e of L.enemies) e.gone = true; for (const z of L.haz) if (z.k === 'rock' || z.k === 'wind') { z.period = 1e9; z.on = 0; z.f = 0; }
    const side = A.solidAt(x - 1, y0 + 1) || A.oneWayAt(x - 1, y0) ? -1 : 1;
    A.tp(x, y1 + 1); A.P.x = x * 16 + 2; A.step(1); A.input(Object.assign({}, none, { jump:true })); let f = 0;
    for (; f < 20 && !P.rope; f++){ A.step(1); }
    const grabbed = P.rope;
    for (; f < 400; f++){ A.input(Object.assign({}, none, { jump:true, left:side < 0 && P.y + P.h < (y0 + 2) * 16, right:side > 0 && P.y + P.h < (y0 + 2) * 16 })); A.step(1); if (!P.rope && f > 30) break; }
    A.input(Object.assign({}, none, { left:side < 0, right:side > 0 })); for (let k = 0; k < 14; k++) A.step(1); A.input(none); A.step(40);
    res.push({ rope:[x, y0, y1], grabbed, top:+((P.y + P.h) / 16).toFixed(2), og:P.onGround, ok:grabbed && P.onGround && (P.y + P.h) / 16 <= y1 - 2 && A.G.state === 'play', st:A.G.state });
  }
  return res; }, si);
 for (const x of r) console.log(si, JSON.stringify(x)); }
 console.log(errs); await b.close(); })();
