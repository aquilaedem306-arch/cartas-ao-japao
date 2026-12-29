{
const $=i=>document.getElementById(i),H=window.HISTORIAS,T=window.TEMAS,ORDEM=Object.keys(T);
const estado={tema:null,tipo:'video'};let pedido=0,arquivo,url,extra=0;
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
const proximo=()=>{if(!estado.tema){const d=doDia(dia);return{...d,n:(d.n+extra)%4,s:d.s+extra*400}}return doTema(estado.tema,vezes[estado.tema]??0)};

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
{const h=H[doDia(dia).i];$('hoje').querySelector('small').textContent=`${T[h.tema].nome}: ${h.quem}`;cartao($('hoje'),T[h.tema].capa)}
$('hoje').onclick=()=>escolher(null);
const botoes={};
ORDEM.forEach(t=>{const b=el('button',{type:'button',className:'foto',onclick(){escolher(t);$('pedir').scrollIntoView({behavior:'smooth',block:'center'})}},el('span',{},T[t].nome));cartao(b,T[t].capa,/davi|galo/.test(T[t].capa)?'50% 0':'');botoes[t]=b;$(T[t].bom?'bons':'dificeis').append(b)});
function pintar(){
  $('hoje').setAttribute('aria-pressed',!estado.tema);for(const t in botoes)botoes[t].setAttribute('aria-pressed',t===estado.tema);
  $('tVideo').setAttribute('aria-pressed',estado.tipo==='video');$('tArte').setAttribute('aria-pressed',estado.tipo==='arte');$('criar').textContent=$('criarVerso').textContent=estado.tipo==='video'?'Criar vídeo':'Criar arte';
  const h=H[proximo().i];$('escolhido').textContent=`${T[h.tema].nome}: ${h.quem}`;
}
function escolher(t){estado.tema=t;pintar()}
$('tVideo').onclick=()=>{estado.tipo='video';pintar()};$('tArte').onclick=()=>{estado.tipo='arte';pintar()};
function escrever(h,op){
  const f=$('falas');f.replaceChildren();const poe=(t,c)=>f.append(el('li',{className:c||''},t.pt,el('small',{lang:'ja',textContent:t.ja.replace(/\n/g,'')})));
  if(estado.tipo==='video'){poe(op.frase);h.cenas.forEach(c=>poe(c))}
  poe({pt:`“${h.versiculo.pt}” ${h.refPt}`,ja:h.versiculo.ja},'v');if(estado.tipo==='video')poe(h.fim);
  $('legenda').textContent=h.legenda.ja;$('legendaPt').textContent='Em português: '+h.legenda.pt;
}
let feito=null; // última criação feita com um versículo escolhido
async function criar(livre){
  feito=livre?.h?livre:null;const e=feito?{i:0,n:0}:proximo(),meu=++pedido,h=feito?feito.h:H[e.i],op=feito?feito.op:variacao(e),v=estado.tipo==='video';let trava;
  $('filme').pause();$('filme').hidden=$('foto').hidden=true;$('acoes').hidden=$('depois').hidden=true;$('aviso').textContent='';
  const t=$('tela');t.hidden=false;t.width=1080;t.height=v?1920:1350;$('palco').hidden=false;$('andamento').hidden=false;
  const barra=$('barra').firstChild;barra.style.width='0';$('passo').textContent=v?'Criando o vídeo. Deixe esta tela aberta.':'Criando a arte…';
  $('palco').scrollIntoView({behavior:'smooth',block:'start'});
  try{trava=await navigator.wakeLock?.request('screen')}catch{}
  try{
    const b=v?await Motor.video(t,h,op,p=>{if(meu===pedido){barra.style.width=p*100+'%';$('passo').textContent=`Criando o vídeo: ${Math.round(p*100)}%. Deixe esta tela aberta.`}},()=>meu!==pedido):await Motor.arte(t,h,op);
    if(meu!==pedido)return;
    if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);
    const ext=b.type.includes('webm')?'webm':v?'mp4':'jpg';arquivo=new File([b],feito?`cartas-${h.arquivo}.${ext}`:`cartas-${h.tema}-${e.i+1}-${e.n+1}.${ext}`,{type:b.type});
    const m=$(v?'filme':'foto');m.src=url;m.hidden=false;t.hidden=true;if(v)m.play().catch(()=>{});else m.alt=h.versiculo.pt;
    $('andamento').hidden=true;$('acoes').hidden=$('depois').hidden=false;$('salvar').textContent=podeCompartilhar()?'Compartilhar ou salvar':'Salvar no celular';escrever(h,op);
  }catch(x){if(meu!==pedido)return;console.error(x);$('passo').textContent=x.message==='sem gravador'?'Este navegador é antigo e não consegue gravar vídeo. Atualize o Chrome ou o iPhone, ou escolha Arte.':'Não deu certo desta vez. Confira a internet e toque em Criar de novo.'}
  finally{try{trava?.release()}catch{}}
}
$('criar').onclick=()=>criar();
$('outro').onclick=()=>{if(feito){window.Versiculo.variar();return}if(estado.tema){vezes[estado.tema]=(vezes[estado.tema]??0)+1;guardar('cartas-vezes2',vezes)}else extra++;pintar();criar()};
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
$('copiar').onclick=()=>{const s=$('copiar').querySelector('span');if(s.textContent==='Copiar')copia(s,$('legenda').textContent)};
FRASES.forEach(f=>{const b=el('button',{type:'button',textContent:'Copiar'});b.onclick=()=>copia(b,f.ja);$('frases').append(el('div',{className:'resp'},el('div',{},f.pt,el('small',{lang:'ja',textContent:f.ja})),b))});
CREDITOS.forEach(c=>$('creditos').append(el('li',{textContent:c})));
pintar();
window.Cartas={criar,estado,pintar,el,$};
}
