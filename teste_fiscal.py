"""Teste isolado do Fiscal contra uma página de controle e defeitos conhecidos."""
from desktop.dados_teste import TELEFONE_TESTE
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
# Cada mutação deve disparar o alerta indicado, na seção correta (-1 = global).
CASES = [
    ("p.name=''", "nome do negócio", -1),
    ("p.seo=''", "título específico", -1),
    ("p.description='curto'", "Resuma a oferta", -1),
    ("p.ink=p.bg", "Contraste", -1),
    ("p.blocks.shift()", "única capa", -1),
    ("p.blocks.reverse()", "iniciar com uma capa", -1),
    ("p.blocks[1].body=''", "Preencha o conteúdo", 1),
    ("p.blocks[1].title=p.blocks[0].title", "Título repetido", 1),
    ("p.blocks[1].photo='data:image/webp;base64,AAAA'", "Descreva a foto", 1),
    ("p.blocks[2].phone='0000-0000'", "Botão inativo", 2),
    ("p.blocks[1].link='https://example.org'", "Botão incompleto", 1),
    ("p.blocks.push(make('Portfólio'))", "foto autorizada", 3),
]
BASE = """(phone) => {
 p=fresh(); p.name='Oficina Azul'; p.seo='Manutenção em Barretos';
 p.description='Conheça os serviços de manutenção residencial e agende uma visita em Barretos.';
 p.blocks=['Capa','Serviços','Contato'].map(make);
 p.blocks[0].title='Manutenção residencial'; p.blocks[1].body='Reparos';
 p.blocks[2].phone=phone;
 return audit()
}"""


def test():
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        for name in ('servidor.py', 'index.html','core.js','studio.js'):
            shutil.copy(ROOT/name, tmp)
        server = subprocess.Popen([sys.executable, 'servidor.py', '--teste'],
                                  cwd=tmp, stdout=subprocess.PIPE, text=True)
        try:
            url = server.stdout.readline().strip()
            browser = pw.chromium.launch(channel='chrome')
            page = browser.new_page(viewport={'width':1366,'height':768})
            page.set_default_timeout(6000)
            page.goto(url)
            page.wait_for_selector('main:not([inert])')
            if '--imagens' in sys.argv:
                page.wait_for_timeout(650)
                page.screenshot(path=str(ROOT/'docs/editor.jpg'),quality=88)
                page.get_by_text('Tutorial',exact=True).click()
                page.click('#resume')
                page.evaluate('goLesson(5)')
                page.click('#lessonAction')
                page.screenshot(path=str(ROOT/'docs/tutorial.jpg'),quality=84)
                page.evaluate('closeLesson()')
                page.evaluate('review()')
                page.wait_for_selector('#saveReport')
                page.screenshot(path=str(ROOT/'docs/fiscal.jpg'),quality=84)
                page.evaluate('modal.close()')
            for change, message, section in CASES:
                assert page.evaluate(BASE, TELEFONE_TESTE)==[], 'Controle com alertas'
                found = page.evaluate('()=>{'+change+';return audit()}')
                assert any(message in text and idx==section for text,idx,rule in found), found
            for css, expected in [('', 'sem alerta de layout'),
                                  ('.bv{min-width:1500px}', 'largura excedida'),
                                  ('.bv p{font-size:10px}', 'texto pequeno'),
                                  ('.bv .btn{height:12px;padding:0}', 'alvo de toque pequeno')]:
                page.evaluate(BASE, TELEFONE_TESTE)
                page.evaluate('async css=>{p.css=css;await review()}',css)
                report=page.locator('#message').inner_text()
                assert report.count(expected)==4, report
                page.evaluate('modal.close()')
            print('OK: 12 regras, controle limpo e 4 cenários em 4 larguras')
            browser.close()
        finally:
            server.terminate()
            server.wait(timeout=10)


if __name__=='__main__':
    test()
