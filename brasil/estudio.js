// Monta os vídeos e artes da aba Brasil: seis formatos desenhados quadro a quadro.
{
const W=1080,H=1920,FPS=24,SOM=44100;
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),suave=x=>{x=lim(x);return x*x*(3-2*x)},sai=x=>1-(1-lim(x))**4,mola=x=>{x=lim(x);return x===0?0:x===1?1:1+2**(-9*x)*Math.sin((x*9-.75)*2.1)*-1};
const acaso=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const semente=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const CORES={
  papel:{nome:'Papel',bg:'#f5ecd8',ink:'#1d2433',a:'#d9432a',b:'#23718f',c:'#f2b632'},
  noite:{nome:'Noite',bg:'#101d38',ink:'#fbf5e6',a:'#ffc23d',b:'#4fc3b8',c:'#e8604c',esc:1},
  mata:{nome:'Mata',bg:'#0c4638',ink:'#f6f8e8',a:'#f9ca3e',b:'#8fdcb4',c:'#ff8a5c',esc:1},
  sol:{nome:'Sol',bg:'#ffc62e',ink:'#241c10',a:'#b92716',b:'#17557d',c:'#fff4d2'},
  uva:{nome:'Uva',bg:'#2b1747',ink:'#fdf5ff',a:'#ff8f5e',b:'#96d2ff',c:'#ffd45e',esc:1},
  ceu:{nome:'Céu',bg:'#bfe3f2',ink:'#10273a',a:'#c93a22',b:'#0d5f86',c:'#ffffff'}
};
const F={titulo:'"Bricolage BR"',mao:'"Shantell BR"',forte:'"Anton BR"',texto:'Atkinson'};
const FORMATOS={
  desenho:{nome:'Desenho explicado',dica:'Quadro que se desenha sozinho',icone:'pencil',cor:'papel'},
  quiz:{nome:'Quiz com relógio',dica:'Três opções e contagem',icone:'help-circle',cor:'uva'},
  mito:{nome:'Pensam x está escrito',dica:'O que dizem e o que a Bíblia diz',icone:'arrows-split',cor:'noite'},
  caminho:{nome:'Passo a passo',dica:'Caminho com três paradas',icone:'route',cor:'mata'},
  conversa:{nome:'Conversa de celular',dica:'Mensagens entre amigos',icone:'message-circle',cor:'ceu'},
  impacto:{nome:'Texto forte',dica:'Frases grandes com cenas reais',icone:'bolt',cor:'noite'}
};
// Cena real que combina com o assunto de cada frase, pelo desenho escolhido para ela.
const CENA={};for(const[c,l]of Object.entries({estrelas:'moon-stars moon star sparkles',via_lactea:'world planet telescope infinity clock-play triangle crown',onda:'ripple anchor fish droplet',veleiro:'sailboat',corredor:'users-group users list-check scale news',vela:'candle flame campfire bulb key cross',estrada:'road route walk map-pin arrows-split compass car',chuva_luz:'cloud-rain mood-sad heart-broken bed mood-neutral volume-off message-off',mar_sol:'sunrise sun heart heart-handshake message-heart arrow-up',mar_ouro:'sunset hourglass calendar home-heart user-heart',floresta:'tree plant-2 seeding shovel wind paw',girassol:'apple gift mood-happy basket palette',barco:'run door door-exit door-enter lock lock-open ghost',estrada_neve:'clock battery-1 device-mobile repeat',cafe:'home tools-kitchen-2 bread friends message-circle glass-full cake book script',fogos:'confetti trophy bolt speakerphone music',neve:'snowflake feather',fogos2:'building coins cash credit-card device-tv swords mask',parque:'user baby-carriage ear shoe',lago:'eye bath cloud brain',flores:'heart-check pencil writing'}))l.split(' ').forEach(i=>CENA[i]=c);
const RESERVA=['mar_sol','lago','riacho','mar_ouro','estrada','floresta'];
const cenaDe=(i,s)=>CENA[i]||RESERVA[s%RESERVA.length];
const PINTURAS=['amanhecer','andes','arco_iris','caverna','golfo','gruta','margem','montanha','nuvens','ruinas','tempestade','trovoada','vale','lua_mar'];

let prontas;const fontes=()=>prontas??=Promise.all([['Bricolage BR','bricolage-grotesque'],['Shantell BR','shantell-sans'],['Anton BR','anton']].map(([n,a])=>new FontFace(n,`url(brasil/${a}.woff2)`).load().then(f=>document.fonts.add(f)))).then(()=>Promise.all([document.fonts.load('700 40px Atkinson','ã'),document.fonts.load('400 40px Atkinson','ã')])).catch(e=>{prontas=null;throw e});

