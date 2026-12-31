const VIEW=(()=>{
const T=THREE,TEAMS=GRID.teams.map(t=>[t.c1,t.c2]);
const std=o=>new T.MeshStandardMaterial(o),B=(w,h,d)=>new T.BoxGeometry(w,h,d),mats=[];
const C=(a,b,l,sy,sz)=>new T.CylinderGeometry(a,b,l,10).rotateZ(-Math.PI/2).scale(1,sy,sz);
let r,sc,cam,sun,hemi,cars,road,crowd,trees,puddles,rain,sparks,smoke,skies,envs,cfg,disc,wheelS,discs,bandG,bandM,crews=[],rline,orb=0,scale=1,ch=0,world,night=0,shake=0,blobM;
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
const speckle=base=>tex(256,256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'#0003':'#fff2';g.fillRect(Math.random()*256,Math.random()*256,2,2)}});
const sky=(top,low,n,a)=>{const t=tex(1024,512,g=>{const l=g.createLinearGradient(0,0,0,512);l.addColorStop(0,top);l.addColorStop(.5,low);l.addColorStop(.52,'#56604e');g.fillStyle=l;g.fillRect(0,0,1024,512);for(let i=0;i<n;i++){g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.ellipse(Math.random()*1024,60+Math.random()*180,20+Math.random()*60,6+Math.random()*14,0,0,7);g.fill()}g.fillStyle='#fff8e0';g.beginPath();if(a>.1)g.arc(300,110,14,0,7);g.fill()});t.mapping=T.EquirectangularReflectionMapping;return t};
const add=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
function merge(parts){const at={position:[],normal:[],uv:[],color:[]};for(const[geo,col,x,y,z]of parts){const g=geo.toNonIndexed().translate(x,y,z),k=new T.Color(col).convertSRGBToLinear();for(const n of['position','normal','uv'])at[n].push(...g.attributes[n].array);for(let i=0;i<g.attributes.position.count;i++)at.color.push(k.r,k.g,k.b)}
const out=new T.BufferGeometry();for(const n in at)out.setAttribute(n,new T.Float32BufferAttribute(at[n],n=='uv'?2:3));return out}
let carbonG,tyreG,rimG,paintM,carbonM,tyreM,rimM;
const paint=(a,b,helm,d)=>merge([[C(.24,.36,2,1,1),a,.1,.48,0],[C(.07,.24,1.5*d.nose,.8,1),d.pat==1?b:a,1.85,.44,0],[C(.36,.16,1.7,1.1,.8),a,-1.5,.55,0],
[C(.2,.3,1.6,1,1.1*d.pod),d.pat==2?b:a,-.4,.42,.48],[C(.2,.3,1.6,1,1.1*d.pod),d.pat==2?b:a,-.4,.42,-.48],[B(1.3,.04,.14),b,-.4,.74,.5],[B(1.3,.04,.14),b,-.4,.74,-.5],[C(.2,.1,1.3,1.4*d.fin,.7),b,-1,.85,0],
[B(.4,.05,1.9*d.wing),a,2.55,.2,0],[B(.25,.04,1.8),b,2.35,.3,0],[B(.55,.22,.04),b,2.55,.28,.96],[B(.55,.22,.04),b,2.55,.28,-.96],
[B(.45,.07,1.3*d.wing),a,-2.15,1.08,0],[B(.25,.05,1.3),b,-1.95,.92,0],[B(.6,.55,.04),b,-2.12,.9,.67],[B(.6,.55,.04),b,-2.12,.9,-.67],
[B(.12,.1,.22),a,.55,.82,.62],[B(.12,.1,.22),a,.55,.82,-.62],[new T.SphereGeometry(.19,12,8),helm,-.05,.86,0],[B(.5,.03,.1),b,1.5,.66,0]]);
function car(i){const[a,b]=TEAMS[i>>1],tm=GRID.teams[i>>1],g=new T.Group(),body=new T.Group();g.add(body);
add(paint(a,b,i%2?b:0xffffff,tm),paintM,0,0,0,body).castShadow=true;add(carbonG,carbonM,0,0,0,body).castShadow=true;
const dm=new T.MeshBasicMaterial({transparent:true,map:tex(256,128,x=>{GRID.logo(x,tm,64,64,54);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=8;x.font='italic 900 82px Arial';x.textAlign='center';x.strokeText(GRID.drivers[i].num,188,94);x.fillText(GRID.drivers[i].num,188,94)})});
for(const s of[1,-1]){const q=add(new T.PlaneGeometry(.95,.47),dm,-.4,.46,s*(.49+.31*tm.pod),body);if(s<0)q.rotation.y=Math.PI}
add(new T.PlaneGeometry(.5,.25).rotateX(-Math.PI/2).rotateY(-Math.PI/2),dm,1.35,.65,0,body);
const flap=add(B(.2,.04,1.3*tm.wing),carbonM,-2.02,1.19,0,body),wheels=[],front=[],rims=[],bands=[];for(const x of[1.6,-1.45])for(const z of[-.9,.9]){const piv=new T.Group(),w=new T.Group();add(tyreG,tyreM,0,0,0,w).castShadow=true;rims.push(add(rimG,rimM,0,0,0,w));const bd=add(bandG,bandM[1],0,0,z>0?.23:-.23,w);bands.push(bd);rims.push(bd);piv.add(w);piv.position.set(x,.42,z);g.add(piv);wheels.push(w);if(x>0)front.push(piv)}
const blob=add(new T.PlaneGeometry(5.4,2.6).rotateX(-Math.PI/2),blobM,0,.035,0,g);sc.add(g);return{g,body,wheels,front,rims,blob,bands,flap}}
function ribbon(o1,y1,o2,y2,mat,col,skip){const P=[],U=[],K=[],pt=(i,o,y)=>{const q=SIM.at(i),t=SIM.tan(i);return[q[0]-t[1]*o,y,q[1]+t[0]*o]};
for(let i=0;i<SIM.N;i+=2){if(skip&&skip(i))continue;const m=(o1+o2)/2;if(Math.abs(m)>SIM.HALF){const p=pt(i,m,0);if(SIM.near(p[0],p[2],i,SIM.HALF+1.5))continue}const q=[[i,o1,y1],[i,o2,y2],[i+2,o1,y1],[i,o2,y2],[i+2,o2,y2],[i+2,o1,y1]],k=new T.Color(col?col(i):0xffffff).convertSRGBToLinear();for(const[j,o,y]of q){P.push(...pt(j,o,y));U.push(y1==y2?j/12:-Math.sign(o)*j/12,y1==y2?o/8:y/1.2);K.push(k.r,k.g,k.b)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();mat.side=T.DoubleSide;mat.vertexColors=true;mats.push(mat);const m=add(g,mat,0,0,0,world);m.receiveShadow=true;return m}
function inst(g,m,n,f){const I=new T.InstancedMesh(g,m,n),d=new T.Object3D();for(let i=0;i<n;i++){d.scale.set(1,1,1);f(d,i,I);d.updateMatrix();I.setMatrixAt(i,d.matrix)}I.frustumCulled=false;world.add(I);return I}
function pool(n,size,color,blend,grav){const p=new Float32Array(n*3).fill(-99),v=[],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.PointsMaterial({size,color,blending:blend,transparent:true,opacity:blend==T.AdditiveBlending?1:.22,depthWrite:false,map:tex(32,32,x=>{const l=x.createRadialGradient(16,16,0,16,16,16);l.addColorStop(0,'#fff');l.addColorStop(1,'#fff0');x.fillStyle=l;x.fillRect(0,0,32,32)})});const o=new T.Points(g,m);o.frustumCulled=false;sc.add(o);let h=0;
return{emit(x,y,z,vx,vy,vz){h=(h+1)%n;p.set([x,y,z],h*3);v[h]=[vx,vy,vz,.6]},step(dt){v.forEach((q,i)=>{if(!q)return;q[3]-=dt;q[1]-=grav*dt;for(let k=0;k<3;k++)p[i*3+k]+=q[k]*dt;if(q[3]<0){p[i*3+1]=-99;v[i]=null}});g.attributes.position.needsUpdate=true}}}
function init(canvas,aa){r=new T.WebGLRenderer({canvas,antialias:aa,powerPreference:'high-performance'});r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
sc=new T.Scene();cam=new T.PerspectiveCamera(65,1,.3,1200);sc.fog=new T.Fog(0xbcd6ee,120,900);
skies=[sky('#2f6fc4','#cfe6f8',90,.3),sky('#454e5c','#9aa3ad',220,.07),sky('#040814','#1b2a4a',30,.05)];const pm=new T.PMREMGenerator(r);envs=skies.map(t=>pm.fromEquirectangular(t).texture);
hemi=new T.HemisphereLight(0xcfe4ff,0x4a5a38,.6);sun=new T.DirectionalLight(0xfff0d8,2.4);const s=sun.shadow.camera;s.left=s.bottom=-35;s.right=s.top=35;s.far=200;sun.shadow.bias=-.0005;sc.add(hemi,sun,sun.target);
carbonG=merge([[B(3.6,.08,1.5),0xffffff,-.3,.18,0],[new T.TorusGeometry(.4,.045,6,14,Math.PI).rotateX(Math.PI/2).rotateY(Math.PI/2),0xffffff,.05,1.04,0],[B(.08,.4,.08),0xffffff,.45,.85,0],[B(.14,.55,.08),0xffffff,-2,.7,0],
...[1.6,-1.45].flatMap(x=>[-.5,.5].flatMap(z=>[[B(.07,.05,.75),0xffffff,x-.18,.38,z],[B(.07,.05,.75),0xffffff,x+.18,.55,z]]))]);
tyreG=merge([[new T.CylinderGeometry(.42,.42,.4,20).rotateX(Math.PI/2),0x151515,0,0,0],...[-.205,.205].map(z=>[new T.TorusGeometry(.32,.018,4,24),0xffd23f,0,0,z])]);
rimG=merge([[new T.CylinderGeometry(.24,.24,.42,12).rotateX(Math.PI/2),0x777e88,0,0,0],[B(.44,.06,.44),0xc9ced6,0,0,0],[B(.06,.44,.44),0xc9ced6,0,0,0]]);
paintM=std({vertexColors:true,metalness:.45,roughness:.22});carbonM=std({map:tex(64,64,g=>{for(let i=0;i<64;i++){g.fillStyle=(i%8+(i>>3))%2?'#222':'#383838';g.fillRect(i%8*8,(i>>3)*8,8,8)}}),metalness:.4,roughness:.4});tyreM=std({vertexColors:true,roughness:.85});rimM=std({vertexColors:true,metalness:.9,roughness:.3});
blobM=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(64,64,g=>{const l=g.createRadialGradient(32,32,4,32,32,32);l.addColorStop(0,'#000c');l.addColorStop(1,'#0000');g.fillStyle=l;g.fillRect(0,0,64,64)})});
bandG=new T.TorusGeometry(.27,.035,4,20);bandM=TYRES.C.map(q=>new T.MeshBasicMaterial({color:q.col}));cars=Array.from({length:22},(_,i)=>car(i));
disc=std({color:0x333333,emissive:0xff4a00,emissiveIntensity:0,side:T.DoubleSide});discs=cars[0].wheels.map((w,i)=>add(new T.RingGeometry(.12,.25,16),disc,0,0,i%2?.225:-.225,w));
wheelS=add(B(.05,.18,.34),carbonM,.42,.86,0,cars[0].body);
const rg=new T.BufferGeometry(),rp=[];for(let i=0;i<1500;i++){const x=Math.random()*60-30,y=Math.random()*20,z=Math.random()*60-30;rp.push(x,y,z,x+.05,y+.7,z)}rg.setAttribute('position',new T.Float32BufferAttribute(rp,3));rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.45}));rain.frustumCulled=false;sc.add(rain);
sparks=pool(150,.16,0xffa933,T.AdditiveBlending,12);smoke=pool(600,1.5,0xdfe4ea,T.NormalBlending,-.8);build()}
let pod=null;
function podium(order){if(pod)sc.remove(pod);pod=new T.Group();const q=SIM.at(14),t=SIM.tan(14);pod.position.set(q[0],0,q[1]);pod.rotation.y=-Math.atan2(t[1],t[0]);
pod.userData={men:order.slice(0,3).map((d,k)=>{const z=[0,-2.3,2.3][k],h=[1.5,1,.7][k],kit=std({color:TEAMS[d>>1][0],roughness:.5}),m=new T.Group();add(B(2,h,2.1),std({color:[0xffd23f,0xd9dde5,0xcd7f32][k],metalness:.5}),0,h/2,z,pod);
add(new T.CylinderGeometry(.25,.32,1.1,8),kit,0,.55,0,m);add(new T.SphereGeometry(.24,10,8),kit,0,1.35,0,m);for(const e of[-1,1])add(B(.14,.7,.14),kit,0,1.3,e*.42,m).rotation.x=e*.5;m.position.set(0,h,z);pod.add(m);return{m,h,d,z}})};sc.add(pod)}
function build(){const tr=TRACKS[SIM.track],H=SIM.HALF,W=SIM.WALL,N=SIM.N,city=tr.scene=='c';
if(world){world.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose?.()});sc.remove(world)}world=new T.Group();sc.add(world);mats.length=0;mats.push(paintM,carbonM,rimM);night=tr.night;
const gt=speckle({f:'#3f6b2e',p:'#57853a',d:'#b89a68',c:'#62656b'}[tr.scene]);gt.repeat.set(600,600);add(new T.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),std({map:gt,roughness:1}),0,-.08,0,world).receiveShadow=true;
road=std({map:speckle('#45474c'),roughness:.9});ribbon(-H,0,H,0,road);
const ads=tex(1024,64,g=>['VOLTARA',tr.name.toUpperCase(),'NIMBUSNET','ORBIS TYRE'].forEach((n,i)=>{g.fillStyle=['#10254a','#e8323c','#f4f4f4','#ffd23f'][i];g.fillRect(i*256,0,256,64);g.fillStyle=i>1?'#111':'#fff';g.font='italic bold 30px Arial';g.fillText(n,i*256+10,43,236)}));
const bend=i=>{const a=SIM.tan(i-5),b=SIM.tan(i+5);return a[0]*b[1]-a[1]*b[0]},pit=i=>i<95||i>N-80;
for(const s of[-1,1]){ribbon(s*(H-.35),.012,s*(H-.15),.012,std({}));ribbon(s*H,.025,s*(H+1.1),.06,std({roughness:.6}),i=>i%4?0xd7263d:0xf2f2f2,i=>Math.abs(bend(i))<.08||s>0&&pit(i));
if(!city)ribbon(s*(H+1.1),.01,s*(W-.3),.01,std({map:speckle('#b7a074'),roughness:1}),null,i=>Math.abs(bend(i))<.2||bend(i)*s>0||s>0&&pit(i));ribbon(s*W,0,s*W,1.2,std({map:ads,roughness:.5}))}
ribbon(H+1.2,.018,W-.5,.018,std({map:speckle('#5a5d64'),roughness:.9}),null,i=>!pit(i));
ribbon(-H,.02,H,.02,std({map:tex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#111';for(let i=0;i<64;i++)if((i+(i>>3))%2)g.fillRect(i%8*8,(i>>3)*8,8,8)})}),null,i=>i>0);
const place=(i,o)=>{const q=SIM.at(i),t=SIM.tan(i);return{x:q[0]-t[1]*o,z:q[1]+t[0]*o,a:-Math.atan2(t[1],t[0])}};
const stands=[],boxes=[];for(let i=-32;i<=32;i+=4){const p=place(i,-(W+6)),q=place(i,W+7);if(!SIM.near(p.x,p.z,i,W+4))stands.push({...p,a:p.a+Math.PI});if(!SIM.near(q.x,q.z,i,W+4))boxes.push(q)}
for(let i=120,c=0;i<N-80&&c<5;i+=8)if(Math.abs(bend(i))>.5){const s=bend(i)>0?-1:1;for(let j=-8;j<=8;j+=4){const p=place(i+j,s*(W+6));if(!SIM.near(p.x,p.z,i+j,W+4))stands.push({...p,a:p.a+(s<0?Math.PI:0)})}c++;i+=90}
const put=(d,q,y)=>{d.position.set(q.x,y,q.z);d.rotation.set(0,q.a,0)};
inst(merge([0,1,2,3].map(k=>[B(11.4,1+k,1.6),k%2?0x8d93a0:0xaab0bd,0,(1+k)/2,k*1.6-2])),std({vertexColors:true}),stands.length,(d,i)=>put(d,stands[i],0));
crowd=inst(B(.6,.9,.5),std({}),3000,(d,i,I)=>{const q=stands[i%stands.length]||{x:0,z:0,a:0},k=(i/stands.length|0)%4,u=(i*.618%1)*11-5.5,v=k*1.6-2;d.position.set(q.x+Math.cos(q.a)*u+Math.sin(q.a)*v,1.5+k,q.z-Math.sin(q.a)*u+Math.cos(q.a)*v);I.setColorAt(i,new T.Color().setHSL(i*.13%1,.7,.55))});
const win=tex(128,128,g=>{g.fillStyle='#667';g.fillRect(0,0,128,128);for(let i=0;i<36;i++){g.fillStyle=i*7%5?'#ffe9a8':'#14233c';g.fillRect(i%6*21+4,(i/6|0)*21+5,13,11)}}),wm=std({map:win,roughness:.5,emissive:night?0x999999:0,emissiveMap:win});
inst(B(11.4,7,8),wm,boxes.length,(d,i)=>put(d,boxes[i],3.5));
let seed=7+SIM.track;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,spot=(a,b)=>{for(let k=0;k<12;k++){const p=place(rnd()*N|0,(rnd()<.5?-1:1)*(a+rnd()*b));if(!SIM.near(p.x,p.z,null,a-4))return p}return{x:5000,z:5000,a:0}};
if(city)inst(B(1,1,1),wm,260,d=>{const p=spot(30,60),h=8+rnd()*34;put(d,p,h/2);d.scale.set(9+rnd()*8,h,9+rnd()*8)});
trees=inst(merge([[new T.ConeGeometry(3,tr.scene=='d'?2:8,7),tr.scene=='d'?0x4d7a3a:0x2c6b39,0,tr.scene=='d'?5:6,0],[new T.CylinderGeometry(.3,.45,tr.scene=='d'?5:2,5),0x5a3d26,0,tr.scene=='d'?2.5:1,0]]),std({vertexColors:true,roughness:1}),700,d=>{put(d,spot(22,80),0);d.scale.setScalar(.7+rnd()*.8)});
if(tr.water){let m=1e9;SIM.S.forEach(p=>m=Math.min(m,Math.hypot(p[0],p[1])));add(new T.CircleGeometry(Math.max(60,m-18),40).rotateX(-Math.PI/2),std({color:0x1d6a96,roughness:.1,metalness:.6}),0,-.05,0,world)}
if(!city)inst(new T.ConeGeometry(220,tr.scene=='d'?50:130,7),std({color:tr.scene=='d'?0xa8895c:0x4f6a4a,roughness:1}),14,(d,i)=>d.position.set(Math.cos(i*.45)*1900,20,Math.sin(i*.45)*1900));
puddles=inst(new T.CircleGeometry(1.6,12).rotateX(-Math.PI/2),std({color:0x1a222c,roughness:0,metalness:.9,transparent:true,depthWrite:false}),160,(d,i)=>{const p=place(i*37%N,rnd()*10-5);d.position.set(p.x,.022,p.z);d.scale.set(.5+rnd(),1,.3+rnd()*.6)});
const man=merge([[B(.35,.9,.5),0xffffff,0,.75,0],[new T.SphereGeometry(.2,8,6),0x222222,0,1.4,0]]);crews=GRID.teams.map((tm,k)=>{const I=inst(man,std({vertexColors:true,color:tm.c1}),8,()=>{});crew(I,k,0);return I});
{const ln=AERO.data(),P=[],K=[];for(let i=0;i<N;i+=3){const k=new T.Color(ln.col[i]),a=ln.off[i],b=ln.off[(i+2)%N],q=[TYRES.pose(i,a-.22),TYRES.pose(i,a+.22),TYRES.pose(i+2,b-.22),TYRES.pose(i+2,b+.22)];for(const j of[0,1,2,1,3,2]){P.push(q[j].x,.04,q[j].z);K.push(k.r,k.g,k.b)}}
const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(P,3));lg.setAttribute('color',new T.Float32BufferAttribute(K,3));rline=add(lg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.75}),0,0,0,world)}
if(cfg)apply(cfg)}
function crew(I,k,v){const d=new T.Object3D();for(let j=0;j<8;j++){const q=TYRES.pose(8+k*5+(j%4<2?-.55:.55)+(j>3?.25:0),TYRES.pitOff()+(j%2?1:-1)*(2.3-v*.9+(j>3?.4:0)));d.position.set(q.x,0,q.z);d.rotation.y=-q.h;d.updateMatrix();I.setMatrixAt(j,d.matrix)}I.userData.v=v;I.instanceMatrix.needsUpdate=true}
function apply(c){cfg=c;scale=1;sun.castShadow=c.shadows>0;const m=[512,1024,2048,4096][c.shadows];sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
mats.forEach(q=>q.envMapIntensity=[.25,.7,1.2][c.reflections]);crowd.count=[0,1000,3000][c.crowd];trees.count=[80,300,700][c.trees];cam.far=[350,700,1200][c.distance];cars.forEach(q=>q.blob.visible=c.ao>0);size()}
function size(){r.setPixelRatio(Math.min(devicePixelRatio,[.6,.8,1,1.5][cfg.res])*scale);r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight}
const adapt=ms=>{if(!cfg.dynamic)return;const n=ms>24?Math.max(.55,scale-.05):ms<18?Math.min(1,scale+.02):scale;if(Math.abs(n-scale)>.001){scale=n;size()}};
function draw(s,mode,view,t,dt,wet,count,livery){const c=s.car,fx=Math.cos(c.h),fz=Math.sin(c.h),sp=Math.abs(c.u);
const list=[c,...s.ai],P=livery;list.forEach((o,i)=>{const m=cars[i?(i-1<P?i-1:i):P];m.g.position.set(o.x,0,o.z);m.g.rotation.y=-o.h;const d=i?o.total*2.9:c.dist;m.wheels.forEach(w=>w.rotation.z=-d/.42);m.flap.rotation.z=o.drs?0:-.6;const ty=i?o.ty:s.ty,pk=o.pitk||0;if(ty)m.bands.forEach(b=>b.material=bandM[ty.c]);m.wheels.forEach((w,j)=>w.position.z=(j%2?1:-1)*Math.sin(Math.PI*pk)*.9);m.body.position.y=pk?.14:0;const near=Math.hypot(o.x-cam.position.x,o.z-cam.position.z)<70;m.rims.forEach(q=>q.visible=near);
if(cfg.effects&&near){if(wet>.3&&(i?o.v:sp)>15)for(let k=0;k<cfg.effects;k++)smoke.emit(o.x-Math.cos(o.h)*2.4,.3,o.z-Math.sin(o.h)*2.4,Math.random()*4-2,1+Math.random()*2,Math.random()*4-2)}});
const me=cars[P];cars.forEach(m=>m.g.visible=m===me||view!='menu'&&!s.solo);discs.forEach((d,i)=>{if(d.parent!==me.wheels[i])me.wheels[i].add(d)});if(wheelS.parent!==me.body)me.body.add(wheelS);
me.body.rotation.z=c.pitch*2;me.body.rotation.x=c.roll*2;me.body.position.y=c.pitk?.14:Math.abs(c.off)>SIM.HALF?Math.sin(c.dist*3)*.04:-Math.min(.05,sp*sp*6e-6);me.front.forEach(q=>q.rotation.y=-c.steer*.35);wheelS.rotation.x=c.steer*1.4;
disc.emissiveIntensity+=((c.br?2.5:0)-disc.emissiveIntensity)*Math.min(1,dt*4);
if(cfg.effects&&s.time>0){const bx=c.x-fx*2,bz=c.z-fz*2;if(c.hit||(sp>68&&Math.random()<.25))for(let k=0;k<6;k++)sparks.emit(bx,.15,bz,fx*sp*.5+Math.random()*6-3,Math.random()*4,fz*sp*.5+Math.random()*6-3);
if(c.slip>.9||Math.abs(c.off)>SIM.HALF+1&&sp>10)smoke.emit(bx,.3,bz,Math.random()*2-1,1,Math.random()*2-1)}
const busy=[];if(s.car.pitk)busy[s.team]=s.car.pitk;s.ai.forEach(r=>{if(r.pitk)busy[r.team]=r.pitk});crews.forEach((I,k)=>{const v=busy[k]?Math.sin(Math.PI*busy[k]):0;if(v!==I.userData.v)crew(I,k,v)});if(rline)rline.visible=!cfg.line;sparks.step(dt);smoke.step(dt);
road.roughness=.9-.75*wet;road.metalness=.45*wet;road.color.setScalar(1-.45*wet);puddles.visible=wet>.2;puddles.material.opacity=wet*.8;
const k=night?2:wet>.5?1:0;sc.background=skies[k];sc.environment=envs[k];sun.intensity=night?1.1:2.4-1.8*wet;hemi.intensity=night?.9:.6;r.toneMappingExposure=1.05-.2*wet;sc.fog.color.setHex(night?0x101a30:wet>.5?0x8d96a2:0xbcd6ee);sc.fog.near=120-90*wet;sc.fog.far=cam.far*(1-.5*wet);
rain.visible=wet>.3;rain.geometry.setDrawRange(0,[600,1600,3000][cfg.effects]);rain.position.set(cam.position.x,-(t/40%10),cam.position.z);
sun.position.set(c.x+40,70,c.z-30);sun.target.position.set(c.x,0,c.z);
ch+=Math.atan2(Math.sin(c.h-ch),Math.cos(c.h-ch))*Math.min(1,dt*7);shake=view=='race'?(c.hit*.4+(Math.abs(c.off)>SIM.HALF?.04:0)):0;
let fov=65,px,py,pz,lx=c.x+fx*12,ly=.7,lz=c.z+fz*12;const at=(f,side,y)=>{px=c.x+fx*f-fz*side;pz=c.z+fz*f+fx*side;py=y};
if(view=='menu'){orb+=dt*.3;const a=orb;px=c.x+Math.cos(a)*7;pz=c.z+Math.sin(a)*7;py=2.2;lx=c.x;lz=c.z;ly=.5;fov=50}
else if(count>0){const a=c.h+Math.PI-count*.9;px=c.x+Math.cos(a)*9;pz=c.z+Math.sin(a)*9;py=1.2+(3-count)*.8}
else if(view=='replay'||mode==4){const n=Math.round(s.idx/45)*45+12,q=SIM.at(n),d=SIM.tan(n);px=q[0]-d[1]*(SIM.WALL-2);pz=q[1]+d[0]*(SIM.WALL-2);py=4;lx=c.x;lz=c.z;fov=Math.max(16,Math.min(60,900/Math.hypot(px-c.x,pz-c.z)))}
else if(mode==1){at(-.45,0,1.3);ly=.8}else if(mode==2){at(.1,0,1.18);ly=.75;fov=82}else if(mode==3){at(.3,1.55,.85);ly=.5}else if(mode==5){at(-20,0,60);ly=0}
else{px=c.x-Math.cos(ch)*8.5;pz=c.z-Math.sin(ch)*8.5;py=3;fov=62+sp*.14}
if(view=='podium'&&pod){pod.updateMatrixWorld();const W3=(x,y,z)=>pod.localToWorld(new T.Vector3(x,y,z));cars.forEach(m=>m.g.visible=false);
pod.userData.men.forEach((q,k)=>{q.m.position.y=q.h+Math.abs(Math.sin(t/220+k*2))*.3;const m=cars[q.d];m.g.visible=true;m.g.position.copy(W3(-5,0,q.z*1.7));m.g.rotation.y=pod.rotation.y+Math.PI/2});
const f=W3(0,6,Math.random()*8-4);sparks.emit(f.x,f.y,f.z,Math.random()*4-2,0,Math.random()*4-2);const e=W3(11,3.5,0),l=W3(0,1.6,0);px=e.x;py=e.y;pz=e.z;lx=l.x;ly=l.y;lz=l.z;fov=55}else if(pod&&view!='podium'){sc.remove(pod);pod=null}
cam.position.set(px+(Math.random()-.5)*shake,py+(Math.random()-.5)*shake,pz);cam.fov=cam.aspect<1?Math.min(95,fov*1.3):fov;const vw=innerWidth,vh=innerHeight;if(view=='menu'||view=='podium')cam.setViewOffset(vw,vh,vw>700?-180:0,vw>700?0:vh*.25,vw,vh);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.lookAt(lx,ly,lz);r.render(sc,cam)}
const gpu=()=>{const g=r.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''};
return{podium,build,spin:d=>orb+=d*.012,init,apply,draw,size,adapt,gpu,TEAMS}})();
