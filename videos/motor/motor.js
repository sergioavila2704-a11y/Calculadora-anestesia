const NS="http://www.w3.org/2000/svg",$=s=>document.querySelector(s),C={transformOrigin:"50% 50%"};
const el=(p,t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;$(p).append(e);return e};
const tl=gsap.timeline({paused:true});
const pop=(s,t,o={})=>tl.fromTo(s,{...C,scale:o.de||1.6,opacity:0},{scale:1,opacity:1,duration:o.d||.36,ease:"power3.out",stagger:o.st||0},t);
const entra=(s,t,o={})=>tl.fromTo(s,{...C,x:o.x||0,y:o.y||0,rotation:o.r||0},{x:0,y:0,rotation:0,duration:o.d||.55,ease:"power4.out",stagger:o.st||0},t);
const sale=(s,t)=>tl.to(s,{opacity:0,scale:.7,duration:.2,ease:"power2.in"},t);
const mueve=(s,t,v,d=.5)=>tl.to(s,{...C,...v,duration:d,ease:"power3.inOut"},t);
const ver=(s,t)=>tl.set(s,{opacity:1},t),oculta=(s,t)=>tl.set(s,{opacity:0},t);
const sello=(s,t,k=1)=>tl.fromTo(s,{...C,scale:2.4*k,opacity:0},{scale:k,opacity:1,duration:.22,ease:"power3.in"},t);
const tiembla=(s,t,n=9,d=8)=>tl.to(s,{x:"+="+d,duration:.045,yoyo:true,repeat:n%2?n:n+1,ease:"none"},t);
const parpadea=(id,t)=>tl.fromTo(`#${id}_ojos`,{...C,scaleY:1},{scaleY:.1,duration:.07,yoyo:true,repeat:1},t);
const enferma=(id,t,k=1)=>{tl.to(`#${id}_verde`,{opacity:k,duration:.4},t);tl.set(`#${id}_feliz`,{opacity:0},t).set(`#${id}_mal`,{opacity:1},t)};
const camara=(n,t,z=1.35,d=.7)=>{gsap.set("#cam"+n,{svgOrigin:"504 800"});tl.fromTo("#cam"+n,{scale:z},{scale:1,duration:d,ease:"power3.out"},t)};
const respira=(s,t,n,a=.055,d=1.35)=>{gsap.set(s,C);for(let i=0;i<n;i++)tl.to(s,{scaleX:1+a,scaleY:1+a*.8,duration:d*.45,ease:"sine.inOut"},t+i*d).to(s,{scaleX:1,scaleY:1,duration:d*.5,ease:"sine.inOut"},t+i*d+d*.45)};
// medidor redondo con aguja
function medidor(id,max,paso,num,alPintar){
 const ang=v=>-135+v/max*270,pt=(v,r)=>{const a=(ang(v)-90)*Math.PI/180;return[r*Math.cos(a),r*Math.sin(a)]};
 const arco=(a,b,r)=>`M${pt(a,r)}A${r} ${r} 0 ${ang(b)-ang(a)>180?1:0} 1 ${pt(b,r)}`;
 $(`#${id}_base`).setAttribute("d",arco(0,max,296));
 for(let v=0;v<=max+.001;v+=paso){const big=Math.abs(v/num-Math.round(v/num))<.001;el(`#${id}_tk`,"path",{d:`M${pt(v,276)}L${pt(v,big?252:264)}`});if(big){const p=pt(v,214);el(`#${id}_tn`,"text",{x:p[0],y:p[1]+12},v)}}
 const V={v:0},pinta=()=>{$(`#${id}_ag`).setAttribute("transform",`rotate(${ang(V.v)})`);$(`#${id}_lec`).textContent=Math.round(V.v);alPintar&&alPintar(V.v)};pinta();
 return{ir:(v,t,d=.5,e="power3.out")=>tl.to(V,{v,duration:d,ease:e,onUpdate:pinta},t),
  arco:(c,a,b,t,d=.6)=>{const s=`#${id}_a${c}`;$(s).setAttribute("d",arco(a,b,296));gsap.set(s,{strokeDasharray:"100 200"});tl.set(s,{strokeDashoffset:100},0).set(s,{opacity:1},t).to(s,{strokeDashoffset:0,duration:d,ease:"power2.inOut"},t+.01)},
  alarma:t=>{tl.to(`#${id}_hv`,{opacity:0,duration:.25},t).to(`#${id}_hr`,{opacity:1,duration:.3},t).to(`#${id}_lec`,{fill:"#ff6a5e",duration:.2},t);tiembla("#"+id,t+.1,17)},
  bien:t=>{tl.to(`#${id}_hr`,{opacity:0,duration:.25},t).to(`#${id}_hv`,{opacity:.9,duration:.3},t).to(`#${id}_lec`,{fill:"#34d399",duration:.2},t)}}}