// ---------- roteiro em trechos ----------
const ponto=s=>/[.!?…:"]$/.test(s.trim())?s.trim():s.trim()+'.';
function trechos(R,f){
  const s=[],p=(tipo,txt,x={})=>txt&&txt.trim()&&s.push({tipo,txt:txt.trim(),fala:ponto(txt),...x});
  const bs=()=>R.b.forEach((b,i)=>p('frase',b,{n:i,icone:R.i[i]}));
  if(f==='mito'&&R.m){p('mito',R.m,{antes:'Muita gente pensa assim:',fala:'Muita gente pensa assim: '+ponto(R.m)});bs();p('verso',R.v)}
  else if(f==='quiz'&&R.o){p('pergunta',R.q);s.push({tipo:'opcoes',txt:'',fala:'',fixo:4.2});p('resposta',R.o[0]);bs();p('verso',R.v)}
  else{p('pergunta',R.q);bs();p('verso',R.v)}
  p('fim',R.cta);
  return s;
}
function tempos(s,f){let t=0;s.forEach((x,i)=>{const lido=1.15+x.txt.length*.06;x.i=t;x.d=x.fixo||Math.max(1.7,x.voz?x.voz.duration+(x.tipo==='verso'?.75:.42):lido);if(i===0&&!x.voz)x.d=Math.max(2.4,x.d);if(i===s.length-1)x.d+=1.1;t+=x.d});return t}

// ---------- pincéis ----------
const cache={};
function traco(n){return cache[n]??=(TRACOS[n]||TRACOS.heart).map(d=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);return{p:new Path2D(d),l:e.getTotalLength()+.01}})}
function icone(g,n,cx,cy,tam,p,cor,esp=1.55,t=0){
  if(p<=0)return;const T=traco(n),tot=T.reduce((a,b)=>a+b.l,0);let falta=tot*lim(p);
  const q=Math.floor(t*6),j=acaso(q+semente(n));g.save();g.translate(cx,cy);g.rotate((j()-.5)*.022);g.translate((j()-.5)*4,(j()-.5)*4);g.scale(tam/24,tam/24);g.translate(-12,-12);g.strokeStyle=cor;g.lineWidth=esp;g.lineCap=g.lineJoin='round';
  for(const x of T){if(falta<=0)break;if(falta<x.l){g.setLineDash([falta,x.l+9])}else g.setLineDash([]);g.stroke(x.p);falta-=x.l}
  g.setLineDash([]);g.restore();
}
function mancha(g,cx,cy,r,cor,s,p=1){if(p<=0)return;const a=acaso(s),n=9,P=[];for(let i=0;i<n;i++){const k=i/n*Math.PI*2,q=r*(.86+a()*.28)*mola(p);P.push([cx+Math.cos(k)*q,cy+Math.sin(k)*q])}
  g.fillStyle=cor;g.beginPath();for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];i?g.quadraticCurveTo(A[0],A[1],m[0],m[1]):g.moveTo(m[0],m[1])}const A=P[0],B=P[1];g.quadraticCurveTo(A[0],A[1],(A[0]+B[0])/2,(A[1]+B[1])/2);g.fill()}
