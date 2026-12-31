const INPUT=(()=>{const k={},hit={};let prev=[];
addEventListener('keydown',e=>{if(e.code.startsWith('Arrow'))e.preventDefault();if(!e.repeat)hit[e.code]=1;k[e.code]=1});
addEventListener('keyup',e=>k[e.code]=0);addEventListener('blur',()=>{for(const c in k)k[c]=0});
return{read(){const p=[...(navigator.getGamepads?.()||[])].find(Boolean),b=p?p.buttons:[],v=i=>b[i]?.value||0,edge=i=>v(i)>.5&&!(prev[i]>.5),key=(a,c)=>k[a]||k[c]?1:0;
const o={steer:key('ArrowRight','KeyD')-key('ArrowLeft','KeyA')||(p&&Math.abs(p.axes[0])>.12?p.axes[0]:0),throttle:key('ArrowUp','KeyW')||v(7),brake:key('ArrowDown','KeyS')||v(6),
up:hit.KeyE||edge(5),down:hit.KeyQ||edge(4),box:hit.KeyB,drs:hit.KeyF||edge(2),ot:hit.KeyG||edge(0),ers:hit.KeyM||edge(1),line:hit.KeyL,tyre:hit.KeyT,cam:hit.KeyC||edge(3),reset:hit.KeyR||edge(8),pause:hit.Escape||hit.KeyP||edge(9),next:edge(13),back:edge(12),ok:edge(0)};
prev=b.map(x=>x.value);for(const c in hit)delete hit[c];if(typeof TOUCH!='undefined')TOUCH.merge(o);return o}}})();
