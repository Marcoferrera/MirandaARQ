// Conteúdo público e planejamento têm caminhos separados. O questionário só
// transfere respostas públicas às páginas. A prévia usa o gerador do editor.
const releaseName='MirandaARQ Studio 2.2.0-rc.3'
function publicPhone(raw){
 const digits=raw.replace(/\D/g,'')
 if(!/^\+?[\d\s().-]+$/.test(raw.trim()))return ''
 if(/^[1-9]\d{9,10}$/.test(digits))return '55'+digits
 return /^55[1-9]\d{9,10}$/.test(digits)?digits:''
}
function mapPages(m,fn){
 const home=fn(pageData(m))
 return {...m,...home,others:(m.others||[]).map(fn)}
}
function applyLook(i){
 const [,,,,,,,,bg,ink,accent,layout,font]=concepts[i]
 commit(()=>{
  p=mapPages({...p,bg,ink,accent,font},sheet=>({...sheet,blocks:sheet.blocks.map(b=>b.type==='Capa'?{...b,layout}:b)}))
 })
 modal.close()
 notify('Estilo aplicado · Desfazer para voltar')
}
function renameBrand(raw){
 const name=raw.trim(),old=p.name.trim()
 if(!name){$('#brand').value=p.name;return alert('Informe o nome público antes de continuar.')}
 if(name===old){$('#brand').value=name;return}
 const swap=s=>{
  if(!old)return s
  // Uma marca curta não pode alterar o meio de uma palavra.
  const escaped=old.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
  return s.replace(new RegExp('(?<![\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','giu'),()=>name)
 }
 commit(()=>{
  p=mapPages({...p,name},x=>({...x,seo:swap(x.seo),description:swap(x.description),label:swap(x.label).slice(0,45),
   blocks:x.blocks.map(b=>({...b,title:swap(b.title),alt:swap(b.alt),button:swap(b.button),
    body:['HTML','Links'].includes(b.type)?b.body:swap(b.body)}))}))
 })
}
function sampleBrands(model){
 const text=[model.seo,model.description,model.label,...model.blocks.flatMap(b=>[b.title,b.body,b.button,b.alt,b.link])].join('\n').toLowerCase()
 return concepts.map(x=>x[1]).filter(name=>!model.name.toLowerCase().includes(name.toLowerCase())&&text.includes(name.toLowerCase()))
}
function styleCards(selected){
 return concepts.map(([label,,,,,,,,bg,ink,accent],i)=>'<label class="swatch" style="background:'+bg+';color:'+ink+'"><input type="radio" name="look" value="'+i+'" '+(selected===i?'checked':'')+'><i style="background:'+accent+'"></i>'+E(label)+'</label>').join('')
}
function buildGuided(d){
 const [,,,,,,,,bg,ink,accent,layout,font]=concepts[d.look]
 const model={...fresh(),name:d.brand,bg,ink,accent,font,approvedPhone:d.number,
  book:{...cleanBook(d.book),goal:d.goal,audience:d.audience,action:d.action,region:d.region}}
 const block=(type,title,body)=>({...make(type),title,body,art:false})
 const contact=()=>({...block('Contato','Fale com '+d.brand,'Atendimento em '+d.region+'. Entre em contato pelo WhatsApp.'),phone:d.number,button:d.action})
 const hero=(title,body)=>({...block('Capa',title,body),layout,art:false})
 const offer=()=>block('Serviços','Nossos serviços',d.services)
 const describe=d.services.split('\n').join(', ')
 const page=(slug,label,description,...blocks)=>({slug,label,description:description.slice(0,165),order:slug==='index'?0:slug==='servicos'?1:2,seo:label+' | '+d.brand,blocks})
 const intro=d.segment+' em '+d.region
 const home=page('index','Início',intro+'. Conheça nossos serviços e entre em contato com '+d.brand+'.',hero(intro,d.summary),...(d.pages===3?[]:[offer()]),contact())
 home.seo=intro+' | '+d.brand
 const others=d.pages===3?[
  page('servicos','Serviços','Confira os serviços de '+d.brand+' em '+d.region+'. '+describe+'.',hero('Serviços de '+d.brand,'Confira as opções de atendimento em '+d.region+'.'),offer(),contact()),
  page('contato','Contato','Entre em contato com '+d.brand+' pelo WhatsApp para atendimento em '+d.region+'.',hero('Atendimento em '+d.region,'Fale com a equipe de '+d.brand+' sobre o serviço desejado.'),contact())
 ]:[]
 return {...model,...home,others}
}
function guided(useBook=false){
 const origin=p.id
 const plan=useBook?cleanBook(p.book):cleanBook()
 let step=0,project
 const d={brand:'',segment:'',region:'',summary:'',services:'',action:'Pedir orçamento',number:'',draft:false,goal:plan.goal||'Receber pedidos de orçamento',audience:plan.audience||'',pages:1,look:0,book:plan}
 const field=(k,label,example,max=75,area=false)=>'<label>'+label+(area?'<textarea rows="3"':'<input type="text"')+' name="'+k+'" maxlength="'+max+'" required placeholder="'+E(example)+'" '+(area?'>'+E(d[k])+'</textarea>':'value="'+E(d[k])+'">')+'</label>'
 const titles=['Quem você atende?','O que vai aparecer no site?','Escolha a estrutura e o estilo','Confira antes de criar']
 function render(){
  let body=''
  if(step===0)body='<p>Um novo projeto será criado neste cofre. O projeto atual continua salvo. Suas respostas só serão salvas ao concluir a etapa 4.</p><div class="gpair">'+field('brand','Nome público','Ex. Oficina Horizonte',55)+field('segment','Atividade ou especialidade','Ex. Mecânica automotiva',60)+'</div><h3>Planejamento privado</h3>'+field('goal','Objetivo','Ex. Receber pedidos de orçamento',250)+field('audience','Público','Ex. Motoristas da região',250)+(useBook?'<p>Usando o caderno atual. As notas serão copiadas somente para o novo caderno.</p>':'')
  if(step===1)body='<p>Os campos abaixo serão públicos. Não inclua dados internos.</p>'+field('region','Região atendida','Ex. Barretos e região',64)+field('summary','Apresentação da empresa','Explique como você ajuda seu cliente em uma ou duas frases.',350,true)+field('services','Serviços · um por linha','Troca de óleo\nAlinhamento\nRevisão preventiva',650,true)+'<div class="gpair">'+field('action','Texto do botão','Ex. Solicitar orçamento',45)+field('number','WhatsApp brasileiro com DDD','DDD + número',24).replace(' required','')+'</div><label class="gtick"><input name="draft" type="checkbox" '+(d.draft?'checked':'')+'> Ainda não tenho número autorizado (rascunho)</label><small>O código 55 será incluído se necessário. Use apenas um número autorizado. Sem número, o Fiscal apontará o contato pendente.</small>'
  if(step===2)body='<p>Comece com uma página para receber orçamentos. Escolha três se precisar de um menu com serviços e contato separados.</p><label>Estrutura<select name="pages"><option value="1">Uma página · recomendado</option><option value="3" '+(d.pages===3?'selected':'')+'>Três páginas · Início, Serviços e Contato</option></select></label><h3>Estilo visual</h3><div class="gpair">'+styleCards(d.look)+'</div><p>O estilo muda cores, fontes e composição. Os textos vêm das suas respostas.</p>'
  if(step===3){
   project=buildGuided(d)
   const all=sheets(project)
   body='<p><b>'+E(d.brand)+'</b> · '+all.length+(all.length===1?' página':' páginas')+(d.number?' · WhatsApp +'+E(d.number):' · Rascunho sem contato autorizado')+'</p><label>Ver página<select id="gpage">'+all.map(x=>'<option value="'+x.slug+'">'+E(x.label)+'</option>').join('')+'</select></label><iframe id="gpreview" title="Prévia do novo site" sandbox="allow-same-origin"></iframe><label class="gtick"><input type="checkbox" required> Conferi o número e os textos públicos. O site ficará salvo neste PC.</label>'
  }
  show('<form id="guided" autocomplete="off"><small>CRIAR SITE GUIADO &nbsp; / &nbsp; '+(step+1)+' DE 4</small><h2>'+titles[step]+'</h2><progress max="4" value="'+(step+1)+'"></progress>'+body+'<div role="alert" class="warn" id="gerr"></div><div class="gactions">'+(step?'<button type="button" id="gback">Voltar</button>':'')+'<button type="submit" class="primary">'+['Continuar','Escolher estilo','Ver prévia','Criar e revisar'][step]+'</button></div></form>')
  modal.scrollTop=0
  const form=$('#guided')
  if(step===3){
   const preview=$('#gpreview'),picker=$('#gpage')
   preview.onload=()=>{
    const doc=preview.contentDocument
    if(!doc)return
    doc.addEventListener('click',ev=>{
     const link=ev.target.closest('a')
     if(!link)return
     ev.preventDefault()
     const key=link.getAttribute('href').replace(/\.html$/,'')
     if(link.closest('nav')&&sheets(project).some(x=>x.slug===key)){
      picker.value=key;picker.onchange()
     }else $('#gerr').textContent='O contato fica desativado na prévia. Confira o número acima.'
    })
   }
   picker.onchange=()=>{ $('#gerr').textContent='';preview.srcdoc=projectHtml(chooseSheet(project,picker.value)) }
   $('#gpage').onchange()
  }
  const read=()=>{
   if(step===1)d.draft=form.elements.draft.checked
   for(const [key,value] of new FormData(form)){
    if(key==='draft')continue
    if(key==='pages'||key==='look')d[key]=Number(value)
    else d[key]=value.trim()
   }
  }
  if(step)$('#gback').onclick=()=>{read();step--;render()}
  form.onsubmit=async e=>{
   e.preventDefault()
   read()
   for(const el of form.querySelectorAll('input[type=text],textarea'))if(!el.value.trim()&&!(step===1&&el.name==='number'&&d.draft)){
    $('#gerr').textContent='Preencha os campos sem deixar apenas espaços.';el.focus();return
   }
   if(step===1){
    const n=publicPhone(d.number)
    if(!n&&!(d.draft&&!d.number.trim())){$('#gerr').textContent='Confira o DDD e o número brasileiro com 8 ou 9 dígitos.';form.elements.number.focus();return}
    d.number=n;d.services=d.services.split('\n').map(x=>x.trim()).filter(Boolean).join('\n')
   }
   if(step<3){step++;render();return}
   form.querySelector('[type=submit]').disabled=true
   await queue;await courseQueue
   if(!form.isConnected||p.id!==origin)return
   if(failed){$('#gerr').textContent='O projeto anterior não foi salvo. Guarde uma cópia antes de continuar.';return}
   if(await switchTo(project)&&p.id===project.id)approvalDesk()
  }
  form.querySelector('input,select')?.focus()
 }
 render()
}
async function approvalDesk(){
 const model=p
 show('<h2>Revisão para aprovação</h2><div id="approval">Conferindo todas as páginas…</div>')
 const region=$('#approval')
 try{
  const {report}=await wholeCheck(model)
  if(!region.isConnected)return
  if(p!==model){region.textContent='O projeto mudou. Abra a revisão novamente.';return}
  const checks=risks(Object.values(multiFiles(p)).join('\n'))
  const all=sheets(p)
  const findings=report.findings
  const blocked=report.errors||checks.warnings.length
  region.innerHTML='<p><b>'+E(p.name)+'</b> · '+all.length+(all.length===1?' página':' páginas')+'</p><p class="'+(blocked?'warn':'pass')+'">'+(findings.length?report.errors+' erro(s) · '+(findings.length-report.errors)+' aviso(s)':blocked?'Confira os alertas de privacidade.':'Verificação automática sem alertas.')+'</p>'+
   checks.warnings.map(t=>'<p class="warn">'+E(t)+'</p>').join('')+
   findings.map((f,i)=>'<p><button data-fix="'+i+'">Revisar</button> '+E(f.message)+'</p>').join('')+
   (blocked?'<p>Resolva os itens acima antes de compartilhar.</p>':readySteps())+'<p>A aprovação é feita pelo cliente. O Fiscal não verifica consentimento, exatidão, destino real nem segurança completa.</p>'+
   all.map((s,i)=>'<button data-open="'+i+'">'+E(s.label)+'</button>').join('')+
   '<hr><button onclick="pageDesk()">Ajustar contato</button><button id="gclient" class="primary" '+(blocked?'disabled':'')+'>Baixar visualizador para aprovação</button><button onclick="launchDesk()">Entrega e publicação</button>'
  for(const btn of region.querySelectorAll('[data-open]'))btn.onclick=()=>changeSheet(all[+btn.dataset.open].slug)
  for(const btn of region.querySelectorAll('[data-fix]'))btn.onclick=()=>{
   const issue=findings[+btn.dataset.fix]
   changeSheet(issue.page)
   if(issue.index>=0)selectBlock(issue.index)
   if(['SEO','DESC'].includes(issue.id))markTarget($(issue.id==='SEO'?'[data-field=seo]':'[data-field=description]'))
   else markTarget($('#inspector'))
  }
  $('#gclient').onclick=()=>{if(p===model&&!blocked)sendFile(5);else approvalDesk()}
 }catch{region.textContent='Não foi possível concluir a revisão. Confira os campos e tente novamente.'}
}
