# MirandaARQ Studio 2.2.0-rc.3 para Windows x64

> **Terceira candidata à versão 2.2.0.** Esta branch é para testes. A [2.1 RC3](https://github.com/Marcoferrera/MirandaARQ/releases/tag/v2.1.0-rc.3) continua disponível. O documento de arquitetura descreve a base 2.2.0.

Use um código neutro por cliente e uma senha exclusiva. Os cofres ficam em Cofres, junto ao executável instalado. As cópias portáteis .arq usam uma senha própria. Não publique dados de clientes.

## Desenvolvimento e testes

No Windows 11 com Python 3.14 x64, Chrome, Node.js 22 ou 24 e compilador do .NET Framework, execute na pasta desktop em PowerShell.

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe servidor.py
~~~

Feche o editor. O teste abre um perfil descartável do Chrome e usa apenas dados sintéticos.

~~~powershell
.\.venv\Scripts\python.exe teste_cofre.py
.\.venv\Scripts\python.exe teste_api.py
.\.venv\Scripts\python.exe teste.py --sample
.\.venv\Scripts\python.exe -m PyInstaller --noconfirm MirandaARQ.spec
.\package.ps1
.\.venv\Scripts\python.exe teste.py --exe --sample
node d1.mjs
Set-Location checkAstro
npm install
npm run build
Set-Location ..
.\.venv\Scripts\python.exe validate.py
~~~

O teste --sample gera checkD1 e checkAstro. O teste do D1 usa SQLite em memória. A validação do catálogo intercepta as requisições em navegador. A opção --edge tenta uma segunda execução no Edge. Para gerar as imagens do manual, use preview no teste e instale Pillow.

## Estrutura

- servidor.py recebe requisições locais e controla as transações.
- cofre.py cifra e autentica o conteúdo dos registros.
- index.html contém a interface, o editor, a serialização e o tutorial.
- guiado.js cria as páginas a partir do questionário, aplica estilos e organiza a aprovação.
- studio22.js integra o acesso, o caderno, o tutor, o controle de entregas e as cópias.
- core.js e studio.js geram o site e fazem verificações.
- paginas.js e entrega.js organizam páginas, catálogo e publicação.
- marca.ps1 recria arq.ico e arq.png no Windows.
- MirandaARQ.spec e Setup.cs definem o executável e o instalador.

O código do cofre e alguns metadados ficam visíveis no disco. Não renomeie os arquivos. Para mudar de PC ou conta do Windows use a cópia .arq. Não use dados confidenciais antes da validação apropriada ao risco.

O script package.ps1 testa o instalador em pasta temporária e gera ZIP e SHA-256 em build/release. Veja LEIA-ME-WINDOWS.txt e docs/ESTABILIZACAO-2.2.0.md. A execução automatizada Windows do commit candidato passou. A condição de candidata permanece até validar a instalação habitual e a aceitação no ambiente de uso.
