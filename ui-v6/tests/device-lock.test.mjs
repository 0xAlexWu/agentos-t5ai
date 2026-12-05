import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPinRecord,verifyPinRecord,checkDevicePin,devicePhase,ATTEMPTS_KEY} from '../js/device-lock.mjs';
const context='public-test-wallet',pin='741852';
test('activation is independent of the unlocked session and survives restart as locked',()=>{
 assert.equal(devicePhase(), 'unactivated');
 assert.equal(devicePhase({unlocked:true}),'unactivated');
 assert.equal(devicePhase({localWallet:true}),'locked');
 assert.equal(devicePhase({localWallet:true,unlocked:true}),'unlocked');
 assert.equal(devicePhase({paired:true}),'locked');
 assert.equal(devicePhase({localWallet:true,unlocked:false}),'locked');
});
test('PIN verification binds to the account and persists cooldown across lock-screen reloads',async()=>{
 const record=await createPinRecord(pin,context),second=await createPinRecord(pin,context);
 assert.notEqual(record.salt,second.salt);assert(!JSON.stringify(record).includes(pin));
 assert.equal(await verifyPinRecord(record,pin,context),true);
 assert.equal(await verifyPinRecord(record,'000000',context),false);
 assert.equal(await verifyPinRecord(record,pin,'different-wallet'),false);
 const values=new Map(),storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 for(let i=0;i<5;i++)assert.equal(await checkDevicePin({storage,record,pin:'000000',context,now:1000}),false);
 const reloaded=JSON.parse(JSON.stringify(record));
 await assert.rejects(checkDevicePin({storage,record:reloaded,pin,context,now:1001}),/Try again/);
 assert.equal(await checkDevicePin({storage,record:reloaded,pin,context,now:61001}),true);
 assert.equal(storage.getItem(ATTEMPTS_KEY),null);
 await assert.rejects(createPinRecord('1234',context));
 await assert.rejects(verifyPinRecord({...record,salt:'bad'},pin,context));
});
