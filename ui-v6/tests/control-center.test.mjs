import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createControlState,controlTransition,isTopPull} from '../js/control-state.mjs';
test('Cold Mode preview disables radio tiles and restores their previous state on exit',()=>{
 let s=createControlState();s=controlTransition(s,'wifi');assert.equal(s.wifi,false);
 s=controlTransition(s,'cold');assert(s.cold);assert(!s.wifi&&!s.bluetooth);assert.equal(controlTransition(s,'wifi'),s);
 s=controlTransition(s,'cold');assert(!s.cold);assert(!s.wifi&&s.bluetooth);assert.match(s.notifications[0].title,/disabled/);
 assert.equal(controlTransition(s,'clear').notifications.length,0);
});
test('wallet mode does not simulate successful hardware changes',()=>{
 const s=createControlState(false);for(const action of ['wifi','bluetooth','cold'])assert.equal(controlTransition(s,action),s);
});
test('only a vertical pull from the top edge opens controls, at any device scale',()=>{
 assert(isTopPull({startX:100,startY:10,x:105,y:65}));assert(isTopPull({startX:200,startY:20,x:210,y:130,scale:2}));
 assert(!isTopPull({startX:100,startY:60,x:105,y:130}));assert(!isTopPull({startX:100,startY:10,x:180,y:60}));assert(!isTopPull({startX:100,startY:10,x:100,y:30}));
});
