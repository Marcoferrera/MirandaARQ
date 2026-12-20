from pathlib import Path
from playwright.sync_api import sync_playwright
import urllib.parse
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 t=b.new_page()
 t.set_default_timeout(4000)
 t.goto(Path('checkAstro/dist/index.html').resolve().as_uri())
 for slug in ['servicos','contato','index']:
  t.locator(f'nav a[href="{slug}.html"]').click()
  t.wait_for_url('**/'+slug+'.html')
  assert t.locator('h1').count()==1
  for width in [320,390,768,1280]:
   t.set_viewport_size({'width':width,'height':800})
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 urls=[]
 def handle(route):
  url=route.request.url
  if url.startswith('https://wa.me/'):
   urls.append(url);route.fulfill(body='ok')
  elif url.endswith('/api/catalogo'):
   route.fulfill(json=[dict(nome='Produto teste',centavos=1599,disponivel=1)])
  elif url.endswith('catalogo.js'):route.fulfill(path='checkD1/public/catalogo.js',content_type='text/javascript')
  elif url.endswith('/index.html'):route.fulfill(path='checkD1/public/index.html',content_type='text/html',headers={'Content-Security-Policy':Path('checkD1/public/_headers').read_text().split('Content-Security-Policy: ')[1].strip()})
  else:route.abort()
 t.route('**/*',handle)
 t.goto('https://studio.invalid/index.html')
 t.locator('#catalogo li').wait_for()
 assert '15,99' in t.inner_text('#catalogo')
 assert not t.locator('textarea[name=text]').count()
 t.locator('a[href^="https://wa.me/"]').first.evaluate('a=>a.target="_self"')
 t.locator('a[href^="https://wa.me/"]').first.click()
 t.wait_for_url('https://wa.me/**')
 assert not urllib.parse.urlparse(urls[0]).query
 b.close()
 print('Astro, D1 simulado e WhatsApp interceptado OK')
