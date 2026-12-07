/* INJ Pass Pro — iOS 7–10 style UI preview (original artwork). No dependencies, no build step. */
(function(){
'use strict';
const W=320,H=480;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get:k=>{try{return localStorage.getItem('injpass.'+k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('injpass.'+k,v)}catch(e){}}};

const INJ={ state:{theme:store.get('theme')||'dark',scale:store.get('scale')||'fit',activated:store.get('activated')==='1'}, BOOT_MS:4200, timers:[], bootStartedAt:0, homeShownAt:0 };
window.INJ=INJ;
const screen=$('#screen');
const layers={boot:$('#boot'),setup:$('#setup'),home:$('#home'),app:$('#app')};
INJ.later=(fn,ms)=>{const t=setTimeout(fn,ms);INJ.timers.push(t);return t};
INJ.clearTimers=()=>{INJ.timers.forEach(clearTimeout);INJ.timers=[];if(INJ.raf)cancelAnimationFrame(INJ.raf)};

/* ================= icons (original SVG art) ================= */
function squircle(n=5,N=72,r=30,c=30){let d='';for(let i=0;i<N;i++){const t=2*Math.PI*i/N,co=Math.cos(t),si=Math.sin(t);const x=c+r*Math.sign(co)*Math.abs(co)**(2/n),y=c+r*Math.sign(si)*Math.abs(si)**(2/n);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return d+'Z'}
const SQ=squircle();
const G={ /* glyphs drawn on a 60×60 canvas, white */
 assets:'<rect x="12" y="20" width="36" height="25" rx="5.5"/><path d="M16 20 38 13.5a2.5 2.5 0 0 1 3.2 2.4V20"/><circle cx="39" cy="32.5" r="3" fill="#fff" stroke="none"/>',
 send:'<path d="M19 41 41 19"/><path d="M25 19h16v16"/>',
 receive:'<path d="M41 19 19 41"/><path d="M19 25v16h16"/>',
 history:'<circle cx="30" cy="30" r="16"/><path d="M30 21v10l7 4.5"/>',
 swap:'<path d="M15 24h28"/><path d="M37 17l7 7-7 7"/><path d="M45 38H17"/><path d="M23 31l-7 7 7 7"/>',
 stake:'<path d="M30 14 46 22.5 30 31 14 22.5z"/><path d="M14 30l16 8.5L46 30"/><path d="M14 37.5l16 8.5 16-8.5"/>',
 nft:'<path d="M21 15h18l9 11-18 20L12 26z"/><path d="M12 26h36"/><path d="M24 15l6 11 6-11M30 26v20"/>',
 contacts:'<circle cx="30" cy="23" r="8"/><path d="M14.5 46c.8-9 7-13.5 15.5-13.5S44.7 37 45.5 46"/>',
 pair:'<rect x="19" y="13" width="22" height="34" rx="4.5"/><path d="M27 41h6"/><path d="M46 24a9 9 0 0 1 0 12M51 20a15 15 0 0 1 0 20" stroke-width="2.6"/>',
 security:'<rect x="16" y="27" width="28" height="20" rx="5" fill="#fff" stroke="none"/><path d="M22 27v-5a8 8 0 0 1 16 0v5"/><circle cx="30" cy="35.5" r="2.6" fill="var(--hole,#2a2f40)" stroke="none"/><path d="M30 37v5" stroke="var(--hole,#2a2f40)" stroke-width="2.6"/>',
 network:'<circle cx="30" cy="30" r="16"/><ellipse cx="30" cy="30" rx="7" ry="16"/><path d="M14 30h32M17 21h26M17 39h26"/>',
 about:'<circle cx="30" cy="30" r="16"/><circle cx="30" cy="22" r="2.1" fill="#fff" stroke="none"/><path d="M30 28.5V40"/>',
 pay:'<circle cx="19" cy="30" r="3" fill="#fff" stroke="none"/><path d="M27 22.5a10 10 0 0 1 0 15M34 17a18 18 0 0 1 0 26M41 11.5a26 26 0 0 1 0 37"/>',
 scan:'<path d="M14 23v-6a3 3 0 0 1 3-3h6M37 14h6a3 3 0 0 1 3 3v6M46 37v6a3 3 0 0 1-3 3h-6M23 46h-6a3 3 0 0 1-3-3v-6"/><path d="M19 30h22"/>',
 nfc:'<rect x="14" y="14" width="32" height="32" rx="8"/><circle cx="26" cy="34" r="2.6" fill="#fff" stroke="none"/><path d="M31 28a8 8 0 0 1 0 12M36 23.5a14 14 0 0 1 0 21" stroke-width="2.6"/>',
 settings:'<g fill="#fff" stroke="none"><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(0 30 30)"/><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(45 30 30)"/><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(90 30 30)"/><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(135 30 30)"/><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(180 30 30)"/><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(225 30 30)"/><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(270 30 30)"/><rect x="27.8" y="11.5" width="4.4" height="8" rx="1.6" transform="rotate(315 30 30)"/><path fill-rule="evenodd" d="M30 16.5a13.5 13.5 0 1 0 .01 0zM30 24.2a5.8 5.8 0 1 1-.01 0z"/></g>',
 snow:'<g stroke-width="2.3"><g transform="rotate(0 30 30)"><path d="M30 30V9.5"/><path d="M30 21.5l-6-5.2M30 21.5l6-5.2"/><path d="M30 15.2l-3.6-3.2M30 15.2l3.6-3.2"/></g><g transform="rotate(60 30 30)"><path d="M30 30V9.5"/><path d="M30 21.5l-6-5.2M30 21.5l6-5.2"/><path d="M30 15.2l-3.6-3.2M30 15.2l3.6-3.2"/></g><g transform="rotate(120 30 30)"><path d="M30 30V9.5"/><path d="M30 21.5l-6-5.2M30 21.5l6-5.2"/><path d="M30 15.2l-3.6-3.2M30 15.2l3.6-3.2"/></g><g transform="rotate(180 30 30)"><path d="M30 30V9.5"/><path d="M30 21.5l-6-5.2M30 21.5l6-5.2"/><path d="M30 15.2l-3.6-3.2M30 15.2l3.6-3.2"/></g><g transform="rotate(240 30 30)"><path d="M30 30V9.5"/><path d="M30 21.5l-6-5.2M30 21.5l6-5.2"/><path d="M30 15.2l-3.6-3.2M30 15.2l3.6-3.2"/></g><g transform="rotate(300 30 30)"><path d="M30 30V9.5"/><path d="M30 21.5l-6-5.2M30 21.5l6-5.2"/><path d="M30 15.2l-3.6-3.2M30 15.2l3.6-3.2"/></g><circle cx="30" cy="30" r="2.4" fill="#fff" stroke="none"/></g>',
 bt:'<path d="M21 22l18 16-9 8V14l9 8-18 16"/>',
 plus:'<path d="M30 17v26M17 30h26"/>', wallet:'', copy:'<rect x="21" y="21" width="22" height="22" rx="4"/><path d="M39 17H19a2 2 0 0 0-2 2v20"/>',
 wifi:'<path d="M14 26a22 22 0 0 1 32 0M20 33a13 13 0 0 1 20 0"/><circle cx="30" cy="41" r="2.5" fill="#fff" stroke="none"/>',
 sun:'<circle cx="30" cy="30" r="8"/><path d="M30 13v5M30 42v5M13 30h5M42 30h5M18 18l3.5 3.5M38.5 38.5 42 42M42 18l-3.5 3.5M21.5 38.5 18 42"/>',
 bell:'<path d="M20 38V28a10 10 0 0 1 20 0v10l3 4H17z"/><path d="M27 46h6"/>',
 globe:'<circle cx="30" cy="30" r="16"/><ellipse cx="30" cy="30" rx="7" ry="16"/><path d="M14 30h32"/>',
 refresh:'<path d="M43 24a14 14 0 1 0 1.5 11"/><path d="M44 14v10H34"/>',
 phone:'<rect x="19" y="13" width="22" height="34" rx="4.5"/><path d="M27 41h6"/>',
 voice:''
};
const COL={ /* [top, bottom] iOS7-style vertical gradients */
 assets:['#58c4ff','#0a62ff'], send:['#ffbe55','#ff7a00'], receive:['#74e68f','#17b25a'], history:['#ffdd57','#f5a000'],
 swap:['#ff86a6','#ee2f67'], stake:['#cbe857','#52b43c'], nft:['#dc96ff','#9238e2'], contacts:['#a7b0c2','#626b80'],
 pair:['#62e5d6','#0fa7b4'], security:['#555c72','#1c2030'], network:['#93a4ff','#4a5de0'], about:['#d3d5dc','#8f93a0'],
 pay:['#4f5563','#12141a'], snow:['#26282f','#000'], scan:['#ff7a6e','#d62f2f'], nfc:['#bd86ff','#6a34da'], settings:['#d0d3da','#8a8e9b'], voice:['#ff3a45','#9b0b18'], multisig:['#d46a86','#6a1438']
};
const NAMES={assets:'Assets',snow:'Snowflake',send:'Send',receive:'Receive',history:'History',swap:'Swap',stake:'Stake',nft:'Collectibles',contacts:'Address Book',pair:'Pairing',security:'Security',network:'Network',about:'About',pay:'Pay',scan:'Scan',nfc:'NFC',settings:'Settings',voice:'Voice',multisig:'Multisig'};
const GRID=['send','receive','history','swap','contacts','snow','assets','stake','multisig','security','network','pair','pay','scan','nfc','settings'];
function injectDefs(){
  let s='<svg class="svg-defs" aria-hidden="true"><defs>';
  for(const k in COL)s+=`<linearGradient id="g-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COL[k][0]}"/><stop offset="1" stop-color="${COL[k][1]}"/></linearGradient>`;
  s+=`<linearGradient id="g-hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  s+=`<linearGradient id="g-gold" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#fff8dc"/><stop offset="0.16" stop-color="#ffe9a0"/><stop offset="0.38" stop-color="#e0b84a"/><stop offset="0.58" stop-color="#8a6410"/><stop offset="0.78" stop-color="#d4a017"/><stop offset="1" stop-color="#fff1b8"/></linearGradient>`;

  s+=(window.INJ_ICON_DEFS||'');
  s+=`<clipPath id="clip-sq"><path d="${SQ}"/></clipPath>`;
  s+=`<filter id="f-kraft" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="4" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.52  0 0 0 0 0.38  0 0 0 0 0.18  0 0 0 0.55 0" result="d"/><feBlend in="SourceGraphic" in2="d" mode="multiply"/></filter>`;
  s+=`<filter id="f-kraft-fine" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="3" seed="11" result="n"/><feColorMatrix in="n" values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.12  0 0 0 0.22 0"/><feBlend in="SourceGraphic" mode="overlay"/></filter>`;
  s+=`<filter id="f-brushed" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0.09 0" result="g"/><feBlend in="SourceGraphic" in2="g" mode="overlay"/></filter>`;
  s+=`<filter id="f-book-sh" x="-25%" y="-25%" width="160%" height="160%"><feDropShadow dx="0.4" dy="1" stdDeviation="0.7" flood-color="#4a3010" flood-opacity=".45"/></filter>`;
  s+=`<filter id="f-gear-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0.3" dy="0.8" stdDeviation="0.7" flood-color="#000" flood-opacity=".55"/></filter>`;
  s+=`<linearGradient id="g-kraft" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#f7e6c0"/><stop offset=".45" stop-color="#e8cd96"/><stop offset="1" stop-color="#c9a66a"/></linearGradient>`;
  s+=`<linearGradient id="g-spine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3a1c"/><stop offset=".2" stop-color="#a06a38"/><stop offset=".48" stop-color="#4e3218"/><stop offset=".72" stop-color="#b07944"/><stop offset="1" stop-color="#3d2710"/></linearGradient>`;
  s+=`<linearGradient id="g-tab1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8b478"/><stop offset="1" stop-color="#f0dcad"/></linearGradient>`;
  s+=`<linearGradient id="g-alum" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#8a8e96"/><stop offset=".4" stop-color="#4a4e56"/><stop offset=".7" stop-color="#2a2d33"/><stop offset="1" stop-color="#1a1c20"/></linearGradient>`;
  s+=`<linearGradient id="g-steel" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".18" stop-color="#c9ced6"/><stop offset=".42" stop-color="#8b919c"/><stop offset=".62" stop-color="#4e545e"/><stop offset=".82" stop-color="#b8bec6"/><stop offset="1" stop-color="#e8eaee"/></linearGradient>`;
  s+=`<linearGradient id="g-steel-hi" x1="0.15" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>`;
  s+=`<radialGradient id="g-well" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#3a3d44"/><stop offset="1" stop-color="#0c0d10"/></radialGradient>`;
  s+=`<radialGradient id="g-hole" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#2a2c30"/><stop offset="1" stop-color="#050506"/></radialGradient>`;
  s+=`<linearGradient id="g-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e8ec"/><stop offset=".4" stop-color="#8a8f98"/><stop offset="1" stop-color="#3a3e46"/></linearGradient>`;
  s+='</defs></svg>';screen.insertAdjacentHTML('afterbegin',s);
}
const MIC_GOLD=`<rect x="22.5" y="10.5" width="15" height="24" rx="7.5" fill="url(#g-gold)" stroke="none"/>
    <rect x="25.2" y="13" width="3.6" height="13" rx="1.8" fill="#fff8dc" opacity=".4"/>
    <path d="M17.5 30.5a12.5 12.5 0 0 0 25 0" fill="none" stroke="url(#g-gold)" stroke-width="3.2"/>
    <path d="M30 43v5.5" fill="none" stroke="url(#g-gold)" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M21 48.5h18" fill="none" stroke="url(#g-gold)" stroke-width="3.2" stroke-linecap="round"/>`;

const ICON_BOOK=`<g clip-path="url(#clip-sq)">
  <rect width="60" height="60" fill="#c9a056"/>
  <rect width="60" height="60" fill="url(#g-kraft)" filter="url(#f-kraft)"/>
  <!-- stacked page edges -->
  <path d="M49 8.5h3.2a1 1 0 0 1 1 1v41a1 1 0 0 1-1 1H49z" fill="#d7b378"/>
  <path d="M51.4 10h2.2a.8.8 0 0 1 .8.8v38.4a.8.8 0 0 1-.8.8h-2.2z" fill="#c4a066"/>
  <path d="M53.2 11.2h1.4v37.6h-1.4z" fill="#b89355" opacity=".9"/>
  <!-- cover -->
  <rect x="11.5" y="7.2" width="38.2" height="45.6" rx="1.3" fill="url(#g-kraft)" filter="url(#f-kraft)" stroke="#8a6230" stroke-width=".4"/>
  <rect x="11.5" y="7.2" width="38.2" height="20" rx="1.3" fill="#fff8e8" opacity=".1"/>
  <!-- faint ruled lines -->
  <g stroke="#8a6230" stroke-opacity=".18" stroke-width=".4">
    <path d="M22 20h23M22 24.2h23M22 28.4h23M22 32.6h23M22 36.8h23M22 41h18"/>
  </g>
  <!-- embossed plate -->
  <rect x="23" y="21.5" width="21" height="17" rx="1.2" fill="none" stroke="#6b4a24" stroke-opacity=".35" stroke-width=".7"/>
  <rect x="23.7" y="22.2" width="19.6" height="15.6" rx=".9" fill="none" stroke="#fff6d8" stroke-opacity=".35" stroke-width=".5"/>
  <path d="M27.2 27.2h12.6M27.2 31.4h12.6M30 35.2h7" fill="none" stroke="#6b4a24" stroke-opacity=".4" stroke-width=".8" stroke-linecap="round"/>
  <!-- spine -->
  <rect x="8.2" y="7.2" width="8.4" height="45.6" fill="url(#g-spine)"/>
  <rect x="8.4" y="7.2" width="1.3" height="45.6" fill="#fff" opacity=".16"/>
  <rect x="15.4" y="7.2" width="1.2" height="45.6" fill="#000" opacity=".28"/>
  <rect x="14.6" y="7.2" width=".6" height="45.6" fill="#fff" opacity=".12"/>
  <!-- saddle stitches -->
  <g stroke="#e8c98a" stroke-width=".75" stroke-linecap="round" opacity=".9">
    <path d="M10.6 12.5v2.2M13.8 12.5v2.2"/>
    <path d="M10.6 19.5v2.2M13.8 19.5v2.2"/>
    <path d="M10.6 26.5v2.2M13.8 26.5v2.2"/>
    <path d="M10.6 33.5v2.2M13.8 33.5v2.2"/>
    <path d="M10.6 40.5v2.2M13.8 40.5v2.2"/>
    <path d="M10.6 47.5v2.2M13.8 47.5v2.2"/>
  </g>
  <!-- thread holes -->
  <g fill="#2a1808" opacity=".45">
    <circle cx="10.6" cy="12.5" r=".45"/><circle cx="13.8" cy="12.5" r=".45"/>
    <circle cx="10.6" cy="21.7" r=".45"/><circle cx="13.8" cy="21.7" r=".45"/>
    <circle cx="10.6" cy="28.7" r=".45"/><circle cx="13.8" cy="28.7" r=".45"/>
    <circle cx="10.6" cy="35.7" r=".45"/><circle cx="13.8" cy="35.7" r=".45"/>
    <circle cx="10.6" cy="42.7" r=".45"/><circle cx="13.8" cy="42.7" r=".45"/>
    <circle cx="10.6" cy="49.7" r=".45"/><circle cx="13.8" cy="49.7" r=".45"/>
  </g>
  <!-- index tabs -->
  <g>
    <path d="M49.5 13h5.4a1.2 1.2 0 0 1 1.2 1.2v4.2a1.2 1.2 0 0 1-1.2 1.2H49.5z" fill="#f0dcad" stroke="#a07840" stroke-width=".3"/>
    <path d="M49.5 20.4h6.2a1.2 1.2 0 0 1 1.2 1.2v4.2a1.2 1.2 0 0 1-1.2 1.2H49.5z" fill="#e4c48a" stroke="#a07840" stroke-width=".3"/>
    <path d="M49.5 27.8h5.6a1.2 1.2 0 0 1 1.2 1.2v4.2a1.2 1.2 0 0 1-1.2 1.2H49.5z" fill="#d4b06e" stroke="#8a6230" stroke-width=".3"/>
    <path d="M49.5 35.2h6.4a1.2 1.2 0 0 1 1.2 1.2v4.2a1.2 1.2 0 0 1-1.2 1.2H49.5z" fill="#c9a056" stroke="#8a6230" stroke-width=".3"/>
    <path d="M49.5 42.6h5.3a1.2 1.2 0 0 1 1.2 1.2v4.2a1.2 1.2 0 0 1-1.2 1.2H49.5z" fill="#b8904a" stroke="#7a5228" stroke-width=".3"/>
    <text x="53.4" y="18.2" text-anchor="middle" font-size="4.1" font-family="Georgia,serif" fill="#6b4a24">A</text>
    <text x="53.8" y="25.6" text-anchor="middle" font-size="4.1" font-family="Georgia,serif" fill="#6b4a24">D</text>
    <text x="53.5" y="33" text-anchor="middle" font-size="4.1" font-family="Georgia,serif" fill="#5a3a18">M</text>
    <text x="53.9" y="40.4" text-anchor="middle" font-size="4.1" font-family="Georgia,serif" fill="#5a3a18">S</text>
    <text x="53.3" y="47.8" text-anchor="middle" font-size="4.1" font-family="Georgia,serif" fill="#4a3010">Z</text>
  </g>
</g>
<path d="${SQ}" fill="none" stroke="rgba(80,48,16,.32)" stroke-width=".85"/>`;

const ICON_GEAR=`<g clip-path="url(#clip-sq)">
  <path d="${SQ}" fill="url(#g-alum)"/>
  <path d="${SQ}" fill="url(#g-alum)" filter="url(#f-brushed)"/>
  <circle cx="30" cy="30" r="27.4" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".5"/><circle cx="30" cy="30" r="26" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".5"/><circle cx="30" cy="30" r="24.6" fill="none" stroke="#000" stroke-opacity=".14" stroke-width=".5"/>
  <!-- recessed well -->
  <circle cx="30" cy="30" r="22.6" fill="url(#g-well)"/>
  <circle cx="30" cy="30.4" r="22.6" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="1.2"/>
  <circle cx="30" cy="29.4" r="22.2" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width=".8"/>
  <!-- gear body -->
  <path d="M27.05 16.11L26.18 9.96L33.82 9.96L32.95 16.11L34.39 16.49L36.71 10.73L43.33 14.56L39.50 19.45L40.55 20.50L45.44 16.67L49.27 23.29L43.51 25.61L43.89 27.05L50.04 26.18L50.04 33.82L43.89 32.95L43.51 34.39L49.27 36.71L45.44 43.33L40.55 39.50L39.50 40.55L43.33 45.44L36.71 49.27L34.39 43.51L32.95 43.89L33.82 50.04L26.18 50.04L27.05 43.89L25.61 43.51L23.29 49.27L16.67 45.44L20.50 40.55L19.45 39.50L14.56 43.33L10.73 36.71L16.49 34.39L16.11 32.95L9.96 33.82L9.96 26.18L16.11 27.05L16.49 25.61L10.73 23.29L14.56 16.67L19.45 20.50L20.50 19.45L16.67 14.56L23.29 10.73L25.61 16.49Z" fill="url(#g-steel)" filter="url(#f-gear-sh)"/>
  <path d="M27.05 16.11L26.18 9.96L33.82 9.96L32.95 16.11L34.39 16.49L36.71 10.73L43.33 14.56L39.50 19.45L40.55 20.50L45.44 16.67L49.27 23.29L43.51 25.61L43.89 27.05L50.04 26.18L50.04 33.82L43.89 32.95L43.51 34.39L49.27 36.71L45.44 43.33L40.55 39.50L39.50 40.55L43.33 45.44L36.71 49.27L34.39 43.51L32.95 43.89L33.82 50.04L26.18 50.04L27.05 43.89L25.61 43.51L23.29 49.27L16.67 45.44L20.50 40.55L19.45 39.50L14.56 43.33L10.73 36.71L16.49 34.39L16.11 32.95L9.96 33.82L9.96 26.18L16.11 27.05L16.49 25.61L10.73 23.29L14.56 16.67L19.45 20.50L20.50 19.45L16.67 14.56L23.29 10.73L25.61 16.49Z" fill="url(#g-steel-hi)"/>
  <path d="M26.88 15.33L26.40 11.14L33.60 11.14L33.12 15.33L34.64 15.73L36.31 11.87L42.55 15.47L40.04 18.85L41.15 19.96L44.53 17.45L48.13 23.69L44.27 25.36L44.67 26.88L48.86 26.40L48.86 33.60L44.67 33.12L44.27 34.64L48.13 36.31L44.53 42.55L41.15 40.04L40.04 41.15L42.55 44.53L36.31 48.13L34.64 44.27L33.12 44.67L33.60 48.86L26.40 48.86L26.88 44.67L25.36 44.27L23.69 48.13L17.45 44.53L19.96 41.15L18.85 40.04L15.47 42.55L11.87 36.31L15.73 34.64L15.33 33.12L11.14 33.60L11.14 26.40L15.33 26.88L15.73 25.36L11.87 23.69L15.47 17.45L18.85 19.96L19.96 18.85L17.45 15.47L23.69 11.87L25.36 15.73Z" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".6"/>
  <path d="M27.05 16.11L26.18 9.96L33.82 9.96L32.95 16.11L34.39 16.49L36.71 10.73L43.33 14.56L39.50 19.45L40.55 20.50L45.44 16.67L49.27 23.29L43.51 25.61L43.89 27.05L50.04 26.18L50.04 33.82L43.89 32.95L43.51 34.39L49.27 36.71L45.44 43.33L40.55 39.50L39.50 40.55L43.33 45.44L36.71 49.27L34.39 43.51L32.95 43.89L33.82 50.04L26.18 50.04L27.05 43.89L25.61 43.51L23.29 49.27L16.67 45.44L20.50 40.55L19.45 39.50L14.56 43.33L10.73 36.71L16.49 34.39L16.11 32.95L9.96 33.82L9.96 26.18L16.11 27.05L16.49 25.61L10.73 23.29L14.56 16.67L19.45 20.50L20.50 19.45L16.67 14.56L23.29 10.73L25.61 16.49Z" fill="none" stroke="#1a1c20" stroke-opacity=".55" stroke-width=".55"/>
  <!-- hub ring -->
  <circle cx="30" cy="30" r="8.4" fill="url(#g-rim)"/>
  <circle cx="30" cy="30" r="8.4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".5"/>
  <circle cx="30" cy="30" r="6.1" fill="url(#g-hole)"/>
  <circle cx="30" cy="30" r="6.1" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".6"/>
  <circle cx="30" cy="29.2" r="5.3" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".5"/>
  <!-- specular glint -->
  <path d="M18 16.5a16 16 0 0 1 16-3.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>
</g>
<path d="${SQ}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".85"/>`;

const iconSVG=(id,hole)=>{
  const S=b=>`<svg viewBox="0 0 60 60" aria-hidden="true">${b}</svg>`;
  if(INJ_ICONS[id])return S(INJ_TILE(INJ_ICONS[id]));
  if(id==='contacts')return S(ICON_BOOK+INJ_OVERLAY());
  if(id==='settings')return S(ICON_GEAR+INJ_OVERLAY());
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="${SQ}" fill="url(#g-${id})"/><path d="${SQ}" fill="url(#g-hi)"/><path d="${SQ}" fill="none" stroke="${id==='snow'?'rgba(255,255,255,.28)':'rgba(0,0,0,.10)'}" stroke-width=".8"/><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="--hole:${COL[id][1]}">${G[id]}</g></svg>`;
};
const mini=(g,c1,c2,k)=>`<span class="ico" style="background:${c2}"><svg viewBox="10 10 40 40" style="width:19px;height:19px;stroke:#fff;fill:none;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;--hole:${c2}">${G[g]}</svg></span>`;
const chev='<svg viewBox="0 0 12 20"><path d="M10 2 2 10l8 8"/></svg>';

/* ================= helpers ================= */
const scaleNow=()=>{const r=screen.getBoundingClientRect();return r.width/W||1};
function qrSVG(seed,px=140,n=25){
  let s=seed>>>0;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
  const m=[...Array(n)].map(()=>Array(n).fill(0));
  const finder=(x,y)=>{for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const a=x+i,b=y+j;if(a<0||b<0||a>=n||b>=n)continue;const ring=Math.max(Math.abs(i-3),Math.abs(j-3));m[b][a]=(i<0||j<0||i>6||j>6)?-1:(ring===3||ring<=1)?1:0}};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)m[j][i]=rnd()>.52?1:0;
  finder(0,0);finder(n-7,0);finder(0,n-7);
  for(let i=8;i<n-8;i++){m[6][i]=i%2?0:1;m[i][6]=i%2?0:1}
  let d='';const c=px/n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x]===1)d+=`M${(x*c).toFixed(2)} ${(y*c).toFixed(2)}h${c.toFixed(2)}v${c.toFixed(2)}h-${c.toFixed(2)}z`;
  const lg=px*.2;
  return `<svg width="${px}" height="${px}" viewBox="0 0 ${px} ${px}"><path d="${d}" fill="#111"/><rect x="${(px-lg)/2-3}" y="${(px-lg)/2-3}" width="${lg+6}" height="${lg+6}" rx="${lg*.28}" fill="#fff"/><image href="assets/logo.svg" x="${(px-lg)/2}" y="${(px-lg)/2}" width="${lg}" height="${lg}"/></svg>`;
}
function spark(data,w=288,h=46,fill=true){
  const mx=Math.max(...data),mn=Math.min(...data),dx=w/(data.length-1);
  const pts=data.map((v,i)=>[i*dx,h-6-(v-mn)/(mx-mn||1)*(h-14)]);
  let d=`M${pts[0][0]} ${pts[0][1]}`;
  for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],cx=(p[0]+q[0])/2;d+=` C${cx} ${p[1]} ${cx} ${q[1]} ${q[0]} ${q[1]}`}
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${fill?`<path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#sf)"/>`:''}<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
}
const SPARK=[22,24,23,27,26,30,29,33,31,30,35,38,36,41,40,44,43,47];
const cell=(o)=>`<div class="cell ${o.tap?'tap':''} ${o.chev?'chev':''}" ${o.id?`data-id="${o.id}"`:''}>${o.left||''}<div class="in"><div class="main"><div class="t" ${o.tc?`style="color:${o.tc}"`:''}>${o.t}</div>${o.s?`<div class="s">${o.s}</div>`:''}</div>${o.v!=null?`<div class="v">${o.v}</div>`:''}${o.right||''}</div></div>`;
const group=(rows,h,f)=>`${h?`<div class="group-h">${h}</div>`:'<div style="height:18px"></div>'}<div class="group">${rows.join('')}</div>${f?`<div class="group-f">${f}</div>`:''}`;
const tok=(sym,c)=>`<span class="tok" style="background:${c}">${sym}</span>`;
const TOKC={INJ:'linear-gradient(180deg,#4ac3ff,#0a62ff)',USDT:'linear-gradient(180deg,#3fc9a0,#128f6b)',ATOM:'linear-gradient(180deg,#575b7d,#25283d)',ETH:'linear-gradient(180deg,#8fa5f5,#4b63d6)',TIA:'linear-gradient(180deg,#a45bff,#5f1fd6)'};

function alertBox(o){
  const host=$('#alerts');const dim=el('div','dim');const a=el('div','alert');
  a.innerHTML=`<div class="a-b"><h3>${o.title}</h3>${o.msg?`<p>${o.msg}</p>`:''}</div><div class="a-btns">${(o.buttons||[{t:'OK',bold:1}]).map((b,i)=>`<button class="${b.bold?'bold':''} ${b.cls||''}" data-i="${i}">${b.t}</button>`).join('')}</div>`;
  host.append(dim,a);requestAnimationFrame(()=>{dim.classList.add('show');a.classList.add('show')});
  const close=()=>{dim.classList.remove('show');a.classList.remove('show');setTimeout(()=>{dim.remove();a.remove()},260)};
  a.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const bt=(o.buttons||[{}])[+b.dataset.i];close();bt&&bt.fn&&setTimeout(bt.fn,150)});
  return close;
}
INJ.alert=alertBox;
const signAlert=(then)=>alertBox({title:'Sign on Phone',msg:'The request was sent to Alex’s iPhone. Review and approve it there — keys never leave your phone.',buttons:[{t:'Cancel'},{t:'Open',bold:1,fn:then}]});

/* ================= Nav (iOS push/pop) ================= */
const SETUP_STEPS=6;
class Nav{
  constructor(root,onRootBack){this.root=root;this.stack=[];this.onRootBack=onRootBack}
  push(o){
    const page=el('div','page'+(o.cls?' '+o.cls:'')+(o.setup?' setup ax':''));
    const prev=this.stack[this.stack.length-1];
    const back=o.back||(prev&&(prev.o.short||prev.o.title))||'Back';
    let head='';
    if(o.setup){
      const i=o.step||1;
      head=`<div class="ax-top">${o.noback?'<span></span>':`<button class="ax-back" aria-label="${t('back')}"><span class="ax-chev">‹</span> ${t('back')}</button>`}<div class="ax-count">${i} / ${SETUP_STEPS}</div></div>`;
    }else if(o.nav!==false){
      head=`<div class="navbar">${o.noback?'':`<button class="nb-back">${chev}<span>${back}</span></button>`}<div class="nb-title">${o.title||''}</div>${o.right?`<button class="nb-right">${o.right.t}</button>`:''}</div>`;
    }
    page.innerHTML=head+`<div class="body">${o.body}</div><div class="shade"></div>`;
    if(prev){page.classList.add('enter');this.root.append(page);void page.offsetWidth;page.classList.add('anim');prev.el.classList.add('anim','under');page.classList.remove('enter')}
    else this.root.append(page);
    const rec={el:page,o};this.stack.push(rec);
    const b=$('.nb-back,.ax-back',page);if(b)b.addEventListener('click',()=>this.back());
    if(o.right){$('.nb-right',page).addEventListener('click',o.right.fn)}
    if(o.mount)o.mount(page,this);
    return rec;
  }
  back(){
    if(this.stack.length<2){this.onRootBack&&this.onRootBack();return}
    const top=this.stack.pop(),prev=this.stack[this.stack.length-1];
    top.o.unmount&&top.o.unmount();
    top.el.classList.add('anim','enter');prev.el.classList.add('anim');prev.el.classList.remove('under');
    setTimeout(()=>top.el.remove(),450);
  }
  clear(){this.stack.forEach(r=>r.o.unmount&&r.o.unmount());this.stack=[];this.root.innerHTML=''}
}

/* ================= theme / scale ================= */
const sbEl=$('#statusbar');
function sbSetup(on){sbEl.classList.toggle('setup',!!on)}
function sbRadio(k,off){sbEl.classList.toggle('no-'+k,!!off)}
function sbCold(on){sbEl.classList.toggle('cold',!!on)}
function setStatus(light){$('#statusbar').classList.toggle('light',!!light);$('#homeBar').classList.toggle('light',!!light)}
INJ.setTheme=function(t){
  INJ.state.theme=t;store.set('theme',t);
  document.body.dataset.theme=t;screen.dataset.theme=t;
  $$('#segTheme button').forEach(b=>b.classList.toggle('on',b.dataset.themeSet===t));
  const sel=$('.settings-seg');if(sel)$$('button',sel).forEach(b=>b.classList.toggle('on',b.dataset.t===t));
};
INJ.setScale=function(v){
  INJ.state.scale=v;store.set('scale',v);
  let s=v==='fit'?Math.max(.8,Math.min(2,(window.innerHeight-70)/516,(window.innerWidth-(window.innerWidth>900?400:40))/356)):parseFloat(v);
  if(v==='fit')s=Math.floor(s*20)/20;
  $('#device').style.setProperty('--s',s);
  $$('#segScale button').forEach(b=>b.classList.toggle('on',b.dataset.scale===String(v)));
};
function tick(){const d=new Date();$('#sbTime').textContent=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')}

/* ================= BOOT ================= */
const BOOT_KEYS=[[0,0],[.1,.07],[.3,.30],[.42,.37],[.62,.66],[.78,.80],[.9,.93],[1,1]];
const BOOT_STEPS=[[0,'Loading local interface…'],[.18,'Loading artwork…'],[.38,'Preparing screens…'],[.58,'Loading wallet module…'],[.78,'Preparing activation…'],[.93,'Almost ready…']];
function curve(t){for(let i=1;i<BOOT_KEYS.length;i++){const a=BOOT_KEYS[i-1],b=BOOT_KEYS[i];if(t<=b[0]){const k=(t-a[0])/(b[0]-a[0]||1);const e=k*k*(3-2*k)*.35+k*.65;return a[1]+(b[1]-a[1])*e}}return 1}
function showLayer(name){screen.classList.remove('verbose-boot');for(const k in layers){layers[k].style.display=k===name?(k==='boot'?'flex':'block'):'none'}layers.home.style.display=(name==='home'||name==='app')?'block':'none';layers.app.style.display=name==='app'?'block':'none'}
const BOOT_LOGS=["SafeOS / INJ Pass Pro", "Starting local interface…", "Display surface initialized", "Frame layout prepared", "Portrait viewport configured", "Color palette loaded", "Screen compositor ready", "Scene layers prepared", "Text renderer loaded", "System fonts loaded", "Monospace font loaded", "Glyph cache prepared", "Touch handlers loaded", "Pointer events registered", "Gesture handlers loaded", "Swipe navigation ready", "Long-press sorting ready", "Page transitions prepared", "Animation scheduler ready", "Appearance preferences loaded", "Dark appearance prepared", "Light appearance prepared", "Wallpaper resources loaded", "Icon artwork loaded", "Icon grid prepared", "Home pagination ready", "Status bar prepared", "Clock display ready", "Battery indicator ready", "Control Center prepared", "Brightness controls loaded", "Notification view prepared", "Settings interface loaded", "Language selection loaded", "Network list prepared", "Password keyboard loaded", "Bluetooth interface loaded", "Snowflake interface loaded", "Activation flow loaded", "Create Wallet view loaded", "Pairing interface loaded", "PIN length selector ready", "PIN keyboard loaded", "PIN confirmation ready", "Lock screen prepared", "Ready screen prepared", "Wallet overview loaded", "Receive view loaded", "Address switcher ready", "QR renderer loaded", "Transfer form loaded", "Address keyboard loaded", "Amount keypad loaded", "Transfer review prepared", "History interface loaded", "Address Book loaded", "Payment card view loaded", "Payment keypad prepared", "Security view loaded", "Navigation routes prepared", "Interface services ready", "Starting graphical interface…"];

INJ.boot=function(opt={}){
  INJ.clearTimers();resetAll();
  const b=layers.boot;b.classList.remove('out');
  showLayer('boot');setStatus(true);sbSetup(false);
  INJ.bootStartedAt=performance.now();
  const startBrand=()=>{
    screen.classList.remove('verbose-boot');
    b.innerHTML=`<div class="b-brand-stage"><div class="b-word">INJ <b>Pass Pro</b></div><div class="b-powered"><span>Powered by</span><img src="assets/injective-white.png" alt="Injective" width="112" height="22"></div><div class="b-start" id="bStart">SafeOS is starting…</div><div class="b-bar"><div class="b-fill" id="bFill"></div></div><div class="b-step" id="bStep"></div></div>`;
    const fill=$('#bFill'),step=$('#bStep');
    const set=p=>{fill.style.width=(p*100).toFixed(2)+'%';let s='';for(const [t,txt] of BOOT_STEPS)if(p>=t)s=txt;step.textContent=s};
    if(opt.freeze!=null){set(opt.freeze);return}
    const dur=opt.ms||INJ.BOOT_MS,t0=performance.now();
    const loop=now=>{const t=Math.min(1,(now-t0)/dur);set(curve(t));if(t<1)INJ.raf=requestAnimationFrame(loop);else{b.classList.add('out');INJ.later(()=>{INJ.routeAfterBoot?INJ.routeAfterBoot():(INJ.state.activated?INJ.showHome(true):INJ.showSetup())},430)}};
    INJ.raf=requestAnimationFrame(loop);
  };
  if(opt.freeze!=null){startBrand();return}
  screen.classList.add('verbose-boot');
  b.innerHTML='<pre class="b-verbose" role="log" aria-live="off" aria-label="SafeOS startup log"></pre>';
  const log=$('.b-verbose',b);
  const warnings={
    8:'Optional font absent; using fallback',
    15:'No gesture profile; using default',
    22:'No custom wallpaper; using default',
    29:'No saved notices; list is empty',
    36:'No paired phone; pairing deferred',
    43:'No custom lock image; using default',
    50:'Camera scan deferred until requested',
    57:'No saved payment card; setup deferred'
  };
  const appendLog=(line,index)=>{
    const output=warnings[index]?'[ WARNING ] '+warnings[index]:index>1&&index<BOOT_LOGS.length-1?'[ OK ] '+line:line;
    log.textContent+=(index?'\n':'')+output;
    log.scrollTop=log.scrollHeight;
  };
  appendLog(BOOT_LOGS[0],0);
  BOOT_LOGS.slice(1).forEach((line,i)=>INJ.later(()=>appendLog(line,i+1),(i+1)*62));
  INJ.later(startBrand,4000);
};

/* ================= SETUP / ACTIVATION ================= */
const I18N={
en:{
  back:'Back', cont:'Continue', footer:'INJ Pass Pro · SafeOS',
  langTitle:'Language', langSub:'Choose the language for this device.',
  langEn:'English', langEnSub:'English',
  langZh:'简体中文', langZhSub:'Simplified Chinese',
  connTitle:'Activate with your phone',
  connSub:'Activate by connecting your phone to INJ Pass Pro.',
  wifi:'Same Wi-Fi network', wifiSub:'Find your phone on the local network',
  bt:'Bluetooth', btSub:'Connect to a nearby phone',
  qr:'Scan QR code', qrSub:'Use the on-board camera',
  searchWifi:'Searching Home-5G…', searchBt:'Scanning for phones…',
  phonesWifi:'Phones on Home-5G', phonesBt:'Nearby phones',
  pickPhone:'Pick your phone to continue.',
  foundNearby:'Found nearby',
  alex:'Alex’s iPhone', alexWifi:'192.168.1.18 · INJ Pass Pro app', alexBt:'Very close · −48 dBm',
  otherWifi:'Living Room iPad', otherWifiSub:'192.168.1.31 · INJ Pass Pro not running',
  otherBt:'Unknown device', otherBtSub:'Far · −81 dBm',
  confirmTitle:'Confirm on phone', confirmSub:'Check that the code below matches the one on your phone.',
  waiting:'Waiting for phone…',
  pairedTitle:'Activated', pairedSub:'Your phone confirmed the activation.',
  viaWifi:'via Wi-Fi (LAN)', viaBt:'via Bluetooth LE', viaQr:'via QR code',
  qrTitle:'Scan QR code', qrSubLong:'Open INJ Pass Pro on your phone and show the pairing code to the camera.',
  looking:'Looking for a QR code…', detected:'Code detected', connecting:'Connecting…',
  pinLenTitle:'PIN length', pinLenSub:'A longer PIN is harder to guess.',
  pin4:'4 digits', pin4s:'Quick unlock',
  pin6:'6 digits', pin6s:'Recommended',
  pinC:'Custom length', pinCs:'8 to 16 digits',
  pinEnterTitle:n=>`Enter a ${n}-digit PIN`,
  pinEnterSub:'Unlocks this device. You can change it in Security.',
  doneTitle:'You’re all set', doneSub:'INJ Pass Pro is activated and linked to your phone.',
  start:'Get Started'
},
zh:{
  back:'返回', cont:'继续', footer:'INJ Pass Pro · SafeOS',
  langTitle:'语言', langSub:'请选择此设备的显示语言。',
  langEn:'English', langEnSub:'英语',
  langZh:'简体中文', langZhSub:'Simplified Chinese',
  connTitle:'通过手机连接 INJ Pass Pro 进行激活',
  connSub:'选择一种方式，将手机连接到本设备以完成激活。',
  wifi:'同一 Wi-Fi 网络', wifiSub:'在局域网中查找你的手机',
  bt:'蓝牙', btSub:'连接附近的手机',
  qr:'扫描二维码', qrSub:'使用本机摄像头',
  searchWifi:'正在搜索 Home-5G…', searchBt:'正在扫描附近手机…',
  phonesWifi:'Home-5G 上的设备', phonesBt:'附近的手机',
  pickPhone:'请选择你的手机以继续。',
  foundNearby:'已发现',
  alex:'Alex 的 iPhone', alexWifi:'192.168.1.18 · INJ Pass Pro 应用', alexBt:'很近 · −48 dBm',
  otherWifi:'客厅 iPad', otherWifiSub:'192.168.1.31 · 未运行 INJ Pass Pro',
  otherBt:'未知设备', otherBtSub:'较远 · −81 dBm',
  confirmTitle:'在手机上确认', confirmSub:'请核对此处的验证码与手机上显示的是否一致。',
  waiting:'等待手机确认…',
  pairedTitle:'已激活', pairedSub:'手机已确认激活。',
  viaWifi:'通过 Wi-Fi（局域网）', viaBt:'通过蓝牙 LE', viaQr:'通过二维码',
  qrTitle:'扫描二维码', qrSubLong:'在手机上打开 INJ Pass Pro，并将配对码对准本机摄像头。',
  looking:'正在寻找二维码…', detected:'已识别二维码', connecting:'正在连接…',
  pinLenTitle:'PIN 码长度', pinLenSub:'位数越长，越不容易被猜到。',
  pin4:'4 位', pin4s:'快速解锁',
  pin6:'6 位', pin6s:'推荐',
  pinC:'自定义长度', pinCs:'8 至 16 位',
  pinEnterTitle:n=>`输入 ${n} 位 PIN 码`,
  pinEnterSub:'用于解锁本设备，之后可在“安全”中更改。',
  doneTitle:'一切就绪', doneSub:'INJ Pass Pro 已激活，并已与你的手机连接。',
  start:'开始使用'
}};
// Activation language choices, shown in their own language for easy recognition.
I18N.ko={...I18N.en,back:'뒤로',cont:'계속',langTitle:'언어',langSub:'이 기기에서 사용할 언어를 선택하세요.'};
I18N.ja={...I18N.en,back:'戻る',cont:'続ける',langTitle:'言語',langSub:'このデバイスで使用する言語を選択してください。'};
I18N['zh-Hant']={...I18N.zh,back:'返回',cont:'繼續',langTitle:'語言',langSub:'請選擇此裝置的顯示語言。'};
const LANGUAGES=[{k:'en',t:'English',s:''},{k:'ko',t:'한국어',s:'Korean'},{k:'ja',t:'日本語',s:'Japanese'},{k:'zh',t:'中文（简体）',s:'Simplified Chinese'},{k:'zh-Hant',t:'中文（繁體）',s:'Traditional Chinese'}];
const normalizedLang=l=>{const aliases={'zh-CN':'zh','zh-Hans':'zh','zh-TW':'zh-Hant','zh-HK':'zh-Hant','ko-KR':'ko','ja-JP':'ja'};const key=aliases[l]||l;return LANGUAGES.some(item=>item.k===key)?key:'en';};
INJ.state.lang=normalizedLang(store.get('lang')||'en');
const t=k=>(I18N[INJ.state.lang]||I18N.en)[k]??I18N.en[k]??'';
INJ.setLang=function(l){INJ.state.lang=normalizedLang(l);store.set('lang',INJ.state.lang)};
const ART={
  globe:'<circle cx="30" cy="30" r="16"/><ellipse cx="30" cy="30" rx="7" ry="16"/><path d="M14 30h32M17.5 21h25M17.5 39h25"/>',
  phone:'<rect x="19" y="11" width="22" height="38" rx="4"/><path d="M27 43h6"/><path d="M46 23a10 10 0 0 1 0 14M51 18a16 16 0 0 1 0 24"/>',
  wifi:'<path d="M14 26a22 22 0 0 1 32 0M20 33a13 13 0 0 1 20 0"/><circle cx="30" cy="41" r="2.2" fill="currentColor" stroke="none"/>',
  bt:'<path d="M21 22l18 16-9 8V14l9 8-18 16"/>',
  scan:'<path d="M14 23v-6a3 3 0 0 1 3-3h6M37 14h6a3 3 0 0 1 3 3v6M46 37v6a3 3 0 0 1-3 3h-6M23 46h-6a3 3 0 0 1-3-3v-6"/><path d="M19 30h22"/>',
  lock:'<rect x="16" y="26" width="28" height="20" rx="4"/><path d="M22 26v-5a8 8 0 0 1 16 0v5"/><circle cx="30" cy="35" r="2" fill="currentColor" stroke="none"/>',
  dots:'<circle cx="14" cy="30" r="3.2" fill="currentColor" stroke="none"/><circle cx="30" cy="30" r="3.2" fill="currentColor" stroke="none"/><circle cx="46" cy="30" r="3.2" fill="currentColor" stroke="none"/>',
  check:'<circle cx="30" cy="30" r="16"/><path d="M20 31l6.5 6.5 14.5-16"/>',
  keypad:'<rect x="13" y="11" width="34" height="38" rx="5"/><path d="M20 20h.01M30 20h.01M40 20h.01M20 30h.01M30 30h.01M40 30h.01M20 40h.01M30 40h.01M40 40h.01" stroke-width="3.2"/>'
};
const lineArt=id=>`<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ART[id]||''}</svg>`;
const axCheck='<svg class="ax-check" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5 7.2 13.2 14.5 4.8"/></svg>';
function axList(rows,sel){
  return `<div class="ax-list">${rows.map(r=>`<button type="button" class="ax-row ${r.k===sel?'sel':''}" data-k="${r.k}" ${r.off?'disabled':''}><span class="ax-main"><b>${r.t}</b>${r.s?`<small>${r.s}</small>`:''}</span>${r.k===sel?axCheck:''}</button>`).join('')}</div>`;
}
function axPage(o){
  const rec={setup:true,step:o.step,noback:!!o.noback,cls:o.cls||'',short:o.short,
    body:`<div class="ax-hero"><div class="ax-ico">${lineArt(o.icon)}</div><h1>${o.title}</h1><p>${o.sub||''}</p></div><div class="ax-mid">${o.body||''}</div><div class="ax-foot">${o.btn!=null?`<button class="btn ax-btn ${o.btnOff?'off':''}" id="axGo">${o.btn}</button>`:''}</div>`,
    mount:o.mount,unmount:o.unmount};
  return rec;
}

let setupNav;
INJ.showSetup=function(){
  INJ.clearTimers();resetAll();showLayer('setup');setStatus(false);sbSetup(false);
  const root=layers.setup;root.innerHTML='';setupNav=new Nav(root);
  setupNav.push(languagePage());
};

function languagePage(){
  let sel=INJ.state.lang||'en';
  const rows=()=>LANGUAGES;
  const page=axPage({cls:'language-picker',step:1,noback:true,icon:'globe',title:t('langTitle'),sub:t('langSub'),btn:t('cont'),body:axList(rows(),sel),
    mount(p){
      const paint=()=>{
        $('.ax-hero h1',p).textContent=t('langTitle');
        $('.ax-hero p',p).textContent=t('langSub');
        const go=$('#axGo',p);if(go)go.textContent=t('cont');
        const mid=$('.ax-mid',p);mid.innerHTML=axList(rows(),sel);
        $$('.ax-row',mid).forEach(r=>r.onclick=()=>{sel=r.dataset.k;INJ.setLang(sel);paint()});
      };
      paint();
      $('#axGo',p).onclick=()=>setupNav.push(INJ.activationNetworkPage?INJ.activationNetworkPage():connectMethodPage());
    }});
  return page;
}
function connectMethodPage(){
  if(INJ.realSetupPage)return INJ.realSetupPage();
  return axPage({step:2,icon:'keypad',title:'Wallet module unavailable',sub:'Reload SafeOS to load the wallet module. No wallet has been created.',btn:null,body:''});
}
function connectFlowPage(m){
  const via=m==='wifi'?'viaWifi':m==='bt'?'viaBt':'viaQr';
  const code=m==='wifi'?'482 913':'395 027';
  const startIcon=m==='wifi'?'wifi':m==='bt'?'bt':'scan';
  return axPage({step:3,icon:startIcon,title:m==='qr'?t('qrTitle'):(m==='wifi'?t('wifi'):t('bt')),sub:m==='qr'?t('qrSubLong'):t('pickPhone'),btn:t('cont'),btnOff:true,body:'',
    mount(p){
      const mid=$('.ax-mid',p),go=$('#axGo',p);
      const setHead=(icon,title,sub)=>{
        $('.ax-ico',p).innerHTML=lineArt(icon);
        $('.ax-hero h1',p).textContent=title;
        $('.ax-hero p',p).textContent=sub;
      };
      const paired=()=>{
        setHead('check',t('pairedTitle'),t('pairedSub'));
        mid.innerHTML=`<div class="ax-paircard"><div class="ax-phone">${t('alex')}</div><div class="ax-via">${t(via)}</div></div>`;
        go.classList.remove('off');
      };
      const confirm=()=>{
        setHead('lock',t('confirmTitle'),t('confirmSub'));
        mid.innerHTML=`<div class="ax-code">${code.split('').map(c=>c===' '?'<u></u>':`<b>${c}</b>`).join('')}</div><div class="status-line" style="margin-top:16px"><span class="spin"></span>${t('waiting')}</div>`;
        INJ.later(paired,2300);
      };
      const pick=()=>{
        setHead(startIcon,m==='wifi'?t('phonesWifi'):t('phonesBt'),t('pickPhone'));
        const list=m==='wifi'
          ?[{k:'alex',t:t('alex'),s:t('alexWifi')},{k:'other',t:t('otherWifi'),s:t('otherWifiSub'),off:1}]
          :[{k:'alex',t:t('alex'),s:t('alexBt')},{k:'other',t:t('otherBt'),s:t('otherBtSub'),off:1}];
        mid.innerHTML=axList(list,null)+`<div class="ax-caption">${t('foundNearby')}</div>`;
        $$('.ax-row',mid).forEach(r=>{if(!r.disabled)r.onclick=confirm});
      };
      if(m==='qr'){
        mid.innerHTML=`<div class="scanner pf-cam" id="cam"><div class="cam"></div><div class="mockphone"><div class="mp-qr">${qrSVG(5150,88)}</div></div><div class="frame"><i></i><i></i><i></i><i></i><div class="line"></div></div><div class="hint" id="camHint">${t('looking')}</div><div class="rec"><span></span>CAM</div></div>`;
        INJ.later(()=>{const c=$('#cam',p);if(!c)return;c.classList.add('found');$('#camHint',p).textContent=t('detected')},2500);
        INJ.later(()=>{const h=$('#camHint',p);if(h)h.textContent=t('connecting')},3300);
        INJ.later(paired,4300);
      }else{
        mid.innerHTML=`<div class="ax-spinwrap"><span class="spin lg"></span><div>${m==='wifi'?t('searchWifi'):t('searchBt')}</div></div>`;
        INJ.later(pick,2400);
      }
      go.onclick=()=>setupNav.push(pinLengthPage());
    }});
}
function pinLengthPage(){
  let mode=store.get('pinmode')||'6',cust=parseInt(store.get('pincust')||'10');
  const rows=()=>[
    {k:'4',t:t('pin4'),s:t('pin4s')},
    {k:'6',t:t('pin6'),s:t('pin6s')},
    {k:'c',t:t('pinC'),s:t('pinCs')}
  ];
  return axPage({step:4,icon:'dots',title:t('pinLenTitle'),sub:t('pinLenSub'),btn:t('cont'),body:'',
    mount(p){
      const mid=$('.ax-mid',p);
      const paint=()=>{
        mid.innerHTML=axList(rows(),mode)+(mode==='c'?`<div class="ax-stepper"><button type="button" data-d="-1" aria-label="−">−</button><em>${cust}</em><button type="button" data-d="1" aria-label="+">+</button></div>`:'');
        $$('.ax-row',mid).forEach(r=>r.onclick=()=>{mode=r.dataset.k;store.set('pinmode',mode);paint()});
        const st=$('.ax-stepper',mid);
        if(st)st.onclick=e=>{const b=e.target.closest('button');if(!b)return;cust=Math.max(8,Math.min(16,cust+parseInt(b.dataset.d)));store.set('pincust',cust);paint()};
      };
      paint();
      $('#axGo',p).onclick=()=>setupNav.push(pinEnterPage(mode==='c'?cust:parseInt(mode)));
    }});
}
function pinEnterPage(len){
  const L=['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'];
  const keys=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}<small>${L[n-1]}</small></button>`).join('')+`<button class="empty"></button><button data-k="0">0<small></small></button><button class="del" data-k="del">Delete</button>`;
  const sz=len<=6?12:len<=10?10:8,gap=len<=6?14:len<=10?9:5;
  return axPage({step:5,icon:'keypad',title:t('pinEnterTitle')(len),sub:t('pinEnterSub'),btn:null,body:`<div class="dots" id="pdots" style="gap:${gap}px">${'<i></i>'.repeat(len)}</div><div class="keypad" id="kp">${keys}</div>`,
    mount(p){
      let v='';const dots=$$('#pdots i',p);dots.forEach(d=>{d.style.width=d.style.height=sz+'px'});
      $('#kp',p).onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.k)return;const k=b.dataset.k;if(k==='del')v=v.slice(0,-1);else if(v.length<len)v+=k;dots.forEach((d,i)=>d.classList.toggle('on',i<v.length));if(v.length===len)INJ.later(()=>setupNav.push(donePage()),260)};
    }});
}
function donePage(){
  return axPage({step:6,noback:true,icon:'check',title:t('doneTitle'),sub:t('doneSub'),btn:t('start'),body:'',
    mount(p){
      store.set('activated','1');INJ.state.activated=true;
      $('#axGo',p).onclick=()=>{layers.setup.style.transition='opacity .4s';layers.setup.style.opacity=0;INJ.later(()=>{layers.setup.style.opacity='';layers.setup.style.transition='';INJ.showHome(true)},400)};
    }});
}

/* in-app PIN (Security) keeps a compact chooser */
function pinOptionsPage(ctx){
  const o=pinLengthPage();
  /* reuse activation pages when called from Security, without setup chrome */
  return {title:t('pinLenTitle'),body:`<div class="hero" style="padding-top:14px"><h1 style="font-size:21px">${t('pinLenTitle')}</h1><p>${t('pinLenSub')}</p></div><div id="pinOpts"></div><div class="bottom fix"><button class="btn" id="pinNext">${t('cont')}</button></div>`,
    mount(p){
      let mode=store.get('pinmode')||'6',cust=parseInt(store.get('pincust')||'10');
      const rows=()=>[{k:'4',t:t('pin4'),s:t('pin4s')},{k:'6',t:t('pin6'),s:t('pin6s')},{k:'c',t:t('pinC'),s:t('pinCs')}];
      const box=$('#pinOpts',p);
      const paint=()=>{box.innerHTML=axList(rows(),mode)+(mode==='c'?`<div class="ax-stepper"><button type="button" data-d="-1">−</button><em>${cust}</em><button type="button" data-d="1">+</button></div>`:'');
        $$('.ax-row',box).forEach(r=>r.onclick=()=>{mode=r.dataset.k;store.set('pinmode',mode);paint()});
        const st=$('.ax-stepper',box);if(st)st.onclick=e=>{const b=e.target.closest('button');if(!b)return;cust=Math.max(8,Math.min(16,cust+parseInt(b.dataset.d)));store.set('pincust',cust);paint()}};
      paint();
      $('#pinNext',p).onclick=()=>ctx.push(pinEntryApp(mode==='c'?cust:parseInt(mode),ctx));
    }};
}
function pinEntryApp(len,ctx){
  const L=['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'];
  const keys=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}<small>${L[n-1]}</small></button>`).join('')+`<button class="empty"></button><button data-k="0">0<small></small></button><button class="del" data-k="del">Delete</button>`;
  const sz=len<=6?12:len<=10?10:8,gap=len<=6?14:len<=10?9:5;
  return {title:t('pinEnterTitle')(len),cls:'plain',body:`<div class="hero" style="padding-top:12px"><h1 style="font-size:19px">${t('pinEnterTitle')(len)}</h1><p>${t('pinEnterSub')}</p></div><div class="dots" id="pdots" style="gap:${gap}px;margin:14px 0">${'<i></i>'.repeat(len)}</div><div class="keypad" id="kp">${keys}</div>`,
    mount(p){let v='';const dots=$$('#pdots i',p);dots.forEach(d=>{d.style.width=d.style.height=sz+'px'});
      $('#kp',p).onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.k)return;const k=b.dataset.k;if(k==='del')v=v.slice(0,-1);else if(v.length<len)v+=k;dots.forEach((d,i)=>d.classList.toggle('on',i<v.length));if(v.length===len)INJ.later(()=>ctx.done(),260)}}};
}

