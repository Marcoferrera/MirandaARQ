# MirandaARQ Studio 2.2.0-rc.2 · Windows x64

> **Segunda candidata à versão 2.2.0.** Esta branch é para testes. A [2.1 RC3](https://github.com/Marcoferrera/MirandaARQ/releases/tag/v2.1.0-rc.3) continua disponível. O documento de arquitetura descreve a base 2.2.0.

Editor local para criar sites multipágina com orientação em português e sem integração com IA.

## Comece aqui

1. Para testar pelo código, siga [as instruções de compilação](../desktop/README.md). Se receber o pacote Windows da RC2, extraia todos os arquivos.
2. Confira o SHA-256. O instalador não possui assinatura digital.
3. Execute Instalar-MirandaARQ.exe e escolha Instalar ou atualizar.
4. No menu Iniciar, abra MirandaARQ Studio 2.2. Use o Chrome.
5. Escolha Criar cofre. Use um código neutro como treino-01. Guarde o código e a senha. Não existe recuperação de senha.
6. Clique em Criar site guiado. Preencha o plano privado e o conteúdo público em telas separadas.
7. Escolha uma ou três páginas, selecione um estilo e confira o número antes de criar. Para apresentar o site, use Revisar para aprovação.
8. Abra Arquivo para importar, salvar um editável, acessar Dados ou encerrar.

## Mudanças da RC2

- Caderno → Criar site com este plano copia o planejamento para um projeto novo no mesmo cofre. Revise os campos públicos separadamente. As respostas do assistente só são salvas ao concluir.
- Modelos comerciais → Aplicar estilo preserva o trabalho. Abrir exemplo cria outro projeto com conteúdo fictício.
- Renomear a marca atualiza os textos comuns e metadados das páginas. Confira à parte links, HTML personalizado e imagens.
- Etapas com verificação automática exigem preenchimento para concluir. Pular mantém a etapa pendente.
- O assistente atende números brasileiros. Para outros formatos use o editor livre. A aprovação do cliente continua manual.

## Novidades

- Cofres por cliente com proteção vinculada à senha e ao perfil do Windows.
- Cópias portáteis .arq protegidas por senha. Em Arquivo → Dados, faça o backup de cada cofre separadamente.
- Caderno privado, foco visual no editor e tutor local com três níveis nos novos artigos.
- Projetos permite reaproveitar apenas o design. Levar design gera um JSON neutro para outro cofre.
- Revisão de privacidade antes de baixar arquivos públicos. O pedido passa a ser escrito diretamente no WhatsApp.
- Ícone M ARQ Studio no editor, no aplicativo e no instalador.

## Migração

A instalação fica em %LOCALAPPDATA%\MirandaARQ-Studio22. A RC3 permanece separada. Use Salvar editável na versão antiga. Na nova, abra o cofre correto e importe o JSON. Confirme as páginas e salve um .arq. Nunca envie bancos, backups ou projetos editáveis à hospedagem. Ao remover o aplicativo, o instalador preserva os dados.

## Limites conhecidos

O código do cofre e metadados do banco permanecem visíveis. Use códigos sem identificação pessoal. Valide a restauração antes de trocar de PC. A automação do Edge não abriu neste ambiente. O catálogo D1 foi simulado, sem publicação em conta real. O fiscal exige revisão humana. A validação não substitui uma auditoria independente. Comece por dados fictícios.
