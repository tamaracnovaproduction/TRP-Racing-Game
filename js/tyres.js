(function(g){
const C=[['Soft',0xff3b3b,1.03,1.2,85,108],['Medium',0xffd23f,1,.8,88,112],['Hard',0xf2f2f2,.975,.55,92,118],['Intermediate',0x35c24a,.9,.8,60,95],['Wet',0x2f7bff,.84,.7,45,88]].map(([name,col,grip,life,lo,hi])=>({name,col,grip,life,lo,hi}));
const LIM=22.2,HP=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mod=(a,n)=>((a%n)+n)%n;
let plan={start:1,next:2,lap:2,wing:0};try{Object.assign(plan,JSON.parse(localStorage.getItem('tn-plan')))}catch(e){}
const fresh=(c,used=[])=>({c,wear:0,temp:80,flat:false,used:[...used,c]});
const wetF=(c,w)=>c<3?1-.4*w:c==3?1+.25*Math.min(w,.6)-.3*Math.max(0,w-.6):1+.27*w;
const grip=(t,w)=>{const q=C[t.c];return q.grip*wetF(t.c,w)*Math.max(.55,1-.08*t.wear-.5*Math.max(0,t.wear-.65))*(1-Math.min(.1,.002*Math.max(0,q.lo-t.temp,t.temp-q.hi)))*(t.flat?.5:1)};
function age(s,t,moved,target,dt){t.temp+=(target-t.temp)*Math.min(1,dt*.15);const w=s.wet||0;t.wear+=(t.k||1)*C[t.c].life*moved/(Math.min(s.laps,10)*SIM.N)*(t.temp>C[t.c].hi?1.6:1)*(t.c>2&&w<.2?3:1);
if(!s.solo&&t.wear>.75&&Math.random()<(t.wear-.75)*.03*dt)t.flat=true}
const pitOff=()=>Math.min(10,SIM.WALL-1.2);
function pose(total,off){const k=Math.floor(total),f=total-k,a=SIM.at(k),b=SIM.at(k+1),d=SIM.tan(k),e=SIM.tan(k+1),tx=d[0]+(e[0]-d[0])*f,tz=d[1]+(e[1]-d[1])*f;return{x:a[0]+(b[0]-a[0])*f-tz*off,z:a[1]+(b[1]-a[1])*f+tx*off,h:Math.atan2(tz,tx)}}
function wants(s,r){const t=r.ty,w=s.wet||0,need=w>.75?4:w>.25?3:-1,near=o=>o!==r&&o.total>r.total&&o.total-r.total<(o.pit?60:10);let c=null;
if(need>=0&&t.c<3||need==4&&t.c==3)c=need;else if(need<0&&t.c>2)c=1;else if(t.flat||t.wear>.82)c=r.next;
else if(!r.stops){if(s.sc>0&&t.wear>.15)c=r.next;else if(r.p=='Attacker'&&(r.lap||1)>=r.stopLap-1&&s.ai.some(near))c=r.next;
else if((r.lap||1)>=r.stopLap){if((r.p=='Defender'||r.p=='Metronome')&&r.stopLap<s.laps-1&&s.ai.some(o=>o.pit&&near(o)))r.stopLap++;else c=r.next}}
if(c===null)return false;r.to=c;return true}
function ai(s,r,dt,lane,cap){const t=r.ty,N=SIM.N,m=mod(r.total,N),w=s.wet||0;r.tg=Math.sqrt(grip(t,w));
if(s.sc>0)cap=Math.min(cap,30);if(t.flat)cap=Math.min(cap,40);if(s.formation){r.pt=r.total;return[lane,cap]}
age(s,t,Math.max(0,r.total-(r.pt??r.total)),(t.c>2?95-30*w:100-20*w),dt);r.pt=r.total;let P=r.pit;
if(!P){if(r.total>0&&m>N-75&&m<N-45&&r.total<(s.laps-1)*N&&wants(s,r))P=r.pit={phase:'in',box:r.total+mod(8+r.team*5-m,N),t:0};else return[lane,cap]}
if(P.phase=='in'&&r.total>=P.box-2){P.phase='stop';P.dur=2.2+Math.random()*.8}
if(P.phase=='stop'){P.t+=dt;r.pitk=Math.min(1,P.t/P.dur);if(P.t>=P.dur){r.ty=fresh(r.to,t.used);r.stops++;r.pitk=0;P.phase='out'}}
if(P.phase=='out'&&r.total>P.box+36){r.pit=null;return[lane,cap]}
return[P.phase=='out'&&r.total>P.box+20?3:pitOff(),P.phase=='stop'?0:LIM]}
function attach(s,me,rain){s.ty=fresh(rain==2?3:plan.start);s.wing=plan.wing;s.box=false;s.sc=0;s.scDone=false;s.pit=null;s.tyres=ai;
s.ai.forEach((r,n)=>{const d=n<me?n:n+1,c=rain==2?3:Math.random()*3|0;Object.assign(r,{ty:fresh(c),team:d>>1,next:((c<3?c:1)+1+(Math.random()*2|0))%3,stopLap:1+(Math.random()*Math.max(1,s.laps-1)|0),stops:0,pit:null,pitk:0})})}
function step(s,inp,dt){const c=s.car,t=s.ty,N=SIM.N,w=s.wet||0,P=s.pit,h0=c.h,d0=c.dist;
s.vmax=s.sc>0?30:t.flat?40:999;s.tg=grip(t,w)*(1+.012*s.wing);s.drag=1+.03*s.wing;if(g.ENG)g.ENG.apply(s,inp,dt);if(g.AERO)g.AERO.apply(s,inp,dt);
s.step(P?{steer:0,throttle:0,brake:0}:inp,dt);
if(!s.solo&&!s.formation){if(!s.scDone&&s.time>45&&s.lap>1&&s.lap<s.laps&&Math.random()<dt*.008){s.sc=35;s.scDone=true}if(s.sc>0)s.sc-=dt}
if(P)return drive(s,dt);if(s.formation)return;
const yaw=dt?Math.atan2(Math.sin(c.h-h0),Math.cos(c.h-h0))/dt:0;
age(s,t,Math.abs(c.dist-d0)/2.9,72+Math.min(40,Math.abs(c.u*yaw)*.9)+(c.br?14:0)+Math.abs(c.u)*.12-22*w+(t.c>2?25*(1-w):0),dt);
if(c.hit>.29&&Math.abs(c.u)>45&&!s.solo&&Math.random()<.02)t.flat=true;
const m=mod(s.total,N);if(s.total>0&&m>N-75&&m<N-45&&s.lap<s.laps&&(s.box||!s.solo&&plan.lap==s.lap&&!s.noStop||c.off>SIM.HALF+1.5)){s.pit={phase:'in',pos:s.total,v:Math.abs(c.u),off:c.off,box:s.total+mod(8+(s.team||0)*5-m,N),t:0};s.box=false}}
function drive(s,dt){const P=s.pit,c=s.car;if(P.phase=='in'&&P.pos>=P.box){P.phase='stop';P.pos=P.box;P.dur=2.2+Math.random()*.6+(plan.wing!=s.wing?.7:0)+(s.dmg>.2?4:0)}
if(P.phase=='stop'){P.v=0;P.t+=dt;c.pitk=Math.min(1,P.t/P.dur);if(P.t>=P.dur){s.ty=fresh(plan.next,s.ty.used);s.wing=plan.wing;c.pitk=0;P.phase='out'}}
else{P.v=Math.max(LIM,P.v-28*dt);P.pos+=P.v*dt/2.9}
P.off+=clamp((P.phase=='out'&&P.pos>P.box+22?4:pitOff())-P.off,-7*dt,7*dt);const q=pose(P.pos,P.off);
Object.assign(c,{x:q.x,z:q.z,h:q.h,u:P.v,vx:Math.cos(q.h)*P.v,vz:Math.sin(q.h)*P.v,off:P.off,steer:0,hit:0});if(P.phase=='out'&&P.pos>P.box+36)s.pit=null}
const legal=(s,t)=>s.laps<3||t.used.some(x=>x>2)||new Set(t.used).size>1;
const result=s=>s.classify().map(n=>{const a=n<0?null:s.ai[n],pen=(legal(s,a?a.ty:s.ty)?0:30)+(a?0:s.pen||0);return{n,pen,best:(a?a.best:s.best)||0,t:pen+(!a?s.time:a.fin||s.time+Math.max(1,s.laps*SIM.N-a.total)*2.9/Math.max(a.v,30))}}).sort((a,b)=>a.t-b.t);
function hud(s){const t=s.ty,q=C[t.c],w=s.wet||0,P=s.pit;return `${q.name} ${Math.max(0,100-t.wear*100)|0}% · ${t.temp|0}°C ${t.temp>q.hi?'HOT':t.temp<q.lo?'cold':'ok'} · grip ${(s.tg||1)*100|0}%\n`+
(P?(P.phase=='stop'?'PIT STOP '+P.t.toFixed(1)+'s':'PIT LANE · limiter 80'):(s.box?'BOX this lap':plan.lap?'Box lap '+plan.lap:'No stop planned')+' → '+C[plan.next].name)+
(t.flat?'\nPUNCTURE: box now':'')+(s.sc>0?'\nSAFETY CAR: cheaper pit stop':'')+(w>.3&&t.c<3?'\nRain: fit Inters or Wets':w<.15&&t.c>2?'\nDrying: fit slicks':'')+(legal(s,t)?'':'\nUse 2 dry compounds or +30s')}
function act(k,s,laps=10){if(k=='box'){if(s)s.box=!s.box;return}if(k=='lap')plan.lap=(plan.lap+1)%Math.max(1,laps);else if(k=='wing')plan.wing=plan.wing<2?plan.wing+1:-2;else plan[k]=(plan[k]+1)%5;try{localStorage.setItem('tn-plan',JSON.stringify(plan))}catch(e){}}
const screen=(s,laps,btn,racing,rain)=>'<h2>Strategy</h2><p>Forecast: '+['Dry','Changeable','Wet'][rain]+(racing?`<br>Now: ${C[s.ty.c].name}, ${Math.max(0,100-s.ty.wear*100)|0}% left`:'')+'</p>'+(racing?btn('ty:box',s.box?'Cancel box call':'Box this lap'):btn('ty:start','Start on: '+C[plan.start].name))+btn('ty:lap','Planned stop: '+(plan.lap&&plan.lap<laps?'end of lap '+plan.lap:'none'))+btn('ty:next','Fit at stop: '+C[plan.next].name)+btn('ty:wing','Front wing: '+(plan.wing>0?'+':'')+plan.wing)+'<p>Stop early to undercut a rival, or stay out to overcut. Dry races of 3+ laps need two dry compounds.</p>'+btn('tyback','Back');
g.TYRES={C,attach,step,result,hud,act,screen,pose,pitOff,plan,grip,LIM};
})(globalThis);
