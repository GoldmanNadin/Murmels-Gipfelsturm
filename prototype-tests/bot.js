const { chromium } = require('playwright');
const BOT = function(si, maxF, opts){
  opts = opts || {};
  const A = __proto, G = A.G, P = A.P, T = A.T;
  A.hold(); A.start(si);
  if (opts.cp !== undefined){ G.cpi = opts.cp; A.restartAtCheckpoint(); G.falls = 0; }
  if (opts.tp) A.tp(opts.tp[0], opts.tp[1]);
  const out = { deaths:[], stuck:[], cps:[], end:null };
  let jumpT = 0, best = 0, bestF = 0, lastCp = G.cpi, waitT = 0;
  const L = () => A.level;
  const ground = (c, r0, r1) => { for (let r = r0; r <= r1; r++){ const ch = A.tileAt(c, r); if (A.SOLID.has(ch) || A.oneWayAt(c, r) || A.isSlope(ch) || ch === '_') return r; } return -1; };
  for (let f = 0; f < maxF; f++){
    if (G.state === 'clear' || G.state === 'result'){ out.end = { f, state:G.state, x:Math.round(P.x / T) }; break; }
    const inp = { left:false, right:true, jump:false, down:false };
    if (G.state === 'play'){
      const foot = P.y + P.h, cxp = P.x + 6, cc = Math.floor(cxp / T), fr = Math.floor((foot + 1) / T), bodyR = Math.floor((foot - 2) / T), headR = Math.floor((P.y + 1) / T);
      let rockAhead = false, tunAhead = false, wall = false;
      for (let d = 1; d <= 9; d++){ for (const r of [bodyR, bodyR - 1]) { const ch = A.tileAt(Math.floor((P.x + P.w) / T) + d, r); if (ch === 'O') rockAhead = true; } }
      for (let d = 0; d <= 2; d++){ if (A.tileAt(Math.floor((P.x + P.w) / T) + d, bodyR) === '_' || A.tileAt(cc, bodyR) === '_') tunAhead = true; }
      const nc = Math.floor((P.x + P.w + 3) / T);
      const nch = A.tileAt(nc, bodyR), nch2 = A.tileAt(nc, bodyR - 1);
      const slopeNear = A.isSlope(A.tileAt(nc, bodyR - 1)) || A.isSlope(A.tileAt(nc, bodyR - 2)) || A.isSlope(A.tileAt(cc, bodyR)) || A.isSlope(A.tileAt(cc, bodyR + 1));
      if (!slopeNear && ((A.SOLID.has(nch) && nch !== 'O') || (A.SOLID.has(nch2) && nch2 !== 'O' && !P.roll))) wall = true;
      for (const sc of L().secrets){ if (!sc.found && !opts.secrets && nc + 1 >= sc.x0 && nc <= sc.x1 && bodyR >= sc.y0 && bodyR <= sc.y1) wall = true; }
      const inTunnel = A.tileAt(cc, Math.floor((P.y + 6) / T)) === '_' || A.tileAt(Math.floor((P.x + 11) / T), Math.floor((P.y + 6) / T)) === '_';
      if (P.onGround && P.gslope > 0.05) inp.down = true;
      if (rockAhead && (P.onGround || P.roll)) inp.down = true;
      if (tunAhead || inTunnel || (P.roll && P.stuck > 0)) inp.down = true;
      if (P.roll && (rockAhead || P.gslope > 0.05 || Math.abs(P.vx) > 2)) inp.down = true;
      if (opts.rollAll && P.onGround) inp.down = true;
      // Lücke vor uns?
      let gap = false;
      if (P.onGround && !P.mover){
        for (const d of [1]){ const c = Math.floor((P.x + P.w + 4) / T); if (ground(c, fr - 1, fr + 3) < 0) gap = true; }
        for (const w of L().waters){ const c = Math.floor((P.x + P.w) / T) + 1; if (c >= w[0] && c <= w[1] && !P.mover) gap = true; }
      }
      if (P.mover){
        const c = Math.floor((P.x + P.w) / T) + 1; const g = ground(c, fr - 2, fr + 1);
        if (g >= 0) { /* Land in Reichweite */ } else { inp.right = false; const m = P.mover; if (P.x + P.w > m.x + m.w - 2) inp.left = true; if (P.x < m.x + 2) inp.right = true;
          // Absprung, wenn Land in Reichweite
          for (let d = 1; d <= 3; d++){ if (ground(Math.floor((P.x + P.w) / T) + d, fr - 2, fr + 1) >= 0 && ((d <= 2 && m.dx >= 0) || m.x >= Math.max(m.ax, m.bx) - 4)){ gap = true; inp.why = 'off' + d; inp.right = true; inp.left = false; break; } }
        }
      }
      for (const e of L().enemies){ if (e.dead || e.gone || e.type === 'chough' || e.type === 'eagle') continue; const dx = e.x - (P.x + P.w); if (dx > -4 && dx < 34 && Math.abs((e.y + e.h) - foot) < 20 && P.onGround && !(P.roll && Math.abs(P.vx) >= 2.4)){ inp.jump = true; inp.down = false; inp.why='enemy'; } }
      if (gap && P.onGround && !P.mover){
        // Wartet auf eine Plattform?
        const mv = L().movers.filter(m => m.x > P.x - 20 && m.x < P.x + 22 * T && Math.abs(m.y - foot) < 60);
        if (mv.length){
          const flat = mv.find(m => Math.abs(m.y - foot) < 3 && m.x <= P.x + P.w + 12 && m.x + m.w > P.x + P.w + 10);
          const near = mv.find(m => Math.abs(m.y - foot) >= 3 && m.x < P.x + P.w + 14 && m.x + m.w > P.x + 26 && m.y >= foot - 30 && m.y < foot + 30);
          const hop = mv.find(m => Math.abs(m.y - foot) < 3 && m.x <= P.x + P.w + 3 * T && m.x + m.w > P.x + P.w + 16 && m.x <= Math.min(m.ax, m.bx) + 6);
          if (flat){ /* einfach drauflaufen */ }
          else if (hop){ inp.jump = true; inp.why = 'hop'; }
          else if (!near){ inp.right = false; if (P.x + P.w > Math.floor((P.x + P.w) / T) * T + 10) inp.left = true; waitT++; }
          else { inp.jump = true; inp.why='near'; }
        } else { inp.jump = true; inp.why='gap'; }
      }
      if (wall && P.onGround && !inTunnel){ if (P.roll && !rockAhead) inp.down = false; inp.jump = true; inp.why='wall'; }
      if (gap && P.mover) inp.jump = true;
      if (P.mover || (gap && P.onGround && L().movers.some(m => m.x > P.x - 20 && m.x < P.x + 22 * T && Math.abs(m.y - foot) < 60))) inp.down = false;
      if (inp.jump && (P.roll && (rockAhead))) inp.jump = false;
      // Sprung halten
      if (inp.jump){ if (jumpT === 0) jumpT = 16; }
      if (jumpT > 0){ inp.jump = jumpT > 1; jumpT--; if (jumpT === 0) inp.jump = false; }
      if (!P.onGround && P.vy > 0 && !P.roll && !L().movers.some(m => m.x < P.x + 40 && m.x + m.w > P.x - 20 && m.y > P.y)){ const c = Math.floor((P.x + P.w) / T) + 1; if (ground(c, fr - 1, fr + 6) < 0 && !(ground(cc, fr - 1, fr + 3) >= 0 && ground(c + 1, fr - 3, fr + 6) < 0) && P.air < 1) { inp.jump = true; jumpT = 0; inp.why = 'salto'; } }
      if (P.rope){ inp.jump = true; inp.right = false;
        for (const z of L().haz) if (z.k === 'rock') for (const rk of z.rocks){ if (Math.abs(rk.x + 5 - (P.x + 6)) < 16 && rk.y < P.y + 4 && (rk.warn > 0 || rk.y > P.y - 140)) { inp.jump = false; inp.why = 'duck'; } } const tile = A.tileAt(Math.floor((P.x + 6) / T), Math.floor((P.y - 2) / T)); if (tile !== '|'){ inp.right = true; } }
    }
    A.input(inp);
    A.step(1);
    if (opts.trace && f >= opts.trace[0] && f <= opts.trace[1] && (f % 4 === 0 || opts.trace[1] - opts.trace[0] < 30)) (out.tr = out.tr || []).push([f, +(P.x / T).toFixed(2), +((P.y + P.h) / T).toFixed(2), +P.vx.toFixed(2), +P.vy.toFixed(2), P.onGround ? 1 : 0, P.mover ? Math.round(P.mover.x / T * 10) / 10 : '-', inp.jump ? 'J' : '', inp.right ? 'R' : '', inp.left ? 'L' : '', inp.down ? 'D' : '', inp.why || ''].join(' '));
    if (G.state === 'dying' && G.dieT === 1) out.deaths.push({ x:Math.round(P.x / T), y:Math.round(P.y / T), f });
    if (G.cpi !== lastCp){ out.cps.push({ cp:G.cpi, f }); lastCp = G.cpi; }
    const prog = P.x;
    if (prog > best + 8){ best = prog; bestF = f; }
    if (f - bestF > 900){ out.stuck.push({ x:Math.round(P.x / T), y:Math.round(P.y / T), f, roll:P.roll, vx:+P.vx.toFixed(2), og:P.onGround }); break; }
    if (out.deaths.length > 25) { out.stuck.push({ reason:'deaths' }); break; }
  }
  out.final = { x:Math.round(P.x / T), y:+((P.y + P.h) / T).toFixed(1), state:G.state, frames:G.lvlFrames, falls:G.falls, coins:G.coins, tre:G.tre, sec:G.secFound.size };
  return out;
};
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport:{ width:1000, height:560 } });
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await pg.goto(require('url').pathToFileURL(require('path').join(__dirname, '..', 'prototype.html')).href + '?test');
  await pg.waitForTimeout(300);
  const si = +(process.argv[2] || 0), cp = process.argv[3] ? +process.argv[3] : undefined;
  const tr = process.argv[4] ? process.argv[4].split('-').map(Number) : null;
  const tp = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
  const res = await pg.evaluate(([f, si, cp, TR, TP]) => { const fn = eval('(' + f + ')'); return fn(si, 60 * 60 * 6, { cp, trace:TR, tp:TP }); }, [BOT.toString(), si, cp, tr, tp]);
  console.log(JSON.stringify(res, null, 0));
  await pg.evaluate(() => __proto.render());
  await pg.screenshot({ path:require('path').join(require('os').tmpdir(), 'bot' + si + '.png') });
  if (errs.length) console.log(errs.join('\n'));
  await b.close();
})();
