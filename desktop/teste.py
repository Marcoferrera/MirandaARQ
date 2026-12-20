from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import json, subprocess, shutil, sys, atexit
with TemporaryDirectory() as tmp, sync_playwright() as w:
 root=Path(__file__).resolve().parent
 if '--exe' in sys.argv:
  exe=next(f for f in [root/'dist'/'MirandaARQ.exe',root/'MirandaARQ.exe',root.parent/'MirandaARQ.exe'] if f.exists())
  target=Path(tmp)/'MirandaARQ.exe'
  shutil.copy(exe,target)
  command=[str(target)]
 else:
  appdir=Path(tmp)/'app'
  appdir.mkdir()
  for name in ['index.html','servidor.py','core.js','studio.js','entrega.js','paginas.js']:
   shutil.copy(root/name,appdir)
  command=[sys.executable,str(appdir/'servidor.py')]
 def boot():
  import time
  marker=Path(command[-1]).parent/'teste-porta.txt'
  marker.unlink(missing_ok=True)
  proc=subprocess.Popen(command+['--teste'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
  for _ in range(200):
   if marker.exists() and marker.stat().st_size:break
   time.sleep(.05)
  address=marker.read_text()
  assert address.startswith('http://127.0.0.1:'),address
  return proc,address
 proc,address=boot()
 try:
  b=w.chromium.launch(channel='msedge' if '--edge' in sys.argv else 'chrome')
  t=b.new_page(viewport={'width':1366,'height':768});t.set_default_timeout(30000)
  errors=[];requests=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') and not r.url.startswith(address) else None)
  t.goto(address)
  def click(s):t.get_by_text(s,exact=True).first.click()
  def save(s,name):
   with t.expect_download() as dl: t.get_by_role('button',name=s,exact=True).click()
   path=Path(tmp)/name;dl.value.save_as(path);return path
  def fill(k,s):
   a=t.locator('[data-field="'+k+'"]');a.fill(s);a.blur()
  def ready():
   try:t.wait_for_selector('main:not([inert])')
   except Exception:
    print(t.url,t.inner_text('body')[:350],errors)
    raise
  ready()
  t.wait_for_timeout(350)
  t.screenshot(path=str(Path(tmp)/'app.png'))
  if __name__=='__main__' and 'preview' in __import__('sys').argv:
   from PIL import Image
   Image.open(Path(tmp)/'app.png').resize((920,517)).save('preview.png')
  print('start',errors,t.inner_text('#state'))
  assert t.evaluate("Object.keys(groups).length*layouts.length")==108
  assert t.evaluate("""()=>Object.keys(groups).every(type=>layouts.every((x,i)=>{let o=p;p={...p,blocks:[{...make(type),layout:i}]};let doc=new DOMParser().parseFromString(generate().full,'text/html');let ok=doc.querySelector('.bv > .l'+i)!==null;p=o;return ok}))""")
  t.evaluate('sourceView()')
  for i in range(8):
   t.evaluate(f'sourcePart({i})')
   assert t.input_value('#codeView').strip()
  click('Fechar')
  click('Dúvidas');t.fill('#ask','como publicar no cloudflare');assert 'Pages' in t.inner_text('#answers');click('Fechar')
  click('Entrega e publicação');t.fill('#originUrl','http://errado');click('Aplicar endereço');assert t.inner_text('#domainError')
  t.fill('#originUrl','https://studio.com.br');click('Aplicar endereço')
  t.locator('.desk input[type=checkbox]').first.check()
  t.evaluate('queue');t.reload();ready();assert t.evaluate('p.checked.length===1')
  t.evaluate("commit(()=>{p.blocks=[{...make('Capa'),title:'Meu site'},{...make('Contato'),phone:'0000-0000'}]})")
  assert t.evaluate('p.checked.length===0')
  click('Entrega e publicação');click('Verificar pacote Pages');t.wait_for_selector('#receipt')
  print(t.inner_text('#deliveryResult'))
  receipt=save('Baixar laudo','laudo.json')
  pages=save('Baixar ZIP Pages','pages.zip')
  import hashlib
  assert json.loads(receipt.read_text('utf8'))['sha256']==hashlib.sha256(pages.read_bytes()).hexdigest()
  with ZipFile(pages) as z:
   assert len(z.namelist())==5 and b'https://studio.com.br/' in z.read('sitemap.xml') and b'canonical' in z.read('index.html')
  click('Fechar');t.evaluate('undo(-1)')
  for i in range(6):
   click('Modelos comerciais');t.locator('#message button').filter(has_text=['Estúdio digital','Café e padaria','Banda independente','Reformas','Fotografia','Oficina'][i]).first.click()
   assert t.evaluate('sheets().length===3')
   t.evaluate('pageDesk()');t.fill('#allPhone','5511999999999');click('Aplicar a todos os contatos');click('Fechar')
   assert t.evaluate('wholeCheck(p).then(x=>x.report.errors)')==0
  click('Ajuda desta seção');click('Fechar')
  t.frame_locator('iframe').first.locator('nav a').nth(1).click()
  t.wait_for_function("p.slug==='servicos'")
  t.evaluate('queue');t.reload();ready();assert t.evaluate("p.slug==='servicos' && sheets().length===3")
  t.evaluate('pageDesk()');t.fill('#labelPage','Ação local');click('Adicionar página')
  assert t.evaluate("p.slug==='acao-local' && normalize(JSON.parse(JSON.stringify(p))).others.length===3")
  t.evaluate("pageDesk();addSheet('acao-local')")
  assert t.evaluate("sheets().length===5")
  t.once('dialog',lambda d:d.accept());t.evaluate('removeSheet(p.slug)');click('Fechar')
  assert t.evaluate("p.slug==='index' && sheets().length===4")
  t.once('dialog',lambda d:d.accept());t.evaluate("removeSheet('acao-local')");click('Fechar')
  t.evaluate("commit(()=>p.origin='https://estudio.com.br')")
  click('Entrega e publicação');click('Verificar pacote Pages');t.wait_for_selector('#pagesZip')
  bundle=save('Baixar ZIP Pages','multi.zip')
  with ZipFile(bundle) as z:
   assert z.read('sitemap.xml').count(b'<loc>')==3
   assert b'contato.html' in z.read('index.html') and b'https://estudio.com.br/servicos' in z.read('servicos.html')
   assert b'wa.me/5511999999999' in z.read('contato.html')
  click('Fechar')
  t.evaluate('exportsMenu()')
  review=save('Entrega completa','client.zip')
  with ZipFile(review) as z:
   assert len(z.namelist())==5
   z.extractall(Path(tmp)/'client')
  view=b.new_page();view.goto((Path(tmp)/'client'/'visualizador.html').as_uri())
  view.select_option('select',label='Contato')
  view.frame_locator('iframe').get_by_role('heading',name='Vamos conversar?').wait_for(timeout=4000)
  view.close()
  t.evaluate('exportsMenu()');click('Catálogo D1');t.fill('#catalogRows',"Pão d'água | 15,99 | sim")
  cat=save('Gerar projeto D1','catalog.zip')
  with ZipFile(cat) as z:
   import sqlite3
   con=sqlite3.connect(':memory:');con.executescript(z.read('catalogo.sql').decode())
   assert con.execute('select centavos from ofertas').fetchone()==(1599,)
   assert b'</script>' in z.read('public/index.html')
   if '--sample' in sys.argv:z.extractall(root/'checkD1')
  click('Fechar');t.evaluate('exportsMenu()')
  astroMulti=save('Projeto Astro','multipage.zip')
  if '--sample' in sys.argv:
   with ZipFile(astroMulti) as z:z.extractall(root/'checkAstro')
  print('MULTI OK',flush=True)
  t.evaluate('switchTo(fresh())')
  click('Tutorial');click('Começar treino separado')
  assert t.input_value('#brand')=='Treino'
  click('Feito ✓');click('Feito ✓');t.evaluate('courseQueue')
  t.reload();ready();click('Tutorial');click('Retomar etapa 3')
  assert t.evaluate('course.i')==2
  t.screenshot(path=str(Path(tmp)/'guide.png'))
  if 'preview' in sys.argv:
   Image.open(Path(tmp)/'guide.png').resize((960,540)).save('tutorial.png')
  for i in range(2,26):
   assert t.evaluate('course.i')==i
   if i in [2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]:
    t.click('#lessonAction')
   if i==4:fill('title','Eletricista em Barretos')
   if i==5:
    t.fill('#bodyText','Reparos\nInstalação');t.locator('#bodyText').blur()
    assert 'básicos' in t.inner_text('#condition')
   if i in [17,18,25]:
    t.click('#lessonAction')
    if i==17:t.wait_for_selector('#saveReport')
    click('Fechar')
   if i in [19,20,21,23]:
    with t.expect_download() as d:t.click('#lessonAction')
    assert d.value.suggested_filename
   t.click('#done')
  click('Encerrar tutorial')
  assert t.evaluate('p.blocks.length')==8
  assert t.evaluate("async()=> (await api('itens')).some(r=>r.data.name==='Estúdio Forma')")

  click('Projetos');click('Serviços locais')
  t.fill('#brand','Teste & Escola');t.locator('#brand').blur()
  if not t.locator('#meta').is_visible():click('Cliente e SEO')
  fill('client','SEGREDO INTERNO')
  t.select_option('#add','Portfólio');click('Duplicar');t.click('#prev');t.click('#next')
  assert t.locator('#layers button').count()==6
  t.click('[title="Subir"]');t.select_option('#layout','2')
  t.locator('header b').screenshot(path=str(Path(tmp)/'photo.png'))
  t.set_input_files('#picture',Path(tmp)/'photo.png');t.wait_for_selector('[data-field=alt]');fill('alt','Foto do projeto')
  click('Meus componentes');click('Guardar seção selecionada');t.wait_for_function('records.some(r=>r.kind==="Bloco")');click('Fechar')
  click('Modelos e versões');click('Guardar projeto atual');t.wait_for_function('records.some(r=>r.kind==="Modelo")');click('Versões');t.wait_for_selector('#message button.active:text-is("Versões")');click('Guardar projeto atual');t.wait_for_function('records.some(r=>r.kind==="Versão")');click('Fechar')
  t.wait_for_function("document.querySelector('#state').innerText.includes('salv')")
  t.reload();ready();assert t.input_value('#brand')=='Teste & Escola'
  t.locator('#layers button').last.click();fill('phone','0000-0000')
  saved=save('Salvar editável','site.json')
  assert 'data:image/webp' in saved.read_text('utf8')
  click('Fiscal');t.wait_for_selector('#saveReport');print(t.inner_text('#message')[:160]);save('Baixar relatório','rel.txt');click('Fechar')
  for fmt,name in [('Projeto Astro','astro.zip'),('ZIP do site','site.zip'),('HTML','index.html'),('React','site.mjs'),('Next.js','page.mjs'),('Prévia para aprovação','preview.html')]:
   click('Exportar ↗');f=save(fmt,name);assert b'SEGREDO INTERNO' not in f.read_bytes()
   if name.endswith('.mjs'):subprocess.run(['node','--check',str(f)],check=True)
  click('Exportar ↗');delivery=save('Entrega completa','entrega.zip')
  with ZipFile(delivery) as z:
   assert z.testzip() is None and len(z.namelist())==3
   assert all(b'SEGREDO INTERNO' not in z.read(n) for n in z.namelist())
   assert z.read('site/index.html')==(Path(tmp)/'index.html').read_bytes()
   z.extract('visualizador.html',tmp)
  vt=b.new_page();vt.set_default_timeout(4500);vt.on('pageerror',lambda e:errors.append(str(e)))
  vt.goto((Path(tmp)/'visualizador.html').as_uri())
  assert vt.frame_locator('iframe').locator('h1').count()==1
  for mode,width in [('Celular',390),('Tablet',768),('Computador',1280)]:
   vt.get_by_text(mode,exact=True).click()
   assert vt.locator('iframe').bounding_box()['width']==width
  vt.get_by_text('Anotar ajustes').click();vt.fill('textarea','Revisar capa')
  with vt.expect_download() as txt:vt.get_by_text('Baixar TXT').click()
  assert 'Revisar capa' in txt.value.path().read_text('utf8')
  vt.close()
  with ZipFile(Path(tmp)/'astro.zip') as astro: assert astro.read('src/pagina.html')==(Path(tmp)/'index.html').read_bytes()
  if '--astro' in sys.argv:
   with ZipFile(Path(tmp)/'astro.zip') as z:z.extractall(root/'astrocheck')
  with ZipFile(Path(tmp)/'site.zip') as z:
   assert z.testzip() is None and z.read('index.html')==(Path(tmp)/'index.html').read_bytes()
  t.set_input_files('#pick',dict(name='teste.html',mimeType='text/html',buffer=b'<h1>Oi</h1><script>alert(1)</script><img src="https://example.org/x"><p>Teste</p>'))
  click('Fechar');assert t.evaluate('p.blocks[0].title')=='Oi'
  t.set_input_files('#pick',saved);t.wait_for_function("p.name==='Teste & Escola'")
  assert t.evaluate('p.blocks.length')==6
  old=Path(tmp)/'legado.json'
  legacy=json.loads(saved.read_text('utf8'));legacy['version']=1;legacy['name']='Legado';old.write_text(json.dumps(legacy),'utf8')
  if old.exists():
   t.set_input_files('#pick',old);t.wait_for_function("p.version===2 && p.name==="+json.dumps(json.loads(old.read_text('utf8'))['name']))
  t.set_input_files('#pick',saved)
  t.wait_for_function("p.name==='Teste & Escola' && pending===0")
  t.wait_for_timeout(350)
  click('Dados')
  full=save('Baixar backup completo','full.json')
  rows=json.loads(full.read_text('utf8'))['rows']
  print([x['kind'] for x in rows])
  assert set(x['kind'] for x in rows)=={'Projeto','Modelo','Versão','Bloco'}
  t.once('dialog',lambda d:d.accept())
  t.set_input_files('#backupInput',full)
  t.wait_for_selector('#message h2:text("Biblioteca")')
  click('Fechar')
  assert t.evaluate("async()=> (await api('itens')).length")==2*len(rows)
  t.once('dialog',lambda d:d.accept())
  click('Encerrar')
  assert proc.wait(timeout=12)==0
  proc,address=boot()
  t.goto(address);ready()
  assert t.evaluate("async()=> (await api('itens')).length")==2*len(rows)
  assert t.input_value('#brand')=='Teste & Escola'
  other=b.new_page();other.goto(address);other.wait_for_selector('main:not([inert])')
  t.fill('#brand','Atualizado');t.locator('#brand').blur()
  t.wait_for_function("pending===0")
  other.fill('#brand','Desatualizado');other.locator('#brand').blur()
  other.wait_for_function("failed")
  other.close()
  click('Dados');t.wait_for_selector('#historyList button');click('Fechar')
  t.once('dialog',lambda d:d.accept());click('Encerrar')
  assert proc.wait(timeout=12)==0
  t.goto((Path(tmp)/'index.html').as_uri())
  assert t.locator('a').first.get_attribute('href')=='https://wa.me/0000-0000'
  for width in [320,390,768,1280]:
   t.set_viewport_size({'width':width,'height':800});assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors and not requests,(errors,requests)
  print('OK')

 finally:
  if proc.poll() is None:
   try:
    t.evaluate("api(\'encerrar\')");proc.wait(timeout=8)
   except Exception:proc.terminate()
