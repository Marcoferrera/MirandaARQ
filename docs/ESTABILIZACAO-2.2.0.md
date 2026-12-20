# MirandaARQ Studio 2.2.0-rc.3

Candidata de estabilização iniciada em 17/12/2026 a partir da RC2 (commit `96117916dced64fc1c40887eb39cebb6b035a525`). A RC2, a 2.1 RC3 e a edição portátil continuam preservadas. Formato do cofre, chaves, arquivos portáteis ARQ22 e diretório de instalação 2.2 permanecem compatíveis. O núcleo de geração e as regras existentes foram reaproveitados. Não houve publicação de site nem ampliação do escopo para projetos backend genéricos.

## O que mudou

- Jornada guiada aceita rascunho sem número autorizado. O contato ausente gera erro no Fiscal; o visualizador de aprovação continua bloqueado até corrigi-lo.
- Fiscal usa a mesma medição de layout e geração que o ZIP. Indica página, seção, gravidade, motivo e ação. Em zero alertas, orienta os próximos passos, contato, conferência no celular/teclado, exportação e armazenamento privado.
- Tutor local inclui exemplos de preenchimento, contexto da seção, pesquisa de termos, diferenças entre site estático, serviço receptor, backend, autenticação e persistência. Perguntas sem correspondência recebem fallback explícito. A base permanece finita.
- Código do site permite escolher arquivo gerado dos pacotes estático, Pages e Astro, ver a linguagem e copiar. React e Next.js continuam componentes de uma página, para projetos externos já preparados.
- Visualizador multipágina mostra a navegação real; links externos ficam no modo de revisão, sem abrir o WhatsApp por engano. Teste o destino no HTML final.
- Fiscal verifica a decodificação das imagens, presença de viewport, quantidade de h1, contraste da paleta e quatro larguras. ZIP Pages compara duas gerações e inclui SHA-256 no laudo privado. Não certifica segurança, permissão, qualidade editorial, funcionamento externo ou acessibilidade completa.
- Cofre e API: validação da estrutura antes de gravar, rejeição de conflito, restauração transacional, limpeza de temporário, limite da cópia restaurável, identificação de sessão, bloqueio. O editor aguarda a gravação antes de trocar de projeto, serializa trocas/importações rápidas e oferece nova tentativa em falha de gravação.
- A revisão de privacidade inclui links locais, credenciais na URL e referências privadas. Não substitui revisão humana, autorização de conteúdo nem avaliação de segurança.
- Instalador preserva dados, reserva o mesmo mutex do app e solicita execução como usuário atual, sem elevação por padrão. O pacote inclui instruções e hashes; os binários serão não assinados enquanto não houver assinatura válida.

## Validação

Em ambiente Linux com Chromium, Python 3.12 e Node 24 e cópia descartável com DPAPI simulada (a versão distribuída mantém DPAPI real do Windows):

- Suíte original RC2 e suíte RC3 do editor com dados sintéticos: criação guiada, projeto, modelos, salvar/reabrir, tutorial, copiar código, visualizador, exportação estática, isolamento de cofre e bloqueio.
- Testes de API/SQLite: requisição sem autorização, conflito, lote inválido com rollback, histórico, cópia portátil, senha incorreta, sessão anterior e separação entre cofres.
- Suíte do cofre: cifra autenticada AES-GCM, senha incorreta, sessão expirada, adulteração de cópia e isolamento. DPAPI real **não** foi examinada no Linux.
- Astro: exportador atualizado para 7.5.2 após auditoria da versão anterior. Compilação local de três páginas e navegação; D1: SQL em SQLite e API/requisições simuladas; WhatsApp: inspeção do endereço com navegação interceptada.
- A execução não enviou mensagem, não publicou site, não usou dados reais e não instalou no PC de Marcos.

### Windows - execução registrada em 17/12/2026

