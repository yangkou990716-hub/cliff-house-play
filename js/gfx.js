// 共用著色：天空、光照混合、材質
import * as T from 'three';
export const U={uT:{value:0},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color()},uZen:{value:new T.Color()},uHor:{value:new T.Color()},uGlow:{value:new T.Color()},uCloud:{value:.4},uCloudC:{value:new T.Color()},uCloudD:{value:new T.Color()},uStar:{value:0},uFog:{value:0},uFogC:{value:new T.Color()},uWet:{value:0},uTM:{value:0},
 uSky:{value:new T.Color()},uDay:{value:new T.Color()},uLow:{value:new T.Color()},uCove:{value:new T.Color()},uLamp:{value:new T.Color()},uNoise:{value:null},uWaveN:{value:null},uCau:{value:1},uDrops:{value:new Float32Array(120)}};
// 週期雜訊貼圖
function noiseTex(n=256){const d=new Uint8Array(n*n*4),g=(s,p)=>{const r=new Float32Array(p*p);for(let i=0;i<p*p;i++){s=(s*16807)%2147483647;r[i]=s/2147483647}return(x,y)=>{x*=p/n;y*=p/n;const i=Math.floor(x),j=Math.floor(y),f=x-i,e=y-j,u=f*f*(3-2*f),v=e*e*(3-2*e),q=(a,b)=>r[(b%p)*p+a%p];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}};
 const L=[0,1,2,3].map(k=>[4,8,16,32,64].map((p,i)=>g(1234+k*77+i*13,p*(k>1?2:1))));for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let k=0;k<4;k++){let a=.5,s=0,w=0;for(const f of L[k]){s+=a*f(x,y);w+=a;a*=.5}d[(y*n+x)*4+k]=Math.min(255,Math.max(0,((s/w-.5)*1.7+.5)*255))}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function waveTex(n=256){const W=[];let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const k=1.5+Math.pow(R(),1.4)*22,a=(R()-.5)*2.6+.6;W.push([Math.round(Math.cos(a)*k),Math.round(Math.sin(a)*k),R()*6.28,1/Math.pow(k,1.15)])}const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let gx=0,gy=0,h=0;for(const[a,b,p,w]of W){const t=(a*x+b*y)/n*6.28318+p,c=Math.cos(t)*w;gx+=a*c;gy+=b*c;h+=Math.sin(t)*w}const o=(y*n+x)*4;d[o]=127.5+gx*14;d[o+1]=127.5+gy*14;d[o+2]=127.5+h*36;d[o+3]=255}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
