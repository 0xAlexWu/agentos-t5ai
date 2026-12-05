import {addressQr,receiveAddresses} from './receive-lib.mjs';
import {PIN_KEY,ATTEMPTS_KEY,createPinRecord,checkDevicePin,devicePhase} from './device-lock.mjs';
import {STORAGE_KEY} from './wallet-lib.mjs';
import {InjPassConnector} from './vendor/injpass/index.js';
const INJ=window.INJ,$=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const origin='https://www.injpass.com';
let activeRecord=null,connectedWallet=null,connector=null,creating=false;
try{activeRecord=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');}catch{}
const api=INJ.setupAPI;
const field=(id,title,placeholder)=>`<label class="wallet-field">${title}<input id="${id}" type="password" autocomplete="new-password" minlength="10" maxlength="256" placeholder="${placeholder}" required></label>`;
const error=(p,e)=>{$('.wallet-error',p).textContent=e.message||String(e);};
function workerJob(operation,data){return new Promise((resolve,reject)=>{
 const worker=new Worker('js/wallet-worker.mjs',{type:'module'}),id=crypto.randomUUID();
 const timer=setTimeout(()=>{worker.terminate();reject(Error('Wallet operation timed out. No automatic retry.'));},120000);
 const finish=()=>{clearTimeout(timer);worker.terminate();};
 worker.onerror=()=>{finish();reject(Error('Wallet worker could not start. Reload this page.'));};
 worker.onmessage=({data:message})=>{if(message.id!==id)return;finish();message.error?reject(Error(message.error)):resolve(message.result);};
 worker.postMessage({id,operation,...data});
});}
const PAIRED_KEY='agentos.paired.v1';
let pairedRecord=null,sessionUnlocked=false,sessionEpoch=0,connectingRemote=false;
try{pairedRecord=JSON.parse(localStorage.getItem(PAIRED_KEY)||'null');if(pairedRecord)receiveAddresses(pairedRecord.address);}catch{pairedRecord=null;}
const rawHome=INJ.showHome,rawSetup=INJ.showSetup,rawBoot=INJ.boot,rawOpen=INJ.openApp;
const hasLocal=()=>!!localStorage.getItem(STORAGE_KEY);
const activated=()=>hasLocal()||!!pairedRecord;
const context=()=>String(hasLocal()?(activeRecord?.address||'local-wallet'):(pairedRecord?.address||'')).toLowerCase();
const onTop=p=>p.isConnected&&!p.classList.contains('under');
function syncState(){INJ.state.activated=activated();const e=$('#deviceState');if(e)e.textContent='Device: '+devicePhase({localWallet:hasLocal(),paired:!!pairedRecord,unlocked:sessionUnlocked});}
function savedPin(){try{const r=JSON.parse(localStorage.getItem(PIN_KEY)||'null');return r?.context===context()?r:null;}catch{return null;}}
function enterHome(){sessionUnlocked=true;localStorage.setItem('injpass.activated','1');syncState();rawHome(true);}
function enrollment(page){page.setup=false;page.nav=false;page.cls='device-enrollment dark';return page;}
function pinSetupPage(){return enrollment(api.axPage({step:6,noback:true,icon:'security',title:'Set device PIN',sub:'Choose six digits to unlock this device.',btn:'Save PIN',body:`<label class="wallet-field">New PIN<input id="pin-new" class="pin-entry" type="password" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="new-password"></label><label class="wallet-field">Confirm PIN<input id="pin-confirm" class="pin-entry" type="password" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="new-password"></label><p class="wallet-note">Your wallet password continues to protect your encrypted recovery phrase.</p><p class="wallet-error" role="alert"></p>`,mount(p){$('#axGo',p).onclick=async()=>{
 const a=$('#pin-new',p),b=$('#pin-confirm',p),button=$('#axGo',p);if(button.disabled)return;
 if(!/^\d{6}$/.test(a.value)){error(p,Error('Choose a six-digit PIN.'));return;}if(a.value!==b.value){error(p,Error('PINs do not match.'));return;}
 button.disabled=true;const pin=a.value;a.value=b.value='';const epoch=sessionEpoch;
 try{const record=await createPinRecord(pin,context());if(!onTop(p)||epoch!==sessionEpoch)return;localStorage.setItem(PIN_KEY,JSON.stringify(record));localStorage.removeItem(ATTEMPTS_KEY);enterHome();}catch(e){error(p,e);}finally{button.disabled=false;}
 };}}));}
function verifyWalletPage(){return enrollment(api.axPage({step:6,noback:true,icon:'security',title:'Unlock device',sub:'Already activated. Verify your wallet password once to set a device PIN.',btn:'Verify wallet',body:`${field('wallet-verify','Wallet password','Your existing wallet password')}<p class="wallet-note">Your wallet and recovery phrase will stay unchanged.</p><p class="wallet-error" role="alert"></p>`,mount(p){$('#axGo',p).onclick=async()=>{
 const button=$('#axGo',p);if(button.disabled)return;button.disabled=true;const input=$('#wallet-verify',p),password=input.value;input.value='';const epoch=sessionEpoch;
 try{const opened=await workerJob('unlock',{record:activeRecord,password});opened.mnemonic='';if(onTop(p)&&epoch===sessionEpoch)api.push(pinSetupPage());}catch(e){error(p,e);}finally{button.disabled=false;}
 };}}));}
function lockPage(){return {title:'Locked',nav:false,cls:'device-lock dark',body:`<div class="lock-content"><div class="lock-symbol" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="10" y="21" width="28" height="22" rx="6"/><path d="M16 21V13a8 8 0 0 1 16 0v8"/><circle cx="24" cy="32" r="2"/></svg></div><h1>AgentOS is locked</h1><p>Enter your device PIN</p><input id="device-pin" class="pin-entry" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" aria-label="Device PIN"><div class="lock-keypad">${['1','2','3','4','5','6','7','8','9','','0','⌫'].map(k=>k?`<button type="button" data-digit="${k}" aria-label="${k==='⌫'?'Delete':k}">${k}</button>`:'<span></span>').join('')}</div><p class="wallet-error" role="alert"></p><button class="btn lock-unlock" id="device-unlock">Unlock</button><button class="lock-recover" id="device-recover">${hasLocal()?'Verify wallet password instead':'Reconnect INJ Pass'}</button></div>`,mount(p){
 const input=$('#device-pin',p),button=$('#device-unlock',p);p.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>{input.value=b.dataset.digit==='⌫'?input.value.slice(0,-1):(input.value+b.dataset.digit).slice(0,6);});
 input.oninput=()=>{input.value=input.value.replace(/\D/g,'').slice(0,6);};
 button.onclick=async()=>{if(button.disabled)return;const pin=input.value;input.value='';if(!/^\d{6}$/.test(pin)){error(p,Error('Enter your six-digit PIN.'));return;}button.disabled=true;const epoch=sessionEpoch;
 try{const ok=await checkDevicePin({storage:localStorage,record:savedPin(),pin,context:context()});if(!onTop(p)||epoch!==sessionEpoch)return;if(!ok){error(p,Error('Incorrect PIN. Try again.'));return;}if(!hasLocal()){api.show(connectPage(true));return;}enterHome();}catch(e){error(p,e);}finally{button.disabled=false;}};
 input.onkeydown=e=>{if(e.key==='Enter')button.click();};$('#device-recover',p).onclick=()=>api.show(hasLocal()?verifyWalletPage():connectPage(false));
 }};}
