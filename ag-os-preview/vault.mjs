// Local activation profile only. Wallet private keys never enter this vault.
export const VAULT_KEY='agentos.activation.v1';
const iterations=600000;
const encode=b=>btoa(String.fromCharCode(...b));
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derive(password,salt){
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function sealProfile(profile,password){
 if(typeof password!=='string'||password.length<10||password.length>256)throw Error('Use a password of 10–256 characters.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await derive(password,salt);
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(VAULT_KEY)},key,new TextEncoder().encode(JSON.stringify(profile)));
 return {record:{version:1,kdf:'PBKDF2-SHA256',iterations,salt:encode(salt),iv:encode(iv),ciphertext:encode(new Uint8Array(encrypted))},key};
}
export async function openProfile(record,password){
 if(record?.version!==1||record.iterations!==iterations||record.kdf!=='PBKDF2-SHA256')throw Error('Unsupported activation record.');
 const salt=decode(record.salt),iv=decode(record.iv);
 if(salt.length!==16||iv.length!==12)throw Error('Invalid activation record.');
 const key=await derive(password,salt);
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(VAULT_KEY)},key,decode(record.ciphertext));
 return {profile:JSON.parse(new TextDecoder().decode(bytes)),key};
}
export async function updateProfile(record,key,profile){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(VAULT_KEY)},key,new TextEncoder().encode(JSON.stringify(profile)));
 return {...record,iv:encode(iv),ciphertext:encode(new Uint8Array(ciphertext))};
}