- [Execução completa bem-sucedida (GitHub Actions)](https://github.com/Marcoferrera/MirandaARQ/actions/runs/50186535029).
- Commit de código testado: `5fbd613b78e0c31a45e6b19718a6388ce77f190f`.
- Windows hospedado no GitHub, Python 3.14, Node 24: testes do cofre com DPAPI real, API local, editor Chrome, SQL/API D1 simulados, Astro 7.5.2, navegação, geração Windows x64 com PyInstaller, suíte no executável, instalador temporário e compatibilidade Edge passaram.
- A primeira tentativa encontrou uma corrida na importação consecutiva em Windows. A correção serializou as trocas, adicionou regressão, e a segunda execução concluiu todas as etapas.
- Ensaio adicional local: exportação .arq a partir do código RC2 e restauração na RC3 com dados sintéticos; nomes, três páginas e nota privada preservados, revisão manual reiniciada. O ensaio usou DPAPI simulada apenas no Linux. Os cofres reais do Windows de Marcos não foram acessados.
- ZIP produzido e baixado, com CRC dos arquivos e SHA-256 verificados localmente. [Pacote na execução do GitHub](https://github.com/Marcoferrera/MirandaARQ/actions/runs/50186535029/artifacts/17176349707) (artefato disponível até 24/12/2026; login pode ser exigido). A cópia do instalador e do pacote não possui assinatura digital.

| Arquivo | SHA-256 |
| --- | --- |
| MirandaARQ-Desktop-2.2.0-rc.3-Windows-x64.zip | `074372147582fc4329186ac76de58fbdfe6ab4d0dd47bf3624780cbd141ee9bf` |
| Instalar-MirandaARQ.exe | `ad0b39fa217d5099d651df270c7ed05f1ed237e296ace3e360d1ee3f7a98075c` |

O instalador foi testado em pasta temporária para instalar, atualizar, recusar operação concorrente e remover mantendo os dados sintéticos. A abertura automatizada do EXE passou. A instalação habitual no menu Iniciar de um PC real, a migração de cofres reais e a homologação em celular físico ainda dependem de ensaio de aceitação.

## Critérios para promover a versão 2.2.0 estável

| Critério | Condição |
| --- | --- |
| Regressões automatizadas | Concluído no commit acima. Acompanhe novos commits. |
| Windows | Build, EXE e teste de instalador em pasta temporária concluídos. Pendente instalação habitual e abertura via menu Iniciar em PC/VM limpa. |
| Migração e dados | Concluída restauração sintética RC2 → RC3. Pendente validar backup e retorno de cópias dos projetos reais do usuário. |
| Uso por iniciante | Fluxo automatizado concluído; falta ensaio de aceitação do usuário. |
| Contato e celular | Conferir destinatário real autorizado, teclado, zoom e dispositivo físico. |
| Cloudflare | Ensaio manual após autorização, usando conteúdo de teste aprovado. Um ZIP válido não garante implantação ou domínio. |
| Segurança e procedência | Documentar riscos residuais, SHA-256, permissões, assinatura ou ausência e limites de proteção. |

## Primeiro piloto

Crie cofre com código neutro; escolha Criar site guiado e preencha a atividade, oferta e região aprovada. O planejamento fica separado do conteúdo público. Se não tiver telefone real autorizado, marque rascunho. Selecione uma página ou três páginas, identidade e confira a prévia. Edite os campos, publique somente material aprovado. Use Arquivo → Salvar editável, Fiscal e Entrega e publicação. Não envie arquivo .arq, laudo, banco de dados ou cópias privadas à hospedagem.

No Pages, o envio direto do painel aceita pasta ou ZIP com os arquivos de site na raiz. A documentação oficial atualizada em 30/11/2026 permite o envio manual e informa que projeto Direct Upload não muda posteriormente para integração Git. Workers Static Assets também é recomendado pela documentação para novos projetos de CLI; o exportador Pages existente permanece compatível. O limite de arquivo estático do Pages é de 25 MiB. O catálogo D1 utiliza implantação separada com função e vínculo DB; não inclua SQL ou código servidor em public.

- [Cloudflare Pages — Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [Limites do Pages](https://developers.cloudflare.com/pages/platform/limits/)
- [Vínculos de funções](https://developers.cloudflare.com/pages/functions/bindings/)

## Limitações restantes

Nenhuma publicação foi testada em conta real. O Fiscal não audita backend/banco de produção. O visualizador indica o destino; exige teste manual da navegação externa. O código do cofre e metadados locais continuam visíveis. O backup portátil não inclui histórico automático e progresso do tutorial. Software malicioso executado na mesma conta ou sessão desbloqueada pode acessar dados. A criação de site offline depende do navegador e do sistema local; Astro requer ambiente Node separado. O audit do projeto Astro de teste (17/12/2026) passou de 8 alertas (incluindo críticos e altos) para 4 moderados transitivos em css-what/svgo; nenhum alto/crítico reportado após atualizar. Não foi aplicado override de versão incompatível; revise dependências ao compilar outros projetos. O ZIP HTML estático não inclui essas dependências. A edição Windows ainda não possui assinatura digital. O manual RC2 e a arquitetura anterior continuam úteis, mas os passos específicos desta candidata estão neste documento e em LEIA-ME-WINDOWS.txt.
