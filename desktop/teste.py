from pathlib import Path
from dados_teste import CONTATO_AUSENTE, TELEFONE_TESTE, WHATSAPP_TESTE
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
  for name in ['index.html','servidor.py','cofre.py','arq.ico','studio22.js','guiado.js','core.js','studio.js','entrega.js','paginas.js']:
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
  if '--edge' in sys.argv:
   b=w.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',args=['--no-first-run','--no-default-browser-check'],env={**__import__('os').environ,'TEMP':tmp,'TMP':tmp})
  else:b=w.chromium.launch(channel='chrome')
  t=b.new_page(viewport={'width':1366,'height':768});t.set_default_timeout(6000)
  errors=[];requests=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') and not r.url.startswith(address.split('#')[0]) else None)
  t.on('dialog',lambda d:(print('blocked',d.message) if d.type=='alert' else None,d.accept()))
  t.on('pageerror',lambda e:print('JS',e))
  t.goto(address)
  password='teste-seguro-123'
  def login(alias='loja',create=False):
   t.select_option('#mode','new' if create else 'open')
   t.fill('#alias22',alias);t.fill('#pass22',password)
   if create:t.fill('#repeat22',password)
   t.click('#login button')
  def copyform():
   for el in t.locator('#copyForm input').all():el.fill(password)
   t.click('#copyForm button')
  if 'preview' in sys.argv:t.screenshot(path=str(root/'gate.png'))
  login(create=True)
  def click(s):
   if s in ('Dados','Salvar editável','Encerrar'):t.get_by_text('Arquivo',exact=True).first.click()
   t.get_by_text(s,exact=True).first.click()
  def save(s,name):
   with t.expect_download() as dl: t.get_by_role('button',name=s,exact=True).click()
   path=Path(tmp)/name;dl.value.save_as(path);return path
  def fill(k,s):
   a=t.locator('[data-field="'+k+'"]');a.fill(s);a.blur()
  def wait(expr):
   for _ in range(120):
    if t.evaluate(expr):return
    t.wait_for_timeout(50)
   raise AssertionError(expr)
  def ready():
   try:t.wait_for_selector('main:not([inert])')
   except Exception:
    print(t.inner_text('body')[:350],errors)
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
  t.evaluate('queue');t.reload();login();ready();assert t.evaluate('p.checked.length===1')
  t.evaluate("(phone)=>commit(()=>{p.blocks=[{...make('Capa'),title:'Meu site'},{...make('Contato'),phone}]})", CONTATO_AUSENTE)
  assert t.evaluate("audit(p).some(finding=>finding[2]==='PHONE')")
  t.evaluate("(phone)=>commit(()=>{p.blocks[1].phone=phone})", TELEFONE_TESTE)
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
   click('Modelos comerciais');t.locator('[data-demo]').nth(i).click()
   assert t.evaluate('sheets().length===3')
   t.evaluate('pageDesk()');t.fill('#allPhone',TELEFONE_TESTE);click('Aplicar a todos os contatos');click('Fechar')
   assert t.evaluate('wholeCheck(p).then(x=>x.report.errors)')==0
  click('Ajuda desta seção');click('Fechar')
  t.frame_locator('iframe').first.locator('nav a').nth(1).click()
  wait("p.slug==='servicos'")
  t.evaluate('queue');t.reload();login();ready();assert t.evaluate("p.slug==='servicos' && sheets().length===3")
  t.evaluate('pageDesk()');t.fill('#labelPage','Ação local');click('Adicionar página')
  assert t.evaluate("p.slug==='acao-local' && normalize(JSON.parse(JSON.stringify(p))).others.length===3")
  t.evaluate("pageDesk();addSheet('acao-local')")
  assert t.evaluate("sheets().length===5")
  t.evaluate('removeSheet(p.slug)');click('Fechar')
  assert t.evaluate("p.slug==='index' && sheets().length===4")
  t.evaluate("removeSheet('acao-local')");click('Fechar')
  t.evaluate("commit(()=>p.origin='https://estudio.com.br')")
  click('Entrega e publicação');click('Verificar pacote Pages');t.wait_for_selector('#pagesZip')
  bundle=save('Baixar ZIP Pages','multi.zip')
  with ZipFile(bundle) as z:
   assert z.read('sitemap.xml').count(b'<loc>')==3
   assert b'contato.html' in z.read('index.html') and b'https://estudio.com.br/servicos' in z.read('servicos.html')
   assert WHATSAPP_TESTE.removeprefix('https://').encode('ascii') in z.read('contato.html')
  click('Fechar')
  t.evaluate('exportsMenu()')
  review=save('Entrega completa','client.zip')
  with ZipFile(review) as z:
   assert len(z.namelist())==5
   z.extractall(Path(tmp)/'client')
  view=b.new_page();view.goto((Path(tmp)/'client'/'visualizador.html').as_uri())
  view.frame_locator('iframe').get_by_role('link',name='Contato',exact=True).click()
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
  from teste_guiado import verificar
  verificar(t,click,save,login,ready,root,'preview' in sys.argv)
  t.evaluate('switchTo(fresh())')
  click('Tutorial');click('Começar treino separado')
  assert t.input_value('#brand')=='Treino'
  click('Abrir caderno')
  for k in ['goal','audience','region','action','notes']:t.fill('#nb-'+k,'privado-teste-'+k)
  if 'preview' in sys.argv:t.screenshot(path=str(root/'notas.png'))
  click('Voltar ao editor')
  click('Feito ✓');click('Feito ✓');t.evaluate('courseQueue')
  t.reload();login();ready();click('Tutorial');click('Retomar etapa 3')
  assert t.evaluate('course.i')==2
  assert t.evaluate("p.book.notes==='privado-teste-notes'")
  assert t.evaluate("risks('privado-teste-notes').warnings.length>0")
  assert t.evaluate("!projectHtml(p).includes('privado-teste-')")
  t.evaluate("mentor('whatsapp')")
  assert 'Adicione Contato' in t.inner_text('#answers'), t.inner_text('#answers')[:250]
  if 'preview' in sys.argv:t.screenshot(path=str(root/'tutor22.png'))
  click('Fechar')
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
   if i==19:
    t.click('#lessonAction')
    with t.expect_download():copyform()
   if i in [20,21,23]:
    with t.expect_download() as d:t.click('#lessonAction')
    assert d.value.suggested_filename
   if i==10:
    t.click('#done')
    assert t.evaluate('course.i===10 && !course.done.includes(10)')
    fill('phone',TELEFONE_TESTE)
   if t.evaluate('!!lessons[course.i][6]&&!lessons[course.i][6]()'):t.click('#skip')
   else:t.click('#done')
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
  click('Meus componentes');click('Guardar seção selecionada');wait('records.some(r=>r.kind==="Bloco")');click('Fechar')
  click('Modelos e versões');click('Guardar projeto atual');wait('records.some(r=>r.kind==="Modelo")');click('Versões');t.wait_for_selector('#message button.active:text-is("Versões")');click('Guardar projeto atual');wait('records.some(r=>r.kind==="Versão")');click('Fechar')
  wait("document.querySelector('#state').innerText.includes('salv')")
  t.reload();login();ready();assert t.input_value('#brand')=='Teste & Escola'
  t.locator('#layers button').last.click();fill('phone',TELEFONE_TESTE)
  click('Salvar editável')
  with t.expect_download() as dl:copyform()
  assert b'SEGREDO INTERNO' not in dl.value.path().read_bytes()
  saved=Path(tmp)/'site.json'
  saved.write_text(t.evaluate('JSON.stringify(p)'),'utf8')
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
  t.set_input_files('#pick',saved);wait("p.name==='Teste & Escola'")
  assert t.evaluate('p.blocks.length')==6
  old=Path(tmp)/'legado.json'
  legacy=json.loads(saved.read_text('utf8'));legacy['version']=1;legacy['name']='Legado';old.write_text(json.dumps(legacy),'utf8')
  if old.exists():
   t.set_input_files('#pick',old);wait("p.version===2 && p.name==="+json.dumps(json.loads(old.read_text('utf8'))['name']))
  t.set_input_files('#pick',saved)
  wait("p.name==='Teste & Escola' && pending===0")
  t.wait_for_timeout(350)
  click('Dados')
  click('Backup deste cofre')
  with t.expect_download() as dl:copyform()
  full=Path(tmp)/'backup.arq';dl.value.save_as(full)
  rows=t.evaluate("api('itens')")
  assert b'SEGREDO INTERNO' not in full.read_bytes()
  assert set(x['kind'] for x in rows)=={'Projeto','Modelo','Versão','Bloco'}
  t.set_input_files('#pick',full);t.wait_for_selector('#copyForm');copyform()
  t.wait_for_selector('#message h2:text("Biblioteca")')
  click('Fechar')
  assert t.evaluate("async()=> (await api('itens')).length")==2*len(rows)
  click('Encerrar')
  assert proc.wait(timeout=12)==0
  proc,address=boot()
  t.goto(address);login();ready()
  assert t.evaluate("async()=> (await api('itens')).length")==2*len(rows)
  assert t.evaluate("risks('senha=segredoTeste').warnings.length>0")
  assert t.evaluate("risks('123.456.789-10').warnings.length>0")
  assert t.evaluate("risks('data:image/webp;base64,AAAA').warnings.length>0")
  assert t.evaluate("risks('<!-- privado -->').warnings.length>0")
  assert t.evaluate("risks('file:///C:/users/teste').warnings.length>0")
  t.evaluate("library()")
  with t.expect_download() as dl:
   t.evaluate("designOnly(records.findIndex(r=>r.data.client==='SEGREDO INTERNO'&&r.kind==='Projeto'),true)")
  neutral=dl.value.path().read_bytes()
  assert b'SEGREDO INTERNO' not in neutral and b'data:image' not in neutral and TELEFONE_TESTE.encode('ascii') not in neutral

  t.evaluate("designOnly(records.findIndex(r=>r.data.client==='SEGREDO INTERNO'&&r.kind==='Projeto'))")
  assert t.evaluate("!p.client&&!p.book&&!p.blocks.some(b=>b.photo||b.phone)")
  t.evaluate("queue")
  t.click('header button:text-is(\'Bloquear\')'.replace("'",'"'))
  t.wait_for_selector('#login')
  login('outra',True);ready()
  assert t.evaluate("async()=> (await api('itens')).length===1")
  assert t.evaluate("!JSON.stringify(p).includes('SEGREDO INTERNO')")
  for db in (Path(command[-1]).parent/'Cofres').glob('*.sqlite3'):
   assert b'SEGREDO INTERNO' not in db.read_bytes() and b'privado-teste-' not in db.read_bytes()
  print('ISOLAMENTO OK')
  t.evaluate("lastActivity=Date.now()-901000")
  t.wait_for_selector('#login')
  login('outra');ready()
  print('BLOQUEIO OK')
  from teste_estavel import verificar as verificar_estavel
  verificar_estavel(t,click,ready,lambda:login('outra'),save)
  click('Encerrar')
  assert proc.wait(timeout=12)==0
  t.goto((Path(tmp)/'index.html').as_uri())
  assert t.locator('a').first.get_attribute('href')==WHATSAPP_TESTE
  for width in [320,390,768,1280]:
   t.set_viewport_size({'width':width,'height':800});assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors and not requests,(errors,requests)
  print('OK')

 finally:
  if proc.poll() is None:
   try:
    t.evaluate("api(\'encerrar\')");proc.wait(timeout=8)
   except Exception:
    proc.terminate();proc.wait(timeout=8)