/* ================= HOME ================= */
function appBtn(id,badge){return `<button class="app" data-app="${id}" aria-label="${NAMES[id]}">${iconSVG(id)}<span>${NAMES[id]}</span>${badge?`<i class="badge">${badge}</i>`:''}</button>`}
const HOME_SLOTS=6,HOME_PAGES=Math.ceil(GRID.length/HOME_SLOTS);
const homePages=()=>Array.from({length:HOME_PAGES},(_,i)=>i);
let homePage=0,swipeStart=null,suppressClickUntil=0;
try{const saved=JSON.parse(store.get('iconOrder')||'null');if(Array.isArray(saved)&&saved.length===GRID.length&&new Set(saved).size===GRID.length&&saved.every(id=>GRID.includes(id)))GRID.splice(0,GRID.length,...saved);}catch{}
function renderHomeIcons(){for(const [index,grid] of $$('.home-page .grid',layers.home).entries())grid.innerHTML=GRID.slice(index*HOME_SLOTS,(index+1)*HOME_SLOTS).map(id=>appBtn(id,0)).join('');$$('.app',layers.home).forEach(b=>{b.style.opacity=1;b.style.transform='none';});}
const homeSort=window.attachHomeSort({root:layers.home,screen,order:GRID,render:renderHomeIcons,page:()=>homePage,setPage:setHomePage,pageCount:HOME_PAGES,save:()=>store.set('iconOrder',JSON.stringify(GRID)),scale:scaleNow});
INJ.stopIconEditing=()=>homeSort.reset();
function setHomePage(next){
 homePage=Math.max(0,Math.min(HOME_PAGES-1,next));
 const track=$('#homePages');if(!track)return;
 track.style.transform=`translateX(${-homePage*(100/HOME_PAGES)}%)`;
 $$('.home-page').forEach((p,i)=>{p.inert=i!==homePage;p.setAttribute('aria-hidden',String(i!==homePage));});
 $$('.home-page-dot').forEach((b,i)=>{b.classList.toggle('active',i===homePage);b.setAttribute('aria-current',i===homePage?'page':'false');});
}
INJ.showHome=function(animate){
 if(!INJ.realWalletReady){INJ.pendingHome=true;showLayer('boot');layers.boot.innerHTML='<div class="b-word">Loading SafeOS…</div>';return;}
 homeSort.reset();INJ.clearTimers();sbSetup(false);showLayer('home');appNav?.clear();layers.app.innerHTML='';layers.app.classList.remove('on');layers.home.classList.remove('away');setStatus(false);appNav=null;INJ.homeShownAt=performance.now();
 layers.home.innerHTML=`<div class="wall"><i></i><i></i><i></i></div><div class="home-viewport"><div id="homePages">${homePages().map(p=>`<div class="home-page" role="group" aria-label="Home page ${p+1}"><div class="grid">${GRID.slice(p*HOME_SLOTS,(p+1)*HOME_SLOTS).map(id=>appBtn(id,0)).join('')}</div></div>`).join('')}</div></div><nav class="home-pagination" aria-label="Home pages">${homePages().map(p=>`<button class="home-page-dot" data-page="${p}" aria-label="Home page ${p+1}"></button>`).join('')}</nav>`;
 layers.home.classList.remove('home-in');$$('.app',layers.home).forEach(a=>{a.style.opacity=1;a.style.transform='none'});setHomePage(homePage);
};
layers.home.addEventListener('click',e=>{if(performance.now()<suppressClickUntil)return;const dot=e.target.closest('[data-page]');if(dot){setHomePage(Number(dot.dataset.page));return;}const a=e.target.closest('[data-app]');if(a)INJ.openApp(a.dataset.app,a);});
layers.home.addEventListener('pointerdown',e=>{if(e.isPrimary)swipeStart={x:e.clientX,y:e.clientY};});
layers.home.addEventListener('pointerup',e=>{if(homeSort.active){swipeStart=null;return;}if(!swipeStart)return;const dx=(e.clientX-swipeStart.x)/scaleNow(),dy=(e.clientY-swipeStart.y)/scaleNow();swipeStart=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3){suppressClickUntil=performance.now()+400;setHomePage(homePage+(dx<0?1:-1));}});
layers.home.addEventListener('pointercancel',()=>{swipeStart=null;});
layers.home.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setHomePage(homePage+(e.key==='ArrowRight'?1:-1));$('.home-page-dot.active')?.focus();}});

