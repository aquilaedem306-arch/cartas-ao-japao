{
const $=i=>document.getElementById(i),el=(t,p={},...f)=>{const e=Object.assign(document.createElement(t),p);e.append(...f);return e};
const A=ASSUNTOS,C=CRENCAS,E=Estudio;
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch{return p}};
const VOZES={cadu:['Cadu','homem, rápida'],jeff:['Jeff','homem, rápida'],faber:['Faber','homem, rápida'],alex:['Alex','homem, demora mais'],dora:['Dora','mulher, demora mais'],minha:['Gravar a minha','você lê as frases'],nenhuma:['Sem voz','só texto e música']};
const FUNDOS={assunto:['Combina com o texto','desenhos do assunto'],cena:['Cena real','muda a cada frase'],pintura:['Pintura','quadros antigos'],liso:['Cor lisa','só o texto']};
const MUSICAS={ritmo:['Ritmo','animada'],misterio:['Mistério','suspense'],leve:['Leve','alegre'],nenhuma:['Sem música','']};
const salvo=ler('br-ajustes',{}),est={tipo:'video',voz:VOZES[salvo.voz]?salvo.voz:'cadu',meu:false,proprio:false,extra:0,cor:null,fundo:'assunto',musica:null,formato:null};
const TI=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','ti');s.setAttribute('aria-hidden','true');(TRACOS[n]||[]).forEach(d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);s.append(p)});return s};

// ---------- calendário: um assunto por dia, alternando as crenças; na volta, outro formato ----------
const ORDEM=[26,6,20,3,25,10,23,8,1,21,15,28,17,4,22,13,11,5,19,14,24,7,12,18,9,2,16,27];
const hoje=new Date(),dia=Math.round((Date.UTC(hoje.getFullYear(),hoje.getMonth(),hoje.getDate())-Date.UTC(2026,11,29))/864e5),resto=(a,b)=>((a%b)+b)%b;
const primeiro=i=>A[i].o?'quiz':A[i].m?'mito':['desenho','conversa','caminho','impacto'][i%4];
const segundo=i=>{const l=['desenho','impacto','caminho','conversa'].filter(f=>f!==primeiro(i));return l[(i*5+Math.floor(i/7))%l.length]};
const doDia=d=>{d=resto(d,392);const c=ORDEM[d%28],k=Math.floor(d/28),i=(c-1)*7+(k+c)%7;return{i,f:k<7?primeiro(i):segundo(i)}};
const VAR=['ritmo','misterio','leve'];
const roteiro=i=>{const a=A[i],c=C[a.c-1];return{q:a.q,b:[...a.b],i:[...a.i],v:a.v,r:a.r,o:a.o&&[...a.o],m:a.m,cta:c.cta,crenca:{n:c.n,nome:c.of},tag:c.tag}};
let R,base,takes={};
const legenda=()=>`${R.q}\n\n${R.b.join(' ')}\n\n${R.v?`“${R.v}”${R.r?' '+R.r:''}\n\n`:''}${R.cta}\n\n${[R.tag,'#Bíblia','#EstudoBíblico','#Jesus','#Fé'].filter((x,i,a)=>x&&a.indexOf(x)===i).slice(0,5).join(' ')}`;
const opcoes=()=>({formato:est.formato||base.f,cor:est.cor||E.FORMATOS[est.formato||base.f].cor,fundo:est.fundo,musica:est.musica||VAR[(base.i+base.f.length)%3],volta:est.extra});
function usarDia(){base=doDia(dia+est.extra*61);R=roteiro(base.i)}