async function connectAuthorized(){
 const epoch=sessionEpoch;connectingRemote=true;
 try{connector?.disconnect();connector=new InjPassConnector({embedUrl:origin+'/embed',mode:'modal',size:{width:'320px',height:'450px'}});
 connector.onDisconnect(()=>{connectedWallet=null;if(!connectingRemote&&sessionUnlocked&&!hasLocal()){INJ.showLock();}});
 const w=await connector.connect();receiveAddresses(w.address);if(epoch!==sessionEpoch){connector.disconnect();throw Error('Connection canceled.');}
 connectedWallet=w;if(!hasLocal()){pairedRecord={address:w.address};localStorage.setItem(PAIRED_KEY,JSON.stringify(pairedRecord));}syncState();return w;
 }finally{connectingRemote=false;}
}
function connectPage(pinVerified=false){return api.axPage({cls:'connect-stage',step:3,icon:'pair',title:'Connect INJ Pass',sub:'Connect and approve in your INJ Pass wallet.',btn:'Open INJ Pass',body:`<div class="cable-link"><div class="cable-device"><img src="assets/logo.svg" alt="AgentOS"><small>AgentOS</small></div><svg class="cable-wire" viewBox="0 0 110 90" aria-hidden="true"><defs><linearGradient id="cableMetal"><stop stop-color="#eef0f5"/><stop offset=".5" stop-color="#717b90"/><stop offset="1" stop-color="#d9deeb"/></linearGradient></defs><path d="M4 30h12c30 0 12 37 42 37h13c19 0 8-37 29-37h6" fill="none" stroke="#050608" stroke-width="9"/><path d="M4 29h12c30 0 12 37 42 37h13c19 0 8-37 29-37h6" fill="none" stroke="url(#cableMetal)" stroke-width="5"/><rect x="1" y="23" width="12" height="13" rx="3" fill="url(#cableMetal)"/><rect x="97" y="23" width="12" height="13" rx="3" fill="url(#cableMetal)"/></svg><div class="cable-phone"><img src="assets/logo.svg" alt="INJ Pass"><small>INJ Pass</small></div></div><p class="wallet-note">In this preview, INJ Pass opens for secure web authorization. USB cable pairing requires device integration.</p><p class="wallet-error" role="alert"></p>`,mount(p){$('#axGo',p).onclick=async()=>{
 const b=$('#axGo',p);if(b.disabled)return;b.disabled=true;b.textContent='Waiting for INJ Pass…';
 try{await connectAuthorized();if(!onTop(p))return;if(pinVerified&&savedPin())enterHome();else api.push(pinSetupPage());}catch(e){error(p,e);}finally{b.disabled=false;b.textContent='Open INJ Pass';}
 };}});}
