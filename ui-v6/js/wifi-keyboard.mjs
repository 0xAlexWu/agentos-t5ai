export function validWifiPassword(value){return typeof value==='string'&&((value.length>=8&&value.length<=63)||(value.length===64&&/^[0-9a-f]+$/i.test(value)));}
export function wifiKey(value,key,{upper=false,layout='letters'}={}){
 if(key==='shift')return {value,upper:!upper,layout};
 if(['letters','numbers','symbols'].includes(key))return {value,upper,layout:key};
 if(key==='delete')return {value:value.slice(0,-1),upper,layout};
 if(key==='join')return {value,upper,layout,submit:true};
 return {value:(value+(key==='space'?' ':upper&&layout==='letters'?key.toUpperCase():key)).slice(0,64),upper,layout};
}
export const WIFI_KEY_ROWS={letters:[['q','w','e','r','t','y','u','i','o','p'],['a','s','d','f','g','h','j','k','l'],['shift','z','x','c','v','b','n','m','delete'],['numbers','space','join']],numbers:[['1','2','3','4','5','6','7','8','9','0'],['-','/',':',';','(',')','$','&','@','"'],['symbols','.',',','?','!',"'",'delete'],['letters','space','join']],symbols:[['[',']','{','}','#','%','^','*','+','='],['_','\\','|','~','<','>','€','£','¥','•'],['numbers','.',',','?','!','`','delete'],['letters','space','join']]};