// ---------- prévia ----------
let vezP=0;const previa=async()=>{const eu=++vezP;await new Promise(r=>setTimeout(r,120));if(eu!==vezP)return;const c=document.createElement('canvas');c.width=1080;c.height=1920;try{await E.previa(c,R,opcoes(),undefined);if(eu===vezP){$('mini2').getContext('2d').drawImage(c,0,0,540,960)}}catch(e){console.error(e)}};
function pintar(){
  if(!est.meu)return;const f=opcoes().formato,v=est.tipo==='video';$('criar').textContent=v?'Criar vídeo':'Criar arte';
  const so=(k,x)=>feito.has(k)?x:null;marca('vozes',so('voz',est.voz));marca('formatos',so('formato',f));marca('cores',so('cor',opcoes().cor));marca('fundos',so('fundo',est.fundo));marca('musicas',so('musica',opcoes().musica));marca('tipos',so('tipo',est.tipo));marca('origens',so('origem',est.proprio?'meu':'pronta'));
  $('vozaviso').textContent=!feito.has('voz')?'':{minha:'Você grava as frases no próximo passo.',nenhuma:'',alex:'Na primeira vez baixa cerca de 110 MB. Use Wi-Fi. Esta voz pode levar alguns minutos.',dora:'Na primeira vez baixa cerca de 110 MB. Use Wi-Fi. Esta voz pode levar alguns minutos.'}[est.voz]??'Na primeira vez baixa cerca de 75 MB. Use Wi-Fi. Depois fica guardada no celular.';
  $('soquiz').hidden=f!=='quiz';$('somito').hidden=f!=='mito';rodape();previa();
}
const marca=(id,v)=>[...$(id).children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
const feito=new Set();
const grupo=(id,obj,f,mais)=>Object.entries(obj).forEach(([k,[n,d]])=>{const b=el('button',{type:'button',className:'op'},n);if(d)b.append(el('small',{textContent:d}));b.dataset.v=k;b.onclick=()=>{$('falta').textContent='';f(k);pintar()};$(id).append(b);mais?.(b,k)});
grupo('vozes',VOZES,k=>{est.voz=k;guardar('br-ajustes',{voz:k});feito.add('voz')});
grupo('fundos',FUNDOS,k=>{est.fundo=k;feito.add('fundo')});grupo('musicas',MUSICAS,k=>{est.musica=k;feito.add('musica')});
grupo('tipos',{video:['Vídeo','com voz e música'],arte:['Arte','5 imagens em carrossel']},k=>{est.tipo=k;feito.add('tipo')});
grupo('origens',{pronta:['Pergunta pronta','196 para escolher'],meu:['Escrever o meu','do zero']},k=>{feito.add('origem');k==='meu'?escrever():pronta()});
grupo('formatos',Object.fromEntries(Object.entries(E.FORMATOS).map(([k,f])=>[k,[f.nome,f.dica]])),k=>{est.formato=k;feito.add('formato')},(b,k)=>b.prepend(TI(E.FORMATOS[k].icone)));
Object.entries(E.CORES).forEach(([k,c])=>{const i=el('i');i.style.cssText=`background:${c.bg};--a:${c.a};--b:${c.b}`;const b=el('button',{type:'button',className:'op'},i,el('span',{textContent:c.nome}));b.dataset.v=k;b.onclick=()=>{$('falta').textContent='';est.cor=k;feito.add('cor');pintar()};$('cores').append(b)});

// ---------- do meu jeito ----------
C.forEach(c=>$('crenca').append(el('option',{value:c.n,textContent:`${c.n}. ${c.nome}`})));
function perguntas(){const n=+$('crenca').value;$('perguntas').replaceChildren(...A.map((a,i)=>[a,i]).filter(([a])=>a.c===n).map(([a,i])=>{const b=el('button',{type:'button',className:'op',textContent:a.q});b.setAttribute('aria-pressed',i===base.i&&feito.has('assunto'));b.onclick=()=>{$('falta').textContent='';feito.add('assunto');base={i,f:primeiro(i)};R=roteiro(i);takes={};perguntas();encher();pintar()};return b}))}
$('crenca').onchange=()=>{const i=(+$('crenca').value-1)*7;feito.delete('assunto');base={i,f:primeiro(i)};R=roteiro(i);takes={};perguntas();encher();pintar()};
// Um passo por vez: só mostra a tela atual, e o Próximo só anda com o passo completo.
let onde=0;
const PASSOS=()=>['tipo',...(est.auto?['hoje']:['origem',...(est.proprio?[]:['assunto']),'frases','formato','cor','fundo']),...(est.tipo==='video'?[...(est.auto?[]:['musica']),'voz',...(est.voz==='minha'&&feito.has('voz')?['gravar']:[])]:[]),'fim'];
const PEDE={tipo:'Escolha vídeo ou arte.',origem:'Escolha de onde vem o texto.',assunto:'Escolha uma pergunta.',cor:'Escolha uma cor.',fundo:'Escolha um fundo.',musica:'Escolha uma música.',voz:'Escolha uma voz.'};
function pendente(p){
  if(PEDE[p])return feito.has(p)?'':PEDE[p];
  if(p==='frases'){if(!R.q)return'Escreva a pergunta que abre o vídeo.';const n=R.b.findIndex(x=>!x);if(n>=0)return`Escreva a ${['primeira','segunda','terceira'][n]} frase.`;if($('erroref').textContent)return $('erroref').textContent;if(R.r&&!R.v)return'Falta o texto do versículo.';if(R.v&&!R.r)return'Escreva de onde é o versículo, assim: João 3:16.';if(!R.cta)return'Escreva a frase final.';return''}
  if(p==='formato'){if(!feito.has('formato'))return'Escolha um jeito.';if(est.formato==='quiz'&&!R.o)return'Preencha a resposta certa e as outras duas opções.';if(est.formato==='mito'&&!R.m)return'Escreva o que muita gente pensa.';return''}
  if(p==='gravar'){const n=E.projeto(R,opcoes()).s.filter(x=>x.fala&&!takes[x.fala]).length;return n?(n===1?'Falta gravar 1 frase.':`Faltam gravar ${n} frases.`):''}
  return''}
function rodape(){if(!est.meu)return;const L=PASSOS(),p=L[onde],f=p==='fim';$('segue').classList.toggle('falta',!!pendente(p));$('segue').hidden=f;$('criar').hidden=!f;$('pes').classList.toggle('so',onde===0);$('volta').hidden=onde===0;$('onde').textContent=`Passo ${onde+1} de ${L.length}`;$('linha').firstChild.style.width=(onde+1)/L.length*100+'%';
  $('soquiz').hidden=!(feito.has('formato')&&est.formato==='quiz');$('somito').hidden=!(feito.has('formato')&&est.formato==='mito')}
function vai(n){
  const L=PASSOS();onde=Math.max(0,Math.min(n,L.length-1));const p=L[onde];$('falta').textContent='';sumir();let t;document.querySelectorAll('.passo').forEach(d=>{d.hidden=d.dataset.p!==p;if(!d.hidden)t=d.querySelector('h2')});
  $('espia').hidden=!['formato','cor','fundo','fim'].includes(p);if(p==='hoje')leitura();$('espia').classList.toggle('grande',p==='fim');
  if(p==='gravar')listaTakes();
  if(p==='fim'){const o=opcoes();$('lista').replaceChildren(...[['Tipo',est.tipo==='video'?'Vídeo':'Arte'],['Pergunta',R.q],['Versículo',R.r||'Nenhum'],['Jeito',E.FORMATOS[o.formato].nome],['Cores',E.CORES[o.cor].nome],['Fundo',FUNDOS[o.fundo][0]],...(est.tipo==='video'?[['Música',MUSICAS[o.musica][0]],['Voz',est.voz==='minha'?'A minha':VOZES[est.voz][0]]]:[])].map(([a,b])=>el('div',{},el('dt',{textContent:a}),el('dd',{textContent:b}))))}
  pintar();scrollTo(0,0);t.focus({preventScroll:true})}
function leitura(){const m=opcoes().formato==='mito'&&R.m;$('leitura').replaceChildren(el('p',{className:'q',textContent:m?`Muita gente pensa: “${R.m}”`:R.q}),...(opcoes().formato==='quiz'&&R.o?[el('p',{textContent:`Opções: ${E.projeto(R,opcoes()).ordem.map(i=>R.o[i]).join(', ')}. Resposta certa: ${R.o[0]}.`})]:[]),...R.b.map(x=>el('p',{textContent:x})),el('p',{className:'v',textContent:`“${R.v}”`},el('b',{textContent:R.r})),el('p',{textContent:R.cta}))}
$('trocar').onclick=()=>{est.extra++;usarDia();takes={};leitura();pintar();scrollTo({top:0,behavior:'smooth'})};
const TELAS=['dia','pgLista','pgDicas','meu','palco','final'],mostra=(...l)=>{TELAS.forEach(x=>$(x).hidden=!l.includes(x));
  // A barra de baixo só some enquanto ele está criando.
  document.querySelector('header').hidden=l[0]==='pgLista';$('menu').hidden=!['dia','pgLista','pgDicas'].includes(l[0]);$('inicio').hidden=!$('menu').hidden;$('menu').querySelectorAll('button').forEach(b=>b.dataset.tela===l[0]?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))};
