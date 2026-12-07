/* SafeOS / INJ Pass Pro — iOS 7–11-inspired home icons.
 * One optical grid, restrained luminous color fields and consistent rounded symbols.
 * Original SVG artwork. Restrained color gradients, no material textures, gloss or cast shadows. */
(function(){
'use strict';
const PALETTE={
 assets:['#FFC95E','#F59A25','#fff'],send:['#FFBB57','#FA7A29','#fff'],receive:['#66DE96','#20B66D','#fff'],history:['#FFFFFF','#EDF1F6','#252A35'],
 swap:['#FF83AC','#EE3974','#fff'],stake:['#A4DC68','#48B959','#fff'],snow:['#7CD8FF','#397BF1','#fff'],contacts:['#BAC4CF','#7B899D','#fff'],
 multisig:['#D28BE4','#9D50BC','#fff'],security:['#979FFF','#5667DE','#fff'],network:['#62D0F7','#218EE2','#fff'],pair:['#61D9D1','#2997BE','#fff'],
 pay:['#626C7C','#262E3C','#fff'],scan:['#FF9A79','#ED565D','#fff'],nfc:['#BC9CF5','#7C55CF','#fff'],settings:['#E4E9EE','#AFB9C5','#596476']
};
const GLYPHS={
 assets:'<path d="M16 23v-5a4 4 0 0 1 4-4h22v10" stroke-width="2.4"/><rect x="12" y="22" width="37" height="26" rx="5" fill="#fff" stroke="none"/><path d="M49 29H38a5 5 0 0 0 0 10h11" stroke="#E79225" stroke-width="2"/><circle cx="39" cy="34" r="1.5" fill="#E79225" stroke="none"/>',
 send:'<rect x="11" y="25" width="34" height="24" rx="4" fill="#fff" stroke="none"/><path d="m12 28 16 10 16-10" stroke="#F28B32" stroke-width="2"/><path d="m29 29 17-17M34 12h12v12" stroke="#fff" stroke-width="5.5"/><path d="m29 29 17-17M34 12h12v12" stroke="#ED7F28" stroke-width="2.6"/>',
 receive:'<path d="M30 11v24m-8-8 8 8 8-8" stroke-width="3"/><path d="m15 35-3 9a4 4 0 0 0 4 5h28a4 4 0 0 0 4-5l-3-9-7 1-4 5h-8l-4-5Z" fill="#fff" stroke="none"/>',
 history:'<circle cx="30" cy="30" r="19" stroke-width="2.5"/><path d="M30 15v2M45 30h-2M30 45v-2M15 30h2" stroke-width="1.5"/><path d="M30 20v11l-8 5" stroke-width="2.6"/><path d="m30 30 8-14" stroke="#EF5B57" stroke-width="1.2"/><circle cx="30" cy="30" r="1.7" fill="#252A35" stroke="none"/>',
 swap:'<path d="M13 23h33m-7-7 7 7-7 7M47 38H14m7-7-7 7 7 7" stroke-width="2.6"/>',
 stake:'<path d="M30 36V24M30 28C20 29 16 23 17 16c9-1 14 4 13 12Z"/><path d="M30 24c0-8 5-12 13-11 1 7-3 13-13 11Z" fill="currentColor" fill-opacity=".95"/><rect x="16" y="38" width="28" height="5" rx="2.5"/><path d="M20 48h20"/>',
 snow:'<path d="M30 11v38M13.5 20.5l33 19M13.5 39.5l33-19M24 15l6 6 6-6M24 45l6-6 6 6M14 27l8-2-2-8M40 43l-2-8 8-2M14 33l8 2-2 8M40 17l-2 8 8 2"/>',
 contacts:'<rect x="15" y="12" width="31" height="38" rx="4"/><path d="M21 12v38M12 20h6M12 29h6M12 38h6"/><circle cx="33" cy="26" r="4"/><path d="M26 40a7 7 0 0 1 14 0"/>',
 multisig:'<path d="M37 12H19a4 4 0 0 0-4 4v30a4 4 0 0 0 4 4h22a4 4 0 0 0 4-4V20Z"/><path d="M36 12v9h9M22 26h15M22 31h10"/><circle cx="23" cy="41" r="3"/><circle cx="31" cy="41" r="3"/><circle cx="39" cy="41" r="3"/>',
 security:'<path d="M21 27v-7a9 9 0 0 1 18 0v7" stroke-width="2.6"/><rect x="16" y="27" width="28" height="23" rx="6" fill="#fff" stroke="none"/><circle cx="30" cy="36" r="2.2" fill="#6879E7" stroke="none"/><path d="M30 38v5" stroke="#6879E7" stroke-width="2.1"/>',
 network:'<path d="M11 24a29 29 0 0 1 38 0M17 31a20 20 0 0 1 26 0M23 38a11 11 0 0 1 14 0" stroke-width="2.6"/><circle cx="30" cy="45" r="2.2" fill="currentColor" stroke="none"/>',
 pair:'<rect x="12" y="12" width="18" height="35" rx="4"/><rect x="34" y="19" width="15" height="28" rx="4"/><path d="M19 41h4M40 41h3M25 26h14m-4-4 4 4-4 4" stroke-width="2.2"/>',
 pay:'<rect x="11" y="20" width="38" height="27" rx="5" fill="#fff" stroke="none"/><path d="M12 28h36" stroke="#465266" stroke-width="4"/><rect x="17" y="35" width="7" height="6" rx="1.5" fill="#D7B465" stroke="none"/><path d="M34 12c3-2 7-2 10 0M37 16c1-.7 3-.7 4 0"/>',
 scan:'<path d="M23 13h-6a4 4 0 0 0-4 4v6m24-10h6a4 4 0 0 1 4 4v6m0 14v6a4 4 0 0 1-4 4h-6m-14 0h-6a4 4 0 0 1-4-4v-6"/><rect x="22" y="22" width="6" height="6" rx="1"/><rect x="33" y="22" width="6" height="6" rx="1"/><rect x="22" y="33" width="6" height="6" rx="1"/><path d="M34 33h5v6h-5v-2"/>',
 nfc:'<path d="M20 42V18l19 24V18" stroke-width="2.6"/><path d="M44 23a13 13 0 0 1 0 14M48 19a20 20 0 0 1 0 22M12 23a13 13 0 0 0 0 14" stroke-width="1.8"/>',
 settings:''
};
// Eight softly notched teeth keep the gear readable at the final 88 px size.
let gear='';for(let tooth=0;tooth<8;tooth++)for(const [offset,radius]of [[-18,14.5],[-10,18],[10,18],[18,14.5]]){const a=(tooth*45+offset)*Math.PI/180;gear+=(gear?'L':'M')+(30+Math.sin(a)*radius).toFixed(2)+' '+(30-Math.cos(a)*radius).toFixed(2);}
GLYPHS.settings=`<path d="${gear}Z" fill="#596476" stroke="none"/><circle cx="30" cy="30" r="8" fill="#DCE2E9" stroke="none"/><circle cx="30" cy="30" r="4.8" stroke="#596476" stroke-width="1.8"/>`;
let defs='';const icons={};for(const [id,[top,bottom,foreground]]of Object.entries(PALETTE)){
 defs+=`<linearGradient id="ios-icon-${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
 icons[id]=`<rect width="60" height="60" rx="14" fill="url(#ios-icon-${id})"/><g color="${foreground}" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[id]}</g>`;
}
window.INJ_ICON_DEFS=defs;window.INJ_ICONS=icons;window.INJ_TILE=inner=>`<g clip-path="url(#clip-sq)">${inner}</g>`;window.INJ_OVERLAY=()=>'';
})();
