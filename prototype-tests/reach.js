// Erreichbarkeits-Prüfung: Graphensuche über Stehplätze (Laufen, Fallen, Sprung-Reichweite, Seile, Plattformen, Federn)
const { chromium } = require('playwright');
(async () => {
  const si = +(process.argv[2] || 0), UP = +(process.argv[3] || 3), DX = +(process.argv[4] || 4);
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(require('url').pathToFileURL(require('path').join(__dirname, '..', 'prototype.html')).href + '?test');
  const L = await pg.evaluate(si => { __proto.hold(); __proto.start(si); const L = __proto.level;
    return { t:L.t.map(r => r.join('')), w:L.w, h:L.h, movers:L.movers.map(m => ({ ax:m.ax / 16, ay:m.ay / 16, bx:m.bx / 16, by:m.by / 16, w:m.w / 16 })), start:[Math.floor(L.startX / 16), L.startY / 16 - 1], goal:[L.goal.x / 16, L.goal.y / 16 - 1], cps:L.cps.map(c => [c.x / 16, c.y / 16 - 1]), solid:[...__proto.SOLID] }; }, si);
  await b.close();
  const SOL = new Set(L.solid); const W = L.w, H = L.h;
  const at = (c, r) => (c < 0 || c >= W) ? 'R' : (r < 0 || r >= H) ? '.' : L.t[r][c];
  const solid = (c, r) => { const ch = at(c, r); return SOL.has(ch) && ch !== 'O'; };   // Bruchfels gilt als zerstörbar
  const slope = ch => '/\\1234z'.includes(ch);
  const free = (c, r) => !solid(c, r);
  const moverCells = new Set();
  for (const m of L.movers){ const n = Math.max(Math.abs(m.bx - m.ax), Math.abs(m.by - m.ay)); for (let i = 0; i <= n; i++){ const x = Math.round(m.ax + (m.bx - m.ax) * i / Math.max(1, n)), y = Math.round(m.ay + (m.by - m.ay) * i / Math.max(1, n)) - 1; for (let k = 0; k < m.w; k++) moverCells.add((x + k) + ',' + y); } }
  const support = (c, r) => { const b2 = at(c, r + 1); return SOL.has(b2) || '=~'.includes(b2) || slope(at(c, r)) || slope(b2) || moverCells.has(c + ',' + r) || at(c, r) === '|'; };
  const stand = (c, r) => r >= 0 && r < H && free(c, r) && support(c, r);
  const key = (c, r) => c + ',' + r;
  const seen = new Set(), q = [];
  const push = (c, r) => { const k = key(c, r); if (!seen.has(k) && stand(c, r)){ seen.add(k); q.push([c, r]); } };
  const fall = (c, r) => { while (r < H && free(c, r) && !support(c, r)) r++; if (r < H && stand(c, r)) push(c, r); };
  push(L.start[0], L.start[1]);
  while (q.length){
    const [c, r] = q.shift();
    for (const d of [-1, 1]){
      for (const dr of [0, -1, 1]){ if (free(c + d, r + dr) && (dr >= 0 || slope(at(c, r)) || slope(at(c + d, r)) || slope(at(c + d, r + 1)))) { if (stand(c + d, r + dr)) push(c + d, r + dr); else if (dr === 0) fall(c + d, r); } }
    }
    // Seil
    if (at(c, r) === '|' || at(c, r - 1) === '|'){ for (let k = 1; k < 40 && at(c, r - k) === '|'; k++) { push(c, r - k); push(c - 1, r - k); push(c + 1, r - k); } }
    // Feder
    const spring = at(c, r + 1) === 'Y';
    // Schwung vom Hang / von der Schanze: weite Sprünge
    let ramp = false; for (let k = 0; k <= 3; k++) for (const rr of [r, r + 1]) if (slope(at(c - k, rr))) ramp = true;
    const up = spring ? 8 : UP, dxm = spring ? 3 : (ramp ? DX + 5 : DX);
    // Sprung: Kopffreiheit nach oben, dann seitlich
    let top = 0; while (top < up && free(c, r - top - 1)) top++;
    for (let dy = -top; dy <= 6; dy++) for (let dx = ramp ? -DX : -dxm; dx <= dxm; dx++){
      const tc = c + dx, tr = r + dy; if (!stand(tc, tr)) continue;
      // grob: Zielspalte oberhalb frei bis zur Sprunghöhe
      const hi = Math.min(r, tr) - 1; let ok = true;
      const s = Math.sign(dx); for (let x = c; x !== tc; x += s){ if (!free(x, Math.min(hi + 1, r - Math.min(top, 1)))) { ok = false; break; } }
      if (ok) push(tc, tr);
    }
    // fallen lassen (durch Einweg-Plattformen nicht, nur von Kanten)
    for (const d of [-1, 1]) if (free(c + d, r) && !support(c + d, r)) fall(c + d, r);
  }
  const has = (c, r) => seen.has(key(c, r)) || seen.has(key(c, r - 1)) || seen.has(key(c + 1, r)) || seen.has(key(c - 1, r));
  console.log('stage', si, 'reachable cells', seen.size, '| goal', has(L.goal[0], L.goal[1]) ? 'OK' : 'NOT REACHABLE');
  L.cps.forEach((cp, i) => console.log('  cp', i, cp, has(cp[0], cp[1]) ? 'ok' : 'UNREACHABLE'));
  const tre = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (at(c, r) === 'T') tre.push([c, r, has(c, r) ? 'ok' : 'UNREACHABLE']);
  console.log('  treasures', JSON.stringify(tre));
  if (process.argv[5]){ // Karte der erreichten Zellen
    const [x0, x1, y0, y1] = process.argv[5].split(',').map(Number);
    for (let r = y0; r <= y1; r++){ let s = ''; for (let c = x0; c <= x1; c++) s += seen.has(key(c, r)) ? '*' : at(c, r); console.log(String(r).padStart(3), s); }
  }
})();
