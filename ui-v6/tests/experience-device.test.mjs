import {registerExperienceDevice} from '../js/experience-device.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ExperienceDevice,KNOWN_NETWORKS} from '../js/experience-device-state.mjs';
function fixture(){let next=0,now=0;const jobs=new Map();const device=new ExperienceDevice({schedule:(fn,delay)=>{jobs.set(++next,{fn,at:now+delay});return next;},cancel:id=>jobs.delete(id)});function advance(ms){const end=now+ms;while(true){const first=[...jobs.entries()].filter(([,j])=>j.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!first)break;const [id,job]=first;jobs.delete(id);now=job.at;job.fn();}now=end;}return {device,advance};}
test('requested Wi-Fi networks join, switch, forget and cancel correctly without device APIs',()=>{
 assert.deepEqual(KNOWN_NETWORKS.map(n=>n.ssid),['Kjevent03','Kjevent05','Kojin_Event01','YANH']);assert.equal(KNOWN_NETWORKS.at(-1).secure,false);
 const {device:d,advance}=fixture();d.join('Kjevent03');assert.equal(d.state.joining,'Kjevent03');advance(850);assert.equal(d.state.connected,'Kjevent03');d.join('Kjevent05');d.join('YANH');advance(850);assert.equal(d.state.connected,'YANH');d.forget();assert.equal(d.state.connected,null);
 d.join('Kjevent03');d.setWifi(false);advance(1000);assert.equal(d.state.connected,null);assert.equal(d.join('YANH'),false);
});
test('Snowflake completes radios, entropy and keys; exit restores connections and cancels stale work',()=>{
 const {device:d,advance}=fixture();d.join('Kjevent03');advance(850);d.setBluetooth(false);d.beginCold();assert(d.state.cold);assert(!d.state.wifi&&!d.state.bluetooth&&!d.state.external&&!d.state.camera);assert.equal(d.state.connected,null);assert.equal(d.join('YANH'),false);assert.equal(d.setWifi(true),false);
 advance(1500);assert.equal(d.state.coldStep,4);advance(150);assert.equal(d.state.coldPhase,'entropy');advance(1000);assert.equal(d.state.coldPhase,'keys');advance(1100);assert.equal(d.state.coldPhase,'ready');assert(d.state.keyReady);
 d.exitCold();assert.equal(d.state.connected,'Kjevent03');assert(d.state.wifi&&d.state.camera&&d.state.external);assert.equal(d.state.bluetooth,false);assert(d.state.keyReady);
 d.beginCold();advance(400);d.exitCold();advance(5000);assert.equal(d.state.coldPhase,'idle');assert.equal(d.state.connected,'Kjevent03');
});
test('activation requires a connection and cannot finish if connectivity is lost',()=>{
 const {device:d,advance}=fixture();assert.equal(d.startActivation(),false);assert.equal(d.state.activation,'offline');d.join('Kjevent03');advance(850);assert(d.startActivation());advance(800);d.setWifi(false);advance(2000);assert.equal(d.state.activation,'offline');
 d.setWifi(true);d.join('Kjevent05');advance(850);d.startActivation();advance(1600);assert.equal(d.state.activation,'complete');d.startActivation();d.beginCold();advance(2000);assert.equal(d.state.activation,'offline');
});
test('shared subscriptions update every surface, unsubscribe cleanly and clear notifications',()=>{
 const {device:d,advance}=fixture();let calls=0,seen=null;const unsubscribe=d.subscribe(s=>{calls++;seen={...s};});d.join('YANH');advance(850);assert.equal(seen.connected,'YANH');d.beginCold();assert.equal(seen.cold,true);assert.equal(seen.wifi,false);const count=calls;unsubscribe();d.exitCold();assert.equal(calls,count);d.clearNotifications();assert.equal(d.state.notifications.length,0);
});
test('experience device adapter has no wallet, storage, real network or radio access',()=>{
 const source=fs.readFileSync(new URL('../js/experience-device.mjs',import.meta.url),'utf8')+fs.readFileSync(new URL('../js/experience-device-state.mjs',import.meta.url),'utf8');assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|navigator\.|real-wallet|wallet-lib|InjPassConnector/);
});

test('browser timers are invoked without binding the device instance as their receiver',()=>{
 const source=fs.readFileSync(new URL('../js/experience-device-state.mjs',import.meta.url),'utf8').replaceAll('export ','');let callback;
 const context={setTimeout:function(fn){assert.equal(this?.state,undefined);callback=fn;return 1;},clearTimeout:function(){assert.equal(this?.state,undefined);}};
 vm.runInNewContext(source+"\nconst d=new ExperienceDevice();d.join('YANH');",context);assert.equal(typeof callback,'function');callback();
});

test('activation Skip is enabled offline and opens the Snowflake mode screen',()=>{
 let seen=null;const INJ={setupAPI:{axPage:o=>o,push:p=>seen=p,show:p=>seen=p},registerApp(){},decorateApps(){},realSetupPage:()=>({title:'Wallet setup'})};const d=registerExperienceDevice(INJ),footer={},root={querySelector:()=>({addEventListener(){}}),querySelectorAll:()=>[]};
 const page=INJ.activationNetworkPage();assert.equal(page.btn,'Skip');page.mount({querySelector:s=>s==='.wifi-content'?root:footer});assert.equal(footer.disabled,false);assert.equal(d.state.connected,null);footer.onclick();assert.equal(seen.title,'Snowflake mode');assert.equal(seen.sub,'INJ Pass Pro will be used in Snowflake mode.');assert.match(seen.body,/aria-label="Snowflake"/);assert.equal(d.state.cold,false);
 const button={};seen.mount({querySelector:()=>button});button.onclick({currentTarget:{}});assert.equal(d.state.cold,true);assert.equal(seen.title,'Wallet setup');d.exitCold();page.unmount();
});
test('choosing an open network still advances to online activation',()=>{
 let seen=null;const INJ={setupAPI:{axPage:o=>o,push:p=>seen=p,show:p=>seen=p},registerApp(){},decorateApps(){}};const d=registerExperienceDevice(INJ),pending=[];d.schedule=fn=>{pending.push(fn);return pending.length;};d.cancel=()=>{};
 const join={dataset:{ssid:'YANH'}},root={querySelector:()=>({addEventListener(){}}),querySelectorAll:s=>s==='[data-ssid]'?[join]:[]},page=INJ.activationNetworkPage();page.mount({querySelector:s=>s==='.wifi-content'?root:{}});join.onclick();assert.equal(seen.title,'Connecting to Wi-Fi');const connecting=seen;connecting.mount({isConnected:true});pending.shift()();assert.equal(seen.title,'Activating INJ Pass Pro');connecting.unmount();page.unmount();
});
