(function(g){
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mod=(a,n)=>((a%n)+n)%n;let key,D,el,brk,last='';
function data(){if(key===SIM.S)return D;key=SIM.S;const S=SIM.S,N=SIM.N;
const bend=S.map((_,i)=>{const a=SIM.tan(i-3),b=SIM.tan(i+3);return Math.asin(clamp(a[0]*b[1]-a[1]*b[0],-1,1))});
const s0=Math.max(0,bend.findIndex(b=>Math.abs(b)>=.08));let z=[],st=0;for(let k=1;k<=N;k++){const flat=Math.abs(bend[(s0+k)%N])<.08;if(flat&&!st)st=k;if(!flat&&st){if(k-st>35)z.push({len:k-st,a:(s0+st+8)%N,b:(s0+k-4)%N});st=0}}
z=z.sort((a,b)=>b.len-a.len).slice(0,3);z.forEach(q=>q.det=mod(q.a-30,N));
const off=new Float32Array(N),n=S.map((_,i)=>{const t=SIM.tan(i);return[-t[1],t[0]]});
for(let it=0;it<150;it++)for(let i=0;i<N;i++){const a=(i+N-7)%N,b=(i+7)%N,x=(S[a][0]+n[a][0]*off[a]+S[b][0]+n[b][0]*off[b])/2,y=(S[a][1]+n[a][1]*off[a]+S[b][1]+n[b][1]*off[b])/2;off[i]=clamp((x-S[i][0])*n[i][0]+(y-S[i][1])*n[i][1],-5,5)}
const sf=S.map((_,i)=>SIM.safe(i)),col=sf.map((v,i)=>v<sf[(i+N-10)%N]-2?0xff3b3b:v<55?0xffd23f:0x35d07f);return D={z,bend,off,col,sf}}
const inZ=(m,q)=>mod(m-q.a,SIM.N)<mod(q.b-q.a,SIM.N),crossed=(p,m,x)=>p!=null&&mod(m-p,SIM.N)<60&&mod(x-p,SIM.N)<mod(m-p,SIM.N);
function near(s,me,total,lane){let a=null,b=null;const see=(o,t,l)=>{if(o===me)return;const d=(t-total)*2.9;if(d>0){if(!a||d<a.d)a={o,d,lat:l-lane,lane:l}}else if(!b||-d<b.d)b={o,d:-d}};if(!s.solo){s.ai.forEach(r=>{if(!r.pit)see(r,r.total,r.lane)});see(s.car,s.total,s.car.off)}return{a,b}}
const eligible=(s,lap,t)=>s.solo||lap>1&&!(s.sc>0)&&(s.wet||0)<.25&&t<1;
function ai(s,r,dt,lane,cap){const d=data(),m=mod(r.total,SIM.N),n=near(s,r,r.total,r.lane),v=Math.max(30,r.v),ga=n.a?n.a.d:1e9,sv=SIM.safe(r.total),straight=sv>65;
if(d.z.some(q=>crossed(r.pm,m,q.det)))r.dk=eligible(s,r.lap||1,ga/v);r.pm=m;r.drs=!!(r.dk&&!(s.sc>0)&&sv>60&&d.z.some(q=>inZ(m,q)));
const dep=straight&&r.eb>5&&!(s.sc>0)&&(ga/v<1||n.b&&n.b.d/v<.7||r.p=='Attacker'&&r.eb>60||r.eb>90);r.eb=clamp(r.eb+(dep?-9:sv<60?8:1)*dt,0,100);r.dep=dep;
const tow=n.a&&ga<35&&Math.abs(n.a.lat)<2.6?1-ga/35:0;if(straight){cap*=1+(dep?.04:0)+(r.drs?.05:0)+.045*tow;if(tow>.5)lane=n.a.lane+(n.a.lane>0?-3.6:3.6)}else if(ga<25&&!(s.sc>0))cap*=1-.04*(1-ga/25);return[lane,cap]}
function attach(s){s.drsOk=s.ot=s.car.drs=false;s.pm=null;s.tow=s.dirty=s.rate=0;s.ai.forEach(r=>Object.assign(r,{eb:70,drs:false,dk:false,pm:null}));const tyre=s.tyres;s.tyres=(s,r,dt,lane,cap)=>{[lane,cap]=tyre(s,r,dt,lane,cap);if(r.pit||s.formation){r.drs=false;return[lane,cap]}return ai(s,r,dt,lane,cap)}}
function apply(s,inp,dt){const c=s.car;if(s.formation||s.pit){c.drs=s.ot=false;return}const d=data(),m=mod(s.total,SIM.N),n=near(s,c,s.total,c.off),a=n.a,corner=SIM.safe(s.idx)<65;
if(d.z.some(q=>crossed(s.pm,m,q.det)))s.drsOk=eligible(s,s.lap,a?a.d/Math.max(30,c.u):9);s.pm=m;
if(inp.brake||!s.drsOk||s.sc>0||(s.wet||0)>=.25||!d.z.some(q=>inZ(m,q)))c.drs=false;if(c.drs)s.drag*=.8;
s.tow=a&&a.d<35&&Math.abs(a.lat)<2.6&&!corner?1-a.d/35:0;s.drag*=1-.28*s.tow;s.dirty=a&&a.d<25&&Math.abs(a.lat)<4&&corner?1-a.d/25:0;s.tg*=1-.08*s.dirty;
if(s.ot&&(inp.brake||s.bat<=0))s.ot=false;if(s.ot&&inp.throttle){s.pw*=1.14;s.drag*=.94;s.bat=Math.max(0,s.bat-15*dt)}
if(s.ers=='balanced'&&inp.throttle&&!corner&&s.bat>30){s.pw*=1.05;s.bat-=4*dt}
if(dt){s.rate+=((s.bat-(s.pb??s.bat))/dt-s.rate)*.1;s.pb=s.bat}}
function press(s,k){const c=s.car;if(s.pit)return;if(k=='drs'){const m=mod(s.total,SIM.N);if(s.drsOk&&data().z.some(q=>inZ(m,q)))c.drs=!c.drs}else if(k=='ot')s.ot=!s.ot&&s.bat>3;else{const M=['off','charge','balanced','deploy'];s.ers=M[(M.indexOf(s.ers)+1)%4]}}
function guide(s){const d=data(),c=s.car,u=Math.max(0,c.u),f=Math.sqrt(s.tg||1),N=SIM.N;let margin=1e9;for(let k=2;k<70;k+=2){const v=d.sf[(s.idx+k)%N]*f;if(u>v)margin=Math.min(margin,k*2.9-(u*u-v*v)/56)}
let k=0;while(k<90&&Math.abs(d.bend[(s.idx+k)%N])<.15)k++;return{margin,corner:k,side:d.bend[(s.idx+k)%N]>0?'right':'left'}}
function frame(state,s){if(!el){el=document.createElement('div');el.id='aero';brk=document.createElement('div');brk.id='brk';document.body.appendChild(el);document.body.appendChild(brk)}
el.hidden=brk.hidden=state!='race'||!s.ty;if(el.hidden)return;const d=data(),c=s.car,N=SIM.N,m=mod(s.total,N),n=near(s,c,s.total,c.off),v=Math.max(30,c.u),ta=n.a?n.a.d/v:99,tb=n.b?n.b.d/v:99,q=guide(s),zone=d.z.some(z=>inZ(m,z));
const det=Math.min(999,...d.z.map(z=>mod(z.det-m,N))),drs=c.drs?'DRS OPEN':zone?(s.drsOk?'DRS AVAILABLE · press F':'DRS zone · not available'):det<70?`DRS detection in ${Math.round(det*.29)*10} m`:s.drsOk?'DRS ready for next zone':'DRS closed';
const hint=tb<.7?`Defend: cover the ${q.side}`:ta<1.2&&q.corner<60?`Attack: go ${q.side}, brake late`:s.tow>.3?'In the tow: pull out before braking':'';
const html=`<b class="${c.drs?'on':zone&&s.drsOk?'ok':''}">${drs}</b><br>ERS ${s.ers}${s.ot?' · OVERTAKE':''} ${s.rate>1?'▲ harvesting':s.rate<-1?'▼ deploying':''}<br>Battery ${s.bat|0}%<i style="width:${s.bat|0}%"></i>${s.tow>.05?`Slipstream ${s.tow*100|0}% `:''}${s.dirty>.05?'Dirty air: less grip':''}<br>${hint}`;
if(html!==last)el.innerHTML=last=html;brk.textContent=q.margin<0&&u(c)?'BRAKE':q.margin<50&&u(c)?`Brake in ${Math.max(10,Math.round(q.margin/10)*10)} m`:'';brk.style.color=q.margin<0?'#ff3b3b':'#ffd23f';
if(!s.eng||s.solo||s.formation||s.time<8||Math.abs(s.time-(s.said||0))<1)return;s.said=s.time;const say=(k,t,cd)=>ENG.say(s,k,t,cd);
if(s.drsOk&&zone&&!c.drs)say('drs','DRS is available. Open it now.',20);
if(ta<1&&s.bat>40&&!s.ot)say('atk',`Car ahead within a second. Use overtake and pass on the ${q.side}.`,30);
if(tb<.8&&s.bat>25&&s.ers!='defend')say('def',`Car close behind. Cover the ${q.side} and use the battery to defend.`,30);
if(s.bat<25&&(s.ot||s.ers=='deploy'))say('low','Battery low. Conserve: lift early or select charge.',25);
else if(ta>3&&tb>3&&s.bat<60&&s.ers!='charge')say('cons','Nobody close. Good time to harvest, select charge.',60);
else if(ta>1&&ta<2.5&&s.bat>75)say('push',`Battery ${s.bat|0} percent. Deploy and close the gap.`,45)}
const u=c=>c.u>22;
g.AERO={data,attach,apply,press,frame,guide,eligible};
})(globalThis);