/* ================= APPS ================= */
let appNav=null;
/* App launch / close: the window grows out of — and shrinks back into — the tapped icon's exact x/y.
   While an app is open the home layer recedes along Z (perspective + translateZ, scale, blur, dim). */
function iconRect(srcEl){
  const sr=screen.getBoundingClientRect(),k=sr.width/W;
  if(!srcEl)return {cx:W/2,cy:H/2,w:58,h:58};
  const r=(srcEl.matches('.app')&&srcEl.querySelector('svg'))?srcEl.querySelector('svg').getBoundingClientRect():srcEl.getBoundingClientRect();
  const w=srcEl.matches('.app')?r.width/k:58;return {cx:(r.left+r.width/2-sr.left)/k,cy:(r.top+r.height/2-sr.top)/k,w,h:w};
}
const launchT=(o)=>`translate(${(o.cx-W/2).toFixed(2)}px,${(o.cy-H/2).toFixed(2)}px) scale(${(o.w/W).toFixed(4)},${(o.w/W).toFixed(4)})`;
INJ.openApp=function(id,srcEl){
  if(!INJ.realWalletReady&&['assets','send','receive','history','swap','stake','snow','multisig','network','security','pay','nfc','pair'].includes(id)){alertBox({title:'Wallet module loading',msg:'Please wait or reload the page. No wallet operation has been performed.'});return;}
  if(!APPS[id])return;
  const root=layers.app;showLayer('app');root.classList.add('on');root.innerHTML='';
  appNav=new Nav(root,()=>INJ.closeApp());
  INJ.appOrigin=iconRect(srcEl);
  const o=INJ.appOrigin;
  const rec=appNav.push(Object.assign({back:'Home'},APPS[id]()));
  const pg=rec.el;
  pg.style.transformOrigin='50% 50%';pg.style.transform=launchT(o);pg.style.opacity='0';pg.style.borderRadius=(58*0.225/(o.w/W))+'px';
  void pg.offsetWidth;
  pg.classList.add('launch-t');
  pg.style.transform='none';pg.style.opacity='1';pg.style.borderRadius='0px';
  layers.home.classList.add('away');
  setTimeout(()=>{pg.classList.remove('launch-t');pg.style.cssText=''},560);
  updateSB();
};
function updateSB(){const top=appNav&&appNav.stack[appNav.stack.length-1];setStatus(top&&top.o.cls&&top.o.cls.includes('dark'))}
INJ.closeApp=function(){
  if(!appNav)return;
  const first=appNav.stack[0];const o=INJ.appOrigin||{cx:W/2,cy:H/2,w:58,h:58};
  appNav.stack.slice(1).forEach(r=>r.el.remove());
  const pg=first.el;pg.classList.remove('under');pg.style.transformOrigin='50% 50%';
  pg.classList.add('launch-t','closing');
  pg.style.transform=launchT(o);pg.style.borderRadius=(58*0.225/(o.w/W))+'px';pg.style.opacity='0';
  layers.home.classList.remove('away');setStatus(false);
  const nv=appNav;appNav=null;
  setTimeout(()=>{nv.clear();layers.app.classList.remove('on')},480);
};
const navPush=(o)=>{const r=appNav.push(o);r.el.addEventListener('transitionend',updateSB,{once:true});setTimeout(updateSB,60);return r};
const openSub=(id,extra)=>navPush(Object.assign(APPS[id](extra),{}));
const origBack=Nav.prototype.back;Nav.prototype.back=function(){origBack.call(this);setTimeout(()=>{if(appNav)updateSB()},30)};

