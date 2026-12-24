// Off the main thread: 1) remembers real pieces of the wall seen in earlier moments and lines them up,
// 2) redraws only what was never seen, with the LaMa inpainting model (Apache 2.0, github.com/advimman/lama).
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

const B=256,cl=(x,a,b)=>x<a?a:x>b?b:x;
const pass=(a,n,f)=>{for(const st of[1,B]){const o=new Float32Array(a.length);for(let i=0;i<a.length;i++){const p=st===1?i%B:i/B|0;o[i]=f(a,i,st,Math.max(-n,-p),Math.min(n,B-1-p))}a=o}return a};
const grow=(a,n)=>pass(a,n,(a,i,st,l,h)=>{let m=0;for(let k=l;k<=h;k++){const v=a[i+k*st];if(v>m)m=v}return m}),smooth=(a,n)=>pass(a,n,(a,i,st,l,h)=>{let m=0;for(let k=l;k<=h;k++)m+=a[i+k*st];return m/(h-l+1)});
// ---- pictures: full pixels, a grey pyramid for lining up, and where the person is
function view(d){const{w,h,px}=d,k=256/Math.max(w,h),gw=Math.round(w*k/8)*8,gh=Math.round(h*k/8)*8,g=new Float32Array(gw*gh);
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const x0=x*w/gw|0,x1=Math.max(x0+1,(x+1)*w/gw|0),y0=y*h/gh|0,y1=Math.max(y0+1,(y+1)*h/gh|0);let s=0,n=0;for(let b=y0;b<y1;b+=2)for(let a=x0;a<x1;a+=2){const i=(b*w+a)*4;s+=px[i]*.3+px[i+1]*.59+px[i+2]*.11;n++}g[y*gw+x]=s/n}
 const lv=[{w:gw,h:gh,g}];while(lv.length<4){const a=lv[lv.length-1],W=a.w>>1,H=a.h>>1,o=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*2*a.w+x*2;o[y*W+x]=(a.g[i]+a.g[i+1]+a.g[i+a.w]+a.g[i+a.w+1])/4}lv.push({w:W,h:H,g:o})}
 return{w,h,px,lv,man:grow(d.mask,12),t:performance.now()}}
