import {addressQr,receiveAddresses} from './receive-lib.mjs';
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
function localReadyPage(){return api.axPage({step:6,noback:true,icon:'check',title:'Wallet ready',sub:'Your wallet is created and encrypted on this browser.',btn:'Start using AgentOS',body:`<div class="wallet-result"><small>Injective address</small><p>${esc(activeRecord?.injectiveAddress||connectedWallet?.address)}</p><small>Private keys are not uploaded to a backend.</small></div>`,mount(p){$('#axGo',p).onclick=()=>{localStorage.setItem('injpass.activated','1');INJ.state.activated=true;$('#setup').style.display='none';INJ.showHome(true);};}});}
INJ.realSetupPage=function(){
 return api.axPage({step:2,icon:'keypad',title:'Your wallet',sub:'Create a real wallet, or connect your INJ Pass wallet.',btn:null,body:`<div class="wallet-options"><button id="wallet-new"><b>${activeRecord?'Unlock local wallet':'Create a wallet'}</b><small>${activeRecord?'Use your wallet password':'24-word recovery phrase · encrypted locally'}</small><span>›</span></button><button id="wallet-link"><b>Connect INJ Pass</b><small>Authorize an existing wallet</small><span>›</span></button></div><p class="wallet-note">Browser preview uses your computer’s secure random source. Board microphone and radio drivers are separate integrations.</p><p class="wallet-error" role="alert"></p>`,mount(p){$('#wallet-new',p).onclick=()=>api.push(activeRecord?unlockPage():createPage());$('#wallet-link',p).onclick=async()=>{
 const b=$('#wallet-link',p);b.disabled=true;
 try{
 connector?.disconnect();connector=new InjPassConnector({embedUrl:origin+'/embed',mode:'modal',size:{width:'320px',height:'450px'}});connector.onDisconnect(()=>{connectedWallet=null;});
 const w=await connector.connect();if(!/^0x[0-9a-fA-F]{40}$/.test(w.address)||/^0x0{40}$/i.test(w.address))throw Error('Invalid wallet address.');connectedWallet=w;
 api.push(api.axPage({step:6,icon:'check',title:'Wallet connected',sub:'Authorized for this browser session.',btn:'Continue',body:`<p class="wallet-address">${esc(w.address)}</p>`,mount(q){$('#axGo',q).onclick=()=>{INJ.state.activated=true;$('#setup').style.display='none';INJ.showHome(true);};}}));
 }catch(e){error(p,{message:e.message+' The INJ Pass deployment must allow '+location.origin+'.'});}finally{b.disabled=false;}
 };}});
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
 activeRecord=draft.record;draft.mnemonic='';p.querySelector('.wallet-words').replaceChildren();api.push(localReadyPage());
 }catch(e){error(p,e);}
 };},unmount(){draft.mnemonic='';}});}
function unlockPage(){return api.axPage({step:3,icon:'keypad',title:'Unlock your wallet',sub:'Enter the password for your encrypted local wallet.',btn:'Unlock',body:`${field('wallet-unlock','Wallet password','Enter your password')}<p class="wallet-error" role="alert"></p>`,mount(p){$('#axGo',p).onclick=async()=>{const b=$('#axGo',p);if(b.disabled)return;b.disabled=true;try{const i=$('#wallet-unlock',p);const opened=await workerJob('unlock',{record:activeRecord,password:i.value});i.value='';opened.mnemonic='';api.push(localReadyPage());}catch(e){error(p,e);}finally{b.disabled=false;}};}});}
const current=()=>connectedWallet||(activeRecord?{address:activeRecord.address,injectiveAddress:activeRecord.injectiveAddress}:null);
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
 const connect=$('#pair-connect',p);if(connect)connect.onclick=async()=>{connect.disabled=true;try{connector?.disconnect();connector=new InjPassConnector({embedUrl:origin+'/embed',mode:'modal',size:{width:'320px',height:'450px'}});connector.onDisconnect(()=>{connectedWallet=null;});const w=await connector.connect();receiveAddresses(w.address);connectedWallet=w;INJ.closeApp();}catch(e){error(p,e);}finally{connect.disabled=false;}};
}));
INJ.registerApp('send',()=>simple('Send','<h2>Signing integration pending</h2><p>Native device signing, fee review and network verification are not connected. No transfer is simulated or submitted here.</p>'));
INJ.registerApp('multisig',()=>simple('Multisig','<h2>No vault connected</h2><p>A real multisig contract and signer policy are required. No approvals or executed transactions are simulated.</p>'));
INJ.registerApp('snow',()=>simple('Cold Mode','<h2>Hardware control required</h2><p>This browser cannot turn off your board’s Wi-Fi, Bluetooth or camera. Air-gapped mode is not active.</p>'));
INJ.registerApp('history',()=>{const w=current();return simple('History',w?`<a href="https://blockscout.injective.network/address/${esc(w.address)}" target="_blank" rel="noopener noreferrer">View actual mainnet activity ↗</a>`:'<p>No wallet connected.</p>');});
INJ.registerApp('network',()=>simple('Network','<h2>Device radios</h2><p>Board Wi-Fi and BLE drivers are not connected to this browser. No scan or pairing is simulated.</p><p>This page uses the computer’s internet connection.</p>'));
INJ.registerApp('security',()=>simple('Security',`<h2>Wallet protection</h2><p>${activeRecord?'AES-256-GCM encrypted recovery phrase, protected by your wallet password.':'No local wallet stored.'}</p><p>Passwords and recovery phrases are not uploaded to INJ Pass or any backend. Device PIN and secure boot require native firmware implementation.</p>`));

for(const id of ['swap','stake','pay','nfc'])INJ.registerApp(id,()=>simple('Integration pending','<h2>Device integration required</h2><p>No radio pairing, approval, swap, staking or payment is simulated in this development build.</p>'));
INJ.realWalletReady=true;