/* ================= Snowflake · Cold (air-gapped) mode ================= */
const COLD={on:false,busy:false,addr:store.get('coldaddr')||'inj1c0ldq7m4x9t2n8v6w3e5r0ks4u7y2a9d5f8zl'};
const RADIOS=[['wifi','Wi-Fi','wifi'],['bt','Bluetooth','bt'],['ext','External Wi-Fi / BLE','network'],['cam','Camera','scan']];
const RAD_C={wifi:['#4fc3ff','#1a7ae6'],bt:['#93a4ff','#4a5de0'],ext:['#ffbe55','#ff7a00'],cam:['#ff7a6e','#d62f2f']};
const flakeBig=()=>`<svg class="flake-big" viewBox="0 0 60 60" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${G.snow}</svg>`;
const radioRow=(k,name,g,st)=>cell({left:mini(g,RAD_C[k][0],RAD_C[k][1]),t:name,right:`<span class="rstat" data-r="${k}">${st}</span>`});
const rOn='<span class="rdot on"></span>On';
const rOff='<span class="rdot off"></span>Off';
const rWork='<span class="spin"></span>Turning off…';
function applyColdBar(on){sbRadio('wifi',on);sbRadio('bt',on);sbCold(on)}
function renderCold(p){
  const root=$('#coldRoot',p),body=p.querySelector('.body');
  const set=h=>{root.innerHTML=h;const o=$('#coldBar',p);if(o)o.remove()};
  const bar=h=>{const d=el('div','bottom fix',h);d.id='coldBar';p.append(d)};
  const intro=()=>{
    set(`<div class="cold-hero">${flakeBig()}<h1>Cold Mode</h1><p>Air-gapped key generation. Turns off every radio and the camera, then creates your keys on this device only.</p></div>
      ${group(RADIOS.map(([k,n,g])=>radioRow(k,n,g,rOn)))}
      <div class="group-f" style="text-align:center;padding:4px 24px 16px">Nothing leaves this device while Cold Mode is on. You can exit at any time.</div><div style="height:70px"></div>`);
    bar(`<button class="btn dark" id="coldGo"><svg viewBox="0 0 60 60" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3.2" style="width:20px;height:20px;vertical-align:-4px;margin-right:8px">${G.snow}</svg>Enable Cold Mode</button>`);
    $('#coldGo',p).onclick=run;
  };
  const done=(fresh)=>{
    set(`<div class="cold-status"><span class="rdot on"></span>Air-gapped</div>
      <div class="cold-card">${flakeBig()}<div class="cc-t">Keys are stored on this device only</div><div class="cc-a">${COLD.addr.slice(0,14)}…${COLD.addr.slice(-6)}</div><small>Demo address · generated offline</small></div>
      ${group([cell({t:'Recovery phrase',v:'24 words'}),cell({t:'Fingerprint',v:'<span style="font-family:ui-monospace,Menlo,monospace;font-size:13px">7F:3A:C9:12</span>'}),cell({t:'Entropy source',v:'Hardware RNG'})],'Keys')}
      ${group(RADIOS.map(([k,n,g])=>radioRow(k,n,g,rOff)),'Radios')}
      <div style="padding:16px 16px 6px"><button class="btn ghost" id="coldExit" style="color:var(--red)">Exit Cold Mode</button></div><div style="height:6px"></div>`);
    $('#coldExit',p).onclick=()=>alertBox({title:'Exit Cold Mode?',msg:'Wi-Fi, Bluetooth and the camera will be turned back on. Your keys stay on this device.',buttons:[{t:'Cancel'},{t:'Exit',cls:'red',bold:1,fn:exit}]});
    body.scrollTo({top:0});
  };
  const exit=()=>{
    COLD.on=false;store.set('cold','0');
    sbCold(false);INJ.later(()=>sbRadio('bt',false),250);INJ.later(()=>sbRadio('wifi',false),500);
    intro();
  };
  const pbar=(id,label)=>`<div class="kg-row"><div class="kg-h"><span>${label}</span><em id="${id}p">0%</em></div><div class="kg-bar"><div id="${id}"></div></div></div>`;
  const prog=(id,ms,cb,stream)=>{const f=$('#'+id,p),t=$('#'+id+'p',p);const t0=performance.now();let last=0;
    const iv=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);if(!f||!f.isConnected){clearInterval(iv);return}f.style.width=(k*100)+'%';t.textContent=Math.round(k*100)+'%';if(stream&&k-last>.04){last=k;const h=$('#hexs',p);if(h)h.textContent=Array.from({length:44},()=>'0123456789abcdef'[Math.random()*16|0]).join('')}
      if(k>=1){clearInterval(iv);cb()}},50);INJ.timers.push(iv)};
  function run(){
    if(COLD.busy)return;COLD.busy=true;
    set(`<div class="cold-hero small">${flakeBig()}<h1>Entering Cold Mode…</h1></div>
      <div id="coldRadios">${group(RADIOS.map(([k,n,g])=>radioRow(k,n,g,rOn)))}</div>
      <div id="kg"></div><div style="height:20px"></div>`);
    body.scrollTo({top:0});
    RADIOS.forEach(([k],i)=>{
      INJ.later(()=>{const e=$(`[data-r=${k}]`,p);if(e)e.innerHTML=rWork},i*750);
      INJ.later(()=>{const e=$(`[data-r=${k}]`,p);if(e)e.innerHTML=rOff;if(k==='wifi')sbRadio('wifi',true);if(k==='bt')sbRadio('bt',true);if(k==='cam')sbCold(true)},i*750+620);
    });
    const t1=RADIOS.length*750+250;
    INJ.later(()=>{const kg=$('#kg',p);if(!kg)return;
      $('.cold-hero h1',p).textContent='Generating keys locally';
      kg.innerHTML=`<div class="group-h">On-device key generation</div><div class="kg-box">${pbar('kgA','Collecting entropy')}<div class="hexs" id="hexs">0000000000000000000000000000000000000000000</div>${pbar('kgB','Generating keys')}<div class="kg-msg" id="kgM">Mixing hardware RNG, touch timing and ADC noise…</div></div>`;
      body.scrollTo({top:body.scrollHeight,behavior:'smooth'});
      prog('kgA',1900,()=>{$('#kgM',p).textContent='Deriving m/44′/60′/0′/0/0 and signing key…';prog('kgB',1700,()=>{
        COLD.on=true;COLD.busy=false;store.set('cold','1');store.set('coldaddr',COLD.addr);
        INJ.later(()=>done(true),350);$('#kgM',p).textContent='Done — 24-word phrase and address created.'},false)},true);
    },t1);
  }
  if(COLD.on)done(false);else intro();
}
INJ.cold=COLD;

