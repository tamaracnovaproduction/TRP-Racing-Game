(function(g){
let S,N,vmax,WALL=13,grid;const at=i=>S[((Math.floor(i)%N)+N)%N],tan=i=>{const a=at(i),b=at(i+1),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l,l]};
const key=(x,z)=>Math.floor(x/30)+','+Math.floor(z/30);
const near=(x,z,i,r)=>{for(let a=-30;a<=30;a+=30)for(let b=-30;b<=30;b+=30)for(const j of grid.get(key(x+a,z+b))||[]){if(i!=null){const d=((j-i)%N+N)%N;if(Math.min(d,N-d)<40)continue}if(Math.hypot(S[j][0]-x,S[j][1]-z)<r)return true}return false};
const spline=(p,t)=>{const T=[0];for(let i=1;i<4;i++)T[i]=T[i-1]+Math.sqrt(Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])||1);const u=T[1]+t*(T[2]-T[1]),L=(x,y,a,b)=>[0,1].map(k=>((b-u)*x[k]+(u-a)*y[k])/(b-a)),A=L(p[0],p[1],T[0],T[1]),B=L(p[1],p[2],T[1],T[2]),C=L(p[2],p[3],T[2],T[3]);return L(L(A,B,T[0],T[2]),L(B,C,T[1],T[3]),T[1],T[2])};
function load(idx){const tr=TRACKS[idx],p=tr.p,n=p.length,raw=[],d=[0];for(let i=0;i<n;i++)for(let j=0;j<20;j++)raw.push(spline([-1,0,1,2].map(k=>p[(i+k+n)%n]),j/20));raw.push(raw[0]);
for(let i=1;i<raw.length;i++)d[i]=d[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]);
const L=d[d.length-1],m=tr.km*1000/L,mid=[0,1].map(k=>(Math.min(...p.map(q=>q[k]))+Math.max(...p.map(q=>q[k])))/2);N=Math.round(tr.km*1000/2.9);S=[];
for(let i=0,j=0;i<N;i++){const t=i*L/N;while(d[j+1]<t)j++;const f=(t-d[j])/(d[j+1]-d[j]||1);S.push([0,1].map(k=>(raw[j][k]+(raw[j+1][k]-raw[j][k])*f-mid[k])*m))}
vmax=S.map((_,i)=>{const a=tan(i-4),b=tan(i+4),k=Math.abs(Math.asin(a[0]*b[1]-a[1]*b[0]))/(8*a[2]);return Math.min(88,Math.sqrt(27/(k+1e-5)))});
grid=new Map();S.forEach((q,i)=>{const k=key(q[0],q[1]);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i)});
WALL=tr.scene=='c'?10:13;Object.assign(g.SIM,{S,N,WALL,track:idx})}
const safe=i=>{let v=88,d=0;for(let k=0;k<60;k++){v=Math.min(v,Math.hypot(vmax[(Math.floor(i)+k+N*9)%N],Math.sqrt(50*d)));d+=tan(i+k)[2]}return v};
const HALF=7,GEARS=[24,36,47,57,67,76,85,95],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function create(o){const Q={acc:1,top:1,brk:1,df:1,han:1},me=o.me||Q,F=o.field||Array.from({length:21},()=>({k:1,p:'',st:Q})),rank=F.map((d,i)=>i).sort((a,b)=>F[b].k-F[a].k),G=GEARS.map(v=>v*me.top);
const t=tan(N-26),p=at(N-26);
const s={laps:o.laps,time:0,lapStart:0,lap:1,last:0,best:0,done:false,idx:N-26,total:-26,
car:{x:p[0],z:p[1],h:Math.atan2(t[1],t[0]),vx:0,vz:0,u:0,steer:0,gear:1,rpm:4000,pitch:0,pv:0,roll:0,rv:0,off:0,hit:0,dist:0},
ai:F.map((d,n)=>{const i=rank.indexOf(n),lane=i%2?3:-3;return{total:-26+(i<11?(11-i)*2.2:-(i-10)*2.2),v:0,lane,home:lane,p:d.p,st:d.st,fin:0,skill:o.skill*d.k}})};
s.place=(order,me)=>{order.forEach((d,k)=>{const total=-6-k*2.2,lane=k%2?3:-3;if(d===me){const q=at(total),t=tan(total);Object.assign(s.car,{x:q[0]-t[1]*lane,z:q[1]+t[0]*lane,h:Math.atan2(t[1],t[0]),vx:0,vz:0,u:0,gear:1,steer:0});s.total=total;s.idx=((Math.floor(total)%N)+N)%N}else Object.assign(s.ai[d<me?d:d-1],{total,lane,home:lane,v:0,lv:0,fin:0,best:0,lap:1,ls:0})});s.time=s.lapStart=s.best=s.last=0;s.lap=1;s.done=false;s.step({steer:0,throttle:0,brake:0},0)};
s.classify=()=>[{n:-1,total:s.total,fin:s.done?s.time:0},...s.ai.map((a,n)=>({...a,n}))].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.total-a.total).map(a=>a.n);
s.pos=()=>1+s.ai.filter(a=>a.total>s.total).length;
s.reset=()=>{const c=s.car,q=at(s.idx),d=tan(s.idx);Object.assign(c,{x:q[0],z:q[1],h:Math.atan2(d[1],d[0]),vx:0,vz:0,u:0,gear:1,steer:0})};
s.step=(inp,dt)=>{
const c=s.car,fx=Math.cos(c.h),fz=Math.sin(c.h);let u=c.vx*fx+c.vz*fz,v=c.vz*fx-c.vx*fz;
const grass=Math.abs(c.off)>HALF+.8&&!(c.off>0&&(s.idx<95||s.idx>N-80)),aero=[[.0028,.0010],[.0019,.00085],[.0038,.00125]][o.aero],grip=(grass?.7:1.7)*(1-.35*(s.wet||0))*(9.81+aero[0]*me.df*u*u)*(s.tg||1);
c.steer+=clamp(inp.steer-c.steer,-5*dt,5*dt);
if(o.manual){if(inp.up&&c.gear<8)c.gear++;if(inp.down&&c.gear>1&&u<G[c.gear-2])c.gear--}
else{if(c.gear<8&&u>G[c.gear-1]*.96)c.gear++;if(c.gear>1&&u<G[c.gear-2]*.85)c.gear--}
let a=0;
if(inp.brake){if(u>.5)a=-Math.min(46,grip)*me.brk*inp.brake;else if(u>-12&&!inp.throttle)a=-6}
if(inp.throttle&&u<G[c.gear-1]&&!(s.formation&&u>40))a+=inp.throttle*Math.min(13,800/Math.max(u,8))*me.acc*(s.pw||1)*(c.gear>1&&u<G[c.gear-2]*.6?.45:1);
a-=Math.sign(u)*(aero[1]/me.top**2*(s.drag||1)*u*u+.4+(grass?3+u*u*.004:0));
if(u>(s.vmax||999))a=Math.min(a,-25);u+=a*dt;if(!inp.throttle&&!inp.brake&&Math.abs(u)<.3)u=0;
const lim=grip*1.08/Math.max(Math.abs(u),6),yaw=clamp(u*Math.tan(c.steer*.42*me.han/(1+Math.abs(u)/22))/3.6,-lim,lim);
c.slip=Math.abs(v);c.br=inp.brake&&u>20?1:0;v-=clamp(v,-grip*dt,grip*dt);
c.vx=u*fx-v*fz;c.vz=u*fz+v*fx;c.h+=yaw*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.u=u;c.dist+=u*dt;
c.rpm=clamp(Math.abs(u)/G[c.gear-1]*12000,4000,12000);
c.pv+=(-120*c.pitch-14*c.pv+a*.12)*dt;c.pitch+=c.pv*dt;c.rv+=(-120*c.roll-14*c.rv-u*yaw*.1)*dt;c.roll+=c.rv*dt;
for(const r of s.solo?[]:s.ai){const gap=r.total-s.total,sv=safe(r.total),want=(sv<87?sv*r.st.df:88*r.st.top)*r.skill*(r.tg||1)*(1-(s.wet||0)*(r.p=='Rainmaker'?.07:.17))*(r.p=='Closer'&&r.total>(s.laps-1)*N?1.04:1)*(r.p=='Metronome'?1:1+.025*Math.sin(s.time*.7+r.home+r.skill*90));
let lane=r.p=='Defender'&&gap>3&&gap<10?c.off:r.p=='Attacker'&&gap<-3&&gap>-10?(r.lane>c.off?4:-4):r.home,cap=s.formation?Math.min(safe(r.total),34):want;
if(Math.abs(gap)<=3&&(r.lane>c.off?lane<c.off+3:lane>c.off-3))lane=c.off+(r.lane>c.off?3.5:-3.5);
for(const o of s.ai){if(o===r)continue;const a=((o.total-r.total)%N+N*1.5)%N-N/2,b=r.lane-o.lane;
if(a>-2.2&&a<3.8&&Math.abs(b)<2.4){lane=o.lane+(b>0||b===0&&r.home>0?3:-3);if(a>0&&a<2.6)cap=Math.min(cap,o.v*.95)}}
if(s.tyres)[lane,cap]=s.tyres(s,r,dt,lane,cap);r.v+=clamp(cap-r.v,-40*r.st.brk*dt,10*r.st.acc*(r.p=='Starter'&&s.time<8?1.25:1)*dt);
r.lv=(r.lv||0)+(clamp((clamp(lane,-5.5,r.pit?11:5.5)-r.lane)*2,-3,3)*r.st.han-(r.lv||0))*Math.min(1,4*dt);r.lane+=r.lv*dt;
if(r.total>=(r.lap||1)*N){const t=s.time-(r.ls||0);if(!r.best||t<r.best)r.best=t;r.ls=s.time;r.lap=(r.lap||1)+1}if(!r.fin&&r.total>=s.laps*N)r.fin=s.time;r.total+=r.v*dt/tan(r.total)[2];
const k=Math.floor(r.total),f=r.total-k,a=at(k),b=at(k+1),d=tan(k),e=tan(k+1),tx=d[0]+(e[0]-d[0])*f,tz=d[1]+(e[1]-d[1])*f;
r.x=a[0]+(b[0]-a[0])*f-tz*r.lane;r.z=a[1]+(b[1]-a[1])*f+tx*r.lane;r.h=Math.atan2(tz,tx)+Math.atan2(r.lv,Math.max(r.v,12));
const dx=c.x-r.x,dz=c.z-r.z,l=Math.hypot(dx,dz);if(l<2.6&&l>0){c.x+=dx/l*(2.6-l);c.z+=dz/l*(2.6-l);c.vx*=.97;c.vz*=.97;c.hit=.2}}
let best=1e9,n=s.idx;for(let k=-30;k<=30;k++){const q=at(s.idx+k),d=(q[0]-c.x)**2+(q[1]-c.z)**2;if(d<best){best=d;n=s.idx+k}}
n=(n+N)%N;s.total+=((n-s.idx+N*1.5)%N)-N/2;s.idx=n;
const q=at(n),d=tan(n);c.off=(c.z-q[1])*d[0]-(c.x-q[0])*d[1];
c.hit=Math.max(0,c.hit-dt);
if(Math.abs(c.off)>WALL-1){const sg=Math.sign(c.off),nx=-d[1]*sg,nz=d[0]*sg,e=Math.abs(c.off)-(WALL-1),vn=c.vx*nx+c.vz*nz;c.x-=nx*e;c.z-=nz*e;if(vn>0){c.vx=(c.vx-nx*vn*1.3)*.9;c.vz=(c.vz-nz*vn*1.3)*.9;c.hit=.3}}
s.time+=dt;
if(s.total>=s.lap*N){s.last=s.time-s.lapStart;s.lapStart=s.time;if(!s.best||s.last<s.best)s.best=s.last;if(s.lap>=s.laps)s.done=true;else s.lap++}
};
s.step({steer:0,throttle:0,brake:0},0);return s}
let sf,sfS;const aiLap=(k,st)=>{if(sfS!==S){sfS=S;sf=S.map((_,i)=>safe(i))}let v=0,t=0;for(let j=0;j<N*2;j++){const q=sf[j%N];v=Math.min((q<87?q*st.df:88*st.top)*k,Math.sqrt(v*v+58*st.acc));if(j>=N)t+=2.9/v}return t};
g.SIM={aiLap,create,at,tan,safe,near,load,HALF};load(0);
})(globalThis);
