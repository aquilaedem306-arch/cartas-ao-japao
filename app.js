{
const $=i=>document.getElementById(i),H=window.HISTORIAS;
const estado={tema:0,tipo:'video'};let pedido=0,arquivo,url;
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch{return p}};
const vezes=ler('cartas-vezes',{});
const el=(t,p={},...f)=>{const e=Object.assign(document.createElement(t),p);e.append(...f);return e};

H.forEach((h,i)=>{const b=el('button',{type:'button',onclick(){escolher(i)}},el('span',{},h.tema,el('small',{textContent:h.quem})));b.style.backgroundImage=`url(img/${h.capa}.jpg)`;b.style.backgroundPosition=h.foco||'center';$('temas').append(b)});
function pintar(){[...$('temas').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===estado.tema));$('tVideo').setAttribute('aria-pressed',estado.tipo==='video');$('tArte').setAttribute('aria-pressed',estado.tipo==='arte');$('criar').textContent=estado.tipo==='video'?'Criar vídeo':'Criar arte'}
function escolher(i){estado.tema=i;pintar()}
$('tVideo').onclick=()=>{estado.tipo='video';pintar()};$('tArte').onclick=()=>{estado.tipo='arte';pintar()};

// Cada novo vídeo do mesmo tema troca abertura, letras, música, efeito e ordem das pinturas.
function variacao(h){
  const n=vezes[h.id]??0;vezes[h.id]=n+1;guardar('cartas-vezes',vezes);
  const im=h.imagens,g=n%im.length,ordem=[...im.slice(g),...im.slice(0,g)];
  return{abertura:n%h.aberturas.length,imagens:n?ordem:im,estilo:['vertical','horizontal','forte'][(n+(n/3|0))%3],musica:['violao','piano','cordas'][(n+(n/3|0)*2+H.indexOf(h))%3],efeito:h.efeitos[n%h.efeitos.length],semente:n*7+H.indexOf(h)+1};
}
function escrever(h,op){
  const f=$('falas');f.replaceChildren();const poe=(t,c)=>f.append(el('li',{className:c||''},t.pt,el('small',{lang:'ja',textContent:t.ja.replace(/\n/g,'')})));
  if(estado.tipo==='video'){poe(h.aberturas[op.abertura]);h.cenas.forEach(c=>poe(c))}
  poe({pt:`“${h.versiculo.pt}” ${h.refPt}`,ja:h.versiculo.ja},'v');if(estado.tipo==='video')poe(h.fim);
  $('legenda').textContent=h.legenda.ja;$('legendaPt').textContent='Em português: '+h.legenda.pt;$('copiar').textContent='Copiar legenda';
}
async function criar(){
  const meu=++pedido,h=H[estado.tema],op=variacao(h),v=estado.tipo==='video';let trava;
  $('filme').pause();$('filme').hidden=$('foto').hidden=true;$('acoes').hidden=$('depois').hidden=true;$('aviso').textContent='';
  const t=$('tela');t.hidden=false;t.width=1080;t.height=v?1920:1350;$('palco').hidden=false;$('andamento').hidden=false;
  const barra=$('barra').firstChild;barra.style.width='0';$('passo').textContent=v?'Criando o vídeo. Deixe esta tela aberta.':'Criando a arte…';
  $('palco').scrollIntoView({behavior:'smooth',block:'start'});
  try{trava=await navigator.wakeLock?.request('screen')}catch{}
  try{
    const b=v?await Motor.video(t,h,op,p=>{if(meu===pedido){barra.style.width=p*100+'%';$('passo').textContent=`Criando o vídeo: ${Math.round(p*100)}%. Deixe esta tela aberta.`}},()=>meu!==pedido):await Motor.arte(t,h,op);
    if(meu!==pedido)return;
    if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);
    const ext=b.type.includes('webm')?'webm':v?'mp4':'jpg';arquivo=new File([b],`cartas-${h.id}-${vezes[h.id]}.${ext}`,{type:b.type});
    const m=$(v?'filme':'foto');m.src=url;m.hidden=false;t.hidden=true;if(v)m.play().catch(()=>{});else m.alt=h.versiculo.pt;
    $('andamento').hidden=true;$('acoes').hidden=$('depois').hidden=false;$('salvar').textContent=podeCompartilhar()?'Compartilhar ou salvar':'Salvar no celular';escrever(h,op);
  }catch(e){if(meu!==pedido)return;console.error(e);$('passo').textContent=e.message==='sem gravador'?'Este navegador é antigo e não consegue gravar vídeo. Atualize o Chrome ou o iPhone, ou escolha Arte.':'Não deu certo desta vez. Confira a internet e toque em Criar de novo.'}
  finally{try{trava?.release()}catch{}}
}
$('criar').onclick=$('outro').onclick=criar;
const podeCompartilhar=()=>{try{return self===top&&!!navigator.canShare?.({files:[arquivo]})}catch{return false}};
$('salvar').onclick=async()=>{
  const a=$('aviso');a.textContent='';
  try{
    if(podeCompartilhar()){await navigator.share({files:[arquivo]});return}
    if(self!==top){const d=await window.claude?.use?.('downloads');if(!d){a.textContent='Nesta prévia só o dono do site consegue salvar. No endereço definitivo, o botão funciona para todos.';return}await d.save({filename:arquivo.name,data:arquivo});a.textContent='Salvo.';return}
    el('a',{href:url,download:arquivo.name}).click();a.textContent='Salvo na pasta de downloads.';
  }catch(e){if(e.name!=='AbortError')a.textContent='Não foi salvo. Toque de novo para tentar.'}
};
const copia=async(b,t)=>{const antes=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copiado'}catch{b.textContent='Segure o texto para copiar'}setTimeout(()=>b.textContent=antes,2500)};
$('copiar').onclick=()=>copia($('copiar'),$('legenda').textContent);
FRASES.forEach(f=>{const b=el('button',{type:'button',textContent:'Copiar'});b.onclick=()=>copia(b,f.ja);$('frases').append(el('div',{className:'resp'},el('div',{},f.pt,el('small',{lang:'ja',textContent:f.ja})),b))});
CREDITOS.forEach(c=>$('creditos').append(el('li',{textContent:c})));
pintar();
}