function orbita(g,cx,cy,r,P,s,u){const a=acaso(s);for(let i=0;i<7;i++){const k=a()*Math.PI*2+u*(.12+a()*.16)*(i%2?1:-1),q=r*(1.02+a()*.3),z=9+a()*17,p=lim((u-.35-i*.06)/.4);if(p<=0)continue;g.save();g.translate(cx+Math.cos(k)*q,cy+Math.sin(k)*q);g.scale(mola(p),mola(p));g.fillStyle=[P.cor.a,P.cor.b,P.cor.c][i%3];g.strokeStyle=g.fillStyle;g.lineWidth=7;g.beginPath();g.arc(0,0,z,0,7);i%3?g.fill():g.stroke();g.restore()}}
function raios(g,cx,cy,r,cor,p){if(p<=0||p>=1)return;g.save();g.strokeStyle=cor;g.lineWidth=12;g.lineCap='round';g.globalAlpha=1-p*p;for(let i=0;i<12;i++){const k=i/12*Math.PI*2+.2,a=r*(1+.35*sai(p)),b=a+60*(1-p);g.beginPath();g.moveTo(cx+Math.cos(k)*a,cy+Math.sin(k)*a);g.lineTo(cx+Math.cos(k)*b,cy+Math.sin(k)*b);g.stroke()}g.restore()}
// Texto que cabe sozinho na caixa; p revela palavra por palavra. Devolve a altura usada.
const memo=new Map();
function arranja(g,txt,o){
  const k=[txt,o.w,o.h,o.max,o.f,o.lh].join('|');let r=memo.get(k);if(r)return r;
  const pal=txt.split(/\s+/),lh=o.lh||1.12;let tam=o.max;
  for(;;){g.font=`${o.peso||800} ${tam}px ${o.f}`;const e=g.measureText(' ').width,L=[[]];let x=0,ok=true;
    for(const w of pal){const l=g.measureText(w).width;if(l>o.w)ok=false;if(x&&x+e+l>o.w){L.push([]);x=0}L.at(-1).push({w,l});x+=(x?e:0)+l}
    // Evita uma palavra curta sozinha na última linha.
    if(L.length>1&&L.at(-1).length===1&&L.at(-2).length>2&&L.at(-1)[0].w.length<7)L.at(-1).unshift(L.at(-2).pop());
    if((ok&&L.length*tam*lh<=o.h)||tam<=30){r={tam,L,e,alt:L.length*tam*lh,lh};break}tam-=Math.max(2,Math.round(tam*.04))}
  if(memo.size>400)memo.clear();memo.set(k,r);return r;
}
function texto(g,txt,o){
  if(o.caixa)txt=txt.toLocaleUpperCase('pt-BR');
  const r=arranja(g,txt,o),n=r.L.flat().length,topo=o.y-(o.meio===false?0:r.alt/2);let k=0;
  g.save();g.globalAlpha=(o.alfa??1);g.textBaseline='middle';g.textAlign='left';g.font=`${o.peso||800} ${r.tam}px ${o.f}`;
  r.L.forEach((l,i)=>{const larg=l.reduce((a,b)=>a+b.l,0)+r.e*(l.length-1);let x=o.al==='e'?o.x:o.x-larg/2;const y=topo+(i+.5)*r.tam*r.lh;
    for(const{w,l:lw}of l){const q=o.p===undefined?1:lim((o.p*n-k)*1.25+.02),ult=k>=n-(o.dest??0);k++;
      if(q>0){const s=o.p===undefined?1:.7+.3*mola(q);g.save();g.globalAlpha=(o.alfa??1)*lim(q*2.5);g.translate(x+lw/2,y);g.scale(s,s);
        if(o.sombra){g.fillStyle=o.sombra;g.fillText(w,-lw/2+r.tam*.05,r.tam*.06)}
        g.fillStyle=ult&&o.cd?o.cd:o.cor;g.fillText(w,-lw/2,0);g.restore()}
      x+=lw+r.e}});
  g.restore();return r.alt;
}
const roda=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function ligado(g,cor,x1,y1,x2,y2,p,esp=9){if(p<=0)return;g.save();g.strokeStyle=cor;g.lineWidth=esp;g.lineCap='round';const n=26;g.beginPath();for(let i=0;i<=n*lim(p);i++){const k=i/n,x=x1+(x2-x1)*k,y=y1+(y2-y1)*k+Math.sin(k*Math.PI*3)*7;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore()}

// ---------- fundos ----------
function cobre(g,im,z,w,h,dx=0){const s=im.src instanceof Object?im.src:im,iw=im.width,ih=im.height,k=Math.max(w/iw,h/ih)*z;g.drawImage(s,(w-iw*k)/2+dx,(h-ih*k)/2,iw*k,ih*k)}
function pontos(g,cor,w,h,dx,dy){g.save();g.fillStyle=cor;g.globalAlpha=.16;for(let y=((dy%60)+60)%60;y<h;y+=60)for(let x=((dx%60)+60)%60;x<w;x+=60)g.fillRect(x-3,y-3,6,6);g.restore()}
function fundo(g,P,k,u,t,w=W,h=H){
  const C=P.cor,s=P.s[k],im=P.fundos?.[k];g.globalAlpha=1;g.fillStyle=C.bg;g.fillRect(0,0,w,h);
  if(im){
    cobre(g,im,1.03+.07*lim(u/s.d),w,h);if(P.fmt!=='impacto'){g.save();g.globalAlpha=C.esc?.72:.8;g.fillStyle=C.bg;g.fillRect(0,0,w,h);g.restore()}
    else{g.save();g.globalAlpha=.5;g.fillStyle='#05080d';g.fillRect(0,0,w,h);g.restore()}
    return}
  if(P.fundo==='liso')return;
  // Desenho do próprio assunto, grande e apagado, atrás do texto.
  const ic=s.icone||P.R.i[k%3];g.save();g.globalAlpha=.09;for(let i=0;i<5;i++){const a=acaso(P.sem+i*13),x=a()*w,y=(a()*h+t*(i%2?-14:14)+h*2)%(h+300)-150;icone(g,P.R.i[(i+k)%3]||ic,x,y,230+a()*170,1,C.ink,1.3)}g.restore();
}

// ---------- formatos ----------
const etiqueta=(g,txt,x,y,bg,cor,p=1,f=F.titulo,tam=44)=>{if(p<=0)return;g.save();g.font=`800 ${tam}px ${f}`;const l=g.measureText(txt).width+56;g.translate(x,y);g.scale(mola(p),mola(p));g.fillStyle=bg;roda(g,-l/2,-tam*.85,l,tam*1.7,18);g.fill();g.fillStyle=cor;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,3);g.restore()};
// Quanto da fala já passou, para o texto acompanhar a voz.
const pal=(s,u)=>lim(s.voz?(u+.12)/(s.voz.duration*.96):u/Math.min(s.d*.55,.35+s.txt.length*.03));
const visto=s=>s.primeiro?undefined:1;
function verso(g,P,s,u,cy=820,cor=P.cor){
  const y=cy;icone(g,'book',W/2,y-430,190,u/.7,cor.a,1.5,u);
  const a=texto(g,`“${s.txt}”`,{x:W/2,y,w:850,h:600,max:84,f:F.titulo,cor:cor.ink,p:pal(s,u),lh:1.18});
  etiqueta(g,P.R.r,W/2,y+a/2+105,cor.a,cor.bg,(u-.35)/.4);
}
function fim(g,P,s,u,cor=P.cor){
  icone(g,'send',W/2,560,270,u/.8,cor.a,1.5,u);raios(g,W/2,560,190,cor.c||cor.a,(u-.6)/.7);
  texto(g,s.txt,{x:W/2,y:930,w:840,h:430,max:96,f:F.titulo,cor:cor.ink,p:pal(s,u)});
  const c=P.R.crenca;if(c)texto(g,`Crença ${c.n} de 28: ${c.nome}`,{x:W/2,y:1330,w:880,h:110,max:40,f:F.texto,peso:700,cor:cor.ink,alfa:suave((u-.8)/.5)*.85,lh:1.25})
}
const DES={
desenho(g,P,k,u,t){
  // Quadro branco gigante: a câmera anda de um desenho para o outro.
  const C=P.cor,pos=i=>[(i%2)*1180,i*1500],[ax,ay]=pos(Math.max(0,k-1)),[bx,by]=pos(k),m=k?suave(u/.6):1,cx=ax+(bx-ax)*m,cy=ay+(by-ay)*m;
  if(!P.fundos){g.fillStyle=C.bg;g.fillRect(0,0,W,H);pontos(g,C.ink,W,H,-cx,-cy)}else fundo(g,P,k,u,t);
  g.save();g.translate(-cx,-cy);
  for(let i=Math.max(0,k-1);i<=k;i++){const s=P.s[i],[x,y]=pos(i),v=i<k?9:u-(k?.35:0);g.save();g.translate(x,y);
    if(i>0&&v>-1){const[px,py]=pos(i-1);ligado(g,C.b,px-x+W/2+(i%2?360:-360),py-y+1430,W/2+(i%2?-300:300),330,i<k?1:u/.6,8)}
    if(s.tipo==='pergunta'){const z=1+.07*(1-sai(u/.5));g.translate(W/2,700);g.scale(i?1:z,i?1:z);g.translate(-W/2,-700);
      const a=texto(g,s.txt,{x:W/2,y:620,w:880,h:640,max:138,f:F.mao,cor:C.ink,cd:C.a,dest:1,p:i===0?undefined:pal(s,v)});ligado(g,C.a,W/2-300,650+a/2,W/2+300,650+a/2,v/.5);
      P.R.i.forEach((n,q)=>icone(g,n,250+q*290,1230,200,i?(v-.25-q*.25)/.7:.62+v*.5,[C.a,C.b,C.ink][q],1.5,t))}
    else if(s.tipo==='frase'){mancha(g,W/2,640,300,s.n%2?C.b+'38':C.c+'70',P.sem+i,v/.5);orbita(g,W/2,640,330,P,P.sem+i,v);icone(g,s.icone,W/2,640+Math.sin(v*2.1)*9,430,v/1,C.ink,1.35,t);raios(g,W/2,640,330,C.a,(v-.9)/.6);
      texto(g,s.txt,{x:W/2,y:1190,w:880,h:400,max:92,f:F.mao,cor:C.ink,cd:C.a,dest:1,p:pal(s,v),lh:1.16})}
    else if(s.tipo==='verso')verso(g,P,s,Math.max(0,v),840);else fim(g,P,s,Math.max(0,v));
    g.restore()}
  g.restore();
},
quiz(g,P,k,u,t){
  const C=P.cor,s=P.s[k];fundo(g,P,k,u,t);
  if(!P.R.o){DES.caminho(g,P,k,u,t);return}
  if(k<=2){const z=k?1:1+.06*(1-sai(u/.5));g.save();g.translate(W/2,520);g.scale(z,z);g.translate(-W/2,-520);texto(g,P.R.q,{x:W/2,y:520,w:900,h:460,max:116,f:F.titulo,cor:C.ink});g.restore();
    const tt=k===1?u:k===2?99:-1,ord=P.ordem;
    ord.forEach((o,i)=>{const p=k?1:(u-.25-i*.18)/.4,y=950+i*190,certa=o===0,res=k===2;if(p<=0)return;g.save();g.translate((1-sai(p))*300,0);g.globalAlpha=lim(p*2)*(res&&!certa?.3:1);
      const pul=res&&certa?1+.05*Math.sin(lim(u/.5)*Math.PI):1;g.translate(W/2,y);g.scale(pul,pul);g.fillStyle=res&&certa?'#1f9d63':C.ink;roda(g,-440,-78,880,156,30);g.fill();
      g.fillStyle=res&&certa?'#fff':C.bg;g.font=`800 60px ${F.titulo}`;g.textBaseline='middle';g.textAlign='left';g.fillText('ABC'[i],-396,4);texto(g,P.R.o[o],{x:-300,y:2,w:690,h:130,max:58,f:F.titulo,cor:res&&certa?'#fff':C.bg,al:'e',lh:1.05});
      if(res&&certa)icone(g,'check',372,0,110,u/.3,'#fff',2.4);g.restore()});
    if(k===1){const r=1-lim(u/(s.d-.25)),n=Math.max(1,Math.ceil(r*3));g.save();g.fillStyle=C.ink+'33';roda(g,100,780,880,22,11);g.fill();g.fillStyle=r<.34?C.a:C.c;roda(g,100,780,Math.max(22,880*r),22,11);g.fill();g.restore()}
    if(k===2)raios(g,W/2,950+ord.indexOf(0)*190,460,C.c,u/.6);return}
  if(s.tipo==='frase')cartaz(g,P,s,u,t);else if(s.tipo==='verso')verso(g,P,s,u);else fim(g,P,s,u);
},
mito(g,P,k,u,t){
  const C=P.cor,s=P.s[k];
  if(!P.R.m){DES.impacto(g,P,k,u,t);return}
  if(s.tipo==='mito'){fundo(g,P,k,u,t);
    etiqueta(g,s.antes,W/2,440,C.ink,C.bg,1,F.titulo,52);const z=1+.05*(1-sai(u/.5));g.save();g.translate(W/2,850);g.scale(z,z);g.translate(-W/2,-850);const a=texto(g,`“${s.txt}”`,{x:W/2,y:850,w:880,h:640,max:140,f:F.titulo,cor:C.ink});g.restore();
    const f=(u-s.d+.75)/.4;if(f>0){g.save();g.translate(W/2,850);g.rotate(-.12);g.scale(2-mola(lim(f)),2-mola(lim(f)));g.globalAlpha=lim(f*3);g.strokeStyle=C.a;g.lineWidth=14;roda(g,-330,-100,660,200,24);g.stroke();g.fillStyle=C.bg+'e6';g.fill();g.fillStyle=C.a;g.font=`400 130px ${F.forte}`;g.textAlign='center';g.textBaseline='middle';g.fillText('SERÁ MESMO?',0,8);g.restore()}
    return}
  fundo(g,P,k,u,t);
  // Metade de baixo sobe como uma cortina com o que está escrito.
  if(s.tipo==='verso'){const D={...C,bg:C.a,ink:C.esc?C.bg:'#fff',a:C.esc?C.bg:'#fff'};g.save();g.fillStyle=C.a;const y=H*(1-sai(u/.45));g.fillRect(0,y,W,H);g.beginPath();g.rect(0,y,W,H);g.clip();etiqueta(g,'O que está escrito',W/2,330,D.ink,C.a,(u-.15)/.4,F.titulo,52);verso(g,P,s,Math.max(0,u-.15),900,D);g.restore();return}
  if(s.tipo==='frase')cartaz(g,P,s,u,t);else fim(g,P,s,u);
},
caminho(g,P,k,u,t){
  const C=P.cor,s=P.s[k];fundo(g,P,k,u,t);
  if(s.tipo==='pergunta'){const z=1+.06*(1-sai(u/.5));g.save();g.translate(W/2,760);g.scale(z,z);g.translate(-W/2,-760);const a=texto(g,s.txt,{x:W/2,y:760,w:900,h:700,max:142,f:F.titulo,cor:C.ink,cd:C.a,dest:1});g.restore();[0,1,2].forEach(i=>{const p=(u-.3-i*.15)/.4;if(p>0){g.save();g.translate(330+i*210,860+a/2+90);g.scale(mola(p),mola(p));g.fillStyle=[C.a,C.b,C.c][i];g.beginPath();g.arc(0,0,64,0,7);g.fill();g.fillStyle=C.esc?C.bg:i===2?C.ink:'#fff';g.font=`800 64px ${F.titulo}`;g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,0,4);g.restore()}});return}
  if(s.tipo!=='frase'){s.tipo==='verso'?verso(g,P,s,u):fim(g,P,s,u);return}
  const n=s.n,X=i=>i%2?700:380,Y=i=>470+i*430;
  g.save();g.font=`800 44px ${F.titulo}`;
  for(let i=0;i<=n;i++){const v=i<n?9:u;
    if(i>0){const p=i<n?1:u/.5;g.save();g.strokeStyle=C.ink;g.globalAlpha=.55;g.lineWidth=12;g.lineCap='round';g.setLineDash([2,34]);g.beginPath();const N=30;for(let q=0;q<=N*lim(p);q++){const f=q/N,x=(X(i-1)>540?830:250)+((X(i)>540?830:250)-(X(i-1)>540?830:250))*suave(f),y=Y(i-1)+430*f;q?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore()}
    const q=(v-(i?.3:0))/.4;if(q<=0)continue;const lx=i%2?830:250,tx=i%2?90:420;
    g.save();g.translate(lx,Y(i));g.scale(mola(q),mola(q));g.fillStyle=[C.a,C.b,C.c][i];g.beginPath();g.arc(0,0,132,0,7);g.fill();g.restore();icone(g,P.R.i[i],lx,Y(i),160,(v-.3)/.7,C.esc?C.bg:i===2&&!C.esc?C.ink:'#fff',1.8,t);
    texto(g,P.R.b[i],{x:tx,y:Y(i),w:570,h:360,max:70,f:F.titulo,cor:C.ink,al:'e',p:i<n?undefined:pal(s,Math.max(0,v-.05)),alfa:i<n?.6:1,lh:1.14})}
  g.restore();
},
conversa(g,P,k,u,t){
  const C=P.cor;fundo(g,P,k,u,t);if(P.s[k].tipo==='fim'){fim(g,P,P.s[k],u);return}
  g.fillStyle=C.b;g.fillRect(0,0,W,330);g.fillStyle=C.esc?C.bg:'#fff';g.beginPath();g.arc(170,235,62,0,7);g.fill();icone(g,'user',170,235,88,1,C.b,1.8);
  g.fillStyle=C.esc?C.bg:'#fff';g.textAlign='left';g.textBaseline='middle';g.font=`800 54px ${F.titulo}`;g.fillText('Meu amigo',264,214);
  const s=P.s[k],dig=k&&u<.45&&(s.tipo!=='fim');g.font=`400 38px ${F.texto}`;g.fillText(dig?'digitando…':'on-line',264,268);
  const B=P.s.map((x,i)=>{const meu=x.tipo!=='pergunta',tx=x.tipo==='verso'?`“${x.txt}” ${P.R.r}`:x.txt,r=arranja(g,tx,{w:700,h:1400,max:62,f:F.texto,peso:700,lh:1.2});return{meu,tx,r,h:r.alt+62,x}});
  let tot=0;const topo=[];B.forEach((b,i)=>{topo.push(tot);tot+=b.h+30});
  const ate=i=>topo[i]+B[i].h,sobe=i=>Math.max(0,ate(i)-1090),rol=k?sobe(k-1)+(sobe(k)-sobe(k-1))*suave((u-.1)/.35):0;
  g.save();g.beginPath();g.rect(0,330,W,H);g.clip();
  for(let i=0;i<=k;i++){const b=B[i],p=i<k||k===0?1:lim((u-.38)/.3);if(p<=0)continue;const L=Math.max(...b.r.L.map(l=>l.reduce((a,c)=>a+c.l,0)+b.r.e*(l.length-1)))+76,y=400+topo[i]-rol,x=b.meu?W-90-L:70;
    g.save();g.translate(b.meu?x+L:x,y+b.h);g.scale(.6+.4*mola(p),.6+.4*mola(p));g.globalAlpha=lim(p*2);g.translate(b.meu?-L:0,-b.h);
    const bg=b.x.tipo==='verso'?C.a:b.meu?C.b:C.esc?C.ink:'#fff',co=b.x.tipo==='verso'?(C.esc?C.bg:'#fff'):b.meu?(C.esc?C.bg:'#fff'):C.esc?C.bg:C.ink;
    g.fillStyle=bg;roda(g,0,0,L,b.h,b.meu?[38,38,8,38]:[38,38,38,8]);g.fill();texto(g,b.tx,{x:38,y:b.h/2,w:700,h:1400,max:62,f:F.texto,peso:700,cor:co,al:'e',lh:1.2});g.restore()}
  g.restore();
},
impacto(g,P,k,u,t){
  const C=P.cor,s=P.s[k];fundo(g,P,k,u,t);const D=P.fundos?{...C,ink:'#fffdf6',a:C.esc?C.a:C.c,bg:C.esc?C.bg:C.ink}:C;
  if(s.tipo==='verso'){verso(g,P,s,u,840,D);return}if(s.tipo==='fim'){fim(g,P,s,u,D);return}
  const q=s.tipo==='pergunta'||s.tipo==='mito',z=q&&k===0?1+.08*(1-sai(u/.45)):1+.03*lim(u/s.d);g.save();g.translate(W/2,860);g.scale(z,z);g.translate(-W/2,-860);
  if(!q)icone(g,s.icone,180,400,200,(u-.1)/.6,D.a,1.7,t);
  texto(g,s.txt,{x:80,y:q?830:940,w:900,h:q?1000:760,max:q?215:180,f:F.forte,peso:400,caixa:1,cor:D.ink,cd:D.a,dest:s.txt.split(' ').length>3?2:1,al:'e',p:k===0?undefined:pal(s,u),lh:1.13,sombra:P.fundos?'#0009':null});g.restore();
}};
function cartaz(g,P,s,u,t){const C=P.cor;mancha(g,W/2,620,290,C.b+'55',P.sem+s.n,u/.45);orbita(g,W/2,620,320,P,P.sem+s.n,u);icone(g,s.icone,W/2,620+Math.sin(u*2.1)*9,400,u/.9,C.ink,1.4,t);raios(g,W/2,620,320,C.a,(u-.75)/.6);texto(g,s.txt,{x:W/2,y:1160,w:880,h:420,max:98,f:F.titulo,cor:C.ink,cd:C.a,dest:1,p:pal(s,u),lh:1.14})}
function quadro(g,P,t){let k=P.s.findIndex(s=>t<s.i+s.d);if(k<0)k=P.s.length-1;g.save();DES[P.fmt](g,P,k,t-P.s[k].i,t);g.restore()}

