// Transforma texto em fala dentro do próprio celular. Baixa a voz uma vez e guarda no aparelho.
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/',ESP='https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/';
const PIPER=n=>`https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/${n}/medium/pt_BR-${n}-medium.onnx`;
const KOK='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/';
const VOZES={faber:{t:'p',u:PIPER('faber')},cadu:{t:'p',u:PIPER('cadu')},jeff:{t:'p',u:PIPER('jeff')},dora:{t:'k',e:'pf_dora'},alex:{t:'k',e:'pm_alex'}};
const avisa=(p,q)=>postMessage({t:'passo',p,q});
let abertas={},ortOk,espOk;
async function baixar(u,q){
  let c;try{c=await caches.open('vozes-v1');const r=await c.match(u);if(r)return r.arrayBuffer()}catch{}
  const r=await fetch(u);if(!r.ok)throw Error('rede');const tot=+r.headers.get('content-length')||0,l=r.body.getReader(),ps=[];let n=0;
  for(;;){const{done,value}=await l.read();if(done)break;ps.push(value);n+=value.length;if(tot)avisa(Math.min(1,n/tot),q)}
  const b=new Blob(ps);try{await c?.put(u,new Response(b))}catch{}return b.arrayBuffer();
}
function motor(){if(!ortOk){importScripts(ORT+'ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=ORT;ortOk=true}}
async function abrir(n){
  motor();const v=VOZES[n];if(abertas.n===n||(v.t==='k'&&abertas.t==='k'))return abertas;
  try{await abertas.s?.release()}catch{}abertas={};
  const b=await baixar(v.t==='p'?v.u:KOK+'onnx/model_quantized.onnx','voz');avisa(1,'abrindo');
  abertas={n,t:v.t,s:await ort.InferenceSession.create(b,{executionProviders:['wasm']})};
  if(v.t==='k')abertas.voc=JSON.parse(new TextDecoder().decode(await baixar(KOK+'tokenizer.json','voz'))).model.vocab;
  return abertas;
}
// Pronúncia (espeak-ng). Só é preciso para frases que não vieram prontas com o site.
async function pronuncia(txt){
  if(!espOk){importScripts(ESP+'piper_phonemize.js');espOk=true}
  let saida='',erro='';
  const m=await createPiperPhonemize({print:x=>saida+=x+'\n',printErr:x=>erro+=x+'\n',locateFile:u=>ESP+u});
  m.callMain(['-l','pt-br','--input',JSON.stringify([{text:txt}]),'--espeak_data','/espeak-ng-data']);
  const l=saida.trim().split('\n').filter(Boolean).map(x=>JSON.parse(x));if(!l.length)throw Error('pronuncia');
  l.forEach(x=>{const k=x.phoneme_ids.filter(i=>i>2);if(k.length===x.phonemes.length)x.phonemes.forEach((c,q)=>IDS[c]=k[q])});
  return l.map(x=>x.phonemes.join('')).join(' ').match(/[^.!?]+[.!?]*/g).map(x=>x.trim()).filter(Boolean);
}
// Número de cada som nas vozes Piper.
const IDS={"!":4," ":3,",":8,".":10,":":11,";":12,"?":13,"-":9,"'":5,"(":6,")":7,"a":14,"b":15,"ˈ":120,"i":21,"l":24,"j":22,"æ":39,"f":19,"o":27,"ɪ":74,"m":25,"ˌ":121,"u":33,"d":17,"k":23,"ŋ":44,"ʊ":100,"t":32,"e":18,"p":28,"n":26,"ɔ":54,"v":34,"y":37,"s":31,"z":38,"w":35,"ɾ":92,"ɛ":61,"ʃ":96,"̃":141,"ə":59,"r":30,"ʒ":108,"ɐ":50,"ɡ":66,"x":36,"ɲ":82,"ː":122,"ʎ":104};
async function frase(a,n,f,vel){
  let d,sr;
  if(a.t==='p'){
    const ids=[1,0];for(const c of f)if(IDS[c]!==undefined)ids.push(IDS[c],0);ids.push(2);
    const r=await a.s.run({input:new ort.Tensor('int64',BigInt64Array.from(ids.map(BigInt)),[1,ids.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.from([BigInt(ids.length)])),scales:new ort.Tensor('float32',Float32Array.from([.6,1/vel,.75]))});
    d=r.output.data;sr=22050;
  }else{
    const e=new Float32Array(await baixar(`${KOK}voices/${VOZES[n].e}.bin`,'voz')),voc=a.voc;
    const s=f.replace(/\u0361/g,'').replace(/tʃ/g,'ʧ').replace(/dʒ/g,'ʤ').replace(/r/g,'ɾ').replace(/g/g,'ɡ').replace(/-/g,'');
    const ids=[0,...[...s].map(c=>voc[c]).filter(x=>x!==undefined).slice(0,508),0],k=Math.min(ids.length-2,509)*256;
    const r=await a.s.run({input_ids:new ort.Tensor('int64',BigInt64Array.from(ids.map(BigInt)),[1,ids.length]),style:new ort.Tensor('float32',e.slice(k,k+256),[1,256]),speed:new ort.Tensor('float32',[vel])});
    d=Object.values(r)[0].data;sr=24000;
  }
  let i=0,j=d.length,p=0;for(const x of d)p=Math.max(p,Math.abs(x));const c=Math.max(.004,p*.02);while(i<j&&Math.abs(d[i])<c)i++;while(j>i&&Math.abs(d[j-1])<c)j--;
  d=Float32Array.from(d.slice(Math.max(0,i-sr*.03|0),Math.min(d.length,j+sr*.07|0)));if(p>0)for(let q=0;q<d.length;q++)d[q]*=.89/p;
  return{d,sr};
}
async function falar(n,txt,pr,vel){
  const a=await abrir(n),ps=[];for(const f of pr||await pronuncia(txt))ps.push(await frase(a,n,f,vel));
  const sr=ps[0].sr,vao=sr*.2|0,d=new Float32Array(ps.reduce((s,x)=>s+x.d.length+vao,-vao));let o=0;for(const x of ps){d.set(x.d,o);o+=x.d.length+vao}
  return{d,sr};
}
let fila=Promise.resolve();
onmessage=({data:{id,op,voz,txt,pr,vel=1}})=>{fila=fila.then(async()=>{try{
  if(op==='pronuncia')postMessage({t:'ok',id,r:await pronuncia(txt)});
  else if(op==='abrir'){await abrir(voz);postMessage({t:'ok',id})}
  else{const r=await falar(voz,txt,pr,vel);postMessage({t:'ok',id,r},[r.d.buffer])}
}catch(e){console.error(e);postMessage({t:'erro',id,m:String(e?.message||e)})}})};
