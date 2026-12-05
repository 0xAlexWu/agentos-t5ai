// Independently decode the actual LVGL framebuffer, not an encoder's matrix.
// The account in lvgl_host.c is a well-known public test vector; never fund it.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(new URL('../../ui-v6/package.json',import.meta.url));
const jsQR=require('jsqr');
const frameDir=process.argv[2]||'artifacts/frames';
const expected=['inj17w0adeg64ky0daxwd2ugyuneellmjgnxf5vkec','0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'];
for(const [index,name] of ['receive-inj','receive-evm','receive-inj-again'].entries()){
 const frame=fs.readFileSync(`${frameDir}/agentos-${name}.bgra`);
 const size=192,pixels=new Uint8ClampedArray(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const src=((69+60+y)*320+20+44+x)*4,dst=(y*size+x)*4;
  pixels[dst]=frame[src+2];pixels[dst+1]=frame[src+1];pixels[dst+2]=frame[src];pixels[dst+3]=255;
 }
 assert.equal(jsQR(pixels,size,size)?.data,expected[index%2]);
}
console.log('PASS: native INJ → EVM → INJ QR states independently decode to their exact INJ/EVM addresses.');
