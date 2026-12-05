// Device UI lock only. Wallet encryption/signing still requires its wallet password.
export const PIN_KEY='agentos.device-pin.v1';
export const ATTEMPTS_KEY=PIN_KEY+'.attempts';
const ITERATIONS=600000,enc=new TextEncoder();
const b64=b=>btoa(String.fromCharCode(...b));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export function devicePhase({localWallet=false,paired=false,unlocked=false}={}){
 return !localWallet&&!paired?'unactivated':unlocked?'unlocked':'locked';
}
async function derive(pin,salt,context){
 if(!/^\d{6}$/.test(pin))throw Error('Enter a six-digit PIN.');
 const key=await crypto.subtle.importKey('raw',enc.encode(`${pin}|AgentOS device PIN v1|${context}`),'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:ITERATIONS,salt},key,256));
}
export async function createPinRecord(pin,context){
 if(typeof context!=='string'||!context)throw Error('Activate a wallet first.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),verifier=await derive(pin,salt,context);
 try{return {version:1,iterations:ITERATIONS,context,salt:b64(salt),verifier:b64(verifier)};}finally{verifier.fill(0);}
}
export async function verifyPinRecord(record,pin,context){
 if(record?.version!==1||record.iterations!==ITERATIONS||record.context!==context)return false;
 const salt=unb64(record.salt),expected=unb64(record.verifier);
 if(salt.length!==16||expected.length!==32)throw Error('Device PIN record is damaged. Verify your wallet password to set it again.');
 const value=await derive(pin,salt,context);let diff=0;
 try{for(let i=0;i<32;i++)diff|=value[i]^expected[i];return diff===0;}finally{value.fill(0);expected.fill(0);}
}
export async function checkDevicePin({storage,record,pin,context,now=Date.now()}){
 let attempts={context,failures:0,blockedUntil:0};
 try{const saved=JSON.parse(storage.getItem(ATTEMPTS_KEY)||'null');if(saved?.context===context&&Number.isSafeInteger(saved.failures)&&saved.failures>=0&&Number.isFinite(saved.blockedUntil))attempts=saved;}catch{throw Error('Could not read PIN attempts. Verify your wallet password.');}
 if(attempts.blockedUntil>now)throw Error(`Try again in ${Math.ceil((attempts.blockedUntil-now)/1000)} seconds.`);
 const valid=await verifyPinRecord(record,pin,context);
 if(valid){storage.removeItem(ATTEMPTS_KEY);return true;}
 const failures=attempts.failures+1,blockedUntil=failures>=5?now+60000*Math.pow(2,Math.min(4,Math.floor((failures-5)/5))):0;
 storage.setItem(ATTEMPTS_KEY,JSON.stringify({context,failures,blockedUntil}));
 return false;
}