const at=(m,u,v)=>m[cl((v+1)*128|0,0,255)*B+cl((u+1)*128|0,0,255)];
// ---- find how picture k must be bent to lie on picture b (u,v run from -1 to 1): shift, then tilt, then perspective
function solve(A,y,n){for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;if(Math.abs(A[p][i])<1e-9)return null;[A[i],A[p]]=[A[p],A[i]];[y[i],y[p]]=[y[p],y[i]];for(let j=i+1;j<n;j++){const f=A[j][i]/A[i][i];for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];y[j]-=f*y[i]}}for(let i=n-1;i>=0;i--){for(let k=i+1;k<n;k++)y[i]-=A[i][k]*y[k];y[i]/=A[i][i]}return y}
const warp=(H,u,v)=>{const z=H[6]*u+H[7]*v+1;return[(H[0]*u+H[1]*v+H[2])/z,(H[3]*u+H[4]*v+H[5])/z]};
function align(b,k){let H=[1,0,0,0,1,0,0,0],ga=1,of=0;
 {const p=b.lv[3],q=k.lv[3];let best=1e9,bx=0,by=0;const R=Math.round(p.w*.3),S=Math.round(p.h*.3);for(let sy=-S;sy<=S;sy++)for(let sx=-R;sx<=R;sx++){let n=0,a=0,c=0,aa=0,cc=0,ac=0;for(let y=0;y<p.h;y++){const Y=y+sy;if(Y<0||Y>=p.h)continue;for(let x=0;x<p.w;x++){const X=x+sx;if(X<0||X>=p.w)continue;if(at(b.man,(x+.5)/p.w*2-1,(y+.5)/p.h*2-1)||at(k.man,(X+.5)/p.w*2-1,(Y+.5)/p.h*2-1))continue;const f=p.g[y*p.w+x],g=q.g[Y*p.w+X];n++;a+=f;c+=g;aa+=f*f;cc+=g*g;ac+=f*g}}if(n<p.w*p.h*.14)continue;const va=aa-a*a/n,vc=cc-c*c/n,e=1-(ac-a*c/n)/Math.sqrt(va*vc+1)+.0004*(sx*sx+sy*sy);if(e<best){best=e;bx=sx;by=sy}}if(best>1e8)return null;H[2]=bx*2/p.w;H[5]=by*2/p.h}
 let err=1e9,cnt=0;
 for(const[l,np,its]of[[3,2,8],[2,6,14],[1,6,14],[1,8,10],[0,8,12]]){const p=b.lv[l],q=k.lv[l],n=np+2,step=l===0?2:1;let lam=1e-3;
  for(let it=0;it<its;it++){const A=Array.from({length:n},()=>new Float64Array(n)),Y=new Float64Array(n),J=new Float64Array(n);let e=0,c=0;
   for(let y=1;y<p.h-1;y+=step)for(let x=1+(y&step-1);x<p.w-1;x+=step){const u=(x+.5)/p.w*2-1,v=(y+.5)/p.h*2-1;if(at(b.man,u,v))continue;const z=H[6]*u+H[7]*v+1,U=(H[0]*u+H[1]*v+H[2])/z,V=(H[3]*u+H[4]*v+H[5])/z,X=(U+1)*q.w/2-.5,Q=(V+1)*q.h/2-.5;if(X<1||Q<1||X>q.w-3||Q>q.h-3||at(k.man,U,V))continue;
    const xi=X|0,yi=Q|0,fx=X-xi,fy=Q-yi,o=yi*q.w+xi,g=q.g,i00=g[o],i10=g[o+1],i01=g[o+q.w],i11=g[o+q.w+1],I=(i00*(1-fx)+i10*fx)*(1-fy)+(i01*(1-fx)+i11*fx)*fy,gx=((i10-i00)*(1-fy)+(i11-i01)*fy)*q.w/2*ga/z,gy=((i01-i00)*(1-fx)+(i11-i10)*fx)*q.h/2*ga/z,r=ga*I+of-p.g[y*p.w+x],ar=Math.abs(r),wt=ar<6?1:6/ar;e+=Math.min(ar,40);c++;
    if(np===2){J[0]=gx;J[1]=gy}else{J[0]=gx*u;J[1]=gx*v;J[2]=gx;J[3]=gy*u;J[4]=gy*v;J[5]=gy;if(np===8){const m=-(gx*U+gy*V);J[6]=m*u;J[7]=m*v}}J[np]=I/64;J[np+1]=1;
    for(let i=0;i<n;i++){const s=wt*J[i];Y[i]-=s*r;for(let j=i;j<n;j++)A[i][j]+=s*J[j]}}
   if(c<p.w*p.h/(step*step)*.1)return null;err=e/c;cnt=c/(p.w*p.h/(step*step));for(let i=0;i<n;i++){A[i][i]*=1+lam;A[i][i]+=1e-6;for(let j=0;j<i;j++)A[i][j]=A[j][i]}const d=solve(A,Y,n);if(!d)return null;
   if(np===2){H[2]+=d[0];H[5]+=d[1]}else for(let i=0;i<np;i++)H[i]+=d[i];ga=cl(ga+d[np]/64,.4,2.5);of=cl(of+d[np+1],-60,60);let m=0;for(let i=0;i<np;i++)m=Math.max(m,Math.abs(d[i]));if(m<4e-5)break}}
 // sane bend only
 if(Math.abs(H[0]-1)>.35||Math.abs(H[4]-1)>.35||Math.abs(H[1])>.6||Math.abs(H[3])>.6||Math.abs(H[6])>.25||Math.abs(H[7])>.25)return null;return{H,ga,of,err,cnt}}
