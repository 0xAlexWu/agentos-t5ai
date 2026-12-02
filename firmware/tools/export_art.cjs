const fs=require('fs'),path=require('path'),vm=require('vm');
const {Resvg}=require(process.env.RESVG_MODULE || '@resvg/resvg-js');
const root=path.resolve(__dirname,'../..');
const source=fs.readFileSync(path.join(root,'ag-os-preview/app.js'),'utf8');
const fn=source.slice(source.indexOf('function artwork(id){'),source.indexOf("$('#screen').addEventListener('pointermove'"));
const artwork=vm.runInNewContext(fn+';artwork');
const out=path.join(root,'firmware/generated');fs.mkdirSync(out,{recursive:true});
const ids=['wallet','send','receive','history','swap','stake','nft','ai','apps','nfc','files','settings'];
const rect='<defs><linearGradient id="frame"><stop stop-color="#ffffff" stop-opacity=".10"/><stop offset=".5" stop-color="#c8bcff" stop-opacity=".025"/><stop offset="1" stop-color="#e7edff" stop-opacity=".08"/></linearGradient></defs><rect x="1" y="1" width="74" height="74" rx="18" fill="url(#frame)" stroke="#efebff" stroke-opacity=".33"/><rect x="2" y="2" width="72" height="72" rx="17" fill="none" stroke="#fff" stroke-opacity=".09"/>';
for(const id of ids){let svg=artwork(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('aria-hidden="true"','');svg=svg.replace(/(<svg[^>]*>)/,'$1'+rect);fs.writeFileSync(path.join(out,id+'.png'),new Resvg(svg,{fitTo:{mode:'width',value:76}}).render().asPng());}
fs.writeFileSync(path.join(out,'prism.png'),new Resvg(fs.readFileSync(path.join(root,'ag-os-preview/assets/prism.svg')),{fitTo:{mode:'width',value:130}}).render().asPng());
const ninja='<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><circle cx="11" cy="11" r="10" fill="#1d1f29" stroke="#abb2c3" stroke-width=".6"/><path d="M3 7h16v7H3Z" fill="#ac9588"/><path d="m5 10 3 1m6 0 3-1" stroke="#13151b" stroke-width="1.5"/><path d="M3 5 18 1l-2 4" fill="#292638"/><path d="M4 16h14" stroke="#5b5766"/></svg>';
fs.writeFileSync(path.join(out,'ninja.png'),new Resvg(ninja).render().asPng());
console.log('Exported 12 glass icons, prism, ninja.');
