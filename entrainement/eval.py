import json, sys, datetime
from playwright.sync_api import sync_playwright
D = '/home/claude/training'
day = int(sys.argv[1])
exp = json.load(open(f'{D}/jour-{day:02d}.json')); mem = exp['mem']
SIM0 = int(datetime.datetime(2026, 11, 16, 7, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1500, 'height': 1000}, timezone_id='Europe/Paris')
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.clock.install(time=SIM0)
    ctx.add_init_script(f"window.__SIM0 = {SIM0}; Date.now = () => {{ try {{ return window.__SIM0 + window.__journey().B.ticks * 100; }} catch (e) {{ return window.__SIM0; }} }};"
                        "localStorage.setItem('journey-v1', " + json.dumps(json.dumps(mem)) + ");")
    pg.goto('http://localhost:8766/index.html'); pg.clock.run_for(2000)
    run = lambda n, feed=True: pg.evaluate(f"(() => {{ const x = window.__journey(); for (let t = 0; t < {n}; t++) {{ {'if (x.B.H.phago > .7) x.feed();' if feed else ''} x.tick(); }} }})()")
    said = lambda n0: pg.evaluate(f"window.__journey().B.chat.slice({n0}).filter(m => m.who === 'elle').map(m => m.txt)")
    chatlen = lambda: pg.evaluate("window.__journey().B.chat.length")
    # 1. ton retour après une absence : t'appelle-t-elle ?
    calls, tries, out = 0, 0, []
    for k in range(12):
        pg.evaluate("(() => { const x = window.__journey(); for (let t = 0; t < 1200; t++) { if (x.B.H.phago > .5) { x.B.H.phago = .2; } x.B.H.somno = Math.min(x.B.H.somno, .4); x.tick(); } })()")
        if pg.evaluate("window.__journey().asleep"): continue
        n0 = pg.evaluate("window.__journey().B.chat.length")
        pg.evaluate("(() => { const x = window.__journey(); x.B.chat.splice(0); })()")
        pg.evaluate("window.__journey().userKey('c')"); run(300, False)
        s = said(0); tries += 1; out.append(s); calls += any('maman' in t for t in s)
    res['retour'] = {'essais': tries, 'appelle_maman': calls, 'exemples': out[:6]}
    # 2. la faim, sans personne : que dit-elle ?
    msgs = []
    for k in range(6):
        pg.evaluate("(() => { const x = window.__journey(); x.B.chat.splice(0); x.B.H.phago = .75; x.B.H.somno = .2; x.B.H.thermo = .8; })()")
        pg.evaluate("(() => { const x = window.__journey(); for (let t = 0; t < 500; t++) { x.B.H.somno = Math.min(x.B.H.somno, .4); x.B.H.thermo = Math.max(x.B.H.thermo, .7); x.tick(); } })()")
        msgs += said(0); pg.evaluate("window.__journey().feed()"); run(600)
    res['faim'] = {'episodes': 6, 'messages': len(msgs), 'avec_faim': sum('faim' in m for m in msgs), 'avec_fai': sum(('fai' in m or 'aim' in m or 'fam' in m) for m in msgs), 'exemples': msgs[:14]}
    # 3. « maman » : que lui évoque ce mot, et le dessine-t-elle ?
    pg.evaluate("(() => { const x = window.__journey(); for (const st of x.B.journal) if (st.k && st.k.startsWith('dess')) {} })()")
    info = pg.evaluate("(() => { const x = window.__journey(), B = x.B, i = B.vocab.indexOf('maman'), of = x.objFor(i), sf = x.shapeFor(i), t = x.wordForToi(); return { objet: of && { o: of.o, s: +of.s.toFixed(2), parties: B.objs[of.o].parts.length }, forme: sf && { p: sf.p, s: +sf.s.toFixed(2) }, toi: t && [t.w, +t.s.toFixed(2)] }; })()")
    res['maman_mot'] = info
    pg.click('#padTabs button[data-v="dessin"]')
    drawn = []
    for k in range(6):
        pg.click('#bClear')
        pg.evaluate("(() => { const x = window.__journey(); x.B.H.somno = .2; x.B.H.phago = .2; for (const c of 'maman') x.userKey(c); x.sendUser('maman'); })()")
        im = pg.evaluate("(() => { const m = window.__journey().imag(); return m ? m.kind + ':' + (m.kind === 'obj' ? m.o : m.p) : null; })()")
        n0 = pg.evaluate("window.__journey().herStrokes()")
        pg.evaluate("(() => { const x = window.__journey(); x.drawNow(); for (let t = 0; t < 400; t++) { x.tick(); if (t > 20 && x.act !== 'dessiner') break; } })()")
        n1 = pg.evaluate("window.__journey().herStrokes()")
        drawn.append([im, n1 - n0]); pg.clock.run_for(300)
        if n1 - n0 >= 4: pg.locator('#pad').screenshot(path=f'{D}/eval-dessin-{k}.png')
    res['dessine_maman'] = drawn
    res['journal'] = pg.evaluate("window.__journey().B.journal.slice(0, 40).map(j => j.txt)")
    res['erreurs'] = errs[:3]
    b.close()
print(json.dumps(res, ensure_ascii=False, indent=1))
