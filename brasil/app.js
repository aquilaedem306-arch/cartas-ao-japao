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
let vezP=0;const previa=async()=>{const eu=++vezP;await new Promise(r=>setTimeout(r,120));if(eu!==vezP)return;const c=document.createElement('canvas');c.width=1080;c.height=1920;try{await E.previa(c,R,opcoes(),undefined);if(eu===vezP){$('mini').getContext('2d').drawImage(c,0,0);$('mini2').getContext('2d').drawImage(c,0,0,540,960)}}catch(e){console.error(e)}};
function pintar(){
  const f=opcoes().formato;$('resumo').replaceChildren(!est.meu&&est.extra===0?'Vídeo de hoje':E.FORMATOS[f].nome,el('b',{textContent:R.q||'Sua pergunta'}));
  const v=est.tipo==='video';$('tVideo').setAttribute('aria-pressed',v);$('tArte').setAttribute('aria-pressed',!v);$('criar').textContent=$('criar2').textContent=v?'Criar vídeo':'Criar arte';
  $('escolhavoz').hidden=!v;$('gravador').hidden=!(v&&est.voz==='minha');
  marca('vozes',est.voz);marca('formatos',f);marca('cores',opcoes().cor);marca('fundos',est.fundo);marca('musicas',opcoes().musica);
  $('vozaviso').textContent={minha:'Abra “Montar do meu jeito” para gravar as frases.',nenhuma:'',alex:'Na primeira vez baixa cerca de 110 MB. Use Wi-Fi. Esta voz pode levar alguns minutos.',dora:'Na primeira vez baixa cerca de 110 MB. Use Wi-Fi. Esta voz pode levar alguns minutos.'}[est.voz]??'Na primeira vez baixa cerca de 75 MB. Use Wi-Fi. Depois fica guardada no celular.';
  $('soquiz').hidden=f!=='quiz';$('somito').hidden=f!=='mito';if(est.voz==='minha')listaTakes();
  previa();
}
const marca=(id,v)=>[...$(id).children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
const grupo=(id,obj,f,mais)=>Object.entries(obj).forEach(([k,[n,d]])=>{const b=el('button',{type:'button',className:'op'},n);if(d)b.append(el('small',{textContent:d}));b.dataset.v=k;b.onclick=()=>{f(k);pintar()};$(id).append(b);mais?.(b,k)});
grupo('vozes',VOZES,k=>{est.voz=k;guardar('br-ajustes',{voz:k});if(k==='minha'&&!est.meu)abrir()});
grupo('fundos',FUNDOS,k=>est.fundo=k);grupo('musicas',MUSICAS,k=>est.musica=k);
grupo('formatos',Object.fromEntries(Object.entries(E.FORMATOS).map(([k,f])=>[k,[f.nome,f.dica]])),k=>{est.formato=k;$('falta').textContent='';if((k==='quiz'&&!R.o)||(k==='mito'&&!R.m))campos(true)},(b,k)=>b.prepend(TI(E.FORMATOS[k].icone)));
Object.entries(E.CORES).forEach(([k,c])=>{const i=el('i');i.style.cssText=`background:${c.bg};--a:${c.a};--b:${c.b}`;const b=el('button',{type:'button',className:'op'},i,el('span',{textContent:c.nome}));b.dataset.v=k;b.onclick=()=>{est.cor=k;pintar()};$('cores').append(b)});
$('tVideo').onclick=()=>{est.tipo='video';pintar()};$('tArte').onclick=()=>{est.tipo='arte';pintar()};

// ---------- do meu jeito ----------
C.forEach(c=>$('crenca').append(el('option',{value:c.n,textContent:`${c.n}. ${c.nome}`})));
function perguntas(){const n=+$('crenca').value;$('perguntas').replaceChildren(...A.map((a,i)=>[a,i]).filter(([a])=>a.c===n).map(([a,i])=>{const b=el('button',{type:'button',className:'op',textContent:a.q});b.setAttribute('aria-pressed',i===base.i);b.onclick=()=>{base={i,f:primeiro(i)};R=roteiro(i);est.formato=null;takes={};perguntas();encher();pintar()};return b}))}
$('crenca').onchange=()=>{const i=(+$('crenca').value-1)*7;base={i,f:primeiro(i)};R=roteiro(i);est.formato=null;takes={};perguntas();encher();pintar()};
function abrir(){est.meu=true;$('meu').hidden=false;$('lugarvoz').append($('escolhavoz'));$('abrir').hidden=true;$('crenca').value=A[base.i].c;perguntas();encher();pintar();$('meu').scrollIntoView({behavior:'smooth',block:'start'})}
$('abrir').onclick=abrir;
const campos=v=>{$('campos').hidden=!v;$('mudar').setAttribute('aria-expanded',v);$('mudar').textContent=v?'Esconder as frases':'Mudar as frases'};
$('mudar').onclick=()=>campos($('campos').hidden);
const LIG=[['cq',v=>R.q=v,()=>R.q],...[0,1,2].map(i=>['c'+i,v=>R.b[i]=v,()=>R.b[i]]),['cv',v=>R.v=v,()=>R.v],['cr',v=>R.r=v,()=>R.r],['cc',v=>R.cta=v,()=>R.cta],['cm',v=>R.m=v||undefined,()=>R.m],...[0,1,2].map(i=>['o'+i,()=>{const l=[0,1,2].map(j=>$('o'+j).value.trim());R.o=l.every(Boolean)?l:undefined},()=>R.o?.[i]])];
function encher(){LIG.forEach(([id,,le])=>$(id).value=le()||'');document.querySelectorAll('[data-i]').forEach(b=>b.replaceChildren(TI(R.i[b.dataset.i])))}
LIG.forEach(([id,poe])=>$(id).addEventListener('input',()=>{poe($(id).value.trim());$('falta').textContent='';clearTimeout(LIG.t);LIG.t=setTimeout(pintar,350)}));
$('tPronto').onclick=()=>{if(!est.proprio)return;est.proprio=false;$('tPronto').setAttribute('aria-pressed',true);$('tMeu').setAttribute('aria-pressed',false);$('prontos').hidden=false;campos(false);R=roteiro(base.i);takes={};encher();pintar()};
$('tMeu').onclick=()=>{if(est.proprio)return;est.proprio=true;$('tPronto').setAttribute('aria-pressed',false);$('tMeu').setAttribute('aria-pressed',true);$('prontos').hidden=true;$('campos').hidden=false;R=ler('br-rascunho',null)||{q:'',b:['','',''],i:['heart','book','sunrise'],v:'',r:'',cta:'Mande para alguém que precisa ouvir isso.',tag:''};takes={};if(!est.formato)est.formato='desenho';encher();pintar();$('cq').focus()};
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
      r.onstop=async()=>{fl.getTracks().forEach(t=>t.stop());rec=null;g.classList.remove('on');try{const ac=new(self.AudioContext||self.webkitAudioContext)(),b=await ac.decodeAudioData(await new Blob(ps,{type:r.mimeType}).arrayBuffer());ac.close();takes[s.fala]=limpaTake(b);g.textContent='Gravar de novo';o.disabled=false}catch{g.textContent='Não gravou. Tente de novo'}};
      r.start();g.textContent='Parar';g.classList.add('on')}catch{g.textContent='Libere o microfone'}};
  o.onclick=()=>{try{ouvindo?.stop()}catch{}const ac=new(self.AudioContext||self.webkitAudioContext)(),b=ac.createBufferSource();b.buffer=takes[s.fala];b.connect(ac.destination);b.start();b.onended=()=>ac.close();ouvindo=b};
  return el('li',{},el('p',{textContent:s.fala}),el('div',{},g,o))}))}
