const {sin,cos,min,max,abs,hypot,PI,exp,atan2,sqrt}=Math,TAU=PI*2;const cl=(x,a=0,b=1)=>min(b,max(a,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
let sd=5;const k=()=>(sd=sd*16807%2147483647)/2147483647;
const C=4,Rw=5,N=20,GX=c=>192+c*232,GY=r=>478+r*200,P=s=>[GX(s%C),GY(s/C|0)];
let START=10;const TQ=19.75;
const LV=[{t:2.9,n:5,d:.80,par:2},{t:8.0,n:7,d:.60,par:2},{t:13.75,n:9,d:.475,par:3}];
function loop(r0,c0,h,w){const L=[];for(let c=0;c<w;c++)L.push(r0*C+c0+c);for(let r=1;r<h;r++)L.push((r0+r)*C+c0+w-1);for(let c=w-2;c>=0;c--)L.push((r0+h-1)*C+c0+c);for(let r=h-2;r>0;r--)L.push((r0+r)*C+c0);return L}
const JAT=[[2,4],[1,3,5],[1,3,5,7]],RAT=[[],[6],[4,8]];
function build(seed){let s=seed*7919%2147483647;const r=()=>(s=s*48271%2147483647)/2147483647,ri=n=>r()*n|0;const mv=[],seen=new Set([START-1]);let lad=START-1,oj=0;
 LV.forEach((lv,li)=>{let t=lv.t,prev=-1;for(let q=0;q<lv.n;q++){const rows=()=>loop(ri(Rw-1),0,2,C),cols=()=>loop(0,ri(C-1),Rw,2),blk=()=>loop(ri(Rw-1),ri(C-1),2,2),tall=()=>loop(ri(Rw-2),ri(C-1),3,2);
   const jump=JAT[li].includes(q),ring=RAT[li].includes(q);const used=new Set(),G=[];let g=0;
   if(jump){const pairs=[];const nj=li?2:1;const cand=a=>{const x=a%C,y=a/C|0,o=[];for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2],[1,1],[1,-1],[-1,1],[-1,-1],[1,2],[-1,2],[1,-2],[-1,-2]]){const X=x+dx,Yy=y+dy;if(X>=0&&X<C&&Yy>=0&&Yy<Rw)o.push(Yy*C+X)}return o};
     const inc=r()<.72;while(pairs.length<nj&&g++<60){const a=!pairs.length&&inc?lad:ri(N),o=cand(a),b=o[ri(o.length)];if(used.has(a)||used.has(b)||(!inc&&(a===lad||b===lad)))continue;if(pairs.length){const p=pairs[0],A=P(p[0]),B=P(p[1]),E=P(a),D=P(b);let bad=0;for(let i=0;i<=10&&!bad;i++)for(let j=0;j<=10;j++)if(hypot(mix(A[0],B[0],i/10)-mix(E[0],D[0],j/10),mix(A[1],B[1],i/10)-mix(E[1],D[1],j/10))<225){bad=1;break}if(bad)continue}pairs.push([a,b]);used.add(a);used.add(b)}
     pairs.forEach(p=>G.push({J:p,sg:r()<.5?1:-1}));if(inc)oj++;
     if(li){g=0;while(g++<60){const x=[blk,tall][ri(2)]();if(x.some(v=>used.has(v)))continue;G.push({L:x,st:1});x.forEach(v=>used.add(v));break}}}
   else{let main,kind;if(ring){const O=loop(0,0,Rw,C),I=loop(1,1,3,2),f=r()<.5;G.push({L:f?O:O.reverse(),st:2},{L:f?I.reverse():I,st:1})}
    else{do{const u=r();kind=u<.36?0:u<.72?1:u<.86?2:3;main=[rows,cols,blk,tall][kind]()}while((!main.includes(lad)||kind===prev&&r()<.75)&&g++<200);prev=kind;const add=x=>{G.push({L:r()<.5?x:[...x].reverse(),st:x.length>4&&r()<[.2,.4,.5][li]?2:1});x.forEach(v=>used.add(v))};add(main);g=0;while(G.length<lv.par&&g++<80){const x=[rows,cols,blk,tall][ri(4)]();if(!x.some(v=>used.has(v)))add(x)}}}
   const m={t,li,G,jump};m.d=lv.d*(jump?1.18:G.some(x=>x.st>1)?1.34:1);
   for(const h of G){if(h.J){if(h.J[0]===lad){lad=h.J[1];break}if(h.J[1]===lad){lad=h.J[0];break}}else{const i=h.L.indexOf(lad);if(i>=0){lad=h.L[(i+h.st)%h.L.length];break}}}
   seen.add(lad);mv.push(m);t+=m.d+[.07,.05,.035][li]}lv.end=t});
 return[mv,lad,seen.size,oj]}
