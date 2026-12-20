"""Regressões para a candidata RC3. Somente dados sintéticos."""
from dados_teste import TELEFONE_TESTE
from zipfile import ZipFile
import json

def verificar(t, click, ready, login, save):
    # Sem número autorizado, o briefing pode ser guardado como rascunho.
    click('＋ Criar site guiado')
    t.fill('[name=brand]','Oficina de Treino')
    t.fill('[name=segment]','Reparos domésticos')
    t.fill('[name=audience]','Moradores da cidade')
    t.click('#guided [type=submit]')
    t.fill('[name=region]','Barretos')
    t.fill('[name=summary]','Oferecemos reparos e manutenção preventiva para residências de Barretos.')
    t.fill('[name=services]','Instalações\nReparos')
    t.check('[name=draft]')
    t.click('#guided [type=submit]')
    t.click('#guided [type=submit]')
    assert 'Rascunho sem contato autorizado' in t.inner_text('#guided')
    t.check('#guided input[type=checkbox]')
    t.click('#guided [type=submit]')
    t.wait_for_selector('#gclient')
    assert not t.is_enabled('#gclient')
    assert 'Botão inativo' in t.inner_text('#approval')
    click('Fechar')
    assert t.evaluate("!p.approvedPhone && !destinations(p).length")
    # O cofre deve persistir o rascunho sem enviar contato.
    t.evaluate('queue')
    t.reload();login();ready()
    assert t.evaluate("p.name==='Oficina de Treino' && !p.approvedPhone")
    t.evaluate("pageDesk()")
    t.fill('#allPhone',TELEFONE_TESTE);click('Aplicar a todos os contatos');click('Fechar')
    click('Revisar para aprovação')
    t.wait_for_selector('#gclient')
    assert t.is_enabled('#gclient'),t.inner_text('#approval')
    assert 'próximos passos' in t.inner_text('#approval').lower()
    assert 'guardar editável' in t.inner_text('#approval').lower()
    click('Fechar')
    click('Dúvidas')
    t.fill('#ask','zero erros')
    assert 'Guarde o editável' in t.inner_text('#answers')
    t.fill('#ask','quasarxyz')
    assert 'Não encontrei' in t.inner_text('#answers')
    click('Fechar')
    t.evaluate('sourceView()')
    t.select_option('#fileTree','site/index.html')
    assert '<!doctype html>' in t.input_value('#codeView')
    t.click('#copyCode')
    t.locator("#codeStatus").filter(has_text=__import__("re").compile(r".+")).wait_for()
    click('Fechar')
    click('Entrega e publicação');click('Verificar pacote Pages')
    t.wait_for_selector('#pagesZip')
    assert 'não verificado' in t.inner_text('#deliveryResult').lower()
    report=json.loads(save('Baixar laudo','stable-report.json').read_text('utf8'))
    assert report['reproducible'] and report['notVerified'] and not report['findings'], report['findings']
    pages=save('Baixar ZIP Pages','stable-pages.zip')
    with ZipFile(pages) as z:
        assert z.testzip() is None
        assert 'index.html' in z.namelist()
    import hashlib
    assert hashlib.sha256(pages.read_bytes()).hexdigest()==report['sha256']
    click('Fechar')
    # Imagem com base64 sintaticamente válido, mas bytes que não são WebP.
    assert t.evaluate("""async()=>{const m=structuredClone(p);m.blocks[0].photo='data:image/webp;base64,AAAA';m.blocks[0].alt='Foto de treino';return (await checkBuild(m)).report.findings.some(f=>f.id==='IMG')}""")
    # Links locais ou com credenciais nunca passam pelo filtro de entrega.
    assert t.evaluate("""()=>{const old=p;try{p={...p,blocks:p.blocks.map((b,i)=>i===0?{...b,button:'Acesse',link:'https://usuario:senha@site.invalid/'}:b)};return risks('').warnings.some(x=>x.includes('credenciais'))}finally{p=old}}""")
    # Simule falha de persistência durante a edição e tente trocar imediatamente.
    original=t.evaluate('p.id')
    t.route('**/salvar',lambda route:route.fulfill(status=500,content_type='application/json',body='{}'))
    t.evaluate("set('title','Alteração ainda não salva')")
    assert not t.evaluate("switchTo(fresh())")
    assert t.evaluate("p.id") == original and t.evaluate("failed")
    t.unroute('**/salvar')
    t.evaluate('persist()')
    assert not t.evaluate('failed')
    # Dois pedidos de troca num mesmo ciclo são concluídos em sequência.
    assert t.evaluate("async()=>{const first=fresh(),second=fresh();first.name='Fila A';second.name='Fila B';const results=await Promise.all([switchTo(first),switchTo(second)]);return results.every(Boolean)&&p.id===second.id&&(await api('itens')).some(x=>x.id===first.id)}")
    print('ESTAVEL OK',flush=True)