// Corta o silêncio das pontas e deixa todas as gravações com o mesmo volume.
function limpaTake(b){const d=b.getChannelData(0);let p=0;for(const x of d)p=Math.max(p,Math.abs(x));const c=p*.06;let i=0,j=d.length;while(i<j&&Math.abs(d[i])<c)i++;while(j>i&&Math.abs(d[j-1])<c)j--;i=Math.max(0,i-b.sampleRate*.08|0);j=Math.min(d.length,j+b.sampleRate*.14|0);const n=new OfflineAudioContext(1,1,44100).createBuffer(1,Math.max(1,j-i),b.sampleRate),o=n.getChannelData(0),g=p?Math.min(8,.89/p):1;for(let q=i;q<j;q++)o[q-i]=d[q]*g;return n}

// ---------- criar ----------
let pedido=0,arquivos=[],url;
function falta(){
  if(!R.q)return'Escreva a pergunta que abre o vídeo.';if(R.b.some(x=>!x))return'Preencha as três frases.';const f=opcoes().formato;
  if(f==='quiz'&&!R.o)return'O quiz precisa da resposta certa e de outras duas opções.';if(f==='mito'&&!R.m)return'Escreva o que muita gente pensa.';
  if(est.tipo==='video'&&est.voz==='minha'&&E.projeto(R,opcoes()).s.some(s=>s.fala&&!takes[s.fala]))return'Ainda falta gravar alguma frase.';return''}
