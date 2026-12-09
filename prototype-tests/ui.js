// Systematische Browser-Tests für prototype.html (Menüs, Speicher, Mechaniken, Touch)
const { chromium } = require('playwright');
const URL = require('url').pathToFileURL(require('path').join(__dirname, '..', 'prototype.html')).href + '?test';
const res = [];
const ok = (name, cond, info) => { res.push([cond ? 'PASS' : 'FAIL', name, info === undefined ? '' : JSON.stringify(info)]); };
const vis = (pg, id) => pg.evaluate(id => { const e = document.getElementById(id); if (!e) return false; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.offsetWidth > 0; }, id);

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport:{ width:960, height:540 } });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text())) errs.push(m.text()); });
  await pg.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await pg.goto(URL); await pg.waitForTimeout(400);
  await pg.evaluate(() => localStorage.clear());
  await pg.reload(); await pg.waitForTimeout(400);

  // 1 Hauptmenü
  ok('Hauptmenü sichtbar', await vis(pg, 'ovMenu'));
  ok('4 Menüpunkte', (await Promise.all(['mStart', 'mStages', 'mPass', 'mSet'].map(i => vis(pg, i)))).every(Boolean));

  // 2 Etappenauswahl → Tirol
  await pg.click('#mStages'); await pg.waitForTimeout(150);
  ok('Etappenauswahl öffnet', await vis(pg, 'ovStages'));
  const nSt = await pg.evaluate(() => document.querySelectorAll('#stList button').length);
  ok('3 Etappen wählbar', nSt === 3, nSt);
  await pg.click('#stList button:nth-child(2)'); await pg.waitForTimeout(300);
  let s = await pg.evaluate(() => ({ st:__proto.G.state, si:__proto.G.si }));
  ok('Tirol startet aus Auswahl', s.st === 'play' && s.si === 1, s);
  await pg.waitForTimeout(900);   // Etappen-Intro

  // 3 Tastatur: Laufen in Echtzeit
  const x0 = await pg.evaluate(() => __proto.P.x);
  await pg.keyboard.down('ArrowRight'); await pg.waitForTimeout(600); await pg.keyboard.up('ArrowRight');
  const x1 = await pg.evaluate(() => __proto.P.x);
  ok('Pfeil rechts bewegt Murmel', x1 > x0 + 30, [x0, x1]);
  await pg.keyboard.press('Space'); await pg.waitForTimeout(80);
  ok('Leertaste springt', await pg.evaluate(() => !__proto.P.onGround || __proto.P.vy < 0));

  // 4 Pause
  await pg.waitForTimeout(500);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
  ok('Escape pausiert', await pg.evaluate(() => __proto.G.paused) && await vis(pg, 'ovPause'));
  const fp = await pg.evaluate(() => __proto.G.lvlFrames); await pg.waitForTimeout(300);
  ok('Pause hält Zeit an', fp === await pg.evaluate(() => __proto.G.lvlFrames));
  await pg.click('#pResume'); await pg.waitForTimeout(150);
  ok('Weiter setzt fort', !(await pg.evaluate(() => __proto.G.paused)));

  // Ab hier deterministisch
  await pg.evaluate(() => __proto.hold());

  // 5 Rolle & Tunnel & Ausrollen-Sperre (Vorarlberg, Gang bei x=60..70, Reihe 14)
  s = await pg.evaluate(() => { const A = __proto; A.start(0); A.tp(56, 15); A.step(5);
    A.input({ right:true, down:true }); let inTun = false, blocked = false;
    for (let i = 0; i < 200; i++){ A.step(1); const c = Math.floor((A.P.x + 6) / 16); if (c >= 61 && c <= 64 && A.P.roll){ inTun = true; } if (c >= 62 && c <= 63 && !blocked){ A.input({ right:true, down:false }); A.step(3); blocked = A.P.roll; A.input({ right:true, down:true }); } if (A.P.x > 72 * 16) break; }
    A.input({ right:false, down:false }); return { inTun, blocked, x:A.P.x / 16, did:Object.assign({}, A.G.did) }; });
  ok('Rolle durch Murmeltiergang', s.inTun && s.x > 70, s);
  ok('Im Gang kann man nicht ausrollen', s.blocked, s);
  ok('Tunnel als erledigt markiert (Tutorial)', !!s.did.tunnel, s.did);

  // 6 Bruchfels nur mit Schwung (Vorarlberg Felsnadel x=99)
  s = await pg.evaluate(() => { const A = __proto; A.start(0);
    const before = A.tileAt(99, 13);
    A.tp(97, 15); A.step(3); A.input({ right:true, down:false }); for (let i = 0; i < 60; i++) A.step(1);
    const slow = A.tileAt(99, 13);
    A.tp(84, 15); A.step(2); A.input({ right:true }); for (let i = 0; i < 160; i++){ A.input({ right:true, down:A.P.x > 93 * 16 }); A.step(1); }
    A.input({ right:false, down:false }); return { before, slow, fast:A.tileAt(99, 13), smash:!!A.G.did.smash }; });
  ok('Bruchfels hält beim Laufen', s.before === 'O' && s.slow === 'O', s);
  ok('Bruchfels bricht beim schnellen Rollen', s.fast !== 'O' && s.smash, s);

  // 7 Rampe / Schanze (Vorarlberg x=41)
  s = await pg.evaluate(() => { const A = __proto; A.start(0); A.tp(28, 13); A.step(2); A.input({ right:true, down:true }); let minY = 99, launch = false;
    for (let i = 0; i < 150; i++){ A.step(1); if (A.P.launchT > 0) launch = true; if (A.P.x > 41 * 16 && A.P.x < 47 * 16) minY = Math.min(minY, (A.P.y + A.P.h) / 16); }
    A.input({ right:false, down:false }); return { launch, minY, x:A.P.x / 16 }; });
  ok('Schanze schleudert die Rolle in die Luft', s.launch && s.minY < 15.5, s);

  // 8 Tod → sofortiger Neustart am Checkpoint, ohne Game Over
  s = await pg.evaluate(() => { const A = __proto; A.start(0); A.G.cpi = 1; A.restartAtCheckpoint(); A.G.falls = 0;
    const cpx = A.level.cps[1].x / 16; A.tp(107 + 3, 15); A.input({ left:false, right:false, jump:false, down:false }); let f = 0; for (; f < 400; f++){ A.step(1); if (A.G.state === 'dying') break; }
    let g = 0; for (; g < 200; g++){ A.step(1); if (A.G.state === 'play') break; }
    return { cpx, x:A.P.x / 16, falls:A.G.falls, respawnFrames:g, st:A.G.state }; });
  ok('Absturz → Neustart am Checkpoint', s.st === 'play' && Math.abs(s.x - s.cpx) < 3 && s.falls === 1, s);
  ok('Neustart dauert unter 1 s', s.respawnFrames < 60, s.respawnFrames);
  s = await pg.evaluate(() => { const A = __proto; for (let i = 0; i < 6; i++){ A.tp(110, 21); A.input({ left:false, right:false, jump:false, down:false }); for (let f = 0; f < 300 && A.G.state === 'play'; f++) A.step(1); for (let f = 0; f < 300 && A.G.state !== 'play'; f++) A.step(1); } return { st:A.G.state, falls:A.G.falls }; });
  ok('Kein Game Over nach vielen Stürzen', s.st === 'play' && s.falls >= 5, s);

  // 9 Taste R = Neustart am Checkpoint
  await pg.evaluate(() => { __proto.tp(140, 12); });
  await pg.keyboard.press('KeyR'); await pg.evaluate(() => __proto.step(2));
  s = await pg.evaluate(() => ({ x:__proto.P.x / 16, cp:__proto.level.cps[__proto.G.cpi].x / 16 }));
  ok('R setzt an Checkpoint zurück', Math.abs(s.x - s.cp) < 3, s);

  // 10 Boot trägt über den Bodensee
  s = await pg.evaluate(() => { const A = __proto; A.start(0); const m = A.level.movers.find(m => m.kind === 'boat'); A.tp(121, 15); A.input({ left:false, right:false, jump:false, down:false }); A.step(70); A.tp(121, 15); A.step(5);
    for (let i = 0; i < 600 && !(m.x < 124.3 * 16 && m.dx >= 0); i++) A.step(1);
    A.input({ right:true }); for (let i = 0; i < 40 && A.P.mover !== m; i++) A.step(1); A.input({ left:false, right:false, jump:false, down:false }); let rode = 0; for (let i = 0; i < 160; i++){ A.step(1); if (A.P.mover === m) rode++; }
    return { rode, x:A.P.x / 16, st:A.G.state }; });
  ok('Boot nimmt Murmel mit', s.rode > 100 && s.x > 130 && s.st === 'play', s);

  // 11 Lawine: startet, holt Stehenbleibende ein, Neustart setzt sie zurück
  s = await pg.evaluate(() => { const A = __proto; A.start(1); const a = A.level.aval; const cp = A.level.cps.findIndex(c => c.x > a.trigX) - 1; A.G.cpi = cp; A.restartAtCheckpoint();
    A.tp(a.trigX / 16 + 1, 30); A.input({ left:false, right:false, jump:false, down:false }); for (let i = 0; i < 5; i++) A.step(1); const on = a.on; let died = false; for (let i = 0; i < 600; i++){ A.step(1); if (A.G.state === 'dying'){ died = true; break; } }
    for (let i = 0; i < 100 && A.G.state !== 'play'; i++) A.step(1);
    return { on, died, cpFrom:a.cpFrom, cpi:A.G.cpi, reset:!a.on || a.x < A.P.x - 200 }; });
  ok('Lawine startet am Auslöser', s.on, s);
  ok('Lawine erwischt Stehenbleibende', s.died, s);
  ok('Nach Neustart wieder Vorsprung', s.reset, s);

  // 12 Ziel → Ergebnis → Alpenpass gespeichert
  await pg.evaluate(() => { const A = __proto; A.start(0); A.tp(A.level.goal.x / 16 - 3, 15); A.input({ right:true }); for (let i = 0; i < 300 && A.G.state !== 'result'; i++) A.step(1); A.input({ left:false, right:false, jump:false, down:false }); });
  await pg.waitForTimeout(200);
  ok('Ergebnisbildschirm erscheint', await vis(pg, 'ovRes'));
  const pass = await pg.evaluate(() => JSON.parse(localStorage.getItem('murmel-proto-pass') || 'null'));
  ok('Alpenpass speichert Bestzeit', pass && pass.st && Object.values(pass.st).some(r => r.done && r.best > 0), pass);
  await pg.evaluate(() => __proto.goTitle()); await pg.waitForTimeout(150);
  await pg.click('#mPass'); await pg.waitForTimeout(150);
  ok('Alpenpass öffnet', await vis(pg, 'ovPass'));
  const passTxt = await pg.evaluate(() => document.getElementById('ovPass').innerText);
  ok('Alpenpass zeigt Stempel/Bestzeit', /\d:\d\d/.test(passTxt), passTxt.slice(0, 160));
  await pg.click('#passBack'); await pg.waitForTimeout(100);

  // 13 Abenteuer: Reihenfolge
  await pg.evaluate(() => localStorage.removeItem('murmel-proto-adv'));
  await pg.click('#mStart'); await pg.waitForTimeout(200);
  s = await pg.evaluate(() => ({ si:__proto.G.si, mode:__proto.G.mode }));
  ok('Abenteuer beginnt in Vorarlberg', s.si === 0 && s.mode === 'adv', s);
  await pg.evaluate(() => { const A = __proto; A.hold(); A.tp(A.level.goal.x / 16 - 3, 15); A.input({ right:true }); for (let i = 0; i < 300 && A.G.state !== 'result'; i++) A.step(1); A.input({ left:false, right:false, jump:false, down:false }); });
  await pg.waitForTimeout(150); await pg.click('#resNext'); await pg.waitForTimeout(150);
  s = await pg.evaluate(() => ({ si:__proto.G.si, mode:__proto.G.mode, st:__proto.G.state }));
  ok('Weiter führt zu Tirol', s.si === 1 && s.mode === 'adv' && s.st === 'play', s);
  await pg.evaluate(() => __proto.goTitle()); await pg.waitForTimeout(150);
  await pg.click('#mStart'); await pg.waitForTimeout(150);
  s = await pg.evaluate(() => __proto.G.si);
  ok('Abenteuer setzt bei Tirol fort', s === 1, s);
  await pg.evaluate(() => __proto.goTitle());

  // 14 Zermatt: Gipfel → Endanimation → Ergebnis
  s = await pg.evaluate(() => { const A = __proto; A.start(2); const g = A.level.goal; A.tp(g.x / 16 - 3, g.y / 16); A.input({ right:true }); let clear = -1;
    for (let i = 0; i < 600 && A.G.state !== 'result'; i++){ A.step(1); if (A.G.state === 'clear' && clear < 0) clear = i; } A.input({ left:false, right:false, jump:false, down:false }); return { clear, st:A.G.state }; });
  ok('Zermatt: Gipfelkreuz löst Endsequenz aus', s.clear >= 0 && s.st === 'result', s);
  await pg.evaluate(() => __proto.goTitle());

  // 15 Einstellungen: Sprache wird gespeichert
  await pg.click('#mSet'); await pg.waitForTimeout(150);
  ok('Einstellungen öffnen', await vis(pg, 'ovSet'));
  await pg.click('#setBack'); await pg.waitForTimeout(100);
  await pg.click('#segLang button[data-v="de"]'); await pg.waitForTimeout(100);
  const lang = await pg.evaluate(() => [localStorage.getItem('murmel-proto-lang'), document.getElementById('mStartT').textContent]);
  ok('Sprache Deutsch gespeichert', lang[0] && lang[0].includes('de') && /Abenteuer/.test(lang[1]), lang);
  await pg.reload(); await pg.waitForTimeout(400);
  const lang2 = await pg.evaluate(() => document.getElementById('mStartT').textContent);
  ok('Sprache bleibt nach Neuladen', /Abenteuer/.test(lang2), lang2);

  ok('Keine JS-Fehler (Desktop)', errs.length === 0, errs);
  await ctx.close();

  // 16 Mobil: Touch-Steuerung im Querformat
  const iph = { viewport:{ width:844, height:390 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' };
  const mc = await b.newContext(iph); const mp = await mc.newPage(); const merr = [];
  mp.on('pageerror', e => merr.push(e.message));
  await mp.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await mp.goto(URL); await mp.waitForTimeout(400);
  await mp.tap('#mStages'); await mp.waitForTimeout(150); await mp.tap('#stList button:nth-child(1)'); await mp.waitForTimeout(1500);
  ok('Touch-Steuerung sichtbar', await vis(mp, 'touch'));
  const box = await mp.evaluate(() => { const r = document.querySelector('.tb[data-k="right"]').getBoundingClientRect(); return { x:r.x + r.width / 2, y:r.y + r.height / 2, h:r.height }; });
  ok('Touch-Knöpfe groß genug (≥ 44 px)', box.h >= 44, box);
  const tx0 = await mp.evaluate(() => __proto.P.x);
  const grp = await mp.evaluate(() => { const e = document.querySelector('.tb[data-k="right"]').parentElement; return !!e; });
  await mp.evaluate(({ x, y }) => { const el = document.elementFromPoint(x, y); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true, pointerId:7, clientX:x, clientY:y, pointerType:'touch' })); }, box);
  await mp.waitForTimeout(600);
  await mp.evaluate(({ x, y }) => { const el = document.elementFromPoint(x, y); el.dispatchEvent(new PointerEvent('pointerup', { bubbles:true, pointerId:7, clientX:x, clientY:y, pointerType:'touch' })); }, box);
  const tx1 = await mp.evaluate(() => __proto.P.x);
  ok('Touch ▶ bewegt Murmel', grp && tx1 > tx0 + 30, [tx0, tx1]);
  await mp.screenshot({ path:require('path').join(require('os').tmpdir(), 'm_touch.png') });
  const hud = await mp.evaluate(() => { const c = document.getElementById('game').getBoundingClientRect(); return { w:c.width, h:c.height }; });
  ok('Spielfeld füllt Querformat', hud.w >= 640 || hud.h >= 360, hud);
  // Hochformat-Hinweis
  await mp.setViewportSize({ width:390, height:844 }); await mp.waitForTimeout(300);
  ok('Hochformat: Drehen-Hinweis', await vis(mp, 'rot'));
  ok('Keine JS-Fehler (Mobil)', merr.length === 0, merr);
  await b.close();

  for (const r of res) console.log(r.join('  '));
  console.log(res.filter(r => r[0] === 'PASS').length + '/' + res.length + ' bestanden');
})();
