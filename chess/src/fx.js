import * as THREE from 'three';
// one shader for every piece: wood or stone that can freeze and break, or heat up and melt
export const NOISE = `float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
vec2 cell(vec3 x){vec3 n=floor(x),f=fract(x);float a=8.,b=8.;for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec3 g=vec3(float(i),float(j),float(k));vec3 r=g+h33(n+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b)-sqrt(a));}
vec3 hot(float e){return mix(mix(vec3(.45,.012,0.),vec3(1.,.13,.004),smoothstep(.0,.45,e)),vec3(1.,.42,.05),smoothstep(.5,1.2,e))*e;}`;
const DEF = `attribute vec4 aCen;attribute float aCi;uniform float uT,uBreak,uCrack,uMelt,uH,uSeed,uSplit,uForce,uVap;
float r1(float s){return fract(sin((aCi+uSeed)*12.9898+s*78.233)*43758.5453);}
mat3 rotA(vec3 a,float t){a=normalize(a);float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void deform(inout vec3 p,inout vec3 n){
 if(uCrack>0.||uBreak>0.){vec3 c=aCen.xyz;float sz=aCen.w;vec3 q=p-c;vec3 o=vec3(c.x,0.,c.z);float ro=length(o);o/=ro+.02;vec3 ax=vec3(r1(1.)-.5,r1(2.)-.5,r1(3.)-.5)+.01;float cr=uCrack*.010*(1.+r1(9.));mat3 R=rotA(ax,uCrack*.035*(r1(4.)-.5)*2.);vec3 m=c+(o+vec3(0.,.4*(r1(5.)-.3),0.))*cr;
  float t=uBreak-(uForce>1.4?0.:(1.-c.y/uH)*.42)-r1(6.)*.10;if(uBreak>0.&&t>0.){float g=5.2;vec2 a=vec2(r1(7.)-.5,r1(8.)-.5);vec2 dir=o.xz*(.35+.65*r1(10.))+a*.55;float vh=(.28+.62*r1(11.)*(.4+c.y/uH))*uForce;float vy=(.25+1.25*r1(12.)*(.35+c.y/uH*.8))*mix(1.,uForce,.35);float fl=sz*.40;float tl=(vy+sqrt(vy*vy+2.*g*max(0.,c.y-fl)))/g;float w=2.2+3.6*r1(13.);float y,hx,an;
   if(t<tl){y=c.y+vy*t-.5*g*t*t;hx=t;an=w*t;}else{float t2=t-tl,vb=.34*(g*tl-vy);float te=2.*vb/g;y=t2<te?fl+vb*t2-.5*g*t2*t2:fl;float k=(1.-exp(-3.2*t2))/3.2;hx=tl+k*.75;an=w*tl+k*w*.9;}
   m=vec3(c.x+dir.x*vh*hx,max(y,fl*.7),c.z+dir.y*vh*hx);R=rotA(ax,an);float s=1.-smoothstep(2.5,3.5,t+r1(14.)*.5);q*=s;m.y-=fl*(1.-s)*.8;}
  p=R*q+m;n=R*n;}
 if(uSplit>0.){float sd=(aCen.x+aCen.z*.35+(r1(20.)-.5)*.05)>0.?1.:-1.;float a=-sd*uSplit*.34;vec3 q=p-vec3(sd*.16,0.,0.);float c=cos(a),s=sin(a);q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z);p=q+vec3(sd*.16+sd*uSplit*.05,0.,0.);n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);}
 if(uVap>0.){float y=p.y/uH,l=1.2-uVap*1.6,k=smoothstep(l-.35,l+.05,y);float a=k*1.5;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz*(1.+k*.35);p.y+=k*.22;}
 if(uMelt>0.){float y=p.y/uH;float k=1.-uMelt;float lag=smoothstep(0.,1.,uMelt*1.25-.25*(1.-y));float ny=p.y*pow(max(0.,1.-lag),1.35);float a=atan(p.z,p.x);float wob=1.+.16*sin(a*3.+uSeed)+.10*sin(a*5.+uSeed*2.);float sp=1.+uMelt*uMelt*1.15*wob*exp(-ny*2.2);p.xz*=mix(1.,sp,step(.0,ny))*(1.-.35*sin(uMelt*3.14)*smoothstep(.25,.9,y));p.y=max(ny,.006+.02*(1.-y)*k);n=normalize(mix(n,vec3(n.x*.3,1.,n.z*.3),uMelt*.8));}
}`;
export function pieceMaterial(look, H) {
  const u = { uT: { value: 0 }, uBreak: { value: -1 }, uCrack: { value: 0 }, uMelt: { value: 0 }, uIce: { value: 0 }, uLava: { value: 0 }, uFade: { value: 0 }, uSplit: { value: 0 }, uForce: { value: 1 }, uVap: { value: 0 }, uVolt: { value: 0 }, uArc: { value: 0 }, uTint: { value: new THREE.Color(.42, .10, 1) }, uTip: { value: new THREE.Color(1, .72, 1) }, uH: { value: H }, uSeed: { value: Math.random() * 50 }, uA: { value: new THREE.Color(look.a) }, uB: { value: new THREE.Color(look.b) }, uGrain: { value: look.grain }, uPick: { value: 0 } };
  const m = new THREE.MeshPhysicalMaterial({ roughness: look.rough, clearcoat: look.coat, clearcoatRoughness: .12, envMapIntensity: look.env || 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DEF + '\nvarying vec3 vO;vec3 dP;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(normal);dP=position;vO=position;deform(dP,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=dP;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + '\nvarying vec3 vO;uniform vec3 uTint,uTip;uniform float uT,uIce,uLava,uMelt,uFade,uH,uSeed,uGrain,uPick,uVap,uVolt,uArc;vec3 gAdd=vec3(0.);uniform vec3 uA,uB;float gIce=0.,gHeat=0.,gGlow=0.,gN=0.;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 op=vO+uSeed;float gr=mix(fb(op*2.2+vn(op*1.4)*2.5),fb(vec3(op.x*7.,op.y*.9,op.z*7.)),uGrain);diffuseColor.rgb=mix(uA,uB,smoothstep(.35,.68,gr));float hy=vO.y/uH;gN=vn(op*6.);
      if(uIce>0.){gIce=smoothstep(0.,.16,uIce*1.25-hy-(gN-.5)*.22);}
      if(uLava>0.){float e=uLava*1.35-hy-(gN-.5)*.3;gHeat=smoothstep(0.,.30,e);float fr=smoothstep(-.16,.0,e)*(1.-gHeat);vec3 w=op+vec3(vn(op*5.),vn(op*5.+9.),vn(op*5.+4.))*.22;float c1=cell(w*4.6).y,c2=cell(w*11.).y;float cr=max(pow(1.-smoothstep(0.,.20,c1),1.7),pow(1.-smoothstep(0.,.22,c2),2.)*.5);float bd=smoothstep(.45,.8,vn(op*2.4+vec3(0.,-uT*.35,0.)));gGlow=(cr*(.85+.25*sin(uT*3.+op.x*9.+op.y*4.))+bd*.35)*gHeat+fr*.8;gGlow=mix(gGlow,(.16+.42*fb(op*3.+uT*.3)+cr*.55)*(1.-.35*uMelt),smoothstep(.05,.45,uMelt));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.008,.006),max(gHeat,fr*.7));}
      if(uFade>0.){float k=uMelt>0.?fb(vec3(vO.xz*2.4,uSeed)*1.6):fb(vO*4.2+uSeed);if(k<uFade*.95)discard;gGlow*=1.-uFade*.8;if(uMelt<=0.)gAdd+=vec3(1.,.62,.20)*(1.-smoothstep(0.,.09,k-uFade*.95))*4.;}
      if(uVolt>0.){float c1=cell(op*4.2).y,c2=cell(op*10.).y;float cr=max(pow(1.-smoothstep(0.,.13,c1),2.),.6*pow(1.-smoothstep(0.,.16,c2),2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.032,.042),uVolt*.93);gAdd+=mix(uTint,uTip,.25)*cr*uArc*(7.+4.*sin(uT*60.+op.y*20.));gHeat=max(gHeat,uVolt*.6);}
      if(uVap>0.){float ct=hy+(fb(op*3.6-vec3(0.,uT*.6,0.))-.5)*.55,l=1.2-uVap*1.6;if(ct>l)discard;float e=smoothstep(l-.26,l,ct);gAdd+=mix(uTint,uTip,e)*(e*2.6+.22*smoothstep(0.,.25,uVap));}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,gHeat);roughnessFactor=mix(roughnessFactor,.10+.35*gN*gN,gIce);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gIce+gHeat>.01){vec3 b=vec3(vn(vO*9.)-vn(vO*9.+vec3(.12,0.,0.)),vn(vO*9.+5.)-vn(vO*9.+vec3(5.,5.12,5.)),vn(vO*9.+2.)-vn(vO*9.+vec3(2.,2.,2.12)));normal=normalize(normal+b*(gIce*.9+gHeat*2.2));}')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=hot(gGlow)*2.6+gAdd+uPick*vec3(.10,.07,.03);')
      .replace('#include <opaque_fragment>', `if(gIce>0.){vec3 V=normalize(vViewPosition);float nv=clamp(abs(dot(normal,V)),0.,1.);float fr=pow(1.-nv,3.);vec3 rd=inverseTransformDirection(refract(-V,normal,.76),viewMatrix);vec3 rl=vec3(.5);
      #ifdef ENVMAP_TYPE_CUBE_UV
      rl=textureCubeUV(envMap,rd,.10).rgb;
      #endif
      float ve=pow(1.-abs(2.*fb(vO*3.1+uSeed+vec3(0.,vn(vO*4.)*1.2,0.))-1.),9.);float mist=fb(vO*2.3-uSeed);vec3 deep=mix(vec3(.02,.20,.42),vec3(.30,.72,.95),mist*.8+.35*fr);vec3 ic=deep*(.30+.75*dot(rl,vec3(.33)))+rl*vec3(.35,.62,.80)*.55+vec3(.75,.93,1.)*(fr*.55+ve*.38)+totalSpecular*1.2;outgoingLight=mix(outgoingLight,ic,gIce);}
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'piece'; const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DEF).replace('#include <begin_vertex>', 'vec3 transformed=position;vec3 nn=normal;deform(transformed,nn);'); }; d.customProgramCacheKey = () => 'pdepth';
  return { m, d, u };
}
// the board can frost over or crack open with fire, in spots or everywhere
export function boardMaterial(map) {
  const u = { uT: { value: 0 }, uS: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uK: { value: new THREE.Vector4(0, 0, 0, 0) }, uHi: { value: new THREE.Vector4(-9, -9, 0, 0) } };
  const m = new THREE.MeshPhysicalMaterial({ map, roughness: .26, clearcoat: .5, clearcoatRoughness: .10 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + '\nvarying vec3 vB;uniform float uT;uniform vec4 uS[8],uK;float gF=0.,gL=0.,gE=0.;').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vec3(vB.x,0.,vB.z);float nz=fb(q*2.2)-.5;for(int i=0;i<8;i++){vec4 s=uS[i];if(abs(s.z)>.001){float a=abs(s.z)*(1.-smoothstep(.0,1.05,length(q.xz-s.xy)+nz*.9));if(s.z>0.)gL=max(gL,a);else gF=max(gF,a);}}
      if(uK.w!=0.){float a=smoothstep(0.,.9,uK.z-length(q.xz-uK.xy)+nz*1.6);if(uK.w>0.)gL=max(gL,a);else gF=max(gF,a);}
      if(gL>0.){vec3 w=q*2.7+vec3(vn(q*3.),0.,vn(q*3.+5.))*.5;float c=cell(w).y;float c2=cell(w*2.6).y;gE=(pow(1.-smoothstep(0.,.16,c),1.6)+.4*pow(1.-smoothstep(0.,.18,c2),2.))*gL*(.8+.3*sin(uT*2.+q.x*3.+q.z*2.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.10,gL*.92);}
      if(gF>0.){float sp=vn(q*34.);float cr=pow(1.-smoothstep(0.,.10,cell(q*1.9+3.).y),2.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.68,.88)*(.65+.5*sp),gF*(.50+.35*vn(q*7.)));diffuseColor.rgb+=cr*gF*vec3(.35,.45,.5);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.9,gL);roughnessFactor=mix(roughnessFactor,.18+.5*vn(vB*21.),gF);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=hot(gE*(uK.w>0.?.62:1.))*2.2;'); };
  return { m, u };
}
// embers, ice dust and sparks, all flown by the graphics chip
export class Dust {
  constructor(n = 2600) { this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(), A = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.p = A('position', 3); this.v = A('vel', 3); this.k = A('kind', 4); this.h = A('hue', 3); this.hue = [.6, .3, 1]; this.k.array.fill(-99);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 } }, vertexShader: `attribute vec3 vel,hue;attribute vec4 kind;uniform float t,px;varying vec4 c;varying float sf;void main(){float a=t-kind.x,l=kind.y;vec3 p=position;float u=a/l;float al=0.;float sz=1.;sf=0.;c=vec4(0.);if(a>0.&&a<l){float d=(1.-exp(-1.7*a))/1.7;float w=kind.w;if(w<.5){p+=vel*d+vec3(sin(a*3.+kind.x*40.)*.10*a,a*a*.10,cos(a*2.6+kind.x*70.)*.10*a);al=(1.-u)*(.55+.45*sin(t*30.+kind.x*90.));c=vec4(mix(vec3(1.,.42,.08),vec3(.9,.06,0.),u)*2.4,al);}else if(w<1.5){p+=vel*d-vec3(0.,.5*2.4*a*a,0.);p.y=max(p.y,.02);al=(1.-u*u)*(.35+.65*pow(abs(sin(t*9.+kind.x*200.)),4.));c=vec4(vec3(.62,.88,1.)*1.5,al);}
  else if(w<2.5){float g=a*1.6+kind.x*9.;p+=vel*d+vec3(sin(g)*.16*a,a*.35,cos(g)*.16*a);al=smoothstep(0.,.15,u)*(1.-u)*.085;sz=1.+u*2.4;sf=1.;c=vec4(mix(hue*1.05+.12,hue*.55,u),al);}
  else if(w<3.5){p+=vel*(1.-exp(-3.2*a))/3.2+vec3(0.,.10*a,0.);al=smoothstep(0.,.06,u)*(1.-u)*(1.-u)*.17;sz=1.+u*2.6;sf=1.;c=vec4(.62,.56,.48,al);}
  else{p+=vel*d-vec3(0.,.5*6.5*a*a,0.);if(p.y<.02)p.y=.02;al=(1.-u);c=vec4((hue+.15)*3.,al);}}vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=al>0.?projectionMatrix*m:vec4(9.);gl_PointSize=kind.z*sz*px/-m.z;}`, fragmentShader: `varying vec4 c;varying float sf;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*(sf>.5?pow(max(0.,1.-d),1.4):smoothstep(1.,.15,d)));}` });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; }
  clear() { this.k.array.fill(-99); this.k.needsUpdate = true; }
  add(x, y, z, vx, vy, vz, t, life, size, kind) { const i = this.i++ % this.n; this.p.setXYZ(i, x, y, z); this.v.setXYZ(i, vx, vy, vz); this.k.setXYZW(i, t, life, size, kind); this.h.setXYZ(i, ...this.hue); this.h.needsUpdate = true; this.p.needsUpdate = this.v.needsUpdate = this.k.needsUpdate = true; }
}

// a jagged bolt with side branches, drawn as thin glowing tubes
export function bolt(from, to, seed, col) {
  const g = [], rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, path = (a, b, n, k) => { let p = [a, b]; for (let i = 0; i < n; i++) { const q = [p[0]]; for (let j = 0; j < p.length - 1; j++) { const m = p[j].clone().lerp(p[j + 1], .35 + .3 * rnd()), L = p[j].distanceTo(p[j + 1]) * k; m.x += (rnd() - .5) * L; m.z += (rnd() - .5) * L; m.y += (rnd() - .5) * L * .4; q.push(m, p[j + 1]); } p = q; } return p; }, tube = (p, r) => { const c = new THREE.CurvePath(); for (let i = 0; i < p.length - 1; i++) c.add(new THREE.LineCurve3(p[i], p[i + 1])); g.push(new THREE.TubeGeometry(c, p.length * 2, r, 5, false)); };
  const main = path(from, to, 5, .42); tube(main, .034); for (let i = 0; i < 6; i++) { const k = 5 + Math.floor(rnd() * (main.length - 9)), a = main[k], b = a.clone().add(new THREE.Vector3((rnd() - .5) * 2.6, -(.5 + rnd() * 1.5), (rnd() - .5) * 2.6)); tube(path(a, b, 3, .5), .012); }
  const o = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 9 + 1.6, col[1] * 9 + 1.6, col[2] * 9 + 1.6) }); g.forEach(q => o.add(new THREE.Mesh(q, m))); o.kill = () => { g.forEach(q => q.dispose()); m.dispose(); }; return o;
}
export function makeArrow() {
  const o = new THREE.Group(), gold = new THREE.MeshPhysicalMaterial({ color: 0xffc56a, metalness: .9, roughness: .25, emissive: 0xff9a2e, emissiveIntensity: .55 }), wood = new THREE.MeshPhysicalMaterial({ color: 0x5a2c14, roughness: .5 }), red = new THREE.MeshPhysicalMaterial({ color: 0xd8271c, roughness: .6, side: THREE.DoubleSide, emissive: 0x6a0d08 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1.15, 10).rotateX(Math.PI / 2), wood); s.position.z = -.575; o.add(s); const h = new THREE.Mesh(new THREE.ConeGeometry(.055, .2, 4).rotateX(Math.PI / 2), gold); h.position.z = .06; o.add(h);
  for (let i = 0; i < 3; i++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.09, -.05); sh.lineTo(.09, -.24); sh.lineTo(0, -.2); const f = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(Math.PI / 2), red); f.position.z = -.92; const w = new THREE.Group(); w.add(f); w.rotation.z = i * 2.094; o.add(w); }
  o.traverse(q => { q.castShadow = true; }); return o;
}
export function makeBow() {
  const o = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: 0xffc56a, metalness: .85, roughness: .25, emissive: 0xff8a20, emissiveIntensity: .8 }), pts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24 - .5) * 2; pts.push(new THREE.Vector3(0, a * .72, .20 * (1 - a * a) + .10 * Math.pow(Math.abs(a), 6))); } o.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .026, 8), m));
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xfff0c8 })); o.add(l); o.pull = k => { const a = g.attributes.position; a.setXYZ(0, 0, .72, .10); a.setXYZ(1, 0, 0, .10 - .5 * k); a.setXYZ(2, 0, -.72, .10); a.needsUpdate = true; }; o.pull(0); l.frustumCulled = false; return o;
}
