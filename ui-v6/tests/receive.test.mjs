import {test} from 'node:test';
import assert from 'node:assert/strict';
import jsQR from 'jsqr';
import {receiveAddresses,addressQr} from '../js/receive-entry.mjs';
const evm='0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const inj='inj17w0adeg64ky0daxwd2ugyuneellmjgnxf5vkec';
test('receiving formats represent the same 20 bytes and reject invalid accounts',()=>{
 assert.deepEqual(receiveAddresses(evm),{address:evm,injectiveAddress:inj});
 for(const bad of ['',null,'0x0000000000000000000000000000000000000000',evm.replace('f','G')])assert.throws(()=>receiveAddresses(bad));
});
test('both QR payloads independently decode to the exact displayed addresses',()=>{
 for(const value of [inj,evm]){
  const svg=addressQr(value),size=Number(svg.match(/viewBox="0 0 (\d+)/)[1]),scale=4,width=size*scale;
  const pixels=new Uint8ClampedArray(width*width*4).fill(255);
  const cells=[...svg.matchAll(/M(\d+) (\d+)h1v1h-1z/g)];assert(cells.length>100);
  for(const [,x,y] of cells)for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){
   const at=((Number(y)*scale+dy)*width+Number(x)*scale+dx)*4;
   pixels[at]=pixels[at+1]=pixels[at+2]=0;
  }
  assert.equal(jsQR(pixels,width,width)?.data,value);
 }
});