$('menu').querySelectorAll('button').forEach(b=>b.onclick=()=>{mostra(b.dataset.tela);scrollTo(0,0);if(b.dataset.tela==='pgLista')abreLista();$(b.dataset.tela).querySelector('h2').focus({preventScroll:true})});
function abrir(auto){feito.clear();est.meu=true;est.auto=auto===true;est.proprio=false;est.formato=est.cor=est.musica=null;est.fundo='assunto';takes={};
  if(est.auto){usarDia();if(VOZES[ler('br-ajustes',{}).voz])feito.add('voz')}else R=roteiro(base.i);
  $('crenca').value=A[base.i].c;$('erroref').textContent='';perguntas();encher();vai(0)}
function sair(){pedido++;if(rec){const r=rec.r;r.onstop=()=>r.stream.getTracks().forEach(t=>t.stop());r.stop();rec=null}$('filme').pause();est.meu=est.auto=est.proprio=false;est.extra=0;takes={};usarDia();mostra('dia');scrollTo(0,0)}
function sumir(){pedido++;$('filme').pause();mostra('meu')}
$('auto').onclick=()=>abrir(true);
$('abrir').onclick=()=>abrir(false);$('inicio').onclick=()=>voltaInicio(sair);$('volta').onclick=()=>{if(rec)rec.r.stop();vai(onde-1)};
$('segue').onclick=async()=>{await buscando;const x=pendente(PASSOS()[onde]);if(x){$('falta').textContent=x;$('falta').scrollIntoView({block:'center'});return}vai(onde+1)};
const LIG=[['cq',v=>R.q=v,()=>R.q],...[0,1,2].map(i=>['c'+i,v=>R.b[i]=v,()=>R.b[i]]),['cv',v=>R.v=v,()=>R.v],['cr',v=>R.r=v,()=>R.r],['cc',v=>R.cta=v,()=>R.cta],['cm',v=>R.m=v||undefined,()=>R.m],...[0,1,2].map(i=>['o'+i,()=>{const l=[0,1,2].map(j=>$('o'+j).value.trim());R.o=l.every(Boolean)?l:undefined},()=>R.o?.[i]])];
function encher(){LIG.forEach(([id,,le])=>$(id).value=le()||'');document.querySelectorAll('[data-i]').forEach(b=>b.replaceChildren(TI(R.i[b.dataset.i])))}
LIG.forEach(([id,poe])=>$(id).addEventListener('input',()=>{poe($(id).value.trim());$('falta').textContent='';rodape();clearTimeout(LIG.t);LIG.t=setTimeout(pintar,350)}));
function pronta(){if(!est.proprio)return;est.proprio=false;R=roteiro(base.i);takes={};$('erroref').textContent='';encher()}
function escrever(){if(est.proprio)return;est.proprio=true;R={q:'',b:['','',''],i:['heart','book','sunrise'],v:'',r:'',cta:'Mande para alguém que precisa ouvir isso.',tag:''};takes={};$('erroref').textContent='';encher()}
// Referência digitada: busca o texto na Bíblia em português que já está no site.
const semAcento=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),SIG='gn ex lv nm dt js jz rt 1sm 2sm 1rs 2rs 1cr 2cr ed ne et jo sl pv ec ct is jr lm ez dn os jl am ob jn mq na hc sf ag zc ml mt mc lc jo at rm 1co 2co gl ef fp cl 1ts 2ts 1tm 2tm tt fm hb tg 1pe 2pe 1jo 2jo 3jo jd ap'.split(' ');
let buscando;const limpaV=m=>{R.v='';$('cv').value='';$('erroref').textContent=m;pintar()};
$('cr').onchange=()=>buscando=procura();
async function procura(){
  const t=$('cr').value.trim(),m=semAcento(t).match(/^(\d?\s*[a-z ]+?)\s*(\d+)\s*[:.,v ]\s*(\d+)(?:\s*-\s*(\d+))?$/),er=$('erroref');er.textContent='';if(!t){R.r='';limpaV('');return}
  if(!m){limpaV('Escreva assim: João 3:16');return}
  const n=m[1].replace(/\s+/g,' ').trim(),j=n.replace(/ /g,'');let b=/^j[oó]$/i.test(n)?(/ó/i.test(t)?17:42):SIG.indexOf(j);if(b<0)b=LIVROS.findIndex(l=>semAcento(l.pt).replace(/ /g,'').startsWith(j));
  if(b<0){limpaV('Não achei esse livro. Confira o nome.');return}
  try{const d=(await(await fetch(`biblia/${LIVROS[b].parte}.json`)).json())[b],l=d.pt[m[2]-1]?.slice(m[3]-1,m[4]||m[3]);if(!l?.length||!l[0])throw 0;
    R.r=`${b===18?'Salmo':LIVROS[b].pt} ${m[2]}:${m[3]}${m[4]?'-'+m[4]:''}`;R.v=l.join(' ').replace(/[“”]/g,'').replace(/SENHOR/g,'Senhor').replace(/[,;:]$/,'.');$('cr').value=R.r;$('cv').value=R.v;if(R.v.length>190)er.textContent='Versículo comprido. Apague uma parte do texto abaixo.';pintar()}
  catch{limpaV('Não achei esse versículo. Confira o capítulo e o número.')}
}
let qual=0;document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{qual=+b.dataset.i;if(!$('grade').children.length)Object.keys(TRACOS).forEach(n=>{const x=el('button',{type:'button'},TI(n));x.setAttribute('aria-label',n);x.onclick=()=>{R.i[qual]=n;$('desenhos').close();encher();pintar()};$('grade').append(x)});$('desenhos').showModal()});
$('fechar').onclick=()=>$('desenhos').close();

