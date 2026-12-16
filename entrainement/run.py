import json, sys, time, os, datetime
from playwright.sync_api import sync_playwright
D = '/home/claude/training'
start, end = int(sys.argv[1]), int(sys.argv[2])
# jour 1, 8 h (heure de Paris) = 16 novembre 2026 07:00 UTC ; le jour 30 finit le 15 décembre à 23 h
SIM0 = int(datetime.datetime(2026, 11, 16, 7, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000)
TEACH = open(f'{D}/teacher.js').read()
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1500, 'height': 1000}, timezone_id='Europe/Paris')
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.clock.install(time=SIM0)
    init = f"window.__SIM0 = {SIM0}; Date.now = () => {{ try {{ return window.__SIM0 + window.__journey().B.ticks * 100; }} catch (e) {{ return window.__SIM0; }} }};"
    if start > 1:
        mem = json.load(open(f'{D}/jour-{start-1:02d}.json'))['mem']
        init += "localStorage.setItem('journey-v1', " + json.dumps(json.dumps(mem)) + ");"
    else:
        init += "localStorage.clear();"
    ctx.add_init_script(init)
    pg.goto('http://localhost:8766/index.html'); pg.clock.run_for(2000)
    pg.evaluate(TEACH)
    if start == 1: print('née', pg.evaluate("new Date(window.__journey().B.born).toString()"))
    for day in range(start, end + 1):
        t0 = time.time()
        for h in range(8, 23): pg.evaluate(f"__T.hour({h}, {day})")
        m = pg.evaluate("__T.metrics()")
        mem = pg.evaluate("window.__journey().serial()")
        json.dump({'app': 'journey', 'exported': datetime.datetime.fromtimestamp((SIM0 + mem['ticks'] * 100) / 1000, datetime.timezone.utc).isoformat(), 'mem': mem}, open(f'{D}/jour-{day:02d}.json', 'w'))
        with open(f'{D}/metrics.jsonl', 'a') as f: f.write(json.dumps(m, ensure_ascii=False) + '\n')
        print(f"jour {day} ({time.time()-t0:.0f} s) mots dits {m['wordsSaid']} acc {m['acc']} toi {m['toi']} maman-obj {m['mamanObj']} motFaim {m['motFaim']} demandes {m['demandes']} faim:{m['cryFaim']} formes {m['shapes']} perm {m['perm']} nr {m['nr']} cnt {m['cnt']}", flush=True)
        if errs: print('ERREURS', errs[:3], flush=True); errs.clear()
        if day < end: pg.evaluate("__T.night()")
    b.close()