const ADDR='inj1q8xz4tv3wlr9u6hd2ge7pe5ycj0zf5k4f9';

/* ================= Voice (microphone) ================= */
const VOICE={stream:null,ctx:null,analyser:null,rec:null,chunks:[],items:[],sim:true,raf:0,recording:false,level:0,unhooks:[]};
function voiceCleanup(){
  VOICE.unhooks.forEach(fn=>{try{fn()}catch(e){}});VOICE.unhooks=[];
  if(VOICE.raf){cancelAnimationFrame(VOICE.raf);VOICE.raf=0}
  try{if(VOICE.rec&&VOICE.rec.state==='recording')VOICE.rec.stop()}catch(e){}
  VOICE.rec=null;
  if(VOICE.stream){VOICE.stream.getTracks().forEach(t=>t.stop());VOICE.stream=null}
  if(VOICE.ctx){try{VOICE.ctx.close()}catch(e){}VOICE.ctx=null}
  VOICE.analyser=null;VOICE.recording=false;
}
function voiceDraw(canvas){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,n=28,buf=new Uint8Array(128);
  const loop=()=>{
    if(!canvas.isConnected){VOICE.raf=0;return}
    let levels=new Array(n).fill(0);
    if(!VOICE.sim&&VOICE.analyser){
      VOICE.analyser.getByteTimeDomainData(buf);
      const step=Math.floor(buf.length/n);
      for(let i=0;i<n;i++){let peak=0;for(let k=0;k<step;k++){const v=Math.abs(buf[i*step+k]-128)/128;if(v>peak)peak=v}levels[i]=peak}
      VOICE.level=levels.reduce((a,b)=>a+b,0)/n;
    }else{
      const t=performance.now()/1000;
      const base=VOICE.recording?0.7:0.38;
      for(let i=0;i<n;i++)levels[i]=base*(0.4+0.6*Math.abs(Math.sin(t*5.2+i*0.55)))*(VOICE.recording?0.65+0.35*Math.sin(t*11+i*0.8):0.85+0.15*Math.sin(t*3+i));
      VOICE.level=levels.reduce((a,b)=>a+b,0)/n;
    }
    c.clearRect(0,0,w,h);
    const gap=2,bw=(w-(n-1)*gap)/n,mid=h/2,gold=VOICE.recording?'#ffe38a':'#e0b84a';
    for(let i=0;i<n;i++){
      const bh=Math.max(2,levels[i]*h*0.9);
      c.fillStyle=gold;c.globalAlpha=0.35+levels[i]*0.65;
      c.fillRect(i*(bw+gap),mid-bh/2,bw,bh);
    }
    c.globalAlpha=1;
    const meter=$('#vLevelFill');if(meter)meter.style.height=(Math.min(1,VOICE.level*1.8)*100).toFixed(1)+'%';
    VOICE.raf=requestAnimationFrame(loop);
  };
  if(VOICE.raf)cancelAnimationFrame(VOICE.raf);
  loop();
}
async function voiceStartLive(canvas){
  VOICE.sim=true;
  const insecure=!(window.isSecureContext);
  const badge=$('#vBadge'),hint=$('#vHint');
  try{
    if(insecure)throw new Error('insecure');
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
    VOICE.stream=stream;VOICE.sim=false;
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const src=ctx.createMediaStreamSource(stream);
    const an=ctx.createAnalyser();an.fftSize=256;src.connect(an);
    VOICE.ctx=ctx;VOICE.analyser=an;
    if(badge){badge.textContent='LIVE';badge.className='v-badge live'}
    if(hint)hint.textContent='Tap the microphone to record · speak a command';
  }catch(e){
    VOICE.sim=true;
    if(badge){badge.textContent='DEMO';badge.className='v-badge demo'}
    if(hint)hint.textContent=insecure?'Open via a local server (http://127.0.0.1) to use the real microphone.':'Showing a demo waveform — grant microphone access for live input.';
  }
  voiceDraw(canvas);
}
function voiceAddItem(url,dur,demo){
  const id='r'+Date.now();
  VOICE.items.unshift({id,url,dur,demo:!!demo,at:new Date()});
  voiceRenderList();
}
function voiceRenderList(){
  const box=$('#vList');if(!box)return;
  if(!VOICE.items.length){box.innerHTML='<div class="v-empty">No recordings yet</div>';return}
  box.innerHTML=VOICE.items.map(it=>`<div class="v-row" data-id="${it.id}"><button class="v-play" data-id="${it.id}" aria-label="Play">${it._p?'❚❚':'▶'}</button><div class="v-meta"><b>${it.demo?'Demo clip':'Recording'}</b><small>${it.at.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})} · ${it.dur?it.dur.toFixed(1)+'s':'—'}</small></div></div>`).join('');
}
function voicePlay(id){
  const it=VOICE.items.find(x=>x.id===id);if(!it)return;
  if(it.audio){if(!it.audio.paused){it.audio.pause();it._p=false;voiceRenderList();return}it.audio.currentTime=0;it.audio.play();it._p=true;voiceRenderList();return}
  if(it.url){
    const a=new Audio(it.url);it.audio=a;it._p=true;voiceRenderList();
    a.onended=()=>{it._p=false;voiceRenderList()};
    a.play().catch(()=>{it._p=false;voiceRenderList()});
    return;
  }
  /* simulated playback: short oscillator beep */
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type='sine';o.frequency.value=660;g.gain.value=0.08;o.connect(g);g.connect(ctx.destination);o.start();
    g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.35);o.stop(ctx.currentTime+0.4);
    it._p=true;voiceRenderList();setTimeout(()=>{it._p=false;voiceRenderList();ctx.close()},450);
  }catch(e){}
}
function voiceToggleRec(){
  const btn=$('#vMic'),lab=$('#vRecLab'),trans=$('#vTrans');
  if(VOICE.recording){
    VOICE.recording=false;if(btn)btn.classList.remove('rec');if(lab)lab.textContent='Tap to record';
    const started=VOICE._t0||performance.now();
    const dur=(performance.now()-started)/1000;
    if(!VOICE.sim&&VOICE.rec&&VOICE.rec.state==='recording'){
      VOICE.rec.onstop=()=>{const blob=new Blob(VOICE.chunks,{type:VOICE.rec.mimeType||'audio/webm'});voiceAddItem(URL.createObjectURL(blob),dur,false)};
      try{VOICE.rec.stop()}catch(e){voiceAddItem(null,dur,true)}
    }else voiceAddItem(null,dur,true);
    /* demo voice-command transcript */
    if(trans){
      const demos=['Send 1.50 INJ to Alice.','What’s my INJ balance?','Enable Cold Mode.','Show receive address.'];
      trans.classList.add('on');trans.querySelector('q').textContent=demos[VOICE.items.length%demos.length];
    }
    return;
  }
  VOICE.recording=true;VOICE._t0=performance.now();
  if(btn)btn.classList.add('rec');if(lab)lab.textContent='Recording… tap to stop';
  if(trans)trans.classList.remove('on');
  if(!VOICE.sim&&VOICE.stream){
    VOICE.chunks=[];
    try{
      const mime=MediaRecorder.isTypeSupported('audio/webm;codecs=opus')?'audio/webm;codecs=opus':(MediaRecorder.isTypeSupported('audio/webm')?'audio/webm':'');
      VOICE.rec=new MediaRecorder(VOICE.stream,mime?{mimeType:mime}:{});
      VOICE.rec.ondataavailable=e=>{if(e.data&&e.data.size)VOICE.chunks.push(e.data)};
      VOICE.rec.start();
    }catch(e){VOICE.rec=null}
  }
}
function renderVoice(p){
  voiceCleanup();
  const body=p.querySelector('.body');
  body.innerHTML=`<div class="voice-wrap">
    <div class="v-top"><span class="v-badge demo" id="vBadge">DEMO</span></div>
    <canvas id="vWave" width="280" height="72"></canvas>
    <div class="v-stage">
      <div class="v-level"><div id="vLevelFill"></div></div>
      <button class="v-mic" id="vMic" aria-label="Record"><svg viewBox="0 0 60 60">${MIC_GOLD}</svg></button>
    </div>
    <div class="v-reclab" id="vRecLab">Tap to record</div>
    <div class="v-hint" id="vHint">Preparing microphone…</div>
    <div class="v-trans" id="vTrans"><span>Voice command</span><q> </q></div>
    <div class="v-list" id="vList"><div class="v-empty">No recordings yet</div></div>
  </div>`;
  const canvas=$('#vWave',p);
  $('#vMic',p).onclick=voiceToggleRec;
  $('#vList',p).onclick=e=>{const b=e.target.closest('.v-play');if(b)voicePlay(b.dataset.id)};
  voiceStartLive(canvas);
  VOICE.unhooks.push(voiceCleanup);
}


