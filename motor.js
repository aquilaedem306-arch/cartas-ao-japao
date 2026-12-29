// Desenha cada quadro do vídeo e da arte e grava o MP4 no próprio celular.
{
const W=1080,H=1920,FPS=24,TOTAL=25;
const SOM=44100,QUADRO=1024;
const imgs={};
const carregar=n=>imgs[n]??=new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete imgs[n];er(new Error('imagem '+n))};i.src='img/'+n+'.jpg'});
// Pinturas com rosto: quase sem zoom, e o texto desce para não cobrir a pessoa.
const ROSTO=new Set(['davi','galo','lagrimas','negacao']);
// Uma cena real: H.264 sem quadros B, decodificada em ordem. Se o aparelho não conseguir, usa a foto da cena.
class Cena{
  constructor(foto,buf){this.width=720;this.height=1280;this.src=foto;this.foto=foto;this.fila=[];this.prox=0;
    if(!buf)return;const v=new DataView(buf),a=v.getUint32(0,true);this.n=v.getUint32(4,true);const desc=new Uint8Array(buf,8,a).slice();
    let p=8+a,d=p+this.n*4;this.ped=[];for(let i=0;i<this.n;i++){const z=v.getUint32(p+i*4,true),t=z&0x7fffffff;this.ped.push([z>>>31,new Uint8Array(buf,d,t)]);d+=t}
    this.cfg={codec:'avc1.4d401f',description:desc,codedWidth:720,codedHeight:1280,optimizeForLatency:true};this.viva=true}
  abrir(){this.dec=new VideoDecoder({output:f=>{this.fila.push(f);this.avisa?.()},error:()=>{this.viva=false;this.avisa?.()}});this.dec.configure(this.cfg)}
  async em(q){
    if(!this.viva)return;if(!this.dec)this.abrir();
    q=Math.min(q,this.n-1);const limite=performance.now()+6000;
    for(;;){
      while(this.fila.length>1&&this.fila[1].timestamp<=q*1000)this.fila.shift().close();
      const u=this.fila[this.fila.length-1];
      if(u&&u.timestamp>=q*1000){this.src=this.fila[0];return}
      if(!this.viva||performance.now()>limite){this.fechar();return}
      if(this.prox<this.n&&this.dec.decodeQueueSize<4){for(let k=0;k<3&&this.prox<this.n;k++){const[c,d]=this.ped[this.prox];this.dec.decode(new EncodedVideoChunk({type:c?'key':'delta',timestamp:this.prox*1000,data:d}));this.prox++}
        if(this.prox===this.n)this.dec.flush().catch(()=>{})}
      await new Promise(ok=>{const t=setTimeout(ok,12);this.avisa=()=>{clearTimeout(t);ok()}});this.avisa=null;
    }}
  fechar(){this.viva=false;this.src=this.foto;this.fila.forEach(f=>f.close());this.fila=[];try{this.dec?.close()}catch{}}
}
const fotoCena=n=>imgs['c:'+n]??=new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete imgs['c:'+n];er(new Error('cena '+n))};i.src='cena/'+n+'.jpg'});
async function abreCena(n){const f=await fotoCena(n);if(!('VideoDecoder'in self))return new Cena(f);try{const r=await fetch('cena/'+n+'.bin');if(!r.ok)throw 0;return new Cena(f,await r.arrayBuffer())}catch{return new Cena(f)}}
const abre=n=>n.startsWith('c:')?abreCena(n.slice(2)):carregar(n);
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const suave=x=>{x=lim(x);return x*x*(3-2*x)};
const sai=x=>1-(1-lim(x))**4;
const acaso=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const limpa=s=>s.replace(/\n/g,'');

// Divide os 25 segundos conforme o tamanho de cada texto.
function montar(h,op){
  const c=[{t:op.frase,tipo:'abertura'},...h.cenas.map(t=>({t,tipo:'cena'})),...(h.partes||[h.versiculo]).map(t=>({t,tipo:'versiculo'})),{t:h.fim,tipo:'fim'}];
  const p=c.map(x=>({abertura:1.9,cena:1.7,versiculo:2.9,fim:3.1})[x.tipo]+limpa(x.t.ja).length*.085);
  const k=TOTAL/p.reduce((a,b)=>a+b);let t=0;
  c.forEach((x,i)=>{x.i=t;x.d=p[i]*k;t+=x.d;x.img=op.imagens[i%op.imagens.length]});
  return c;
}

