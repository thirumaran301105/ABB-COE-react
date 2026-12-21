import json, re, os
from playwright.sync_api import sync_playwright
NM='/home/claude/dump/node_modules/three/'
html=open('/home/claude/dump/inj.html',encoding='utf8').read()
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    pg=b.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
    def route(r):
        u=r.request.url
        if u.startswith('http://local/'): r.fulfill(body=html,content_type='text/html'); return
        m=re.match(r'https://cdn\.jsdelivr\.net/npm/three@0\.170\.0/(.*)',u)
        if m and os.path.exists(NM+m.group(1)): r.fulfill(body=open(NM+m.group(1),'rb').read(),content_type='text/javascript'); return
        r.abort()
    pg.route('**/*',route)
    pg.goto('http://local/index.html'); pg.wait_for_timeout(6000)
    print('has dump:',pg.evaluate("typeof window.__dump"), errs[:4])
    d=pg.evaluate("window.__dump()")
    json.dump(d,open('/home/claude/dump/dump.json','w'))
    print('glb MB',len(d['glb'])*3/4/1e6,'sprites',len(d['sprites']),'coll',len(d['coll']),'doors',len(d['doors']),'wallH',d['wallH'],d['start'])
    b.close()
