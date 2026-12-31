const TOUCH=(()=>{
const s={steer:0,gas:0,brake:0},tap={};let on=false,auto=0;
const root=document.createElement('div');root.id='touch';root.hidden=true;
root.innerHTML='<div id="tsteer"><span>◀</span><b></b><span>▶</span></div><button id="tbrake">BRAKE</button><button id="tgas">GAS</button><div id="ttop"><button data-t="down">Gear −</button><button data-t="up">Gear +</button><button data-t="drs">DRS</button><button data-t="ot">OT</button><button data-t="ers">ERS</button><button data-t="box">Box</button><button data-t="cam">Camera</button><button data-t="reset">Reset</button><button data-t="pause">Pause</button></div><div id="rot">Turn your phone sideways for a wider view</div>';
document.body.appendChild(root);
const q=c=>root.querySelector(c),pad=q('#tsteer'),knob=q('#tsteer b');
const hold=(el,down,move,up)=>{let id=null;el.onpointerdown=e=>{e.preventDefault();id=e.pointerId;try{el.setPointerCapture(id)}catch(x){}down(e)};el.onpointermove=e=>{if(e.pointerId===id)move(e)};el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===id){id=null;up()}}};
const set=v=>{s.steer=v;knob.style.left=50+v*35+'%'},steer=e=>{const r=pad.getBoundingClientRect();set(Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width*.35))))};
hold(pad,steer,steer,()=>set(0));
for(const k of['gas','brake']){const el=q('#t'+k);hold(el,()=>{s[k]=1;el.classList.add('on')},()=>{},()=>{s[k]=0;el.classList.remove('on')})}
root.querySelectorAll('[data-t]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();tap[b.dataset.t]=true});
root.oncontextmenu=e=>e.preventDefault();
const clear=()=>{set(0);s.gas=s.brake=0;for(const k in tap)delete tap[k];root.querySelectorAll('.on').forEach(e=>e.classList.remove('on'))};
addEventListener('blur',clear);
return{frame(state,cfg){on=cfg.touch==1||cfg.touch==0&&matchMedia('(pointer:coarse)').matches;auto=cfg.auto;const vis=on&&state=='race';
if(root.hidden===vis){root.hidden=!vis;if(!vis)clear()}document.body.classList.toggle('touch',vis);q('[data-t=up]').hidden=q('[data-t=down]').hidden=cfg.gear!=1},
merge(o){if(root.hidden)return;o.steer=o.steer||s.steer;o.throttle=Math.max(o.throttle,s.gas||(auto&&!s.brake)?1:0);o.brake=Math.max(o.brake,s.brake);for(const k of['up','down','cam','reset','pause','box','drs','ot','ers'])o[k]=o[k]||tap[k];for(const k in tap)delete tap[k]}}})();
