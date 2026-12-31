require('./js/tracks.js');require('./js/sim.js');const ok=(c,m)=>{if(!c)throw Error('FAIL '+m);console.log('ok',m)};
for(const aero of[0,1,2]){const s=SIM.create({laps:2,skill:.86,aero,manual:false});let top=0,walls=0,gear=1;
for(let i=0;i<60*300&&!s.done;i++){const c=s.car,p=SIM.at(s.idx+4+Math.floor(c.u/8));let d=Math.atan2(p[1]-c.z,p[0]-c.x)-c.h;d=Math.atan2(Math.sin(d),Math.cos(d));const v=SIM.safe(s.idx)*.85;
s.step({steer:Math.max(-1,Math.min(1,d*4)),throttle:c.u<v?1:0,brake:c.u>v+2?1:0},1/60);top=Math.max(top,c.u*3.6);gear=Math.max(gear,c.gear);if(c.hit)walls++}
ok(s.done,'aero '+aero+' finishes 2 laps, best '+s.best.toFixed(1)+'s, top '+top.toFixed(0)+' km/h, gear '+gear+', contact frames '+walls)}
const s=SIM.create({laps:1,skill:.8,aero:0,manual:false}),run=(i,n)=>{while(n--)s.step({steer:0,throttle:0,brake:0,...i},1/60)};
run({throttle:1},180);const v=s.car.u;run({brake:1},60);ok(s.car.u<v-20,'brakes');run({brake:1},240);ok(s.car.u<0,'reverses');
s.reset();run({throttle:1,steer:1},600);ok(Math.abs(s.car.off)<=SIM.WALL,'barrier holds');
require('./js/teams.js');const G=GRID;
ok(G.teams.length==11&&G.drivers.length==22&&new Set(G.drivers.map(d=>d.num)).size==22&&new Set(G.drivers.map(d=>d.code)).size==22,'grid data');
for(let d=0;d<22;d++){const q=SIM.create({laps:1,skill:.86,aero:0,...G.setup(d)});for(let i=0;i<60*200;i++)q.step({steer:0,throttle:i<300?1:0,brake:0},1/60);
if(q.ai.length!=21||!q.ai.every(a=>a.fin)||new Set(q.classify()).size!=22)throw Error('FAIL driver '+d)}
ok(true,'all 22 drivers selectable, 21 rivals finish');
for(let t=0;t<22;t++){SIM.load(t);const q=SIM.create({laps:1,skill:.86,aero:0,...GRID.setup(0)});let off=0,i=0;for(;i<60*400&&!q.done;i++){const c=q.car,p=SIM.at(q.idx+4+Math.floor(c.u/8));let d=Math.atan2(p[1]-c.z,p[0]-c.x)-c.h;d=Math.atan2(Math.sin(d),Math.cos(d));const v=SIM.safe(q.idx)*.82;q.step({steer:Math.max(-1,Math.min(1,d*4)),throttle:c.u<v?1:0,brake:c.u>v+2?1:0},1/60);off=Math.max(off,Math.abs(c.off))}
if(!q.done)throw Error('FAIL lap '+TRACKS[t].name+' at '+q.total+'/'+SIM.N);console.log('ok',TRACKS[t].name,q.time.toFixed(0)+'s, max offset',off.toFixed(1))}
require('./js/weekend.js');SIM.load(9);const w=WEEK.create(9,0),al=d=>SIM.aiLap(.86,G.mult(G.teams[d>>1]));
while(w.step<6)WEEK.finish(w,WEEK.field(w,al));
ok(w.times[3].length==22&&w.times[4].length==16&&w.times[5].length==10&&new Set(w.grid).size==22&&w.grid[0]==w.times[5][0].d,'qualifying 22/16/10 and grid');
const r=SIM.create({laps:2,skill:.86,aero:0,...G.setup(0)});r.place(w.grid,0);const start=r.total;ok(Math.abs(start-(-6-w.grid.indexOf(0)*2.2))<1,'player on own grid slot');
r.formation=true;for(let i=0;i<60*400&&r.ai[0].total<SIM.N-60;i++)r.step({steer:0,throttle:0,brake:0},1/60);r.formation=false;r.place(w.grid,0);
for(let i=0;i<60*400&&!r.ai.every(a=>a.fin);i++)r.step({steer:0,throttle:0,brake:0},1/60);ok(r.ai.every(a=>a.fin&&a.best),'21 rivals finish race with lap times');
require('./js/tyres.js');
const race=(wet,laps)=>{SIM.load(9);const s=SIM.create({laps,skill:.86,aero:0,...G.setup(0)});s.team=0;TYRES.attach(s,0,wet?2:0);s.wet=wet;let pitMax=0,stopped=0,i=0;
for(;i<60*900&&!(s.done&&s.ai.every(a=>a.fin));i++){const c=s.car,p=SIM.at(s.idx+4+Math.floor(c.u/8));let d=Math.atan2(p[1]-c.z,p[0]-c.x)-c.h;d=Math.atan2(Math.sin(d),Math.cos(d));const v=SIM.safe(s.idx)*.75*Math.sqrt(TYRES.grip(s.ty,wet));
TYRES.step(s,{steer:Math.max(-1,Math.min(1,d*4)),throttle:c.u<v?1:0,brake:c.u>v+2?1:0},1/60);if(s.pit){if(s.pit.phase=='stop'){stopped+=1/60;pitMax=Math.max(pitMax,0)}else if(s.pit.phase=='out')pitMax=Math.max(pitMax,c.u)}}
return{s,pitMax,stopped}};
let q=race(0,5);ok(q.s.done&&q.stopped>2&&q.stopped<4&&q.s.ty.used.length>=2&&q.pitMax<=TYRES.LIM+.1,'player pit: stop '+q.stopped.toFixed(1)+'s, limiter held, tyres '+q.s.ty.used);
ok(q.s.ai.every(a=>a.fin&&new Set(a.ty.used).size>1),'all 21 rivals pit, use two compounds and finish');
q=race(1,3);ok(q.s.ai.every(a=>a.ty.c>2),'rivals on wet-weather tyres in rain');
require('./js/engineer.js');
{SIM.load(9);const mk=()=>{const s=SIM.create({laps:5,skill:.86,aero:0,...G.setup(0)});s.me=0;s.team=0;TYRES.attach(s,0,0);ENG.init(s);return s};let s=mk();
s.lap=5;ok(/Negative/.test(ENG.cmd('box',s))&&!s.box,'box refused on last lap');s.lap=2;ENG.cmd('box',s);ok(s.box,'box command calls the stop');
s.bat=0;ok(/Nothing/.test(ENG.cmd('deploy',s)),'deploy refused when empty');s.dmg=.4;ok(/40 percent/.test(ENG.cmd('damage',s)),'damage report is real');
s.wet=.6;ENG.cmd('strat',s);ok(TYRES.plan.next==3,'strategy picks intermediates in the wet');
const use=m=>{const q=mk();ENG.cmd(m,q);for(let i=0;i<900;i++)TYRES.step(q,{steer:0,throttle:1,brake:0},1/60);return q};const a=use('push'),b=use('save');ok(a.ty.wear>b.ty.wear&&a.fuel<b.fuel,'push costs more tyre and fuel than save');
s=mk();s.time=80;s.ty.flat=true;s.wet=.5;ENG.update(s);const m=s.eng.q.map(x=>x.text).join();ok(/Puncture/.test(m)&&/slicks/.test(m),'warns of puncture and wet slicks')}
require('./js/aero.js');
{let z=true,line=true;for(let t=0;t<22;t++){SIM.load(t);const d=AERO.data();z=z&&d.z.length>0;line=line&&d.off.every(o=>Math.abs(o)<=5)}ok(z&&line,'all 22 tracks have DRS zones and a racing line inside the edges');
SIM.load(14);const s=SIM.create({laps:4,skill:.86,aero:0,...G.setup(0)});s.me=s.team=0;TYRES.attach(s,0,0);AERO.attach(s);s.wet=0;
ok(!AERO.eligible(s,1,.5)&&AERO.eligible(s,2,.5)&&!AERO.eligible(s,2,1.4),'DRS needs lap 2 and a gap under 1s');s.sc=10;ok(!AERO.eligible(s,3,.5),'no DRS under safety car');s.sc=0;
const zn=AERO.data().z[0];s.total=SIM.N+zn.a+5;s.drsOk=true;AERO.press(s,'drs');ok(s.car.drs,'DRS opens in zone');s.drag=1;s.tg=1;s.pw=1;AERO.apply(s,{brake:1},1/60);ok(!s.car.drs,'braking closes DRS');
const r=s.ai[0];r.total=s.total+4;r.lane=s.car.off;s.lap=2;s.drag=1;s.idx=zn.a+5;AERO.apply(s,{throttle:1},1/60);ok(s.tow>0&&s.drag<1,'slipstream cuts drag');
s.total=0;s.idx=0;AERO.attach(s);TYRES.attach(s,0,0);AERO.attach(s);let drs=0,dep=0,i=0;for(;i<60*900&&!s.ai.every(a=>a.fin);i++){s.step({steer:0,throttle:0,brake:0},1/60);if(s.ai.some(a=>a.drs))drs++;if(s.ai.some(a=>a.dep))dep++}
ok(s.ai.every(a=>a.fin&&a.eb>=0&&a.eb<=100)&&drs>0&&dep>0,'rivals use DRS and battery and finish')}
