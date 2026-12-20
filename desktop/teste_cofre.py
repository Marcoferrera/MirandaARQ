"""Testes com dados sintéticos. Executar em Windows."""
from cofre import Vault, InvalidTag, portable, unpack
from tempfile import TemporaryDirectory
from pathlib import Path
import unittest, time

class TestVault(unittest.TestCase):
    def test_local(self):
        with TemporaryDirectory() as tmp:
            v=Vault(Path(tmp))
            password='exclusiva-para-o-teste'
            with self.assertRaises(ValueError):
                v.open('../fora',password,True)
            token=v.open('cliente-a',password,True)
            self.assertTrue(v.active(token))
            self.assertFalse(v.active('outra-sessao'))
            raw=v.save({'notes':'nota-privada'},'item')
            self.assertNotIn(b'nota-privada',raw)
            with self.assertRaises(InvalidTag):
                v.read(raw,'outro-item')
            v.deadline=time.monotonic()-1
            self.assertFalse(v.active(token))
            self.assertIsNone(v.key)
            with self.assertRaises(InvalidTag):
                v.open('cliente-a','uma-senha-incorreta',False)
            time.sleep(1.1)
            v.open('cliente-a',password,False)
            self.assertFalse(v.active(token))
            self.assertEqual(v.read(raw,'item')['notes'],'nota-privada')
            v.lock()
            v.open('cliente-b',password,True)
            with self.assertRaises(InvalidTag):
                v.read(raw,'item')
    def test_backup(self):
        password='outra-senha-de-teste'
        obj={'name':'modelo teste','notes':'privadas'}
        copy=portable(password,obj)
        self.assertEqual(unpack(password,copy),obj)
        with self.assertRaises(InvalidTag):
            unpack('senha-incorreta',copy)
        with self.assertRaises(InvalidTag):
            unpack(password,copy[:35]+('a' if copy[35]!='a' else 'b')+copy[36:])

if __name__=='__main__':
    unittest.main()
