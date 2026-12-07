/* SafeOS / INJ Pass Pro — flat home icons.
 * One optical grid, restrained solid colors and consistent rounded strokes.
 * Original SVG artwork. No gradients, lighting, texture filters or shadows. */
(function(){
'use strict';
const PALETTE={
 assets:['#E0D5BF','#544B3C'],send:['#E4C5AD','#96522F'],receive:['#B5CEC0','#32634B'],history:['#C1C6D8','#48516C'],
 swap:['#D9BBB7','#754B50'],stake:['#AFC5AB','#385B3C'],snow:['#BED5DF','#416476'],contacts:['#D9CBAF','#635238'],
 multisig:['#D6BFCA','#6B4A60'],security:['#BBCBDD','#405873'],network:['#B3CFD9','#3C6071'],pair:['#C2CBD3','#4C5C69'],
 pay:['#BDC2CB','#424D60'],scan:['#DBBDB4','#794E43'],nfc:['#CDC3DE','#63547B'],settings:['#CBCBC7','#51544F']
};
const GLYPHS={
 assets:'<path d="M15 22v-4a4 4 0 0 1 4-4h23v9"/><rect x="12" y="22" width="37" height="25" rx="5"/><path d="M49 29H38a5 5 0 0 0 0 10h11"/><circle cx="39" cy="34" r="1.4" fill="currentColor" stroke="none"/>',
 send:'<rect x="12" y="25" width="32" height="23" rx="4"/><path d="m13 28 15 10 15-10"/><path d="m29 29 17-17M34 12h12v12" stroke-width="2.8"/>',
 receive:'<path d="M30 12v23m-8-8 8 8 8-8" stroke-width="2.8"/><path d="m15 34-3 9a4 4 0 0 0 4 5h28a4 4 0 0 0 4-5l-3-9"/><path d="M13 40h10l3 4h8l3-4h10"/>',
 history:'<rect x="26" y="9" width="8" height="3" rx="1.5" fill="currentColor" stroke="none"/><circle cx="30" cy="32" r="17"/><path d="M30 21v12l8 5"/><path d="m41 16 3-3"/>',
 swap:'<path d="M13 23h33m-7-7 7 7-7 7M47 38H14m7-7-7 7 7 7" stroke-width="2.6"/>',
 stake:'<path d="M30 36V24M30 28C20 29 16 23 17 16c9-1 14 4 13 12Z"/><path d="M30 24c0-8 5-12 13-11 1 7-3 13-13 11Z" fill="currentColor" fill-opacity=".14"/><rect x="16" y="38" width="28" height="5" rx="2.5"/><path d="M20 48h20"/>',
 snow:'<path d="M30 11v38M13.5 20.5l33 19M13.5 39.5l33-19M24 15l6 6 6-6M24 45l6-6 6 6M14 27l8-2-2-8M40 43l-2-8 8-2M14 33l8 2-2 8M40 17l-2 8 8 2"/>',
 contacts:'<rect x="15" y="12" width="31" height="38" rx="4"/><path d="M21 12v38M12 20h6M12 29h6M12 38h6"/><circle cx="33" cy="26" r="4"/><path d="M26 40a7 7 0 0 1 14 0"/>',
 multisig:'<path d="M37 12H19a4 4 0 0 0-4 4v30a4 4 0 0 0 4 4h22a4 4 0 0 0 4-4V20Z"/><path d="M36 12v9h9M22 26h15M22 31h10"/><circle cx="23" cy="41" r="3"/><circle cx="31" cy="41" r="3"/><circle cx="39" cy="41" r="3"/>',
 security:'<path d="M21 27v-7a9 9 0 0 1 18 0v7"/><rect x="16" y="27" width="28" height="23" rx="6"/><circle cx="30" cy="37" r="2" fill="currentColor" stroke="none"/><path d="M30 39v4"/>',
 network:'<path d="M11 24a29 29 0 0 1 38 0M17 31a20 20 0 0 1 26 0M23 38a11 11 0 0 1 14 0" stroke-width="2.6"/><circle cx="30" cy="45" r="2.2" fill="currentColor" stroke="none"/>',
 pair:'<rect x="12" y="12" width="18" height="35" rx="4"/><rect x="34" y="19" width="15" height="28" rx="4"/><path d="M19 41h4M40 41h3M25 26h14m-4-4 4 4-4 4" stroke-width="2.2"/>',
 pay:'<rect x="11" y="20" width="38" height="27" rx="5"/><path d="M12 28h36"/><rect x="17" y="34" width="7" height="6" rx="1.5" fill="currentColor" fill-opacity=".14"/><path d="M34 12c3-2 7-2 10 0M37 16c1-.7 3-.7 4 0"/>',
 scan:'<path d="M23 13h-6a4 4 0 0 0-4 4v6m24-10h6a4 4 0 0 1 4 4v6m0 14v6a4 4 0 0 1-4 4h-6m-14 0h-6a4 4 0 0 1-4-4v-6"/><rect x="22" y="22" width="6" height="6" rx="1"/><rect x="33" y="22" width="6" height="6" rx="1"/><rect x="22" y="33" width="6" height="6" rx="1"/><path d="M34 33h5v6h-5v-2"/>',
 nfc:'<path d="M20 42V18l19 24V18" stroke-width="2.6"/><path d="M44 23a13 13 0 0 1 0 14M48 19a20 20 0 0 1 0 22M12 23a13 13 0 0 0 0 14" stroke-width="1.8"/>',
 settings:''
};
// Eight softly notched teeth keep the gear readable at the final 88 px size.
let gear='';for(let tooth=0;tooth<8;tooth++)for(const [offset,radius]of [[-18,14.5],[-10,18],[10,18],[18,14.5]]){const a=(tooth*45+offset)*Math.PI/180;gear+=(gear?'L':'M')+(30+Math.sin(a)*radius).toFixed(2)+' '+(30-Math.cos(a)*radius).toFixed(2);}
GLYPHS.settings=`<path d="${gear}Z"/><circle cx="30" cy="30" r="6.5"/>`;
const icons={};for(const [id,[background,foreground]]of Object.entries(PALETTE))icons[id]=`<rect width="60" height="60" rx="14" fill="${background}"/><g color="${foreground}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[id]}</g>`;
window.INJ_ICON_DEFS='';window.INJ_ICONS=icons;window.INJ_TILE=inner=>`<g clip-path="url(#clip-sq)">${inner}</g>`;window.INJ_OVERLAY=()=>'';
})();