// ---------- vozes ----------
let w,nw=0;const esp=new Map();let naVoz=()=>{};
function motorVoz(){if(!w){w=new Worker('brasil/voz.worker.js?v=1');w.onmessage=({data:d})=>{if(d.t==='passo'){naVoz(d.p,d.q);return}const p=esp.get(d.id);esp.delete(d.id);d.t==='ok'?p?.[0](d.r):p?.[1](new Error('voz'))};w.onerror=()=>{esp.forEach(p=>p[1](new Error('voz')));esp.clear();w=null}}return w}
const pede=o=>new Promise((a,b)=>{esp.set(++nw,[a,b]);motorVoz().postMessage({id:nw,...o})});
let PR;const pron=async()=>PR??=await fetch('brasil/fala.json?v=1').then(r=>r.json()).catch(()=>({}));
const memoria=new Map();
async function falar(P,passo,parou){
  if(est.voz==='nenhuma')return;const ac=new OfflineAudioContext(1,1,44100);
  if(est.voz==='minha'){for(const s of P.s)if(s.fala&&takes[s.fala])s.voz=takes[s.fala];return}
  const L=P.s.filter(s=>s.fala),pr=await pron();naVoz=(p,q)=>passo(q==='abrindo'?'Abrindo a voz…':`Baixando a voz: ${Math.round(p*100)}%. Só na primeira vez.`,p);
  passo('Preparando a voz…',0);await pede({op:'abrir',voz:est.voz});
  for(let i=0;i<L.length;i++){if(parou())throw new Error('parado');passo(`Gerando a voz: frase ${i+1} de ${L.length}`,i/L.length);const s=L[i],k=est.voz+'|'+s.fala;
    let b=memoria.get(k);if(!b){const r=await pede({op:'falar',voz:est.voz,txt:s.fala,pr:pr[s.fala],vel:1});b=ac.createBuffer(1,r.d.length,r.sr);b.copyToChannel(r.d,0);memoria.set(k,b);if(memoria.size>80)memoria.delete(memoria.keys().next().value)}s.voz=b}
}
let rec,ouvindo;
function listaTakes(){const P=E.projeto(R,opcoes());$('takes').replaceChildren(...P.s.filter(s=>s.fala).map(s=>{
  const g=el('button',{type:'button',textContent:takes[s.fala]?'Gravar de novo':'Gravar'}),o=el('button',{type:'button',textContent:'Ouvir',disabled:!takes[s.fala]});
  g.onclick=async()=>{if(rec){if(rec.b===g)rec.r.stop();return}
    try{const fl=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}}),r=new MediaRecorder(fl),ps=[];rec={b:g,r};r.ondataavailable=e=>ps.push(e.data);
      r.onstop=async()=>{fl.getTracks().forEach(t=>t.stop());rec=null;g.classList.remove('on');try{const ac=new(self.AudioContext||self.webkitAudioContext)(),b=await ac.decodeAudioData(await new Blob(ps,{type:r.mimeType}).arrayBuffer());ac.close();takes[s.fala]=limpaTake(b);g.textContent='Gravar de novo';o.disabled=false;$('falta').textContent='';rodape()}catch{g.textContent='Não gravou. Tente de novo'}};
      r.start();g.textContent='Parar';g.classList.add('on')}catch{g.textContent='Libere o microfone'}};
  o.onclick=()=>{try{ouvindo?.stop()}catch{}const ac=new(self.AudioContext||self.webkitAudioContext)(),b=ac.createBufferSource();b.buffer=takes[s.fala];b.connect(ac.destination);b.start();b.onended=()=>ac.close();ouvindo=b};
  return el('li',{},el('p',{textContent:s.fala}),el('div',{},g,o))}))}
