(function(g){
const NAMES=['Practice 1','Practice 2','Practice 3','Qualifying 1','Qualifying 2','Qualifying 3','Grand Prix'],DUR=[300,300,300,270,270,270],GOALS=['complete 2 laps','lap within 107% of best rival','1 clean lap, on track, no walls'];
const create=(track,me)=>({track,me,step:0,goals:[0,0,0],out:[],grid:null,times:[]});
const field=(w,lap)=>[...Array(22).keys()].filter(d=>!w.out.includes(d)).map(d=>({d,t:lap(d)*(1+Math.random()*.012),at:Math.random()*DUR[w.step]*.8}));
function finish(w,list){const s=list.map(a=>({d:a.d,t:a.t})).sort((a,b)=>(a.t||1e9)-(b.t||1e9)),o=s.map(a=>a.d);w.times[w.step]=s;
if(w.step==3)w.out=o.slice(16);if(w.step==4)w.out=o.slice(10).concat(w.out);if(w.step==5)w.grid=o.concat(w.out);w.step++}
g.WEEK={NAMES,DUR,GOALS,create,field,finish};
})(globalThis);
