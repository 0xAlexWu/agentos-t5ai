import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function fixture(){
 const listeners={},timers=new Map(),order=['a','b','c','d','e','f','g','h'];let timerId=0,currentPage=0,saved=0,done=null;
 const classes=()=>({toggle(){},add(){}});
 const button=id=>({dataset:{app:id},classList:classes(),style:{},getBoundingClientRect(){const i=order.indexOf(id)%6;return {left:42+(i%2)*148,top:58+Math.floor(i/2)*120,width:88,height:110};},closest(){return this;},cloneNode(){return {classList:classes(),style:{},removeAttribute(){},setAttribute(){},remove(){}};}});
 const root={classList:classes(),addEventListener(type,fn,capture){(listeners[type]??=[]).push({fn,capture});},querySelectorAll(s){if(s==='.home-page')return [0,1].map(p=>({querySelectorAll:()=>order.slice(p*6,p*6+6).map(button)}));return order.map(button);},querySelector(s){return s==='.home-sort-done'?done:null;},append(b){done=b;b.remove=()=>done=null;},setPointerCapture(){}};
 const screen={getBoundingClientRect:()=>({left:0,top:0}),append(){}};
 const window={};vm.runInNewContext(fs.readFileSync(new URL('../js/home-sort.js',import.meta.url),'utf8'),{window,document:{createElement:()=>({})},performance:{now:()=>1000},setTimeout:(fn,delay)=>{timers.set(++timerId,{fn,delay});return timerId;},clearTimeout:id=>timers.delete(id)});
 const adapter=window.attachHomeSort({root,screen,order,render(){},page:()=>currentPage,setPage:p=>currentPage=p,pageCount:2,save:()=>saved++,scale:()=>1});
 function event(type,id='a',x=86,y=102){const e={target:button(id),pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y,preventDefault(){},stopImmediatePropagation(){}};for(const l of listeners[type]||[])l.fn(e);}
 function timeout(delay){for(const [id,t]of timers)if(t.delay===delay){timers.delete(id);t.fn();}}
 return {adapter,event,timeout,order,page:()=>currentPage,saved:()=>saved};
}
test('holding an icon starts dragging; release saves its new position',()=>{
 const c=fixture();c.event('pointerdown');assert(!c.adapter.active);c.timeout(450);assert(c.adapter.active);
 c.event('pointermove','a',234,102);assert.deepEqual(c.order.slice(0,2),['b','a']);c.event('pointerup');assert.equal(c.saved(),1);
});
test('an ordinary swipe cancels the hold; pointer cancellation rolls back a drag',()=>{
 const swipe=fixture();swipe.event('pointerdown');swipe.event('pointermove','a',20,102);swipe.timeout(450);assert(!swipe.adapter.active);assert.equal(swipe.saved(),0);
 const c=fixture();c.event('pointerdown');c.timeout(450);c.event('pointermove','a',234,102);c.event('pointercancel');assert.deepEqual(c.order.slice(0,2),['a','b']);assert.equal(c.saved(),0);
});
test('holding at a page edge allows an icon to be moved to the next page',()=>{
 const c=fixture();c.event('pointerdown');c.timeout(450);c.event('pointermove','a',310,102);c.timeout(600);assert.equal(c.page(),1);
 c.event('pointermove','a',234,102);c.event('pointerup');assert.equal(c.order[7],'a');assert.equal(new Set(c.order).size,8);assert.equal(c.saved(),1);
});
