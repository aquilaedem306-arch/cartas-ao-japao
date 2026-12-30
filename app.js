{
const $=i=>document.getElementById(i),H=window.HISTORIAS,T=window.TEMAS,ORDEM=Object.keys(T);
let modo='hoje',tipo='video',tema=null,atual,extra=0,onde=0,pedido=0,arquivo,url;const ok=new Set();
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch{return p}};
const vezes=ler('cartas-vezes2',{});
const el=(t,p={},...f)=>{const e=Object.assign(document.createElement(t),p);e.append(...f);return e};

// O ano: 92 histórias x 4 aberturas = 368 dias, alternando temas alegres e difíceis.
const porTema=Object.fromEntries(ORDEM.map(t=>[t,H.map((h,i)=>i).filter(i=>H[i].tema===t)]));
const fila=[];for(let k=0;fila.length<H.length;k++)for(const t of ORDEM)if(porTema[t][k]!==undefined)fila.push(porTema[t][k]);
const agora=new Date(),dia=Math.round((Date.UTC(agora.getFullYear(),agora.getMonth(),agora.getDate())-Date.UTC(2026,11,29))/864e5);
const resto=(a,b)=>((a%b)+b)%b;
const doDia=d=>{d=resto(d,H.length*4);const v=Math.floor(d/H.length),p=d%H.length;return{i:fila[p],n:resto(p+v,4),s:d}};
const doTema=(t,n)=>{const l=porTema[t],p=n%l.length;return{i:l[p],n:(p+Math.floor(n/l.length)+1)%4,s:1000+ORDEM.indexOf(t)*97+n}};
const TRISTES=['arcos','caverna','gruta','trovoada','tempestade','mar','nuvens','luar','ruinas','crepusculo'],ALEGRES=['arco_iris','montanha','margem','amanhecer','vale','andes','golfo','mosteiro','lago_alpino','ruinas'];
function variacao(e){
  const h=H[e.i],t=T[h.tema],s=e.s,usadas=new Set();
  const cena=(l,k)=>{for(let j=0;j<l.length;j++){const c=l[(k+j)%l.length];if(!usadas.has(c)){usadas.add(c);return'c:'+c}}return'c:'+l[k%l.length]};
  const base=t.bom?ALEGRES:TRISTES,pint=[...h.pint,base[(e.i*3+e.n)%10],base[(e.i*3+e.n+4)%10]].filter((x,i,a)=>a.indexOf(x)===i);
  const a=cena(t.ab,e.i+e.n),n=cena(t.na,e.i+e.n*2),v=cena(t.ve,e.i+e.n),f=cena(t.fi,e.i+e.n*3);
  return{frase:h.aberturas[e.n],imagens:[a,'img:'+pint[0],n,'img:'+pint[1],v,f].map(x=>x.replace('img:','')),estilo:['vertical','horizontal','forte'][(e.i+e.n)%3],musica:(t.bom?['sol','passeio','festa']:['violao','piano','cordas'])[(e.i+e.n*2)%3],efeito:t.ef[(e.i+e.n)%t.ef.length],semente:s*7+1};
}
const cartao=(b,foto,pos)=>{b.style.backgroundImage=`url(${foto})`;if(pos)b.style.backgroundPosition=pos};
$('data').textContent=agora.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase());
const verso=()=>window.Versiculo;
// Qual história entra: a de hoje (ou outra do calendário) ou a próxima do tema escolhido.
const sorteia=()=>atual=modo==='tema'?tema&&doTema(tema,vezes[tema]??0):doDia(dia+extra*47);
const avanca=()=>{if(modo==='tema'){vezes[tema]=(vezes[tema]??0)+1;guardar('cartas-vezes2',vezes)}else extra++};

// ---------- um passo por vez ----------
const marca=(id,v)=>$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
for(const[k,n,d]of[['video','Vídeo','com música'],['arte','Arte','uma imagem']]){const b=el('button',{type:'button',className:'op'},n,el('small',{textContent:d}));b.dataset.v=k;b.onclick=()=>{tipo=k;ok.add('tipo');marca('tipos',k);limpo()};$('tipos').append(b)}
ORDEM.forEach(t=>{const b=el('button',{type:'button',className:'foto'},el('span',{},T[t].nome));b.dataset.v=t;b.onclick=()=>{tema=t;ok.add('tema');marca('bons',t);marca('dificeis',t);sorteia();limpo()};cartao(b,T[t].capa,/davi|galo/.test(T[t].capa)?'50% 0':'');$(T[t].bom?'bons':'dificeis').append(b)});
const PASSOS=()=>['tipo',...({hoje:['ler'],tema:['tema','ler'],verso:['versiculo','verso','para','frase']})[modo],'fim'];
const pendente=p=>p==='tipo'&&!ok.has('tipo')?'Escolha vídeo ou arte.':p==='tema'&&!ok.has('tema')?'Escolha um tema.':verso()?.pendente(p)||'';
function limpo(){$('falta').textContent='';rodape()}
function rodape(){const L=PASSOS(),p=L[onde],f=p==='fim';$('segue').classList.toggle('falta',!!pendente(p));$('segue').hidden=f;$('criar').hidden=!f;$('criar').textContent=tipo==='video'?'Criar vídeo':'Criar arte';$('pes').classList.toggle('so',onde===0);$('volta').hidden=onde===0;$('onde').textContent=`Passo ${onde+1} de ${L.length}`;$('linha').firstChild.style.width=(onde+1)/L.length*100+'%'}
const TELAS=['dia','pgLista','pgDicas','meu','palco','final'],mostra=(...l)=>{TELAS.forEach(x=>$(x).hidden=!l.includes(x));
  // A barra de baixo só some enquanto ele está criando.
  $('menu').hidden=!['dia','pgLista','pgDicas'].includes(l[0]);$('inicio').hidden=!$('menu').hidden;$('menu').querySelectorAll('button').forEach(b=>b.dataset.tela===l[0]?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))};
