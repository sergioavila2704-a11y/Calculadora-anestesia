<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>AnestesiApp - Volumen tidal</title>
<script src="assets/gsap.min.js"></script>
<style>
@font-face{font-family:"Figtree";src:url("assets/fonts/figtree.woff2") format("woff2");font-weight:300 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#07090c}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:"Figtree",sans-serif}
.esc{position:absolute;inset:0;overflow:hidden}
.fondo{position:absolute;left:-60px;top:-60px;width:1200px;height:2040px}
.esc:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 85% 62% at 47% 45%,rgba(0,0,0,.06),rgba(0,0,0,.5))}
.esc>svg{z-index:2;position:absolute;left:0;top:36px;width:1080px;height:1920px;overflow:visible;font-family:"Figtree",sans-serif}
.cap{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:20}
.lin{position:absolute;left:124px;width:760px;top:292px;text-align:center;font-size:64px;line-height:80px;letter-spacing:-.5px}
.w{position:relative;display:inline-block;padding:0 5px;white-space:nowrap}
.w b{font-weight:800;color:#fff;display:inline-block}
.w i{position:absolute;left:0;right:0;top:0;font-style:normal;font-weight:500;color:#fff;text-align:center;opacity:0}
.w b,.w i{text-shadow:0 3px 14px rgba(0,0,0,.45)}
.w u{position:absolute;left:-7px;right:-7px;top:5px;bottom:3px;border:4px solid #34d399;background:rgba(52,211,153,.2);z-index:-1;text-decoration:none}
.w u:before,.w u:after{content:"";position:absolute;width:15px;height:15px;border-radius:50%;background:#fff;border:4px solid #34d399}
.w u:before{left:-10px;top:-10px}.w u:after{right:-10px;bottom:-10px}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="@FIN@" data-width="1080" data-height="1920" data-fps="30">

<svg width="0" height="0" style="position:absolute" data-layout-ignore>
<defs>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7f9"/><stop offset=".3" stop-color="#aab4bb"/><stop offset=".55" stop-color="#dfe5e9"/><stop offset=".8" stop-color="#8b969e"/><stop offset="1" stop-color="#c9d1d6"/></linearGradient>
<radialGradient id="pulD" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#ffd0c8"/><stop offset=".45" stop-color="#f79a95"/><stop offset="1" stop-color="#c9545e"/></radialGradient>
<radialGradient id="pulI" cx=".5" cy=".28" r=".85"><stop offset="0" stop-color="#ffd0c8"/><stop offset=".45" stop-color="#f58f8c"/><stop offset="1" stop-color="#bd4a56"/></radialGradient>
<linearGradient id="traq" x1="0" x2="1"><stop offset="0" stop-color="#c99b84"/><stop offset=".4" stop-color="#ffe9d8"/><stop offset="1" stop-color="#b98369"/></linearGradient>
<radialGradient id="piel" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#f6cba6"/><stop offset=".7" stop-color="#e5a87c"/><stop offset="1" stop-color="#c98558"/></radialGradient>
<radialGradient id="gorro" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#a5dcff"/><stop offset=".6" stop-color="#5aaee6"/><stop offset="1" stop-color="#2f7fbd"/></radialGradient>
<linearGradient id="hierro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b6672"/><stop offset=".5" stop-color="#2b333c"/><stop offset="1" stop-color="#151a20"/></linearGradient>
<linearGradient id="cinta" x1="0" x2="1"><stop offset="0" stop-color="#eab308"/><stop offset=".35" stop-color="#fde047"/><stop offset="1" stop-color="#e0a800"/></linearGradient>
<linearGradient id="manta" x1="0" x2="1"><stop offset="0" stop-color="#3f8fd0"/><stop offset=".45" stop-color="#86c8f7"/><stop offset="1" stop-color="#3a86c6"/></linearGradient>
<radialGradient id="cara" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#1c2b2b"/><stop offset="1" stop-color="#0a1110"/></radialGradient>
<radialGradient id="haloV"><stop offset=".55" stop-color="#34d399" stop-opacity=".75"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient>
<radialGradient id="haloR"><stop offset=".55" stop-color="#ff3b30" stop-opacity=".95"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>
<g id="pulmones">
 <ellipse cx="300" cy="528" rx="250" ry="26" fill="#000" opacity=".22"/>
 <path d="M262 175C225 80 135 95 92 200C42 315 8 430 40 498C62 540 130 522 192 490C244 463 264 440 264 390C264 330 244 290 262 175Z" fill="url(#pulD)" stroke="#a63f4c" stroke-width="5"/>
 <path d="M338 175C375 80 465 95 508 200C558 315 592 430 560 498C538 540 470 522 424 494C384 470 398 424 364 392C336 364 352 300 338 175Z" fill="url(#pulI)" stroke="#a63f4c" stroke-width="5"/>
 <path d="M70 262C130 270 200 262 256 232M42 392C110 362 190 392 246 452M534 262C520 340 460 420 392 440" fill="none" stroke="#a63f4c" stroke-width="5" stroke-linecap="round" opacity=".55"/>
 <path d="M112 214C130 164 166 138 200 138M400 138C440 140 470 168 486 214" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" opacity=".5"/>
 <g fill="none" stroke="#fff0e6" stroke-linecap="round" opacity=".5"><path d="M214 268C170 300 140 340 118 410M186 298C200 350 196 400 178 450M156 336C130 338 110 346 92 362" stroke-width="7"/><path d="M386 268C430 300 460 340 484 410M412 294C410 350 420 400 440 450M444 336C470 338 490 346 508 362" stroke-width="7"/></g>
 <path d="M300 160C290 205 250 225 212 268M300 160C310 205 350 225 388 268" fill="none" stroke="#b98369" stroke-width="42" stroke-linecap="round"/>
 <path d="M300 160C290 205 250 225 212 268M300 160C310 205 350 225 388 268" fill="none" stroke="#fbe0cd" stroke-width="30" stroke-linecap="round"/>
 <rect x="270" y="0" width="60" height="184" rx="22" fill="url(#traq)" stroke="#a8735a" stroke-width="4"/>
 <path d="M274 34H326M274 64H326M274 94H326M274 124H326M274 154H326" stroke="#b07c62" stroke-width="7" opacity=".75"/>
</g>
<g id="cabeza">
 <ellipse cx="0" cy="22" rx="122" ry="126" fill="#000" opacity=".2"/>
 <ellipse cx="-112" cy="26" rx="19" ry="28" fill="#dd9d72"/><ellipse cx="112" cy="26" rx="19" ry="28" fill="#dd9d72"/>
 <path d="M-108 0C-112 84 -60 142 0 142C60 142 112 84 108 0C104 -70 -104 -70 -108 0Z" fill="url(#piel)"/>
 <path d="M-122 -14C-142 -132 -62 -168 0 -168C62 -168 142 -132 122 -14C70 -44 -70 -44 -122 -14Z" fill="url(#gorro)"/>
 <path d="M-122 -14C-70 -44 70 -44 122 -14C122 4 112 6 104 0C62 -22 -62 -22 -104 0C-112 6 -122 4 -122 -14Z" fill="#2f7fbd"/>
 <path d="M-78 -58C-74 -98 -52 -128 -30 -142M0 -54V-150M78 -58C74 -98 52 -128 30 -142" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".35"/>
 <ellipse cx="-66" cy="72" rx="20" ry="12" fill="#f0705f" opacity=".45"/><ellipse cx="66" cy="72" rx="20" ry="12" fill="#f0705f" opacity=".45"/>
 <path d="M-4 48C-10 62 -8 70 4 70" fill="none" stroke="#b46f45" stroke-width="6" stroke-linecap="round"/>
</g>
<g id="no"><circle r="150" fill="none" stroke="#ff4b3e" stroke-width="34"/><path d="M-104 -104L104 104" stroke="#ff4b3e" stroke-width="34"/></g>
<g id="disco"><circle r="84" cy="10" fill="#000" opacity=".35"/><circle r="82" fill="url(#hierro)" stroke="#0d1115" stroke-width="4"/><circle r="66" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="5"/><circle r="16" fill="#0a0d10" stroke="#8b969e" stroke-width="5"/><text y="-30" text-anchor="middle" font-size="34" font-weight="800" fill="#fde047">10</text><text y="52" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">kg</text></g>
<g id="corazon"><path d="M0 34C-60 -6 -44 -52 -14 -46C-4 -44 0 -34 0 -28C0 -34 4 -44 14 -46C44 -52 60 -6 0 34Z" fill="#ff4b3e"/></g>
<g id="brillo"><path d="M0 -44C5 -9 9 -5 44 0C9 5 5 9 0 44C-5 9 -9 5 -44 0C-9 -5 -5 -9 0 -44Z" fill="#fff"/></g>
</defs></svg>

<!-- ESCENA 1: pulmones, bascula, pesas y cinta (0 - 7.12) -->
<div class="clip esc" id="e1" @0-7.12@ data-track-index="1">
<img class="fondo" src="assets/fondo-tela.jpg" alt="">
<svg viewBox="0 0 1080 1920"><g id="cam1">
 <g transform="translate(504 1090)"><g id="bascula">
  <rect x="-250" y="-160" width="500" height="430" rx="64" fill="#000" opacity=".35" transform="translate(0 18)"/>
  <rect x="-250" y="-160" width="500" height="430" rx="64" fill="url(#metal)"/><rect x="-222" y="-132" width="444" height="374" rx="46" fill="#e9eef1"/>
  <path d="M-196 60H-40M-196 90H-40M-196 120H-40M-196 150H-40M-196 180H-40M40 60H196M40 90H196M40 120H196M40 150H196M40 180H196" stroke="#b6c0c7" stroke-width="10" stroke-linecap="round"/>
  <rect x="-132" y="-108" width="264" height="136" rx="26" fill="#0b1211" stroke="#8b969e" stroke-width="7"/>
  <text id="kgreal" x="-14" y="-14" text-anchor="middle" font-size="92" font-weight="800" fill="#fde047">95</text><text x="78" y="-14" text-anchor="middle" font-size="42" font-weight="700" fill="#fde047">kg</text>
  <g transform="translate(0 226)"><rect x="-130" y="-34" width="260" height="66" rx="33" fill="#0b1211"/><text y="13" text-anchor="middle" font-size="38" font-weight="700" fill="#fff">Peso real</text></g>
 </g></g>
 <g transform="translate(504 1105)"><use href="#no" id="no1"/></g>
 <g id="cintaG"><clipPath id="cintaC"><rect id="cintaR" x="150" y="500" width="130" height="740"/></clipPath>
  <g clip-path="url(#cintaC)"><rect x="166" y="508" width="92" height="732" rx="8" fill="#000" opacity=".3"/><rect x="156" y="500" width="92" height="732" rx="8" fill="url(#cinta)"/><g id="marcas" stroke="#3b2f00" stroke-width="5"></g><g id="numeros" font-size="30" font-weight="800" fill="#3b2f00"></g></g></g>
 <g transform="translate(504 740)"><g id="pul1"><g id="resp1"><use href="#pulmones" x="-300" y="-270"/></g></g></g>
 <g id="aire" fill="none" stroke="#7df0ff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M416 560V480M392 506L416 480L440 506"/><path d="M592 480V560M568 534L592 560L616 534"/></g>
 <g id="pesas"><g transform="translate(300 1130)"><use href="#disco" class="pesa"/></g><g transform="translate(504 1150)"><use href="#disco" class="pesa"/></g><g transform="translate(700 1125)"><use href="#disco" class="pesa"/></g></g>
</g></svg></div>

<!-- ESCENA 2: paciente en la mesa (7.12 - 12.72) -->
<div class="clip esc" id="e2" @7.12-12.72@ data-track-index="1">
<img class="fondo" src="assets/fondo-tela.jpg" alt="">
<svg viewBox="0 0 1080 1920"><g id="cam2">
 <rect x="304" y="520" width="340" height="740" rx="46" fill="#000" opacity=".35"/>
 <rect x="296" y="500" width="340" height="740" rx="46" fill="url(#metal)"/><rect x="314" y="518" width="304" height="704" rx="34" fill="#1c2730"/>
 <rect x="352" y="526" width="228" height="180" rx="44" fill="#f3f7fa"/><rect x="352" y="526" width="228" height="180" rx="44" fill="none" stroke="#c3ced6" stroke-width="5"/>
 <path d="M436 690H496V742H436Z" fill="#dd9d72"/>
 <path d="M346 806C346 750 400 728 466 728C532 728 586 750 586 806L580 1010H352Z" fill="#e9f3f8"/>
 <path d="M334 846C400 822 532 822 598 846L584 1190C560 1212 372 1212 348 1190Z" fill="url(#manta)"/>
 <path d="M334 846C400 822 532 822 598 846L596 890C532 866 400 866 336 890Z" fill="#cfe9fb"/>
 <path d="M466 900C458 1000 460 1090 466 1190M400 930C392 1020 398 1110 408 1180M532 930C540 1020 534 1110 524 1180" fill="none" stroke="#2f7fbd" stroke-width="6" stroke-linecap="round" opacity=".4"/>
 <g transform="translate(466 634) scale(.66)"><use href="#cabeza"/>
  <g id="ojosA"><circle cx="-42" cy="30" r="13" fill="#2b1a10"/><circle cx="42" cy="30" r="13" fill="#2b1a10"/><circle cx="-38" cy="25" r="4.5" fill="#fff"/><circle cx="46" cy="25" r="4.5" fill="#fff"/></g>
  <path d="M-60 2C-50 -8 -34 -8 -26 0M26 0C34 -8 50 -8 60 2" stroke="#6b3f22" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-30 94C-16 114 16 114 30 94" stroke="#a63f35" stroke-width="8" fill="none" stroke-linecap="round"/></g>
 <g id="regla"><clipPath id="reglaC"><rect id="reglaR" x="180" y="520" width="110" height="690"/></clipPath><g clip-path="url(#reglaC)"><rect x="196" y="526" width="74" height="684" rx="8" fill="url(#cinta)"/><g id="marcas2" stroke="#3b2f00" stroke-width="5"></g></g></g>
</g>
 <g transform="translate(716 760)"><g id="b165"><rect x="-132" y="-62" width="264" height="124" rx="26" fill="#0b1211" stroke="#fde047" stroke-width="5"/><text x="-30" y="26" text-anchor="middle" font-size="76" font-weight="800" fill="#fde047">165</text><text x="78" y="26" text-anchor="middle" font-size="40" font-weight="700" fill="#fde047">cm</text></g></g>
 <g transform="translate(504 1010)"><g id="b57"><rect x="-300" y="-168" width="600" height="350" rx="44" fill="#000" opacity=".4" transform="translate(0 14)"/><rect x="-300" y="-168" width="600" height="350" rx="44" fill="#0b1211" stroke="#34d399" stroke-width="6"/>
  <text y="-104" text-anchor="middle" font-size="40" font-weight="700" fill="#fff">Peso predicho</text>
  <text x="-52" y="56" text-anchor="middle" font-size="164" font-weight="800" fill="#34d399" id="n57">57</text><text x="112" y="56" text-anchor="middle" font-size="72" font-weight="700" fill="#34d399">kg</text>
  <text y="134" text-anchor="middle" font-size="32" font-weight="600" fill="#cbd5d1">(165 − 152.4) × 0.91 + 45.5</text></g></g>
</svg></div>

<!-- ESCENA 3: medidor de volumen (12.72 - 24.5) -->
<div class="clip esc" id="e3" @12.72-24.5@ data-track-index="1">
<img class="fondo" src="assets/fondo-oscuro.jpg" alt="">
<svg viewBox="0 0 1080 1920"><g id="cam3"><g transform="translate(504 800)"><g id="medidor">
 <circle id="haloV1" r="470" fill="url(#haloV)"/><circle id="haloR1" r="490" fill="url(#haloR)"/>
 <circle r="350" cy="16" fill="#000" opacity=".5"/><circle r="350" fill="url(#metal)"/><circle r="316" fill="url(#cara)" stroke="#66727a" stroke-width="4"/>
 <path id="arcoBase" fill="none" stroke="#33413f" stroke-width="26"/>
 <path id="arcoV" fill="none" stroke="#34d399" stroke-width="30" pathLength="100"/>
 <path id="arcoR" fill="none" stroke="#ff4b3e" stroke-width="30" pathLength="100"/>
 <g id="ticks" stroke="#dfe7e4" stroke-width="5" stroke-linecap="round"></g><g id="tnum" font-size="34" font-weight="700" fill="#dfe7e4" text-anchor="middle"></g>
 <g transform="translate(0 -6)"><g id="pul3"><use href="#pulmones" transform="scale(.5) translate(-300 -290)"/></g></g>
 <g id="aguja"><path d="M-17 -196L0 -292L17 -196Z" fill="#fde047" stroke="#0a1110" stroke-width="5" stroke-linejoin="round"/></g>
 <text id="lec" y="232" text-anchor="middle" font-size="96" font-weight="800" fill="#fff">0</text><text y="280" text-anchor="middle" font-size="38" font-weight="700" fill="#fff">mL</text>
</g></g></g>
 <g transform="translate(504 1190)"><g id="bx"><rect x="-300" y="-56" width="600" height="112" rx="28" fill="#0b1211" stroke="#fde047" stroke-width="5"/><text y="22" text-anchor="middle" font-size="60" font-weight="800" fill="#fde047">57 kg × 6–8 mL/kg</text></g></g>
 <g transform="translate(504 1190)"><g id="brango"><rect x="-300" y="-60" width="600" height="120" rx="30" fill="#34d399"/><text y="26" text-anchor="middle" font-size="74" font-weight="800" fill="#06251a">342 – 456 mL</text></g></g>
 <g transform="translate(250 1090)"><g id="pac3"><use href="#cabeza"/>
  <g id="feliz"><circle cx="-42" cy="30" r="13" fill="#2b1a10"/><circle cx="42" cy="30" r="13" fill="#2b1a10"/><path d="M-60 2C-50 -8 -34 -8 -26 0M26 0C34 -8 50 -8 60 2" stroke="#6b3f22" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-22 98H22" stroke="#a63f35" stroke-width="8" stroke-linecap="round"/></g>
  <g id="susto"><circle cx="-42" cy="32" r="23" fill="#fff"/><circle cx="42" cy="32" r="23" fill="#fff"/><circle cx="-42" cy="32" r="9" fill="#2b1a10"/><circle cx="42" cy="32" r="9" fill="#2b1a10"/><path d="M-64 -4L-28 -14M64 -4L28 -14" stroke="#6b3f22" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="102" rx="17" ry="21" fill="#7a2a24"/><path d="M92 -20C104 0 104 14 92 14C80 14 80 0 92 -20Z" fill="#8fe3ff"/></g></g></g>
 <g transform="translate(610 1190)"><g id="b95"><rect x="-226" y="-56" width="452" height="112" rx="28" fill="#0b1211" stroke="#ff4b3e" stroke-width="5"/><text y="21" text-anchor="middle" font-size="52" font-weight="800" fill="#ff8a80">95 kg × 8 mL/kg</text></g></g>
 <g transform="translate(504 742)"><use href="#no" id="no3"/></g>
 <text x="504" y="1298" text-anchor="middle" font-size="28" font-weight="600" fill="#cbd5d1">Apoyo educativo. No sustituye el criterio clínico.</text>
</svg></div>

<!-- ESCENA 4: la app y el cierre (24.5 - 32) -->
<div class="clip esc" id="e4" @24.5-32@ data-track-index="1">
<img class="fondo" src="assets/fondo-tela.jpg" alt="">
<svg viewBox="0 0 1080 1920"><g id="cam4">
 <g id="anillo"><!--TAPAS--></g>
 <g transform="translate(504 806)"><g id="tel"><rect x="-142" y="-256" width="284" height="540" rx="44" fill="#000" opacity=".4"/><rect x="-142" y="-272" width="284" height="544" rx="44" fill="#0b0f12" stroke="#aab4bb" stroke-width="6"/>
  <clipPath id="pant"><rect x="-128" y="-258" width="256" height="516" rx="32"/></clipPath><image href="assets/app-inicio.jpg" x="-128" y="-258" width="256" height="528" clip-path="url(#pant)" preserveAspectRatio="xMidYMin slice"/></g></g>
 <g transform="translate(504 806)"><g id="logo"><circle r="196" cy="14" fill="#000" opacity=".35"/><clipPath id="lc"><circle r="190"/></clipPath><image href="assets/logo.svg" x="-206" y="-206" width="412" height="412" clip-path="url(#lc)"/></g></g>
 <g transform="translate(374 552)"><use href="#brillo" class="bri"/></g><g transform="translate(640 600)"><use href="#brillo" class="bri"/></g><g transform="translate(652 1010)"><use href="#brillo" class="bri"/></g></g>
 <g transform="translate(504 1096)"><g id="link"><rect x="-262" y="-58" width="524" height="116" rx="40" fill="#000" opacity=".35" transform="translate(0 10)"/><rect x="-262" y="-58" width="524" height="116" rx="40" fill="#fff"/><image href="assets/logo.svg" x="-242" y="-41" width="82" height="82"/><text x="44" y="17" text-anchor="middle" font-size="50" font-weight="800" fill="#0b1211">Link en mi perfil</text></g></g>
 <g transform="translate(504 1202)"><g id="seg"><g id="seg1"><rect x="-160" y="-42" width="320" height="84" rx="28" fill="#34d399"/><text y="16" text-anchor="middle" font-size="46" font-weight="800" fill="#06251a">+ Seguir</text></g><g id="seg2"><rect x="-160" y="-42" width="320" height="84" rx="28" fill="#dfe5e9"/><text y="16" text-anchor="middle" font-size="46" font-weight="800" fill="#0b1211">Siguiendo</text></g></g></g>
 <g id="cors"><g transform="translate(330 1130)"><use href="#corazon" class="cor"/></g><g transform="translate(450 1150)"><use href="#corazon" class="cor"/></g><g transform="translate(560 1140)"><use href="#corazon" class="cor"/></g><g transform="translate(690 1130)"><use href="#corazon" class="cor"/></g><g transform="translate(610 1160)"><use href="#corazon" class="cor"/></g></g>
</svg></div>

<!--CAPS-->
<audio id="voz" src="assets/voz.mp3" data-start="0" data-duration="@FIN@" data-volume="1" data-track-index="10"></audio>
<!--SFX-->
</div>
<script>
const NS="http://www.w3.org/2000/svg",$=s=>document.querySelector(s);
const el=(p,t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;$(p).append(e)};
for(let i=0;i<37;i++){const y=516+i*20;el("#marcas","path",{d:`M156 ${y}H${156+(i%5?20:36)}`});if(i%5==0)el("#numeros","text",{x:200,y:y+11},180-i*2)}
for(let i=0;i<34;i++)el("#marcas2","path",{d:`M196 ${540+i*20}H${196+(i%5?20:40)}`});
const ang=v=>(-135+v/800*270),pt=(v,r)=>{const a=(ang(v)-90)*Math.PI/180;return[r*Math.cos(a),r*Math.sin(a)]};
const arco=(a,b,r)=>{const p=pt(a,r),q=pt(b,r);return`M${p}A${r} ${r} 0 ${ang(b)-ang(a)>180?1:0} 1 ${q}`};
$("#arcoBase").setAttribute("d",arco(0,800,296));$("#arcoV").setAttribute("d",arco(342,456,296));$("#arcoR").setAttribute("d",arco(456,760,296));
for(let v=0;v<=800;v+=50){const a=pt(v,276),b=pt(v,v%200?264:252);el("#ticks","path",{d:`M${a}L${b}`});if(v%200==0){const p=pt(v,222);el("#tnum","text",{x:p[0],y:p[1]+12},v)}}

const tl=gsap.timeline({paused:true});
const C={transformOrigin:"50% 50%"};
const pop=(s,t,o={})=>tl.fromTo(s,{...C,scale:o.de||1.7,opacity:0},{scale:1,opacity:1,duration:o.d||.38,ease:"power3.out",stagger:o.st||0},t);
const sale=(s,t,o={})=>tl.to(s,{opacity:0,scale:.7,duration:.2,ease:"power2.in",...o},t);
const cam=(s,p)=>{gsap.set(s,{svgOrigin:"504 800"});tl.set(s,{scale:p[0][1],y:p[0][2]||0},p[0][0]);p.slice(1).forEach(([t,z,y,d])=>tl.to(s,{scale:z,y:y||0,duration:d||.7,ease:"power3.inOut"},t))};

// escena 1
cam("#cam1",[[0,1.32,60],[.05,1.08,40,.7],[1.95,1,0,.6],[4.6,1.02,0,.6]]);
gsap.set("#pul1",{...C});
const resp=(s,t,n,a,d)=>{for(let i=0;i<n;i++)tl.to(s,{...C,scaleX:1+a,scaleY:1+a*.8,duration:d*.45,ease:"sine.inOut"},t+i*d).to(s,{scaleX:1,scaleY:1,duration:d*.5,ease:"sine.inOut"},t+i*d+d*.45)};
gsap.set("#resp1",C);resp("#resp1",.1,5,.055,1.35);
tl.fromTo("#aire",{opacity:0,y:-26},{opacity:1,y:0,duration:.3,ease:"power3.out"},1.12).to("#aire",{opacity:0,duration:.2},2.05);
tl.to("#pul1",{scale:.68,y:-78,duration:.5,ease:"power3.inOut"},2.05);
tl.fromTo("#bascula",{y:1200,rotation:8,...C},{y:0,rotation:0,duration:.6,ease:"power4.out"},2.1);
tl.fromTo("#no1",{...C,scale:2.6,opacity:0},{scale:1,opacity:1,duration:.22,ease:"power3.in"},2.84);
tl.to("#cam1",{x:9,duration:.04,yoyo:true,repeat:5,ease:"none"},3.06);
tl.to(["#bascula","#no1"],{y:1000,duration:.45,ease:"power3.in"},3.5);
tl.to("#pul1",{scale:.92,y:30,duration:.55,ease:"power3.inOut"},3.62);
tl.fromTo(".pesa",{x:1000,rotation:300,...C},{x:0,rotation:0,duration:.45,ease:"power2.out",stagger:.15},4.5);
tl.to("#pul1",{y:38,duration:.07,yoyo:true,repeat:1},4.92).to("#pul1",{y:38,duration:.07,yoyo:true,repeat:1},5.22);
tl.to(".pesa",{x:900,rotation:220,duration:.5,ease:"power3.in",stagger:.05},5.5);
tl.set("#cintaG",{opacity:0},0).set("#cintaG",{opacity:1},5.75);
tl.fromTo("#cintaR",{attr:{y:1240,height:0}},{attr:{y:500,height:740},duration:.95,ease:"power2.inOut"},5.78);
tl.to("#pul1",{scale:1.0,scaleY:1.2,x:66,y:52,duration:.95,ease:"power2.inOut"},5.78);
// escena 2
gsap.set("#cam2",{svgOrigin:"466 640"});
tl.fromTo("#cam2",{scale:2.5,y:190,x:38},{scale:2.3,y:190,x:38,duration:.6,ease:"power2.out",immediateRender:false},7.12).to("#cam2",{scale:1,y:0,x:0,duration:.75,ease:"power3.inOut"},7.68);
tl.fromTo("#ojosA",{scaleY:1,...C},{scaleY:.1,duration:.07,yoyo:true,repeat:1},8.9);
tl.fromTo("#reglaR",{attr:{y:1210,height:0}},{attr:{y:520,height:690},duration:.95,ease:"power2.inOut"},8.2);
pop("#b165",9.12);
tl.to("#cam2",{y:-40,scale:1.06,duration:.6,ease:"power3.inOut"},10.1);
pop("#b57",10.6,{de:.6});tl.fromTo("#n57",{opacity:0,...C,scale:1.8},{opacity:1,scale:1,duration:.3,ease:"power3.out"},11.32);
// escena 3
cam("#cam3",[[12.72,1.45],[12.74,1,0,.8],[22.75,1.06,0,.5]]);
gsap.set("#arcoV",{strokeDasharray:"100 200"});gsap.set("#arcoR",{strokeDasharray:"100 200"});
tl.set("#arcoV",{strokeDashoffset:100,opacity:0},0).set("#arcoR",{strokeDashoffset:100,opacity:0},0).set(["#haloR1","#susto"],{opacity:0},0);
const V={v:0},A=$("#aguja"),LE=$("#lec"),PU=$("#pul3");
const pinta=()=>{A.setAttribute("transform",`rotate(${ang(V.v)})`);LE.textContent=Math.round(V.v);const k=.74+V.v/800*.62;PU.setAttribute("transform",`scale(${k})`)};
const vol=(v,t,d,e)=>tl.to(V,{v,duration:d,ease:e||"power3.out",onUpdate:pinta},t);
pinta();
pop("#bx",13.65);
vol(342,15.72,.5);tl.set("#arcoV",{opacity:1},16.9).to("#arcoV",{strokeDashoffset:0,duration:.85,ease:"power2.inOut"},16.95);vol(456,16.95,.85,"power2.inOut");
sale("#bx",17.35);pop("#brango",17.62);
tl.fromTo("#haloV1",{opacity:.35},{opacity:.9,duration:.4},17.6);
tl.to("#lec",{fill:"#34d399",duration:.2},17.65);
sale("#brango",20.05);
tl.fromTo("#pac3",{x:-420,y:120},{x:0,y:0,duration:.55,ease:"power4.out"},20.1);
pop("#b95",20.55);
vol(480,22.2,.5,"sine.inOut");
tl.set("#arcoR",{opacity:1},22.75).to("#arcoR",{strokeDashoffset:0,duration:.55,ease:"power3.in"},22.75);vol(760,22.75,.55,"power3.in");
tl.to("#haloV1",{opacity:0,duration:.3},22.9).to("#haloR1",{opacity:1,duration:.35},22.95).to("#lec",{fill:"#ff6a5e",duration:.2},23.1);
tl.set("#feliz",{opacity:0},23.2).set("#susto",{opacity:1},23.2);
tl.to("#medidor",{x:8,duration:.045,yoyo:true,repeat:19,ease:"none"},23.28);
tl.to("#pac3",{y:-26,duration:.12,yoyo:true,repeat:1,ease:"power2.out"},23.2);
tl.fromTo("#no3",{...C,scale:2.6,opacity:0},{scale:1.05,opacity:1,duration:.22,ease:"power3.in"},23.66);
// escena 4
cam("#cam4",[[24.5,1.7],[24.52,1,0,1.2]]);
tl.fromTo("#logo",{scale:1,...C},{scale:1,duration:.01},24.5).to("#logo",{scale:.3,opacity:0,duration:.35,ease:"power3.in"},26.4);
tl.fromTo(".tapa",{scale:0,...C},{scale:1,duration:.4,ease:"back.out(1.5)",stagger:.045},25.5);
gsap.set("#anillo",{svgOrigin:"504 806"});tl.fromTo("#anillo",{rotation:-24},{rotation:40,duration:7.5,ease:"none"},24.5);
gsap.set(".gira",{svgOrigin:"0 0"});tl.fromTo(".gira",{rotation:24},{rotation:-40,duration:7.5,ease:"none"},24.5);
tl.fromTo("#tel",{scale:1.8,opacity:0,rotation:-9,...C},{scale:1,opacity:1,rotation:-3,duration:.5,ease:"power3.out"},26.62);
tl.fromTo(".bri",{scale:0,rotation:-40,...C},{scale:1,rotation:0,duration:.25,ease:"power2.out",stagger:.12},26.95).to(".bri",{scale:0,duration:.25,stagger:.12},27.3);
tl.fromTo("#link",{y:70,opacity:0,scale:.9,...C},{y:0,opacity:1,scale:1,duration:.4,ease:"power3.out"},28.28);
tl.fromTo("#seg",{y:60,opacity:0,...C},{y:0,opacity:1,duration:.35,ease:"power3.out"},29.56);
tl.to("#seg",{scale:.9,duration:.08,yoyo:true,repeat:1},30.38).set("#seg1",{opacity:0},30.46).set("#seg2",{opacity:0},0).set("#seg2",{opacity:1},30.46);
gsap.utils.toArray(".cor").forEach((c,i)=>{const t=30.5+i*.13;tl.fromTo(c,{opacity:0,scale:.3,y:0,...C},{opacity:1,scale:1+.25*(i%3),y:-90,duration:.35,ease:"power2.out"},t).to(c,{y:-330,x:(i%2?26:-26),opacity:0,duration:1,ease:"power1.in"},t+.35)});
tl.set({}, {}, 32);
// el tiempo de los dibujos sigue el ritmo de la voz
const dib=tl,MAPA=/*MAPA*/;{
const tl=gsap.timeline({paused:true});
for(let i=1;i<MAPA.length;i++)tl.fromTo(dib,{time:MAPA[i-1][0]},{time:MAPA[i][0],duration:MAPA[i][1]-MAPA[i-1][1],ease:"none",immediateRender:i==1},MAPA[i-1][1]);
// subtitulos: palabra activa en negrita, las ya dichas en gris
for(const [id,t,n,k] of /*PALABRAS*/){
 if(t>0)tl.fromTo(`#${id} b`,{opacity:0,filter:"blur(9px)"},{opacity:1,filter:"blur(0px)",duration:.13,ease:"power2.out"},t-.03);
 if(k)tl.fromTo(`#${id} u`,{opacity:0,scale:1.25},{opacity:1,scale:1,duration:.2,ease:"power3.out"},t+.05);
 else if(n)tl.to(`#${id} b`,{opacity:0,duration:.1},n-.03).to(`#${id} i`,{opacity:.62,duration:.1},n-.03);
}
window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;}
</script>
</body>
</html>
