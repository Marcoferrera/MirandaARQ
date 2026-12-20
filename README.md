# MirandaARQ Studio 2.2.0-rc.3

> **Terceira candidata à versão 2.2.0.** Esta branch é para testes. A [2.1 RC3](https://github.com/Marcoferrera/MirandaARQ/releases/tag/v2.1.0-rc.3) continua disponível. O documento de arquitetura descreve a base 2.2.0.

<img src="desktop/arq.png" alt="M ARQ Studio" width="96">

Editor local para Windows x64 com tutorial em português, projetos de até 20 páginas, caderno privado e um cofre por cliente. O editor funciona sem IA. A publicação é manual.

[Plano de estabilização e instruções RC3](docs/ESTABILIZACAO-2.2.0.md) · [Manual ilustrado RC2](docs/MirandaARQ-Manual-2.2.0-rc.2.pdf) · [Arquitetura](docs/MirandaARQ-Arquitetura-2.2.0.pdf) · [Compilar e testar](desktop/README.md)

![Editor 2.2 com estrutura, prévia e painel de edição](docs/desktop-2.2.png)

## Primeiro acesso

No pacote Desktop, extraia o ZIP, execute Instalar-MirandaARQ.exe e abra MirandaARQ Studio 2.2 pelo menu Iniciar. Crie um cofre de treino e clique em Criar site guiado. Para desenvolvimento, use a pasta desktop e siga [as instruções do ambiente](desktop/README.md).

## Privacidade

Preserve o código e a senha do cofre. Use Arquivo → Dados para gerar cópias portáteis protegidas. O arquivo .arq deve ficar privado. A versão não recupera senhas esquecidas. O código do cofre e alguns metadados no SQLite são visíveis. Revise o conteúdo que será publicado.

## Compatibilidade

A [execução Windows da RC3](https://github.com/Marcoferrera/MirandaARQ/actions/runs/50186535029) passou nos testes do Chrome, Edge, EXE e instalador temporário. Confira as [evidências e limites](docs/ESTABILIZACAO-2.2.0.md): a aceitação em PC real permanece pendente. O instalador é distribuído sem assinatura digital. A edição Web 1.0 na raiz e a documentação 2.1 são históricas e não oferecem os novos cofres. Consulte [o histórico](CHANGELOG.md).

## Qual edição usar?

| Edição | Quando usar | Onde começar |
| --- | --- | --- |
| **Desktop 2.2 RC3 · candidata** | Testar cofres e tutorial com dados fictícios. | [Compilar e testar](desktop/README.md) |
| **Desktop 2.1 RC3 · Windows · pré-lançamento atual** | Criar um site com até 20 páginas, reabrir projetos e preparar a entrega. | [Baixar o instalador e o manual](https://github.com/Marcoferrera/MirandaARQ/releases/tag/v2.1.0-rc.3) · [Guia 2.1](docs/GUIA.md) |
| **Portátil 1.0 RC1 · edição anterior** | Experimentar uma página estática, sem instalar. Requer um navegador com armazenamento local permitido. | [Baixar o HTML portátil](https://github.com/Marcoferrera/MirandaARQ/raw/refs/heads/main/MirandaARQ.html) · [Guia da edição anterior](docs/WEB.md) |
| **Servidor local 1.0 RC1 · edição anterior** | Reabrir um projeto que usava SQLite no editor de página única. | [Guia da versão 1.0 com SQLite](docs/WEB.md#trabalhe-com-sqlite) |

## O que o Desktop gera

| Saída | Finalidade |
| --- | --- |
| HTML, CSS e ZIP do site | Hospedagem estática com navegação entre páginas |
| Visualizador e entrega completa | Revisão de páginas e anotações do cliente |
| Projeto Astro | Código editável para compilação com Node.js |
| Pacote Pages | Publicação estática com página 404 e cabeçalhos |
| Catálogo D1 opcional | Consulta de ofertas públicas por uma função de leitura |
| React e Next.js | Componentes da página ativa para projetos já configurados |

O botão abre uma conversa no WhatsApp. O envio depende do visitante. Login, pagamentos e armazenamento de pedidos ficam fora do escopo. O fiscal mede quatro larguras e sinaliza problemas, mas ainda é preciso revisar teclado, contraste, contatos e dispositivos reais.