const MSIG={phase:'pending'};
function msIco(kind){
  if(kind==='device')return `<span class="tok" style="background:linear-gradient(180deg,#4ac3ff,#0a62ff)"><svg viewBox="0 0 24 24" style="width:16px;height:16px" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M10 17.5h4"/></svg></span>`;
  if(kind==='phone')return `<span class="tok" style="background:linear-gradient(180deg,#5e6678,#2a2e3a)"><svg viewBox="0 0 24 24" style="width:16px;height:16px" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17.8h2"/></svg></span>`;
  return `<span class="tok" style="background:linear-gradient(180deg,#e2b84a,#8a5608)"><svg viewBox="0 0 24 24" style="width:16px;height:16px" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="3.2"/><path d="M11.4 11.4 19 19M16.2 19h2.8v-2.6"/></svg></span>`;
}
function msSt(k){return `<span class="ms-st ${k}">${k==='ok'?'Signed':k==='wait'?'Awaiting':k==='go'?'Executed':'Unused'}</span>`}
function renderMs(p){
  const done=MSIG.phase==='done', signing=MSIG.phase==='signing', rejected=MSIG.phase==='rejected';
  const n=done?2:1, deviceSt=done||signing?'ok':'wait', heading=rejected?'Rejected':done?'Executed':'Pending';
  const sub=rejected?'This device rejected the request.':done?'Broadcast · just now':'To inj1q8x…k4f9 · 2h ago';
  $('#msRoot',p).innerHTML=`
    <div class="ms-card"><div class="ms-row"><div class="l">FAMILY VAULT</div><span class="ms-pol">2 of 3</span></div>
      <div class="big"><sup>$</sup>1,812.64</div>
      <div class="d">inj1msig…7k2a · Injective</div></div>
    ${group([
      cell({left:msIco('device'),t:'This device',v:msSt(deviceSt)}),
      cell({left:msIco('phone'),t:'Alex’s iPhone',v:msSt('ok')}),
      cell({left:msIco('key'),t:'Backup key',v:msSt('off')})
    ],'Signers')}
    ${group([
      cell({left:tok('INJ',TOKC.INJ),t:'Send 12.50 INJ',s:sub,v:`<b>${n} / 2</b><small>${heading}</small>`})
    ], rejected?'Request':done?'Transaction':'Pending approval')}
    <div class="ms-prog"><div class="ms-bar"><i style="width:${rejected?50:(done?100:50)}%" class="${done?'done':rejected?'no':''}"></i></div>
      <div class="ms-prog-l">${rejected?'Rejected after 1 signature':done?'2 of 2 signatures · executed':signing?'Signing on this device…':'1 of 2 signatures collected'}</div></div>
    ${done||rejected?'<div class="ms-done">'+(rejected?'Request declined.':'✓ Executed on Injective')+'</div>':
      `<div class="ms-btns"><button class="btn ghost" id="msNo">Reject</button><button class="btn" id="msYes"${signing?' disabled':''}>${signing?'Signing…':'Approve'}</button></div>`}`;
  const body=$('.body',p);if(body)body.scrollTop=0;
  if(done||rejected||signing)return;
  $('#msYes',p).onclick=()=>alertBox({title:'Approve Transaction',msg:'Add this device’s signature to send 12.50 INJ to inj1q8x…k4f9? Alex’s iPhone has already signed (1 of 2).',
    buttons:[{t:'Cancel'},{t:'Sign',bold:1,fn:()=>{
      MSIG.phase='signing';renderMs(p);
      INJ.later(()=>{MSIG.phase='done';renderMs(p)},700);
    }}]});
  $('#msNo',p).onclick=()=>alertBox({title:'Reject Transaction',msg:'Decline this request? The existing signature from Alex’s iPhone will be discarded.',
    buttons:[{t:'Cancel'},{t:'Reject',cls:'red',fn:()=>{MSIG.phase='rejected';renderMs(p);}}]});
}