INJ.showLock=()=>{sessionEpoch++;sessionUnlocked=false;connectedWallet=null;connector?.disconnect();syncState();
 if(!activated()){api.show({title:'Not activated',nav:false,cls:'device-lock dark',body:'<div class="lock-content"><h1>Set up AgentOS</h1><p>This device has not been activated.</p><button class="btn" id="lock-activate">Activate</button></div>',mount(p){$('#lock-activate',p).onclick=()=>rawSetup();}});return;}
 api.show(savedPin()?lockPage():hasLocal()?verifyWalletPage():connectPage(false));
};
INJ.showHome=animate=>{syncState();if(!activated()){rawSetup();return;}if(!sessionUnlocked){INJ.showLock();return;}rawHome(animate);};
INJ.openApp=(id,element)=>{if(!sessionUnlocked){INJ.showLock();return;}rawOpen(id,element);};
INJ.showSetup=()=>{syncState();rawSetup();};
INJ.boot=options=>{sessionEpoch++;sessionUnlocked=false;connectedWallet=null;connector?.disconnect();syncState();rawBoot(options);};
INJ.routeAfterBoot=()=>{syncState();activated()?INJ.showLock():rawSetup();};

INJ.realSetupPage=function(){
 const already=activated();
 return api.axPage({step:2,icon:'keypad',title:'Activate AgentOS',sub:'Create a new wallet or connect your INJ Pass.',btn:null,body:`<div class="wallet-options activation-options"><button id="wallet-new" ${already?'disabled':''}><div class="option-art">＋</div><b>Create Wallet</b><small>A new wallet, encrypted on this device</small><span>›</span></button><button id="wallet-link" ${already?'disabled':''}><div class="option-art">↔</div><b>Connect INJ Pass</b><small>Link your existing INJ Pass wallet</small><span>›</span></button></div>${already?'<p class="wallet-note">This device is already activated. Open Lock Screen in Flow to unlock it.</p>':''}<p class="wallet-error" role="alert"></p>`,mount(p){$('#wallet-new',p).onclick=()=>{if(!activated())api.push(createPage());};$('#wallet-link',p).onclick=()=>{if(!activated())api.push(connectPage());};}});
};
async function microphoneSample(){
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});let ctx;
 try{
  ctx=new AudioContext();await ctx.resume();const source=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();analyser.fftSize=2048;source.connect(analyser);const samples=new Float32Array(2048),chunks=[];
  for(let i=0;i<50;i++){analyser.getFloatTimeDomainData(samples);chunks.push(new Uint8Array(samples.buffer.slice(0)));await new Promise(r=>setTimeout(r,40));}
  const out=new Uint8Array(chunks.reduce((n,c)=>n+c.length,0));let at=0;for(const c of chunks){out.set(c,at);at+=c.length;c.fill(0);}samples.fill(0);return out;
 }finally{stream.getTracks().forEach(t=>t.stop());await ctx?.close();}
}
function createPage(){return api.axPage({step:3,icon:'keypad',title:'Protect your wallet',sub:'Create a wallet password. This is separate from a device PIN.',btn:'Create wallet',body:`<form id="wallet-form">${field('wallet-password','Wallet password','At least 10 characters')}${field('wallet-confirm','Confirm password','Enter password again')}<label class="wallet-mic"><input type="checkbox" id="wallet-mic"> Add microphone samples (optional)</label></form><p class="wallet-note">Secure system randomness is always used. Microphone noise is supplementary and is not treated as a guaranteed source of entropy.</p><p class="wallet-error" role="alert"></p>`,mount(p){$('#axGo',p).onclick=async()=>{
 if(creating)return;const a=$('#wallet-password',p),b=$('#wallet-confirm',p);if(!a.reportValidity())return;if(a.value!==b.value){error(p,Error('Passwords do not match.'));return;}if(localStorage.getItem(STORAGE_KEY)){error(p,Error('A local wallet already exists. Unlock it instead.'));return;}
 creating=true;const button=$('#axGo',p);button.disabled=true;let mic=new Uint8Array();
 try{
 if($('#wallet-mic',p).checked){button.textContent='Collecting microphone samples…';mic=await microphoneSample();}
 button.textContent='Creating wallet…';const password=a.value;a.value='';b.value='';const result=await workerJob('create',{password,microphoneBytes:mic});if(!p.isConnected||p.classList.contains('enter')||p.classList.contains('under')){result.mnemonic='';return;}api.push(backupPage(result));
 }catch(e){error(p,e);}finally{mic.fill(0);creating=false;button.disabled=false;button.textContent='Create wallet';}
 };}});}