// ---- the current room: base picture plus, per cell, how much is still a guess (1) or real (0)
let base=null,mem=[],master=null;   // master: the last wall that was painted in full
let why='';
function lay(k,old){const f=align(base,k);why=f?'err '+f.err.toFixed(1):'no match';if(!f||f.err>7)return 0;const{H,ga,of}=f,gu=base.guess,add=new Float32Array(B*B);let n=0;
 for(let y=0;y<B;y++)for(let x=0;x<B;x++){const i=y*B+x;if(gu[i]<(old?.6:.02))continue;const[U,V]=warp(H,(x+.5)/128-1,(y+.5)/128-1);const lim=old?1.25:.985;if(U<-lim||V<-lim||U>lim||V>lim)continue;if(at(k.man,U,V)>0)continue;add[i]=1;n++}
 // the wall behind the person cannot look like the person: where it does, the tracker missed a bit of them
 if(!old){const like=new Float32Array(B*B),tint=(o,u,v)=>{const x=cl((u+1)/2*o.w|0,1,o.w-2),y=cl((v+1)/2*o.h|0,1,o.h-2);let a=0,b=0,c=0;for(const q of[0,2,-2]){const i=((y+(q>0?1:q<0?-1:0))*o.w+x)*4+(q*4);a+=o.px[i];b+=o.px[i+1];c+=o.px[i+2]}return[a/3,b/3,c/3]};
  for(let y=0;y<B;y++)for(let x=0;x<B;x++){const i=y*B+x;if(!add[i])continue;const u=(x+.5)/128-1,v=(y+.5)/128-1,[U,V]=warp(H,u,v),a=tint({w:base.w,h:base.h,px:base.raw},u,v),b=tint(k,U,V);const d=Math.abs(a[0]-ga*b[0]-of)+Math.abs(a[1]-ga*b[1]-of)+Math.abs(a[2]-ga*b[2]-of);like[i]=d<42?1:0}
  const l=smooth(like,5),t=smooth(add,5);for(let i=0;i<add.length;i++)if(add[i]&&l[i]>.45*t[i]){add[i]=0;n--}}
 if(n<30)return 0;
 // does it agree with the real picture right beside the gap?
 const p=base.lv[0],q=k.lv[0],ring=grow(add,7);let e=0,c=0;for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const u=(x+.5)/p.w*2-1,v=(y+.5)/p.h*2-1;if(!at(ring,u,v)||at(base.man,u,v)>0)continue;const[U,V]=warp(H,u,v),X=Math.round((U+1)*q.w/2-.5),Y=Math.round((V+1)*q.h/2-.5);if(X<0||Y<0||X>=q.w||Y>=q.h||at(k.man,U,V))continue;e+=Math.min(50,Math.abs(ga*q.g[Y*q.w+X]+of-p.g[y*p.w+x]));c++}
 why+=' ring '+(e/Math.max(1,c)).toFixed(1)+' n '+n;if(c>40&&e/c>11)return 0;
 // soft edge towards what stays a guess, none towards what is already real
 const keep=new Float32Array(B*B);for(let i=0;i<add.length;i++)keep[i]=gu[i]>=.02&&!add[i]?1:0;const far=smooth(grow(keep,3),3),W=base.w,Ht=base.h,w=k.w,h=k.h,o=base.px,s=k.px;
 const wt=new Float32Array(B*B);for(let i=0;i<wt.length;i++)wt[i]=add[i]?1-far[i]:0;const near=smooth(grow(wt,2),1);
 for(let y=0;y<Ht;y++){const v=(y+.5)/Ht*2-1;for(let x=0;x<W;x++){const u=(x+.5)/W*2-1,ci=cl((v+1)*128|0,0,255)*B+cl((u+1)*128|0,0,255);if(near[ci]<=0||gu[ci]<=0)continue;
   const cx=(u+1)*128-.5,cy=(v+1)*128-.5,ax=cl(cx|0,0,254),ay=cl(cy|0,0,254),tx=cl(cx-ax,0,1),ty=cl(cy-ay,0,1),j=ay*B+ax,mixf=m=>(m[j]*(1-tx)+m[j+1]*tx)*(1-ty)+(m[j+B]*(1-tx)+m[j+B+1]*tx)*ty;const a=Math.min(1,mixf(near)*1.15)*Math.min(1,mixf(gu)*2);if(a<=.01)continue;
   const z=H[6]*u+H[7]*v+1,U=(H[0]*u+H[1]*v+H[2])/z,V=(H[3]*u+H[4]*v+H[5])/z,X=(U+1)*w/2-.5,Y=(V+1)*h/2-.5;const Xc=old?cl(X,0,w-2.01):X,Yc=old?cl(Y,0,h-2.01):Y;if(Xc<0||Yc<0||Xc>w-2||Yc>h-2)continue;const xi=Xc|0,yi=Yc|0,fx=Xc-xi,fy=Yc-yi,q0=(yi*w+xi)*4,di=(y*W+x)*4;
   for(let c2=0;c2<3;c2++){const t=(s[q0+c2]*(1-fx)+s[q0+4+c2]*fx)*(1-fy)+(s[q0+w*4+c2]*(1-fx)+s[q0+w*4+4+c2]*fx)*fy;o[di+c2]=o[di+c2]*(1-a)+(ga*t+of)*a}}}
 for(let i=0;i<gu.length;i++)if(wt[i]>.9)gu[i]=old?.5:0;base.used=(base.used||0)+1;return n}