// ---------- som ----------
const nota=m=>440*2**((m-69)/12);
function musica(ac,dest,est,tot,sem){
  if(est==='nenhuma')return;const r=acaso(sem),tom=[-3,0,2,-5][sem%4];
  const toca=(tipo,m,t,d,v,at=.01,corte=2400)=>{const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type=tipo;o.frequency.value=nota(m+tom);f.type='lowpass';f.frequency.value=corte;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(f).connect(g).connect(dest);o.start(t);o.stop(t+d+.05)};
  const R=ac.sampleRate,ru=ac.createBuffer(1,R*.3|0,R),rd=ru.getChannelData(0);for(let i=0;i<rd.length;i++)rd[i]=r()*2-1;
  const chiado=(t,d,v,fq,tipo='highpass')=>{const b=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();b.buffer=ru;f.type=tipo;f.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);b.connect(f).connect(g).connect(dest);b.start(t,0,d)};
  const bumbo=(t,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.3);o.connect(g).connect(dest);o.start(t);o.stop(t+.35)};
  if(est==='ritmo'){const b=60/98,A=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]];for(let i=0;i*b/2<tot;i++){const t=i*b/2,c=A[Math.floor(i/16)%4];if(i%4===0)bumbo(t,.55);if(i%4===2)chiado(t,.14,.2,1500,'bandpass');chiado(t,.04,i%2?.07:.035,7000);if([0,3,6,10,14].includes(i%16))toca('triangle',c[0]-(i%16===14?0:12)+12,t,.38,.34,.006,700);if([2,5,7,11,13].includes(i%16))toca('square',c[1+Math.floor(r()*3)]+12,t,.22,.05,.004,1900)}}
  else if(est==='misterio'){const b=60/76,A=[[38,62,65,69],[34,62,65,70],[43,62,67,70],[45,61,64,69]];for(let i=0;i*b<tot;i++){const t=i*b,c=A[Math.floor(i/4)%4];if(i%4===0){c.forEach((m,q)=>toca('sawtooth',m-(q?0:0),t,b*4.3,q?.035:.09,.9,q?620:260))}bumbo(t,.22);if(i%2===0)bumbo(t+.2,.12);[.5,1.5].forEach(q=>i%2===0&&toca('sine',c[1+Math.floor(r()*3)]+12,t+q*b,1.5,.11,.01,3000))}}
  else{const b=60/108,A=[[48,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69]];for(let i=0;i*b/2<tot;i++){const t=i*b/2,c=A[Math.floor(i/8)%4];if(i%8===0)toca('triangle',c[0],t,.8,.3,.01,900);if([0,3,4,6].includes(i%8))c.slice(1).forEach((m,q)=>toca('triangle',m+12,t+q*.012,.32,.1,.003,3200));if(i%4===2){chiado(t,.09,.14,1800,'bandpass')}if(i%8===6&&r()>.4)toca('sine',c[1+Math.floor(r()*3)]+24,t+b/4,.5,.09)}}
}
function efeitos(ac,dest,P){
  const T=(fq,t,d,v,tipo='sine',ate)=>{if(t<0)return;const o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(fq,t);if(ate)o.frequency.exponentialRampToValueAtTime(ate,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.02)};
  P.s.forEach((s,k)=>{if(s.tipo==='opcoes'){for(let q=0;q<s.d-.3;q+=.5)T(q%1?1250:1650,s.i+q,.05,.22,'square');return}
    if(s.tipo==='resposta'){T(784,s.i,.35,.22);T(1175,s.i+.12,.5,.22);return}
    if(s.tipo==='mito')T(170,s.i+s.d-.7,.35,.5,'triangle',70);
    if(k)P.fmt==='conversa'?(T(880,s.i+.36,.09,.16),T(1320,s.i+.43,.12,.14)):T(280,s.i,.16,.2,'triangle',760);
    if(s.tipo==='fim')T(1047,s.i+.55,.6,.13)});
}
async function mistura(P){
  const n=Math.ceil(P.tot*SOM),ac=new OfflineAudioContext(2,n,SOM),fim=ac.createDynamicsCompressor();fim.threshold.value=-8;fim.ratio.value=8;fim.attack.value=.003;fim.release.value=.12;fim.connect(ac.destination);
  const mu=ac.createGain(),fx=ac.createGain(),temVoz=P.s.some(s=>s.voz);fx.gain.value=.5;fx.connect(fim);mu.connect(fim);const alto=temVoz?.5:.85,baixo=temVoz?.2:.85;mu.gain.setValueAtTime(alto,0);
  P.s.forEach(s=>{if(!s.voz)return;const b=ac.createBufferSource(),g=ac.createGain();b.buffer=s.voz;g.gain.value=1;b.connect(g).connect(fim);const t=s.i+(s===P.s[0]?.05:.16);b.start(t);mu.gain.setTargetAtTime(baixo,Math.max(0,t-.08),.06);mu.gain.setTargetAtTime(alto,t+s.voz.duration,.15)});
  mu.gain.setTargetAtTime(0,Math.max(0,P.tot-.7),.2);
  musica(ac,mu,P.musica,P.tot,P.sem);efeitos(ac,fx,P);return ac.startRendering();
}
async function aac(buf){
  const w=new Worker('brasil/aac.worker.js');let n=0;const esp=new Map();w.onmessage=({data:d})=>{const p=esp.get(d.id);esp.delete(d.id);d.success?p[0](d.data):p[1](d.error)};
  let falha;w.onerror=e=>{falha=new Error('som');esp.forEach(p=>p[1](falha))};const pede=(type,data,tr=[])=>new Promise((a,b)=>{if(falha)return b(falha);esp.set(++n,[a,b]);w.postMessage({id:n,command:{type,data}},tr)});
  try{const{ctx,frameSize:q,extradata}=await pede('init',{numberOfChannels:2,sampleRate:SOM,bitrate:128000}),l=buf.getChannelData(0),r=buf.getChannelData(1),out=[],ps=[];
    for(let i=0;i<buf.length;i+=q){const f=new Float32Array(q*2);for(let j=0;j<q&&i+j<buf.length;j++){f[j*2]=l[i+j];f[j*2+1]=r[i+j]}ps.push(pede('encode',{ctx,audioData:f.buffer,timestamp:i},[f.buffer]));if(ps.length>60){for(const x of await Promise.all(ps.splice(0)))out.push(...x.packets)}}
    for(const x of await Promise.all(ps))out.push(...x.packets);out.push(...(await pede('flush',{ctx})).packets);return{asc:new Uint8Array(extradata),q,ps:out}}finally{w.terminate()}
}

