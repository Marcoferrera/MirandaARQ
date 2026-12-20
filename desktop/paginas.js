const concepts=[
 ['Estúdio digital','Marco Ferrera','Seu negócio em um só link.','Sites para apresentar serviços e receber pedidos pelo WhatsApp.','Página de orçamento\nPortfólio profissional\nSite institucional','Como trabalhamos','Briefing e escopo\nPrévia e ajustes\nPublicação e entrega','Processo','#091e45','#f5f8ff','#ffbd42',2,'Segoe UI'],
 ['Café e padaria','Casa Grão','Da nossa cozinha para a sua mesa.','Pães de fermentação lenta e café para acompanhar o seu dia.','Pão de campanha\nFocaccia de alecrim\nCafé coado','Como encomendar','Escolha os itens\nCombine o horário\nRetire no balcão','Processo','#fbf2de','#482419','#ac4225',1,'Georgia'],
 ['Banda independente','Palco Norte','O próximo show começa aqui.','Música autoral ao vivo para festivais e casas de shows.','Show completo\nSet acústico\nApresentação em festival','Produção do show','Envie cidade e data\nConfirme o formato\nCombine o mapa de palco','Processo','#17141d','#fff4eb','#ff5a42',5,'Arial'],
 ['Reformas','Linha Clara','Reformas com um plano claro.','Planejamento e execução de obras residenciais por ambiente.','Cozinhas\nSalas integradas\nÁreas externas','Etapas da obra','Visita ao imóvel\nDefinição de materiais\nCronograma de execução','Processo','#e7eee7','#142d2c','#206148',0,'Georgia'],
 ['Fotografia','Luz de Janela','Retratos com luz natural.','Ensaios para profissionais, famílias e marcas independentes.','Retrato profissional\nEnsaio em família\nFotografia de produto','Antes do ensaio','Escolha a proposta\nCombine o local\nDefina os usos das fotos','Processo','#221e1b','#f6e8d8','#febf95',3,'Georgia'],
 ['Oficina','Eixo Auto','Manutenção para voltar à estrada.','Revisão preventiva e diagnóstico para carros de passeio.','Revisão periódica\nTroca de óleo\nAlinhamento','Para agendar','Informe modelo e ano\nDescreva o serviço\nConfirme a data','Processo','#edf2fc','#111c34','#1753b8',4,'Verdana']
]
function pageData(m){
 return {slug:m.slug||'index',label:m.label||'Início',order:m.order||0,blocks:m.blocks,seo:m.seo,description:m.description}
}
function sheets(m=p){return [pageData(m),...(m.others||[])].sort((a,b)=>a.order-b.order)}
function chooseSheet(m,key){
 const all=sheets(m),target=all.find(x=>x.slug===key)
 if(!target)throw Error('Página ausente')
 return {...m,...target,others:all.filter(x=>x!==target)}
}
function validSlug(s){return typeof s==='string'&&/^[a-z][a-z0-9-]{0,45}$/.test(s)&&!/^(con|prn|aux|nul|com\d|lpt\d|api|functions|assets)$/.test(s)}
function readSheets(o,r){
 r.inquiry=o.inquiry===true
 if(!o.others&&!o.slug)return
 if(!Array.isArray(o.others)||o.others.length>19)throw Error()
 const used=new Set()
 function meta(x){
 if(!validSlug(x.slug)||used.has(x.slug)||!Number.isSafeInteger(x.order)||x.order<0||typeof x.label!=='string'||!x.label.trim()||x.label.length>45)throw Error('Página inválida')
 used.add(x.slug)
 return {label:x.label,slug:x.slug,order:x.order}
 }
 Object.assign(r,meta(o))
 r.others=o.others.map(x=>{
 const clean=normalize({version:2,font:r.font,bg:r.bg,ink:r.ink,accent:r.accent,blocks:x.blocks,description:x.description,seo:x.seo})
 return {...meta(x),blocks:clean.blocks,seo:clean.seo,description:clean.description}
 })
 if(!used.has('index'))throw Error()
}
function changeSheet(key){
 if(pageData(p).slug!==key){p=chooseSheet(p,key);at=0;draw();persist()}
 modal.close()
}
function pageDesk(){
 const all=sheets()
 show(`<small>ESTRUTURA DO SITE</small><h2>${E(p.name)} · ${all.length}/20</h2>
 <p>Cada página tem blocos, título de busca e descrição próprios. A identidade visual é compartilhada.</p>
 ${all.map((x,i)=>`<div class="finding"><button class="${x.slug===pageData(p).slug?'active':''}" onclick="changeSheet('${x.slug}')">${E(x.label)}</button> <small>${x.slug}.html</small> <button onclick="editSheet('${x.slug}')">Nome</button> <button onclick="addSheet('${x.slug}')">Duplicar</button> ${i?'<button onclick="removeSheet(\''+x.slug+'\')">Retirar</button>':''}</div>`).join('')}
 <form id="newPage"><label>Nome no menu<input required maxlength="45" id="labelPage" placeholder="Ex. Projetos"></label><button class="primary">Adicionar página</button> <small id="pageError"></small></form>
 <h3>Contato em todas as páginas</h3><label>WhatsApp com país e DDD<input id="allPhone" inputmode="tel" placeholder="55 + DDD + número"></label><button onclick="syncPhone()">Aplicar a todos os contatos</button><p id="phoneStatus"></p>
 <label><input type="checkbox" style="width:auto" ${p.inquiry?'checked':''} onchange="commit(()=>p.inquiry=this.checked)"> Mostrar orientação de pedido no WhatsApp</label>
 <p>O visitante escreve o pedido e confirma o envio no WhatsApp. Nenhuma mensagem é armazenada pelo site.</p>
 <button onclick="launchDesk()">Revisar site inteiro</button> <button onclick="gallery()">Modelos comerciais</button>`)
 $('#newPage').onsubmit=e=>{e.preventDefault();addSheet()}
}
function addSheet(copy){
 if(sheets().length>=20)return $('#pageError').textContent='Limite de 20 páginas.'
 let original=copy&&sheets().find(x=>x.slug===copy)
 let label=copy?(original.label.slice(0,37)+' • cópia'):$('#labelPage').value.trim()
 if(!label)return $('#pageError').textContent='Digite o nome.'
 let base=label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,36).replace(/-$/,'')
 if(!validSlug(base))base='pagina'
 let slug=base,n=2;while(sheets().some(x=>x.slug===slug))slug=base+'-'+n++
 const contact=p.blocks.find(b=>b.type==='Contato')
 const entry={slug,label,order:Math.max(...sheets().map(x=>x.order))+1,seo:label+' | '+p.name,description:copy?original.description:'',blocks:copy?structuredClone(original.blocks):[{...make('Capa'),title:label,body:'',art:false},contact?{...contact}:make('Contato')]}
 commit(()=>{p={...p,...entry,others:sheets()};at=0})
 modal.close()
}
function editSheet(key){
 let x=sheets().find(z=>z.slug===key)
 let label=prompt('Nome no menu. O endereço será mantido.',x.label)?.trim()
 if(!label||label.length>45)return
 commit(()=>{if(pageData(p).slug===key)p.label=label;else p.others=p.others.map(z=>z.slug===key?{...z,label}:z)})
 pageDesk()
}
function removeSheet(key){
 if(key==='index'||!confirm('Retirar esta página? A seta Desfazer recupera a alteração.'))return
 commit(()=>{if(p.slug===key){p=chooseSheet(p,'index');at=0}p.others=p.others.filter(x=>x.slug!==key)})
 pageDesk()
}
function syncPhone(){
 const v=$('#allPhone').value
 if(!validPhone({phone:v}))return $('#phoneStatus').textContent='Confira o código do país e o DDD.'
 const change=blocks=>blocks.map(b=>b.type==='Contato'?{...b,phone:v}:b)
 commit(()=>{p.approvedPhone=phone({phone:v});p.blocks=change(p.blocks);p.others=(p.others||[]).map(x=>({...x,blocks:change(x.blocks)}));Object.assign(p,pageData(p))})
 $('#phoneStatus').textContent='Número de referência salvo. Confira o destinatário no arquivo final.'
}
function gallery(){
 show('<h2>Modelos comerciais</h2><p>Aplicar estilo preserva páginas, textos, caderno e tutorial. Abrir exemplo cria um novo projeto com dados fictícios.</p>'+concepts.map(([title,,,,,,,,bg,fg,accent],i)=>'<div class="finding"><b style="display:inline-block;background:'+bg+';color:'+fg+';padding:10px;border-left:6px solid '+accent+'">'+E(title)+'</b> <button data-style="'+i+'">Aplicar estilo</button><button data-demo="'+i+'">Abrir exemplo</button></div>').join(''))
 for(const el of $('#message').querySelectorAll('[data-style]'))el.onclick=()=>applyLook(+el.dataset.style)
 for(const el of $('#message').querySelectorAll('[data-demo]'))el.onclick=()=>commercial(+el.dataset.demo)
}
function commercial(i){
 const [type,name,title,body,list,sub,steps,kind,bg,ink,accent,layout,font]=concepts[i]
 const section=(type,title,body,layout=0)=>({...make(type),title,body,layout,art:type==='Capa'&&[0,3].includes(i)})
 const offer=i===1?'Cardápio':i===2?'Shows':'Serviços'
 const page=(slug,label,order,hero,intro,block)=>({slug,label,order,seo:hero+' | '+name,description:intro,blocks:[section('Capa',hero,intro,order?2:layout),block,section('Contato','Fale com a equipe','Descreva o que você precisa e combine os próximos passos.',1)]})
 return switchTo({...fresh(),name,bg,ink,accent,font,inquiry:true,...page('index','Início',0,title,body,section('Serviços',offer,list,3)),others:[
 page('servicos',offer,1,offer+' • '+name,body,section(kind,sub,steps,5)),
 page('contato','Contato',2,'Vamos conversar?',steps.split('\n')[0]+'. Combine detalhes e disponibilidade pelo WhatsApp.',section('Perguntas','O que informar no primeiro contato?',list.split('\n').join(', ')+'. Indique a opção desejada e a data que você tem em mente.'))]})
}
function navigation(m){
 const all=sheets(m)
 if(all.length<2)return ''
 return '<nav aria-label="Páginas" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:15px 6%;background:'+m.bg+';color:'+m.ink+';font:600 16px system-ui;overflow-wrap:anywhere"><strong style="margin-right:auto">'+E(m.name)+'</strong>'+all.map(x=>'<a style="color:inherit;padding:12px;text-decoration:'+(x.slug===pageData(m).slug?'underline':'none')+'" '+(x.slug===pageData(m).slug?'aria-current="page"':'')+' href="'+x.slug+'.html">'+E(x.label)+'</a>').join('')+'</nav>'
}
function requestForm(b){
 return '<p>Descreva seu pedido diretamente na conversa. Evite enviar dados sensíveis.</p>'
}
function projectHtml(m){
 return generate(m).full.replace('<body>',()=>'<body>'+navigation(m))
}
function multiFiles(m){
 const files={}
 for(const x of sheets(m))files[x.slug+'.html']=projectHtml(chooseSheet(m,x.slug))
 return files
}
function contextHelp(){
 const b=current(),issues=audit(p).filter(x=>x[1]===at||x[1]===-1)
 show('<small>AJUDA DA SEÇÃO</small><h2>'+E(b.type)+' · '+E(pageData(p).label)+'</h2><p>'+E(groups[b.type][2])+'</p><h3>Exemplo de preenchimento</h3><p>'+E(({Contato:'Botão “Pedir orçamento”. Informe o número comercial autorizado, com 55 e DDD. Em Páginas você pode aplicar o número ao site inteiro.',Capa:'Título “Sites para negócios de Barretos”. Conteúdo “Apresente seus serviços e receba pedidos pelo WhatsApp”.',Serviços:'Uma oferta por linha. Exemplo de primeira linha “Criação de página de orçamento”.',Portfólio:'Mostre uma foto autorizada. Descreva a entrega e o resultado que o cliente confirmou.',Perguntas:'Título “Como pedir orçamento?”. Resposta “Envie o tipo de serviço, o bairro e o prazo pelo WhatsApp”.'})[b.type]||groups[b.type][0]+' — '+(groups[b.type][1]||groups[b.type][2]))+'</p><h3>O que revisar agora</h3>'+ (issues.map(([msg,,id])=>'<div class="finding">'+E(msg)+'<p>'+E(advice[id]||'Confira o resultado na prévia e no arquivo entregue.')+'</p></div>').join('')||'Sem alertas automáticos para esta seção. Confira a prévia, teste os destinos e revise para aprovação.')+'<p><button onclick="sourceBlock()">Entender o código</button> <button onclick="mentor()">Pesquisar dúvidas</button></p>')
}
function completePages(m){
 const files=publicationFiles(m)
 files._headers=files._headers.replace("form-action 'none'","form-action https://wa.me https://api.whatsapp.com https://web.whatsapp.com")
 let map=''
 for(const x of sheets(m)){
 const sub=chooseSheet(m,x.slug),url=m.origin+(x.slug==='index'?'/':'/'+x.slug)
 let full=projectHtml(sub)
 if(m.origin){
 full=full.replace('</head>',()=>'<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'"><meta property="og:title" content="'+E(sub.seo||sub.name)+'"></head>')
 map+='<url><loc>'+url+'</loc></url>'
 }
 files[x.slug+'.html']=full
 }
 if(m.origin)files['sitemap.xml']='<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+map+'</urlset>'
 return files
}
async function wholeCheck(m){
 const findings=[],screens=[]
 for(const x of sheets(m)){
 const sub=chooseSheet(m,x.slug),{report}=await checkBuild(sub)
 findings.push(...report.findings.map(f=>({...f,page:x.slug,message:x.label+' • '+f.message})))
 screens.push({page:x.slug,screens:report.screens})
 if(sheets(m).filter(z=>z.seo&&z.seo===x.seo).length>1)findings.push({id:'SEO',index:-1,page:x.slug,level:'aviso',message:x.label+' • Diferencie o título nos buscadores.'})
 }
 return {report:{engine:releaseName,screens,findings,errors:findings.filter(f=>f.level==='erro').length}}
}
function astroSite(){
 const files=astroFiles()
 if(!p.others?.length)return files
 files['astro.config.mjs']='export default {build:{format:"file"}}'
 for(const [file,html] of Object.entries(multiFiles(p))){
 const src=file==='index.html'?'pagina.html':'page-'+file
 files['src/'+src]=html
 files['src/pages/'+file.replace('.html','.astro')]='---\nimport pagina from "../'+src+'?raw";\n---\n<Fragment set:html={pagina} />'
 }
 return files
}
function refreshPages(){
 const bar=$('#pageBar')
 bar.innerHTML='<button class="active" onclick="pageDesk()">Páginas · '+sheets().length+'</button><select aria-label="Página ativa" onchange="changeSheet(this.value)">'+sheets().map(x=>'<option value="'+x.slug+'" '+(x.slug===pageData(p).slug?'selected':'')+'>'+E(x.label)+'</option>').join('')+'</select><button onclick="gallery()">Modelos comerciais</button><button onclick="contextHelp()">Ajuda desta seção</button>'
}
function dynamicPack(){
 show('<small>OPÇÃO AVANÇADA • CLOUDFlARE PAGES FUNCTIONS</small><h2>Catálogo conectado ao D1</h2><p>Adicione uma tabela de preços à página inicial. Digite uma oferta por linha, no formato nome | preço em reais | disponível (sim ou não).</p><textarea rows="6" id="catalogRows" placeholder="Visita técnica | 120,00 | sim"></textarea><p id="catalogError" role="alert"></p><button class="primary" id="catalogBuild">Gerar projeto D1</button> <button onclick="mentor(\'banco\')">Entender banco de dados</button><p>Esta opção precisa de configuração no Cloudflare. A API pública somente lê a tabela. Os valores são públicos. O ZIP contém SQL e código de servidor. Use o guia incluído, sem enviar o ZIP inteiro ao painel.</p>')
 $('#catalogBuild').onclick=()=>{
 try{
 let rows=$('#catalogRows').value.trim().split('\n').map((line,i)=>{
 let parts=line.split('|').map(v=>v.trim()),[name,price,available]=parts
 if(parts.length!==3||!name||name.length>90||!/^[0-9]{1,7}([.,][0-9]{1,2})?$/.test(price)||!/^sim$|^n[aã]o$/i.test(available))throw Error('Confira nome, preço e disponibilidade na linha '+(i+1))
 return [name,Math.round(Number(price.replace(',','.'))*100),Number(available.toLowerCase()==='sim')]
 })
 if(rows.length>100)throw Error('Máximo de 100 ofertas.')
 download('catalogo-d1.zip',zip(d1Files(p,rows)))
 }catch(e){$('#catalogError').textContent=e.message}
 }
}
function d1Files(m,rows){
 const files=completePages(m),out={}
 files._headers=files._headers.replace("default-src 'none';","default-src 'none'; script-src 'self'; connect-src 'self';")
 files['index.html']=files['index.html'].replace('</section>','</section><section style="padding:4% 7%"><h2>Preços e disponibilidade</h2><div id="catalogo" aria-live="polite">Consulte a equipe para confirmar os valores.</div></section><script defer src="/catalogo.js"><\/script>')
 files['catalogo.js']=`const panel=document.getElementById('catalogo')
fetch('/api/catalogo').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
if(!data.length)return
const list=document.createElement('ul')
for(const row of data){
 const li=document.createElement('li')
 li.textContent=row.nome+' • '+(row.centavos/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' • '+(row.disponivel?'Disponível':'Indisponível')
 list.append(li)
}
panel.replaceChildren(list)
}).catch(()=>{panel.textContent='Catálogo indisponível. Consulte a equipe.'})`
 for(const [key,value] of Object.entries(files))out['public/'+key]=value
 out['functions/api/catalogo.js']=`export async function onRequestGet({env}){
 try{
 const {results}=await env.DB.prepare('SELECT nome,centavos,disponivel FROM ofertas ORDER BY id LIMIT 100').all()
 return Response.json(results,{headers:{'Cache-Control':'no-store'}})
 }catch{return Response.json({erro:'Indisponível'},{status:503})}
}`
 out['catalogo.sql']='CREATE TABLE IF NOT EXISTS ofertas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, centavos INTEGER NOT NULL, disponivel INTEGER NOT NULL);\n'+rows.map(([name,cents,on])=>"INSERT INTO ofertas(nome,centavos,disponivel) VALUES ('"+name.replaceAll("'","''")+"',"+cents+","+on+") ON CONFLICT(nome) DO UPDATE SET centavos=excluded.centavos, disponivel=excluded.disponivel;").join('\n')
 out['LEIA-ME.txt']=['Crie um banco D1 exclusivo para este catálogo e importe catalogo.sql. Reimportar atualiza as ofertas pelo nome e preserva as demais.','Crie um projeto Pages com integração Git. Mantenha functions e public na raiz do repositório. Sem etapa de compilação, use public como diretório de saída. Não publique o SQL na pasta public.','Nas configurações do projeto, vincule o banco D1 com o nome DB e implante novamente. Confira /api/catalogo e a página inicial.','Edite preços em centavos e disponibilidade (1 ou 0) diretamente no D1. Não guarde informações privadas nesta tabela.','A função oferece apenas leitura. Para trabalhar sem banco, use o ZIP Pages do editor.','https://developers.cloudflare.com/pages/functions/bindings/'].join('\n')
 return out
}
function reviewPicker(){
 if(!p.others?.length)return ''
 return '<select aria-label="Página para revisão" style="padding:9px;border-radius:6px" onchange="document.querySelector(\'iframe\').srcdoc=this.value">'+sheets().map(x=>'<option data-file="'+x.slug+'.html" '+(x.slug===pageData(p).slug?'selected':'')+' value="'+E(projectHtml(chooseSheet(p,x.slug)))+'">'+E(x.label)+'</option>').join('')+'</select>'
}
function deliverySite(){
 return Object.fromEntries(Object.entries(multiFiles(p)).map(([key,v])=>['site/'+key,v]))
}
function newTopics(){
 localTopics.push(
 ['Páginas • criar ou duplicar','Em Páginas, informe o nome que deve aparecer no menu. Uma nova página recebe capa e contato. Duplicar também copia as seções da página escolhida. Edite o título de busca e a descrição de cada página antes da entrega.'],
 ['Menu e navegação • endereço','O nome do menu é o texto visto pelo visitante. O endereço é o nome do arquivo. Para preservar links já divulgados, renomear o item do menu mantém o arquivo. Abra ZIP do site após extrair todos os arquivos juntos.'],
 ['WhatsApp • formulário de pedido','Em Páginas, aplique o telefone autorizado e ative a orientação. O visitante escreve o pedido no WhatsApp. Nenhum servidor do editor registra o pedido. A prévia bloqueia o envio.'],
 ['D1 • catálogo dinâmico','Em Exportar, abra Catálogo D1. Cada linha tem nome, preço e disponibilidade separados por barras verticais. O SQL cria a tabela. Uma função no servidor consulta os valores e o JavaScript atualiza a página inicial. Para publicar esta opção use o guia do ZIP.'],
 ['API • catálogo vazio ou 503','Abra /api/catalogo no domínio publicado. Se receber 503, confira o vínculo DB e a tabela ofertas. Se receber uma lista vazia, confira a importação dos itens. Se aparecer HTML, confira se implantou functions junto com public.'],
 ['Cliente • aprovação multipágina','O Visualizador permite trocar a página no seletor no alto. Em Anotar ajustes, peça que o cliente indique a página e o trecho. Depois de aprovado, faça o teste dos contatos no site exportado.']
 )
}
