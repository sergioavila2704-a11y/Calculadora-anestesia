// sprites: cada letra es un cuadro de color
const CO={k:"#1b1530",w:"#ffffff",s:"#f7c59f",S:"#d99a6c",r:"#ff4d5e",R:"#b3203a",b:"#3a8bff",B:"#1f4fb8",c:"#8fe3ff",g:"#43d17a",G:"#1f8f4f",y:"#ffd93b",o:"#ff9d2e",p:"#a765ff",P:"#6a34b8",e:"#9aa7b8",E:"#5b6678",n:"#7a4a2a",v:"#a8c94a",V:"#6f9130",m:"#ff9ecb"};
const spr=(m,u=16)=>{const f=m.trim().split("\n").map(l=>l.trim()),W=Math.max(...f.map(l=>l.length)),H=f.length;let s="";f.forEach((l,y)=>{for(let x=0;x<l.length;){let n=1;while(l[x+n]==l[x])n++;if(CO[l[x]])s+=`<rect x="${(x-W/2)*u}" y="${(y-H/2)*u}" width="${n*u+.6}" height="${u+.6}" fill="${CO[l[x]]}"/>`;x+=n}});return s};
const PAC=`
....kkkkkk....
..kkbbbbbbkk..
.kbbcbbbbbbbk.
.kbbbbbbbbbbk.
kkBBBBBBBBBBkk
ksssssssssssSk
kssskssssksssk
kssskssssksssk
ksmssssssssmsk
.ksssskkssssk.
..kSsssssssk..
...kkkkkkkk...
..kccwwwwcck..
.kcccwwwwccck.
.kckccccccckk.
..kcccccccck..`;
const PACV=PAC.replace(/s/g,"v").replace(/S/g,"V").replace("kvvvvkkvvvvk","kvvkvkkvkvvk").replace(/m/g,"V");
const NINO=n=>`
....kkkkk.....
..kknnnnnkk...
.knnnnnnnnnk..
.knnnnnnnnnnk.
knnssnnsssnnk.
ksssssssssssk.
ksskssssksssk.
ksskssssksssk.
kmssssssssmsk.
.kssskkksssk..
..kkssssskk...
.k${n}${n}kkkkk${n}${n}k...
k${n}${n}${n}${n}${n}${n}${n}${n}${n}${n}k..
ks${n}${n}${n}${n}${n}${n}${n}${n}sk..
.k${n}${n}${n}${n}${n}${n}${n}${n}k...
..kkkkkkkk....`;
const COR=`
..kk...kk..
.krrk.krrk.
krwrrkrrrrk
krwrrrrrrrk
krrrrrrrrRk
.krrrrrrRk.
..krrrrRk..
...krrRk...
....kRk....
.....k.....`;
const BICHO=(a,b)=>`
...kk....kk...
...k${a}k..k${a}k...
....k${a}kk${a}k....
..kk${a}${a}${a}${a}${a}${a}kk..
.k${a}${a}${a}${a}${a}${a}${a}${a}${a}${a}k.
k${a}${a}ww${a}${a}${a}${a}ww${a}${a}k
k${a}${a}wk${a}${a}${a}${a}kw${a}${a}k
k${a}${a}${a}${a}${a}${a}${a}${a}${a}${a}${a}${a}k
k${a}${a}kwkwkwkw${a}${a}k
k${b}${a}${a}kkkkkk${a}${a}${b}k
.k${b}${b}${a}${a}${a}${a}${a}${a}${b}${b}k.
..k${b}${b}kkkk${b}${b}k..
..kkkk..kkkk..`;
const JERP=`
........kk
.......kek
..kk..kek.
.kyykkek..
..kwyyk...
.kwcggyk..
.kcgggyk..
kwgggk.kk.
kgggk.....
kkgk......
ek........
e.........`;
const MONEDA=`
..kkkk..
.kyyyyk.
kywyyyok
kywyyyok
kywyyyok
kyyyyyok
.kyyook.
..kkkk..`;
const COFRE=`
.kkkkkkkkkkkk.
knnoooooooonnk
knoooooooooonk
knoooooooooonk
kkkkkkyykkkkkk
kyyyykyykyyyyk
knooookkoooonk
knoooooooooonk
knoooooooooonk
kkkkkkkkkkkkkk`;
{let n="",t="",m="";const nu=(x,y,k)=>{n+=`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><rect x="0" y="32" width="192" height="32"/><rect x="32" y="0" width="112" height="32"/><rect x="0" y="64" width="192" height="16" fill="#cfeefb"/></g>`};nu(60,140,1);nu(760,90,1.2);nu(430,210,.8);
 for(let i=0;i<9;i++)m+=`<path d="M${i*160-80} 1420V${1300-(i*53%90)}h40v-40h80v40h40V1420Z" fill="#4fb36b"/>`;for(let i=0;i<14;i++)for(let k=0;k<6;k++){const x=i*80,y=1450+k*80;t+=`<rect x="${x}" y="${y}" width="80" height="80" fill="${(i+k)%2?"#c9793d":"#b96a33"}"/><rect x="${x+12}" y="${y+16}" width="16" height="16" fill="#8f4e22"/><rect x="${x+48}" y="${y+48}" width="16" height="16" fill="#e09a5c"/>`}
 $("#fsvg").innerHTML=`<rect width="1080" height="1920" fill="#5cc8f5"/><rect y="700" width="1080" height="720" fill="#86dbfa"/><rect y="1050" width="1080" height="400" fill="#aeeafc"/><g id="nub">${n}</g><g>${m}</g><rect y="1410" width="1080" height="48" fill="#43d17a"/><rect y="1442" width="1080" height="16" fill="#1f8f4f"/>${t}`;tl.fromTo("#nub",{x:-60},{x:160,duration:A.FIN,ease:"steps("+Math.round(A.FIN*4)+")"},0)}