// Corta o silêncio das pontas e deixa todas as gravações com o mesmo volume.
function limpaTake(b){const d=b.getChannelData(0);let p=0;for(const x of d)p=Math.max(p,Math.abs(x));const c=p*.06;let i=0,j=d.length;while(i<j&&Math.abs(d[i])<c)i++;while(j>i&&Math.abs(d[j-1])<c)j--;i=Math.max(0,i-b.sampleRate*.08|0);j=Math.min(d.length,j+b.sampleRate*.14|0);const n=new OfflineAudioContext(1,1,44100).createBuffer(1,Math.max(1,j-i),b.sampleRate),o=n.getChannelData(0),g=p?Math.min(8,.89/p):1;for(let q=i;q<j;q++)o[q-i]=d[q]*g;return n}

// ---------- criar ----------
let pedido=0,arquivos=[],url;
async function criar(){
  await buscando;
  {const L=PASSOS(),n=L.findIndex(p=>pendente(p));if(n>=0){const m=pendente(L[n]);vai(n);$('falta').textContent=m;return}}
  const eu=++pedido,v=est.tipo==='video',t=$('tela'),barra=$('barra').firstChild,passo=(x,p)=>{if(eu===pedido){$('passo').textContent=x;if(p!==undefined)barra.style.width=p*100+'%'}},parou=()=>eu!==pedido,op=opcoes(),Rx=structuredClone(R);let trava;
  $('filme').pause();$('filme').hidden=true;$('fotos').hidden=true;$('acoes').hidden=true;$('denovo').hidden=true;$('cancela').textContent='Cancelar';mostra('palco');$('quadro').hidden=!v;t.hidden=false;$('andamento').hidden=false;passo(v?'Preparando…':'Criando as artes…',0);scrollTo(0,0);
  try{trava=await navigator.wakeLock?.request('screen')}catch{}
  const nome=semAcento(Rx.q).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'video';
  try{
    if(v){const P=E.projeto(Rx,op);await E.fontes();P.tot=E.tempos(P.s,P.fmt);await E.previa(t,Rx,op);
      await falar(P,passo,parou);const b=await E.gravar(t,P,(p,x)=>passo(x||`Criando o vídeo: ${Math.round(p*100)}%. Deixe esta tela aberta.`,p),parou);if(parou())return;
      if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);arquivos=[new File([b],nome+'.mp4',{type:'video/mp4'})];$('filme').src=url;$('filme').hidden=false;t.hidden=true;$('filme').play().catch(()=>{})}
    else{const bs=await E.artes(Rx,op);if(parou())return;arquivos=bs.map((b,i)=>new File([b],`${nome}-${i+1}.jpg`,{type:'image/jpeg'}));$('fotos').replaceChildren(...bs.map((b,i)=>el('img',{src:URL.createObjectURL(b),alt:`Tela ${i+1} de 5`})));$('fotos').hidden=false}
    $('andamento').hidden=true;$('acoes').hidden=false;$('veja').textContent=v?'Ficou pronto. Assista até o fim, com som, antes de continuar.':'Ficou pronto. Arraste para o lado e veja as 5 imagens.';salvou=copiou=false;tentou=0;
    $('salvar').textContent=(podeCompartilhar()?'Compartilhar ou salvar':'Salvar no celular');$('dicasalvar').textContent=podeCompartilhar()?`Toque no botão e escolha salvar ${v?'o vídeo':'as imagens'} no celular.`:`Toque no botão para guardar ${v?'o vídeo':'as 5 imagens'}.`;$('aviso').textContent='';$('qualpost').textContent=v?'Escolha Reel e toque no vídeo que você salvou.':'Escolha Post, toque em selecionar várias e marque as 5 imagens na ordem.';$('legenda').textContent=legenda();
  }catch(x){if(parou())return;console.error(x);$('denovo').hidden=false;$('cancela').textContent='Voltar aos passos';passo(x.message==='sem gravador'?'Este navegador é antigo e não grava vídeo. Atualize o Chrome ou o iPhone, ou volte e escolha Arte.':x.message==='voz'?'A voz não carregou. Confira a internet e tente de novo, ou volte e escolha outra voz.':'Não deu certo desta vez. Confira a internet e tente de novo.')}
  finally{try{trava?.release()}catch{}}
}
$('criar').onclick=$('denovo').onclick=criar;$('cancela').onclick=()=>vai(PASSOS().length-1);
// Depois de pronto: assistir, salvar, legenda e postar, uma tela por vez.
let salvou=false,copiou=false,tentou=0,parte=0;const PARTES=['salvar','legenda','postar'];
function final(n){
  $('filme').pause();if(n<0){mostra('palco');scrollTo(0,0);return}
  parte=n;mostra('final');$('falta2').textContent='';let t;document.querySelectorAll('[data-r]').forEach(d=>{d.hidden=d.dataset.r!==PARTES[n];if(!d.hidden)t=d.querySelector('h2')});
  $('onde2').textContent=`Para postar: parte ${n+1} de 3`;$('segue2').hidden=n===2;$('segue2').parentNode.classList.toggle('so',n===2);solta();scrollTo(0,0);t.focus({preventScroll:true})}
