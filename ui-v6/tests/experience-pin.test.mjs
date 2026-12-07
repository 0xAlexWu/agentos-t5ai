import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ExperiencePin,pinSetupPage,experienceLockPage} from '../js/experience-pin.mjs';
import {PaySession} from '../js/pay-state.mjs';
import {pinDom} from './helpers/pin-dom.mjs';
test('4/6 digit PINs require matching confirmation and replace the initial experience PIN',()=>{
 const pin=new ExperiencePin();assert(pin.verify('1234'));assert.throws(()=>pin.set('12345','12345'));assert.throws(()=>pin.set('123a','123a'));assert.throws(()=>pin.set('2468','1357'));pin.set('2468','2468');assert.equal(pin.length,4);assert(pin.verify('2468'));assert(!pin.verify('1234'));pin.set('741852','741852');assert.equal(pin.length,6);assert(pin.verify('741852'));assert(!pin.verify('2468'));assert.equal(JSON.stringify(pin).includes('741852'),false);
});
test('actual keypad selects length, retries mismatches and completes only after confirmation',()=>{
 for(const digits of ['2580','741852']){const pin=new ExperiencePin(),root=pinDom();let completed=0;const page=pinSetupPage(pin,()=>completed++);page.mount({querySelector:()=>root});root.lengths.find(b=>b.dataset.length===String(digits.length)).onclick();root.type(digits);root.go.onclick();assert.equal(completed,0);root.type('0'.repeat(digits.length));root.go.onclick();assert.match(root.error.textContent,/do not match/);assert.equal(completed,0);root.type(digits);root.go.onclick();root.type(digits);root.go.onclick();assert.equal(completed,1);assert(pin.verify(digits));page.unmount();assert.equal(root.input.value,'');}
});
test('lock and Pay both verify the chosen PIN, including six digits',()=>{
 const pin=new ExperiencePin();pin.set('741852','741852');const nodes={'#experience-lock-pin':{value:''},'#experience-unlock':{},'.wallet-error':{textContent:''}};let opened=0;const page=experienceLockPage(pin,()=>opened++);page.mount({querySelector:s=>nodes[s],querySelectorAll:()=>[]});nodes['#experience-lock-pin'].value='1234';nodes['#experience-unlock'].onclick();assert.equal(opened,0);nodes['#experience-lock-pin'].value='741852';nodes['#experience-unlock'].onclick();assert.equal(opened,1);
 const pay=new PaySession(value=>pin.verify(value));pay.addCard({network:'visa',last4:'4242'});pay.topUp(2000);pay.request(150);pay.tap();assert(!pay.verify('1234'));assert(pay.verify('741852'));assert(pay.settle(pay.pending.id));assert.equal(pay.card.balance,1850);
});
