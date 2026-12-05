import {VAULT_KEY,sealProfile,openProfile,updateProfile} from './vault.mjs';
import {InjPassConnector} from './vendor/injpass/index.js';
const $=s=>document.querySelector(s),screen=$('#activation');
const origin='https://www.injpass.com';
const rpc='https://sentry.evm-rpc.injective.network/';
const steps=['welcome','language','network','security','wallet','chat','ready'];
let step='welcome',profile={language:'en',walletAddress:null,chatEnabled:false,activated:false},key=null,record=null,unlocked=false,connector=null,wallet=null,busy=false,generation=0,lastActivity=Date.now();
let persistQueue=Promise.resolve();
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const short=s=>s?`${s.slice(0,8)}…${s.slice(-6)}`:'Not connected';
const copy={en:{welcome:'Hello.',intro:'Welcome to AgentOS.<br>Let’s get you set up.',start:'Set up AgentOS',language:'Language',languageSub:'Choose your preferred setup language.',continue:'Continue',network:'Get connected',networkSub:'An internet connection brings your AgentOS to life.',security:'Create a password',securitySub:'A little protection for your personal space.',wallet:'Set up your wallet',walletSub:'Start fresh or bring your INJ Pass wallet.',chat:'Your personal agent',chatSub:'Connect with INJ Pass Chat to get more from your wallet.',ready:'You’re all set.',readySub:'Welcome to your home screen.',enter:'Enter AgentOS',unlock:'Welcome back.',unlockSub:'Unlock your encrypted activation profile to continue.',back:'Back'},zh:{welcome:'你好，忍者。',intro:'你的世界，尽在掌中。<br>一起设置你的 AgentOS。',start:'设置 AgentOS',language:'选择语言',languageSub:'选择激活流程的语言。应用预览仍使用英文。',continue:'继续',network:'保持连接',networkSub:'当前预览使用电脑的网络连接。',security:'为你而设。<br>私密守护。',securitySub:'设置解锁密码，在当前浏览器加密你的激活资料。',wallet:'你的钱包。<br>由你选择。',walletSub:'前往 INJ Pass 创建钱包，或授权已有钱包。私钥保留在 INJ Pass。',chat:'认识你的智能体。',chatSub:'在 INJ Pass Chat 中使用你的 INJ Pass 钱包。聊天身份验证在 INJ Pass 完成。',ready:'一切就绪。',readySub:'你的 AgentOS 已准备就绪。',enter:'进入 AgentOS',unlock:'欢迎回来。',unlockSub:'解锁已加密的激活资料，继续使用。',back:'返回'}};
const t=id=>(copy[profile.language]||copy.en)[id];
function loadRecord(){try{const raw=localStorage.getItem(VAULT_KEY);record=raw?JSON.parse(raw):null;return !!record;}catch{record=null;return false;}}
async function persist(){
 if(!key||!record)return;
 const activeKey=key,activeRecord=record,snapshot=structuredClone(profile),epoch=generation;
 const work=persistQueue.then(async()=>{const encrypted=await updateProfile(record||activeRecord,activeKey,snapshot);if(epoch!==generation)return;localStorage.setItem(VAULT_KEY,JSON.stringify(encrypted));record=encrypted;});
 persistQueue=work.catch(()=>{});return work;
}
function feedback(message){const el=screen.hidden?$('#wallet-error'):$('#setup-error');if(el){el.textContent=message;el.hidden=false;}else window.toast(message);}
function card(id,title,sub,badge='›',selected=false){return `<button class="setup-card${selected?' selected':''}" data-setup="${id}" ${id==='en'||id==='zh'?`aria-pressed="${selected}"`: ''}><span>${title}${sub?`<small>${sub}</small>`:''}</span><span aria-hidden="true" class="check ${id==='en'||id==='zh'?'selection':''}">${badge}</span></button>`;}
function layout(content,primary,secondary=''){
 screen.dataset.step=step;
 const count=steps.indexOf(step);
 screen.innerHTML=`<div class="setup-top"><button id="setup-back" aria-label="Back" ${step==='welcome'||step==='unlock'?'class="setup-brand"':''}>${step==='welcome'||step==='unlock'?'INJ PASS':'‹ '+t('back')}</button><span class="setup-count">${count>0?count+' / 6':'AgentOS'}</span></div><div class="setup-content ${step==='welcome'?'setup-welcome':''}">${content}<p class="setup-error" id="setup-error" role="alert" hidden></p></div><div class="setup-footer">${primary?`<button class="primary" id="setup-next">${primary}</button>`:''}${secondary}<p class="setup-footnote">${step==='unlock'?'Your password stays on this browser.':'INJ Pass · AgentOS'}</p></div>`;
 $('#setup-back').onclick=()=>{if(busy||step==='unlock'||step==='welcome')return;const n=steps.indexOf(step);if(n>0){step=steps[n-1];if(step==='security'&&key)step='network';render();}};
 screen.querySelectorAll('[data-setup]').forEach(b=>b.onclick=()=>action(b.dataset.setup));
}
const icons={
 language:'<circle cx="24" cy="24" r="18"/><ellipse cx="24" cy="24" rx="8" ry="18"/><path d="M7 17h34M7 31h34M24 6v36"/>',
 network:'<path d="M5 18a30 30 0 0 1 38 0M11 25a20 20 0 0 1 26 0M18 32a10 10 0 0 1 12 0"/><circle cx="24" cy="39" r="1.5" fill="currentColor" stroke="none"/>',
 security:'<rect x="10" y="21" width="28" height="23" rx="6"/><path d="M15 21V14a9 9 0 0 1 18 0v7M24 30v6"/>',
 unlock:'<rect x="10" y="21" width="28" height="23" rx="6"/><path d="M15 21V14a9 9 0 0 1 18 0v7M24 30v6"/>',
 wallet:'<rect x="6" y="13" width="36" height="28" rx="6"/><path d="M11 13V9a3 3 0 0 1 3-3h21v7M33 23h9v10h-9a5 5 0 0 1 0-10Z"/><circle cx="34" cy="28" r="1" fill="currentColor"/>',
 chat:'<path d="M39 31a17 17 0 1 0-27 7l-3 7 10-4a17 17 0 0 0 20-10Z"/><path d="M15 22h18M15 29h11"/>'
};
function heading(title,sub){return `<div class="setup-symbol" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[step]||''}</svg></div><h1 class="setup-title">${title}</h1><p class="setup-copy">${sub}</p>`;}
function render(){
 if(step==='welcome'){
 layout(`<img class="setup-art" src="assets/prism.svg" alt="INJ Pass prism"><h1 class="setup-title center">${t('welcome')}</h1><p class="setup-copy center">${t('intro')}</p>`,t('start'));$('#setup-next').onclick=()=>go('language');
 }else if(step==='language'){
 layout(heading(t('language'),t('languageSub'))+card('en','English','', '✓',profile.language==='en')+card('zh','简体中文','Simplified Chinese','✓',profile.language==='zh'),t('continue'));$('#setup-next').onclick=()=>go('network');
 }else if(step==='network'){
 layout(heading(t('network'),t('networkSub'))+card('internet','Computer connection',navigator.onLine?'Using this computer’s internet':'Computer is offline',navigator.onLine?'◉':'○')+card('wifi','Wi-Fi','Not available in this preview','○')+card('bluetooth','Bluetooth','Not available in this preview','○')+'<p class="setup-security">Wi-Fi and Bluetooth setup will be available on the device. This preview uses your computer’s connection.</p>',t('continue'));$('#setup-next').onclick=()=>go(key?'wallet':'security');
 }else if(step==='security'){
 layout(heading(t('security'),t('securitySub'))+'<form id="setup-security-form"><label class="field">Unlock password<input id="setup-password" type="password" autocomplete="new-password" minlength="10" maxlength="256" placeholder="At least 10 characters" required></label><label class="field">Confirm password<input id="setup-confirm" type="password" autocomplete="new-password" maxlength="256" placeholder="Enter password again" required></label><button hidden type="submit"></button></form><p class="setup-security">Use at least 10 characters. Keep your password safe — it can’t be recovered.</p>','Continue');
 $('#setup-next').onclick=secure;$('#setup-security-form').onsubmit=e=>{e.preventDefault();secure();};
 }else if(step==='wallet'){
 layout(heading(t('wallet'),t('walletSub'))+card('create','Create a new wallet','Get started with INJ Pass','＋')+card('connect',wallet?'Wallet connected':'Connect INJ Pass',wallet?short(wallet.address):'Use a wallet you already have',wallet?'✓':'↗')+(wallet?'<p class="setup-activity">Connected for this session. You can disconnect in Settings.</p>':'<p class="setup-security">Wallet setup opens INJ Pass. Once you’re done, return here to connect.</p>'),t('continue'),wallet?'':'<button class="setup-secondary" id="setup-later">Set Up Later</button>');$('#setup-next').onclick=()=>wallet?go('chat'):feedback('Create or connect your wallet, or choose Set Up Later.');if($('#setup-later'))$('#setup-later').onclick=()=>go('chat');
 }else if(step==='chat'){
 layout(heading(t('chat'),t('chatSub'))+card('chat','Open INJ Pass Chat','Continue on injpass.com · sign in there','↗')+card('chat-enable','Chat shortcut',profile.chatEnabled?'Shown in Assistant':'Add a shortcut to Assistant',profile.chatEnabled?'✓':'＋')+'<p class="setup-security">Your local password stays private. You’ll sign in to Chat on INJ Pass.</p>',t('continue'));$('#setup-next').onclick=()=>go('ready');
 }else if(step==='ready'){
 layout(`<img class="setup-art" src="assets/prism.svg" alt=""><h1 class="setup-title center">${t('ready')}</h1><p class="setup-copy center">${t('readySub')}</p><div class="setup-card"><span>Device security<small>Encrypted activation profile</small></span><span>✓</span></div><div class="setup-card"><span>Wallet<small>${wallet?escape(short(wallet.address)):'Not connected · set up in Wallet'}</small></span><span>${wallet?'✓':'○'}</span></div><div class="setup-card"><span>Connectivity<small>Computer internet · board radios pending</small></span><span>⌁</span></div>`,t('enter'));$('#setup-next').onclick=finish;
 }else if(step==='unlock'){
 layout(heading(t('unlock'),t('unlockSub'))+'<form id="setup-unlock-form"><label class="field">Unlock password<input id="unlock-password" type="password" autocomplete="current-password" placeholder="Enter your password" maxlength="256" required></label><button type="submit" hidden></button></form><p class="setup-security">Your wallet remains with INJ Pass. This password decrypts the AgentOS activation profile stored in this browser.</p>','Unlock AgentOS');$('#setup-next').onclick=unlock;$('#setup-unlock-form').onsubmit=e=>{e.preventDefault();unlock();};
 }
}
function go(next){if(busy)return;step=next;render();}
async function secure(){
 if(busy)return;const input=$('#setup-password'),confirm=$('#setup-confirm');
 if(!input.reportValidity())return;if(input.value!==confirm.value){feedback('Passwords do not match.');return;}
 busy=true;$('#setup-next').disabled=true;$('#setup-next').textContent='Encrypting…';
 try{const sealed=await sealProfile(profile,input.value);localStorage.setItem(VAULT_KEY,JSON.stringify(sealed.record));record=sealed.record;key=sealed.key;input.value='';confirm.value='';unlocked=true;step='wallet';render();}
 catch(e){feedback(e.message);if($('#setup-next'))$('#setup-next').disabled=false;}finally{busy=false;}
}
async function unlock(){
 if(busy)return;const input=$('#unlock-password');if(!input.reportValidity())return;busy=true;$('#setup-next').disabled=true;$('#setup-next').textContent='Unlocking…';
 try{loadRecord();const opened=await openProfile(record,input.value);input.value='';profile=opened.profile;key=opened.key;unlocked=true;lastActivity=Date.now();if(profile.activated)enter();else{step='wallet';render();}}
 catch{feedback('Unable to unlock. Check your password and try again.');$('#setup-next').disabled=false;$('#setup-next').textContent='Unlock AgentOS';}
 finally{busy=false;}
}
async function finish(){if(busy)return;busy=true;try{profile.activated=true;await persist();enter();}catch(e){profile.activated=false;feedback('Could not save activation: '+e.message);}finally{busy=false;}}
function enter(){screen.hidden=true;unlocked=true;lastActivity=Date.now();window.home();}
function start(){if(unlocked&&profile.activated)return;$('#desktop').hidden=true;$('#app-view').hidden=true;screen.hidden=false;step=loadRecord()&&!key?'unlock':key?'wallet':'welcome';render();}
function disconnect(){generation++;connector?.disconnect();connector=null;wallet=null;}
function lock(show=true){disconnect();busy=false;key=null;unlocked=false;profile={language:'en',walletAddress:null,chatEnabled:false,activated:false};if(show&&$('#boot').hidden)start();}
async function connect(){
 if(busy)return;const epoch=generation;busy=true;const button=screen.hidden?null:screen.querySelector('[data-setup="connect"]');if(button)button.disabled=true;
 try{
 if(!connector){connector=new InjPassConnector({embedUrl:origin+'/embed',mode:'modal',autoHide:false,size:{width:'320px',height:'450px'}});connector.onDisconnect(()=>{wallet=null;});}
 const connected=await connector.connect();if(epoch!==generation)return;
 if(!/^0x[0-9a-fA-F]{40}$/.test(connected.address)||/^0x0{40}$/i.test(connected.address))throw Error('INJ Pass returned an invalid wallet address.');
 wallet=connected;profile.walletAddress=wallet.address;await persist();
 if(!screen.hidden){step='wallet';render();}else window.openApp('wallet');
 }catch(e){if(epoch!==generation)return;feedback((e.code?e.code+': ':'')+e.message+' If authorization is refused, register '+location.origin+' in the INJ Pass deployment origin allowlist.');}
 finally{busy=false;if(button?.isConnected)button.disabled=false;}
}
function external(path){window.open(origin+path,'_blank','noopener,noreferrer');}
function action(id){
 if(busy)return;
 if(id==='en'||id==='zh'){profile.language=id;render();}
 else if(id==='create')external('/passkey-create');
 else if(id==='connect')connect();
 else if(id==='chat')external('/');
 else if(id==='chat-enable'){profile.chatEnabled=!profile.chatEnabled;render();}
 else if(id==='internet')feedback(navigator.onLine?'Browser is online. Internet service availability is checked when requested.':'The browser reports offline.');
 else feedback('Device radio integration is pending. Configure your computer network outside this preview.');
}
const baseOpen=window.openApp;
window.openApp=function(id){
 if(!unlocked||!profile.activated){start();return;}
 baseOpen(id);
 if(['wallet','receive','history','send'].includes(id))renderWallet(id);
 else if(id==='settings')settings();
 else if(id==='ai'){
 $('#app-body').innerHTML='<div class="section-label">INJ PASS CHAT</div><div class="panel"><strong>Your INJ Pass agent</strong><p>Continue in INJ Pass for wallet-aware Chat. Agent permissions and authentication are managed there.</p></div><button class="primary" id="open-chat">Open INJ Pass Chat ↗</button><p class="hint">Opens INJ Pass in a new tab. No local demo replies.</p>';$('#open-chat').onclick=()=>external('/');
 }
};
async function query(method,params=[]){
 const res=await fetch(rpc,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:crypto.randomUUID(),method,params}),signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('RPC HTTP '+res.status);const data=await res.json();if(data.error)throw Error(data.error.message);return data.result;
}
function formatWei(hex){const n=BigInt(hex),whole=n/10n**18n,frac=(n%10n**18n).toString().padStart(18,'0').slice(0,6).replace(/0+$/,'');return whole+(frac?'.'+frac:'');}
function renderWallet(id){
 const body=$('#app-body');
 if(!wallet){body.innerHTML='<div class="section-label">INJ PASS WALLET</div><div class="panel"><strong>Connect your wallet</strong><p>Authorize an INJ Pass wallet to view its real receiving address and balance. No wallet is connected in this session.</p></div><button class="primary" id="wallet-connect">Connect INJ Pass</button><button class="primary" id="wallet-create">Create in INJ Pass ↗</button><p class="hint">Wallet creation and signing happen in INJ Pass. This browser stores only your encrypted activation profile.</p><p id="wallet-error" class="setup-error" role="alert"></p>';$('#wallet-connect').onclick=connect;$('#wallet-create').onclick=()=>external('/passkey-create');return;}
 const a=escape(wallet.address);
 if(id==='wallet'){
 body.innerHTML=`<div class="section-label">INJECTIVE EVM MAINNET · LIVE READ</div><div class="balance" id="real-balance">… <small>INJ</small></div><p class="address">${a}</p><div class="actions"><button data-app="send">↗ Send</button><button data-app="receive">↙ Receive</button></div><p class="real-status" id="balance-state">Querying chain ID and native INJ balance…</p><button class="primary" id="wallet-disconnect">Disconnect wallet</button>`;
 const current=wallet;
 Promise.all([query('eth_chainId'),query('eth_getBalance',[current.address,'latest'])]).then(([chain,balance])=>{if(wallet!==current||!body.querySelector('#real-balance'))return;if(BigInt(chain)!==1776n)throw Error('Unexpected RPC chain.');$('#real-balance').textContent=formatWei(balance)+' INJ';$('#balance-state').textContent='Live mainnet balance. Wallet signing network is managed separately by INJ Pass.';}).catch(e=>{if(body.querySelector('#balance-state')){$('#balance-state').textContent='Balance unavailable: '+e.message;$('#real-balance').textContent='— INJ';}});
 $('#wallet-disconnect').onclick=()=>{disconnect();window.openApp('wallet');};
 }else if(id==='receive'){
 body.innerHTML=`<div class="section-label">RECEIVE · CONNECTED EVM ADDRESS</div><div class="panel"><strong>Your INJ Pass address</strong><p class="address">${a}</p></div><button class="primary" id="copy-real">Copy address</button><p class="hint">Use the matching EVM network supported by your INJ Pass wallet. This screen does not infer the signing chain from an address.</p>`;$('#copy-real').onclick=async()=>{try{await navigator.clipboard.writeText(wallet.address);window.toast('Address copied.');}catch{window.toast('Clipboard unavailable. Select the address to copy.');}};
 }else if(id==='history'){
 body.innerHTML=`<div class="section-label">TRANSACTION HISTORY</div><div class="panel">View real mainnet activity for your connected address.</div><a class="setup-link" href="https://blockscout.injective.network/address/${a}" target="_blank" rel="noopener noreferrer">Open mainnet explorer ↗</a><p class="hint">No sample transactions are shown.</p>`;
 }else{
 body.innerHTML='<div class="section-label">SEND · INJ PASS AUTHORIZATION</div><div class="panel"><strong>Signing network confirmation required</strong><p>The supplied INJ Pass connector does not report the wallet’s active chain. Sending is disabled until that network is verified by the wallet host.</p></div><button class="primary" id="send-in-pass">Open INJ Pass ↗</button><p class="hint">Send from INJ Pass directly for now. No transaction is simulated or submitted here.</p>';$('#send-in-pass').onclick=()=>external('/');
 }
}
function settings(){
 const body=$('#app-body');const group=document.createElement('div');group.className='settings-group';group.innerHTML=`<div class="section-label">SYSTEM & CONNECTIONS</div><button class="settings-row" id="setting-language"><span>Setup language</span><span>${profile.language==='zh'?'简体中文':'English'} ›</span></button><button class="settings-row" id="setting-wifi"><span>Wi-Fi<small>Board driver not connected</small></span><span>›</span></button><button class="settings-row" id="setting-bt"><span>Bluetooth<small>Board driver not connected</small></span><span>›</span></button><button class="settings-row" id="setting-pass"><span>INJ Pass<small>${escape(short(wallet?.address))}</small></span><span>Manage ›</span></button><button class="settings-row" id="setting-lock"><span>Lock AgentOS<small>Disconnect wallet and require password</small></span><span>♧</span></button>`;body.prepend(group);
 $('#setting-lock').onclick=()=>lock();$('#setting-pass').onclick=()=>window.openApp('wallet');
 $('#setting-wifi').onclick=()=>radioPage('Wi-Fi');$('#setting-bt').onclick=()=>radioPage('Bluetooth');
 $('#setting-language').onclick=()=>{body.innerHTML='<div class="section-label">ACTIVATION LANGUAGE</div>'+card('en','English','Setup screens','✓',profile.language==='en')+card('zh','简体中文','激活流程','✓',profile.language==='zh')+'<p class="hint">App pages currently remain in English.</p>';body.querySelectorAll('[data-setup]').forEach(b=>b.onclick=async()=>{profile.language=b.dataset.setup;try{await persist();window.toast('Setup language saved.');window.openApp('settings');}catch(e){window.toast(e.message);}});};
}
function radioPage(title){$('#app-title').textContent=title;$('#app-body').innerHTML=`<div class="section-label">${title.toUpperCase()}</div><div class="panel"><strong>Device module not connected</strong><p>Scanning and pairing require the T5AI board driver and firmware transport. No physical ${title} connection has been made.</p></div><p class="hint">Current internet access comes from this computer. Configure the computer’s network in its system settings.</p>`;}
window.AgentActivation={get unlocked(){return unlocked&&profile.activated;},start,lock};
for(const event of ['pointerdown','keydown'])window.addEventListener(event,()=>{lastActivity=Date.now();},{passive:true});
setInterval(()=>{if(unlocked&&Date.now()-lastActivity>5*60*1000)lock();},10000);
window.addEventListener('pagehide',()=>lock(false));
// A module failure leaves desktop inaccessible instead of silently bypassing activation.
if($('#boot').hidden)start();
