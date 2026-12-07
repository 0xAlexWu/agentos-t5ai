import {mountSendKeyboard} from './send-keyboard.mjs';
import {ExperiencePin,pinSetupPage,experienceLockPage} from './experience-pin.mjs?v=ios-onboarding1';
import {registerExperienceDevice} from './experience-device.mjs?v=ios-onboarding1';
import {registerExperiencePay} from './experience-pay.mjs?v=ios-onboarding1';
import {addressQr,receiveAddresses} from './receive-lib.mjs';
import {activationCards,cableArtwork,welcomePage} from './shared-ui.mjs?v=ready-wordmark1';
// Public Ethereum test vector, never an account owned by the user. No keystore imports.
export const DEMO_ADDRESS='0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const INJ=window.INJ,api=INJ.setupAPI,$=(s,r=document)=>r.querySelector(s);
const page=(title,body,mount)=>({title,onRootBack:()=>INJ.showHome(true),body:'<div class="wallet-app-content">'+body+'</div>',mount});
const stage=(title,sub,body,btn,next)=>Object.assign(api.axPage({title,sub,body,btn,step:title==='Set device PIN'||title==='Ready to explore'?6:5,mount(p){if(btn)$('#axGo',p).onclick=next;}}),{onRootBack:()=>INJ.showHome(true)});
const done=()=>INJ.showHome(true);
INJ.preview=true;
INJ.experiencePin=new ExperiencePin();
INJ.realWalletReady=true;
INJ.pendingHome=INJ.pendingLock=false;
INJ.showWelcome=()=>api.show(welcomePage(done));
function complete(){
 let timer;api.show({title:'Preparing INJ Pass Pro',nav:false,cls:'ready-transition-page',body:'<div class="ready-transition" role="status" aria-label="Preparing INJ Pass Pro"><span class="ready-spinner" aria-hidden="true"></span></div>',mount(p){timer=setTimeout(()=>{if(p.isConnected)INJ.showWelcome();},1400);},unmount(){clearTimeout(timer);}});
}
function pinPage(){return Object.assign(pinSetupPage(INJ.experiencePin,complete),{onRootBack:done});}
function create(){api.push(stage('Create Wallet','Your gateway to everything Injective.','<div class="preview-setup-art">＋</div>','Set device PIN',()=>api.push(pinPage())));}
function connect(){api.push(stage('Connect INJ Pass Pro','Connect and approve in your INJ Pass Pro wallet.',cableArtwork()+'<p class="wallet-note">Keep your phone close to connect your INJ Pass Pro.</p>','Connect',()=>api.push(pinPage())));}
INJ.realSetupPage=()=>api.axPage({step:4,icon:'keypad',title:'Activate SafeOS',sub:'Create a new wallet or connect your INJ Pass Pro.',btn:null,body:activationCards(false),mount(p){$('#wallet-new',p).onclick=create;$('#wallet-link',p).onclick=connect;}});
INJ.showLock=()=>api.show(experienceLockPage(INJ.experiencePin,done));
INJ.routeAfterBoot=()=>INJ.showHome(true);
INJ.registerApp('receive',()=>{
 const addresses=receiveAddresses(DEMO_ADDRESS);
 return page('Receive',`<section class="receive-single"><h3 id="receive-format">INJ</h3><div id="receive-qr">${addressQr(addresses.injectiveAddress)}</div><p class="wallet-address" id="receive-address">${addresses.injectiveAddress}</p><button class="btn dark" id="receive-toggle">Show EVM</button><p class="wallet-note">Injective Network</p></section>`,p=>{let evm=false;$('#receive-toggle',p).onclick=()=>{evm=!evm;const address=evm?addresses.address:addresses.injectiveAddress;$('#receive-format',p).textContent=evm?'EVM':'INJ';$('#receive-address',p).textContent=address;$('#receive-qr',p).innerHTML=addressQr(address);$('#receive-toggle',p).textContent=evm?'Show INJ':'Show EVM';};});
});
INJ.registerApp('send',()=>page('Send',`<h2>Send INJ</h2><label class="wallet-field">To<input id="demo-to" value="${DEMO_ADDRESS}" aria-label="Recipient address"></label><label class="wallet-field">Amount<input id="demo-amount" type="text" inputmode="none" aria-label="Amount" value="1.5"></label><div class="send-private-row"><img src="assets/cypheros-shield.svg" alt="Cypheros" width="27" height="34"><span><b>Cypheros</b><small>Private Transaction</small></span><button type="button" id="send-private" class="device-switch" role="switch" aria-label="Cypheros Private Transaction" aria-checked="false"><i></i></button></div><p class="wallet-note">Network fee: 0.00008 INJ</p><button class="btn" id="demo-review">Send</button>`,p=>{mountSendKeyboard(p);let privateTransaction=false;const privacy=$('#send-private',p);privacy.onclick=()=>{privateTransaction=!privateTransaction;privacy.classList.toggle('on',privateTransaction);privacy.setAttribute('aria-checked',String(privateTransaction));const send=$('#demo-review',p);send.classList.toggle('send-privately',privateTransaction);send.textContent=privateTransaction?'Send Privately':'Send';};$('#demo-review',p).onclick=()=>{const to=$('#demo-to',p).value,amount=$('#demo-amount',p).value;const review=page('Review transfer','<h2>Review transfer</h2><p id="demo-review-amount"></p><p class="wallet-address" id="demo-review-to"></p><p class="wallet-note">Network fee: 0.00008 INJ</p><p class="wallet-note" id="demo-review-private"></p><button class="btn" id="demo-finish">Done</button>',q=>{$('#demo-review-private',q).textContent='Cypheros Private Transaction: '+(privateTransaction?'On':'Off');$('#demo-review-amount',q).textContent=amount+' INJ';$('#demo-review-to',q).textContent=to;$('#demo-finish',q).onclick=done;});api.show(review);};}));
INJ.registerApp('pair',()=>page('Pairing','<h2>Pair with INJ Pass Pro</h2>'+cableArtwork()+'<p class="wallet-note">Connect your phone to keep everything together.</p><button class="btn" id="demo-pair">Connect INJ Pass Pro</button>',p=>{$('#demo-pair',p).onclick=()=>api.show(stage('INJ Pass Pro connected','Your INJ Pass Pro is connected.','<p class="wallet-note">You are ready to go.</p>','Done',done));}));
const demos={swap:['Swap','10 INJ → 97.12 USDT','Review swap'],stake:['Stake','80.00 INJ · Rewards 0.4127 INJ','Review stake'],multisig:['Multisig','Team vault · 2 of 3 approvals','Review proposal'],nfc:['NFC','Hold your phone near the device','Connect'],scan:['Scan','Position a QR code inside the frame','Scan'],snow:['Cold Mode','Wi-Fi and Bluetooth disabled on device','Enable Cold Mode']};
for(const [id,[title,detail,button]] of Object.entries(demos))INJ.registerApp(id,()=>page(title,`<h2>${title}</h2><p>${detail}</p><p class="wallet-note">Review the details to continue.</p><button class="btn" id="demo-action">${button}</button>`,p=>{$('#demo-action',p).onclick=()=>api.show(stage(title,'All set.','<p class="wallet-note">You can return to Home at any time.</p>','Done',done));}));
INJ.registerApp('security',()=>page('Security','<h2>Device protection</h2><p>Protect your INJ Pass Pro with your own PIN.</p><button class="btn" id="demo-lock">Lock Device</button><button class="device-action" id="experience-change-pin">Set device PIN</button>',p=>{$('#demo-lock',p).onclick=()=>INJ.showLock();$('#experience-change-pin',p).onclick=()=>api.show(pinPage());}));
INJ.registerApp('about',()=>page('About','<h2>INJ Pass Pro</h2><p>SafeOS · Version 1.0</p><p>Powered by Injective</p><p>3.5-inch display · 320 × 480</p><p>Tuya T5AI</p>'));
registerExperiencePay(INJ);
registerExperienceDevice(INJ);
$('#deviceState').textContent='SafeOS · Experience track';
$('#runtimeTips').innerHTML='<li>顶部下拉打开 Control Center。</li><li>左右滑动翻页；长按图标拖动排序，点 Done 完成。</li><li>Pay：添加卡片 → Top up → Pay → Tap to pay → 输入设备 PIN → Confirm。</li><li>体验固件与真实固件分开运行。尚未设置设备 PIN 时，初始 PIN 为 1234。</li>';
$('#runtimeNote').textContent='体验分支：银行卡、余额和支付均在本地独立运行，不接入银行、真实钱包或资金。请勿输入完整卡号、有效期或安全码。';
const initial=new URLSearchParams(location.search).get('screen');
if(initial==='setup')INJ.showSetup();
else if(initial==='lock')INJ.showLock();
else if(initial==='home')INJ.showHome(false);
// Default boot already running: its completion routes directly to Home.

const requestedApp=new URLSearchParams(location.search).get('app');
if(['pay','settings','network','snow'].includes(requestedApp))INJ.openApp(requestedApp);

if(requestedApp==='pin')api.show(pinPage());

if(requestedApp==='welcome')INJ.showWelcome();
