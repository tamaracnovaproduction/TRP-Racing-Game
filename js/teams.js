(function(g){
// name,colour1,colour2,acc,top,brake,downforce,handling,logo points,logo inset,nose,wing,pod,fin,pattern
const teams=`Aurelia,d7263d,ffffff,93,90,92,91,90,5,1,1.2,1,.9,1,0
Borealis,1f4fd6,ffc300,90,94,88,89,87,6,1,1,1.15,1,.7,1
Cindral,ff7a00,101820,95,85,89,86,92,3,1,.85,.9,1.15,1.4,2
Dynamo Vex,00a88f,0b0b0f,86,92,86,90,85,10,.45,1.1,.85,.85,1.2,0
Ember,0e6b3a,c9f24d,88,86,94,87,88,8,.45,.95,1.1,1.1,.6,1
Falkenrath,e9ecef,d7263d,84,95,83,82,84,4,1,1.25,.85,.95,.9,2
Gaviota,6b2fb3,39e0d0,87,83,85,93,89,12,.55,.8,1.15,.9,1.1,0
Halcyon,14151a,d4af37,85,87,87,84,93,8,1,1.15,.95,1.15,.8,1
Ironwood,39a7ff,ff4fa0,81,89,82,85,80,6,.5,.9,1,.85,1.5,2
Juno,ffd400,111111,83,80,84,80,86,40,1,1.05,1.05,1.05,1.3,0
Kite,8a0f2c,8fd0ff,79,82,80,81,82,16,.75,1,.9,1,.75,1`.split('\n').map(l=>{const a=l.split(','),n=a.slice(3).map(Number);return{name:a[0],c1:parseInt(a[1],16),c2:parseInt(a[2],16),css1:'#'+a[1],css2:'#'+a[2],r:{Acceleration:n[0],'Top speed':n[1],Braking:n[2],Downforce:n[3],Handling:n[4]},shape:[n[5],n[6]],nose:n[7],wing:n[8],pod:n[9],fin:n[10],pat:n[11]}});
const drivers='Luca Marenne,7,97,0;Teo Valcke,18,86,5;Soren Aaberg,3,94,5;Nils Korhonen,44,88,2;Mira Okafor,11,95,3;Dario Quell,29,84,1;Kenji Sato,8,92,4;Ana Ruiz,52,87,0;Rhea Castell,21,91,2;Bram Ostrow,66,83,1;Felix Brandt,5,90,1;Ines Moreau,33,85,3;Pablo Ferro,14,89,4;Yara Nassim,71,82,0;Owen Pryce,9,88,5;Lina Hartmann,26,81,2;Arjun Mehta,17,93,4;Cole Redmond,88,78,0;Elio Vasari,40,84,3;Zara Lindqvist,12,80,4;Hugo Tran,57,79,5;Ivy Mbeki,99,82,3'.split(';').map((l,i)=>{const[name,num,skill,p]=l.split(',');return{name,num,skill:+skill,team:i>>1,p:['Attacker','Defender','Rainmaker','Starter','Closer','Metronome'][p],code:name.split(' ')[1].slice(0,3).toUpperCase()}});
const about={Attacker:'Dives for the gap and switches lanes to pass you.',Defender:'Covers your line when you close in.',Rainmaker:'Loses far less speed in the wet.',Starter:'Launches hard off the grid.',Closer:'Finds extra pace on the final lap.',Metronome:'Holds the same pace lap after lap.'};
const mult=t=>{const f=v=>1+(v-87)*.004,[acc,top,brk,df,han]=Object.values(t.r).map(f);return{acc,top,brk,df,han}};
const setup=d=>({me:mult(teams[drivers[d].team]),field:drivers.filter((_,i)=>i!==d).map(q=>({k:.95+(q.skill-78)*.0045,p:q.p,st:mult(teams[q.team])}))});
function logo(x,t,cx,cy,r){const[n,k]=t.shape;x.beginPath();for(let i=0;i<n;i++){const a=i/n*6.283-1.571,q=i%2?r*k:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fillStyle=t.css2;x.fill();x.lineWidth=r*.14;x.strokeStyle=t.css1;x.stroke();x.fillStyle=t.css1;x.font=`900 ${r*.9}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(t.name[0],cx,cy);x.textBaseline='alphabetic'}
g.GRID={teams,drivers,about,setup,mult,logo};
})(globalThis);
