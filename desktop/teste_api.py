"""Validação HTTP com servidor descartável. Executar em Windows, sem dados reais."""
import json, sys, subprocess, shutil, time, unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from urllib.parse import urlsplit
from uuid import uuid4

HERE=Path(__file__).resolve().parent
def project():
    return dict(version=2,name='Exemplo',client='',font='Arial',bg='#ffffff',ink='#000000',accent='#ff0000',css='',seo='',description='',blocks=[
        dict(type='Capa',title='Teste',body='SINTETICO_PRIVADO',photo='',alt='',phone='',button='',link='',icon='',layout=0,motion=0,pad=6,art=False)])
class Integration(unittest.TestCase):
    def test_session_and_transactions(self):
        with TemporaryDirectory() as tmp:
            folder=Path(tmp)
            for name in ('servidor.py','cofre.py','index.html','core.js','studio.js','entrega.js','paginas.js','studio22.js','guiado.js','arq.ico'):
                shutil.copy2(HERE/name,folder/name)
            proc=subprocess.Popen([sys.executable,str(folder/'servidor.py'),'--teste'])
            try:
                marker=folder/'teste-porta.txt'
                for _ in range(200):
                    if marker.exists() and marker.stat().st_size:break
                    if proc.poll() is not None:raise RuntimeError('Servidor encerrou')
                    time.sleep(.05)
                address=marker.read_text()
                split=urlsplit(address)
                base='http://'+split.netloc
                headers={'Origin':base,'X-Miranda':split.fragment,'Content-Type':'application/json'}
                token=''
                pw_a = 'senha' + '-sintetica-01'
                pw_b = 'senha' + '-sintetica-02'
                pw_port = 'senha' + '-portatil-01'
                pw_err = 'senha' + '-incorreta-01'
                def call(route,data=None,expected=200,extra=None):
                    req=Request(base+'/'+route,data=json.dumps(data if data is not None else {}).encode(),headers={**headers,'X-Session':token,**(extra or {})})
                    try:
                        with urlopen(req,timeout=20) as r: status=r.status;payload=r.read()
                    except HTTPError as r:
                        with r:status=r.code;payload=r.read()
                    self.assertEqual(status,expected,(route,payload[:200]))
                    return json.loads(payload)
                call('existem',expected=403,extra={'Origin':'https://example.invalid'})
                call('existem',expected=403,extra={'X-Miranda':'errado'})
                call('itens',expected=401)
                token=call('abrir',dict(name='treino-a',password=pw_a,create=True))['session']
                identifier=str(uuid4())
                row=dict(id=identifier,kind='Projeto',data=project(),rev=0)
                call('salvar',row)
                self.assertEqual(call('itens')[0]['rev'],1)
                call('salvar',row,expected=409)
                invalid=dict(id=str(uuid4()),kind='Projeto',rev=0,data={'version':2,'blocks':[{}]})
                valid={**row,'id':str(uuid4())}
                call('restaurar',[valid,invalid],expected=400)
                self.assertEqual(len(call('itens')),1)
                updated={**row,'rev':1,'data':{**row['data'],'name':'Alterado'}}
                call('salvar',updated)
                self.assertEqual(call('historico',{'id':identifier})[0]['name'],'Exemplo')
                copy=call('empacotar',dict(password=pw_port,data={'rows':[row]}))['payload']
                self.assertNotIn('SINTETICO_PRIVADO',copy)
                self.assertEqual(call('ler',dict(password=pw_port,payload=copy))['rows'][0]['id'],identifier)
                call('ler',dict(password=pw_err,payload=copy),expected=400)
                old=token
                call('bloquear')
                call('itens',expected=401)
                token=call('abrir',dict(name='treino-b',password=pw_b,create=True))['session']
                self.assertEqual(call('itens'),[])
                call('itens',expected=401,extra={'X-Session':old})
                self.assertTrue(all(b'SINTETICO_PRIVADO' not in p.read_bytes() for p in (folder/'Cofres').glob('*.sqlite3')))
                call('encerrar')
                self.assertEqual(proc.wait(timeout=15),0)
            finally:
                if proc.poll() is None:proc.terminate();proc.wait(timeout=10)
if __name__=='__main__':unittest.main()
