"""Cenários de aceitação do assistente. Usa somente dados fictícios."""
from dados_teste import TELEFONE_TESTE, WHATSAPP_TESTE
from zipfile import ZipFile
import json

def verificar(t, click, save, login, ready, root, screenshot=False):
    def shot(name):
        if screenshot:
            t.screenshot(path=str(root/'build'/name))
    def field(key,text):
        t.fill('#guided [name="'+key+'"]',text)
    def advance():
        t.click('#guided [type=submit]')

    click('Modelos comerciais')
    t.locator('[data-demo]').first.click()
    t.fill('#brand','Oficina Exemplo')
    t.locator('#brand').blur()
    assert t.evaluate("Object.values(multiFiles(p)).every(s=>s.includes('Oficina Exemplo')&&!s.includes('Marco Ferrera'))")
    t.click('#prev')
    assert t.evaluate("p.name==='Marco Ferrera'")
    t.click('#next')
    t.evaluate("set('seo','Serviços | Marco Ferrera',true)")
    assert t.evaluate("audit().some(x=>x[2]==='BRAND')&&risks('').warnings.length>0")
    t.click('#prev')
    click('Tutorial')
    click('Usar projeto atual')
    click('Abrir caderno')
    for k in ['goal','audience','action','region','notes']:
        t.fill('#nb-'+k,'PRIVADO_'+k)
    click('Voltar ao editor')
    click('Feito ✓')
    original=t.evaluate('p.id')
    click('Modelos comerciais')
    t.locator('[data-style]').last.click()
    assert t.evaluate("course.i===1&&p.book.notes==='PRIVADO_notes'&&sheets().length===3")
    assert t.evaluate('p.id')==original
    click('Caderno')
    click('Criar site com este plano')
    assert t.input_value('[name=goal]')=='PRIVADO_goal'
    field('brand','Oficina Exemplo')
    field('segment','Mecânica automotiva')
    shot('guiado.png')
    advance()
    assert not t.input_value('[name=region]')
    field('region','Barretos')
    field('summary','Oferecemos manutenção e revisão de veículos com atendimento agendado.')
    field('services','Revisão preventiva\nTroca de óleo\nAlinhamento')
    field('number','1234')
    advance()
    assert 'DDD' in t.inner_text('#gerr')
    field('number',f'({TELEFONE_TESTE[2:4]}) {TELEFONE_TESTE[4:9]}-{TELEFONE_TESTE[9:]}')
    advance()
    t.select_option('#guided select','3')
    t.locator('input[name=look]').nth(5).check()
    advance()
    t.frame_locator('#gpreview').locator('h1').first.wait_for()
    t.frame_locator('#gpreview').get_by_role('link',name='Contato',exact=True).click()
    assert t.input_value('#gpage')=='contato'
    for _ in range(60):
        if t.evaluate("document.querySelector('#gpreview').contentDocument?.querySelector('h1')?.textContent==='Atendimento em Barretos'"):break
        t.wait_for_timeout(100)
    else:raise AssertionError('A prévia não mudou para Contato')
    shot('previa.png')
    t.click('#gback')
    assert t.input_value('#guided select')=='3'
    advance()
    t.check('#guided input[type=checkbox]')
    advance()
    t.wait_for_selector('#gclient')
    assert t.is_enabled('#gclient'),t.inner_text('#approval')
    shot('aprovacao.png')
    with t.expect_download() as dl:t.click('#gclient')
    raw=dl.value.path().read_text('utf8')
    assert 'PRIVADO_' not in raw and 'Oficina Exemplo' in raw and 'Marco Ferrera' not in raw
    t.evaluate('queue')
    created=t.evaluate('p.id')
    assert created!=original
    t.reload()
    login()
    ready()
    assert t.evaluate("p.book.notes==='PRIVADO_notes'&&p.book.audience==='PRIVADO_audience'&&sheets().length===3")
    assert t.evaluate('p.id')==created
    click('Entrega e publicação')
    click('Verificar pacote Pages')
    t.wait_for_selector('#receipt')
    report=json.loads(save('Baixar laudo','rc2.json').read_text('utf8'))
    assert report['engine']==t.title() and 'rc.3' in report['engine']
    with ZipFile(save('Baixar ZIP Pages','rc2.zip')) as archive:
        for fn in archive.namelist():
            text=archive.read(fn).decode()
            assert all(x not in text for x in ['PRIVADO_','Marco Ferrera','Eixo Auto'])
            if fn in ('index.html','servicos.html','contato.html'):
                assert 'Oficina Exemplo' in text and WHATSAPP_TESTE.removeprefix('https://') in text
    click('Fechar')
    assert t.evaluate("(number)=>sheets(buildGuided({brand:'A',segment:'B',region:'C',goal:'D',audience:'E',services:'F',number,summary:'G',action:'H',pages:1,look:0})).length===1",TELEFONE_TESTE)
    click('＋ Criar site guiado')
    field('brand','Oficina Sul')
    field('segment','Mecânica')
    field('audience','Público privado')
    advance()
    field('region','Barretos')
    field('summary','Revisão agendada e manutenção preventiva de veículos.')
    field('services','Diagnóstico')
    field('number',TELEFONE_TESTE)
    advance()
    advance()
    t.check('#guided input[type=checkbox]')
    advance()
    t.wait_for_selector('#gclient')
    assert t.is_enabled('#gclient') and t.evaluate('sheets().length===1&&!p.book.notes')
    click('Fechar')
    print('GUIADO OK',flush=True)
