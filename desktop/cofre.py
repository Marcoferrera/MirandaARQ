"""Um banco por cofre. O Windows protege a chave já cifrada com a senha."""
import os, time, re, secrets, json, base64, sqlite3, threading, ctypes as ct
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt
from cryptography.exceptions import InvalidTag

class Blob(ct.Structure):
    _fields_=[('size',ct.c_uint32),('ptr',ct.c_void_p)]

def windows(raw,opening=False):
    buf=ct.create_string_buffer(raw)
    src=Blob(len(raw),ct.addressof(buf))
    dst=Blob()
    fn=ct.windll.crypt32.CryptUnprotectData if opening else ct.windll.crypt32.CryptProtectData
    if not fn(ct.byref(src),None,None,None,None,1,ct.byref(dst)):
        raise ValueError('Perfil do Windows incompatível')
    try:
        return ct.string_at(dst.ptr,dst.size)
    finally:
        ct.windll.kernel32.LocalFree(ct.c_void_p(dst.ptr))

def derive(password,salt):
    if not isinstance(password,str) or not 12<=len(password)<=256:
        raise ValueError
    return Scrypt(salt=salt,length=32,n=2**17,r=8,p=1).derive(password.encode())

def seal(key,data,label):
    nonce=os.urandom(12)
    return nonce+AESGCM(key).encrypt(nonce,data,label.encode())

def unseal(key,data,label):
    return AESGCM(key).decrypt(data[:12],data[12:],label.encode())

def portable(password,data):
    salt=os.urandom(16)
    return base64.b64encode(salt+seal(derive(password,salt),json.dumps(data).encode(),'ARQ22')).decode()

def unpack(password,text):
    data=base64.b64decode(text,validate=True)
    return json.loads(unseal(derive(password,data[:16]),data[16:],'ARQ22'))

class Vault:
    def __init__(self,folder):
        self.folder=folder
        folder.mkdir(parents=True,exist_ok=True)
        self.guard=threading.RLock()
        self.fail_until=0
        self.lock()
    def lock(self):
        self.key=self.session=self.path=None
        self.deadline=0
    def active(self,token):
        if time.monotonic()>=self.deadline:
            self.lock()
        return bool(self.session and isinstance(token,str) and token.isascii() and secrets.compare_digest(self.session,token))
    def open(self,name,password,create):
        self.active('')
        if self.key or time.monotonic()<self.fail_until or not re.fullmatch('[a-z0-9_-]{1,35}',name):
            raise ValueError
        path=self.folder/('v-'+name+'.sqlite3')
        if create==path.exists():
            raise ValueError
        self.fail_until=time.monotonic()+1
        if create:
            salt=os.urandom(16)
            key=os.urandom(32)
            wrapped=windows(seal(derive(password,salt),key,name))
            tmp=path.with_suffix('.'+secrets.token_hex(8)+'.tmp')
            db=sqlite3.connect(tmp)
            try:
                with db:
                    db.execute('CREATE TABLE vault(salt BLOB, wrapped BLOB)')
                    db.execute('INSERT INTO vault VALUES(?,?)',(salt,wrapped))
                    db.execute('CREATE TABLE items(id TEXT PRIMARY KEY,kind TEXT,stamp INTEGER,data BLOB,rev INTEGER)')
                    db.execute('CREATE TABLE curso(id TEXT PRIMARY KEY,progress BLOB)')
                    db.execute('CREATE TABLE history(id TEXT,rev INTEGER,data BLOB, PRIMARY KEY(id,rev))')
            except BaseException:
                db.close()
                tmp.unlink(missing_ok=True)
                raise
            finally:
                db.close()
            try:
                tmp.rename(path)
            except OSError:
                tmp.unlink(missing_ok=True)
                raise
        else:
            db=sqlite3.connect(path)
            try:
                salt,wrapped=db.execute('SELECT salt,wrapped FROM vault').fetchone()
                key=unseal(derive(password,salt),windows(wrapped,True),name)
            finally:
                db.close()
        self.key,self.path=key,path
        self.session=secrets.token_hex(32)
        self.deadline=time.monotonic()+900
        self.fail_until=0
        return self.session
    def save(self,data,label):
        return seal(self.key,json.dumps(data,ensure_ascii=False).encode(),label)
    def read(self,data,label):
        return json.loads(unseal(self.key,data,label))