let MV=[],EV=[];
let clip=0,mi=0,ours=START-1;const fish=[...Array(N)].map((_,i)=>{const p=P(i);return{slot:i,x:p[0],y:p[1],a:-PI/2,ph:k()*TAU,ph2:k()*TAU,v:0,bend:0,z:0,s:.96+k()*.08,tone:k()}});
const RP=[],DR=[];function splash(x,y,p){RP.push([x,y,clip,p]);if(RP.length>14)RP.shift();for(let i=0;i<22*p+4;i++){const a=k()*TAU,v=(70+k()*230)*sqrt(p);DR.push({x:x+cos(a)*18,y:y+sin(a)*18,vx:cos(a)*v,vy:sin(a)*v-40,z:0,vz:260+k()*330,r:2+k()*4.2*sqrt(p),a:0})}}
// dolphin: one pass under the fish, one leap over the pond, then the goodbye
const DOL={on:0,x:0,y:0,a:0,z:0,ph:0,over:0,bend:0};let dz=0;
const PATH=[{t0:9.0,t1:11.6,p:[[-420,1500],[180,1250],[720,760],[1500,330]],z:0},{t0:15.6,t1:17.7,p:[[1500,1330],[850,1180],[260,800],[-460,300]],z:1}];
const bz=(p,u)=>{const v=1-u,q=i=>v*v*v*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u*u*u*p[3][i];return[q(0),q(1)]};
function dolphin(dt){DOL.on=0;for(const w of PATH)if(clip>=w.t0&&clip<=w.t1){const u=(clip-w.t0)/(w.t1-w.t0),a=bz(w.p,u),b=bz(w.p,min(1,u+.01)),c=bz(w.p,min(1,u+.12));DOL.on=1;DOL.over=w.z;DOL.x=a[0];DOL.y=a[1];const na=atan2(b[1]-a[1],b[0]-a[0]),nb=atan2(c[1]-b[1],c[0]-b[0]);DOL.a=na;DOL.bend=cl(((nb-na+PI)%TAU+TAU)%TAU-PI,-1,1);DOL.ph+=dt*7;const z0=DOL.z;DOL.z=w.z?max(0,sin(PI*cl((u-.27)/.46))):0;if(w.z){if(z0<=.001&&DOL.z>.001)splash(DOL.x+cos(na)*150,DOL.y+sin(na)*150,3.2);if(z0>.03&&DOL.z<=.03&&!w.dn){w.dn=1;splash(DOL.x+cos(na)*190,DOL.y+sin(na)*190,4)}}else if((clip*7|0)!==((clip-dt)*7|0))RP.push([DOL.x-cos(na)*180,DOL.y-sin(na)*180,clip,.45]),RP.length>14&&RP.shift()}}
function tick(dt){clip+=dt;for(;;){const m=MV[mi];if(!m)break;if(clip>=m.t&&!m.o)m.o=m.G.map(g=>(g.L||g.J).map(s=>fish.find(f=>f.slot===s)));if(clip>=m.t+m.d){m.G.forEach((g,q)=>g.L?g.L.forEach((s,i)=>{m.o[q][i].slot=g.L[(i+g.st)%g.L.length]}):(m.o[q][0].slot=g.J[1],m.o[q][1].slot=g.J[0]));mi++;continue}break}
 const tx=fish.map(f=>[...P(f.slot),0]);const m=MV[mi];if(m&&m.o){const u=cl((clip-m.t)/m.d),e=u*u*u*(u*(6*u-15)+10)*.5+sm(u)*.5;m.G.forEach((g,q)=>{if(g.L)g.L.forEach((s,i)=>{const n=g.L.length,w=e*g.st,j=w|0,f=w-j,A=P(g.L[(i+j)%n]),B=P(g.L[(i+j+1)%n]);tx[fish.indexOf(m.o[q][i])]=[mix(A[0],B[0],f),mix(A[1],B[1],f),0]});
   else{const w=mix(u,sm(u),.35),A=P(g.J[0]),B=P(g.J[1]),dx=B[0]-A[0],dy=B[1]-A[1],l=hypot(dx,dy),o=sin(PI*w)*64*g.sg,z=max(0,sin(PI*cl((u-.12)/.76)));[[0,w],[1,1-w]].forEach(([i,f])=>{const c=i?-1:1;tx[fish.indexOf(m.o[q][i])]=[A[0]+dx*f-dy/l*o*c,A[1]+dy*f+dx/l*o*c,z]})}})}
 fish.forEach((f,i)=>{const dry=1-tx[i][2];const sx=sin(clip*1.3+f.ph)*5*dry,sy=cos(clip*1.05+f.ph*1.7)*6*dry;const nx=tx[i][0]+sx,ny=tx[i][1]+sy,dx=(nx-f.x)/dt,dy=(ny-f.y)/dt,sp=hypot(dx,dy);const z0=f.z;f.z=tx[i][2];f.x=nx;f.y=ny;f.v+=(sp-f.v)*min(1,dt*10);if(z0<=.02&&f.z>.02||z0>.02&&f.z<=.02)splash(nx,ny,1);
  const go=sm((f.v-45)/130),want=go>.05?atan2(dy,dx):-PI/2+sin(clip*.9+f.ph)*.10;let d=want-f.a;d=((d+PI)%TAU+TAU)%TAU-PI;const mxw=(go>.05?11.5:7.5)*(f.z>.02?1.25:1);const wt=cl(d*(go>.05?15:7),-mxw,mxw);f.w=(f.w||0)+(wt-(f.w||0))*min(1,dt*22);f.a+=f.w*dt;f.bend+=(cl(f.w*.085,-.9,.9)-f.bend)*min(1,dt*10);f.ph2+=dt*(3.4+min(f.v,900)*.020)});
 for(let i=DR.length-1;i>=0;i--){const d=DR[i];d.a+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vz-=1250*dt;d.z+=d.vz*dt;if(d.z<0)DR.splice(i,1)}dolphin(dt)}

// a new pond every time: random start, random moves, always inside the same limits as the video
function deal(){START=1+Math.random()*N|0;ours=START-1;for(let g=0;g<20000;g++){const b=build(1+Math.random()*2e5|0);if(b[1]!==START-1&&b[2]>=11&&b[3]>=5&&LV[0].end<7.75&&LV[1].end<13.5&&LV[2].end<19.6||g>19990){MV=b[0];break}}
 clip=0;mi=0;RP.length=DR.length=0;DOL.on=0;DOL.z=0;PATH.forEach(w=>delete w.dn);fish.forEach((f,i)=>{const p=P(i);Object.assign(f,{slot:i,x:p[0],y:p[1],a:-PI/2,v:0,bend:0,z:0,w:0})});
 EV=[[1,'show']];MV.forEach(m=>EV.push([m.t,m.jump?'jump':'move',m.d]));LV.forEach((l,i)=>EV.push([l.t-.25,'level',i]));EV.push([16.15,'big'],[17,'big'],[TQ,'ask']);EV.sort((a,b)=>a[0]-b[0])}
