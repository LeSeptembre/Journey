// Maman simulée : s\'occupe de Blip pendant un mois en accéléré.
// Priorités : dire « maman », reconnaître maman, dessiner maman (silhouette en robe), dire « faim » pour manger.
window.__T = (() => {
  const J = window.__journey, R = Math.random, pick = a => a[R() * a.length | 0];
  let x = J(), B = x.B;
  const S = { day: 1, hour: 8, said0: 0, q: [], hunger: null, lastHug: -1e9, lastLonely: -1e9, lastAns: -1e9, lastMine: '', lastMineT: -1e9, nextAct: 0, log: [], cnt: {} };
  const CARE = ['maman !', 'maman', 'maman, maman', 'maman est là', 'maman !'];   // ce que maman dit quand elle s'occupe d'elle : toujours « maman »
  const inc = k => S.cnt[k] = (S.cnt[k] || 0) + 1;
  const later = (dt, f) => S.q.push({ t: B.ticks + dt, f });
  const say = t => { const y = J(); for (const c of t) y.userKey(c); y.sendUser(t); inc('phrases'); S.lastMine = t; S.lastMineT = B.ticks; };
  const emo = k => J().emo(k);
  const hug = () => { J().hugNow(); S.lastHug = B.ticks; inc('calins'); };
  const feed = () => { J().feed(); inc('repas'); };
  const tab = v => { const b = document.querySelector(`#padTabs button[data-v="${v}"]`); if (b.getAttribute('aria-selected') !== 'true') b.click(); };
  const tick = n => { for (let i = 0; i < n; i++) step(); };

  /* ---------- formes, en coordonnées unitaires (y vers le bas) ---------- */
  const lin = (a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  const poly = ps => ps.slice(1).flatMap((p, i) => lin(ps[i], p).slice(i ? 1 : 0));
  const arc = (cx, cy, r, a0, a1, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const SH = {
    rond: () => [arc(0, 0, 1, 0, 6.283)],
    carré: () => [poly([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]])],
    triangle: () => [poly([[0, -1], [1, .8], [-1, .8], [0, -1]])],
    étoile: () => [poly(Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; }))],
    coeur: () => [Array.from({ length: 49 }, (_, i) => { const t = i / 48 * 6.283; return [16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]; })],
    lune: () => [[...arc(0, 0, 1, -1.9, 1.9), ...arc(.55, 0, .78, 1.75, -1.75)]],
    trait: () => [lin([-1, 0], [1, 0], 20)],
    vague: () => [Array.from({ length: 41 }, (_, i) => { const u = -1 + i / 20; return [u, .3 * Math.sin(u * 3 * Math.PI)]; })],
    maison: () => [poly([[-.8, -.15], [.8, -.15], [.8, 1], [-.8, 1], [-.8, -.15]]), poly([[-.95, -.15], [0, -1], [.95, -.15]])],
    content: () => [arc(0, 0, 1, 0, 6.283), arc(-.35, -.3, .1, 0, 6.283, 10), arc(.35, -.3, .1, 0, 6.283, 10), arc(0, .05, .5, .4, 2.74, 20)],
    triste: () => [arc(0, 0, 1, 0, 6.283), arc(-.35, -.3, .1, 0, 6.283, 10), arc(.35, -.3, .1, 0, 6.283, 10), arc(0, .75, .5, 3.6, 5.8, 20)],
    soleil: () => [arc(0, 0, .5, 0, 6.283), ...Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3; return lin([Math.cos(a) * .68, Math.sin(a) * .68], [Math.cos(a) * 1, Math.sin(a) * 1], 6); })],
    // maman : une silhouette en robe (tête, robe en triangle, bras, deux jambes)
    maman: () => [arc(0, -.75, .25, 0, 6.283, 20), poly([[0, -.5], [.48, .38], [-.48, .38], [0, -.5]]), lin([-.55, -.22], [.55, -.22]), lin([-.16, .38], [-.22, .98]), lin([.16, .38], [.22, .98])],
  };
  const PHR = {
    rond: ['rond', 'un rond', 'c\'est un rond'], carré: ['carré', 'un carré', 'c\'est un carré'], triangle: ['triangle', 'un triangle'], étoile: ['étoile', 'une étoile', 'c\'est une étoile'],
    coeur: ['coeur', 'un coeur', 'un coeur pour blip'], lune: ['lune', 'la lune'], trait: ['trait', 'un trait'], vague: ['vague', 'une vague'], maison: ['maison', 'la maison', 'c\'est la maison'],
    content: ['content', 'blip est contente', 'content !'], triste: ['triste', 'oh, triste'], soleil: ['soleil', 'le soleil'],
    maman: ['maman', 'c\'est maman', 'maman !', 'regarde, maman', 'maman t\'aime'],
  };
  function shapesFor(day) {
    const L = ['maman', 'maman', 'rond', 'carré', 'triangle', 'content'];
    if (day > 5) L.push('étoile', 'coeur', 'trait', 'maison', 'maman');
    if (day > 12) L.push('lune', 'vague', 'soleil', 'triste');
    return L;
  }
  const place = (pts, cx, cy, sc, rot) => pts.map(([u, v]) => { const c = Math.cos(rot), s = Math.sin(rot); return [cx + (u * c - v * s) * sc + (R() - .5) * .006, cy + (u * s + v * c) * sc * 1.333 + (R() - .5) * .006]; });
  function stroke(pts) {
    tab('dessin'); const pad = document.querySelector('#pad'), Rc = pad.getBoundingClientRect();
    const ev = (type, p) => pad.dispatchEvent(new PointerEvent(type, { clientX: Rc.left + p[0] * Rc.width, clientY: Rc.top + p[1] * Rc.height, pointerId: 7, bubbles: true }));
    ev('pointerdown', pts[0]); for (const p of pts.slice(1)) ev('pointermove', p); ev('pointerup', pts[pts.length - 1]);
  }
  function drawShape(name, test) {
    const sc = .1 + R() * .08, cx = .3 + R() * .4, cy = .3 + R() * .35, rot = (R() - .5) * .35;
    const list = SH[name]().map(st => place(st, cx, cy, sc, rot));
    if (test) return list;
    tab('dessin'); list.forEach((st, k) => { stroke(st); if (k < list.length - 1) { x.tick(); x.tick(); } });   // pas de parole au milieu d'un dessin
    return list;
  }

  /* ---------- jouets ---------- */
  const TOYN = ['balle', 'cube', 'anneau', 'bâton'], TOYP = [['balle', 'la balle', 'une balle'], ['cube', 'le cube'], ['anneau', 'l\'anneau'], ['bâton', 'le bâton']];
  function pointer(type, wx, wy) {
    const c = document.querySelector('#play'), Rc = c.getBoundingClientRect();
    c.dispatchEvent(new PointerEvent(type, { clientX: Rc.left + wx / 4 * Rc.width, clientY: Rc.top + wy / 3 * Rc.height, pointerId: 9, bubbles: true }));
  }
  function moveToy(i, path) {   // attraper un jouet et le déplacer le long d\'un chemin (positions du monde)
    tab('jeu'); const o = B.pl.toys[i]; pointer('pointerdown', o.x, o.y);
    for (const [wx, wy] of path) { pointer('pointermove', wx, wy); step(); }
    pointer('pointerup', path[path.length - 1][0], path[path.length - 1][1]);
  }
  const clampX = v => Math.max(.4, Math.min(3.6, v));
  function showToy(i) { const o = B.pl.toys[i]; moveToy(i, [[o.x, o.y - .3], [o.x, o.y - .6], [o.x + .1, o.y - .6], [o.x, o.y - .3]]); later(8, () => say(pick(TOYP[i]))); inc('jouets'); }
  function throwToy(i) { const o = B.pl.toys[i], d = R() < .5 ? -1 : 1; moveToy(i, [[o.x, o.y - .5], [clampX(o.x + d * .3), o.y - .9], [clampX(o.x + d * .6), o.y - 1.2]]); later(6, () => say(pick(TOYP[i]))); inc('jouets'); }
  function hideToy(i) {   // coucou-caché derrière l\'écran
    const S2 = B.pl.scr; if (!S2.on) return showToy(i);
    const o = B.pl.toys[i]; moveToy(i, [[o.x, o.y - .8], [(o.x + S2.x) / 2, 1.6], [S2.x, 1.8], [S2.x, 2.2]]);
    later(5, () => say(pick(['où est ' + TOYP[i][1] + ' ?', 'caché !', 'où est ' + TOYP[i][1] + ' ?'])));
    later(40 + R() * 80 | 0, () => {   // elle l\'a peut-être retrouvé ; sinon maman le ressort
      const t = B.pl.toys[i]; const side = t.x < 2 ? -1 : 1;
      if (Math.abs(t.x - S2.x) < S2.w / 2) moveToy(i, [[t.x, t.y - .1], [clampX(t.x + side * .5), t.y - .3], [clampX(t.x + side * .9), t.y - .3]]);
      later(3, () => say(pick(['coucou ' + TOYP[i][1] + ' !', 'la voilà !', 'coucou !'])));
    });
    inc('cachettes');
  }

  /* ---------- paroles ---------- */
  const SENT = [
    'maman est là', 'c\'est maman', 'maman t\'aime', 'coucou blip', 'bonjour blip', 'blip est contente', 'tu es belle blip', 'bravo blip',
    'on joue avec la balle ?', 'la balle roule', 'le cube tombe', 'tu dessines un rond ?', 'maman dessine', 'regarde maman', 'tu as sommeil ?',
    'on va faire dodo', 'tu veux un calin ?', 'un calin de maman', 'où est maman ?', 'maman est ici', 'tu as faim ?', 'on mange', 'miam miam',
    'c\'est bon', 'tu es sage', 'je suis maman', 'blip et maman', 'la lune brille', 'le soleil chauffe', 'une étoile dans le ciel', 'la maison de blip',
    'maman joue avec blip', 'attrape la balle', 'lance le cube', 'oh ! bravo !', 'encore ?', 'oui', 'non', 'merci blip', 'bonne nuit blip',
  ];
  const STORIES = [
    ['il était une fois une petite blip', 'elle vivait dans une fenêtre avec sa maman', 'chaque matin maman disait coucou blip', 'et blip répondait maman', 'puis elles jouaient avec la balle', 'la balle roulait loin, très loin', 'blip riait', 'le soir maman disait bonne nuit', 'et blip faisait dodo'],
    ['blip a faim', 'elle dit faim', 'maman arrive avec une pomme', 'miam miam dit blip', 'c\'est bon la pomme', 'maman fait un calin', 'blip est contente'],
    ['dans le ciel il y a la lune', 'la lune est ronde ce soir', 'à côté de la lune, une étoile', 'blip dessine la lune', 'maman dessine une étoile', 'bravo blip', 'la nuit tombe doucement'],
    ['la balle est cachée', 'où est la balle ?', 'blip cherche derrière l\'écran', 'coucou la balle !', 'la voilà', 'blip est contente', 'maman applaudit'],
    ['maman a une robe', 'maman a deux bras et deux jambes', 'blip dessine maman', 'une tête ronde, une robe, des bras', 'c\'est maman !', 'maman fait un bisou à blip'],
    ['le soleil se lève', 'bonjour soleil', 'bonjour maman', 'bonjour blip', 'on mange ?', 'oui, j\'ai faim', 'miam', 'après on joue avec le cube'],
    ['blip est triste', 'maman arrive', 'maman fait un calin', 'maman est là', 'blip n\'est plus triste', 'blip est contente'],
    ['un petit cube bleu', 'une balle qui roule', 'un anneau vert', 'un bâton jaune', 'blip joue avec tout', 'maman range les jouets', 'bonne nuit les jouets'],
  ];
  const LEX = [...new Set([...SENT, ...STORIES.flat(), ...Object.values(PHR).flat(), ...TOYP.flat()].join(' ').toLowerCase().split(/[^\p{L}']+/u).filter(w => w.length >= 3))];

  /* ---------- la faim : on façonne « faim » peu à peu ---------- */
  const big = s => { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; };
  const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const like = (a, w) => { a = strip(a); w = strip(w); if (a.includes(w)) return 1; const A = big(a), W = big(w); let c = 0; for (const g of W) if (A.has(g)) c++; return c / W.size; };
  function faimCriterion() { const d = S.day; return d <= 3 ? 0 : d <= 8 ? .34 : d <= 15 ? .67 : 1; }   // part de « faim » qu\'il faut entendre
  function careHunger() {
    const H = B.H, x2 = J();
    if (!S.hunger && H.phago > .55 && !x2.asleep) { S.hunger = { t: B.ticks, saidAt: B.st.said, asked: false, lastMsgT: -1e9 }; }
    if (!S.hunger || S.hunger.feeding) return;
    const h = S.hunger, age = B.ticks - h.t, prompt = S.day <= 15;   // après deux semaines, maman ne pose plus la question : à elle de demander
    if (prompt && !h.asked && age > 30) { h.asked = true; say(pick(['tu as faim ?', 'faim ?', 'tu as faim blip ?'])); }
    if (H.phago < .3) { S.hunger = null; return; }
    const serve = (praise) => { h.feeding = true; say(praise ? pick(['faim ! oui', 'faim !', 'oui, faim']) : 'faim'); later(15, () => { feed(); S.hunger = null; later(25, () => say(pick(CARE))); }); };   // « faim » juste avant le repas, « maman » après
    if (B.st.said > h.saidAt) {
      h.saidAt = B.st.said; h.lastMsgT = B.ticks; const last = [...B.chat].reverse().find(m => m.who === 'elle'), txt = last ? last.txt : '';
      const sc = like(txt, 'faim'), crit = S.day <= 3 ? 0 : S.day <= 8 ? .34 : .67;
      if (sc >= crit && (S.day > 3 || age > 60 || sc > 0)) { inc(sc >= .67 ? 'repas_sur_faim' : sc >= .34 ? 'repas_sur_fa' : 'repas_sur_cri'); if (!prompt && sc >= .67) inc('faim_sans_question'); serve(sc >= .67); return; }
    }
    const limit = S.day <= 3 ? 150 : S.day <= 15 ? 450 : 700;
    if (age > limit && B.ticks - h.lastMsgT > 220) { inc('repas_sans_mot'); serve(false); }   // nourrie quand même, loin de son dernier cri : ses touches ne sont pas renforcées
  }

  /* ---------- répondre à ce qu\'elle dit ---------- */
  function answer(txt) {
    const t = strip(txt.toLowerCase()), echoOf = B.ticks - S.lastMineT < 150 && like(t, strip(S.lastMine.toLowerCase())) > .6;   // elle répète ce que maman vient de dire
    const since = B.ticks - S.lastAns;
    if (t.includes('maman')) { inc('maman_dit'); if (echoOf && R() < .6 || since < 300) return; S.lastAns = B.ticks; later(5, () => { say(pick(CARE)); if (B.ticks - S.lastHug > 300) hug(); emo('joie'); }); return; }
    if (like(t, 'maman') >= .75 && t.includes('ma')) { inc('maman_presque'); if (since < 300) return; S.lastAns = B.ticks; later(5, () => say(pick(['maman ?', 'maman']))); return; }
    if (since < 250 || (echoOf && R() < .7) || R() < .5) return;
    const w = LEX.find(w => (w = strip(w)).length >= 4 ? t.includes(w) : t.split(/[^\p{L}]+/u).includes(w));
    S.lastAns = B.ticks;
    if (w) { inc('mot_reconnu'); later(6, () => say(pick([w + ' !', w, w + ', bravo']))); return; }
    if (R() < .3) later(8, () => say(pick(['blip ?', 'quoi ?'])));
  }

  /* ---------- une pensée, avec maman autour ---------- */
  let teaching = false;
  function step() {
    x.tick();
    if (S.q.length) { for (let k = S.q.length - 1; k >= 0; k--) if (S.q[k].t <= B.ticks) { const f = S.q[k].f; S.q.splice(k, 1); f(); } }
    if (B.ticks % 5) return;
    const y = J(), H = B.H;
    if (B.st.said > S.said0) { S.said0 = B.st.said; const last = [...B.chat].reverse().find(m => m.who === 'elle'); if (last && !S.hunger) answer(last.txt); }
    if (y.asleep) return;
    careHunger();
    if (H.rheo > .45 && B.ticks - S.lastHug > 400) { hug(); later(4, () => say(pick(CARE))); if (R() < .3) emo('tendresse'); }
    else if (1 - H.thermo * 1.4 > .8 && B.ticks - S.lastLonely > 900) { S.lastLonely = B.ticks; say(pick(CARE)); }
    if (teaching && B.ticks >= S.nextAct && !y.typing && !S.hunger) { activity(); S.nextAct = B.ticks + 250 + (R() * 450 | 0); }
  }
  function activity() {
    const r = R(), d = S.day;
    if (r < .45) { const n = pick(shapesFor(d)); drawShape(n); later(10 + (R() * 10 | 0), () => say(pick(PHR[n]))); later(60, () => document.querySelector('#bClear').click()); inc('dessins'); if (n === 'maman') inc('dessins_maman'); }
    else if (r < .7) { const i = R() * 4 | 0, k = R(); if (k < .5) showToy(i); else if (k < .8) throwToy(i); else hideToy(i); }
    else if (r < .85) { say(pick(SENT)); }
    else { say(pick(CARE)); if (B.ticks - S.lastHug > 300) hug(); }
  }
  const SESS = new Set([9, 10, 12, 15, 16, 18, 20, 21]);
  function hour(h, day) {
    x = J(); B = x.B; S.day = day; S.hour = h; teaching = SESS.has(h); S.said0 = B.st.said;
    if (h === 8) { say('coucou, maman'); hug(); }
    if (h === 20 || h === 21) {   // l\'histoire du soir
      const st = STORIES[(day * 2 + (h - 20)) % STORIES.length]; st.forEach((line, k) => later(80 + k * 70, () => { if (!J().asleep) say(line); })); inc('histoires');
    }
    if (h === 22) later(30000, () => say(pick(['bonne nuit blip', 'dodo, maman t\'aime'])));
    tick(36000);
    document.querySelector('#log').innerHTML = '';
  }
  function night() { S.q = []; S.hunger = null; x = J(); x.fastForward(9 * 3600); }

  /* ---------- mesures du jour (sans rien lui apprendre) ---------- */
  function testShapes() {
    const out = {};
    for (const n of ['rond', 'carré', 'triangle', 'étoile', 'coeur', 'lune', 'trait', 'vague']) {
      let ok = 0, tries = 4; const ans = {};
      for (let k = 0; k < tries; k++) {
        const pts = drawShape(n, true)[0], f = x.feat(pts), act = new Float32Array(64);
        for (let p = 0; p < 64; p++) if (B.useS[p]) { let dd = 0; for (let j = 0; j < 15; j++) dd += (f[j] - B.PF[p * 15 + j]) ** 2; act[p] = Math.exp(-dd / .5); }
        const wf = x.wordForActs(act); const w = wf && wf.s > .05 ? wf.w : '·'; ans[w] = (ans[w] || 0) + 1; if (w === n) ok++;
      }
      out[n] = Object.entries(ans).sort((a, b) => b[1] - a[1])[0][0];
    }
    return out;
  }
  function metrics() {
    x = J(); B = x.B;
    const toi = x.wordForToi(), mi = B.vocab.indexOf('maman'), of = mi >= 0 ? x.objFor(mi) : null, fi = B.vocab.indexOf('faim');
    const cry = row => Array.from({ length: x.K }, (_, k) => [k, B.NK[row * x.K + k]]).sort((a, b) => b[1] - a[1]).filter(a => a[1] > .02).slice(0, 6).map(([k]) => x.KEYSx[k]).join('');
    return {
      day: S.day, ticks: B.ticks, nights: B.nights, vocab: B.vocab.length, wordsSaid: Object.keys(B.sw || {}).length, sw: B.sw, acc: +B.st.accE.toFixed(3), chance: +B.st.chE.toFixed(3), nr: x.NRnow(),
      toi: toi ? [toi.w, +toi.s.toFixed(2)] : null, mamanObj: of ? { o: of.o, s: +of.s.toFixed(2), parts: B.objs[of.o] ? B.objs[of.o].parts.length : 0 } : null,
      shapes: testShapes(), perm: +(0.5 + B.pl.perm * 60).toFixed(1), grip: +B.pl.grip.toFixed(2), eA: Math.round(B.pl.eA * 57.3), know: B.pl.know.map(k => [+k.mob.toFixed(2), +k.bou.toFixed(2)]),
      cryFaim: cry(0), cryCompagnie: cry(2), motFaim: (w => w && [w.w, +w.s.toFixed(2)])(x.wordForNeed(0)), motCompagnie: (w => w && [w.w, +w.s.toFixed(2)])(x.wordForNeed(2)), demandes: B.st.asked || 0, calledToi: B.st.calledToi || 0, cnt: { ...S.cnt }, journal: B.journal.map(j => [j.t, j.txt]),
    };
  }
  return { hour, night, metrics, S, LEX, draw: n => drawShape(n, true) };
})();