function backupPage(draft){return api.axPage({step:5,icon:'keypad',title:'Back up your wallet',sub:'Write these 24 words down privately, in order.',btn:'Save encrypted wallet',body:`<ol class="wallet-words">${draft.mnemonic.split(' ').map(w=>`<li>${esc(w)}</li>`).join('')}</ol><p class="wallet-address">${esc(draft.record.injectiveAddress)}</p><label class="wallet-mic"><input type="checkbox" id="wallet-backed-up"> I saved my recovery phrase.</label><p class="wallet-error" role="alert"></p>`,mount(p){const button=$('#axGo',p);button.disabled=true;$('#wallet-backed-up',p).onchange=e=>button.disabled=!e.target.checked;button.onclick=()=>{
 try{
 if(!$('#wallet-backed-up',p).checked)return;
 if(localStorage.getItem(STORAGE_KEY))throw Error('An existing wallet will not be overwritten.');
 localStorage.setItem(STORAGE_KEY,JSON.stringify(draft.record));const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));if(saved.ciphertext!==draft.record.ciphertext)throw Error('Wallet storage verification failed.');
 activeRecord=draft.record;draft.mnemonic='';p.querySelector('.wallet-words').replaceChildren();syncState();api.push(pinSetupPage());
 }catch(e){error(p,e);}
 };},unmount(){draft.mnemonic='';}});}
