/* INJ Pass Pro OS — skeuomorphic home icons (original artwork, iOS 6-era richness, no Apple assets).
   Light source: top-left. Every icon is a small material scene inside a common rounded-square tile.
   Exposes window.INJ_ICON_DEFS (shared <defs>) and window.INJ_ICONS (id -> inner SVG, 60x60). */
(function(){
'use strict';
function squircle(n,N,r,c){let d='';for(let i=0;i<N;i++){const t=2*Math.PI*i/N,co=Math.cos(t),si=Math.sin(t);const x=c+r*Math.sign(co)*Math.abs(co)**(2/n),y=c+r*Math.sign(si)*Math.abs(si)**(2/n);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return d+'Z'}
const SQ=squircle(5,72,30,30);
const f=n=>(+n).toFixed(2);

/* ---------- defs helpers ---------- */
const lin=(id,stops,x1=0,y1=0,x2=0,y2=1)=>`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;
const rad=(id,stops,cx=.5,cy=.5,r=.5)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</radialGradient>`;
const grain=(id,freq,seed,rgb,amp,bias,oct=3)=>`<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 ${rgb[0]}  0 0 0 0 ${rgb[1]}  0 0 0 0 ${rgb[2]}  0 0 0 ${amp} ${bias}" result="d"/><feComposite in="d" in2="SourceAlpha" operator="in" result="dd"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dd"/></feMerge></filter>`;
const brush=(id,c,amp,bias,seed)=>`<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.95" numOctaves="2" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 ${c}  0 0 0 0 ${c}  0 0 0 0 ${c}  0 0 0 ${amp} ${bias}" result="d"/><feComposite in="d" in2="SourceAlpha" operator="in" result="dd"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dd"/></feMerge></filter>`;
const shadow=(id,dx,dy,sd,op)=>`<filter id="${id}" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${sd}" flood-color="#000" flood-opacity="${op}"/></filter>`;

const DEFS=[
  /* tile finish */
  lin('k-gloss',[[0,'#fff',.62],[.7,'#fff',.14],[1,'#fff',.04]]),
  lin('k-bot',[[0,'#000',0],[1,'#000',.32]]),
  lin('k-edge',[[0,'#fff',.95],[.35,'#fff',.2],[.65,'#000',.12],[1,'#000',.55]],0,0,1,1),
  /* materials */
  lin('k-felt-blue',[[0,'#78acec'],[1,'#2a58a6']]),
  lin('k-felt-orange',[[0,'#ffc067'],[1,'#e8680a']]),
  lin('k-felt-green',[[0,'#7fd89a'],[1,'#1b8048']]),
  lin('k-felt-lime',[[0,'#79b15a'],[1,'#235f2c']]),
  lin('k-enamel-pink',[[0,'#ff9db9'],[1,'#d1275e']]),
  lin('k-violet',[[0,'#cba0ff'],[1,'#6428d4']]),
  rad('k-navy',[[0,'#34509a'],[.6,'#12214e'],[1,'#050a1c']],.4,.3,.9),
  lin('k-teal',[[0,'#3d9aa6'],[1,'#0f3c48']]),
  lin('k-felt-wine',[[0,'#d46a86'],[1,'#6a1438']]),
  rad('k-obsidian',[[0,'#3a3d46'],[.38,'#14161c'],[1,'#000']],.32,.26,.95),
  rad('k-wax-gold',[[0,'#fff6c4'],[.4,'#e2b84a'],[1,'#8a5608']],.36,.3,.8),
  lin('k-slate',[[0,'#68789a'],[1,'#273049']]),
  rad('k-velvet',[[0,'#f0505a'],[.55,'#b81826'],[1,'#52060e']],.38,.3,.95),
  lin('k-leather-dark',[[0,'#46444c'],[1,'#17161b']]),
  lin('k-leather-red',[[0,'#f0584a'],[1,'#8d1a14']]),
  lin('k-leather-brown',[[0,'#b4703f'],[.55,'#7e4824'],[1,'#4a2610']]),
  lin('k-leather-flap',[[0,'#c98450'],[1,'#8a5128']]),
  lin('k-wood',[[0,'#a9763f'],[.5,'#7b4c25'],[1,'#432611']]),
  lin('k-paper',[[0,'#fffef6'],[1,'#ecdfbf']]),
  lin('k-flap',[[0,'#fffdf2'],[1,'#e2d3ac']]),
  rad('k-wax',[[0,'#ff7b6a'],[.5,'#d11d12'],[1,'#7c0a05']],.36,.3,.8),
  lin('k-brass',[[0,'#fff2b8'],[.28,'#e6b948'],[.55,'#9d6b14'],[.8,'#e2bd5a'],[1,'#a67418']],0.1,0,0.9,1),
  lin('k-brass-ring',[[0,'#ffeaa0'],[.5,'#b98420'],[1,'#fff0b4']],0,0,1,1),
  rad('k-enamel',[[0,'#fffefa'],[.8,'#f1ead6'],[1,'#d8cfb4']],.45,.4,.7),
  rad('k-coin-g',[[0,'#fff4b8'],[.35,'#f2c744'],[.75,'#c98d14'],[1,'#8a5604']],.35,.3,.85),
  rad('k-coin-s',[[0,'#fff'],[.35,'#e0e4ea'],[.75,'#9aa1ad'],[1,'#5b616c']],.35,.3,.85),
  lin('k-coin-g-side',[[0,'#6e4304'],[.22,'#e4b320'],[.5,'#fff0a0'],[.78,'#d49c18'],[1,'#5e3803']],0,0,1,0),
  lin('k-coin-s-side',[[0,'#4c525c'],[.22,'#b4bac4'],[.5,'#fff'],[.78,'#a2a9b4'],[1,'#3e434c']],0,0,1,0),
  rad('k-glass',[[0,'#d7edff'],[.3,'#6db3f2'],[.7,'#1f5fcb'],[1,'#0a2a78']],.36,.3,.8),
  rad('k-lens',[[0,'#5d6fd0'],[.45,'#1b2166'],[1,'#05061f']],.4,.35,.75),
  lin('k-steel-dk',[[0,'#7a808a'],[.5,'#3c4048'],[1,'#1e2024']],0,0,0,1),
  lin('k-chrome',[[0,'#ffffff'],[.3,'#c2c8d2'],[.55,'#6a707c'],[.78,'#c8ced8'],[1,'#f4f6fa']],0,0,1,1),
  lin('k-chrome-v',[[0,'#fff'],[.35,'#cdd2db'],[.6,'#7b818d'],[1,'#d9dde4']],0,0,0,1),
  lin('k-card',[[0,'#fbfcfe'],[.5,'#d2d8e2'],[1,'#9aa3b4']],0,0,1,1),
  lin('k-orange-arrow',[[0,'#ffd391'],[.45,'#ff9b2f'],[1,'#df5a08']]),
  lin('k-green-arrow',[[0,'#8ef0a8'],[1,'#13914b']]),
  lin('k-hilite',[[0,'#fff',.55],[1,'#fff',0]],0,0,1,1),
  /* patterns */
  `<pattern id="k-mesh" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="2.2" fill="#7e8490"/><path d="M0 1.1H2.2M1.1 0V2.2" stroke="#1a1c22" stroke-width=".75"/></pattern>`,
  `<pattern id="k-woodgrain" width="60" height="7" patternUnits="userSpaceOnUse"><path d="M0 1.5C15 0 25 3 40 1.6S55 0.6 60 1.6M0 5C12 6.3 28 3.6 42 5.2S54 6 60 5" fill="none" stroke="#2a1608" stroke-opacity=".28" stroke-width=".6"/></pattern>`,
  `<pattern id="k-stars" width="23" height="19" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r=".55" fill="#fff" opacity=".8"/><circle cx="15" cy="12" r=".4" fill="#cfe0ff" opacity=".7"/><circle cx="20" cy="3" r=".35" fill="#fff" opacity=".6"/><circle cx="9" cy="16" r=".3" fill="#fff" opacity=".5"/></pattern>`,
  /* filters */
  grain('k-leather',0.75,2,[0.1,0.05,0.02],1.15,-0.28),
  grain('k-felt',1.3,4,[0,0,0],1.0,-0.3,2),
  grain('k-velvet-f',1.8,6,[0.2,0,0],0.9,-0.22,2),
  grain('k-paper-f',1.1,9,[0.35,0.25,0.1],0.7,-0.2,3),
  grain('k-frost',1.15,14,[0.75,0.88,1.0],0.55,-0.18,2),
  brush('k-brush-w',1,1.25,-0.5,5),
  brush('k-brush-d',0,1.15,-0.42,8),
  shadow('k-sh-s',0.3,0.7,0.55,0.5),
  shadow('k-sh',0.5,1.1,0.9,0.55),
  shadow('k-sh-l',0.8,1.8,1.4,0.6)
].join('');

/* ---------- reusable pieces ---------- */
const bg=(fill,filt)=>`<rect width="60" height="60" fill="url(#${fill})"${filt?` filter="url(#${filt})"`:''}/>`;
function coin(cx,cy,r,kind){
  const g=kind==='gold';
  const rim=g?'#8a5604':'#59606b', hi=g?'#fff4b8':'#fff';
  return `<g filter="url(#k-sh-s)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#k-coin-${g?'g':'s'})"/>`
   +`<circle cx="${cx}" cy="${cy}" r="${r-.35}" fill="none" stroke="${rim}" stroke-width=".6" stroke-opacity=".8"/>`
   +`<circle cx="${cx}" cy="${cy}" r="${f(r*.74)}" fill="none" stroke="${rim}" stroke-width=".5" stroke-opacity=".55"/>`
   +`<circle cx="${cx}" cy="${cy}" r="${r-.9}" fill="none" stroke="${rim}" stroke-width=".7" stroke-opacity=".28" stroke-dasharray=".5 .55"/>`
   +`<path d="M${f(cx-r*.68)} ${f(cy-r*.25)}A${f(r*.72)} ${f(r*.72)} 0 0 1 ${f(cx+r*.12)} ${f(cy-r*.7)}" fill="none" stroke="${hi}" stroke-opacity=".85" stroke-width=".9" stroke-linecap="round"/></g>`;
}
function stack(cx,baseY,n,rx,ry,th,kind){
  const g=kind==='gold',rim=g?'#8a5604':'#59606b';
  let s='';
  for(let i=0;i<n;i++){
    const y=baseY-i*th;
    s+=`<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#k-coin-${g?'g':'s'}-side)"/>`
     +`<rect x="${cx-rx}" y="${y-th}" width="${2*rx}" height="${th}" fill="url(#k-coin-${g?'g':'s'}-side)"/>`
     +`<path d="M${cx-rx} ${y}a${rx} ${ry} 0 0 0 ${2*rx} 0" fill="none" stroke="${rim}" stroke-opacity=".55" stroke-width=".45"/>`
     +`<ellipse cx="${cx}" cy="${y-th}" rx="${rx}" ry="${ry}" fill="url(#k-coin-${g?'g':'s'})" stroke="${rim}" stroke-opacity=".7" stroke-width=".45"/>`;
  }
  const top=baseY-(n-1)*th-th;
  s+=`<ellipse cx="${cx}" cy="${top}" rx="${f(rx*.66)}" ry="${f(ry*.66)}" fill="none" stroke="${rim}" stroke-opacity=".5" stroke-width=".45"/>`;
  return `<g filter="url(#k-sh)">${s}</g>`;
}
function seal(cx,cy,r,kind){
  let d='';const N=64;
  for(let i=0;i<N;i++){const t=i/N*Math.PI*2,rr=r*(1+.075*Math.sin(t*7+.6)+.03*Math.sin(t*3));d+=(i?'L':'M')+f(cx+rr*Math.cos(t))+' '+f(cy+rr*Math.sin(t))}
  if(kind==='empty'){
    return `<g><ellipse cx="${cx}" cy="${f(cy+.4)}" rx="${f(r*.98)}" ry="${f(r*.92)}" fill="#000" fill-opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${f(r*.92)}" fill="none" stroke="#8a7040" stroke-opacity=".7" stroke-width=".7" stroke-dasharray="1.3 1"/><circle cx="${cx}" cy="${cy}" r="${f(r*.62)}" fill="none" stroke="#c4a060" stroke-opacity=".45" stroke-width=".45"/></g>`;
  }
  const gold=kind==='gold';
  const fill=gold?'k-wax-gold':'k-wax';
  const dk=gold?'#6c4608':'#6c0a05', lt=gold?'#ffe9a0':'#ff9a8a', mk=gold?'#ffe9b0':'#ffb4a8', st=gold?'#5e3c06':'#5e0804';
  return `<g filter="url(#k-sh)"><path d="${d}Z" fill="url(#${fill})"/><circle cx="${cx}" cy="${cy}" r="${f(r*.66)}" fill="none" stroke="${dk}" stroke-opacity=".55" stroke-width=".7"/><circle cx="${cx}" cy="${f(cy+.6)}" r="${f(r*.66)}" fill="none" stroke="${lt}" stroke-opacity=".45" stroke-width=".5"/>`
   +`<path d="M${f(cx-r*.28)} ${f(cy+r*.12)}L${f(cx+r*.34)} ${f(cy-r*.1)}L${f(cx-r*.02)} ${f(cy+r*.36)}Z" fill="${mk}" fill-opacity=".55" stroke="${st}" stroke-opacity=".5" stroke-width=".4"/>`
   +`<ellipse cx="${f(cx-r*.38)}" cy="${f(cy-r*.42)}" rx="${f(r*.3)}" ry="${f(r*.16)}" transform="rotate(-35 ${f(cx-r*.38)} ${f(cy-r*.42)})" fill="#fff" fill-opacity=".5"/></g>`;
}
const stitch=(d,col='#f6dca0',dash='1.5 1.2',w='.6')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
const rot=(deg,cx,cy,inner)=>`<g transform="rotate(${deg} ${cx} ${cy})">${inner}</g>`;

/* ---------- the icon scenes ---------- */
const I={};

I.assets=
 bg('k-felt-blue','k-felt')
 +coin(23,20,6.8,'gold')+coin(35.5,17.6,6.8,'gold')+coin(44,23,5.6,'silver')
 +`<g filter="url(#k-sh-l)"><rect x="9" y="23" width="42" height="27" rx="5.5" fill="url(#k-leather-brown)" filter="url(#k-leather)"/></g>`
 +`<rect x="9" y="23" width="42" height="27" rx="5.5" fill="none" stroke="#2c1608" stroke-opacity=".6" stroke-width=".6"/>`
 +stitch('M13 25.8H47a3 3 0 0 1 3 3V45a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V28.8a3 3 0 0 1 3-3Z'.replace('Z',''),'#f3d79a','1.4 1.1','.55')
 +`<path d="M9 28.5Q9 23 14.5 23H45.5Q51 23 51 28.5V35Q30 42.5 9 35Z" fill="url(#k-leather-flap)" filter="url(#k-leather)"/>`
 +`<path d="M9 28.5Q9 23 14.5 23H45.5Q51 23 51 28.5V35Q30 42.5 9 35Z" fill="none" stroke="#2c1608" stroke-opacity=".55" stroke-width=".6"/>`
 +stitch('M12.5 32.8Q30 39.4 47.5 32.8','#f6dfa8','1.4 1.1','.55')
 +`<path d="M9.5 29Q9.8 23.6 14.8 23.5H30" fill="none" stroke="#ffe2b8" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/>`
 +`<g filter="url(#k-sh-s)"><rect x="26.5" y="31" width="7" height="11" rx="1.6" fill="#5a3016" stroke="#2c1608" stroke-opacity=".5" stroke-width=".5"/></g>`
 +`<circle cx="30" cy="40.4" r="2.5" fill="url(#k-coin-g)" stroke="#8a5604" stroke-width=".5"/><circle cx="29.3" cy="39.7" r=".8" fill="#fff" fill-opacity=".8"/>`;

I.send=
 bg('k-felt-orange','k-felt')
 +rot(-7,30,31,
   `<g filter="url(#k-sh-l)"><rect x="8.5" y="16.5" width="43" height="29" rx="2.6" fill="url(#k-paper)" filter="url(#k-paper-f)"/></g>`
   +`<rect x="10.2" y="18.2" width="39.6" height="25.6" rx="1.8" fill="none" stroke="#d6362c" stroke-width="1.4" stroke-dasharray="3.2 3.2"/>`
   +`<rect x="10.2" y="18.2" width="39.6" height="25.6" rx="1.8" fill="none" stroke="#2d58b8" stroke-width="1.4" stroke-dasharray="3.2 3.2" stroke-dashoffset="3.2"/>`
   +`<path d="M9 44.5L25 31.5M51 44.5L35 31.5" stroke="#9c8a5c" stroke-opacity=".55" stroke-width=".5" fill="none"/>`
   +`<path d="M9.4 17.4L30 33.4 50.6 17.4Z" fill="url(#k-flap)" stroke="#a89668" stroke-opacity=".7" stroke-width=".55" stroke-linejoin="round" filter="url(#k-sh-s)"/>`
   +`<path d="M12 19.6L30 33 40 25" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".8" stroke-linecap="round"/>`
   +seal(30,33,6.2))
 +`<g filter="url(#k-sh)" aria-label="Outgoing arrow"><path d="M38 34V22H32L41 12L50 22H44V34Z" fill="url(#k-orange-arrow)" stroke="#984006" stroke-width=".65" stroke-linejoin="round"/><path d="M35 21L41 14L47 21M39.3 23V31.5" fill="none" stroke="#fff3d2" stroke-opacity=".8" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/></g>`
 ;

I.receive=
 bg('k-felt-green','k-felt')
 +`<path d="M13 24H47L51.5 39H8.5Z" fill="url(#k-steel-dk)"/>`
 +`<path d="M13 24H47" stroke="#fff" stroke-opacity=".35" stroke-width=".6"/>`
 +rot(4,30,28,
   `<g filter="url(#k-sh)"><rect x="15.5" y="11.5" width="29" height="25" rx="2" fill="url(#k-paper)" filter="url(#k-paper-f)"/></g>`
   +`<path d="M15.8 12.4L30 24.8 44.2 12.4" fill="none" stroke="#a89668" stroke-opacity=".8" stroke-width=".6" stroke-linejoin="round"/>`
   +`<g filter="url(#k-sh-s)"><rect x="28.3" y="14.6" width="3.6" height="7.5" fill="url(#k-green-arrow)"/><path d="M23.8 21.4H36.4L30.1 28.6Z" fill="url(#k-green-arrow)" stroke="#0d6a36" stroke-opacity=".6" stroke-width=".4" stroke-linejoin="round"/></g>`)
 +`<g filter="url(#k-sh-l)"><path d="M8.5 37.5H51.5L47.6 49Q47.2 50.6 45.6 50.6H14.4Q12.8 50.6 12.4 49Z" fill="url(#k-chrome-v)" filter="url(#k-brush-d)"/></g>`
 +`<path d="M8.5 37.5H51.5" stroke="#fff" stroke-width="1" stroke-opacity=".9"/><path d="M8.5 37.5H51.5L47.6 49Q47.2 50.6 45.6 50.6H14.4Q12.8 50.6 12.4 49Z" fill="none" stroke="#3a3f48" stroke-opacity=".55" stroke-width=".6"/>`
 +`<rect x="17" y="41" width="26" height="5.2" rx="1.8" fill="#2a2e36" fill-opacity=".35"/><rect x="17" y="41.6" width="26" height="5.2" rx="1.8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".5"/>`
 +`<path d="M22 43.6H38" stroke="#fff" stroke-opacity=".45" stroke-width=".5"/>`;

(function(){ /* History: brass pocket watch on walnut */
  let ticks='';
  for(let i=0;i<12;i++){const a=i*30*Math.PI/180,c=Math.cos(a),s=Math.sin(a),r1=i%3===0?11.4:12.4,r2=13.3;ticks+=`<path d="M${f(30+r1*s)} ${f(33-r1*c)}L${f(30+r2*s)} ${f(33-r2*c)}" stroke="#2a2420" stroke-width="${i%3===0?1.3:.7}" stroke-linecap="round"/>`}
  I.history=
   bg('k-wood','k-leather')+`<rect width="60" height="60" fill="url(#k-woodgrain)"/>`
   +`<g filter="url(#k-sh-l)"><circle cx="30" cy="7.8" r="3.5" fill="none" stroke="url(#k-brass-ring)" stroke-width="1.6"/><rect x="27.2" y="9.6" width="5.6" height="4.6" rx="1.2" fill="url(#k-brass)"/><circle cx="30" cy="33.2" r="19.4" fill="url(#k-brass)"/></g>`
   +`<circle cx="30" cy="33.2" r="19.4" fill="none" stroke="#5e3c06" stroke-opacity=".6" stroke-width=".6"/><circle cx="30" cy="33.2" r="17.3" fill="#7a520e"/><circle cx="30" cy="33.2" r="17.3" fill="none" stroke="#fff0b0" stroke-opacity=".55" stroke-width=".6" transform="translate(-.25 -.3)"/>`
   +`<circle cx="30" cy="33.2" r="15.6" fill="url(#k-enamel)"/><circle cx="30" cy="33.2" r="15.6" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".9"/>`
   +ticks
   +`<circle cx="30" cy="40.4" r="3.3" fill="none" stroke="#2a2420" stroke-opacity=".45" stroke-width=".5"/>`
   +`<g filter="url(#k-sh-s)"><path d="M30 33.2L${f(30-6.6)} ${f(33.2-3.9)}" stroke="#15110e" stroke-width="1.7" stroke-linecap="round"/><path d="M30 33.2L${f(30+9.8)} ${f(33.2-5.6)}" stroke="#15110e" stroke-width="1.2" stroke-linecap="round"/><path d="M30 33.2L${f(30+3.2)} ${f(33.2+10.4)}" stroke="#c4271c" stroke-width=".55" stroke-linecap="round"/></g>`
   +`<circle cx="30" cy="33.2" r="1.5" fill="url(#k-brass)" stroke="#5e3c06" stroke-width=".35"/>`
   +`<path d="M17.2 28.8A14.4 14.4 0 0 1 33.4 18.9" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/>`
   +`<path d="M16.2 36.5A14.8 14.8 0 0 0 36 47.2" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.2" stroke-linecap="round"/>`;
})();

(function(){ /* Swap: two embossed coins */
  const arr=(d,kind)=>{const g=kind==='gold';const c=g?'#e1ae22':'#c4cad4',dk=g?'#7a4c04':'#555b66',lt=g?'#fff2b0':'#fff';
    return `<path d="${d}" transform="translate(.55 .75)" fill="none" stroke="${dk}" stroke-opacity=".8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
      +`<path d="${d}" transform="translate(-.4 -.5)" fill="none" stroke="${lt}" stroke-opacity=".95" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
      +`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`};
  I.swap=
   bg('k-enamel-pink','k-felt')
   +coin(23,24.5,13,'gold')
   +arr('M15.5 24.5H29.5M25 19.5L30 24.5 25 29.5','gold')
   +coin(37.5,36.5,13,'silver')
   +arr('M44.5 36.5H30.5M35 31.5L30 36.5 35 41.5','silver');
})();

I.stake=
 bg('k-felt-lime','k-felt')
 +stack(16.5,46,3,8,3,3.1,'silver')
 +stack(43.5,46,4,8,3,3.1,'gold')
 +stack(30,48.5,6,8.6,3.2,3.1,'gold')
 +`<g filter="url(#k-sh-s)"><path d="M30 26.2V19.6" stroke="#5cae3c" stroke-width="1.4" stroke-linecap="round"/><path d="M30 21.2C27 21.4 23.4 19.6 22.6 15.6 26.4 15.2 29.6 17 30 21.2Z" fill="#b9e86a" stroke="#3c8226" stroke-width=".5"/><path d="M30 19.6C30.4 15.4 33.8 13.2 37.8 13.6 37.6 17.6 34.4 20 30 19.6Z" fill="#a0dc58" stroke="#3c8226" stroke-width=".5"/><path d="M30 21.2C27.4 19.8 25.4 17.8 24.4 16.8" stroke="#3c8226" stroke-opacity=".6" stroke-width=".4" fill="none"/></g>`;

I.voice=
 bg('k-velvet','k-velvet-f')
 +`<g filter="url(#k-sh-l)"><path d="M17 29.5a13 13 0 0 0 26 0" fill="none" stroke="#6b4608" stroke-width="3.4" stroke-linecap="round"/><path d="M17 29.5a13 13 0 0 0 26 0" fill="none" stroke="url(#k-brass-ring)" stroke-width="2.4" stroke-linecap="round"/><rect x="28.8" y="41.6" width="2.4" height="6.2" fill="url(#k-brass)"/><path d="M21 47.6H39a1.8 1.8 0 0 1 1.8 1.8V50.6H19.2V49.4A1.8 1.8 0 0 1 21 47.6Z" fill="url(#k-brass)" stroke="#5e3c06" stroke-opacity=".5" stroke-width=".4"/></g>`
 +`<g filter="url(#k-sh-l)"><rect x="21.5" y="8.4" width="17" height="27" rx="8.5" fill="url(#k-chrome)"/></g>`
 +`<rect x="22.6" y="9.5" width="14.8" height="24.8" rx="7.4" fill="url(#k-mesh)"/>`
 +`<rect x="22.6" y="9.5" width="14.8" height="24.8" rx="7.4" fill="url(#k-chrome)" fill-opacity=".38"/>`
 +`<rect x="21.1" y="21" width="17.8" height="3.4" rx="1.1" fill="url(#k-brass)" stroke="#5e3c06" stroke-opacity=".5" stroke-width=".4"/>`
 +`<path d="M23.8 13.4Q24.4 9.8 28.4 9.4" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2" stroke-linecap="round"/>`
 +`<path d="M27 25.6V33.6" stroke="#fff" stroke-opacity=".25" stroke-width="1.6"/>`
 +`<rect x="21.5" y="8.4" width="17" height="27" rx="8.5" fill="none" stroke="#2a2e36" stroke-opacity=".55" stroke-width=".6"/>`;

I.security=
 bg('k-teal','k-leather')
 +`<g filter="url(#k-sh-l)"><path d="M21 30V21.5a9 9 0 0 1 18 0V30" fill="none" stroke="#111318" stroke-width="6.2" stroke-linecap="round"/></g>`
 +`<path d="M21 30V21.5a9 9 0 0 1 18 0V30" fill="none" stroke="url(#k-chrome)" stroke-width="4.4" stroke-linecap="round"/>`
 +`<path d="M22.4 28V21.6a7.6 7.6 0 0 1 13-5.2" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".9" stroke-linecap="round"/>`
 +`<g filter="url(#k-sh-l)"><rect x="14" y="28" width="32" height="23" rx="4.6" fill="url(#k-chrome-v)" filter="url(#k-brush-d)"/></g>`
 +`<rect x="14" y="28" width="32" height="23" rx="4.6" fill="none" stroke="#2a2e36" stroke-opacity=".6" stroke-width=".6"/>`
 +`<path d="M15 33V32.4Q15 29 18.4 29H41.6Q45 29 45 32.4V33" fill="none" stroke="#fff" stroke-width="1" stroke-opacity=".95"/>`
 +`<rect x="17.4" y="31.4" width="25.2" height="16.6" rx="3" fill="url(#k-steel-dk)" fill-opacity=".28"/><rect x="17.4" y="31.4" width="25.2" height="16.6" rx="3" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".6"/><rect x="17.4" y="32" width="25.2" height="16.6" rx="3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>`
 +`<path d="M30 36.4a3 3 0 0 0-1.4 5.6l-1 4.2h4.8l-1-4.2A3 3 0 0 0 30 36.4Z" fill="#0b0c10"/><path d="M30 36.4a3 3 0 0 0-1.4 5.6l-1 4.2h4.8l-1-4.2A3 3 0 0 0 30 36.4Z" transform="translate(.4 .8)" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".5"/>`
 +`<g fill="url(#k-brass)" stroke="#5e3c06" stroke-width=".3"><circle cx="19.4" cy="33.4" r="1.2"/><circle cx="40.6" cy="33.4" r="1.2"/><circle cx="19.4" cy="46" r="1.2"/><circle cx="40.6" cy="46" r="1.2"/></g>`;

(function(){ /* Network: glass globe */
  I.network=
   bg('k-navy')+`<rect width="60" height="60" fill="url(#k-stars)"/>`
   +`<g filter="url(#k-sh-l)"><ellipse cx="30" cy="49.6" rx="11.6" ry="3.1" fill="url(#k-brass)"/><rect x="28.4" y="43.6" width="3.2" height="5.6" fill="url(#k-brass)"/></g>`
   +`<ellipse cx="30" cy="49" rx="11.6" ry="3.1" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/>`
   +`<path d="M30 8.6A18 18 0 0 1 30 44.4" fill="none" stroke="#5e3c06" stroke-width="2.6" stroke-linecap="round" transform="translate(.3 .5)"/><path d="M30 8.6A18 18 0 0 1 30 44.4" fill="none" stroke="url(#k-brass-ring)" stroke-width="1.8" stroke-linecap="round"/>`
   +`<g filter="url(#k-sh-l)"><circle cx="30" cy="26.6" r="15.6" fill="url(#k-glass)"/></g>`
   +`<clipPath id="k-gl-c"><circle cx="30" cy="26.6" r="15.4"/></clipPath>`
   +`<g clip-path="url(#k-gl-c)"><path d="M17 17C20 14 25 13 28 15 30 17 27.4 19.6 25 20.4 23 21 22.8 24 20 25 17.6 25.6 15.4 22.4 17 17Z" fill="#5fcf7a" stroke="#1d7a3c" stroke-opacity=".6" stroke-width=".4"/><path d="M33 13.6C37 12.6 43 15 44 19.6 44.6 23 41 23 39.6 25.6 38.4 28 40.4 31 37 32.6 34 34 32 30.4 33 27.4 33.8 24.6 30.6 22.6 31 19.4 31.2 16.6 31.4 14.4 33 13.6Z" fill="#58c870" stroke="#1d7a3c" stroke-opacity=".6" stroke-width=".4"/><path d="M22 35C25 33.6 29 35 28.4 38.4 28 41 23.6 41.6 22 39.4 21 37.8 21 35.8 22 35Z" fill="#4cc068" stroke="#1d7a3c" stroke-opacity=".6" stroke-width=".4"/>`
   +`<g fill="none" stroke="#bfe0ff" stroke-opacity=".32" stroke-width=".45"><ellipse cx="30" cy="26.6" rx="6.4" ry="15.4"/><ellipse cx="30" cy="26.6" rx="12" ry="15.4"/><path d="M14.4 26.6H45.6M16.4 18.6H43.6M16.4 34.6H43.6"/></g>`
   +`<ellipse cx="30" cy="26.6" rx="15.4" ry="15.4" fill="none" stroke="#04184a" stroke-opacity=".5" stroke-width="3"/>`
   +`<ellipse cx="23" cy="17.4" rx="8" ry="4.6" transform="rotate(-38 23 17.4)" fill="url(#k-hilite)"/></g>`
   +`<circle cx="30" cy="26.6" r="15.6" fill="none" stroke="#061a52" stroke-opacity=".6" stroke-width=".6"/>`
   +`<path d="M37.4 38.4A13.6 13.6 0 0 0 44 30" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1" stroke-linecap="round"/>`
   +`<circle cx="30" cy="8.8" r="1.6" fill="url(#k-brass)" stroke="#5e3c06" stroke-width=".3"/>`;
})();

I.pair=
 bg('k-teal','k-leather')
 +`<g filter="url(#k-sh-l)"><rect x="16" y="8" width="25" height="45" rx="5" fill="url(#k-chrome-v)" stroke="#182229" stroke-width=".8"/></g>`
 +`<rect x="18.5" y="13" width="20" height="32" rx="1.7" fill="#112b37"/><rect x="20" y="14.5" width="17" height="28.5" rx="1" fill="#72c7d9" fill-opacity=".25"/>`
 +`<path d="M25 10.5h7M25 48.5h7" stroke="#fff" stroke-opacity=".8" stroke-width="1.4" stroke-linecap="round"/>`
 +`<path d="M25 30l3 3 5-7M44 23a9 9 0 0 1 0 13M48 19a15 15 0 0 1 0 21" fill="none" stroke="url(#k-chrome)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;

I.about=
 bg('k-slate','k-leather')
 +`<g filter="url(#k-sh-l)"><rect x="9.5" y="10.5" width="41" height="39" rx="4.4" fill="url(#k-chrome-v)" filter="url(#k-brush-d)"/></g>`
 +`<rect x="9.5" y="10.5" width="41" height="39" rx="4.4" fill="none" stroke="#2a2e36" stroke-opacity=".7" stroke-width=".7"/>`
 +`<path d="M10.5 15V15.4Q10.5 11.5 14.4 11.5H45.6Q49.5 11.5 49.5 15.4V15" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="1"/>`
 +`<rect x="12.6" y="13.6" width="34.8" height="32.8" rx="2.8" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".6"/><rect x="12.6" y="14.2" width="34.8" height="32.8" rx="2.8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".5"/>`
 +[[15.2,16.6],[44.8,16.6],[15.2,43.4],[44.8,43.4]].map(([x,y])=>`<g><circle cx="${x}" cy="${y}" r="1.7" fill="url(#k-chrome)" stroke="#2a2e36" stroke-opacity=".7" stroke-width=".4"/><path d="M${x-1} ${y+.6}L${x+1} ${y-.6}" stroke="#2a2e36" stroke-width=".5"/></g>`).join('')
 +`<circle cx="30" cy="30" r="13.2" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".9" transform="translate(.4 .7)"/><circle cx="30" cy="30" r="13.2" fill="none" stroke="#3a3f48" stroke-opacity=".75" stroke-width=".9"/>`
 +`<g transform="translate(.5 .8)" fill="#fff" fill-opacity=".85"><circle cx="30" cy="22.6" r="2.7"/><path d="M26 28.4H31.6V39H34.4V41.6H25.6V39H28.2V30.8H26Z"/></g>`
 +`<g fill="#2e323a"><circle cx="30" cy="22.6" r="2.7"/><path d="M26 28.4H31.6V39H34.4V41.6H25.6V39H28.2V30.8H26Z"/></g>`
 +`<path d="M27 22.2A2.7 2.7 0 0 1 29.6 20" stroke="#000" stroke-opacity=".5" stroke-width=".5" fill="none"/>`;

I.pay=
 bg('k-leather-dark','k-leather')
 +`<path d="${SQ}" transform="translate(3.2 3.2) scale(.893)" fill="none" stroke="#e8cf98" stroke-opacity=".85" stroke-width=".7" stroke-dasharray="1.7 1.4" stroke-linecap="round"/>`
 +rot(-11,30,31,
   `<g filter="url(#k-sh-l)"><rect x="9.5" y="16" width="41" height="27" rx="3.8" fill="url(#k-card)"/></g>`
   +`<rect x="9.5" y="16" width="41" height="27" rx="3.8" fill="none" stroke="#4a5160" stroke-opacity=".55" stroke-width=".6"/>`
   +`<path d="M10.5 22Q10.5 17 14.5 17H44" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".9" stroke-linecap="round"/>`
   +`<rect x="9.5" y="16" width="41" height="12" rx="3.8" fill="url(#k-hilite)" opacity=".7"/>`
   +`<g><rect x="14.4" y="24" width="9" height="7.2" rx="1.6" fill="url(#k-brass)" stroke="#6c4608" stroke-width=".45"/><path d="M14.6 27.6H23.2M18.9 24.2V31M14.6 25.9H18.9M18.9 29.3H23.2" stroke="#6c4608" stroke-opacity=".7" stroke-width=".4" fill="none"/></g>`
   +`<g fill="none" stroke="#4a5160" stroke-width="1.15" stroke-linecap="round"><path d="M35 28.6A3.4 3.4 0 0 1 35 33.4"/><path d="M38 26.6A6.6 6.6 0 0 1 38 35.4"/><path d="M41 24.6A9.8 9.8 0 0 1 41 37.4"/></g><circle cx="32.2" cy="31" r="1.1" fill="#4a5160"/>`
   +`<path d="M14.4 37.4H25M28 37.4H33" stroke="#5a6272" stroke-width="1" stroke-linecap="round" stroke-opacity=".8"/>`);

I.scan=
 bg('k-leather-red','k-leather')
 +`<g filter="url(#k-sh-l)"><circle cx="30" cy="30" r="20" fill="url(#k-chrome)"/></g>`
 +`<circle cx="30" cy="30" r="20" fill="none" stroke="#2a2e36" stroke-opacity=".6" stroke-width=".6"/>`
 +`<circle cx="30" cy="30" r="17.4" fill="#17181d"/><circle cx="30" cy="30" r="16.6" fill="none" stroke="#5a5f6a" stroke-width="2.4" stroke-dasharray=".7 .8" stroke-opacity=".75"/>`
 +`<circle cx="30" cy="30" r="14.4" fill="url(#k-chrome)"/><circle cx="30" cy="30" r="13.3" fill="#0c0d12"/>`
 +`<circle cx="30" cy="30" r="12.4" fill="url(#k-lens)"/>`
 +`<circle cx="30" cy="30" r="9.4" fill="none" stroke="#3d4aa8" stroke-opacity=".7" stroke-width=".6"/><circle cx="30" cy="30" r="6.6" fill="none" stroke="#2a3380" stroke-opacity=".8" stroke-width=".6"/>`
 +`<ellipse cx="33" cy="34.6" rx="6.6" ry="3.4" transform="rotate(-30 33 34.6)" fill="#a43cd6" fill-opacity=".38"/><ellipse cx="26.4" cy="33" rx="3.4" ry="2" transform="rotate(-30 26.4 33)" fill="#38d6a0" fill-opacity=".3"/>`
 +`<circle cx="30" cy="30" r="3.4" fill="#05061a" stroke="#4452b8" stroke-opacity=".6" stroke-width=".5"/>`
 +`<path d="M20.4 24.4A11 11 0 0 1 31.6 19" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="25" cy="23.4" rx="4.4" ry="2.6" transform="rotate(-38 25 23.4)" fill="url(#k-hilite)"/><circle cx="36.4" cy="36.6" r="1.4" fill="#fff" fill-opacity=".35"/>`
 +`<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#k-sh-s)"><path d="M7.8 15V11.6a3.4 3.4 0 0 1 3.4-3.4H15"/><path d="M45 8.2h3.8a3.4 3.4 0 0 1 3.4 3.4V15"/><path d="M52.2 45v3.4a3.4 3.4 0 0 1-3.4 3.4H45"/><path d="M15 51.8h-3.8a3.4 3.4 0 0 1-3.4-3.4V45"/></g>`;

I.nfc=
 bg('k-violet','k-felt')
 +`<g filter="url(#k-sh-l)"><ellipse cx="30" cy="11.8" rx="3.8" ry="3" fill="none" stroke="url(#k-chrome)" stroke-width="1.6"/><circle cx="30" cy="34" r="19" fill="url(#k-chrome)"/></g>`
 +`<circle cx="30" cy="34" r="19" fill="none" stroke="#2a2e36" stroke-opacity=".6" stroke-width=".6"/>`
 +`<circle cx="30" cy="34" r="16.6" fill="url(#k-chrome-v)" filter="url(#k-brush-d)"/>`
 +`<circle cx="30" cy="34" r="16.6" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".7"/><circle cx="30" cy="34" r="16.6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".5" transform="translate(-.3 -.4)"/>`
 +(function(){
   const arcs=[[4.6,0],[9,0],[13.4,0]];const cx=22.2,cy=34;
   const path=r=>{const a=48*Math.PI/180;return `M${f(cx+r*Math.cos(-a))} ${f(cy+r*Math.sin(-a))}A${r} ${r} 0 0 1 ${f(cx+r*Math.cos(a))} ${f(cy+r*Math.sin(a))}`};
   const set=(dx,dy,col,op,w)=>`<g transform="translate(${dx} ${dy})" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round">${arcs.map(([r])=>`<path d="${path(r)}"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="1.9" fill="${col}" fill-opacity="${op}" stroke="none"/></g>`;
   return set(.5,.75,'#fff',.9,1.7)+set(0,0,'#3a3f4a',.95,1.7);
 })()
 +`<path d="M17.4 24.4A15 15 0 0 1 32 19.6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.4" stroke-linecap="round"/>`;


(function(){ /* Snowflake: black lacquer / obsidian, crisp white ice crystal */
  let arms='';
  for(let i=0;i<6;i++){
    arms+=`<g transform="rotate(${i*60} 30 30)"><path d="M30 30V10"/><path d="M30 21.4l-5.7-4.9M30 21.4l5.7-4.9"/><path d="M30 15.2l-3.5-3.1M30 15.2l3.5-3.1"/><path d="M30 12.2l-1.9-1.15M30 12.2l1.9-1.15"/></g>`;
  }
  const fl=(col,w,op,dx,dy)=>`<g transform="translate(${dx} ${dy})" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}">${arms}</g>`;
  const sp=(cx,cy,r)=>`<path d="M${cx} ${cy-r}L${f(cx+r*.22)} ${f(cy-r*.22)}L${cx+r} ${cy}L${f(cx+r*.22)} ${f(cy+r*.22)}L${cx} ${cy+r}L${f(cx-r*.22)} ${f(cy+r*.22)}L${cx-r} ${cy}L${f(cx-r*.22)} ${f(cy-r*.22)}Z" fill="#fff"/>`;
  I.snow=
    `<rect width="60" height="60" fill="url(#k-obsidian)"/>`
   +`<rect width="60" height="60" fill="#fff" filter="url(#k-frost)" opacity=".14"/>`
   +`<ellipse cx="18" cy="12" rx="20" ry="12" fill="#c8d4ea" fill-opacity=".2"/>`
   +`<ellipse cx="42" cy="48" rx="16" ry="10" fill="#000" fill-opacity=".35"/>`
   +fl('#041018',3.0,.55,.7,.95)
   +fl('#cfe8ff',3.15,.28,0,0)
   +fl('#ffffff',2.3,1,0,0)
   +fl('#ffffff',1.05,.8,-.3,-.35)
   +`<circle cx="30.65" cy="30.85" r="2.55" fill="#041018" fill-opacity=".5"/><circle cx="30" cy="30" r="2.5" fill="#fff"/><circle cx="29.2" cy="29.3" r=".95" fill="#eef7ff"/>`
   +`<g opacity=".92">${sp(46.6,16.2,2.15)}${sp(12.6,22.2,1.45)}${sp(41.8,44.4,1.55)}</g>`;
})();

I.multisig=
 bg('k-felt-wine','k-felt')
 +rot(-7,30,31,
   `<g filter="url(#k-sh-l)"><rect x="10" y="8.5" width="40" height="43.5" rx="2.4" fill="url(#k-paper)" filter="url(#k-paper-f)"/></g>`
   +`<rect x="10" y="8.5" width="40" height="43.5" rx="2.4" fill="none" stroke="#8a7040" stroke-opacity=".55" stroke-width=".6"/>`
   +`<path d="M11.2 13.4H36" stroke="#fff" stroke-opacity=".7" stroke-width=".7" stroke-linecap="round"/>`
   +`<g stroke="#bba57a" stroke-opacity=".85" stroke-width="1.05" stroke-linecap="round"><path d="M15.5 15.6H44.2"/><path d="M15.5 19.2H41"/><path d="M15.5 22.8H43.2"/><path d="M15.5 26.4H38.6"/></g>`
   +`<path d="M10 8.5H16.4L18.6 14.2H10Z" fill="#c9a24a" stroke="#6c4608" stroke-opacity=".5" stroke-width=".35"/>`
   +`<path d="M10 8.5H16.4L14.6 7.2 10 8.5Z" fill="#efe0a8"/>`
   +seal(18.6,40.6,6.1)+seal(30.2,41.4,6.1,'gold')+seal(41.6,40.4,6.1,'empty'));

/* ---------- refined existing icons: Address Book + Settings gear, no own gloss (tile adds it) ---------- */
I.contacts=null;I.settings=null; /* supplied by app.js (kraft book / steel gear), then wrapped by tile() */

function tile(inner){
  return `<g clip-path="url(#clip-sq)">${inner}<rect y="40" width="60" height="20" fill="url(#k-bot)"/><path d="M0 0H60V24C47 30.5 13 30.5 0 24Z" fill="url(#k-gloss)"/>`
   +`<path d="${SQ}" fill="none" stroke="url(#k-edge)" stroke-width="2.4"/></g>`
   +`<path d="${SQ}" fill="none" stroke="rgba(0,0,0,.4)" stroke-width=".8"/>`;
}
function overlay(){
  return `<g clip-path="url(#clip-sq)"><rect y="40" width="60" height="20" fill="url(#k-bot)"/><path d="M0 0H60V24C47 30.5 13 30.5 0 24Z" fill="url(#k-gloss)"/><path d="${SQ}" fill="none" stroke="url(#k-edge)" stroke-width="2.4"/></g>`;
}
window.INJ_OVERLAY=overlay;
window.INJ_ICON_DEFS=DEFS;
window.INJ_ICON_SQ=SQ;
window.INJ_ICONS=I;
window.INJ_TILE=tile;
})();
