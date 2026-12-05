import base64, pathlib, subprocess
from playwright.sync_api import sync_playwright
subprocess.run('npx --no-install esbuild src/render.js --bundle --format=iife --outfile=.render.js --log-level=warning', shell=True, check=True)
pathlib.Path('img').mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page()
    pg.set_content('<!doctype html><body></body>'); pg.add_script_tag(content=pathlib.Path('.render.js').read_text())
    for pid, kind in [('veranda-house', 'house'), ('classroom-block', 'school'), ('market-pavilion', 'market')]:
        for view in ('front', 'open', 'evening'):
            data = pg.evaluate('([k,v]) => shot(k,v)', [kind, view])
            pathlib.Path(f'img/{pid}-{view}.webp').write_bytes(base64.b64decode(data.split(',')[1]))
    b.close()
