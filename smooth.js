require('./js/tracks.js');require('./js/teams.js');require('./js/sim.js');
const s=SIM.create({laps:3,skill:.86,aero:0,...GRID.setup(0)});let jump=0,over=0,prev;
for(let i=0;i<3600;i++){s.step({steer:0,throttle:0,brake:0},1/60);if(prev)s.ai.forEach((a,k)=>jump=Math.max(jump,Math.abs(Math.hypot(a.x-prev[k][0],a.z-prev[k][1])-a.v/60)));prev=s.ai.map(a=>[a.x,a.z]);
for(let j=0;j<21;j++)for(let k=j+1;k<21;k++)if(Math.hypot(s.ai[j].x-s.ai[k].x,s.ai[j].z-s.ai[k].z)<1.8)over++}
console.log('max jerk per frame',jump.toFixed(2),'m; overlap frames',over)