const OPG=+(getComputedStyle(document.documentElement).getPropertyValue("--opg")||.62);
// subtitulos: palabra activa en negrita, las ya dichas en gris
for(const [id,t,n,k] of PAL){
 if(t>0)tl.fromTo(`#${id} b`,{opacity:0,filter:"blur(9px)"},{opacity:1,filter:"blur(0px)",duration:.13,ease:"power2.out"},t-.03);
 if(k)tl.fromTo(`#${id} u`,{opacity:0,scale:1.25},{opacity:1,scale:1,duration:.2,ease:"power3.out"},t+.05);
 else if(n)tl.to(`#${id} b`,{opacity:0,duration:.1},n-.03).to(`#${id} i`,{opacity:OPG,duration:.1},n-.03)}
function cierre(){
 const a=A.app-.25,n=A.n16;gsap.set("#cam4",{svgOrigin:"504 800"});
 tl.fromTo("#cam4",{scale:1.7},{scale:1,duration:1,ease:"power3.out"},a);
 gsap.set("#logo",C);tl.to("#logo",{scale:.3,opacity:0,duration:.32,ease:"power3.in"},n+.35);
 tl.fromTo(".tapa",{scale:0,...C},{scale:1,duration:.4,ease:"back.out(1.5)",stagger:.045},n-.75);
 gsap.set("#anillo",{svgOrigin:"504 806"});gsap.set(".gira",{svgOrigin:"0 0"});
 tl.fromTo("#anillo",{rotation:-24},{rotation:40,duration:A.FIN-a,ease:"none"},a).fromTo(".gira",{rotation:24},{rotation:-40,duration:A.FIN-a,ease:"none"},a);
 tl.fromTo("#tel",{scale:1.8,opacity:0,rotation:-9,...C},{scale:1,opacity:1,rotation:-3,duration:.5,ease:"power3.out"},n+.6);
 tl.fromTo(".bri",{scale:0,rotation:-40,...C},{scale:1,rotation:0,duration:.25,ease:"power2.out",stagger:.12},n+.95).to(".bri",{scale:0,duration:.25,stagger:.12},n+1.3);
 tl.fromTo("#link",{y:70,opacity:0,scale:.9,...C},{y:0,opacity:1,scale:1,duration:.4,ease:"power3.out"},A.link-.05);
 tl.fromTo("#seg",{y:60,opacity:0,...C},{y:0,opacity:1,duration:.35,ease:"power3.out"},A.sig-.05);
 tl.set("#seg2",{opacity:0},0).to("#seg",{scale:.9,duration:.08,yoyo:true,repeat:1},A.fin+.05).set("#seg1",{opacity:0},A.fin+.13).set("#seg2",{opacity:1},A.fin+.13);
 gsap.utils.toArray(".cor").forEach((c,i)=>{const t=A.fin+.17+i*.13;tl.fromTo(c,{opacity:0,scale:.3,y:0,...C},{opacity:1,scale:1+.25*(i%3),y:-90,duration:.35,ease:"power2.out"},t).to(c,{y:-330,x:(i%2?26:-26),opacity:0,duration:1,ease:"power1.in"},t+.35)})}
