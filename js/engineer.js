(function(g){
const CMD={box:'Box this lap',stay:'Stay out',push:'Push',save:'Save tyres',charge:'Charge battery',deploy:'Deploy battery',defend:'Defend',attack:'Overtake',strat:'Change strategy',damage:'Report damage'};
const pct=x=>Math.round(x*100),C=()=>TYRES.C,left=s=>Math.max(0,s.laps-s.total/SIM.N);
function init(s){if(!s.eng){Object.assign(s,{fuel:s.laps>100?6:s.laps+.4,bat:60,dmg:0,pen:0,warn:0,mode:'normal',ers:'off'});s.eng={q:[],cd:{},t:0,off:0,ph:0,n:0,lap:1}}return s.eng}
function near(s){let a=null,b=null;s.ai.forEach((r,n)=>{const d=r.total-s.total,o={r,n,d,gap:Math.abs(d)*2.9/Math.max(30,Math.abs(s.car.u)),name:GRID.drivers[n<s.me?n:n+1].name.split(' ')[1]};if(d>0){if(!a||d<a.d)a=o}else if(!b||d>b.d)b=o});return{a:s.solo?null:a,b:s.solo?null:b}}
const rejoin=s=>s.pos()+s.ai.filter(r=>s.total>r.total&&s.total-r.total<(s.sc>0?150:290)).length;
function say(s,key,text,cd=30,urgent){const e=init(s);if(s.time<(e.cd[key]||0))return;e.cd[key]=s.time+cd;e.q[urgent?'unshift':'push']({text,at:s.time})}
function apply(s,inp,dt){const e=init(s),c=s.car;if(s.formation)return;
if(s.ty!==e.ty){if(e.ty)s.dmg=0;e.ty=s.ty}
const M=s.mode,n=near(s),dep=s.bat>0&&inp.throttle&&(s.ers=='deploy'||s.ers=='defend'&&n.b&&n.b.gap<1||s.ers=='attack'&&n.a&&n.a.gap<1),ch=s.ers=='charge';
s.fuel=Math.max(0,s.fuel-Math.abs(c.u*dt)/2.9/SIM.N*(inp.throttle?1.1:.5)*(M=='push'?1.15:M=='save'?.85:1)*(s.sc>0?.5:1));
s.bat=Math.max(0,Math.min(100,s.bat+(dep?-9:(inp.brake&&c.u>10?12:inp.throttle?0:4)*(ch?2:1)+(ch?1.5:0))*dt));
s.pw=(dep?1.12:1)*(ch?.95:1)*(M=='push'?1.03:M=='save'?.96:1)*(s.fuel>0?1:.35);if(dep)s.drag*=.93;
s.tg*=(M=='push'?1.015:M=='save'?.98:1)*(1-.12*s.dmg)*(1-Math.min(.03,s.fuel*.003));s.ty.k=M=='push'?1.35:M=='save'?.7:1;
if(c.hit>0&&!e.ph&&Math.abs(c.u)>25){s.dmg=Math.min(1,s.dmg+(c.hit>.25?.2:.08)*Math.abs(c.u)/80);say(s,'hit',`Contact. Front wing damage now ${pct(s.dmg)} percent.`,6,1)}e.ph=c.hit;
if(!s.solo&&!s.pit&&Math.abs(c.off)>SIM.HALF+1.2&&!(c.off>0&&(s.idx<95||s.idx>SIM.N-80))){if(e.off>=0&&(e.off+=dt)>.6){e.off=-1;s.warn++;if(s.warn%3)say(s,'lim',`Track limits, warning ${s.warn%3} of 2.`,3,1);else{s.pen+=5;say(s,'lim',`Five second penalty for track limits. Total ${s.pen} seconds.`,3,1)}}}else e.off=0}
function update(s){const e=init(s),c=s.car,t=s.ty;if(!t)return;if(s.time<e.t){e.cd={};e.q=[];e.lap=1}else if(s.time-e.t<.5)return;e.t=s.time;
if(s.formation)return say(s,'form','Formation lap. Get heat into the tyres.',999);
const q=C()[t.c],w=s.wet||0,n=near(s),gap=o=>o.gap.toFixed(1),togo=left(s);
if(t.flat)say(s,'flat','Puncture! Box this lap, keep the speed down.',15,1);
for(const x of[.85,.7,.5])if(t.wear>x){say(s,'wear'+x+t.used.length,`${q.name} tyres ${pct(1-Math.min(1,t.wear))} percent left.`,9999);break}
if(t.temp>q.hi)say(s,'hot','Tyres overheating. Smoother inputs, or save tyres.',30);else if(s.time>60&&t.temp<q.lo-8)say(s,'cold','Tyres are cold. Work them harder.',60);
if(w>.3&&t.c<3)say(s,'rain','Track is wet and you are on slicks. Box for intermediates.',25,1);if(w<.15&&t.c>2)say(s,'dry','Track is drying. Slicks will be quicker.',40);
if(s.rainType==1){const p=Math.asin(.3),x=s.time/25%(2*Math.PI),to=((p-x+2*Math.PI)%(2*Math.PI))*25;if(to>5&&to<35&&w<.2)say(s,'fc',`Rain expected in about ${Math.round(to/5)*5} seconds.`,60)}
if(s.solo){if(s.lap>e.lap){e.lap=s.lap;say(s,'pl',`Lap time ${s.last.toFixed(1)}. Best ${s.best.toFixed(1)}.`,5)}return}
if(s.sc>0){e.sc=1;say(s,'sc',`Safety car. Speed limited. A stop now is cheaper, you'd rejoin about P${rejoin(s)}.`,999,1)}else if(e.sc){e.sc=0;say(s,'scin','Safety car is in. Green flag.',5,1)}
if(s.time<2)return;say(s,'start',`Radio check. P${s.pos()}, ${q.name} tyres, fuel for ${s.fuel.toFixed(1)} laps.`,9999);
if(s.lap>e.lap){e.lap=s.lap;say(s,'lap',`Lap ${s.lap} of ${s.laps}, P${s.pos()}.${n.a?` ${n.a.name} ahead ${gap(n.a)}.`:''}${n.b?` ${n.b.name} behind ${gap(n.b)}.`:''}`,5)}
const side=o=>o.r.lane>c.off+1.5?'on your right':o.r.lane<c.off-1.5?'on your left':'directly in line';
if(n.b&&n.b.gap<.5)say(s,'b',`${n.b.name} ${side(n.b)}, ${gap(n.b)} behind.`,20);if(n.a&&n.a.gap<.8)say(s,'a',`${n.a.name} ahead, ${gap(n.a)}, ${side(n.a)}. Battery ${s.bat|0} percent.`,25);
if(n.a&&n.a.r.pit&&n.a.gap<4)say(s,'pa',`${n.a.name} has boxed. Stay out to overcut, or box next lap to cover.`,40);
if(TYRES.plan.lap==s.lap&&!s.noStop&&s.lap<s.laps)say(s,'win'+s.lap,`Pit window open. Box at the end of this lap, rejoin about P${rejoin(s)}.`,999);
if(s.fuel<togo*.98)say(s,'fuel',`Fuel is ${(togo-s.fuel).toFixed(1)} laps short. Save tyres mode and lift early.`,30,1);
if(s.ers!='off'&&s.ers!='charge'&&s.bat<10)say(s,'bat','Battery nearly empty. Charge it.',30);else if(s.bat>95)say(s,'full','Battery full. Use it.',60);
if(togo<2&&s.laps>=3&&!t.used.some(x=>x>2)&&new Set(t.used).size<2)say(s,'rule','You still need a second dry compound or it is thirty seconds.',60,1)}
function cmd(k,s){init(s);const t=s.ty,n=near(s),w=s.wet||0,last=s.lap>=s.laps;
if(k=='box'){if(s.pit)return"You're already in the pit lane.";if(last)return'Negative, last lap. Stay out.';s.box=true;s.noStop=false;return`Copy, box this lap. ${C()[TYRES.plan.next].name}s ready.${s.solo?'':' Rejoin about P'+rejoin(s)+'.'}`}
if(k=='stay'){s.box=false;s.noStop=true;return`Staying out. Tyres ${pct(1-Math.min(1,t.wear))} percent${t.flat?', but you have a puncture!':t.wear>.65?', that is a risk.':'.'}`}
if(k=='push'){s.mode='push';return`Push now. More grip and power, more wear. Fuel ${s.fuel.toFixed(1)} laps for ${left(s)>99?'this run':left(s).toFixed(1)+' to go'}.`}
if(k=='save'){s.mode='save';return`Saving tyres and fuel. Temperature ${t.temp|0} degrees.`}
if(k=='charge'){s.ers='charge';return`Charging. Battery ${s.bat|0} percent, slightly less power.`}
if(k=='deploy'){if(s.bat<5)return'Nothing left to deploy. Charge first.';s.ers='deploy';return`Deploying, ${s.bat|0} percent available.`}
if(k=='defend'){s.ers='defend';return n.b?`Defend. ${n.b.name} is ${n.b.gap.toFixed(1)} behind, battery deploys inside one second.`:'Nobody behind to defend from.'}
if(k=='attack'){s.ers='attack';return n.a?`Overtake mode. ${n.a.name} is ${n.a.gap.toFixed(1)} ahead, battery deploys inside one second.`:'You are leading, no one to pass.'}
if(k=='damage')return`Front wing ${pct(s.dmg)} percent damaged. ${t.flat?'Puncture!':'Tyres intact.'}${s.dmg>.2?' A stop will repair it.':''}`;
if(last)return'No more stops, bring it home.';const p=TYRES.plan,togo=left(s)/s.laps;let c=w>.75?4:w>.25?3:togo<.35?0:togo<.65?1:2;if(c<3&&c==t.c&&new Set(t.used).size<2)c=c==1?2:1;
const now=t.flat||t.wear>.6||(w>.25)!=(t.c>2);p.next=c;p.lap=Math.min(s.laps-1,s.lap+(now?0:1));s.noStop=false;return`New plan: box end of lap ${p.lap} for ${C()[c].name.toLowerCase()}s, because ${w>.25?'the track is wet':now?'these tyres are finished':'it suits the distance left'}.`}
let ui,ac,sim,cur=0,state='',quiet=false;
const beep=()=>{if(!ac||quiet)return;const t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();o.frequency.setValueAtTime(1300,t);o.frequency.setValueAtTime(900,t+.07);v.gain.value=.07;o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.14);
const buf=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const src=ac.createBufferSource(),f=ac.createBiquadFilter(),u=ac.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=1800;u.gain.value=.09;src.connect(f).connect(u).connect(ac.destination);src.start(t+.1)};
function show(text){cur=performance.now()+Math.max(3500,text.length*70);ui.text.textContent=text;ui.box.hidden=false;beep();const sy=g.speechSynthesis;if(sy&&!quiet){sy.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=1.15;u.pitch=.9;u.onend=beep;sy.speak(u)}}
function press(k){if(!sim||state!='race'||!sim.ty)return;ui.cmds.hidden=true;show(cmd(k,sim))}
function build(){const root=document.createElement('div');root.innerHTML='<div id="car"></div><div id="radio" hidden><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="17" r="9" fill="#d9a27e"/><path d="M6 40c2-13 26-13 28 0z" fill="#e8323c"/><path d="M9 19a11 11 0 0 1 22 0" fill="none" stroke="#111" stroke-width="3"/><rect x="6" y="15" width="6" height="9" rx="2" fill="#111"/><path d="M10 23q2 7 9 5" fill="none" stroke="#111" stroke-width="2"/></svg><div><b>Maya · Race engineer</b><p></p></div></div><button id="rbtn">Radio (V)</button><div id="cmds" hidden></div>';document.body.appendChild(root);
const q=x=>root.querySelector(x);ui={root,car:q('#car'),box:q('#radio'),text:q('#radio p'),btn:q('#rbtn'),cmds:q('#cmds')};
ui.cmds.innerHTML=Object.entries(CMD).map(([k,v],i)=>`<button data-r="${k}">${(i+1)%10} ${v}</button>`).join('');ui.btn.onclick=()=>{ui.cmds.hidden=!ui.cmds.hidden;ui.btn.blur()};ui.cmds.onclick=e=>{const k=e.target.dataset.r;if(k)press(k)};
const unlock=()=>{try{ac=ac||new AudioContext();ac.resume()}catch(e){}};addEventListener('pointerdown',unlock);
addEventListener('keydown',e=>{unlock();if(e.repeat)return;if(e.code=='KeyV'&&state=='race')ui.cmds.hidden=!ui.cmds.hidden;const m=(e.code||'').match(/^Digit(\d)$/);if(m)press(Object.keys(CMD)[(+m[1]+9)%10])})}
function frame(st,cfg,s){if(!ui)build();state=st;sim=s;quiet=cfg.radio==1;const on=st=='race'&&!!s.ty;ui.root.hidden=!on;if(!on){ui.cmds.hidden=true;g.speechSynthesis?.cancel();return}
update(s);const e=init(s),now=performance.now();if(now>cur){ui.box.hidden=true;let m;while((m=e.q.shift())&&s.time-m.at>10);if(m)show(m.text)}
ui.car.textContent=`Fuel ${s.fuel.toFixed(1)} laps · Battery ${s.bat|0}% · ${s.mode}${s.ers!='off'?' / '+s.ers:''} · Damage ${pct(s.dmg)}%${s.pen?' · Penalty +'+s.pen+'s':''}`}
g.ENG={say,apply,update,cmd,init,frame,CMD};
})(globalThis);
