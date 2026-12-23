// Ayudas para los estilos: todo se dibuja en SVG desde codigo
let _n=0;const _r=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const pon=(p,x,y,h,k=1,rot=0)=>{const o=el(p,"g",{transform:`translate(${x} ${y}) scale(${k}) rotate(${rot})`}),i=document.createElementNS(NS,"g");i.id="o"+(++_n);i.innerHTML=h;o.append(i);return"#"+i.id};
// en comic (letra solo mayusculas) las unidades van en Figtree: mg, mL, mEq/h
const UN=s=>typeof RAYOS=="undefined"?s:String(s).replace(/Mg²⁺|mg\/kg|mEq\/h|pH|mg|mL|kg|cm\b/g,'<tspan font-family="Figtree" font-weight="900" font-size=".84em">$&</tspan>');
const TX=(x,y,s,fs,c,o="")=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" fill="${c}" ${o}>${UN(s)}</text>`;
const desliza=(n,t,dx=1080,dy=0,d=.45)=>tl.fromTo("#camE"+n,{x:dx,y:dy},{x:0,y:0,duration:d,ease:"power3.out"},t);
const flota=(s,t,fin,a=12,d=.9)=>{for(let i=0;t+i*d*2<fin;i++)tl.to(s,{y:-a,duration:d,ease:"sine.inOut"},t+i*d*2).to(s,{y:0,duration:d,ease:"sine.inOut"},t+i*d*2+d)};
const late=(s,t,fin,k=1.12,d=.8)=>{gsap.set(s,C);for(let u=t;u<fin;u+=d)tl.to(s,{scale:k,duration:.12,ease:"power2.out"},u).to(s,{scale:1,duration:.3,ease:"power2.in"},u+.12)};
const cuenta=(s,a,b,t,d,f=v=>Math.round(v))=>{const o={v:a};$(s).textContent=f(a);tl.to(o,{v:b,duration:d,ease:"power2.out",onUpdate:()=>{$(s).textContent=f(o.v)}},t)};
const AVISO="Apoyo educativo. No sustituye el criterio clínico.";
const MODS=["kg","ETT","Vt","NE","mg/kg","AL","I/O","pH","HCO₃","Ca²⁺","Apfel","Hto","VAD","ASA","PAM","K⁺"];
const FOTO='<clipPath id="pant2"><rect x="-128" y="-258" width="256" height="516" rx="RX"/></clipPath><image href="assets/app-inicio.jpg" x="-128" y="-258" width="256" height="528" clip-path="url(#pant2)" preserveAspectRatio="xMidYMin slice"/>';
const LOGO='<clipPath id="lc2"><circle r="150"/></clipPath><image href="assets/logo.svg" x="-163" y="-163" width="326" height="326" clip-path="url(#lc2)"/>';
// quiz: pregunta, opciones A/B/C y cuenta regresiva. QS = piezas de cada estilo
function quizE(q,i){const p="#qg"+i,X=504,t=q.t,L="ABC";el(p,"g",{}).innerHTML=QS.fondo;
 const h=pon(p,X,370,QS.t(0,0,"¿TÚ QUÉ DICES?",QS.f*1.05,QS.c[3]));pop(h,t,{de:.7,d:.2});
 q.p.forEach((l,k)=>{const f=Math.min(QS.f*1.1,760/(l.length*QS.w));pop(pon(p,X,500+k*105,QS.t(0,0,l,f,QS.c[4])),t+.08+k*.1,{de:.8,d:.2})});
 q.o.forEach((o,k)=>{const y=745+k*165,f=Math.min(QS.f*1.15,520/(o.length*QS.w)),g=pon(p,X,y,QS.caja(740,136,QS.c[k])+QS.t(-290,f*.0+QS.f*.36,L[k],QS.f*1.15,QS.c[k])+QS.t(45,f*.36,o,f,QS.c[4]));entra(g,t+.25+k*.1,{x:k%2?900:-900,d:.3})});
 [3,2,1].forEach((v,k)=>{const u=t+.75+k,g=pon(p,X,1320,QS.num(v));tl.fromTo(g,{opacity:0},{opacity:1,duration:.01},u).fromTo(g,{...C,scale:1.5},{scale:1,duration:.25,ease:"power2.out"},u).set(g,{opacity:0},u+1)});
 pon(p,X,1500,QS.t(0,0,"Comenta tu respuesta",QS.f*.72,QS.c[3]));
 document.querySelectorAll(p+" text,"+p+" tspan").forEach(e=>e.setAttribute("data-layout-ignore","")); // tapa la escena a proposito
 tl.to(p,{opacity:0,duration:.14},t+PAUSA-.15)}
// cierre comun: logo -> 16 modulos -> telefono -> link -> seguir. S = piezas de cada estilo
function cierreBase(S){
 const p="#camE"+S.n,a=A.app-.2,n=A.n16,X=504,Y=790;
 const an=pon(p,X,Y,"");const t=MODS.map((m,i)=>{const w=-Math.PI/2+i*Math.PI/8;return pon(an,322*Math.cos(w),322*Math.sin(w),S.tapa(m,i))});$(an).setAttribute("data-layout-ignore","");document.querySelectorAll(an+" text").forEach(e=>e.setAttribute("data-layout-ignore",""));
 const te=pon(p,X,Y,S.tel),lo=pon(p,X,Y,S.logo),li=pon(p,X,1096,S.link),se=pon(p,X,1212,S.seg),sg=pon(p,X,1212,S.sig);
 pop(lo,a,{de:.3,d:.4});tl.to(lo,{scale:0,duration:.25,ease:"power2.in"},n+.3);
 t.forEach((s,i)=>tl.fromTo(s,{...C,scale:0},{scale:1,duration:.3,ease:S.paso?"steps(3)":"back.out(1.6)"},n-.75+i*.05));
 if(!S.paso){tl.fromTo(an,{svgOrigin:"0 0",rotation:-8},{rotation:14,duration:A.FIN-a,ease:"none"},a);t.forEach(s=>tl.fromTo(s,{rotation:8},{rotation:-14,duration:A.FIN-a,ease:"none"},a))}
 pop(te,n+.55,{de:.4,d:.4});entra(li,A.link-.05,{y:900,d:.35});pop(se,A.sig-.05);
 if(QZ.length)pop(pon(p,X,1318,QS.t(0,0,"¿Acertaste? Pruébala gratis",Math.min(QS.f*.68,760/(27*QS.w)),QS.c[3])),A.link+.35);
 tl.to(se,{scale:.88,duration:.07},A.fin+.05).set(se,{opacity:0},A.fin+.14).fromTo(sg,{opacity:0},{opacity:1,duration:.01},A.fin+.14);
 for(let i=0;i<5;i++){const c=pon(p,330+i*88,1150,S.cor,.8+.2*(i%3));tl.fromTo(c,{opacity:0,y:0},{opacity:1,y:-80,duration:.3},A.fin+.2+i*.1).to(c,{y:-340,opacity:0,duration:.9},A.fin+.5+i*.1)}
}
