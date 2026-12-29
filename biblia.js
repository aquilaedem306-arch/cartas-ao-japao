// Vídeo com um versículo escolhido: procura em português, monta em japonês. Nada é traduzido na hora.
{
const{limpo,el,$}=window.Cartas,L=window.LIVROS,H=window.HISTORIAS,T=window.TEMAS;
const LIMITE=130,partes={};let livro=18,cap=23,sel=null,tema=null,nf=null,volta=0,fonte;
const parte=p=>partes[p]??=fetch(`biblia/${p}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete partes[p];throw e});
const dados=async b=>(await parte(L[b].parte))[b];
const semAcento=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const nome=b=>b===18?'Salmo':L[b].pt,tam=j=>j.replaceAll('|','').length;
const diz=t=>$('dizer').textContent=t;
// Finais já revisados, tirados das histórias de cada tema.
const FINAIS={alegria:[0,8],solidao:[0,2],gratidao:[3,2],cansaco:[0,1],amizade:[2,0],medo:[0,8],esperanca:[2,3],culpa:[0,6],coragem:[4,0],perda:[8,6]};
const doTema=t=>H.filter(h=>h.tema===t);
const aberturas=t=>doTema(t)[0].aberturas.slice(1).sort((a,b)=>/話/.test(a.ja)-/話/.test(b.ja));

L.forEach((l,i)=>$('livro').append(el('option',{value:i,textContent:l.pt})));
function caps(){$('cap').replaceChildren(...Array.from({length:L[livro].caps},(_,i)=>el('option',{value:i+1,textContent:i+1})));$('cap').value=cap}
const item=(b,c,v,pt,ja,ref)=>{const longo=tam(ja)>LIMITE,x=el('button',{type:'button',disabled:!ja||longo},el('b',{textContent:ref?`${nome(b)} ${c}:${v}`:v}),pt||'Este versículo não está disponível.');if(longo)x.append(el('small',{textContent:'Comprido demais para um vídeo de 25 segundos.'}));x.setAttribute('aria-pressed',!!sel&&sel.b===b&&sel.c===c&&sel.v0===v);x.onclick=async()=>{await escolher(b,c,v,v);$('versos').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===x));diz('Escolhido. Toque em Próximo.')};return el('li',{},x)};
let vez=0;const solta=()=>{sel=null;limpo()};
async function mostrar(alvo){
  const eu=++vez;solta();diz('Abrindo…');$('versos').replaceChildren();
  try{const d=await dados(livro);if(eu!==vez)return;const p=d.pt[cap-1],j=d.ja[cap-1];$('versos').replaceChildren(...p.map((t,i)=>item(livro,cap,i+1,t,j[i])));diz('Toque no versículo.');
    if(alvo)$('versos').children[alvo-1]?.scrollIntoView({block:'nearest'});else $('versos').scrollTop=0}
  catch{if(eu===vez)diz('Não abriu. Confira a internet e escolha o capítulo de novo.')}
}
$('livro').onchange=()=>{livro=+$('livro').value;cap=1;caps();mostrar()};$('cap').onchange=()=>{cap=+$('cap').value;mostrar()};
const APELIDOS={salmo:18,cantico:21,canticos:21,'cantico dos canticos':21,'atos dos apostolos':43};
'gn ex lv nm dt js jz rt 1sm 2sm 1rs 2rs 1cr 2cr ed ne et jo sl pv ec ct is jr lm ez dn os jl am ob jn mq na hc sf ag zc ml mt mc lc jo at rm 1co 2co gl ef fp cl 1ts 2ts 1tm 2tm tt fm hb tg 1pe 2pe 1jo 2jo 3jo jd ap'.split(' ').forEach((x,i)=>APELIDOS[x.replace(/^(\d)/,'$1 ')]=i);
function referencia(t){
  const m=semAcento(t).trim().match(/^(\d?\s*[a-z ]+?)\s*(\d+)(?:\s*[:.,v ]\s*(\d+))?/);if(!m)return null;
  const n=m[1].replace(/\s+/g,' ').replace(/^(\d) ?/,'$1 ').trim(),l=L.map(x=>semAcento(x.pt));
  let b=/^j[oó]$/i.test(n)?(/ó/i.test(t)?17:42):APELIDOS[n]??l.indexOf(n);if(b<0){const c=l.map((x,i)=>x.startsWith(n)?i:-1).filter(i=>i>=0);if(n.replace(/\d /,'').length<2||!c.length)return null;b=c[0]}
  if(L[b].caps===1&&!m[3]&&+m[2]>1)return{b,c:1,v:+m[2]};
  return{b,c:+m[2],v:m[3]?+m[3]:0};
}
$('buscar').onsubmit=async ev=>{
  ev.preventDefault();$('termo').blur();const t=$('termo').value.trim();if(!t)return;
  const r=referencia(t);
  if(r){if(r.c<1||r.c>L[r.b].caps){++vez;solta();$('versos').replaceChildren();diz(`${L[r.b].pt} tem ${L[r.b].caps} ${L[r.b].caps>1?'capítulos':'capítulo'}.`);return}
    livro=r.b;cap=r.c;$('livro').value=livro;caps();await mostrar(r.v);
    if(r.v){const b=$('versos').children[r.v-1]?.firstChild;if(!b)diz('Esse versículo não existe neste capítulo. Escolha um da lista.');else if(!b.disabled)b.click()}return}
  const eu=++vez;solta();$('versos').replaceChildren();diz('Procurando na Bíblia inteira…');
  try{
    const ps=await Promise.all([...new Set(L.map(l=>l.parte))].map(parte));if(eu!==vez)return;
    const q=semAcento(t).split(/\s+/).map(w=>new RegExp('(^|[^a-z])'+w.replace(/[^a-z0-9]/g,'')+(w.length>4?'':'($|[^a-z])')));const achou=[];let total=0;
    for(let b=0;b<66;b++){const d=ps[L[b].parte][b];d.pt.forEach((c,ci)=>c.forEach((x,vi)=>{const j=d.ja[ci][vi];if(!j||tam(j)>LIMITE)return;const s=semAcento(x);if(q.every(w=>w.test(s))){total++;achou.push([b,ci+1,vi+1,x,j])}}))}
    // Versículos curtos primeiro: rendem vídeos melhores.
    achou.sort((a,b)=>tam(a[4])-tam(b[4]));$('versos').replaceChildren(...achou.slice(0,80).map(a=>item(...a,true)));$('versos').scrollTop=0;
    diz(total?`${total} ${total>1?'versículos encontrados':'versículo encontrado'}${total>80?'. Mostrando os 80 mais curtos':''}.`:'Nada encontrado. Tente uma palavra só, como “medo” ou “alegria”.');
  }catch{if(eu===vez)diz('A busca falhou. Confira a internet e tente de novo.')}
};
async function escolher(b,c,v0,v1){
  const d=await dados(b),pt=d.pt[c-1].slice(v0-1,v1).join(' '),ja=d.ja[c-1].slice(v0-1,v1).join('|');sel={b,c,v0,v1,pt,ja};
  $('verso').replaceChildren(pt,el('small',{textContent:`${nome(b)} ${c}:${v0}${v1>v0?'-'+v1:''}`}));
  const prox=d.ja[c-1][v1],pode=prox&&tam(ja)+tam(prox)<=LIMITE;$('juntar').hidden=!pode;$('juntar').textContent=`Juntar o versículo ${v1+1}`;
  $('juntar').onclick=()=>escolher(b,c,v0,v1+1);
  limpo();
}
function opcoes(){
  $('para').replaceChildren(...Object.keys(T).map(t=>{const b=el('button',{type:'button',className:'op',textContent:T[t].nome});b.setAttribute('aria-pressed',t===tema);b.onclick=()=>{tema=t;nf=null;opcoes();limpo()};return b}));
  $('frase').replaceChildren(...(tema?aberturas(tema):[]).map((a,i)=>{const b=el('button',{type:'button',className:'op',textContent:a.pt});b.setAttribute('aria-pressed',i===nf);b.onclick=()=>{nf=i;opcoes();limpo()};return b}));
}
const carregaFonte=()=>fonte??=new FontFace('Mincho Biblia','url(biblia/mincho.woff2)',{weight:'100 900'}).load().then(f=>document.fonts.add(f)).catch(e=>{fonte=null;throw e});
function montar(video){
  const{b,c,v0,v1,pt,ja}=sel,l=L[b],t=T[tema],ab=aberturas(tema),frase=ab[nf],base=doTema(tema)[0],num=`${c}:${v0}${v1>v0?'-'+v1:''}`,s=volta+b+c+v0;
  const vert=(volta+c+v0)%2===0,fr=Motor.aspas(ja.split('|')),n=fr.join('').length;
  const partesJa=video?Motor.telas(ja,vert):[];
  // Versículo curto: uma segunda frase do tema entra antes, para o vídeo não ficar parado.
  const extra=n<45?[ab[(nf+1)%ab.length]]:[];
  const usadas=new Set(),pega=(lista,k)=>{for(let i=0;i<lista.length;i++){const x=lista[(k+i)%lista.length];if(!usadas.has(x)){usadas.add(x);return'c:'+x}}return'c:'+lista[k%lista.length]};
  const imagens=[pega(t.ab,s),...extra.map(()=>pega(t.na,s)),...partesJa.map((_,i)=>pega(i%2?t.na:t.ve,s+i)),pega(t.fi,s)];
  const leg=base.legenda,un=b===18?'篇':'章',ref=`${l.ja} ${num}`,refPt=`${nome(b)} ${num}`;
  const legJa=leg.ja.split('\n\n').map((p,i)=>i===0?frase.ja.replace(/\n/g,''):p.startsWith('出典')?`出典：聖書（口語訳・1955年）${l.ja} ${c}${un}${v0}${v1>v0?'-'+v1:''}節`:p).join('\n\n');
  const f0=base.aberturas[0].pt,legPt=leg.pt.replace(f0,()=>frase.pt).replace(/, [^,]*$/,()=>`, ${refPt}.`);
  return{h:{tema,arquivo:`${semAcento(l.pt).replace(/ /g,'-')}-${num.replace(':','-')}`,autor:b===18&&window.SALMOS_DE_DAVI.includes(c)?'ダビデ':b===18?'詩篇の詩人':l.autor,ref,refPt,cenas:extra,versiculo:{ja:Motor.quebrar(fr,820,860,true),pt},partes:partesJa.map(x=>({ja:x,pt})),fim:doTema(tema)[FINAIS[tema][volta%2]].fim,legenda:{ja:legJa,pt:legPt}},
    op:{frase,imagens,fundo:'c:'+t.ve[s%t.ve.length],estilo:vert||!video?'vertical':'horizontal',musica:(t.bom?['sol','passeio','festa']:['violao','piano','cordas'])[s%3],efeito:t.ef[s%t.ef.length],semente:s*7+3}};
}
window.Versiculo={
  limpar(){sel=tema=nf=null;$('termo').value='';$('versos').replaceChildren();opcoes()},
  entrar(){if(!$('versos').children.length){$('livro').value=livro;caps();mostrar()}},
  pendente:p=>p==='versiculo'&&!sel?'Toque em um versículo da lista.':p==='para'&&!tema?'Escolha para quem é.':p==='frase'&&nf===null?'Escolha uma frase.':'',
  resumo:()=>[['Versículo',`${nome(sel.b)} ${sel.c}:${sel.v0}${sel.v1>sel.v0?'-'+sel.v1:''}`],['Para',T[tema].nome],['Abertura',aberturas(tema)[nf].pt]],
  async montar(video){await carregaFonte();volta++;return montar(video)}};
}
