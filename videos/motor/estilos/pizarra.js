const K1="#16233f",K2="#d9262e",K3="#0f8a4f",K4="#1f62d6",TR=[];
$("#fsvg").innerHTML=`<rect width="1080" height="1920" fill="#f6f7f3"/><g opacity=".5" fill="none" stroke="#dfe4e3" stroke-width="44" stroke-linecap="round"><path d="M130 640C400 600 600 690 900 630"/><path d="M200 1180C500 1240 700 1140 930 1200"/><path d="M160 1480C420 1440 640 1520 900 1470"/></g><rect x="16" y="16" width="1048" height="1888" rx="26" fill="none" stroke="#aeb8bd" stroke-width="32"/><rect x="30" y="30" width="1020" height="1860" rx="16" fill="none" stroke="#7f8b91" stroke-width="4"/><rect x="180" y="1850" width="720" height="44" rx="12" fill="#8f9aa0"/><rect x="250" y="1826" width="150" height="28" rx="8" fill="${K2}"/><rect x="430" y="1826" width="150" height="28" rx="8" fill="${K4}"/><rect x="650" y="1812" width="170" height="44" rx="8" fill="#3b4650"/>`;
const j=a=>(_r()-.5)*a;
const caja=(x,y,w,h,q=9)=>`M${x+j(q)} ${y+j(q)}Q${x+w/2} ${y+j(q*1.6)} ${x+w+j(q)} ${y+j(q)}Q${x+w+j(q*1.6)} ${y+h/2} ${x+w+j(q)} ${y+h+j(q)}Q${x+w/2} ${y+h+j(q*1.6)} ${x+j(q)} ${y+h+j(q)}Q${x+j(q*1.6)} ${y+h/2} ${x+j(q)} ${y-6}`;
const circ=(x,y,a,b=a)=>`M${x-a*.7} ${y-b*.78}C${x+a*.2} ${y-b*1.3} ${x+a*1.25} ${y-b*.6} ${x+a} ${y+b*.15}C${x+a*.8} ${y+b*1.15} ${x-a*.75} ${y+b*1.2} ${x-a} ${y+b*.1}C${x-a*1.1} ${y-b*.6} ${x-a*.4} ${y-b*1.1} ${x+a*.25} ${y-b*1.02}`;
const linea=(x,y,X,Y)=>`M${x} ${y}Q${(x+X)/2+j(14)} ${(y+Y)/2+j(14)} ${X} ${Y}`;
const flecha=(x,y,X,Y,s=30)=>{const a=Math.atan2(Y-y,X-x);return linea(x,y,X,Y)+`M${X-s*Math.cos(a-.6)} ${Y-s*Math.sin(a-.6)}L${X} ${Y}L${X-s*Math.cos(a+.6)} ${Y-s*Math.sin(a+.6)}`};
const palomita=(x,y,k=1)=>`M${x-34*k} ${y}L${x-6*k} ${y+30*k}L${x+48*k} ${y-44*k}`;
// raya: se dibuja con el plumon. letra: se escribe
const raya=(p,d,t,dur=.5,o={})=>{if(o.f){const f=el(p,"path",{d,fill:o.f,opacity:0});tl.to(f,{opacity:o.fo||.3,duration:.3},t+dur)}
 const e=el(p,"path",{d,fill:"none",stroke:o.c||K1,"stroke-width":o.w||9,"stroke-linecap":"round","stroke-linejoin":"round"}),L=e.getTotalLength();
 gsap.set(e,{strokeDasharray:`${L} ${L+40}`});tl.fromTo(e,{strokeDashoffset:L,opacity:0},{strokeDashoffset:0,opacity:1,duration:dur,ease:"none"},t);tl.set(e,{opacity:1},t+.01);TR.push({t,d:dur,c:o.c||K1,f:q=>{const z=e.getPointAtLength(q*L);return[z.x,z.y]}});return e};
let _c=0;const letra=(p,x,y,s,t,dur=.45,o={})=>{const fs=o.fs||80,w=o.an||s.length*fs*.47+30,x0=o.a=="start"?x-10:x-w/2,id="lt"+(++_c);
 const cp=el(p,"clipPath",{id}),r=document.createElementNS(NS,"rect");for(const[k,v]of Object.entries({x:x0,y:y-fs,width:0,height:fs*1.4}))r.setAttribute(k,v);cp.append(r);
 const g=el(p,"g",{"clip-path":`url(#${id})`}),e=document.createElementNS(NS,"text");for(const[k,v]of Object.entries({x,y,"text-anchor":o.a||"middle","font-size":fs,fill:o.c||K1,stroke:o.c||K1,"stroke-width":fs/38}))e.setAttribute(k,v);e.textContent=s;g.append(e);
 tl.to(r,{attr:{width:w},duration:dur,ease:"none"},t);TR.push({t,d:dur,c:o.c||K1,f:q=>[x0+w*q,y-fs*.28+Math.sin(q*s.length*5)*fs*.2]});return e};
