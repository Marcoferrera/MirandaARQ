const launchKey=location.hash.slice(1)||sessionStorage.getItem('launch')
if(launchKey)sessionStorage.setItem('launch',launchKey)
history.replaceState(null,'','/')
let session='',lastActivity=Date.now(),lastPing=0,locking=false
const gate=document.createElement('dialog')
gate.id='gate'
document.body.append(gate)
gate.oncancel=e=>e.preventDefault()
gate.innerHTML='<img src="/favicon.ico" width="72" alt="M ARQ Studio"><h2>MirandaARQ Studio <small>2.2 RC3</small></h2><p>Um cofre por cliente. Use um código sem dados pessoais. Anote o código e guarde a senha em local seguro.</p><form autocomplete="off" id="login"><label>Ação<select id="mode"><option value="open">Abrir cofre</option><option value="new">Criar cofre</option></select></label><label>Código do cofre<input id="alias22" required pattern="[a-z0-9_\\-]{1,35}" placeholder="ex. treino-01"></label><label>Senha de 12 a 256 caracteres<input type="password" id="pass22" maxlength="256" minlength="12" required autocomplete="off"></label><label hidden id="repeatLabel">Confirme a senha<input type="password" id="repeat22" autocomplete="new-password"></label><p id="gateError" role="alert" class="warn"></p><button class="primary" style="width:100%">Continuar</button></form><button id="quit22">Encerrar</button><small> Sem recuperação de senha. Backup em Arquivo → Dados.</small>'
gate.showModal()
addEventListener('visibilitychange',()=>{if(session&&!document.hidden&&Date.now()-lastActivity>=900000)lockNow()})
$('#quit22').onclick=async()=>{await api('encerrar');gate.textContent='Encerrado. Pode fechar a janela.'}
api('existem').then(x=>{if(!x.yes&&!$('#alias22').value){$('#mode').value='new';$('#mode').onchange()}}).catch(()=>{})
$('#repeatLabel').hidden=$('#mode').value!=='new'
$('#mode').onchange=()=>{$('#repeatLabel').hidden=$('#mode').value!=='new'}
$('#login').onsubmit=async e=>{
 e.preventDefault()
 const name=$('#alias22').value,password=$('#pass22').value,create=$('#mode').value==='new'
 if(create&&password!==$('#repeat22').value)return $('#gateError').textContent='As senhas são diferentes.'
 $('#login button').disabled=true
 try{
  session=(await api('abrir',{name,password,create})).session
  lastActivity=Date.now()
  gate.close();gate.replaceChildren()
  $('header').inert=false
  $('#vaultLabel').textContent=name
  await start();fit()
 }catch{
  if(!session){$('#gateError').textContent=create?'Use outro código ou tente novamente em instantes.':'Confira o código, a senha e a conta do Windows. Tente novamente em instantes.';$('#login button').disabled=false}
 }
}
async function lockNow(manual=false){
 if(locking||!session)return
 document.activeElement?.blur()
 if(manual===true){await queue;if(failed)return alert('Não foi possível salvar. Use Arquivo → Salvar editável antes de bloquear.')}
 locking=true
 document.body.style.visibility='hidden';markTarget(null)
 modal.close()
 await queue;await courseQueue
 try{await api('bloquear')}finally{failed=false;location.reload()}
}
for(const type of ['pointerdown','keydown','input','wheel','pointermove'])addEventListener(type,e=>{
 if(!session||!e.isTrusted||locking)return
 if(Date.now()-lastActivity>=900000)return lockNow()
 lastActivity=Date.now()
 if(lastActivity-lastPing>15000){lastPing=lastActivity;api('ativo').catch(lockNow)}
},{passive:true})
setInterval(()=>{if(session&&Date.now()-lastActivity>=900000)lockNow()},1000)
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
addEventListener('pagehide',()=>{if(session&&!locking)fetch('/bloquear',{method:'POST',keepalive:true,headers:{'X-Miranda':launchKey,'X-Session':session},body:'{}'}).catch(()=>{})})
function copyDialog(read,action){
 show('<h2>'+(read?'Restaurar cópia':'Criar cópia protegida')+'</h2><p>O arquivo .arq inclui dados privados. Guarde a senha separadamente. A restauração cria novos projetos no cofre atual.</p><form id="copyForm"><label>Senha do arquivo · mínimo 12 caracteres<input type="password" required minlength="12" maxlength="256" autocomplete="new-password"></label>'+(read?'':'<label>Confirme a senha<input type="password" required autocomplete="new-password"></label>')+'<button class="primary">Continuar</button><p role="alert" id="copyError"></p></form>')
 $('#copyForm').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target,[a,b]=form.querySelectorAll('input')
  if(b&&b.value!==a.value)return $('#copyError').textContent='Senhas diferentes.'
  form.querySelector('button').disabled=true
  try{await action(a.value);if(form.isConnected)modal.close()}
  catch{if(form.isConnected){$('#copyError').textContent='Confira senha, arquivo e tamanho. Se necessário, salve um projeto por vez.';form.querySelector('button').disabled=false}}
 }
}
function protectCopy(all){
 copyDialog(false,async password=>{
  await queue
  if(all&&failed)throw Error()
  const rows=all?await api('itens'):[{kind:'Projeto',data:p}]
  const {payload}=await api('empacotar',{password,data:{format:'ARQ22',rows}})
  saveFile(all?'cofre.arq':'projeto.arq',payload)
 })
}
function readCopy(payload){
 $('#pick').value=''
 copyDialog(true,async password=>{
  const data=await api('ler',{password,payload})
  if(data.format!=='ARQ22'||!data.rows.length)throw Error()
  const rows=data.rows.map(r=>{let o=normalize(r.data);o.checked=[];return {data:o,id:o.id,kind:r.kind}})
  await api('restaurar',rows)
  await library()
 })
}
function designOnly(i,transfer=false){
 const src=normalize(records[i].data),model=fresh()
 Object.assign(model,{name:'Novo projeto',font:src.font,ink:src.ink,bg:src.bg,accent:src.accent})
 let pages=sheets(src).map((page,n)=>({order:n,slug:page.slug==='index'?'index':'pagina-'+n,label:page.slug==='index'?'Início':'Página '+(n+1),seo:'',description:'',blocks:page.blocks.map(b=>({...make(b.type),layout:b.layout,pad:b.pad,motion:b.motion,icon:b.icon}))}))
 Object.assign(model,pages.find(a=>a.slug==='index'),{others:pages.filter(a=>a.slug!=='index')})
 if(transfer)return saveFile('design-neutro.json',JSON.stringify(model))
 return switchTo(model)
}
const fields22={goal:'Objetivo',audience:'Público',region:'Região',action:'Ação principal',style:'Identidade visual',refs:'Referências',todo:'Pendências',notes:'Notas privadas'}
function cleanBook(o){return Object.fromEntries(Object.keys(fields22).map(k=>[k,typeof o?.[k]==='string'?o[k]:'']))}
function bookReady(){return ['goal','audience','region','action'].every(k=>p.book?.[k]?.trim())}
function notebook(target='goal'){
 const book=cleanBook(p.book)
 show('<small>PRIVADO • '+E(p.name)+'</small><h2>Caderno do projeto</h2><p>Os quatro primeiros campos orientam a etapa 1. As notas ficam fora do site. Não guarde senhas aqui.</p><div class="pairs">'+Object.entries(fields22).map(([k,label],i)=>'<label>'+label+(i<4?' *':'')+'<textarea id="nb-'+k+'" data-note="'+k+'" rows="'+(i>5?4:2)+'">'+E(book[k])+'</textarea></label>').join('')+'</div><details><summary>Ver exemplo e entender por quê</summary>Uma oficina quer receber orçamentos de motoristas de Barretos pelo WhatsApp. Use o objetivo para escrever a capa e a ação para escolher o botão.</details><button class="primary" id="finishNotes">Voltar ao editor</button> <span role="status" id="savedNote"></span>')
 for(const el of document.querySelectorAll('[data-note]'))el.oninput=async()=>{
  p={...p,book:{...p.book,[el.dataset.note]:el.value}}
  const status=$('#savedNote')
  status.textContent='Salvando…';lessonCheck();await persist()
  status.textContent=failed?'Falha ao salvar. Guarde um .arq.':pending?'Salvando…':'Salvo no cofre'
 }
 $('#finishNotes').insertAdjacentHTML('afterend','<button id="fromNotes">Criar site com este plano</button>')
 $('#fromNotes').onclick=async()=>{await queue;if(!failed)guided(true)}
 $('#finishNotes').onclick=async()=>{await queue;if(!failed)modal.close()}
 $('#nb-'+target).focus()
}
function place(i){return i===0?'No caderno':i===1?'Pasta privada e caderno':[20,21,23,24,25].includes(i)?'Editor e fora do app':'No editor'}
Object.assign(lessons[0],{2:'Clique em Abrir caderno. Preencha Objetivo, Público, Região e Ação principal. Volte ao editor e clique em Feito.',3:'Exemplo • A oficina quer receber pedidos de motoristas de Barretos pelo WhatsApp.',6:bookReady,7:'Abrir caderno',8:()=>notebook()})
Object.assign(lessons[1],{7:'Anotar pendências',8:()=>notebook('todo')})
lessons[3][2]='Em Nome do projeto, digite a marca pública. Em Cliente e SEO, use Cliente para sua referência privada.'
lessons[3][3]='<button onclick="markTarget(document.getElementById(&quot;brand&quot;))">Nome público</button> <button onclick="markTarget(document.querySelector(&quot;[data-field=client]&quot;))">Cliente privado</button>'
lessons[22][7]='Mostrar seções';lessons[22][8]=()=>markTarget($('#layers'))
lessons[24][7]='Revisar entrega';lessons[24][8]=()=>launchDesk()
function markTarget(el){
 document.querySelectorAll('.spot').forEach(a=>a.classList.remove('spot'))
 $('#hint22')?.remove()
 if(!el)return
 for(let a=el;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true
 el.classList.add('spot')
 el.scrollIntoView({block:'center',inline:'nearest'})
 if(!el.matches('input,button,select,textarea'))el.tabIndex=-1
 el.focus({preventScroll:true})
 const hint=document.createElement('div'),r=el.getBoundingClientRect()
 hint.id='hint22';hint.setAttribute('role','status')
 hint.textContent=(el.closest('label')?.firstChild?.textContent||'Área selecionada')+' · Esc para sair'
 hint.style.left=Math.max(4,Math.min(innerWidth-275,r.left))+'px'
 hint.style.top=(r.bottom+45<innerHeight?r.bottom+8:r.top-39)+'px'
 document.body.append(hint)
 setTimeout(()=>hint.remove(),4500)
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open){markTarget(null);$('#lessonAction')?.focus()}})