U.uNoise.value=noiseTex();U.uWaveN.value=waveTex();
export const SKY=`uniform float uTM;
// 先壓縮亮部再做 MSAA，燈罩邊緣才不會閃白點；後製再還原
vec3 tmw(vec3 c){if(!(dot(c,c)<1e9))c=vec3(0.);c=max(c,vec3(0.));return c/(1.+uTM*max(c.r,max(c.g,c.b)));}
uniform float uT,uCloud,uStar,uFog,uWet,uCau;uniform vec3 uSun,uSunC,uZen,uHor,uGlow,uCloudC,uCloudD,uFogC;uniform sampler2D uNoise,uWaveN;
vec3 sky0(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*3.2));float m=max(dot(d,uSun),0.);c+=uGlow*(pow(m,5.)*.22+pow(m,40.)*.55+pow(m,400.)*1.2)*(1.-uFog*.8);return mix(c,uFogC,uFog*exp(-h*3.));}
vec4 cloud(vec3 d){if(d.y<.015)return vec4(0.);vec2 p=d.xz/(d.y+.12)*.055+vec2(uT*.0007,uT*.0003);float w=texture2D(uNoise,p*.6).r;float a=texture2D(uNoise,p*1.7+w*.08).g*.55+texture2D(uNoise,p*4.3-uT*.0005).b*.28+w*.42;float c=smoothstep(1.02-uCloud*.75,1.32-uCloud*.6,a+.16);float l=texture2D(uNoise,p*1.7+uSun.xz*.03+w*.08).g;float k=clamp(.55+(a*.8-l*.9)*1.5,0.,1.);vec3 q=mix(uCloudD,uCloudC,k)+uGlow*pow(max(dot(d,uSun),0.),12.)*.6;return vec4(q,c*smoothstep(.015,.14,d.y)*.95);}
vec3 sky1(vec3 d){vec3 c=sky0(d);vec4 k=cloud(d);return mix(c,k.rgb,k.a);}
vec3 fogit(vec3 c,vec3 a,vec3 b){float t0=0.,L=distance(a,b);vec3 d=(b-a)/max(L,.001);if(a.z<28.5&&a.y>-5.){t0=d.z>.0001?min(L,(28.5-a.z)/d.z):L;}float o=max(L-t0,0.);float k=1.-exp(-o*mix(.00022,.028,uFog*uFog));return mix(c,mix(uHor,uFogC,uFog),k);}
float caus(vec2 p){vec2 q=p*.115;float a=texture2D(uWaveN,q+vec2(uT*.017,uT*.011)).b,b=texture2D(uWaveN,q*1.31+vec2(-uT*.013,uT*.015)+.37).b;float r=1.-abs(a-b)*3.4;return .45+pow(clamp(r,0.,1.),7.)*2.6;}
`;
export const SKYU=['uTM','uT','uCloud','uStar','uFog','uWet','uCau','uSun','uSunC','uZen','uHor','uGlow','uCloudC','uCloudD','uFogC','uNoise','uWaveN'];
export const pick=k=>Object.fromEntries(k.map(n=>[n,U[n]]));
const SC=T.ShaderChunk;
const v3=(...a)=>({value:new T.Vector3(...a)});
export const PR={},ZU={},GU={uFire:{value:new T.Color()},uNight:{value:new T.Color()},uMR:{value:null},uMM:{value:new T.Matrix4()},uMi:{value:0},uSh:{value:null}};   // 每房反射範圍、每區日光係數
export const roomU=r=>PR[r]??={uP:v3(),uB0:v3(-400,-30,-400),uB1:v3(400,200,400)};
export const zoneU=z=>ZU[z]??={uK:{value:1}};
const uvr=(c,k='pUv')=>c.replace(/v(Normal|Roughness|)MapUv/g,k);
export function patch(m,{room,zone,lm,vlm,scale,spec={},probe}){
 const D=m.defines={...(m.defines||{})};if(lm)D.LMAP='';if(vlm)D.VLM='';if(spec.pan)D.PAN=Math.round(spec.pan[4]);if(zone==='ext')D.EXT='';if(spec.rock)D.ROCK='';if(spec.sheen)D.SHEEN='';D.USE_PACKED_NORMALMAP='';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick([...SKYU,'uSky','uDay','uLow','uCove','uLamp']),roomU(room),zoneU(zone),GU,zone==='liv'?{uNight:GU.uFire}:{},{uLM0:{value:lm&&lm[0]},uLM1:{value:lm&&lm[1]},uLMt:{value:lm&&lm[2]},uS0:{value:scale[0]},uS1:{value:scale[1]},uPr0:v3(...(probe?.[0]||[.1,.1,.1])),uPr1:v3(...(probe?.[1]||[.1,.1,.1])),uPa:{value:new T.Vector4(...(spec.pan||[1,1,0,0]).slice(0,4))},uPb:{value:new T.Vector4(...(spec.pan||[0,0,0,0,0,0,0,0]).slice(4,8))},uPs:{value:spec.us||1},...(spec.rock?{uT2:spec.T2,uT2n:spec.T2n}:{})});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vWP,vWN;
