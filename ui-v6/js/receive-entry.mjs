import qrcode from 'qrcode-generator';
import {bech32} from '@scure/base';
/** Both QR payloads are raw addresses, suitable for wallet scanners. */
export function receiveAddresses(evm){
 if(!/^0x[0-9a-fA-F]{40}$/.test(evm)||/^0x0{40}$/i.test(evm))throw Error('Invalid receiving address.');
 const bytes=Uint8Array.from(evm.slice(2).match(/../g),x=>parseInt(x,16));
 return {address:evm,injectiveAddress:bech32.encode('inj',bech32.toWords(bytes))};
}
export function addressQr(address){
 const qr=qrcode(0,'M');qr.addData(address,'Byte');qr.make();
 const size=qr.getModuleCount(),margin=4;
 let path='';for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(qr.isDark(y,x))path+=`M${x+margin} ${y+margin}h1v1h-1z`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size+margin*2} ${size+margin*2}" role="img" aria-label="Receiving address QR code"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