// Todos os downloads públicos passam por aqui. Os ZIPs do editor usam armazenamento sem compressão.
function risks(text){
 const warnings=new Set(),links=new Set()
 for(const page of sheets())if(sampleBrands({...p,...page}).length)warnings.add('Há uma marca de exemplo em '+page.label+'. Revise títulos, descrição e conteúdo.')
 const numbers=[...new Set(sheets().flatMap(x=>x.blocks.filter(b=>b.type==='Contato'&&validPhone(b)).map(phone)))]
 if(numbers.length>1||numbers.some(n=>p.approvedPhone&&p.approvedPhone!==n))warnings.add('WhatsApp divergente. Em Páginas, aplique o número autorizado a todos os contatos.')
 for(const match of text.matchAll(/wa\.me\/(\d+)/gi))if(p.approvedPhone&&match[1]!==p.approvedPhone)warnings.add('Destino diferente do WhatsApp de referência.')
 for(const m of text.matchAll(/data:image\/webp;base64,([a-zA-Z0-9+/=]+)/g)){
  try{
   const bytes=atob(m[1])
   if(bytes.slice(0,4)!=='RIFF'||bytes.slice(8,12)!=='WEBP')throw Error()
   let i=12
   while(i+8<=bytes.length){
    const chunk=bytes.slice(i,i+4),size=new DataView(Uint8Array.from(bytes.slice(i+4,i+8),x=>x.charCodeAt(0)).buffer).getUint32(0,true)
    if(['EXIF','XMP '].includes(chunk)||i+8+size>bytes.length)throw Error()
    i+=8+size+(size%2)
   }
  }catch{warnings.add('Foto com metadados ou formato inválido. Importe a imagem novamente no editor.')}
 }
 const raw=text.replace(/data:image\/webp;base64,[\w+/=]+/g,'')
 if(/-----BEGIN [\w ]*PRIVATE KEY|(?:senha|password|api[_-]?key|token|secret|chave[_-]?api)\s*["']?\s*[:=]\s*["']?[^\s"'<>]{4,}|(?:ghp_|github_pat_|sk-[a-z])[a-z0-9_-]{15,}|AKIA[A-Z0-9]{16}/i.test(raw))warnings.add('Possível credencial. Remova-a e avalie a troca da chave.')
 if(/(?:file:\/\/\/|[a-z]:\\(?:users|windows|documentos)\\|\/home\/[^/]+\/|<!--)/i.test(raw))warnings.add('Caminho local ou comentário interno.')
 if(/(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/.test(raw.replace(/wa\.me\/\d+/g,'')))warnings.add('Possível CPF ou número de 11 dígitos. Revise o texto e use código internacional para telefones.')
 for(const v of [p.client,p.book?.notes,p.book?.todo,p.book?.refs]){
  for(const line of (v||'').split('\n'))if(line.trim().length>=8&&[line.trim(),E(line.trim())].some(v=>raw.toLowerCase().includes(v.toLowerCase())))warnings.add('Texto idêntico a uma anotação ou referência privada. Separe o conteúdo interno.')
 }
 // Confira também o destino real de cada botão no modelo, independentemente
 // de escapes do HTML, da embalagem ZIP ou do componente JSX.
 for(const page of sheets())for(const [,href] of destinations(chooseSheet(p,page.slug))){
  try{
   const uri=new URL(href)
   if(uri.username||uri.password)warnings.add('O endereço contém credenciais. Remova usuário e senha do link.')
   if(['localhost','127.0.0.1','[::1]','0.0.0.0'].includes(uri.hostname.toLowerCase()))warnings.add('O destino é local. Substitua por um endereço público autorizado.')
  }catch{warnings.add('Endereço inválido. Corrija e teste o destino do botão.')}
 }
 for(const v of raw.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:https?:\/\/|tel:)[^\s"'<>\\)]+/gi)||[])links.add(v.slice(0,200))
 return {warnings:[...warnings],links:[...links]}
}
async function download(name,data){
 const snapshot=p,text=typeof data==='string'?data:await data.text()
 if(snapshot!==p||locking)return
 const {warnings,links}=risks(text)
 if(!warnings.length&&links.length>10&&!confirm('Confira também estes destinos adicionais antes de compartilhar.\n'+links.slice(10).join('\n')))return
 if(warnings.length)return alert('Entrega bloqueada\n'+warnings.join('\n'))
 const checklist='Cofre '+$('#vaultLabel').textContent+' • '+p.name+'\n'+name+'\n\n'+links.slice(0,10).join('\n')+(links.length>10?'\nOutros destinos • revise o código completo.':'')
 if(confirm(checklist+'\n\nConferiu os destinos, textos e fotos de todas as páginas? Confirme apenas com autorização para compartilhar.')&&Date.now()-lastActivity<900000&&!locking)saveFile(name,data)
}
const academy=[
 ['Planejamento • objetivo público briefing caderno','Abra Caderno e escreva o resultado antes de escolher o modelo.','A ação principal orienta a promessa da capa.','Compare o primeiro título e o destino do botão. O caderno fica no cofre.','#book'],
 ['HTML • título estrutura semântica h1','Em Estrutura, selecione Capa e escreva um título claro.','A capa gera o título principal. Seções usam subtítulos.','Confira em Código do bloco se a página tem um h1 e uma sequência lógica de h2.','#layers'],
 ['CSS • grid colunas layout responsivo celular','Selecione Capa e experimente Colunas. Confira a largura de 320 px.','Grid distribui áreas. Flexbox alinha itens que podem mudar de linha.','Revise larguras fixas, min-width e media queries no CSS do site. Use o Fiscal para medir o excesso.','#custom'],
 ['WhatsApp • zap contato telefone botão não funciona','Abra Contato e informe país, DDD e número. Teste o HTML exportado.','O número precisa pertencer ao cliente. A prévia isolada limita a navegação.','Confira o href wa.me no código. Evite pedidos, documentos ou nomes em parâmetros da URL.','Contato'],
 ['JavaScript • eventos ação clique','Confira o destino do botão antes de adicionar código.','O link HTML padrão funciona sem um manipulador de clique.','Em projeto externo, use addEventListener e inspecione o console. O editor limita scripts importados.','#layers'],
 ['SEO • buscadores resultados título descrição','Abra Cliente e SEO e escreva um resumo da página.','Use títulos próprios para cada página e explique a região atendida.','Confira title, meta description, canonical e sitemap no pacote final. Indexação depende do mecanismo de busca.','[data-field=seo]'],
 ['Acessibilidade • contraste teclado leitor de tela','Navegue com Tab, confira o foco e descreva as imagens.','Não dependa da cor. Confira contraste do texto comum e tamanho dos botões.','Teste com leitor de tela e zoom. A verificação automática de cores não cobre todos os estados.','#colors'],
 ['Imagem • foto lenta peso desempenho','Reduza o tamanho da imagem e descreva o conteúdo em Imagem e ícone.','Fotos grandes aumentam o HTML porque são incorporadas.','O editor reprocessa uploads em WebP. Confira a autoria, o arquivo final e os metadados antes de publicar.','#picture'],
 ['Astro • build npm dist','Extraia Projeto Astro em uma pasta separada.','Use Node 24 atualizado. Instale as dependências do projeto com npm install e execute npm run build.','Confira as páginas geradas em dist. Faça o teste local antes de enviar somente a saída estática.','export'],
 ['React Next.js • componentes frontend','Exporte a página ativa para um projeto existente.','Um componente precisa de um projeto configurado para renderizar.','Confira a estrutura de rotas, os estilos globais e a compilação de produção. Alterações externas não retornam ao editor.','export'],
 ['Cloudflare Pages • hospedagem publicar deploy','Abra Entrega e publicação. Revise o ZIP Pages e use a conta autorizada.','O pacote estático precisa de index.html na raiz. O catálogo requer implantação própria.','Teste as rotas, os cabeçalhos e o domínio HTTPS. Guarde uma versão anterior para reversão.','desk'],
 ['DNS • domínio certificado HTTPS','Confirme quem controla o domínio antes de qualquer alteração.','O DNS direciona o nome ao serviço. O certificado identifica o domínio na conexão.','Confira o domínio associado na hospedagem e os registros solicitados pelo provedor. Preserve registros de e-mail.','desk'],
 ['404 • página ausente link quebrado','Extraia o ZIP completo e abra index.html.','Confirme se o endereço da página corresponde ao arquivo publicado.','Compare maiúsculas, extensão e caminho do href. Revise também redirecionamentos no provedor.','desk'],
 ['Banco SQL D1 • catálogo vazio 503','O catálogo público exige configurar o banco. Não use dados pessoais.','O SQL cria as ofertas. A função consulta o banco pelo vínculo DB.','Confira /api/catalogo, a tabela e o vínculo no ambiente correto. Um teste local não comprova o funcionamento na nuvem.','export'],
 ['Backend • API login formulário pagamento','O editor não fornece autenticação de visitantes nem checkout.','Operações privadas exigem servidor que valide cada solicitação.','Separe autorização, validação, armazenamento e auditoria. Nunca inclua chaves privadas no frontend.','export'],
 ['LGPD privacidade • cliente dados sigilo','Use um cofre para cada cliente. Publique só material aprovado.','Dados de contato comerciais também precisam de revisão. Registre finalidade e autorização.','Revise a coleta de terceiros, prazos de retenção, registros e descarte. Busque orientação especializada quando necessário.','[data-field=client]'],
 ['Backup senha recuperação restaurar','Abra Arquivo → Dados e faça um backup .arq. Guarde a senha separada.','O arquivo protegido permite restaurar cópias em outro cofre.','Teste Importar em um cofre vazio. Perder a senha do arquivo impede a restauração desse backup.','data'],
 ['Fiscal • sem alertas verde zero erros próximo passo agora','Com zero alertas, confira no celular e no teclado, abra cada botão e confirme o destino. Abra Entrega e publicação. Guarde o editável .arq em Arquivo e o laudo separado.','O Fiscal mede regras concretas do HTML e do layout. Ele não confirma autorização, conteúdo, funcionamento externo ou segurança total.','Extraia o ZIP e repita o checklist. Publique manualmente apenas com aprovação.','desk'],
 ['Formulário • persistência dados cadastro serviço','Para só receber orçamento, use o botão WhatsApp. Um formulário que envia informações requer serviço receptor ou backend.','Login precisa de autenticação e autorização. Dados consultáveis depois exigem armazenamento persistente e controles de acesso.','Valide no servidor, use HTTPS, limites e proteção de segredos. O editor estático não gera ou audita esse sistema.','export'],
 ['Foto • trocar imagem autorização','Selecione a seção, abra Imagem e ícone e clique Importar e comprimir. Escolha PNG, JPEG ou WebP autorizado. Preencha o texto alternativo.','A foto é redimensionada e inserida no HTML. Confira recorte, texto alternativo, metadados e contraste.','Teste o ZIP final em dispositivo real; guarde a foto original em pasta privada.','#picture'],
 ['Entrega aprovação manutenção • cliente','Peça aprovação no Visualizador e revise os contatos.','O pacote de entrega é público. O editável é privado.','Registre versão aprovada, domínio, responsável, data e procedimento de reversão.','desk']
]
function openTopic(target){
 modal.close()
 if(target==='desk')return launchDesk()
 if(target==='data')return settings()
 if(target==='export')return exportsMenu()
 if(target==='Contato'){
  const i=p.blocks.findIndex(b=>b.type==='Contato')
  if(i<0)return markTarget($('#add'))
  selectBlock(i);target='[data-field=phone]'
 }
 markTarget($(target))
}
function mentor(q=''){
 show('<small>BASE LOCAL • 2.2 • SEM IA</small><h2>Tutor do projeto</h2><p>'+E('Página: '+pageData(p).label+' · Seção: '+current().type)+'</p>'+(!audit().length?readySteps():!current().title.trim()?'<p>Preencha o título da seção. Exemplo: Sites para negócios de Barretos.</p>':'<p>Consulte o Fiscal para localizar pendências e a Ajuda desta seção para exemplos.</p>')+'<input id="ask" aria-label="Buscar dúvida" placeholder="Ex. Meu WhatsApp não funciona"><label>Profundidade<select id="level22"><option>Iniciante</option><option>Intermediário</option><option>Avançado</option></select></label><div id="answers"></div>')
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const run=()=>{
  const rawQuestion=$('#ask').value.trim()
  const words=norm(rawQuestion).match(/[a-z0-9]{3,}/g)?.filter(w=>!'como para que uma site fazer qual meu onde nao esta quero'.split(' ').includes(w))||[]
  const rows=[...academy,...localTopics].map((a,i)=>({a,i,n:words.reduce((n,w)=>n+(norm(a[0]).includes(w)?6:norm(a[1]).includes(w)?1:0),0)})).filter(x=>!rawQuestion||x.n).sort((a,b)=>b.n-a.n)
  const contacts=p.blocks.filter(b=>b.type==='Contato')
  const diagnostic=!contacts.length?'Adicione Contato na página atual.':contacts.some(b=>!validPhone(b))?'Número ausente ou inválido nesta página.':contacts.some(b=>phone(b).length<=11)?'Confira o país. No Brasil inclua 55 antes do DDD.':'Formato básico válido. Confirme o destinatário.'
  $('#answers').innerHTML=rows.map(({a,i},j)=>'<details '+(j?'':'open')+'><summary>'+E(a[0])+'</summary><p>'+a.slice(1,2+$('#level22').selectedIndex).map(E).join(' ')+'</p>'+(a[4]==='Contato'?'<p class="warn">'+diagnostic+'</p>':'')+(a[4]?'<button onclick="openTopic(academy['+i+'][4])">Mostrar no editor</button>':'')+'</details>').join('')||'<p>Não encontrei uma orientação cadastrada. Tente uma palavra como DNS, CSS ou WhatsApp.</p>'
 }
 $('#ask').value=q;$('#ask').oninput=run;$('#level22').onchange=run;run();$('#ask').focus()
}