const APPS={
assets(){return {title:'Assets',body:`<div class="card"><div class="l">TOTAL BALANCE</div><div class="big"><sup>$</sup>1,812.64</div><div class="d"><b>▲ 2.14%</b> today · 128.4562 INJ</div><div style="height:46px"></div>${spark(SPARK)}</div>
   <div class="quick"><button data-go="send"><i><svg viewBox="12 12 36 36">${G.send}</svg></i>Send</button><button data-go="receive"><i><svg viewBox="12 12 36 36">${G.receive}</svg></i>Receive</button><button data-go="swap"><i><svg viewBox="12 12 36 36">${G.swap}</svg></i>Swap</button><button data-go="stake"><i><svg viewBox="12 12 36 36">${G.stake}</svg></i>Stake</button></div>
   ${group([
     cell({left:tok('INJ',TOKC.INJ),t:'Injective',s:'$9.71 <span class="up">▲2.1%</span>',v:'<b>128.4562</b><small>$1,247.31</small>',id:'t'}),
     cell({left:tok('USDT',TOKC.USDT),t:'Tether USD',s:'$1.00',v:'<b>420.00</b><small>$420.00</small>'}),
     cell({left:tok('ATOM',TOKC.ATOM),t:'Cosmos Hub',s:'$6.42 <span class="down">▼0.8%</span>',v:'<b>12.50</b><small>$80.25</small>'}),
     cell({left:tok('ETH',TOKC.ETH),t:'Ether (bridged)',s:'$3,102',v:'<b>0.0212</b><small>$65.76</small>'})],'Tokens')}<div style="height:16px"></div>`,
   mount(p){$$('[data-go]',p).forEach(b=>b.onclick=()=>openSub(b.dataset.go))}}},
send(x={}){return {title:'Send',body:`<div class="amt" id="sAmt">1.50<small>INJ</small></div><div class="center" style="color:var(--fg2);font-size:13px;margin-top:2px">≈ $14.57</div>
   ${group([
     cell({t:'To',right:`<input class="input" id="sTo" value="${x.to||'inj1q8x…k4f9'}">`}),
     cell({t:'Asset',v:'INJ',chev:1,tap:1}),
     cell({t:'Amount',right:'<input class="input" id="sIn" inputmode="decimal" value="1.50">'})],'Transfer','Network fee ≈ 0.00008 INJ · Injective Mainnet')}
   <div style="padding:20px 16px"><button class="btn" id="sGo">Review</button></div>`,
   mount(p){const inp=$('#sIn',p),amt=$('#sAmt',p);inp.oninput=()=>amt.firstChild.textContent=inp.value||'0';
     $('#sGo',p).onclick=()=>navPush(sendConfirm($('#sTo',p).value,inp.value||'0'))}}},
receive(){return {title:'Receive',body:`<div class="center" style="padding-top:14px"><div class="qr">${qrSVG(77123,150)}</div><div style="margin:12px 0 4px;font-weight:600">Injective · INJ</div><div class="addr">${ADDR}</div></div>
   <div style="padding:16px 24px;display:grid;gap:6px"><button class="btn small" id="rCopy">Copy Address</button><button class="btn small ghost" id="rPhone">Show on Phone</button></div>`,
   mount(p){$('#rCopy',p).onclick=()=>alertBox({title:'Address Copied',msg:'Paste it on your phone or share it with the sender.'});$('#rPhone',p).onclick=()=>alertBox({title:'Sent to Phone',msg:'The receive address is now open on Alex’s iPhone.'})}}},
history(){const tx=(ic,c,t,s,v,up)=>cell({left:`<span class="tok" style="background:${c}"><svg viewBox="12 12 36 36" style="width:18px;stroke:#fff;fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round">${ic}</svg></span>`,t,s,v:`<b class="${up?'up':''}">${v}</b>`});
  const S=G.send,R=G.receive,X=G.swap;return {title:'History',body:group([
   tx(S,TOKC.ETH.replace('#8fa5f5','#ffbe55').replace('#4b63d6','#ff7a00'),'Sent INJ','To inj1q8x…k4f9 · 10:24','−1.50',0),
   tx(R,'linear-gradient(180deg,#74e68f,#17b25a)','Received USDT','From inj1m3a…9d2e · 09:02','+25.00',1)],'Today')+group([
   tx(X,'linear-gradient(180deg,#ff86a6,#ee2f67)','Swapped INJ → USDT','Helix · 21:40','10 → 97.12',0),
   tx(G.stake,'linear-gradient(180deg,#cbe857,#52b43c)','Claimed Rewards','Everstake · 08:15','+0.2310',1)],'Yesterday')+group([
   tx(R,'linear-gradient(180deg,#74e68f,#17b25a)','Received INJ','From Exchange · Nov 28','+40.00',1),
   tx(S,'linear-gradient(180deg,#ffbe55,#ff7a00)','Sent ATOM','To inj1h7k…2c1a · Nov 26','−2.00',0)],'Earlier')+'<div style="height:16px"></div>'}},
swap(){return {title:'Swap',body:`<div id="swBox"></div><div id="swInfo"></div><div style="padding:16px"><button class="btn" id="swGo">Review Swap</button></div>`,
   mount(p){let flip=false;const draw=()=>{const a=flip?['USDT','97.12',TOKC.USDT]:['INJ','10.00',TOKC.INJ],b=flip?['INJ','10.00',TOKC.INJ]:['USDT','97.12',TOKC.USDT];
     $('#swBox',p).innerHTML=`<div class="swapbox"><div class="lab">From</div><div class="r"><span class="num">${a[1]}</span><span class="pill">${tok(a[0][0],a[2])}${a[0]}</span></div></div><div class="swapmid"><button id="swFlip"><svg viewBox="12 12 36 36">${G.swap.replace(/M15 24h28/,'M30 14v28')}</svg></button></div><div class="swapbox" style="margin-top:0"><div class="lab">To (estimated)</div><div class="r"><span class="num">${b[1]}</span><span class="pill">${tok(b[0][0],b[2])}${b[0]}</span></div></div>`;
     $('#swInfo',p).innerHTML=group([cell({t:'Rate',v:flip?'1 USDT = 0.1030 INJ':'1 INJ = 9.712 USDT'}),cell({t:'Price impact',v:'<span class="up">0.02%</span>'}),cell({t:'Route',v:'Helix · Astroport'})]);
     $('#swFlip',p).onclick=function(){flip=!flip;this.style.transform='rotate(180deg)';draw()}};draw();
     $('#swGo',p).onclick=()=>signAlert()}}},
stake(){const v=(n,c,a,cm)=>cell({left:`<span class="avatar" style="background:${c}">${n[0]}</span>`,t:n,s:`Commission ${cm}`,v:`<b class="up">${a}</b><small>APR</small>`,chev:1,tap:1});
  return {title:'Stake',body:`<div class="card" style="background:linear-gradient(150deg,#9be35f,#2fb35a 60%,#12915a);box-shadow:0 8px 20px -8px rgba(30,160,80,.6)"><div class="l">STAKED</div><div class="big">80.00 <span style="font-size:16px">INJ</span></div><div class="d">Rewards ready · <b>0.4127 INJ</b></div></div>
   <div style="padding:0 16px"><button class="btn small" id="stClaim">Claim Rewards</button></div>${group([
   v('Everstake','#6d7cff','14.8%','5%'),v('Figment','#ff9f43','14.5%','7%'),v('Allnodes','#2fb8c9','14.2%','8%'),v('Chorus One','#e0558e','13.9%','5%')],'Validators')}<div style="height:12px"></div>`,
   mount(p){$('#stClaim',p).onclick=()=>signAlert()}}},
nft(){const arts=[['#ff9a9e','#a18cd1'],['#84fab0','#2b8fe8'],['#fbc2eb','#6a4de0'],['#ffd86f','#fc6262'],['#5ee7df','#7b5fe0'],['#f6d365','#fda085']];
  const art=(c,i)=>`<svg viewBox="0 0 100 100" class="art" style="width:100%;display:block"><defs><linearGradient id="na${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#na${i})"/><circle cx="${30+i*7}" cy="${60-i*4}" r="${24+i*2}" fill="#fff" opacity=".22"/><path d="M0 ${78-i*3} Q30 ${58+i*3} 60 ${76-i*2} T100 ${68+i}V100H0z" fill="#fff" opacity=".3"/><circle cx="68" cy="28" r="9" fill="#fff" opacity=".7"/></svg>`;
  const names=['Ninja #0421','Orbit Key','Glow Pass','Nebula #88','Dusk Ticket','Amber #12'];
  return {title:'Collectibles',body:`<div class="nfts">${arts.map((c,i)=>`<div>${art(c,i)}<div class="cap">${names[i]}<small>Injective NFT</small></div></div>`).join('')}</div>`}},
contacts(){const BOOK=[
    ['A',['Alice Chen','Alex Wu']],
    ['B',['Bob Marley']],
    ['C',['Cleo']],
    ['D',['Dad']],
    ['E',['Eve Park']],
    ['H',['Helix Exchange']],
    ['M',['Maya Lin']],
    ['S',['Satoshi Desk']]
  ];
  const addr=n=>'inj1'+Math.abs([...n].reduce((a,ch)=>a*31+ch.charCodeAt(0)|0,7)).toString(36).padEnd(10,'q').slice(0,10)+'…'+n.length+'c4f';
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const present=new Set(BOOK.map(x=>x[0]));
  const tabs=letters.map(L=>`<button class="bk-tab ${present.has(L)?'has':''}" data-letter="${L}">${L}</button>`).join('');
  const secs=BOOK.map(([L,names])=>`<section class="bk-sec" id="bk-${L}"><div class="bk-letter">${L}</div>${names.map(n=>`<button class="bk-row" data-id="${n}"><span class="bk-name">${n}</span><span class="bk-addr">${addr(n)}</span></button>`).join('')}</section>`).join('');
  return {title:'Address Book',cls:'book-page',body:`<div class="book-wrap"><div class="book-sheet">${secs}<div class="bk-foot">16 contacts · written on this device</div></div><nav class="book-tabs" aria-label="Index">${tabs}</nav></div>`,
   mount(p){
     const sheet=$('.book-sheet',p);
     $$('.bk-tab',p).forEach(t=>t.onclick=()=>{const s=$(`#bk-${t.dataset.letter}`,p);if(!s)return;sheet.scrollTo({top:s.offsetTop-8,behavior:'smooth'});$$('.bk-tab',p).forEach(x=>x.classList.toggle('on',x===t))});
     $$('.bk-row',p).forEach(r=>r.onclick=()=>openSub('send',{to:r.dataset.id+' · inj1…'}));
   }}},
pair(){return {title:'Phone',body:`<div class="center" style="padding:18px 0 4px"><div class="pair-art done" style="height:104px;margin:0"><div class="dev" style="top:4px;left:78px;width:60px;height:96px"><img src="assets/logo.svg" width="30"></div><div class="ph" style="top:4px;right:78px;width:46px;height:96px"></div><div class="link" style="left:140px;right:126px;top:50px"></div></div></div>
   ${group([cell({left:mini('phone','#62e5d6','#0fa7b4'),t:'Alex’s iPhone',s:'Connected · Bluetooth LE',right:'<span class="ok-dot"><svg viewBox="0 0 10 10"><path d="M1.5 5.3 4 7.8 8.6 2.4"/></svg></span>'}),cell({t:'Signal',v:'−52 dBm'}),cell({t:'Last sync',v:'Just now'})],'Paired Phone')}
   ${group([cell({t:'Pair New Phone…',tc:'var(--tint)',tap:1,id:'pn'}),cell({t:'Unpair',tc:'var(--red)',tap:1,id:'un'})],'', 'Transactions are always approved on your phone.')}`,
   mount(p){$('[data-id=un]',p).onclick=()=>alertBox({title:'Unpair “Alex’s iPhone”?',msg:'You will need to pair again to sign transactions.',buttons:[{t:'Cancel'},{t:'Unpair',cls:'red',bold:1}]});
     $('[data-id=pn]',p).onclick=()=>alertBox({title:'Ready to Pair',msg:'Open INJ Pass Pro on a new phone and scan the code from Settings → Activation.'})}}},
security(){const sw=(on,id)=>`<div class="switch ${on?'on':''}" data-sw="${id}"></div>`;
  return {title:'Security',body:group([cell({left:mini('security','#555c72','#1c2030'),t:'Require PIN',right:sw(1,'pin')}),cell({t:'Auto-Lock',v:'30 seconds',chev:1,tap:1}),cell({t:'Change PIN',chev:1,tap:1,id:'chg'}),cell({t:'Hide Balances on Lock',right:sw(0,'hide')})],'Device','Private keys never leave your phone. This device can only display data and relay signing requests.')+group([cell({t:'Erase Device',tc:'var(--red)',tap:1,id:'er'})],'Danger Zone')+'<div style="height:12px"></div>',
   mount(p){$$('.switch',p).forEach(s=>s.onclick=()=>s.classList.toggle('on'));
     $('[data-id=chg]',p).onclick=()=>navPush(pinOptionsPage({setup:false,push:navPush,done:()=>{appNav.back();appNav.back();alertBox({title:'PIN Updated'})}}));
     $('[data-id=er]',p).onclick=()=>alertBox({title:'Erase Device?',msg:'This removes the pairing and PIN from this device. Your wallet stays safe on your phone.',buttons:[{t:'Cancel'},{t:'Erase',cls:'red',bold:1,fn:()=>{INJ.closeApp();store.set('activated','0');INJ.state.activated=false}}]})}}},
network(){let h=118204331,iv;return {title:'Network',body:group([cell({left:mini('network','#93a4ff','#4a5de0'),t:'Injective Mainnet',s:'injective-1',right:'<span class="up" style="font-size:13px">● Synced</span>'}),cell({t:'Block Height',v:'<span id="nBlk">#'+h.toLocaleString('en-US')+'</span>'}),cell({t:'Gas Price',v:'0.16 Gwei'}),cell({t:'Latency',v:'128 ms'})],'Chain')+group([cell({left:mini('wifi','#4fc3ff','#1a7ae6'),t:'Wi-Fi',v:'Home-5G',chev:1,tap:1}),cell({t:'IP Address',v:'192.168.1.42'}),cell({t:'Signal',v:'Excellent'})],'Connection')+'<div style="height:12px"></div>',
   mount(p){iv=setInterval(()=>{h++;const e=$('#nBlk',p);if(e)e.textContent='#'+h.toLocaleString('en-US')},700)},unmount(){clearInterval(iv)}}},
about(){return {title:'About',body:`<div class="center" style="padding:18px 0 0"><img src="assets/logo.svg" width="64" style="filter:drop-shadow(0 4px 10px rgba(10,100,255,.3))"><div style="font-size:19px;font-weight:300;margin-top:8px">INJ <b style="font-weight:600">Pass Pro</b> OS</div><div style="font-size:12px;color:var(--fg2)">Version 0.2.0 (development preview)</div></div>${group([cell({t:'Model',v:'T5AI-Board'}),cell({t:'Display',v:'3.5″ 320×480'}),cell({t:'Driver / Touch',v:'ILI9488 / GT1151'}),cell({t:'Memory',v:'16 MB PSRAM'}),cell({t:'Serial',v:'Unavailable in browser'})],'Device')+group([cell({t:'Legal',chev:1,tap:1,id:'legal'}),cell({t:'Open-source Licenses',chev:1,tap:1,id:'licenses'})]) }<div style="height:12px"></div>`,mount(p){$('[data-id=legal]',p).onclick=()=>navPush({title:'Legal',body:'<div class="wallet-app-content"><h2>Development preview</h2><p>This software has not been audited as a production wallet. Source and license terms are available in the project repository.</p></div>'});$('[data-id=licenses]',p).onclick=()=>navPush({title:'Open-source Licenses',body:'<div class="wallet-app-content"><h2>Third-party notices</h2><p>Cryptography: scure and noble (MIT). QR generation: Kazuhiko Arase (MIT). Firmware UI: LVGL and Project Nayuki (MIT), TuyaOpen (Apache-2.0).</p><a href="THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener">Read full browser notices ↗</a></div>'});}}},
pay(){return {title:'Pay',body:`<div class="payhead"><div><div style="font-size:11px;opacity:.85;letter-spacing:.4px">COFFEE LAB</div><div class="amt2">4.80 USDT</div></div><svg viewBox="12 12 36 36" style="width:34px;stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;opacity:.9">${G.pay}</svg></div>
   <div class="ripple" style="height:170px;margin-top:6px"><i></i><i></i><i></i><div class="core"><svg viewBox="12 12 36 36">${G.pay}</svg></div></div>
   <div class="center" style="font-weight:600;margin-top:-8px">Hold near the reader</div><div class="center" style="font-size:12px;color:var(--fg2);margin:3px 0 12px">Approve the payment on your phone</div>
   <div style="padding:0 20px;display:grid;gap:4px"><button class="btn small" id="pQr">Show QR Instead</button><button class="btn small ghost" id="pX" style="color:var(--red)">Cancel Payment</button></div>`,
   mount(p){$('#pQr',p).onclick=()=>navPush({title:'Pay QR',body:`<div class="center" style="padding-top:18px"><div class="qr">${qrSVG(4800,170)}</div><div class="amt" style="font-size:32px">4.80<small>USDT</small></div><div style="color:var(--fg2);font-size:13px;margin-top:4px">Coffee Lab · Expires in 04:59</div></div>`});$('#pX',p).onclick=()=>INJ.closeApp()}}},
scan(){return {title:'Scan',cls:'dark',body:`<div class="scanner" style="height:416px"><div class="cam"></div><div class="frame"><i></i><i></i><i></i><i></i><div class="line"></div></div><div class="hint">Align a QR code within the frame</div></div>`,
   mount(p){p.querySelector('.scanner').onclick=()=>{alertBox({title:'Payment Request',msg:'Send 2.00 INJ to inj1h7k…2c1a',buttons:[{t:'Cancel'},{t:'Review',bold:1,fn:()=>openSub('send',{to:'inj1h7k…2c1a'})}]})}}}},
nfc(){return {title:'NFC',body:`<div class="ripple" style="height:170px"><i></i><i></i><i></i><div class="core"><svg viewBox="12 12 36 36">${G.nfc}</svg></div></div><div class="center" style="font-weight:600;margin-top:-6px">Tap your phone</div><div class="center" style="font-size:12px;color:var(--fg2);margin:3px 24px 4px">Hold the back of your phone against this device to continue there.</div>${group([cell({left:mini('nfc','#bd86ff','#6a34da'),t:'NFC',right:'<div class="switch on" id="nSw"></div>'}),cell({t:'Tap to Open Wallet',chev:1,tap:1}),cell({t:'Tap to Pay',chev:1,tap:1})])}`,
   mount(p){$('#nSw',p).onclick=function(){this.classList.toggle('on')}}}},
snow(){return {title:'Snowflake',cls:'snow-page',body:`<div id="coldRoot"></div>`,mount(p){renderCold(p)}}},
voice(){return {title:'Voice',cls:'voice-page dark',body:'',mount(p){renderVoice(p)},unmount(){voiceCleanup()}}},
multisig(){return {title:'Multisig',cls:'ms-page',body:'<div id="msRoot"></div>',mount(p){MSIG.phase='pending';renderMs(p)}}},
settings(){
  return {title:'Settings',body:`<div style="height:18px"></div><div class="segc settings-seg"><button data-t="light" class="${INJ.state.theme==='light'?'on':''}">Light</button><button data-t="dark" class="${INJ.state.theme==='dark'?'on':''}">Dark</button></div>
   ${group([cell({left:mini('sun','#ffd84a','#ff9f0a'),t:'Brightness',right:'<input type="range" id="brt" value="75" style="--p:75%;width:96px;flex:none">'}),cell({left:mini('wifi','#4fc3ff','#1a7ae6'),t:'Wi-Fi',v:'Driver pending',chev:1,tap:1,id:'wifi'}),cell({left:mini('globe','#93a4ff','#4a5de0'),t:'Language',v:LANGUAGES.find(item=>item.k===INJ.state.lang).t,chev:1,tap:1})],'General')}
   ${group([cell({left:mini('refresh','#74e68f','#17b25a'),t:'Software Update',v:'Development',chev:1,tap:1}),cell({left:mini('about','#d3d5dc','#8f93a0'),t:'About',chev:1,tap:1,id:'ab'})],'System')}
   ${group([cell({t:'Restart',tc:'var(--tint)',tap:1,id:'rs'}),cell({t:'Lock Device',tc:'var(--red)',tap:1,id:'ra'})])}<div style="height:14px"></div>`,
   mount(p){$$('.settings-seg button',p).forEach(b=>b.onclick=()=>INJ.setTheme(b.dataset.t));
     $$('.switch',p).forEach(s=>s.onclick=()=>s.classList.toggle('on'));
     const r=$('#brt',p);r.oninput=()=>{r.style.setProperty('--p',r.value+'%');screen.style.filter=`brightness(${.55+r.value/222})`};
     $('[data-id=wifi]',p).onclick=()=>openSub('network');
     $('[data-id=ab]',p).onclick=()=>openSub('about');
     $('[data-id=rs]',p).onclick=()=>alertBox({title:'Restart INJ Pass Pro?',buttons:[{t:'Cancel'},{t:'Restart',bold:1,fn:()=>INJ.boot()}]});
     $('[data-id=ra]',p).onclick=()=>INJ.showLock?.();}}}

};
function sendConfirm(to,amt){
  return {title:'Confirm',body:`<div class="amt" style="margin-top:20px">${amt}<small>INJ</small></div><div id="cBody">${group([cell({t:'To',v:to}),cell({t:'Network',v:'Injective Mainnet'}),cell({t:'Fee',v:'0.00008 INJ'}),cell({t:'Total',v:'<b>'+(parseFloat(amt||0)+0.00008).toFixed(5)+' INJ</b>'})])}<div style="padding:20px 16px"><button class="btn" id="cGo">Send to Phone for Signing</button></div></div>`,
   mount(p){const go=$('#cGo',p);go.onclick=()=>{go.classList.add('off');go.innerHTML='<span class="spin" style="display:inline-block;vertical-align:-2px;margin-right:8px"></span>Waiting for phone…';
     INJ.later(()=>{$('#cBody',p).innerHTML=`<div class="center" style="padding-top:14px"><div class="bigcheck" style="width:64px;height:64px"><svg viewBox="0 0 40 40" style="width:30px"><path d="M9 21l8 8 15-17"/></svg></div><div style="font-weight:600;margin-top:12px">Signed &amp; Sent</div><div style="font-size:12px;color:var(--fg2);margin-top:2px">Tx 8F2A…91C0 · confirmed in 1 block</div></div><div style="padding:22px 16px"><button class="btn" id="cDone">Done</button></div>`;$('#cDone',p).onclick=()=>INJ.closeApp()},1700)}}};
}
/* ================= misc / wiring ================= */
function resetAll(){homeSort.reset();appNav?.clear();if(setupNav)setupNav.clear();layers.app.innerHTML='';layers.app.classList.remove('on');layers.home.innerHTML='';layers.home.classList.remove('away');layers.setup.innerHTML='';layers.setup.style.opacity='';$('#alerts').innerHTML='';screen.style.filter='';appNav=null;layers.boot.innerHTML=''}
INJ.goHome=function(){
  if(layers.boot.style.display==='block'||layers.setup.style.display==='block')return;
  if(appNav)INJ.closeApp();
};
$('#homeBar').addEventListener('click',INJ.goHome);
// swipe up from the bottom edge = home
(function(){let y0=null;const bar=$('#homeBar');bar.addEventListener('pointerdown',e=>{y0=e.clientY;bar.setPointerCapture(e.pointerId)});bar.addEventListener('pointerup',e=>{if(y0!=null&&y0-e.clientY>20*scaleNow())INJ.goHome();y0=null})})();
$('#segTheme').addEventListener('click',e=>{const b=e.target.closest('button');if(b)INJ.setTheme(b.dataset.themeSet)});
$('#segScale').addEventListener('click',e=>{const b=e.target.closest('button');if(b)INJ.setScale(b.dataset.scale)});
$('#bReplay').onclick=()=>INJ.boot();
$('#bAct').onclick=()=>INJ.showSetup();
$('#bHome').onclick=()=>INJ.showHome(true);
$('#bLock').onclick=()=>INJ.showLock?.();
$('#bReset').onclick=()=>INJ.boot();
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='h'||e.key==='H'||e.key==='Escape')INJ.goHome();if(e.key==='l'||e.key==='L')INJ.setTheme(INJ.state.theme==='light'?'dark':'light')});
window.addEventListener('resize',()=>{if(INJ.state.scale==='fit')INJ.setScale('fit')});

