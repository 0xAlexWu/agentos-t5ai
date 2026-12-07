import {ExperiencePin,pinSetupPage,experienceLockPage} from '../js/experience-pin.mjs';
import {pinDom} from './helpers/pin-dom.mjs';
import {registerExperiencePay} from '../js/experience-pay.mjs';
import {registerExperienceDevice} from '../js/experience-device.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {runtimeMode} from '../js/runtime-mode.mjs';
import {activationCards,cableArtwork,welcomePage} from '../js/shared-ui.mjs';
import {receiveAddresses,addressQr} from '../js/receive-entry.mjs';
test('browser defaults to design preview; live wallet requires an explicit mode',()=>{
 for(const search of ['', '?screen=home','?mode=preview','?mode=unknown'])assert.equal(runtimeMode(search),'preview');
 assert.equal(runtimeMode('?mode=live&screen=home'),'live');
 const loader=fs.readFileSync(new URL('../js/runtime.mjs',import.meta.url),'utf8');
 assert.match(loader,/if\(mode==='live'\)await import\('\.\/real-wallet.mjs(?:\?[^']+)?'\)/);
});
function load(search='?screen=home'){
 const apps={},seen={home:0,setup:0,page:null,keyboard:0},nodes={};
 const INJ={state:{},decorateApps:()=>{},registerApp:(id,f)=>apps[id]=f,showHome:()=>seen.home++,showSetup:()=>seen.setup++,setupAPI:{axPage:p=>p,push:p=>seen.page=p,show:p=>seen.page=p}};
 const forbidden=()=>{throw Error('Preview accessed wallet storage or external hardware/network');};
 const source=fs.readFileSync(new URL('../js/preview.mjs',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export const DEMO_ADDRESS','const DEMO_ADDRESS');
 const sandbox={setTimeout:fn=>(seen.transition=fn,1),clearTimeout:()=>{seen.transition=null;},mountSendKeyboard:()=>seen.keyboard++,window:{INJ},document:{querySelector:s=>nodes[s]||=({})},localStorage:new Proxy({},{get:forbidden}),fetch:forbidden,Worker:forbidden,navigator:new Proxy({},{get:forbidden}),location:{search},URLSearchParams,ExperiencePin,pinSetupPage,experienceLockPage,welcomePage,registerExperienceDevice,registerExperiencePay,activationCards,cableArtwork,receiveAddresses,addressQr};
 vm.runInNewContext(source,sandbox);return {INJ,apps,seen};
}
const mount=p=>{const nodes={};p.mount?.({querySelector:s=>nodes[s]||=({}),querySelectorAll:()=>[]});return nodes;};
test('preview opens Home without reading an existing vault, using credentials, or making requests',()=>{
 const c=load();assert.equal(c.seen.home,1);assert(c.INJ.realWalletReady);
 for(const factory of Object.values(c.apps))assert.doesNotMatch(factory().body.replace(/<[^>]+>/g,''),/mock|preview|sample data|demo only/i);
 c.INJ.routeAfterBoot();assert.equal(c.seen.home,2);
 c.INJ.showLock();const lock=mount(c.seen.page);lock['#experience-lock-pin'].value='1234';lock['#experience-unlock'].onclick();assert.equal(c.seen.home,3);
 const activation=c.INJ.realSetupPage();assert(!activation.body.includes('disabled'));const buttons=mount(activation);buttons['#wallet-new'].onclick();assert.equal(c.seen.page.title,'Create Wallet');
 buttons['#wallet-link'].onclick();assert.equal(c.seen.page.title,'Connect INJ Pass Pro');assert.match(c.seen.page.body,/cable-wire/);
});
test('preview Receive switches QR and address together; Send ends without broadcasting',()=>{
 const c=load(),receive=c.apps.receive(),r=mount(receive),expected=receiveAddresses('0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
 r['#receive-toggle'].onclick();assert.equal(r['#receive-address'].textContent,expected.address);assert.equal(r['#receive-qr'].innerHTML,addressQr(expected.address));
 r['#receive-toggle'].onclick();assert.equal(r['#receive-address'].textContent,expected.injectiveAddress);assert.equal(r['#receive-toggle'].textContent,'Show EVM');
 const send=mount(c.apps.send());assert.equal(c.seen.keyboard,1);send['#demo-to']={value:expected.address};send['#demo-amount']={value:'1.5'};send['#demo-review'].onclick();
 assert.equal(c.seen.page.title,'Review transfer');const review=mount(c.seen.page);assert.equal(review['#demo-review-amount'].textContent,'1.5 INJ');review['#demo-finish'].onclick();assert.equal(c.seen.home,2);
});

test('PIN completion opens the product welcome page and waits for Enter before Home',()=>{
 const c=load();const before=c.seen.home;const options=mount(c.INJ.realSetupPage());options['#wallet-new'].onclick();
 mount(c.seen.page)['#axGo'].onclick();assert.equal(c.seen.page.title,'Set device PIN');const root=pinDom();c.seen.page.mount({querySelector:()=>root});root.lengths[0].onclick();root.type('2580');root.go.onclick();root.type('2580');root.go.onclick();assert.equal(c.seen.page.title,'Preparing INJ Pass Pro');c.seen.page.mount({isConnected:true});c.seen.transition();assert.equal(c.seen.page.title,'INJ Pass Pro is Ready');assert.equal(c.seen.home,before);mount(c.seen.page)['#welcome-enter'].onclick();assert.equal(c.seen.home,before+1);
});