function pintura(g,im,p,zi,zf,dx,dy,w=W,h=H){
  const z=Math.max(w/im.width,h/im.height)*(zi+(zf-zi)*p),iw=im.width*z,ih=im.height*z;
  const fx=(iw-w)/2,fy=(ih-h)/2;
  g.drawImage(im.src instanceof Object?im.src:im,(w-iw)/2+dx*fx*(p*2-1)*.8,(h-ih)/2+dy*fy*(p*2-1)*.8,iw,ih);
}
function veu(g,forca,w=W,h=H){
  g.fillStyle=`rgba(5,9,11,${.13*forca})`;g.fillRect(0,0,w,h);
  const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,`rgba(4,7,9,${.34*forca})`);v.addColorStop(.3,'rgba(4,7,9,0)');v.addColorStop(.62,'rgba(4,7,9,0)');v.addColorStop(1,`rgba(4,7,9,${.6*forca})`);
  g.fillStyle=v;g.fillRect(0,0,w,h);
}

let sorteio;
function particulas(g,tipo,t,semente){
  if(!sorteio||sorteio.s!==semente){const r=acaso(semente);sorteio={s:semente,p:Array.from({length:90},()=>[r(),r(),r(),r()])}}
  g.save();
  if(tipo==='petalas'){
    for(const[a,b,c,d]of sorteio.p.slice(0,34)){const v=90+c*150,y=(b*H*1.2+t*v)%(H*1.2)-H*.1,x=(a*W*1.3+t*(30+d*60)+Math.sin(t*(.7+d)+b*9)*70)%(W*1.2)-W*.1,z=9+c*c*24,g1=t*(.6+d)+a*7;
      g.save();g.translate(x,y);g.rotate(g1);g.scale(1,.45+.5*Math.abs(Math.sin(t*(1+d)+b*5)));g.globalAlpha=.55+.4*d;g.fillStyle=d>.5?'#ffd3de':'#ffb7c9';g.beginPath();g.moveTo(0,-z);g.bezierCurveTo(z*.95,-z*.5,z*.7,z*.7,0,z);g.bezierCurveTo(-z*.7,z*.7,-z*.95,-z*.5,0,-z);g.fill();g.restore()}
  }else if(tipo==='neve'){
    g.fillStyle='#fff';for(const[a,b,c,d]of sorteio.p){const y=(b*H*1.1+t*(70+c*130))%(H*1.1)-40,x=a*W+Math.sin(t*(.5+d)+a*9)*50;g.globalAlpha=.25+.5*d;g.beginPath();g.arc(x,y,2+c*c*7,0,7);g.fill()}
  }else if(tipo==='chuva'){
    g.lineCap='round';
    for(const[a,b,c,d]of sorteio.p){const v=1500+c*1300,y=(b*H*1.3+t*v)%(H*1.3)-H*.15,x=a*W*1.2-y*.1,l=40+c*80;g.strokeStyle=`rgba(215,228,235,${.1+d*.2})`;g.lineWidth=1.500+c*2;g.beginPath();g.moveTo(x,y);g.lineTo(x-l*.1,y+l);g.stroke()}
  }else{
    const cor=tipo==='brasa'?'255,150,80':'255,240,214';g.globalCompositeOperation='lighter';
    for(const[a,b,c,d]of sorteio.p.slice(0,60)){const y=H-((b*H+t*(20+c*(tipo==='brasa'?150:46)))%H),x=a*W+Math.sin(t*(.4+d)+a*9)*40,r=1.500+c*c*7,al=(.18+.4*d)*(.6+.4*Math.sin(t*2+b*20));g.fillStyle=`rgba(${cor},${al*.35})`;g.beginPath();g.arc(x,y,r*2.4,0,7);g.fill();g.fillStyle=`rgba(${cor},${al})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  }
  g.restore();
}
function luz(g,t,semente){
  const x=W*(.5+.55*Math.sin(t*.23+semente)),y=H*(.2+.1*Math.cos(t*.31+semente)),r=900;
  g.save();g.globalCompositeOperation='screen';const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,'rgba(255,190,130,.20)');l.addColorStop(1,'rgba(255,160,90,0)');g.fillStyle=l;g.fillRect(0,0,W,H);g.restore();
}

const FONTES={mincho:'"Mincho Cartas","Mincho Biblia"',gothic:'"Gothic Cartas","Mincho Biblia"'};
const pequenos='っゃゅょぁぃぅぇぉッャュョァィゥェォ';
function letra(g,c,x,y,tam,vert){
  if(!vert){g.fillText(c,x,y);return}
  if('、。'.includes(c))g.fillText(c,x+tam*.6,y-tam*.58);
  else if('「」『』ー―・（）…'.includes(c)){g.save();g.translate(x,y);g.rotate(Math.PI/2);g.fillText(c,0,0);g.restore()}
  else if(pequenos.includes(c))g.fillText(c,x+tam*.1,y-tam*.1);
  else g.fillText(c,x,y);
}
// Escreve um bloco; p(i) devolve quanto a letra i já apareceu (0 a 1).
function bloco(g,txt,o){
  const L=txt.split('\n').map(l=>[...l]),maior=Math.max(...L.map(l=>l.length));
  const vert=o.vertical,cx=o.x??W/2-24,cy=o.y;
  let tam=vert?Math.min(o.max,o.alt/maior/1.08,o.larg/L.length/1.5):Math.min(o.max,o.larg/maior,o.alt/L.length/1.5);
  g.save();g.font=`${o.peso||800} ${tam}px ${FONTES[o.fonte]},"Hiragino Mincho ProN","Noto Serif CJK JP",serif`;g.textAlign='center';g.textBaseline='middle';
  let n=0;
  const passe=sombra=>{n=0;L.forEach((l,a)=>{const util='、。'.includes(l.at(-1))?l.length-1:l.length;l.forEach((c,b)=>{
    const p=o.p?o.p(n):1;n++;if(p<=0||c===' ')return;
    const e=sai(p);let x,y;
    if(vert){x=cx+((L.length-1)/2-a)*tam*1.5;y=cy-maior*tam*1.08/2+(b+.5)*tam*1.08}
    else{x=cx+(b-(util-1)/2)*tam;y=cy+(a-(L.length-1)/2)*tam*1.5}
    y+=(1-e)*tam*.35;g.globalAlpha=lim(p*1.4)*(o.alfa??1)*(sombra?.55:1);
    g.fillStyle=sombra?'#020405':(o.cor||'#fffdf8');
    if(sombra)for(const[sx,sy]of[[0,5],[4,8],[-4,8],[0,12]]){g.globalAlpha=lim(p*1.4)*(o.alfa??1)*.28;letra(g,c,x+sx,y+sy,tam,vert)}
    else letra(g,c,x,y,tam,vert);
  })})};
  passe(true);passe(false);g.restore();return{tam,larg:vert?L.length*tam*1.5:maior*tam,alt:vert?maior*tam*1.08:L.length*tam*1.5};
}
const linha=(g,s,x,y,tam,alfa=1,fonte='gothic')=>{g.save();g.globalAlpha=alfa;g.font=`700 ${tam}px ${FONTES[fonte]},sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(2,4,5,.6)';g.fillText(s,x+2,y+4);g.fillStyle='#fffdf8';g.fillText(s,x,y);g.restore()};

function quadro(g,h,op,cenas,I,t){
  let k=cenas.findIndex(c=>t<c.i+c.d);if(k<0)k=cenas.length-1;
  const c=cenas[k],u=t-c.i,troca=.55;
  const cena=(j,tt)=>{const s=cenas[j],p=lim(tt/(s.d+troca)),d=[[1,.3],[-1,.4],[.6,-1],[-.5,-1]][(j+op.semente)%4];
    if(s.img.startsWith('c:')){pintura(g,I[s.img],p,s.tipo==='abertura'?1.12-.1*sai(tt/.9):1.01,1.05,0,0);return}
    if(ROSTO.has(s.img)){const r=s.tipo==='abertura'?sai(tt/1.1):1;pintura(g,I[s.img],p,1.14-.1*r,1.1,.3,0);return}
    if(s.tipo==='abertura'){const r=sai(tt/1.1);pintura(g,I[s.img],p,1.62-.34*r,1.28-.0*p,d[0],d[1])}
    else if(j%2)pintura(g,I[s.img],p,1.12,1.34,d[0],d[1]);else pintura(g,I[s.img],p,1.36,1.12,d[0],d[1])};
  g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
  if(k&&u<troca){cena(k-1,cenas[k-1].d+u);g.globalAlpha=suave(u/troca)}
  cena(k,u);g.globalAlpha=1;
  luz(g,t,op.semente);
  const real=c.img.startsWith('c:')?1.5:1;veu(g,(c.tipo==='versiculo'?1.5:c.tipo==='abertura'?1.15:1)*real);
  if(real>1){const y=c.tipo==='fim'?840:850,a=c.tipo==='abertura'?.5:.42;g.save();g.translate(W/2-24,y);g.scale(.72,1);const m=g.createRadialGradient(0,0,80,0,0,760);m.addColorStop(0,`rgba(4,7,9,${a})`);m.addColorStop(.55,`rgba(4,7,9,${a*.75})`);m.addColorStop(1,'rgba(4,7,9,0)');g.fillStyle=m;g.fillRect(-800,-800,1600,1600);g.restore()}
  particulas(g,op.efeito,t,op.semente);
  const fim=c.tipo==='fim'?1:1-suave((u-(c.d-.32))/.32);
  const vert=op.estilo==='vertical',ro=ROSTO.has(c.img),fy=ro?320:0,fonte=op.estilo==='forte'?'gothic':'mincho';
  if(c.tipo==='abertura'){
    // Texto inteiro já no primeiro quadro: é ele que segura o dedo e vira a capa.
    g.save();const s=1+.1*(1-sai(u/.7));const y=ro?1130:850;g.translate(W/2,y);g.scale(s,s);g.translate(-W/2,-y);
    bloco(g,c.t.ja,{vertical:vert,fonte,max:vert?148:132,larg:vert?760:860,alt:ro?740:vert?1080:760,y,alfa:fim});g.restore();
  }else if(c.tipo==='versiculo'){
    const n=limpa(c.t.ja).length,passo=Math.min(.12,(c.d*.42)/n),v=vert||op.estilo==='horizontal',vy=ro?1080:830;
    const m=bloco(g,c.t.ja,{vertical:v,fonte:'mincho',max:v?112:96,larg:v?760:840,alt:ro?720:v?1080:860,y:vy,alfa:fim,p:i=>(u-.4-i*passo)/.5});
    linha(g,h.autor,W/2-24,vy+m.alt/2+(v?110:90),52,suave((u-.6-n*passo)/.6)*fim,'mincho');
  }else if(c.tipo==='fim'){
    bloco(g,c.t.ja,{vertical:false,fonte:'mincho',max:98,larg:860,alt:520,y:760+fy,p:i=>(u-.35-i*.06)/.45});
    const a=suave((u-1.500)/.7);g.save();g.globalAlpha=a*.8;g.fillStyle='#fffdf8';g.fillRect(W/2-24-60,1020+fy,120,3);g.restore();
    linha(g,h.ref,W/2-24,1085+fy,44,a,'mincho');linha(g,'聖書のことば',W/2-24,1152+fy,38,a*.9,'mincho');
  }else{
    bloco(g,c.t.ja,{vertical:vert,fonte,max:vert?112:98,larg:vert?700:860,alt:ro?700:vert?980:640,y:ro?1170:vert?830:930,alfa:fim,p:i=>(u-.25-i*.045)/.38});
  }
  const f=suave((t-(TOTAL-.7))/.7);if(f>0){g.fillStyle=`rgba(0,0,0,${f*.85})`;g.fillRect(0,0,W,H)}
}

// Deixa pronto o quadro certo de cada cena real que aparece no instante t.
async function preparar(cenas,I,t){
  for(const c of cenas){const o=I[c.img];if(!o.em)continue;const u=t-c.i,d=c.d+.6;if(u<0)continue;if(u>d){o.fechar();continue}
    await o.em(Math.floor(u*FPS*Math.min(1,6.45/d)))}
}
async function fontes(){await Promise.all(['"Mincho Cartas"','"Gothic Cartas"'].map(f=>document.fonts.load(`800 40px ${f}`,'あ')))}
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const musicas={};
const pegaMusica=n=>musicas[n]??=fetch('musica/'+n+'.txt').then(r=>{if(!r.ok)throw new Error('música');return r.text()}).then(t=>t.split(' ')).catch(e=>{delete musicas[n];throw e});
async function escolheCodec(){
  if(!('VideoEncoder'in self)||!('VideoFrame'in self))return null;
  for(const[w,h]of[[1080,1920],[720,1280]])for(const codec of['avc1.640028','avc1.4d0028','avc1.42e028','avc1.42001f'])for(const hardwareAcceleration of['no-preference','prefer-software']){
    const c={codec,width:w,height:h,bitrate:w>800?7e6:5e6,framerate:FPS,hardwareAcceleration,avc:{format:'avc'}};
    try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch{}
  }
  return null;
}
async function video(tela,h,op,avanco,parou){
  const cenas=montar(h,op),I={};
  const[som]=await Promise.all([pegaMusica(op.musica),fontes(),...cenas.map(async c=>I[c.img]=await abre(c.img))]);
  const g=tela.getContext('2d',{alpha:false}),cfg=await escolheCodec();
  if(!cfg)return gravarAoVivo(tela,g,h,op,cenas,I,som,avanco,parou);
  const{Muxer,ArrayBufferTarget}=Mp4Muxer,alvo=new ArrayBufferTarget();
  const mux=new Muxer({target:alvo,video:{codec:'avc',width:cfg.width,height:cfg.height,frameRate:FPS},audio:{codec:'aac',sampleRate:SOM,numberOfChannels:2},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  let erro;const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>erro=e});enc.configure(cfg);
  let menor;if(cfg.width!==W){menor=document.createElement('canvas');menor.width=cfg.width;menor.height=cfg.height}
  const N=FPS*TOTAL;
  try{
    for(let i=0;i<N;i++){
      if(erro)throw erro;if(parou())throw new Error('parado');
      await preparar(cenas,I,i/FPS);quadro(g,h,op,cenas,I,i/FPS);
      if(menor)menor.getContext('2d').drawImage(tela,0,0,cfg.width,cfg.height);
      const f=new VideoFrame(menor||tela,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});
      enc.encode(f,{keyFrame:i%48===0});f.close();
      while(enc.encodeQueueSize>4)await new Promise(r=>setTimeout(r,4));
      if(i%3===0){avanco(i/N);await new Promise(r=>setTimeout(r))}
    }
    await enc.flush();if(erro)throw erro;
  }finally{if(enc.state!=='closed')enc.close();Object.values(I).forEach(c=>c.fechar?.())}
  const dur=QUADRO/SOM*1e6,asc=new Uint8Array([0x12,0x10]);
  som.forEach((s,i)=>mux.addAudioChunkRaw(b64(s),'key',Math.round(i*dur),Math.round(dur),i?undefined:{decoderConfig:{codec:'mp4a.40.2',sampleRate:SOM,numberOfChannels:2,description:asc}}));
  mux.finalize();avanco(1);
  return new Blob([alvo.buffer],{type:'video/mp4'});
}
// Celulares antigos: grava em tempo real (25 segundos).
function comCabecalho(q){const p=q.map(s=>{const d=b64(s),n=d.length+7,o=new Uint8Array(n);o.set([255,241,0x50,0x80|n>>11,n>>3&255,(n&7)<<5|31,252]);o.set(d,7);return o});return new Blob(p).arrayBuffer()}
async function gravarAoVivo(tela,g,h,op,cenas,I,som,avanco,parou){
  if(!self.MediaRecorder||!tela.captureStream)throw new Error('sem gravador');
  const tipo=['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!tipo)throw new Error('sem gravador');
  const ac=new(self.AudioContext||self.webkitAudioContext)();await ac.resume();
  const fonte=ac.createBufferSource();fonte.buffer=await ac.decodeAudioData(await comCabecalho(som));const saida=ac.createMediaStreamDestination();fonte.connect(saida);
  quadro(g,h,op,cenas,I,0);
  const fluxo=tela.captureStream(FPS);fluxo.addTrack(saida.stream.getAudioTracks()[0]);
  const partes=[],rec=new MediaRecorder(fluxo,{mimeType:tipo,videoBitsPerSecond:8e6});rec.ondataavailable=e=>partes.push(e.data);
  const fim=new Promise(r=>rec.onstop=r);rec.start();fonte.start();const t0=performance.now();
  await new Promise(r=>{const v=()=>{const t=(performance.now()-t0)/1000;if(t>=TOTAL||parou())return r();quadro(g,h,op,cenas,I,t);avanco(t/TOTAL);requestAnimationFrame(v)};v()});
  rec.stop();await fim;ac.close();if(parou())throw new Error('parado');
  return new Blob(partes,{type:tipo.split(';')[0]});
}

async function arte(tela,h,op){
  const fundo=op.fundo||op.imagens[4],im=await (fundo.startsWith('c:')?fotoCena(fundo.slice(2)):carregar(fundo));await fontes();
  tela.width=1080;tela.height=1350;const g=tela.getContext('2d',{alpha:false});
  pintura(g,im,.5,1.12,1.12,0,0,1080,1350);veu(g,1.35,1080,1350);
  const v=op.estilo!=='forte',m=bloco(g,h.versiculo.ja,{vertical:v,fonte:v?'mincho':'gothic',max:v?96:88,larg:v?820:900,alt:ROSTO.has(fundo)?520:v?860:720,x:540,y:ROSTO.has(fundo)?800:590});
  linha(g,h.autor,540,Math.max(1130,590+m.alt/2+70),48,1,'mincho');linha(g,h.ref,540,1212,36,.92,'mincho');
  return new Promise(r=>tela.toBlob(r,'image/jpeg',.93));
}
// Escolhe as quebras de linha que deixam a letra maior. fr = pedaços que não podem ser partidos.
const semPonto=l=>'、。'.includes(l.at(-1))?l.length-1:l.length;
// Pedaço muito comprido: parte onde começa uma palavra em kanji, ou no meio se não houver.
const miudos=f=>{if(f.length<=10)return[f];const k=[...f].map((c,i)=>i).filter(i=>i>1&&i<f.length-2&&/[ぁ-ん、。]/.test(f[i-1])&&/[一-龥ァ-ヶ「]/.test(f[i])),meio=f.length/2;
  let i=k.sort((a,b)=>Math.abs(a-meio)-Math.abs(b-meio))[0];if(!i){if(f.length<=13)return[f];i=Math.round(meio);while(i<f.length-1&&/[、。」』ーっゃゅょんッャュョン]/.test(f[i]))i++}
  return[...miudos(f.slice(0,i)),...miudos(f.slice(i))]};
function quebrar(fr,larg,alt,vert){
  let melhor;fr=fr.flatMap(miudos);
  for(let w=5;w<=18;w++){const L=[''];for(const f of fr){if(L.at(-1)&&(L.at(-1)+f).replace(/[、。]$/,'').length>w)L.push(f);else L[L.length-1]+=f}
    const m=Math.max(...L.map(l=>l.length)),t=vert?Math.min(alt/m/1.08,larg/L.length/1.5):Math.min(larg/m,alt/L.length/1.5);
    const curta=L.length>1&&L.at(-1).length<3?.9:1;if(!melhor||t*curta>melhor.t)melhor={t:t*curta,ja:L.join('\n')}}
  return melhor.ja;
}
// Tira aspas que ficaram sem par quando o versículo é só um pedaço da fala.
function aspas(fr){const t=fr.join('\u0001');let r=[...t];for(const[a,b]of['「」','『』']){const p=[];r.forEach((c,i)=>{if(c===a)p.push(i);else if(c===b){if(p.length)p.pop();else r[i]=''}});p.forEach(i=>r[i]='')}
  return r.join('').split('\u0001').filter(Boolean)}
// Divide o versículo em 1 a 3 telas, de preferência depois de um ponto ou vírgula.
function telas(texto,vert){
  let fr=aspas(texto.split('|'));const n=fr.join('').length,q=n<=50?1:n<=96?2:3,out=[];
  for(let k=q;k>1;k--){const alvo=fr.join('').length/k;let a=0,m;fr.slice(0,-1).forEach((f,i)=>{a+=f.length;const c=Math.abs(a-alvo)-(/。」?$/.test(f)?12:/[、」]$/.test(f)?7:0);if(!m||c<m.c)m={c,i}});out.push(fr.slice(0,m.i+1));fr=fr.slice(m.i+1)}
  out.push(fr);return out.map(f=>quebrar(f,vert?760:840,vert?1080:860,vert));
}
window.Motor={abre,escolheCodec,telas,quebrar,aspas,video,abre,preparar,arte,quadro,montar,carregar,fontes,TOTAL};
}
