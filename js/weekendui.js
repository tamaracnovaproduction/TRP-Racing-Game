const WEEK_UI=A=>{
const $=i=>document.getElementById(i),load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let w=load('tn-weekend'),results=load('tn-results')||{},S=null,last=null,shown=-1;
const save=()=>A.store('tn-weekend',JSON.stringify(w)),D=d=>GRID.drivers[d],tm=t=>t?A.fmt(t):'no time',CUT=[0,0,0,16,10,0];
const lap=d=>SIM.aiLap(A.skill()*(.95+(D(d).skill-78)*.0045),GRID.mult(GRID.teams[D(d).team]));
const table=rows=>'<table>'+rows.map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</table>';
const name=d=>d===w.me?`<b>${D(d).name}</b>`:D(d).name;
function settle(){while(w.step>3&&w.step<6&&w.out.includes(w.me))WEEK.finish(w,WEEK.field(w,lap));save()}
function end(){WEEK.finish(w,S.times.concat({d:w.me,t:S.best}));S=null;settle();A.show('session')}
function lights(){const s=A.sim;s.place(S.grid,w.me);s.formation=false;S.phase='lights';S.t0=5.5+Math.random()*2;A.go(S.t0)}
function drive(){A.cfg.driver=w.me;A.make();const s=A.sim;last=null;
if(w.step<6){s.solo=true;s.laps=999;S={left:WEEK.DUR[w.step],times:WEEK.field(w,lap).filter(a=>a.d!==w.me),best:0,lap:1,laps:0,clean:1};A.go(0)}
else{s.place(w.grid,w.me);s.formation=true;S={grid:w.grid,phase:'formation',start:s.total};A.go(0)}}
const fresh=()=>{w=WEEK.create(A.cfg.track,A.cfg.driver);save()};
function act(a){
if(a=='wopen'||a=='wnew'){S=null;last=null;if(a=='wnew'||!w||w.track!==A.cfg.track)fresh();A.cfg.driver=w.me;A.make();A.show(w.step>6?'results':'weekend')}
else if(a=='wdrive')drive();
else if(a=='wsim'){WEEK.finish(w,WEEK.field(w,lap));settle();A.show('session')}
else if(a=='wend')end();
else if(a=='wskip')lights();
else{if(a=='menu'||a=='start'){S=null;last=null}return false}
return true}
function tick(dt){if(!S)return;const s=A.sim,c=s.car,info=$('info');
if(w.step<6){S.left-=dt;if(c.hit||Math.abs(c.off)>SIM.HALF+.8)S.clean=0;
if(s.lap>S.lap){S.lap=s.lap;S.laps++;if(!S.best||s.last<S.best)S.best=s.last;
const ok=[S.laps>1,S.best<=Math.min(...S.times.map(a=>a.t))*1.07,S.clean];if(w.step<3&&ok[w.step]){w.goals[w.step]=1;save()}S.clean=1;if(S.left<=0)return end()}
if(S.left<-180)return end();
const gone=WEEK.DUR[w.step]-S.left,list=S.times.filter(a=>a.at<=gone).concat({d:w.me,t:S.best}).sort((a,b)=>(a.t||1e9)-(b.t||1e9)),mine=list.findIndex(a=>a.d===w.me),cut=CUT[w.step];
const row=(a,i)=>`${i+1} ${D(a.d).code} ${tm(a.t)}${cut&&i>=cut?' OUT':''}`;
info.textContent=`${WEEK.NAMES[w.step]}  ${S.left>0?A.fmt(S.left):'FLAG: finish lap'}\nThis lap ${A.fmt(s.time-s.lapStart)}\n${w.step<3?(w.goals[w.step]?'✓ ':'Goal: ')+WEEK.GOALS[w.step]+'\n':''}`+list.slice(0,8).map(row).join('\n')+(mine>7?'\n'+row(list[mine],mine):'');$('msg').textContent=c.hit?'Contact':''}
else if(S.phase=='formation'){$('msg').textContent='Formation lap';if(s.total>=S.start+SIM.N)lights()}
else if(S.phase=='lights'){$('msg').textContent='';if(A.count()<=0)S.phase='race'}
else{const f=Math.min(...[s,...s.ai].map(a=>a.best||1e9));if(f<1e9)info.textContent+='\nFastest lap '+A.fmt(f)}}
function finish(){if(!S||S.phase!='race')return false;const s=A.sim,me=w.me;
const rows=TYRES.result(s).map(r=>({d:r.n<0?me:r.n<me?r.n:r.n+1,t:r.t,best:r.best,pen:r.pen}));
const order=rows.map(r=>r.d),fl=rows.filter(r=>r.best).sort((a,b)=>a.best-b.best)[0],scored=A.award(order);
last={rows,fl:fl&&fl.d,flt:fl&&fl.best,pole:w.grid[0],scored};if(scored){results[w.track]=last;A.store('tn-results',JSON.stringify(results))}w.step=7;save();S=null;
A.show('flag');setTimeout(()=>{VIEW.podium(order);A.show('podium')},3500);return true}
const screens={
weekend:()=>`<h2>${TRACKS[w.track].name} weekend</h2><p>You: ${D(w.me).name}<br><br>`+WEEK.NAMES.map((n,i)=>`${i<w.step?'✓':i==w.step?'▶':'·'} ${n}`).join('<br>')+`<br><br>Practice goals: ${w.goals.filter(x=>x).length}/3</p>`+A.btn('wdrive',(w.step==6?'Start ':'Drive ')+WEEK.NAMES[w.step])+(w.step<6?A.btn('wsim','Simulate session'):'')+A.btn('strategy','Tyres and strategy')+A.btn('menu','Main menu'),
session:()=>w.step==6?'<h2>Starting grid</h2>'+A.btn('weekend','Continue')+table(w.grid.map((d,i)=>[i+1,name(d)])):`<h2>${WEEK.NAMES[w.step-1]} results</h2>`+A.btn('weekend','Continue')+table(w.times[w.step-1].map((a,i)=>[i+1,name(a.d),tm(a.t),CUT[w.step-1]&&i>=CUT[w.step-1]?'OUT':''])),
flag:()=>'<h2>Chequered flag</h2><div class="cheq"></div>',
podium:()=>'<h2>Podium</h2>'+last.rows.slice(0,3).map((a,i)=>`<p>${i+1}. ${name(a.d)}<br>${GRID.teams[D(a.d).team].name}</p>`).join('')+A.btn('results','Full classification'),
results:()=>{const R=last||results[w.track];return `<h2>${TRACKS[w.track].name} GP</h2>`+(R?`<p>Pole: ${D(R.pole).name}<br>Fastest lap: ${R.flt?D(R.fl).name+' '+A.fmt(R.flt):'--'}${R.scored?'':'<br>Re-run: no points'}</p>`+table(R.rows.map((a,i)=>[i+1,name(a.d)+(a.pen?' (+30s)':''),i?'+'+Math.max(0,a.t-R.rows[0].t).toFixed(1):A.fmt(a.t),R.scored?[25,18,15,12,10,8,6,4,2,1][i]||0:'-'])):'<p>No saved result.</p>')+A.btn('standings','Championship')+A.btn('next','Next round')+(last?A.btn('replay','Watch replay'):'')+A.btn('wnew','Run weekend again')+A.btn('menu','Main menu')}};
return{act,tick,finish,screens,cam:c=>S&&S.phase=='lights'?Math.max(0,c-4):c,after:()=>last?'results':'done',
pause:()=>!S?A.btn('start','Restart race'):w.step<6?A.btn('wend','End session')+A.btn('wdrive','Restart session'):(S.phase=='formation'?A.btn('wskip','Skip formation lap'):'')+A.btn('wdrive','Restart Grand Prix'),
frame(state){const on=!!S&&S.phase=='lights'&&(state=='race'||state=='pause'),el=$('lights'),n=on?Math.min(5,Math.floor(S.t0-A.count())):0;el.hidden=!on;if(n!==shown){shown=n;el.innerHTML=[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}},
reset(){w=null;results={};last=null;S=null;A.store('tn-weekend','null');A.store('tn-results','{}')}}};