const aviso=p=>{el(p,"text",{x:504,y:1300,"text-anchor":"middle","font-size":32,fill:"#52606b"},AVISO)};
const sketch=(x,y,k,ps)=>ps; // compatibilidad
function plumon(){TR.sort((a,b)=>a.t-b.t);const s=el("#root > .sobre svg","g",{});s.innerHTML='<g transform="rotate(38)"><path d="M-9 0L-15 -34H15L9 0Z" fill="#333" id="punta"/><rect x="-24" y="-250" width="48" height="218" rx="10" fill="#fdfdfd" stroke="#26323a" stroke-width="5"/><rect x="-24" y="-190" width="48" height="90" id="banda" fill="#333"/><rect x="-24" y="-262" width="48" height="40" rx="10" fill="#26323a"/></g>';
 const D=[1130,1500],o={v:0},pos=T=>{let a=null,b=null;for(const z of TR){if(z.t<=T)a=z;else{b=z;break}}
  if(a&&T<=a.t+a.d)return[...a.f((T-a.t)/a.d),a.c];const f=a?a.t+a.d:-1,p0=a?a.f(1):D,n=b?b.t:1e9,p1=b?b.f(0):D,m=(u,A,B)=>{u=Math.max(0,Math.min(1,u));u=u*u*(3-2*u);return[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u]};
  const c=(T>n-.3&&b||a||b).c;if(n-f<1)return[...m((T-f)/(n-f),p0,p1),c];return T>n-.35?[...m((T-n+.35)/.35,D,p1),c]:[...m((T-f-.1)/.4,p0,D),c]};
 const pinta=()=>{const q=pos(o.v);s.setAttribute("transform",`translate(${q[0].toFixed(1)} ${(q[1]).toFixed(1)})`);$("#banda").setAttribute("fill",q[2]);$("#punta").setAttribute("fill",q[2])};pinta();tl.to(o,{v:A.FIN,duration:A.FIN,ease:"none",onUpdate:pinta},0)}
const cara=(p,x,y,k,t,d=1.1)=>{const z=(a,b)=>`${x+a*k} ${y+b*k}`;raya(p,`M${z(-100,-10)}C${z(-104,-130)} ${z(104,-130)} ${z(100,-10)}C${z(100,90)} ${z(50,130)} ${z(0,130)}C${z(-50,130)} ${z(-100,90)} ${z(-100,-14)}`,t,d*.45,{f:"#ffd9b8",fo:.7});
 raya(p,`M${z(-104,-20)}C${z(-90,-70)} ${z(-60,-60)} ${z(-40,-84)}C${z(-10,-50)} ${z(40,-60)} ${z(60,-80)}C${z(80,-60)} ${z(96,-50)} ${z(104,-18)}`,t+d*.45,d*.2);
 raya(p,`M${z(-38,10)}V${y+26*k}M${z(38,10)}V${y+26*k}`,t+d*.65,d*.12,{w:16*k});raya(p,`M${z(-36,66)}C${z(-16,92)} ${z(16,92)} ${z(36,66)}`,t+d*.8,d*.18,{c:K2})};
const tubo=(p,x,y,k,t,c=K2)=>{raya(p,`M${x-60*k} ${y-190*k}H${x+60*k}M${x-46*k} ${y-190*k}V${y+130*k}C${x-46*k} ${y+200*k} ${x+46*k} ${y+200*k} ${x+46*k} ${y+130*k}V${y-190*k}`,t,.6);raya(p,`M${x-40*k} ${y-50*k}C${x-10*k} ${y-64*k} ${x+10*k} ${y-36*k} ${x+40*k} ${y-50*k}V${y+130*k}C${x+36*k} ${y+186*k} ${x-36*k} ${y+186*k} ${x-40*k} ${y+130*k}Z`,t+.6,.35,{c,f:c,fo:.55})};
const QS={f:92,w:.38,c:[K4,K2,K3,K2,K1],t:(x,y,s,f,c)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${f}" fill="${c}" stroke="${c}" stroke-width="2.5">${s}</text>`,
 fondo:'<rect x="46" y="46" width="988" height="1750" fill="#f6f7f3"/>',caja:(w,h,c)=>`<path d="${caja(-w/2,-h/2,w,h,10)}" fill="${c}" fill-opacity=".1" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`,
 num:v=>`<path d="${circ(0,0,78)}" fill="none" stroke="${K2}" stroke-width="10" stroke-linecap="round"/>`+TX(0,40,v,120,K2)};
function cierreE(){const n=document.querySelectorAll(".esc").length,p="#camE"+n,co=[K1,K2,K3,K4];
 const ho=(w,h,c)=>`<path d="${caja(-w/2,-h/2,w,h,12)}" fill="#fff" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`;
 desliza(n,A.app-.2);
 cierreBase({n,tapa:(m,i)=>`<path d="${circ(0,0,52)}" fill="#fff" stroke="${co[i%4]}" stroke-width="7" stroke-linecap="round"/>`+TX(0,13,m,m.length>3?32:42,co[i%4]),
  tel:`<path d="${caja(-144,-274,288,548,10)}" fill="#fff" stroke="${K1}" stroke-width="12" stroke-linejoin="round"/>`+FOTO.replace("RX",12),
  logo:`<path d="${circ(0,0,172)}" fill="none" stroke="${K3}" stroke-width="12" stroke-linecap="round"/>`+LOGO,
  link:ho(560,116,K1)+TX(0,24,"Link en mi perfil",70,K1),seg:`<path d="${caja(-160,-44,320,88)}" fill="${K3}"/>`+TX(0,20,"+ Seguir",60,"#fff"),sig:ho(320,88,K1)+TX(0,20,"Siguiendo",56,K1),
  cor:`<path d="M0 34C-60 -6 -34 -50 0 -18C34 -50 60 -6 0 34Z" fill="${K2}"/>`});plumon()}