#ifdef LMAP
attribute vec2 lmuv;varying vec2 vLM;
#endif
#ifdef VLM
attribute vec3 l0,l1,lt;varying vec3 vL0,vL1,vLt;
#endif`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
#ifdef USE_INSTANCING
vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);
#else
vWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);
#endif
#ifdef LMAP
vLM=lmuv;
#endif
#ifdef VLM
vL0=l0;vL1=l1;vLt=lt;
#endif`);
  let f=s.fragmentShader;f=f.replace('#include <common>',`#include <common>
varying vec3 vWP,vWN;
#ifdef LMAP
varying vec2 vLM;
#endif
#ifdef VLM
varying vec3 vL0,vL1,vLt;
#endif
${SKY}uniform sampler2D uLM0,uLM1,uLMt,uMR;uniform mat4 uMM;uniform vec3 uS0,uS1,uSky,uDay,uLow,uCove,uLamp,uNight,uFire,uP,uB0,uB1,uPr0,uPr1;uniform float uK,uPs,uMi;uniform vec4 uPa,uPb;
#ifdef ROCK
uniform sampler2D uT2,uT2n;
#endif
vec2 pUv;float pJ=0.,pT=1.;vec2 pTi=vec2(0.);
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
#ifdef PAN
// 板塊：用世界座標切割，w,h 尺寸；依模式決定每塊取樣、對紋、錯縫、色差
void panel(){vec3 an=abs(vWN);vec2 c=an.y>.7?vWP.xz:vec2(an.x>an.z?vWP.z:vWP.x,vWP.y);if(uPb.w>.5)c=c.yx;vec2 q=(c-uPa.zw)/uPa.xy;
#if PAN==4
q.x+=h21(vec2(floor(q.y),7.))*3.;
#endif
#if PAN==6
q.x+=.5*mod(floor(q.y),2.);
#endif
vec2 id=floor(q),f=(q-id)*uPa.xy;vec2 u=c;float r=h21(id+.5);
#if PAN==2||PAN==4||PAN==7
u=vec2(c.x,f.y)+vec2(r*7.3,h21(id+9.)*5.1);
#endif
#if PAN==3
u=vec2(mod(id.x,2.)<1.?f.x:uPa.x-f.x,f.y+id.y*.37);
#endif
#if PAN==5||PAN==6
u=c+vec2(r*3.,r*1.7);pTi=(vec2(h21(id+3.),h21(id+5.))-.5);
#endif
pUv=u*uPs;pT=1.+(r-.5)*uPb.z;
#if PAN==7
float d=min(f.y,uPa.y-f.y),w=max(fwidth(c.y),1e-4);pJ=(1.-smoothstep(uPb.y*.5,uPb.y*.5+w,d))*min(1.,uPb.y/w*1.2);
#else
vec2 e=min(f,uPa.xy-f),w=max(fwidth(c),vec2(1e-4));vec2 g=(1.-smoothstep(vec2(uPb.y*.5),vec2(uPb.y*.5)+w,e))*min(vec2(1.),uPb.y/w);pJ=max(g.x,g.y);
#endif
}
#endif`);
  f=f.replace('void main() {',`void main() {
#ifdef PAN
panel();
#elif defined(USE_MAP)
pUv=vMapUv;
#endif`);
  f=f.replace('#include <map_fragment>',uvr(SC.map_fragment)+`
#ifdef PAN
diffuseColor.rgb*=pT*(1.-${spec.pan&&spec.pan[4]>=5&&spec.pan[4]<7?'.38':spec.pan&&spec.pan[4]===7?'.90':'.62'}*pJ);
#endif
#ifdef ROCK
{vec3 an=abs(vWN);float n1=texture2D(uNoise,vWP.xz*.021).r,n2=texture2D(uNoise,vWP.xz*.13).g;vec3 rk=an.x>an.z?texture2D(uT2,vWP.zy*vec2(.16,.11)).rgb:texture2D(uT2,vWP.xy*vec2(.16,.11)).rgb;rk=mix(rk,texture2D(uT2,vWP.xz*.12).rgb,smoothstep(.72,.9,vWN.y));rk*=vec3(3.6,3.25,2.9)*(.75+.5*n1);vec3 gr=diffuseColor.rgb*mix(vec3(.72,.86,.55),vec3(1.12,1.02,.82),n2)*(.7+.6*n1);diffuseColor.rgb=mix(gr,rk,smoothstep(.93,.80,vWN.y+(n2-.5)*.16));}
#endif
#ifdef EXT
diffuseColor.rgb*=1.-.42*uWet;
#endif`);
  f=f.replace('#include <normal_fragment_begin>',uvr(SC.normal_fragment_begin)).replace('#include <normal_fragment_maps>',uvr(SC.normal_fragment_maps)+`
#if defined(PAN)&&PAN==5
normal=normalize(normal+(viewMatrix*vec4(abs(vWN.y)>.7?vec3(pTi.x,0.,pTi.y):abs(vWN.x)>.7?vec3(0.,pTi.x,pTi.y):vec3(pTi.x,pTi.y,0.),0.)).xyz*.075);
#endif`);
  f=f.replace('#include <roughnessmap_fragment>',uvr(SC.roughnessmap_fragment).replace('texelRoughness.g','texelRoughness.b')+`
#ifdef PAN
roughnessFactor=mix(roughnessFactor,.9,pJ);
#endif
#ifdef EXT
if(vWN.y>.5){float pd=smoothstep(.45,.62,texture2D(uNoise,vWP.xz*.11).r);roughnessFactor=mix(roughnessFactor,mix(.28,.05,pd),uWet);}
#endif
`);
  f=f.replace('#include <lights_fragment_begin>',SC.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`getDirectionalLightInfo( directionalLight, directLight );directLight.color*=uK;`));
  f=f.replace('#include <lights_fragment_maps>',`
vec3 lA,lB,lT=vec3(1.);
#if defined(LMAP)
lA=texture2D(uLM0,vLM).rgb;lB=texture2D(uLM1,vLM).rgb;lA*=lA*lA*uS0;lB*=lB*lB*uS1;lT=texture2D(uLMt,vLM).rgb*2.;
#elif defined(VLM)
lA=vL0*vL0*vL0*uS0;lB=vL1*vL1*vL1*uS1;lT=vLt*2.;
#else
lA=uPr0;lB=uPr1;
#endif
vec3 Ev=((uSky*lA.r+uDay*lA.g+uLow*lA.b)*uK+uCove*lB.r+uLamp*lB.g+uNight*lB.b)*lT;
#if defined(EXT)&&!defined(ROCK)
if(vWN.y<-.4&&vWP.y>-4.&&vWP.z>24.)Ev+=uSunC*caus(vWP.xz*1.6)*.016*max(uSun.y,0.)*uCau;
#endif
#ifdef SHEEN
Ev*=.82+.9*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.5);
#endif
irradiance+=PI*Ev;
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
{vec3 rv=reflect(-geometryViewDir,geometryNormal);rv=normalize(mix(rv,geometryNormal,pow4(material.roughness)));rv=transformDirectionByInverseViewMatrix(rv,viewMatrix);
#ifndef EXT
vec3 a=(uB1-vWP)/rv,b=(uB0-vWP)/rv,c=max(a,b);float t=min(min(c.x,c.y),c.z);vec3 hp=vWP+rv*max(t,0.);vec3 r2=hp-uP;rv=normalize(mix(r2,rv,material.roughness*.5));
#endif
vec3 e=textureLod(envMap,rv,roughnessToMip(material.roughness)).rgb;float oc=clamp(dot(Ev,vec3(.33))/(dot(textureLod(envMap,geometryNormal,ENVMAP_MAX_LOD).rgb,vec3(.33))*.5+1e-4),0.,1.);radiance+=e*mix(oc,1.,.10);}
#endif`);
  f=f.replace('#include <fog_fragment>',`gl_FragColor.rgb=tmw(fogit(gl_FragColor.rgb,cameraPosition,vWP));`).replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');
  let o='';
  if(spec.gl===1)o=`{float c=clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);float F=.045+.955*pow(1.-c,5.);outgoingLight=radiance${spec.tint?'+vec3(.02,.03,.028)*dot(Ev,vec3(.33))*6.':''};diffuseColor.a=clamp(F*1.5${spec.tint?'+.10+.25*pow(1.-c,2.)':''},.03,1.);}`;
  if(spec.gl===2)o='diffuseColor.a=.86;';
  if(spec.shade)o=`outgoingLight+=${spec.shade}*(.60+.40*clamp(dot(normalize(vViewPosition),normal),0.,1.))*(diffuseColor.rgb*.55+.45);`;
  if(spec.glow)o=`outgoingLight+=diffuseColor.rgb*(${spec.glow});`;
  if(spec.mirror)o='if(uMi>.5){vec4 q=uMM*vec4(vWP,1.);outgoingLight=texture2D(uMR,q.xy/q.w).rgb*.93;}';
  if(o)f=f.replace('#include <opaque_fragment>',o+'\n#include <opaque_fragment>');
  s.fragmentShader=f};
 m.customProgramCacheKey=()=>JSON.stringify([D,spec.gl,spec.tint,spec.shade,spec.glow,spec.mirror]);return m}
