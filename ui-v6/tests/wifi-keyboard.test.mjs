import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wifiKey,validWifiPassword,WIFI_KEY_ROWS} from '../js/wifi-keyboard.mjs';
test('device keyboard supports shift, letters, numbers, symbols, spaces and deletion',()=>{
 let s={value:'',upper:false,layout:'letters'};
 s=wifiKey(s.value,'shift',s);s=wifiKey(s.value,'n',s);s=wifiKey(s.value,'shift',s);
 for(const key of ['i','n','j','a','s'])s=wifiKey(s.value,key,s);
 s=wifiKey(s.value,'numbers',s);for(const key of ['2','0','2','6'])s=wifiKey(s.value,key,s);
 assert.equal(s.value,'Ninjas2026');assert(validWifiPassword(s.value));
 s=wifiKey(s.value,'symbols',s);s=wifiKey(s.value,'#',s);s=wifiKey(s.value,'space',s);s=wifiKey(s.value,'delete',s);assert.equal(s.value,'Ninjas2026#');assert(wifiKey(s.value,'join',s).submit);
 assert(WIFI_KEY_ROWS.letters.flat().includes('delete'));assert(WIFI_KEY_ROWS.symbols.flat().includes('\\'));
});
test('secured networks require a valid length and a 64-character key must be hexadecimal',()=>{
 assert(!validWifiPassword('short'));assert(validWifiPassword('12345678'));assert(!validWifiPassword('a'.repeat(65)));assert(validWifiPassword('a'.repeat(64)));assert(!validWifiPassword('z'.repeat(64)));
 assert.equal(wifiKey('x'.repeat(64),'x').value.length,64);
});
