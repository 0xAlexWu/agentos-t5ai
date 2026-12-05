import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bech32} from '@scure/base';
import {deriveAddresses,createWallet,unlockWallet} from '../js/wallet-entry.mjs';
const password='disposable-test-password';
test('standard BIP39/ETH path reproduces independent known address',()=>{
 const a=deriveAddresses('test test test test test test test test test test test junk');
 assert.equal(a.address,'0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
 assert.equal(Buffer.from(bech32.fromWords(bech32.decode(a.injectiveAddress).words)).toString('hex'),a.address.slice(2).toLowerCase());
});
test('fresh 24 words, authenticated encrypted storage, failure on wrong password or tampering',async()=>{
 const {record,mnemonic}=await createWallet(password);
 assert.equal(mnemonic.split(' ').length,24);
 assert.equal(JSON.stringify(record).includes(mnemonic),false);
 assert.equal(JSON.stringify(record).includes(password),false);
 assert.equal((await unlockWallet(record,password)).mnemonic,mnemonic);
 await assert.rejects(unlockWallet(record,'wrong-test-password'));
 await assert.rejects(unlockWallet({...record,address:'0x0000000000000000000000000000000000000001'},password));
 const other=await createWallet(password,new Uint8Array(4000).fill(1));
 assert.notEqual(record.address,other.record.address);
 assert.notEqual(record.salt,other.record.salt);assert.notEqual(record.iv,other.record.iv);
 await assert.rejects(createWallet('1234'));
});