async function criar(){
  await buscando;
  const fa=falta();if(fa){if(!est.meu)abrir();if(!R.q||R.b.some(x=>!x)||/quiz|pensa/.test(fa))$('campos').hidden=false;$('falta').textContent=fa;$('falta').scrollIntoView({behavior:'smooth',block:'center'});return}
  if(est.proprio)guardar('br-rascunho',R);
  const eu=++pedido,v=est.tipo==='video',t=$('tela'),barra=$('barra').firstChild,passo=(x,p)=>{if(eu===pedido){$('passo').textContent=x;if(p!==undefined)barra.style.width=p*100+'%'}},parou=()=>eu!==pedido,op=opcoes(),Rx=structuredClone(R);let trava;
  $('filme').pause();$('filme').hidden=true;$('fotos').hidden=true;$('acoes').hidden=$('depois').hidden=true;$('aviso').textContent='';$('palco').hidden=false;$('quadro').hidden=!v;t.hidden=false;$('andamento').hidden=false;passo(v?'Preparando…':'Criando as artes…',0);$('palco').scrollIntoView({behavior:'smooth',block:'start'});
  try{trava=await navigator.wakeLock?.request('screen')}catch{}
  const nome=semAcento(Rx.q).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'video';
  try{
    if(v){const P=E.projeto(Rx,op);await E.fontes();P.tot=E.tempos(P.s,P.fmt);await E.previa(t,Rx,op);
      await falar(P,passo,parou);const b=await E.gravar(t,P,(p,x)=>passo(x||`Criando o vídeo: ${Math.round(p*100)}%. Deixe esta tela aberta.`,p),parou);if(parou())return;
      if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);arquivos=[new File([b],nome+'.mp4',{type:'video/mp4'})];$('filme').src=url;$('filme').hidden=false;t.hidden=true;$('filme').play().catch(()=>{})}
    else{const bs=await E.artes(Rx,op);if(parou())return;arquivos=bs.map((b,i)=>new File([b],`${nome}-${i+1}.jpg`,{type:'image/jpeg'}));$('fotos').replaceChildren(...bs.map((b,i)=>el('img',{src:URL.createObjectURL(b),alt:`Tela ${i+1} de 5`})));$('fotos').hidden=false}
    $('andamento').hidden=true;$('acoes').hidden=$('depois').hidden=false;$('salvar').textContent=(podeCompartilhar()?'Compartilhar ou salvar':'Salvar no celular')+(v?'':' as 5 artes');$('legenda').textContent=legenda();
  }catch(x){if(parou())return;console.error(x);passo(x.message==='sem gravador'?'Este navegador é antigo e não grava vídeo. Atualize o Chrome ou o iPhone, ou escolha Arte.':x.message==='voz'?'A voz não carregou. Confira a internet e tente de novo, ou escolha outra voz.':'Não deu certo desta vez. Confira a internet e toque em Criar de novo.')}
  finally{try{trava?.release()}catch{}}
}
$('criar').onclick=$('criar2').onclick=criar;
$('outro').onclick=()=>{
  if(est.proprio){est.extra++;const f=Object.keys(E.CORES);est.cor=f[(f.indexOf(opcoes().cor)+1)%f.length];pintar();criar();return}
  est.extra++;est.formato=null;est.cor=null;if(est.meu){const n=A[base.i].c,j=(base.i%7+1)%7,i=(n-1)*7+j;base={i,f:primeiro(i)};R=roteiro(i);perguntas()}else usarDia();takes={};encher();pintar();
  if(est.voz==='minha'){$('falta').textContent='Grave as frases novas para criar o próximo.';abrir();return}criar()};
const podeCompartilhar=()=>{try{return!!navigator.canShare?.({files:arquivos})}catch{return false}};
$('salvar').onclick=async()=>{const a=$('aviso');a.textContent='';try{if(podeCompartilhar()){await navigator.share({files:arquivos});return}for(const f of arquivos){const u=URL.createObjectURL(f);el('a',{href:u,download:f.name}).click();await new Promise(r=>setTimeout(r,400))}a.textContent='Salvo na pasta de downloads.'}catch(e){if(e.name!=='AbortError')a.textContent='Não foi salvo. Toque de novo para tentar.'}};
$('copiar').onclick=async()=>{const s=$('copiar').querySelector('span');try{await navigator.clipboard.writeText($('legenda').textContent);s.textContent='Copiado'}catch{s.textContent='Segure o texto para copiar'}setTimeout(()=>s.textContent='Copiar',2500)};
$('ler').ontoggle=()=>{if($('todos').children.length)return;C.forEach(c=>{const d=el('dl');A.filter(a=>a.c===c.n).forEach(a=>{d.append(el('dt',{textContent:a.q}));if(a.m)d.append(el('dd',{textContent:`Muita gente pensa: ${a.m}.`}));if(a.o)d.append(el('dd',{textContent:`Quiz: ${a.o[0]} (certa), ${a.o[1]}, ${a.o[2]}.`}));d.append(el('dd',{textContent:a.b.join(' ')}),el('dd',{textContent:`“${a.v}” ${a.r}`}),el('br'))});$('todos').append(el('h4',{textContent:`${c.n}. ${c.of}`}),d)})};
usarDia();encher();pintar();
window.Brasil={est,criar,doDia,primeiro,segundo,roteiro,get R(){return R}};
}