const current=()=>sessionUnlocked?(connectedWallet||(activeRecord?{address:activeRecord.address,injectiveAddress:activeRecord.injectiveAddress}:null)):null;
function simple(title,body,mount){return {title,body:`<div class="wallet-app-content">${body}</div>`,mount};}
const noWallet=()=>simple('Wallet','<h2>No wallet connected</h2><p>Create a wallet in Activation or authorize INJ Pass.</p><button class="btn dark" id="wallet-setup">Set up wallet</button>',p=>{$('#wallet-setup',p).onclick=()=>{INJ.closeApp();INJ.showSetup();};});
INJ.registerApp('assets',()=>{
 const w=current();if(!w)return noWallet();return simple('Assets',`<p class="wallet-note">Injective EVM mainnet · live balance</p><h1 id="live-balance">— INJ</h1><p class="wallet-address">${esc(w.address)}</p><p id="live-state">Reading network…</p><p class="wallet-note">Generated addresses have zero balance until funded. This preview has not been audited as a production wallet.</p>`,async p=>{
 try{
 const request=async(method,params=[])=>{const response=await fetch('https://sentry.evm-rpc.injective.network/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:crypto.randomUUID(),method,params}),signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error('RPC HTTP '+response.status);const data=await response.json();if(data.error)throw Error(data.error.message);return data.result;};
 const [chain,balance]=await Promise.all([request('eth_chainId'),request('eth_getBalance',[w.address,'latest'])]);if(BigInt(chain)!==1776n)throw Error('Unexpected network.');if(!p.isConnected)return;
 const n=BigInt(balance),fraction=(n%10n**18n).toString().padStart(18,'0').slice(0,6).replace(/0+$/,'');$('#live-balance',p).textContent=(n/10n**18n).toString()+(fraction?'.'+fraction:'')+' INJ';$('#live-state',p).textContent='Live native INJ balance';
 }catch(e){if(p.isConnected)$('#live-state',p).textContent='Balance unavailable: '+e.message;}
 });
});
INJ.registerApp('receive',()=>{
 const w=current();if(!w)return noWallet();
 let addresses;try{addresses=receiveAddresses(w.address);}catch{return simple('Receive','<h2>Address unavailable</h2><p>Reconnect your wallet to verify its receiving address.</p>');}
 return simple('Receive',`<section class="receive-single"><h3 id="receive-format">INJ</h3><div id="receive-qr">${addressQr(addresses.injectiveAddress)}</div><p class="wallet-address" id="receive-address">${esc(addresses.injectiveAddress)}</p><button class="btn dark" id="receive-toggle">Show EVM</button></section>`,p=>{
  let evm=false;
  $('#receive-toggle',p).onclick=()=>{
   evm=!evm;
   $('#receive-format',p).textContent=evm?'EVM':'INJ';
   $('#receive-address',p).textContent=evm?addresses.address:addresses.injectiveAddress;
   $('#receive-qr',p).innerHTML=addressQr(evm?addresses.address:addresses.injectiveAddress);
   $('#receive-toggle',p).textContent=evm?'Show INJ':'Show EVM';
  };
 });
});
INJ.registerApp('pair',()=>simple('Pairing',`<h2>Pair with INJ Pass</h2><p>${connectedWallet?'INJ Pass wallet authorized for this browser session.':'No phone or INJ Pass wallet connected.'}</p>${connectedWallet?`<p class="wallet-address">${esc(connectedWallet.address)}</p><button class="btn dark" id="pair-disconnect">Disconnect INJ Pass</button>`:'<button class="btn dark" id="pair-connect">Connect INJ Pass</button>'}<p class="wallet-note">Wallet authorization uses the INJ Pass web connector. Native Bluetooth phone pairing is not connected in this preview.</p><p class="wallet-error" role="alert"></p>`,p=>{
 const disconnect=$('#pair-disconnect',p);if(disconnect)disconnect.onclick=()=>{connector?.disconnect();connectedWallet=null;INJ.closeApp();};
 const connect=$('#pair-connect',p);if(connect)connect.onclick=async()=>{connect.disabled=true;try{await connectAuthorized();INJ.closeApp();}catch(e){error(p,e);}finally{connect.disabled=false;}};
}));
INJ.registerApp('send',()=>simple('Send','<h2>Signing integration pending</h2><p>Native device signing, fee review and network verification are not connected. No transfer is simulated or submitted here.</p>'));
INJ.registerApp('multisig',()=>simple('Multisig','<h2>No vault connected</h2><p>A real multisig contract and signer policy are required. No approvals or executed transactions are simulated.</p>'));
INJ.registerApp('snow',()=>simple('Cold Mode','<h2>Hardware control required</h2><p>This browser cannot turn off your board’s Wi-Fi, Bluetooth or camera. Air-gapped mode is not active.</p>'));
INJ.registerApp('history',()=>{const w=current();return simple('History',w?`<a href="https://blockscout.injective.network/address/${esc(w.address)}" target="_blank" rel="noopener noreferrer">View actual mainnet activity ↗</a>`:'<p>No wallet connected.</p>');});
INJ.registerApp('network',()=>simple('Network','<h2>Device radios</h2><p>Board Wi-Fi and BLE drivers are not connected to this browser. No scan or pairing is simulated.</p><p>This page uses the computer’s internet connection.</p>'));
INJ.registerApp('security',()=>simple('Security',`<h2>Device protection</h2><p>${savedPin()?'Device PIN enabled.':'Device PIN not configured.'}</p><button class="btn dark" id="security-lock">Lock Device</button><button class="btn ghost" id="security-pin">Change PIN</button><p class="wallet-note">The PIN unlocks this browser interface. Your wallet password still protects its encrypted recovery phrase. Native PIN and secure boot integration remain pending.</p>`,p=>{$('#security-lock',p).onclick=()=>INJ.showLock();$('#security-pin',p).onclick=()=>{INJ.showLock();api.show(hasLocal()?verifyWalletPage():connectPage(false));};}));

for(const id of ['swap','stake','pay','nfc'])INJ.registerApp(id,()=>simple('Integration pending','<h2>Device integration required</h2><p>No radio pairing, approval, swap, staking or payment is simulated in this development build.</p>'));
INJ.realWalletReady=true;syncState();
const initial=new URLSearchParams(location.search).get('screen');
if(initial==='lock'||initial==='home'||INJ.pendingLock||INJ.pendingHome){INJ.pendingHome=INJ.pendingLock=false;INJ.routeAfterBoot();}
else if(initial!=='boot'&&$('#boot').style.display!=='flex'&&$('#boot').style.display!=='block'&&activated())INJ.showLock();