// ---------- preparo e gravação ----------
function projeto(R,o){
  const P={R,fmt:o.formato,cor:CORES[o.cor]||CORES[FORMATOS[o.formato].cor],fundo:o.fundo||'assunto',musica:o.musica,sem:semente(R.q+(o.volta||0)),ordem:[0,1,2]};
  const a=acaso(P.sem);for(let i=2;i>0;i--){const j=Math.floor(a()*(i+1));[P.ordem[i],P.ordem[j]]=[P.ordem[j],P.ordem[i]]}
  P.s=trechos(R,o.formato);P.s[0].primeiro=true;return P;
}
async function fundos(P,video=true){
  const f=P.fundo==='assunto'?(P.fmt==='impacto'?'cena':null):P.fundo;if(f!=='cena'&&f!=='pintura')return;
  let ant;P.nomes=P.s.map((s,k)=>{const i=s.icone||P.R.i[k%3];let n=f==='cena'?'c:'+cenaDe(i,P.sem+k):PINTURAS[(P.sem+k*3)%PINTURAS.length];if(n===ant)n=f==='cena'?'c:'+RESERVA[(P.sem+k)%RESERVA.length]:PINTURAS[(P.sem+k*3+1)%PINTURAS.length];return ant=n});
  P.fundos=await Promise.all(P.nomes.map(n=>Motor.abre(n)));
}
async function gravar(tela,P,avanco,parou){
  await Promise.all([fontes(),fundos(P)]);P.tot=tempos(P.s,P.fmt);
  const g=tela.getContext('2d',{alpha:false}),cfg=await Motor.escolheCodec();if(!cfg)throw new Error('sem gravador');
  avanco(0,'Preparando o som…');const som=await aac(await mistura(P));
  const{Muxer,ArrayBufferTarget}=Mp4Muxer,alvo=new ArrayBufferTarget(),mux=new Muxer({target:alvo,video:{codec:'avc',width:cfg.width,height:cfg.height,frameRate:FPS},audio:{codec:'aac',sampleRate:SOM,numberOfChannels:2},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  let erro;const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>erro=e});enc.configure(cfg);let menor;if(cfg.width!==W){menor=document.createElement('canvas');menor.width=cfg.width;menor.height=cfg.height}
  const N=Math.round(P.tot*FPS);
  try{for(let i=0;i<N;i++){if(erro)throw erro;if(parou())throw new Error('parado');const t=i/FPS;
      if(P.fundos){const k=Math.max(0,P.s.findIndex(s=>t<s.i+s.d)),s=P.s[k],c=P.fundos[k];if(c.em)await c.em(Math.min(155,Math.floor((t-s.i)*FPS*Math.min(1,6.4/s.d))));if(k&&P.fundos[k-1].em&&P.fundos[k-1].viva)P.fundos[k-1].fechar()}
      quadro(g,P,t);if(menor)menor.getContext('2d').drawImage(tela,0,0,cfg.width,cfg.height);
      const f=new VideoFrame(menor||tela,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:i%48===0});f.close();
      while(enc.encodeQueueSize>4)await new Promise(r=>setTimeout(r,4));if(i%3===0){avanco(i/N);await new Promise(r=>setTimeout(r))}}
    await enc.flush();if(erro)throw erro}finally{if(enc.state!=='closed')enc.close();P.fundos?.forEach(c=>c.fechar?.())}
  const dur=som.q/SOM*1e6;som.ps.forEach((p,i)=>mux.addAudioChunkRaw(new Uint8Array(p.encodedData),'key',Math.round(i*dur),Math.round(dur),i?undefined:{decoderConfig:{codec:'mp4a.40.2',sampleRate:SOM,numberOfChannels:2,description:som.asc}}));
  mux.finalize();avanco(1);return new Blob([alvo.buffer],{type:'video/mp4'});
}
// ---------- artes: carrossel de 5 telas 1080x1350 ----------
async function artes(R,o){
  const P=projeto(R,o),C=P.cor,w=1080,h=1350,out=[];await Promise.all([fontes(),fundos(P)]);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{alpha:false});
  const D=P.fundos&&P.fmt==='impacto'?{...C,ink:'#fffdf6',a:C.esc?C.a:C.c,bg:C.esc?C.bg:C.ink}:C,forte=o.formato==='impacto'?{f:F.forte,peso:400,caixa:1}:o.formato==='desenho'?{f:F.mao}:{f:F.titulo};
  const base=k=>{g.setTransform(1,0,0,1,0,0);fundo(g,P,Math.min(k,P.s.length-1),1,k*3,w,h);if(o.formato==='desenho'&&!P.fundos)pontos(g,C.ink,w,h,0,0)};
  const pe=n=>{for(let i=0;i<5;i++){g.fillStyle=D.ink;g.globalAlpha=i===n?1:.3;g.beginPath();g.arc(w/2-80+i*40,h-58,i===n?10:7,0,7);g.fill()}g.globalAlpha=1};
  const guarda=()=>new Promise((a,b)=>c.toBlob(x=>x?a(x):b(new Error('arte')),'image/jpeg',.93));
  base(0);const mito=o.formato==='mito'&&R.m;if(mito)etiqueta(g,'Muita gente pensa assim:',w/2,170,D.ink,D.bg,1,F.titulo,48);
  icone(g,R.i[0],w/2,mito?1010:960,300,1,D.a,1.4);texto(g,mito?`“${R.m}”`:R.q,{x:w/2,y:mito?540:480,w:920,h:mito?560:640,max:170,cor:D.ink,cd:D.a,dest:mito?0:1,lh:1.12,...forte});
  g.fillStyle=D.ink;g.font=`700 38px ${F.texto}`;g.textAlign='center';g.fillText('Arraste para o lado',w/2-20,h-108);icone(g,'arrow-right',w/2+190,h-120,46,1,D.ink,2.4);pe(0);out.push(await guarda());
  for(let i=0;i<3;i++){base(i+1);mancha(g,w/2,410,250,D.b+'55',P.sem+i);icone(g,R.i[i],w/2,410,340,1,D.ink,1.4);texto(g,R.b[i],{x:w/2,y:930,w:900,h:480,max:112,cor:D.ink,cd:D.a,dest:1,lh:1.16,...forte});pe(i+1);out.push(await guarda())}
  base(4);g.fillStyle=D.ink;texto(g,R.q,{x:w/2,y:150,w:920,h:170,max:66,cor:D.ink,f:F.titulo});
  R.b.forEach((b,i)=>{const y=350+i*165;g.fillStyle=[D.a,D.b,D.c][i];g.beginPath();g.arc(140,y,62,0,7);g.fill();icone(g,R.i[i],140,y,76,1,D.esc||i===2?D.bg===C.bg&&!D.esc?D.ink:D.bg:'#fff',1.9);texto(g,b,{x:236,y,w:760,h:140,max:46,cor:D.ink,f:F.titulo,al:'e',lh:1.14})});
  if(R.v){g.fillStyle=D.a;roda(g,70,825,940,330,34);g.fill();const cl=C.esc?C.bg:'#fff';const a=texto(g,`“${R.v}”`,{x:w/2,y:965,w:850,h:210,max:54,cor:cl,f:F.titulo,lh:1.18});g.fillStyle=cl;g.font=`700 38px ${F.texto}`;g.textAlign='center';g.fillText(R.r,w/2,1118)}
  g.fillStyle=D.ink;g.font=`700 40px ${F.texto}`;g.textAlign='center';g.fillText('Salve para ler de novo',w/2,1222);pe(4);out.push(await guarda());return out;
}
async function previa(tela,R,o,t){const P=projeto(R,o);await Promise.all([fontes(),fundos(P)]);P.tot=tempos(P.s,P.fmt);quadro(tela.getContext('2d',{alpha:false}),P,t===undefined?1.6:t*P.tot);P.fundos?.forEach(c=>c.fechar?.());return P}
window.Estudio={CORES,FORMATOS,trechos,projeto,tempos,gravar,artes,previa,quadro,fundos,fontes,ponto};
}