const trava2=()=>parte===0&&!salvou?'Primeiro toque no botão para salvar.':parte===1&&!copiou?'Primeiro toque em Copiar.':'';
function solta(){$('segue2').classList.toggle('falta',!!trava2())}
$('visto').onclick=()=>final(0);$('volta2').onclick=()=>final(parte-1);
$('segue2').onclick=()=>{const x=trava2();$('falta2').textContent=x;if(!x)final(parte+1)};
$('outro').onclick=()=>{const a=est.auto;est.extra++;usarDia();abrir(a)};
const podeCompartilhar=()=>{try{return!!navigator.canShare?.({files:arquivos})}catch{return false}};
$('salvar').onclick=async()=>{const a=$('aviso');a.textContent='';try{if(podeCompartilhar()){await navigator.share({files:arquivos});salvou=true;a.textContent='Pronto. Toque em Próximo.';$('falta2').textContent='';solta();return}for(const f of arquivos){const u=URL.createObjectURL(f);el('a',{href:u,download:f.name}).click();await new Promise(r=>setTimeout(r,400))}salvou=true;a.textContent='Salvo na pasta de downloads. Toque em Próximo.'}catch(e){if(++tentou>1)salvou=true;a.textContent='Ainda não foi salvo. Toque de novo para tentar.'}$('falta2').textContent='';solta()};
$('copiar').onclick=async()=>{const s=$('copiar').querySelector('span');try{await navigator.clipboard.writeText($('legenda').textContent);s.textContent='Copiado';$('copiar').classList.add('copiado')}catch{s.textContent='Segure o texto para copiar'}copiou=true;$('falta2').textContent='';solta();setTimeout(()=>{s.textContent='Copiar';$('copiar').classList.remove('copiado')},2500)};
// Roteiros: seis assuntos, na ordem das crenças; cada crença tem a sua cena.
const GRUPOS=[[1,5],[6,7],[8,11],[12,18],[19,23],[24,28]].map(([a,b])=>A.map((x,i)=>i).filter(i=>A[i].c>=a&&A[i].c<=b));
const CENAS='via_lactea estrelas lago onda barco cachorro parque mar_ouro veleiro mar_sol flores vela estrada_neve fogos riacho cafe fogos2 estrelas girassol parque janela floresta cafe estrada via_lactea veleiro neve mar_sol'.split(' ');
let gr=0,lendo=ler('br-lendo',[]),frente=0,cenaAtual,vezR=0;lendo=GRUPOS.map((g,i)=>Number.isInteger(lendo[i])&&lendo[i]>=0&&lendo[i]<g.length?lendo[i]:0);
function cena(n){if(n===cenaAtual)return;cenaAtual=n;const im=new Image,u=`cena/${n}.jpg`;im.onload=()=>{if(n!==cenaAtual)return;const d=$('cenas').children;frente^=1;d[frente].style.backgroundImage=`url(${u})`;d[frente].classList.add('on');d[frente^1].classList.remove('on')};im.src=u}
function escreve(){const n=lendo[gr],a=A[GRUPOS[gr][n]],c=C[a.c-1],p=x=>el('p',{textContent:x});
  $('rcrenca').textContent=`${c.nome}, texto ${n+1} de ${GRUPOS[gr].length}`;$('rq').textContent=a.q;$('rfrases').replaceChildren(...a.b.map(p));$('rverso').replaceChildren(`“${a.v}”`,el('b',{textContent:a.r}))}
