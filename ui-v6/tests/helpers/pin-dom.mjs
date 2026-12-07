// Minimal event surface for exercising the actual PIN page, without a browser keystore.
export function pinDom(){
 const root={input:{value:''},error:{textContent:''},go:{},change:{},lengths:[],digits:[]};
 Object.defineProperty(root,'innerHTML',{set(html){root.html=html;root.input={value:''};root.error={textContent:''};root.go={};root.change={};root.lengths=[...html.matchAll(/data-length="([^"]+)"/g)].map(m=>({dataset:{length:m[1]}}));root.digits=[...html.matchAll(/data-digit="([^"]+)"/g)].map(m=>({dataset:{digit:m[1]}}));}});
 root.querySelector=s=>s==='input'?root.input:s==='.experience-pin-error'?root.error:s==='#pin-continue'?root.go:s==='#pin-length-change'?root.change:null;
 root.querySelectorAll=s=>s==='[data-length]'?root.lengths:s==='[data-digit]'?root.digits:s==='input'?[root.input]:[];
 root.type=pin=>{for(const digit of pin)root.digits.find(b=>b.dataset.digit===digit).onclick();};return root;
}
