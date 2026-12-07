import {wifiKey,WIFI_KEY_ROWS} from './wifi-keyboard.mjs';

export function mountSendKeyboard(root){
 const address=root.querySelector('#demo-to'),amount=root.querySelector('#demo-amount');
 const keyboard=document.createElement('div');keyboard.className='wifi-keyboard send-keyboard';keyboard.hidden=true;keyboard.setAttribute('aria-label','On-screen keyboard');root.append(keyboard);
 let active,upper=false,layout='letters';
 const close=()=>{keyboard.hidden=true;active?.blur();active=null;};
 const draw=()=>{
  const numeric=active===amount,rows=numeric?[['1','2','3'],['4','5','6'],['7','8','9'],['.','0','delete'],['join']]:WIFI_KEY_ROWS[layout];
  const labels={shift:'⇧',delete:'⌫',letters:'ABC',numbers:'123',symbols:'#+=',space:'space',join:numeric?'Done':'Next'};
  keyboard.classList.toggle('send-number-keyboard',numeric);
  keyboard.innerHTML=rows.map(row=>'<div class="wifi-keyboard-row">'+row.map(key=>{const button=document.createElement('button');button.type='button';button.dataset.key=key;button.textContent=labels[key]||(upper&&layout==='letters'?key.toUpperCase():key);button.setAttribute('aria-label',key==='delete'?'Delete':key==='shift'?'Shift':button.textContent);if(key==='join'||key==='space')button.className='key-'+key;return button.outerHTML;}).join('')+'</div>').join('');
  keyboard.querySelectorAll('button').forEach(button=>{button.onpointerdown=e=>e.preventDefault();button.onclick=()=>{
   const key=button.dataset.key;if(key==='join'){if(numeric)close();else amount.focus({preventScroll:true});return;}
   if(numeric){if(key==='delete')active.value=active.value.slice(0,-1);else if(key!=='.'||!active.value.includes('.'))active.value=(active.value+key).slice(0,20);}
   else{const next=wifiKey(active.value,key,{upper,layout});active.value=next.value;upper=next.upper;layout=next.layout;}
   active.dispatchEvent(new Event('input',{bubbles:true}));draw();
  };});
 };
 const focus=e=>{active=e.target;keyboard.hidden=false;draw();};
 for(const input of [address,amount]){input.inputMode='none';input.addEventListener('focus',focus);input.addEventListener('click',focus);}
 const outside=e=>{if(active&&!keyboard.contains(e.target)&&e.target!==address&&e.target!==amount)close();};root.addEventListener('pointerdown',outside);
 return ()=>{for(const input of [address,amount]){input.removeEventListener('focus',focus);input.removeEventListener('click',focus);}root.removeEventListener('pointerdown',outside);keyboard.remove();};
}
