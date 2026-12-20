function sourceBlock(){
 const build=generate()
 const block=parse(build.html).querySelector('.bv').children[at]
 show('<h2>Do bloco ao código</h2><p>Compare a hierarquia dos títulos e o estilo da seção. Edite no painel e volte aqui para conferir o resultado.</p><textarea id="markup" rows="10" readonly></textarea><h3>CSS da página</h3><textarea id="sheet" rows="8" readonly></textarea>')
 $('#markup').value=block.outerHTML.replace(/data:image[^"]+/g,'[imagem]').replaceAll('><','>\n<')
 $('#sheet').value=build.css
}
function studio(){
 show('<h2>Projeto web</h2><p>01 · Defina a promessa. 02 · Mostre como funciona. 03 · Teste a ação principal.</p><form id="brief"><label>Nome do projeto<input required name="name" maxlength="55" placeholder="Meu app"></label><label>O que o visitante consegue fazer?<input required name="headline" maxlength="110"></label><label>Para quem e como? · 50 a 165 caracteres<textarea name="intro" required minlength="50" maxlength="165"></textarea></label><label>Recursos · um por linha<textarea required name="features"></textarea></label><label>Ação principal<input required name="action" placeholder="Ver no GitHub"></label><label>Destino HTTPS<input required type="url" name="target" pattern="https://.+" placeholder="https://…"></label><button class="primary">Construir e revisar</button><p id="feedback"></p></form>')
 $('#brief').onsubmit=async e=>{
  e.preventDefault()
  const [name,title,body,features,button,link]=Array.from(new FormData(e.target).values(),s=>s.trim())
  if(!name||!title||body.length<50||!features||!button||!url(link))return $('#feedback').innerText='Confira os textos e o endereço.'
  await queue
  if(failed)return alert('Salve o editável antes de trocar.')
  const model=fresh()
  Object.assign(model,{name,seo:name,description:body,bg:'#101621',ink:'#f4f8ff',accent:'#72edca',font:'Arial',blocks:[
   {...make('Capa'),title,body,button,link},
   {...make('Benefícios'),title:'O que você pode fazer',body:features},
   {...make('Rodapé'),title:name,body:''}]})
  if(await switchTo(model))inspectSite()
 }
}
const advice={
 COLOR:'Cores próximas dificultam a leitura. Compare o valor sem arredondar com 4,5. A correção preserva o fundo.',
 HERO:'A capa gera o h1. Mantenha uma única capa para orientar a leitura.',
 FIRST:'Apresente o objetivo antes de detalhar os recursos.',
 FOOT:'O rodapé encerra a navegação. Confira a ordem após mover.',
 ALT:'Descreva a informação transmitida pela imagem, sem repetir a legenda.',
 CTA:'Dê um próximo passo ao visitante. Edite o botão da capa e informe o destino.',
 WIDTH:'Procure larguras fixas no CSS. Teste max-width:100% no componente que transborda.',
 TEXT:'Confira o tamanho de p e li. Ajuste o CSS e repita a medição.',
 TOUCH:'Revise altura e padding de links e resumos para melhorar o toque.',
 DESC:'Escreva uma frase sobre público e resultado. O intervalo é uma recomendação editorial.',
 SEO:'Use um título curto que identifique a página nos resultados de busca.',
 CSS:'Confira a versão gerada. Regras descartadas não chegam ao site.',
 IMG:'Importe novamente a imagem original autorizada e confira a prévia.',
 VIEW:'Restaure a meta viewport antes de publicar.',
 PHONE:'Selecione Contato e configure um WhatsApp autorizado com país e DDD.',
 LINK:'Revise o rótulo e o destino do botão.',
 DEST:'Remova credenciais e use um endereço HTTPS completo ou contato válido.',
 BRAND:'Revise a marca da página e os metadados antes da entrega.',
 LIMIT:'Reduza o peso das imagens até a página respeitar o limite do provedor.'
}
function repair(id){
 commit(()=>{
  if(id==='COLOR')p.ink=ratio(p.bg,'#ffffff')>ratio(p.bg,'#000000')?'#ffffff':'#000000'
  else {
   const first=id==='FIRST'
   const i=p.blocks.findIndex(b=>b.type===(first?'Capa':'Rodapé'))
   const block=p.blocks.splice(i,1)[0]
   first?p.blocks.unshift(block):p.blocks.push(block)
   at=p.blocks.indexOf(block)
  }
 })
 return inspectSite()
}
async function measurePage(html,width){
 const frame=document.createElement('iframe')
 frame.sandbox='allow-same-origin'
 frame.style.cssText='position:fixed;left:-6000px;top:0;width:'+width+'px;height:850px;visibility:hidden;border:0;max-width:none'
 try{
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Tempo esgotado ao abrir a página de teste.')),10000)
   frame.onload=()=>{clearTimeout(timer);resolve()};frame.srcdoc=html;document.body.append(frame)
  })
  const doc=frame.contentDocument
  const images=Array.from(doc.images)
  const missing=await Promise.all(images.map(img=>new Promise(resolve=>{
    img.loading='eager'
    const timer=setTimeout(()=>resolve(true),3000)
    img.decode().then(()=>{clearTimeout(timer);resolve(!img.naturalWidth)},()=>{clearTimeout(timer);resolve(true)})
  })))
  const heights=[...doc.querySelectorAll('a,summary')].map(el=>el.getBoundingClientRect().height)
  const sizes=[...doc.querySelectorAll('p,li')].map(el=>parseFloat(frame.contentWindow.getComputedStyle(el).fontSize))
  return {width,viewport:!!doc.querySelector('meta[name=viewport]'),mainHeadings:doc.querySelectorAll('h1').length,missingImages:missing.filter(Boolean).length,overflow:Math.max(0,doc.documentElement.scrollWidth-width),minText:sizes.length?Math.min(...sizes):null,minTarget:heights.length?Math.min(...heights):null}
 }finally{frame.remove()}
}
async function fingerprint(blob){
 const hash=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
async function checkBuild(model){
 const html=projectHtml(model)
 const findings=audit(model).map(([message,index,id])=>({id,index,message,level:['SEO','DESC','IMAGE','WEIGHT','SAMPLE','REPEAT','HTML'].includes(id)?'aviso':'erro'}))
 const screens=[]
 for(const width of [320,390,768,1280]){
  const m=await measurePage(html,width)
  screens.push(m)
  function flag(id,text){findings.push({id,index:-1,message:width+' px · '+text,level:'erro'})}
  if(!m.viewport)flag('VIEW','Meta viewport ausente.')
  if(m.mainHeadings!==1)flag('HERO','Quantidade de títulos h1: '+m.mainHeadings)
  if(m.missingImages)flag('IMG','Imagens incorporadas não decodificadas: '+m.missingImages)
  if(m.overflow>1)flag('WIDTH','Excesso horizontal de '+m.overflow+' px')
  if(m.minText!==null&&m.minText<14)flag('TEXT','Texto mínimo de '+m.minText+' px')
  if(m.minTarget!==null&&m.minTarget<24)flag('TOUCH','Alvo com altura de '+m.minTarget+' px')
 }
 const archive=zip({'index.html':html})
 const sha256=await fingerprint(archive)
 if(sha256!==await fingerprint(zip({'index.html':projectHtml(structuredClone(model))})))findings.push({id:'BUILD',level:'erro',index:-1,message:'Os dois ZIPs divergiram.'})
 return {archive,report:{engine:'MirandaARQ 2.2.0-rc.3',sha256,htmlBytes:new Blob([html]).size,contrast:ratio(model.bg,model.ink),screens,findings,errors:findings.filter(f=>f.level==='erro').length}}
}
let inspection=0
async function inspectSite(){
 const run=++inspection,model=structuredClone(p)
 show('<p id="measuring">Conferindo quatro larguras e duas compilações…</p>')
 try{
  const {archive,report:r}=await checkBuild(model)
  if(run!==inspection||!modal.open||!$('#measuring'))return
  const fixes={COLOR:'Ajustar contraste'}
  if(model.blocks.filter(b=>b.type==='Capa').length===1)fixes.FIRST='Mover capa para o início'
  if(model.blocks.filter(b=>b.type==='Rodapé').length===1)fixes.FOOT='Mover rodapé para o fim'
  show('<h2>Fiscal · Entrega web</h2><strong>'+r.errors+' erro(s) · '+(r.findings.length-r.errors)+' aviso(s)</strong><p>Contraste '+r.contrast.toFixed(3)+' ∶ 1 · '+r.htmlBytes+' bytes · 4 larguras</p>'+
  r.findings.map(f=>'<div class="finding"><small>'+f.level.toUpperCase()+' / '+f.id+'</small><h3>'+E(f.message)+'</h3><p>'+E(advice[f.id]||'Revise o conteúdo no editor e execute a verificação novamente.')+'</p>'+
   (f.index>=0?'<button onclick="modal.close();selectBlock('+f.index+')">Editar seção '+(f.index+1)+'</button>':'')+
   (fixes[f.id]?'<button data-repair="'+f.id+'">'+fixes[f.id]+'</button>':'')+'</div>').join('')+
  (!r.findings.length?readySteps():'')+'<p>Confira no arquivo final o teclado, os links, o contraste após CSS e a leitura em celular real. O Fiscal mede apenas as regras listadas.</p><button id="jsonReport">Relatório JSON</button><button class="primary" id="verified" '+(r.errors?'disabled':'')+'>ZIP verificado</button><p>O relatório separado registra o SHA-256 do ZIP. Desfaça correções pela seta do editor.</p>')
  document.querySelectorAll('[data-repair]').forEach(el=>el.onclick=()=>repair(el.dataset.repair))
  $('#jsonReport').onclick=()=>savePrivateReport('fiscal.json',JSON.stringify(r,null,2))
  $('#verified').onclick=()=>{if(JSON.stringify(model)!==JSON.stringify(p))return inspectSite();if(model.others?.length)return launchDesk();if(!r.errors)download('site-verificado.zip',archive)}
 }catch(err){if(run===inspection&&$('#measuring'))show('<p>Verificação interrompida. '+E(String(err))+'</p>')}
}
