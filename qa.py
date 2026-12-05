import subprocess, time, threading, json, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from playwright.sync_api import sync_playwright
mode = {'ok': True}; got = []
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        got.append(json.loads(self.rfile.read(int(self.headers['Content-Length']))))
        self.send_response(200 if mode['ok'] else 500); self.send_header('Content-Type', 'application/json'); self.end_headers()
        self.wfile.write(json.dumps({'success': mode['ok']}).encode())
def build(env=''): subprocess.run(f'{env} node build.mjs', shell=True, check=True, stdout=subprocess.DEVNULL)
srv = ThreadingHTTPServer(('127.0.0.1', 4190), partial(H, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = 'http://127.0.0.1:4190'; AX = open('node_modules/axe-core/axe.min.js').read()
IDS = ['index', 'projects', 'veranda-house', 'classroom-block', 'market-pavilion', 'services', 'process', 'plot', 'studio', 'start', 'privacy']
def fill(pg):
    nxt = pg.locator('[data-next]:visible')
    nxt.click(); assert pg.locator('.err:visible').count() >= 2, 'no validation'
    pg.locator('label:has-text("Homes")').click(); pg.locator('label:has-text("New building")').click(); nxt.click()
    pg.locator('[name=location]:visible').fill('Akure, Ondo State'); pg.locator('[name=land]:visible').select_option(index=1); nxt.click()
    pg.locator('[name=needs]:visible').fill('Three bedrooms and a veranda'); pg.locator('[name=timing]:visible').select_option(index=2); nxt.click()
    pg.locator('[name=name]:visible').fill('Test Client'); pg.locator('[name=email]:visible').fill('bad'); nxt.click(); assert 'full email' in pg.locator('.err:visible').first.inner_text()
    pg.locator('[name=email]:visible').fill('t@example.com'); pg.locator('[name=consent]:visible').check(); nxt.click(); pg.wait_for_timeout(200); nxt.click(); pg.wait_for_timeout(900)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    errs = []
    def page(w=1440, h=900, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, **k); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'status of 500' not in m.text and errs.append(m.text)); return pg
    # delivery states against a local test endpoint
    build('TEST_ENDPOINT=http://127.0.0.1:4190/submit')
    for ok in (False, True):
        mode['ok'] = ok; pg = page(); pg.goto(B + '/dist/start.html'); fill(pg); print('endpoint ok=', ok, '->', pg.locator('.notice strong').inner_text()); pg.context.close()
    print('payload keys', sorted(got[-1]))
    build()
    pg = page(); pg.goto(B + '/dist/start.html'); fill(pg); print('unconnected ->', pg.locator('.notice strong').inner_text()); pg.screenshot(path='q-sent.png', full_page=True)
    pg.reload(); print('draft kept', pg.input_value('[name=location]'))
    # plot checker -> brief
    pg.goto(B + '/dist/plot.html'); pg.wait_for_timeout(500); print('plot', pg.inner_text('.verdict'), '|', pg.inner_text('[data-o=hint]')); pg.screenshot(path='q-plot.png', full_page=True)
    pg.fill('[data-n=w]', '10'); pg.fill('[data-n=d]', '18'); print('small', pg.inner_text('.verdict'), '|', pg.inner_text('[data-o=hint]'))
    pg.fill('[data-n=floors]', '9'); print('invalid', pg.inner_text('.verdict'))
    pg.fill('[data-n=floors]', '2'); pg.click('[data-useplot]'); pg.wait_for_load_state(); pg.wait_for_timeout(300); print('carried', pg.input_value('[name=plot]'))
    # projects
    pg.goto(B + '/dist/projects.html'); pg.click('[data-f=Learning]'); print('filtered', pg.locator('.card:visible').count())
    pg.goto(B + '/dist/market-pavilion.html'); pg.click('text=Roof off'); pg.locator('.room').nth(2).click(); print('room', pg.inner_text('.note h3'))
    pg.goto(B + '/dist/index.html'); pg.wait_for_timeout(5500); pg.screenshot(path='q-home.png')
    print(pg.inner_text('[data-o=shade]')); pg.click('[data-t=lift]'); pg.wait_for_timeout(2500); pg.screenshot(path='q-lift.png'); print(pg.inner_text('[data-o=shade]'))
    pg.click('[data-t=lift]'); pg.click('[data-t=rain]'); pg.wait_for_timeout(3000); pg.screenshot(path='q-rain.png'); print(pg.inner_text('[data-o=shade]'))
    bad = []
    for w in (1440, 390, 320):
        q = page(w, 850, reduced_motion='reduce')
        for i in IDS:
            r = q.goto(f'{B}/dist/{i}.html'); q.wait_for_timeout(350)
            o = q.evaluate('document.documentElement.scrollWidth-innerWidth')
            if o > 0: bad.append((w, i, 'overflow', o))
            for h in q.eval_on_selector_all('a[href$=".html"]', 'e=>e.map(a=>a.getAttribute("href"))'):
                if h[:-5] not in IDS: bad.append((i, 'link', h))
            if w != 320:
                q.evaluate(AX); v = q.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag22aa','best-practice']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')]))")
                if v: bad.append((w, i, v))
                q.screenshot(path=f'q-{w}-{i}.png', full_page=True)
        q.context.close()
    print('issues', bad)
    # preview routing
    pg = page(); pg.goto(B + '/preview/index.html'); pg.wait_for_timeout(1500)
    for i in IDS[1:] + ['home']:
        pg.evaluate(f"location.hash='{i}'"); pg.wait_for_timeout(250); assert pg.locator(f'[data-view="{i}"]').is_visible(), i
    pg.click('header a.cta'); pg.wait_for_timeout(300); fill(pg); print('preview ->', pg.locator('.notice strong').inner_text())
    m = page(390, 844); m.goto(B + '/preview/index.html'); m.wait_for_timeout(5500); m.screenshot(path='q-mhome.png'); m.click('.menu'); m.click('nav >> text=Services'); m.wait_for_timeout(300); print('mobile nav', m.url.split('#')[1])
    print('errors', errs[:6]); b.close()
srv.shutdown()