function mostraTexto(ja){[...$('grupos').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===gr));$('rant').disabled=!gr&&!lendo[0];$('rprox').disabled=gr===5&&lendo[5]===GRUPOS[5].length-1;cena(CENAS[A[GRUPOS[gr][lendo[gr]]].c-1]);guardar('br-lendo',lendo);
  const eu=++vezR;if(ja){escreve();return}$('texto').classList.add('some');setTimeout(()=>{if(eu!==vezR)return;escreve();scrollTo(0,0);$('texto').scrollTop=0;$('texto').classList.remove('some')},200)}
[...$('grupos').children].forEach((b,i)=>b.onclick=()=>{gr=i;mostraTexto()});
// No fim de um assunto, segue para o próximo: dá para ler os 196 em ordem.
$('rprox').onclick=()=>{if(lendo[gr]<GRUPOS[gr].length-1)lendo[gr]++;else{gr++;lendo[gr]=0}mostraTexto()};
$('rant').onclick=()=>{if(lendo[gr])lendo[gr]--;else{gr--;lendo[gr]=GRUPOS[gr].length-1}mostraTexto()};
function abreLista(){mostraTexto(true)}
usarDia();encher();
window.Brasil={est,criar,doDia,primeiro,segundo,roteiro,get R(){return R}};
}