INJ.setupAPI={axPage,push:page=>setupNav.push(page),show:page=>{
 INJ.clearTimers();if(setupNav)setupNav.clear();resetAll();showLayer('setup');setStatus(false);sbSetup(false);
 setStatus(!!page.cls?.includes('dark'));setupNav=new Nav(layers.setup,page.onRootBack);return setupNav.push(page);
}};
INJ.pushAppPage=page=>navPush(page);
INJ.registerApp=(id,factory)=>{APPS[id]=factory};
INJ.decorateApps=decorate=>{for(const id of Object.keys(APPS))APPS[id]=decorate(id,APPS[id]);};
/* init */
injectDefs();

const q=new URLSearchParams(location.search);
if(q.get('bare')!==null)document.body.classList.add('bare');
INJ.setTheme(q.get('theme')||INJ.state.theme);
INJ.setScale(q.get('scale')||INJ.state.scale);
// Existing wallet activation is derived by the lifecycle module; URL flags never erase it.
if(q.get('lang'))INJ.setLang(q.get('lang'));
tick();setInterval(tick,15000);if(COLD.on)applyColdBar(true);
const start=q.get('screen');
if(start==='boot')INJ.boot(q.get('freeze')?{freeze:parseFloat(q.get('freeze'))}:{});
else if(start==='setup')INJ.showSetup();
else if(start==='home'){INJ.showHome(false)}
else if(start==='lock'){INJ.pendingLock=true;showLayer('setup')}
else INJ.boot();
})();