// 天空穹頂
export function dome(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,uniforms:pick(SKYU),vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,fragmentShader:`varying vec3 d;${SKY}
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
void main(){vec3 v=normalize(d);vec3 c=sky0(v);if(uStar>.01&&v.y>0.){vec3 g=floor(v*190.);float r=h3(g);vec3 q=fract(v*190.)-.5;c+=uStar*step(.9965,r)*smoothstep(.38,.0,length(q))*(.4+.6*fract(r*991.))*vec3(.9,.95,1.)*.05*smoothstep(0.,.2,v.y);}
float m=dot(v,uSun);c+=uSunC*smoothstep(.99996,.99998,m)*18.*(1.-uFog)*step(.0,v.y);vec4 k=cloud(v);gl_FragColor=vec4(tmw(mix(c,k.rgb,k.a)),1.);}`});const o=new T.Mesh(new T.SphereGeometry(1,48,32),m);o.frustumCulled=false;o.renderOrder=-10;return o}
// 海
export function ocean(){const r=[],N=96,M=70,ix=[];for(let j=0;j<=M;j++){const R=6*Math.pow(1600,j/M);for(let i=0;i<=N;i++){const a=i/N*6.28318;r.push(Math.cos(a)*R,0,Math.sin(a)*R)}}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(r,3));g.setIndex(ix);
 const m=new T.ShaderMaterial({uniforms:{...pick(SKYU),uSky:U.uSky},vertexShader:`varying vec3 w;uniform float uT;void main(){vec4 p=modelMatrix*vec4(position,1.);float d=distance(p.xz,cameraPosition.xz);float k=exp(-d*.004);p.y+=k*(sin(p.x*.11+uT*.55)*.32+sin(p.z*.16-uT*.7+p.x*.05)*.24);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying vec3 w;uniform vec3 uSky;${SKY}
void main(){vec3 V=normalize(cameraPosition-w);float d=distance(cameraPosition,w);vec2 p=w.xz;vec2 n=(texture2D(uWaveN,p*.0085+vec2(uT*.006,uT*.009)).rg-.5)*.62+(texture2D(uWaveN,p*.031+vec2(-uT*.013,uT*.016)).rg-.5)*.48+(texture2D(uWaveN,p*.0022+vec2(uT*.002)).rg-.5)*.5;n*=mix(1.,.34,smoothstep(100.,2600.,d))*(1.+uWet*.5);vec3 N=normalize(vec3(-n.x,1.,-n.y));vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;float F=.02+.98*pow(1.-max(dot(N,V),0.),5.)*.82;vec3 c=vec3(.010,.052,.066)*(uSky*1.1+uSunC*.05*max(uSun.y,0.));float h=texture2D(uWaveN,p*.0085+vec2(uT*.006,uT*.009)).b;c+=vec3(.01,.06,.06)*uSky*smoothstep(.45,.95,h);c=mix(c,sky0(normalize(R)),F);vec3 H=normalize(V+uSun);float s=pow(max(dot(N,H),0.),420.);c+=uSunC*s*2.6*step(0.,uSun.y);
float sh=smoothstep(82.,58.,p.y+7.*texture2D(uNoise,p*.013).r-8.*abs(sin(p.x*.02)));float fo=smoothstep(.55,.9,texture2D(uNoise,p*.05+uT*.01).r*.55+texture2D(uNoise,p*.17-uT*.02).g*.5+.25*sin(uT*.6+p.y*.5+p.x*.1)*sh);c=mix(c,(uSky*.75+uSunC*.12*max(uSun.y,0.)),fo*sh*.75);gl_FragColor=vec4(tmw(fogit(c,cameraPosition,w)),1.);}`});const o=new T.Mesh(g,m);o.position.y=-28;o.frustumCulled=false;return o}
