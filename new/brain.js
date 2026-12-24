// Runs the LaMa inpainting model (Apache 2.0, github.com/advimman/lama) off the main thread.
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
importScripts(ORT+'ort.wasm.min.js');
ort.env.wasm.wasmPaths=ORT;ort.env.wasm.numThreads=1;ort.env.logLevel='error';
let net=null;
async function load(){
 const url='room.onnx',name='invisible-room-1';let box=null,hit=null;
 try{box=await caches.open(name);hit=await box.match(url)}catch{}
 let bytes;
 if(hit)bytes=new Uint8Array(await hit.arrayBuffer());
 else{const r=await fetch(url);if(!r.ok)throw Error('model '+r.status);const all=+r.headers.get('content-length')||SIZE;const rd=r.body.getReader(),parts=[];let n=0,said=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;const p=Math.min(99,Math.round(n/all*100));if(p!==said){said=p;postMessage({progress:p})}}
  bytes=new Uint8Array(n);let o=0;for(const p of parts){bytes.set(p,o);o+=p.length}
  try{await box?.put(url,new Response(bytes.slice().buffer))}catch{}}
 postMessage({progress:100});
 net=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false});
}
const SIZE=55e6,ready=load();ready.then(()=>postMessage({ready:true}),e=>postMessage({error:String(e&&e.message||e)}));
onmessage=async e=>{try{await ready;const t=performance.now(),o=await net.run({image:new ort.Tensor('float32',e.data.image,[1,3,256,256]),mask:new ort.Tensor('float32',e.data.mask,[1,1,256,256])});const d=o.out.data;postMessage({id:e.data.id,out:d,ms:performance.now()-t},[d.buffer])}catch(x){postMessage({id:e.data.id,error:String(x&&x.message||x)})}};
