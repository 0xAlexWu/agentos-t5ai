// Standard Injective/ETH HD path, matching INJ Pass PrivateKey.fromMnemonic.
import {entropyToMnemonic, mnemonicToSeedSync,validateMnemonic} from '@scure/bip39';
import {wordlist} from '@scure/bip39/wordlists/english';
import {HDKey} from '@scure/bip32';
import {secp256k1} from '@noble/curves/secp256k1';
import {keccak_256} from '@noble/hashes/sha3';
import {sha256} from '@noble/hashes/sha256';
import {bech32} from '@scure/base';
export const PATH="m/44'/60'/0'/0/0";
export const STORAGE_KEY='agentos.wallet.v1';
const KDF_ITERATIONS=600000;
const enc=new TextEncoder();
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const b64=b=>btoa(String.fromCharCode(...b));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function checksum(bytes){const addr=hex(bytes),hash=hex(keccak_256(enc.encode(addr)));return '0x'+Array.from(addr,(c,i)=>parseInt(hash[i],16)>=8?c.toUpperCase():c).join('');}
export function deriveAddresses(mnemonic){
 if(!validateMnemonic(mnemonic,wordlist))throw Error('Invalid recovery phrase.');
 const seed=mnemonicToSeedSync(mnemonic);let root,child;
 try{
  root=HDKey.fromMasterSeed(seed);child=root.derive(PATH);
  const publicKey=secp256k1.getPublicKey(child.privateKey,false);
  const addressBytes=keccak_256(publicKey.subarray(1)).subarray(12);
  return {address:checksum(addressBytes),injectiveAddress:bech32.encode('inj',bech32.toWords(addressBytes))};
 }finally{seed.fill(0);child?.wipePrivateData();root?.wipePrivateData();}
}
const aad=r=>enc.encode(`agentos|wallet-v1|${PATH}|${r.address.toLowerCase()}|${r.injectiveAddress}`);
async function keyFrom(password,salt){
 if(typeof password!=='string'||password.length<10||password.length>256)throw Error('Use a wallet password of 10–256 characters.');
 const base=await crypto.subtle.importKey('raw',enc.encode(password.normalize('NFKC')),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:KDF_ITERATIONS,salt},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function createWallet(password,microphoneBytes=new Uint8Array()){
 // Microphone samples are supplementary, never a substitute for the OS CSPRNG.
 if(!(microphoneBytes instanceof Uint8Array)||microphoneBytes.length>512*1024)throw Error('Invalid microphone sample.');
 const random=crypto.getRandomValues(new Uint8Array(32));
 const domain=enc.encode('AgentOS seed v1');const mixed=new Uint8Array(domain.length+64);mixed.set(domain);mixed.set(random,domain.length);mixed.set(sha256(microphoneBytes),domain.length+32);
 const entropy=sha256(mixed);const mnemonic=entropyToMnemonic(entropy,wordlist);
 random.fill(0);mixed.fill(0);entropy.fill(0);
 const addresses=deriveAddresses(mnemonic),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const record={version:1,path:PATH,...addresses,entropySources:microphoneBytes.length?'OS CSPRNG + supplementary microphone samples':'OS CSPRNG',salt:b64(salt),iv:b64(iv),iterations:KDF_ITERATIONS,kdf:'PBKDF2-SHA256',cipher:'AES-256-GCM',createdAt:new Date().toISOString()};
 const key=await keyFrom(password,salt),plain=enc.encode(mnemonic);
 try{record.ciphertext=b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(record)},key,plain)));return {record,mnemonic};}
 finally{plain.fill(0);microphoneBytes.fill(0);}
}
export async function unlockWallet(record,password){
 if(record?.version!==1||record.path!==PATH||record.iterations!==KDF_ITERATIONS||record.kdf!=='PBKDF2-SHA256'||record.cipher!=='AES-256-GCM')throw Error('Unsupported wallet record.');
 const salt=unb64(record.salt),iv=unb64(record.iv);if(salt.length!==16||iv.length!==12)throw Error('Invalid wallet record.');
 const key=await keyFrom(password,salt);let plain;
 try{
  plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(record)},key,unb64(record.ciphertext)));
  const mnemonic=new TextDecoder().decode(plain),addresses=deriveAddresses(mnemonic);
  if(addresses.address!==record.address||addresses.injectiveAddress!==record.injectiveAddress)throw Error('Wallet address verification failed.');
  return {mnemonic,...addresses};
 }catch{throw Error('Unable to unlock this wallet. Check the password or backup.');}
 finally{plain?.fill(0);}
}
