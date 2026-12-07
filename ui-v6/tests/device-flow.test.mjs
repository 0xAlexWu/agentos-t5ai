import {activationCards,cableArtwork,welcomePage} from '../js/shared-ui.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {PIN_KEY,createPinRecord,checkDevicePin,devicePhase} from '../js/device-lock.mjs';
import {receiveAddresses,addressQr} from '../js/receive-entry.mjs';
const STORAGE_KEY='agentos.wallet.v1',address='0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
// Exercise production routing without entering credentials in a user's browser.
function load({wallet,pin,paired,search='?screen=home',workerResult}={}){
 const data=new Map();if(wallet)data.set(STORAGE_KEY,JSON.stringify(wallet));if(pin)data.set(PIN_KEY,JSON.stringify(pin));if(paired)data.set('agentos.paired.v1',JSON.stringify(paired));
 const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const seen={home:0,setup:0,opened:0,page:null,connects:0},badge={textContent:''};
 const INJ={state:{},showHome:()=>seen.home++,showSetup:()=>seen.setup++,boot:()=>{},openApp:()=>seen.opened++,setupAPI:{axPage:o=>o,show:p=>seen.page=p,push:p=>seen.page=p},registerApp:()=>{}};
 class Connector{disconnect(){}onDisconnect(){}connect(){seen.connects++;throw Error('Do not auto-authorize.');}}
 const window={INJ};
 class FixtureWorker{terminate(){}postMessage(message){queueMicrotask(()=>this.onmessage({data:{id:message.id,result:workerResult}}));}}

 const sandbox={Worker:FixtureWorker,crypto:globalThis.crypto,setTimeout,clearTimeout,activationCards,cableArtwork,welcomePage,window,document:{querySelector:s=>s==='#deviceState'?badge:s==='#boot'?{style:{display:'flex'}}:null},localStorage:storage,location:{search,origin:'http://localhost'},URLSearchParams,STORAGE_KEY,PIN_KEY,ATTEMPTS_KEY:PIN_KEY+'.attempts',createPinRecord,checkDevicePin,devicePhase,receiveAddresses,addressQr,InjPassConnector:Connector};
 const source=fs.readFileSync(new URL('../js/real-wallet.mjs',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
 vm.runInNewContext(source,sandbox);
 return {INJ,seen,storage,badge};
}
test('existing encrypted wallet routes to locked verification even with a Home URL',()=>{
 const wallet={address,ciphertext:'unchanged-encrypted-fixture'},c=load({wallet});
 assert.equal(c.seen.home,0);assert.equal(c.seen.page.title,'Unlock device');assert.equal(c.badge.textContent,'Device: locked');
 c.INJ.showHome(true);c.INJ.openApp('assets');assert.equal(c.seen.home,0);assert.equal(c.seen.opened,0);
 c.INJ.boot();c.INJ.routeAfterBoot();assert.equal(c.seen.page.title,'Unlock device');
 assert.equal(c.storage.getItem(STORAGE_KEY),JSON.stringify(wallet));
 const activation=c.INJ.realSetupPage();assert(activation.body.includes('Create Wallet'));assert(activation.body.includes('Connect INJ Pass Pro'));assert(!activation.body.includes('Unlock local wallet'));assert(activation.body.includes('disabled'));
});
test('stored PIN gives a locked keypad, never an automatically unlocked session',async()=>{
 const pin=await createPinRecord('741852',address.toLowerCase()),c=load({wallet:{address,ciphertext:'fixture'},pin});
 assert.equal(c.seen.page.title,'Locked');assert(c.seen.page.body.includes('device-pin'));assert.equal(c.seen.home,0);
 c.INJ.showHome();assert.equal(c.seen.home,0);assert.equal(c.seen.page.title,'Locked');
 const restarted=load({wallet:{address,ciphertext:'fixture'},pin});assert.equal(restarted.seen.page.title,'Locked');
});
test('new activation offers only create/connect; paired devices require real reauthorization',()=>{
 const fresh=load();assert.equal(fresh.seen.setup,1);assert.equal(fresh.badge.textContent,'Device: unactivated');
 const activation=fresh.INJ.realSetupPage();assert(!activation.body.includes('Unlock local wallet'));assert(!activation.body.includes('disabled'));
 fresh.INJ.showLock();assert.equal(fresh.seen.page.title,'Not activated');assert.equal(fresh.seen.home,0);
 const paired=load({paired:{address}});assert.equal(paired.seen.page.title,'Connect INJ Pass Pro');assert(paired.seen.page.body.includes('cable-wire'));assert.equal(paired.seen.connects,0);assert.equal(paired.seen.home,0);
});
function mountPin(page){
 const nodes={'#device-pin':{value:''},'#device-unlock':{disabled:false},'#device-recover':{},'.wallet-error':{textContent:''}};
 const element={isConnected:true,classList:{contains:()=>false},querySelector:s=>nodes[s],querySelectorAll:()=>[]};
 page.mount(element);return nodes;
}
test('correct PIN unlocks only the UI session; locking invalidates a pending verification',async()=>{
 const pin=await createPinRecord('741852',address.toLowerCase()),wallet={address,ciphertext:'unchanged-encrypted-fixture'};
 const c=load({wallet,pin}),nodes=mountPin(c.seen.page);
 nodes['#device-pin'].value='000000';await nodes['#device-unlock'].onclick();assert.equal(c.seen.home,0);assert.match(nodes['.wallet-error'].textContent,/Incorrect/);
 nodes['#device-pin'].value='741852';await nodes['#device-unlock'].onclick();assert.equal(c.seen.home,1);assert.equal(c.badge.textContent,'Device: unlocked');
 assert.equal(c.storage.getItem(STORAGE_KEY),JSON.stringify(wallet));
 c.INJ.showLock();assert.equal(c.badge.textContent,'Device: locked');
 const again=mountPin(c.seen.page);again['#device-pin'].value='741852';const pending=again['#device-unlock'].onclick();c.INJ.showLock();await pending;
 assert.equal(c.seen.home,1);assert.equal(c.badge.textContent,'Device: locked');
});

test('saving a real-mode PIN stops at Welcome; Enter opens Home and a later lock invalidates it',async()=>{
 const wallet={address,ciphertext:'unchanged-encrypted-fixture'};
 async function enroll(c){const verify={'#axGo':{},'#wallet-verify':{value:'fixture-password'},'.wallet-error':{textContent:''}};const element=nodes=>({isConnected:true,classList:{contains:()=>false},querySelector:s=>nodes[s]});c.seen.page.mount(element(verify));await verify['#axGo'].onclick();assert.equal(c.seen.page.title,'Set device PIN');const pin={'#axGo':{},'#pin-new':{value:'741852'},'#pin-confirm':{value:'741852'},'.wallet-error':{textContent:''}};c.seen.page.mount(element(pin));await pin['#axGo'].onclick();assert.equal(c.seen.page.title,'Welcome to INJ Pass Pro');const enter={};c.seen.page.mount({querySelector:()=>enter});return enter;}
 const c=load({wallet,workerResult:{mnemonic:''}}),enter=await enroll(c);assert.equal(c.seen.home,0);assert(c.storage.getItem(PIN_KEY));enter.onclick();assert.equal(c.seen.home,1);assert.equal(c.storage.getItem(STORAGE_KEY),JSON.stringify(wallet));
 const again=load({wallet,workerResult:{mnemonic:''}}),stale=await enroll(again);again.INJ.showLock();stale.onclick();assert.equal(again.seen.home,0);
});