const pt=(x,y,s,fs,c="#fff")=>`<text data-layout-ignore x="${x}" y="${y+Math.round(fs*.14)}" text-anchor="middle" font-size="${fs}" fill="#1b1530" stroke="#1b1530" stroke-width="${fs*.28}">${s}</text><text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" fill="${c}" stroke="#1b1530" stroke-width="${fs*.2}" paint-order="stroke">${s}</text>`;
const marco=(w,h,c="#2b2350",b="#fff")=>`<path d="M${-w/2+16} ${-h/2}H${w/2-16}V${-h/2+16}H${w/2}V${h/2-16}H${w/2-16}V${h/2}H${-w/2+16}V${h/2-16}H${-w/2}V${-h/2+16}H${-w/2+16}Z" fill="#1b1530" stroke="#1b1530" stroke-width="16"/><path d="M${-w/2+16} ${-h/2}H${w/2-16}V${-h/2+16}H${w/2}V${h/2-16}H${w/2-16}V${h/2}H${-w/2+16}V${h/2-16}H${-w/2}V${-h/2+16}H${-w/2+16}Z" fill="${b}"/><rect x="${-w/2+18}" y="${-h/2+18}" width="${w-36}" height="${h-36}" fill="${c}"/>`;
const cartel=(p,x,y,w,h,s,c="#fff",fs=44,b)=>pon(p,x,y,marco(w,h,b)+TX(0,fs*.5,s,fs,c));
const salta=(s,t)=>tl.fromTo(s,{y:40,opacity:0},{y:-30,opacity:1,duration:.12,ease:"steps(3)"},t).to(s,{y:0,duration:.12,ease:"steps(3)"},t+.12);
const camina=(s,t,dx,d)=>{tl.fromTo(s,{x:dx},{x:0,duration:d,ease:"steps("+Math.round(d*10)+")"},t)};
const brinca=(s,t,fin,a=16,d=.5)=>{for(let u=t;u<fin;u+=d)tl.to(s,{y:-a,duration:.01},u).to(s,{y:0,duration:.01},u+d/2)};
const parpa=(s,t,n=6)=>{for(let i=0;i<n;i++)tl.set(s,{opacity:i%2?1:.15},t+i*.07);tl.set(s,{opacity:1},t+n*.07)};
const nivel=(n,t)=>tl.fromTo("#camE"+n,{x:1080},{x:0,duration:.32,ease:"steps(8)"},t);
// barra de vida: devuelve funcion para cambiarla (0-1)
const barra=(p,x,y,w,c="#43d17a")=>{const id="ba"+(++_n);pon(p,x,y,marco(w,92,"#3b3160")+`<rect id="${id}" x="${-w/2+22}" y="-24" width="${w-44}" height="48" fill="${c}"/><rect x="${-w/2+22}" y="-24" width="${w-44}" height="12" fill="#fff" opacity=".35"/>`);return(v,t,d=.4,col)=>{tl.to("#"+id,{attr:{width:(w-44)*v},duration:d,ease:"steps(6)"},t);if(col)tl.set("#"+id,{attr:{fill:col}},t)}};
const avisoP=p=>pon(p,504,1300,`<rect x="-396" y="-30" width="792" height="48" fill="#1b1530"/><text y="5" text-anchor="middle" font-size="38" fill="#fff" font-family="ES">${AVISO}</text>`);
const QS={f:48,w:1.0,c:["#3a8bff","#ff4d5e","#43d17a","#ffd93b","#fff"],t:(x,y,s,f,c)=>pt(x,y,s,f,c),fondo:'<rect width="1080" height="1920" fill="#2b2350"/><g fill="#3b3160">'+[...Array(60)].map((_,i)=>`<rect x="${(i*187)%1080}" y="${(i*311)%1920}" width="16" height="16"/>`).join("")+"</g>",caja:(w,h,c)=>marco(w,h,"#1b1530",c),num:v=>marco(160,160,"#1b1530","#ffd93b")+TX(0,38,v,80,"#ffd93b")};
function cierreE(){const n=document.querySelectorAll(".esc").length,co=["#ff4d5e","#3a8bff","#1f8f4f","#a765ff"];nivel(n,A.app-.2);
 cierreBase({n,paso:1,tapa:(m,i)=>marco(104,104,co[i%4])+TX(0,m.length>4?9:12,m,m.length>4?17:m.length>2?22:30,"#fff"),tel:marco(300,560,"#0b0f12")+FOTO.replace("RX",0),logo:marco(350,350,"#0b0f12")+LOGO,
 link:marco(680,116,"#2b2350")+TX(0,17,"Link en mi perfil",36,"#ffd93b"),seg:marco(330,92,"#1f8f4f")+TX(0,14,"+ Seguir",30,"#fff"),sig:marco(330,92,"#5b6678")+TX(0,13,"Siguiendo",28,"#fff"),cor:spr(COR,7)})}