$('menu').querySelectorAll('button').forEach(b=>b.onclick=()=>{mostra(b.dataset.tela);scrollTo(0,0);if(b.dataset.tela==='pgLista')abreLista();$(b.dataset.tela).querySelector('h2').focus({preventScroll:true})});
function vai(n){
  const L=PASSOS();onde=Math.max(0,Math.min(n,L.length-1));const p=L[onde];pedido++;$('filme').pause();mostra('meu');limpo();
  let t;document.querySelectorAll('[data-p]').forEach(d=>{d.hidden=d.dataset.p!==p;if(!d.hidden)t=d.querySelector('h2')});
  if(p==='ler')leitura();if(p==='fim')resumo();if(p==='versiculo')verso().entrar();
  scrollTo(0,0);t.focus({preventScroll:true})}
function leitura(){const h=H[atual.i],v=h.versiculo;$('leitura').replaceChildren(...(tipo==='video'?[el('p',{className:'q',textContent:variacao(atual).frase.pt}),...h.cenas.map(c=>el('p',{textContent:c.pt}))]:[]),el('p',{className:'v',textContent:`“${v.pt}”`},el('b',{textContent:h.refPt})),...(tipo==='video'?[el('p',{textContent:h.fim.pt})]:[]))}
function resumo(){const h=modo==='verso'?null:H[atual.i],l=h?[['Tema',T[h.tema].nome],['História',h.quem],['Versículo',h.refPt]]:verso().resumo();
  $('lista').replaceChildren(...[['Tipo',tipo==='video'?'Vídeo':'Arte'],...l].map(([a,b])=>el('div',{},el('dt',{textContent:a}),el('dd',{textContent:b}))))}
function abrir(m){modo=m;ok.clear();tema=null;marca('tipos');marca('bons');marca('dificeis');sorteia();verso()?.limpar();vai(0)}
function sair(){pedido++;$('filme').pause();extra=0;mostra('dia');scrollTo(0,0)}
$('auto').onclick=()=>abrir('hoje');$('porTema').onclick=()=>abrir('tema');$('porVerso').onclick=()=>abrir('verso');
$('inicio').onclick=()=>voltaInicio(sair);$('volta').onclick=()=>vai(onde-1);
$('segue').onclick=()=>{const x=pendente(PASSOS()[onde]);if(x){$('falta').textContent=x;$('falta').scrollIntoView({block:'center'});return}vai(onde+1)};
$('trocar').onclick=()=>{avanca();sorteia();leitura();scrollTo({top:0,behavior:'smooth'})};