const left=()=>{let n=0,m=0;for(let i=0;i<B*B;i++){n+=base.guess[i]>.02;m+=base.man[i]>0}return m?n/m:0};
const send=(id,extra)=>{const c=base.px.slice();base.fresh=0;if(!extra.quick)master={w:base.w,h:base.h,px:base.px.slice(),mask:new Float32Array(B*B)};postMessage({id,px:c,w:base.w,h:base.h,left:left(),...extra},[c.buffer])};
async function dream(){const{w,h,px,guess}=base,im=new Float32Array(3*B*B),m=new Float32Array(B*B),n=new Float32Array(B*B);for(let y=0;y<h;y+=2){const b=y*B/h|0;for(let x=0;x<w;x+=2){const i=b*B+(x*B/w|0),s=(y*w+x)*4;n[i]++;for(let k=0;k<3;k++)im[k*B*B+i]+=px[s+k]}}for(let i=0;i<m.length;i++){m[i]=guess[i]>.02?1:0;for(let k=0;k<3;k++)im[k*B*B+i]/=255*Math.max(1,n[i])}
 const d=(await net.run({image:new ort.Tensor('float32',im,[1,3,B,B]),mask:new ort.Tensor('float32',m,[1,1,B,B])})).out.data,sf=smooth(m,4);
 for(let y=0;y<h;y++){const cy=cl((y+.5)*B/h-.5,0,B-1.001),yi=cy|0,fy=cy-yi;for(let x=0;x<w;x++){const cx=cl((x+.5)*B/w-.5,0,B-1.001),xi=cx|0,fx=cx-xi,j=yi*B+xi,a00=(1-fx)*(1-fy),a10=fx*(1-fy),a01=(1-fx)*fy,a11=fx*fy,a=cl((sf[j]*a00+sf[j+1]*a10+sf[j+B]*a01+sf[j+B+1]*a11)*2-.9,0,1);if(a<=0)continue;const i=(y*w+x)*4;for(let k=0;k<3;k++){const q=k*B*B+j;px[i+k]=px[i+k]*(1-a)+255*(d[q]*a00+d[q+1]*a10+d[q+B]*a01+d[q+B+1]*a11)*a}}}}
function remember(k){let m=mem.findIndex(o=>{let a=0,b=0;for(let i=0;i<B*B;i+=3){if(o.man[i]||k.man[i])b++;if(o.man[i]&&k.man[i])a++}return a/Math.max(1,b)>.94});if(m>=0)mem.splice(m,1);mem.push(k);while(mem.length>(k.w*k.h>1.5e6?5:7))mem.shift();mem=mem.filter(o=>k.t-o.t<25000)}
let line=Promise.resolve();
onmessage=e=>{const d=e.data;line=line.then(async()=>{try{
 if(d.forget){mem=[];base=master=null;return}
 if(d.settle){if(base&&base.id===d.id&&base.carried)for(const o of[...mem].reverse())if(left()>.004&&o.raw!==base.raw)base.fresh=(base.fresh||0)+lay(o);if(base&&base.id===d.id&&base.fresh>30){if(left()>.004)await dream();send(d.id,{more:true})}postMessage({settled:true});return}
 const k=view(d);if(d.key){remember(k);if(base&&base.id===d.id&&left()>.004){const n=lay(k);postMessage({dbg:why});base.fresh=(base.fresh||0)+n;
  // enough new real wall: repaint the rest so that it fits the real parts, then show it
  if(!d.hold&&base.fresh>400){if(left()>.004)await dream();send(d.id,{more:true})}}postMessage({ack:true});return}
 await ready;const t=performance.now();base=k;base.id=d.id;base.raw=k.px;base.px=k.px.slice();base.guess=k.man.slice();remember(k);const holes=()=>{let n=0;for(const g of base.guess)n+=g>.6;return n};let quick=false;
 // in a hurry: carry the finished wall over from a moment ago instead of painting it anew
 if(d.quick&&master&&master.w===k.w&&master.h===k.h){lay(view(master),true);quick=holes()<=20;base.carried=quick}
 let real=0;if(!quick){base.px=k.px.slice();base.guess=k.man.slice();for(const o of[...mem].reverse())if(o!==k&&left()>.004)lay(o);real=1-left();if(left()>.002)await dream()}postMessage({dbg:'quick '+quick+' '+why});send(d.id,{ms:performance.now()-t,real,quick})
}catch(x){postMessage({id:d.id,error:String(x&&x.message||x)})}})};
