import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PaySession,dollars} from '../js/pay-state.mjs';
const add=(s,network='visa',last4='4242')=>s.addCard({network,last4,label:'Ninja'});
test('cards are separated by network, selection and fiat balances',()=>{
 const s=new PaySession();add(s);s.topUp(2000);add(s,'mastercard','4444');s.topUp(1000);assert.equal(s.card.balance,1000);s.select(0);assert.equal(s.card.balance,2000);assert.equal(dollars(s.card.balance),'$20.00');
 assert.throws(()=>add(s,'other','4242'));assert.throws(()=>add(s,'visa','4242424242424242'));assert.throws(()=>s.topUp(-100));assert.throws(()=>s.topUp(1.5));
});
test('PIN is required and successful payment deducts exactly once in integer cents',()=>{
 const s=new PaySession();add(s);s.topUp(2000);s.request(150);assert.throws(()=>s.verify('1234'));s.tap();assert.equal(s.verify('0000'),false);assert.equal(s.card.balance,2000);assert.equal(s.verify('1234'),true);const id=s.pending.id;
 assert.equal(s.settle(id+1),false);assert.equal(s.settle(id),true);assert.equal(s.card.balance,1850);assert.equal(s.settle(id),false);assert.equal(s.entries.filter(e=>e.kind==='payment').length,1);assert.equal(s.receipt.cents,150);
});
test('canceled/insufficient payments never change balances',()=>{
 const s=new PaySession();add(s);assert.throws(()=>s.request(100),/Insufficient/);s.topUp(100);s.request(100);s.tap();assert(s.cancel());assert.equal(s.card.balance,100);assert.equal(s.settle(1),false);assert.equal(s.entries.filter(e=>e.kind==='payment').length,0);
});
test('experience Pay adapter stays independent from banking, wallet storage and hardware APIs',()=>{
 const source=fs.readFileSync(new URL('../js/experience-pay.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|wallet-lib|real-wallet|InjPassConnector|navigator\.|Worker\(/);
 assert.match(source,/unmount\(\)\{cleanup\(\);\}/);assert.match(source,/clearTimeout\(timer\)/);
});

test('leaving the card app during its animation cancels the timer and retains the balance',async()=>{
 const vm=await import('node:vm');const factories={},timers=new Map();let token=0;
 const sessionModule=fs.readFileSync(new URL('../js/experience-pay.mjs',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export function registerExperiencePay','function registerExperiencePay');
 const context={PaySession,dollars,window:{},setTimeout:fn=>{timers.set(++token,fn);return token;},clearTimeout:id=>timers.delete(id)};
 vm.runInNewContext(sessionModule+'\nregisterExperiencePay({registerApp:(id,f)=>factories[id]=f});',{...context,factories});
 function root(){const r={nodes:{},parentElement:{scrollTop:0},querySelector:s=>r.nodes[s.slice(1)]||null,querySelectorAll:s=>Object.values(r.nodes).filter(n=>s==='[data-network]'&&n.dataset.network||s==='[data-pin]'&&n.dataset.pin||s==='[data-cents]'&&n.dataset.cents||s==='[data-card]'&&n.dataset.card!==undefined||s==='[data-charge]'&&n.dataset.charge)};Object.defineProperty(r,'innerHTML',{get:()=>r.html,set:html=>{r.html=html;r.nodes={};for(const match of html.matchAll(/<(button|input)[^>]*>/g)){const tag=match[0],id=tag.match(/\bid="([^"]+)"/)?.[1],dataset={};for(const d of tag.matchAll(/data-([a-z]+)="([^"]*)"/g))dataset[d[1]]=d[2];r.nodes[id||JSON.stringify(dataset)]={value:tag.match(/\bvalue="([^"]*)"/)?.[1]||'',dataset,classList:{toggle(){}},textContent:''};}}});return r;}
 const r=root(),record=factories.pay();record.mount({querySelector:()=>r});r.nodes['pay-add'].onclick();r.nodes['pay-add'].onclick();r.nodes['pay-topup'].onclick();r.nodes['pay-topup-confirm'].onclick();r.nodes['pay-start'].onclick();r.nodes['pay-terminal'].onclick();
 for(const n of ['1','2','3','4'])r.querySelectorAll('[data-pin]').find(b=>b.dataset.pin===n).onclick();
 r.nodes['pay-confirm'].onclick();assert.match(r.html,/Authorizing/);assert.equal(timers.size,1);record.unmount();assert.equal(timers.size,0);
 const reopened=root();factories.pay().mount({querySelector:()=>reopened});assert.match(reopened.html,/\$20.00/);assert.doesNotMatch(reopened.html,/Ninja Coffee/);
});