// ---------- criar ----------
async function criar(){
  const meu=++pedido,v=tipo==='video',barra=$('barra').firstChild,t=$('tela');let trava;
  $('filme').pause();$('filme').hidden=$('foto').hidden=true;$('acoes').hidden=$('denovo').hidden=true;$('cancela').textContent='Cancelar';$('andamento').hidden=false;t.hidden=false;t.width=1080;t.height=v?1920:1350;mostra('palco');scrollTo(0,0);
  barra.style.width='0';$('passo').textContent=v?'Criando o vídeo. Deixe esta tela aberta.':'Criando a arte…';
  try{trava=await navigator.wakeLock?.request('screen')}catch{}
  try{
    const m=modo==='verso'?await verso().montar(v):null,h=m?m.h:H[atual.i],op=m?m.op:variacao(atual);if(meu!==pedido)return;
    const b=v?await Motor.video(t,h,op,p=>{if(meu===pedido){barra.style.width=p*100+'%';$('passo').textContent=`Criando o vídeo: ${Math.round(p*100)}%. Deixe esta tela aberta.`}},()=>meu!==pedido):await Motor.arte(t,h,op);
    if(meu!==pedido)return;
    if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);
    const ext=b.type.includes('webm')?'webm':v?'mp4':'jpg';arquivo=new File([b],m?`cartas-${h.arquivo}.${ext}`:`cartas-${h.tema}-${atual.i+1}-${atual.n+1}.${ext}`,{type:b.type});
    const f=$(v?'filme':'foto');f.src=url;f.hidden=false;t.hidden=true;if(v)f.play().catch(()=>{});else f.alt=h.versiculo.pt;
    $('andamento').hidden=true;$('acoes').hidden=false;$('veja').textContent=v?'Ficou pronto. Assista até o fim, com som, antes de continuar.':'Ficou pronto. Veja a imagem antes de continuar.';
    const c=podeCompartilhar(),q=v?'o vídeo':'a imagem';salvou=copiou=false;tentou=0;$('aviso').textContent='';$('salvar').textContent=c?'Compartilhar ou salvar':'Salvar no celular';$('dicasalvar').textContent=c?`Toque no botão e escolha salvar ${q} no celular.`:`Toque no botão para guardar ${q}.`;
    $('qualpost').textContent=v?'Escolha Reel e toque no vídeo que você salvou.':'Escolha Post e toque na imagem que você salvou.';$('legenda').textContent=h.legenda.ja;$('legendaPt').textContent='Em português: '+h.legenda.pt;
    // O próximo deste tema já será outro.
    if(modo==='tema')avanca();
  }catch(x){if(meu!==pedido)return;console.error(x);$('denovo').hidden=false;$('cancela').textContent='Voltar aos passos';$('passo').textContent=x.message==='sem gravador'?'Este navegador é antigo e não consegue gravar vídeo. Atualize o Chrome ou o iPhone, ou volte e escolha Arte.':'Não deu certo desta vez. Confira a internet e tente de novo.'}
  finally{try{trava?.release()}catch{}}
}
$('criar').onclick=$('denovo').onclick=criar;$('cancela').onclick=()=>vai(PASSOS().length-1);

// ---------- depois de pronto: assistir, salvar, legenda e postar ----------
let salvou=false,copiou=false,tentou=0,parte=0;const PARTES=['salvar','legenda','postar'];
function final(n){
  $('filme').pause();if(n<0){mostra('palco');scrollTo(0,0);return}
  parte=n;mostra('final');$('falta2').textContent='';let t;document.querySelectorAll('[data-r]').forEach(d=>{d.hidden=d.dataset.r!==PARTES[n];if(!d.hidden)t=d.querySelector('h2')});
  $('onde2').textContent=`Para postar: parte ${n+1} de 3`;$('segue2').hidden=n===2;$('segue2').parentNode.classList.toggle('so',n===2);solta();scrollTo(0,0);t.focus({preventScroll:true})}
const preso=()=>parte===0&&!salvou?'Primeiro toque no botão para salvar.':parte===1&&!copiou?'Primeiro toque em Copiar.':'';
function solta(){$('segue2').classList.toggle('falta',!!preso());if(!preso())$('falta2').textContent=''}
$('visto').onclick=()=>final(0);$('volta2').onclick=()=>final(parte-1);
$('segue2').onclick=()=>{const x=preso();$('falta2').textContent=x;if(!x)final(parte+1)};
$('outro').onclick=()=>{if(modo==='hoje')extra++;abrir(modo)};
const podeCompartilhar=()=>{try{return!!navigator.canShare?.({files:[arquivo]})}catch{return false}};
$('salvar').onclick=async()=>{
  const a=$('aviso');a.textContent='';
  try{if(podeCompartilhar()){await navigator.share({files:[arquivo]});a.textContent='Pronto. Toque em Próximo.'}else{el('a',{href:url,download:arquivo.name}).click();a.textContent='Salvo na pasta de downloads. Toque em Próximo.'}salvou=true}
  catch{if(++tentou>1)salvou=true;a.textContent='Ainda não foi salvo. Toque de novo para tentar.'}
  solta()};
const copia=async(b,t)=>{if(b.textContent!=='Copiar')return;const antes=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copiado';b.closest('button').classList.add('copiado')}catch{b.textContent='Segure o texto para copiar'}setTimeout(()=>{b.textContent=antes;b.closest('button').classList.remove('copiado')},2500)};
$('copiar').onclick=()=>{const s=$('copiar').querySelector('span');if(s.textContent==='Copiar')copia(s,$('legenda').textContent);copiou=true;solta()};
FRASES.forEach(f=>{const b=el('button',{type:'button',textContent:'Copiar'});b.onclick=()=>copia(b,f.ja);$('frases').append(el('div',{className:'resp'},el('div',{},f.pt,el('small',{lang:'ja',textContent:f.ja})),b))});
CREDITOS.forEach(c=>$('creditos').append(el('li',{textContent:c})));
function abreLista(){}
window.Cartas={el,$,limpo,T,H};
}
