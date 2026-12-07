import {registerExperiencePay} from './experience-pay.mjs?v=pay3';
import {addressQr,receiveAddresses} from './receive-lib.mjs';
import {activationCards,cableArtwork} from './shared-ui.mjs';
// Public Ethereum test vector, never an account owned by the user. No keystore imports.
export const DEMO_ADDRESS='0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const INJ=window.INJ,api=INJ.setupAPI,$=(s,r=document)=>r.querySelector(s);
const page=(title,body,mount)=>({title,onRootBack:()=>INJ.showHome(true),body:'<div class="wallet-app-content">'+body+'</div>',mount});
const stage=(title,sub,body,btn,next)=>Object.assign(api.axPage({title,sub,body,btn,step:3,mount(p){if(btn)$('#axGo',p).onclick=next;}}),{onRootBack:()=>INJ.showHome(true)});
const done=()=>INJ.showHome(true);
INJ.preview=true;
INJ.realWalletReady=true;
INJ.pendingHome=INJ.pendingLock=false;
function complete(){api.push(stage('Ready to explore','Your AgentOS is ready.','<p class="wallet-note">Your wallet is ready to explore.</p>','Explore AgentOS',done));}
function create(){api.push(stage('Create Wallet','Your gateway to everything Injective.','<div class="preview-setup-art">＋</div><p class="wallet-note">Keep your wallet close. Keep your possibilities open.</p>','Set device PIN',()=>api.push(stage('Set device PIN','Six digits protect access to your device.','<div class="preview-pin" aria-label="Example PIN dots">● ● ● ● ● ●</div><p class="wallet-note">Your PIN keeps access to your device private.</p>','Continue',complete))));}
function connect(){api.push(stage('Connect INJ Pass','Connect and approve in your INJ Pass wallet.',cableArtwork()+'<p class="wallet-note">Keep your phone close to connect your INJ Pass.</p>','Connect',complete));}
INJ.realSetupPage=()=>api.axPage({step:2,icon:'keypad',title:'Activate AgentOS',sub:'Create a new wallet or connect your INJ Pass.',btn:null,body:activationCards(false),mount(p){$('#wallet-new',p).onclick=create;$('#wallet-link',p).onclick=connect;}});
INJ.showLock=()=>api.show({title:'Locked',nav:false,cls:'device-lock dark',body:'<div class="lock-content"><div class="lock-symbol" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="10" y="21" width="28" height="22" rx="6"/><path d="M16 21V13a8 8 0 0 1 16 0v8"/><circle cx="24" cy="32" r="2"/></svg></div><h1>INJ Pass is locked</h1><p>Enter your device PIN</p><div class="preview-pin">● ● ● ● ● ●</div><p class="wallet-note">Welcome back.</p><button class="btn" id="preview-unlock">Unlock</button></div>',mount(p){$('#preview-unlock',p).onclick=done;}});
INJ.routeAfterBoot=()=>INJ.showHome(true);
INJ.registerApp('receive',()=>{
 const addresses=receiveAddresses(DEMO_ADDRESS);
 return page('Receive',`<section class="receive-single"><h3 id="receive-format">INJ</h3><div id="receive-qr">${addressQr(addresses.injectiveAddress)}</div><p class="wallet-address" id="receive-address">${addresses.injectiveAddress}</p><button class="btn dark" id="receive-toggle">Show EVM</button><p class="wallet-note">Injective Network</p></section>`,p=>{let evm=false;$('#receive-toggle',p).onclick=()=>{evm=!evm;const address=evm?addresses.address:addresses.injectiveAddress;$('#receive-format',p).textContent=evm?'EVM':'INJ';$('#receive-address',p).textContent=address;$('#receive-qr',p).innerHTML=addressQr(address);$('#receive-toggle',p).textContent=evm?'Show INJ':'Show EVM';};});
});
INJ.registerApp('send',()=>page('Send',`<h2>Send INJ</h2><label class="wallet-field">To<input id="demo-to" value="${DEMO_ADDRESS}" aria-label="Recipient address"></label><label class="wallet-field">Amount<input id="demo-amount" type="number" min="0" step="0.01" value="1.5"></label><p class="wallet-note">Network fee: 0.00008 INJ</p><button class="btn" id="demo-review">Review</button>`,p=>{$('#demo-review',p).onclick=()=>{const to=$('#demo-to',p).value,amount=$('#demo-amount',p).value;const review=page('Review transfer','<h2>Review transfer</h2><p id="demo-review-amount"></p><p class="wallet-address" id="demo-review-to"></p><p class="wallet-note">Network fee: 0.00008 INJ</p><button class="btn" id="demo-finish">Done</button>',q=>{$('#demo-review-amount',q).textContent=amount+' INJ';$('#demo-review-to',q).textContent=to;$('#demo-finish',q).onclick=done;});api.show(review);};}));
INJ.registerApp('pair',()=>page('Pairing','<h2>Pair with INJ Pass</h2>'+cableArtwork()+'<p class="wallet-note">Connect your phone to keep everything together.</p><button class="btn" id="demo-pair">Connect INJ Pass</button>',p=>{$('#demo-pair',p).onclick=()=>api.show(stage('INJ Pass connected','Your INJ Pass is connected.','<p class="wallet-note">You are ready to go.</p>','Done',done));}));
const demos={swap:['Swap','10 INJ → 97.12 USDT','Review swap'],stake:['Stake','80.00 INJ · Rewards 0.4127 INJ','Review stake'],multisig:['Multisig','Team vault · 2 of 3 approvals','Review proposal'],nfc:['NFC','Hold your phone near the device','Connect'],scan:['Scan','Position a QR code inside the frame','Scan'],snow:['Cold Mode','Wi-Fi and Bluetooth disabled on device','Enable Cold Mode']};
for(const [id,[title,detail,button]] of Object.entries(demos))INJ.registerApp(id,()=>page(title,`<h2>${title}</h2><p>${detail}</p><p class="wallet-note">Review the details to continue.</p><button class="btn" id="demo-action">${button}</button>`,p=>{$('#demo-action',p).onclick=()=>api.show(stage(title,'All set.','<p class="wallet-note">You can return to Home at any time.</p>','Done',done));}));
INJ.registerApp('network',()=>page('Network','<h2>Wi-Fi & Bluetooth</h2><p class="wallet-note">Stay connected.</p><button class="preview-network" id="demo-wifi">Wi-Fi <span>Ninjas Studio ›</span></button><button class="preview-network" id="demo-bt">Bluetooth <span>INJ Pass Phone ›</span></button>',p=>{for(const [id,title] of [['wifi','Wi-Fi'],['bt','Bluetooth']])$('#demo-'+id,p).onclick=()=>api.show(stage(title,'Connection settings.','<p class="wallet-note">Manage your device connections.</p>','Back to Home',done));}));
INJ.registerApp('security',()=>page('Security','<h2>Device protection</h2><p>Device PIN · Enabled</p><p class="wallet-note">Your device, protected.</p><button class="btn" id="demo-lock">Lock Device</button>',p=>{$('#demo-lock',p).onclick=()=>INJ.showLock();}));
INJ.registerApp('snow',()=>page('Cold Mode',`<h2>Cold Mode</h2><p>${INJ.previewControlState?.cold?'Enabled':'Disabled'}</p><p class="wallet-note">Manage connections from Control Center.</p><button class="btn" id="cold-controls">Open Control Center</button>`,p=>{$('#cold-controls',p).onclick=()=>INJ.controlCenter.open();}));
INJ.registerApp('about',()=>page('About','<h2>INJ Pass OS</h2><p>AgentOS · Version 1.0</p><p>Powered by Injective</p><p>3.5-inch display · 320 × 480</p><p>Tuya T5AI</p>'));
registerExperiencePay(INJ);
$('#deviceState').textContent='AgentOS · Experience track';
$('#runtimeTips').innerHTML='<li>顶部下拉打开 Control Center。</li><li>左右滑动翻页；长按图标拖动排序，点 Done 完成。</li><li>Pay：添加卡片 → Top up → Pay → Tap to pay → 输入 PIN 1234 → Confirm。</li><li>体验固件与真实固件分开运行。</li>';
$('#runtimeNote').textContent='体验分支：银行卡、余额和支付均在本地独立运行，不接入银行、真实钱包或资金。请勿输入完整卡号、有效期或安全码。';
const initial=new URLSearchParams(location.search).get('screen');
if(initial==='setup')INJ.showSetup();
else if(initial==='lock')INJ.showLock();
else if(initial==='home')INJ.showHome(false);
// Default boot already running: its completion routes directly to Home.

if(new URLSearchParams(location.search).get('app')==='pay')INJ.openApp('pay');
