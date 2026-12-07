import {PaySession,dollars} from './pay-state.mjs?v=pro-onboarding2';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const contactless='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 9a5 5 0 0 1 0 6M11 6a10 10 0 0 1 0 12M15 3a15 15 0 0 1 0 18"/></svg>';
const chip='<svg class="pay-chip" viewBox="0 0 36 28" aria-hidden="true"><rect x="1" y="1" width="34" height="26" rx="5" fill="#d9bc75" stroke="#a98c4d"/><g fill="none" stroke="#8e743e" stroke-width=".8"><rect x="12" y="8" width="12" height="12" rx="3"/><path d="M12 9L5 1M24 9l7-8M12 19l-7 8M24 19l7 8M1 9h11M24 9h11M1 19h11M24 19h11"/></g></svg>';
export function registerExperiencePay(INJ){
 const session=new PaySession(pin=>INJ.experiencePin?INJ.experiencePin.verify(pin):pin==='1234');
 function cardMarkup(card,extra=''){return `<div class="pay-card ${card.network} ${extra}"><div class="pay-card-top"><b>INJ Pass Pro</b><span>DEBIT</span></div><div class="pay-card-middle">${chip}${contactless}</div><div class="pay-card-number">•••• &nbsp; •••• &nbsp; •••• &nbsp; ${esc(card.last4)}</div><div class="pay-card-bottom"><span>${esc(card.label)}</span>${card.network==='visa'?'<strong class="pay-visa">VISA</strong>':'<span class="pay-master"><i></i><i></i><small>mastercard</small></span>'}</div></div>`;}
 INJ.registerApp('pay',()=>{let cleanup=()=>{};return {title:'Pay',cls:'pay-app',body:'<div class="pay-root"></div>',mount(p){
  const root=p.querySelector('.pay-root');let timer=null,alive=true,pin='',view='wallet',error='';const $=s=>root.querySelector(s);
  const button=(id,label,cls='')=>`<button class="pay-button ${cls}" id="${id}">${label}</button>`;
  const message=()=>`<p class="pay-error" role="alert">${esc(error)}</p>`;
  const set=(next)=>{error='';view=next;draw();};
  function act(id,fn){const node=$('#'+id);if(node)node.onclick=()=>{error='';try{fn();}catch(e){error=e.message;draw();}};}
  const pinLength=()=>INJ.experiencePin?.length||4;
  function draw(){
   if(!alive)return;
   root.parentElement.scrollTop=0;
   if(view==='add'){
    root.innerHTML=`<div class="pay-heading"><span>YOUR WALLET</span><h1>Add a card</h1><p>Make it yours.</p></div><div class="pay-network-choice"><button data-network="visa" class="selected">VISA</button><button data-network="mastercard">mastercard</button></div><label class="pay-field">Card name<input id="pay-label" maxlength="24" value="Ninja" autocomplete="off"></label><label class="pay-field">Last four digits<input id="pay-last4" maxlength="4" inputmode="numeric" value="4242" autocomplete="off"></label>${message()}${button('pay-add','Add Card')}${button('pay-back','Cancel','secondary')}`;
    let network='visa';root.querySelectorAll('[data-network]').forEach(b=>b.onclick=()=>{network=b.dataset.network;root.querySelectorAll('[data-network]').forEach(n=>n.classList.toggle('selected',n===b));if(network==='mastercard')$('#pay-last4').value='4444';else $('#pay-last4').value='4242';});
    act('pay-add',()=>{session.addCard({network,label:$('#pay-label').value,last4:$('#pay-last4').value});set('wallet');});act('pay-back',()=>set('wallet'));return;
   }
   if(!session.card){root.innerHTML=`<div class="pay-heading"><span>INJ PASS PRO PAY</span><h1>A little tap.<br>A lot of freedom.</h1><p>Your everyday cards, together.</p></div><button class="pay-empty-card" id="pay-add-empty"><span>＋</span><b>Add your first card</b><small>Visa · Mastercard</small></button>${button('pay-add','Add Card')}<p class="pay-footnote">Ready for wherever life takes you.</p>`;act('pay-add',()=>set('add'));act('pay-add-empty',()=>set('add'));return;}
   if(view==='topup'){
    root.innerHTML=`<div class="pay-heading"><span>AVAILABLE BALANCE · ${dollars(session.card.balance)}</span><h1>Top up</h1><p>Add a little more possibility.</p></div><div class="pay-topup-amount" id="pay-topup-display">$20.00</div><div class="pay-amount-options">${[1000,2000,5000].map(c=>`<button data-cents="${c}" class="${c===2000?'selected':''}">${dollars(c)}</button>`).join('')}</div><p class="pay-footnote">To ${session.card.network==='visa'?'Visa':'Mastercard'} •••• ${esc(session.card.last4)}</p>${message()}${button('pay-topup-confirm','Add $20.00')}${button('pay-back','Cancel','secondary')}`;
    let cents=2000;root.querySelectorAll('[data-cents]').forEach(b=>b.onclick=()=>{cents=Number(b.dataset.cents);root.querySelectorAll('[data-cents]').forEach(n=>n.classList.toggle('selected',n===b));$('#pay-topup-display').textContent=dollars(cents);$('#pay-topup-confirm').textContent='Add '+dollars(cents);});act('pay-topup-confirm',()=>{session.topUp(cents);set('wallet');});act('pay-back',()=>set('wallet'));return;
   }
   if(view==='tap'){
    root.innerHTML=`<div class="pay-heading center"><span>NINJA COFFEE</span><h1>${dollars(session.pending.cents)} <small>USD</small></h1><p>Hold near the reader</p></div>${cardMarkup(session.card,'compact')}<button class="pay-terminal" id="pay-terminal" aria-label="Tap payment terminal">${contactless}<span>Tap to pay</span></button>${button('pay-back','Cancel','secondary')}`;
    act('pay-terminal',()=>{session.tap();pin='';set('pin');});act('pay-back',()=>{session.cancel();set('wallet');});return;
   }
   if(view==='pin'){
    root.innerHTML=`<div class="pay-pin-heading"><span>AUTHORIZE PAYMENT</span><h1>Enter PIN</h1><p>${dollars(session.pending.cents)} at Ninja Coffee</p></div><div class="pay-pin-dots" role="status" aria-label="${pin.length} of ${pinLength()} digits entered">${Array.from({length:pinLength()},(_,i)=>i).map(i=>`<i class="${i<pin.length?'filled':''}"></i>`).join('')}</div><div class="pay-keypad">${['1','2','3','4','5','6','7','8','9','clear','0','delete'].map(n=>`<button data-pin="${n}" aria-label="${n==='delete'?'Delete digit':n==='clear'?'Clear PIN':n}">${n==='delete'?'⌫':n==='clear'?'Clear':n}</button>`).join('')}</div>${message()}${button('pay-confirm','Confirm '+dollars(session.pending.cents))}${button('pay-back','Cancel','secondary')}`;
    root.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const n=b.dataset.pin;pin=n==='clear'?'':n==='delete'?pin.slice(0,-1):(pin+n).slice(0,pinLength());error='';draw();});act('pay-confirm',()=>{if(pin.length!==pinLength()){error='Enter your '+pinLength()+'-digit PIN.';draw();return;}const accepted=session.verify(pin);pin='';if(!accepted){error='Incorrect PIN. Try again.';draw();return;}set('processing');const id=session.pending.id;timer=setTimeout(()=>{timer=null;if(!alive)return;try{session.settle(id);set('complete');}catch(e){error=e.message;set('wallet');}},2300);});act('pay-back',()=>{pin='';session.cancel();set('wallet');});return;
   }
   if(view==='processing'){
    root.innerHTML=`<div class="pay-heading center"><span>INJ PASS PRO PAY</span><h1>Authorizing</h1><p>One moment.</p></div><div class="pay-flip">${cardMarkup(session.card,'compact')}<div class="pay-card-back"><i></i><b>INJ Pass Pro</b><small>Secure payment</small></div></div><div class="pay-progress" role="status" aria-label="Processing payment"></div><p class="pay-footnote">${dollars(session.pending.cents)} · Ninja Coffee</p>`;return;
   }
   if(view==='complete'){
    const r=session.receipt;root.innerHTML=`<div class="pay-success-mark"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><path d="M20 32l8 8 17-18"/></svg></div><div class="pay-heading center"><span>PAYMENT COMPLETE</span><h1>${dollars(r.cents)} <small>USD</small></h1><p>Ninja Coffee</p></div><div class="pay-receipt"><p><span>Paid with</span><b>${r.network==='visa'?'Visa':'Mastercard'} •••• ${r.last4}</b></p><p><span>Amount charged</span><b>−${dollars(r.cents)}</b></p><p><span>Remaining balance</span><b>${dollars(r.balance)}</b></p></div>${button('pay-done','Done')}`;act('pay-done',()=>{session.phase='wallet';set('wallet');});return;
   }
   const c=session.card,entries=session.entries.filter(e=>e.card===c.id).slice(0,3);
   root.innerHTML=`<div class="pay-wallet-title"><div><span>AVAILABLE BALANCE</span><h1>${dollars(c.balance)} <small>USD</small></h1></div><button id="pay-new" aria-label="Add another card">＋</button></div>${cardMarkup(c)}<div class="pay-card-picker">${session.cards.map((card,i)=>`<button data-card="${i}" class="${i===session.selected?'selected':''}">${card.network==='visa'?'Visa':'Mastercard'} ${esc(card.last4)}</button>`).join('')}</div><div class="pay-actions">${button('pay-topup','＋ Top up','secondary')}${button('pay-start','Pay '+dollars(150))}</div><div class="pay-charge-options"><span>Payment amount</span>${[100,150,200].map(n=>`<button data-charge="${n}" class="${n===150?'selected':''}">${dollars(n)}</button>`).join('')}</div>${message()}<h2 class="pay-activity-title">Recent activity</h2>${entries.length?entries.map(e=>`<div class="pay-activity"><i>${e.kind==='topup'?'↓':'↗'}</i><span><b>${e.kind==='topup'?'Card top up':'Ninja Coffee'}</b><small>Just now</small></span><strong class="${e.kind==='topup'?'credit':''}">${e.kind==='topup'?'+':'−'}${dollars(e.cents)}</strong></div>`).join(''):'<p class="pay-footnote">Your next moment starts here.</p>'}`;
   let amount=150;root.querySelectorAll('[data-charge]').forEach(b=>b.onclick=()=>{amount=Number(b.dataset.charge);root.querySelectorAll('[data-charge]').forEach(n=>n.classList.toggle('selected',n===b));$('#pay-start').textContent='Pay '+dollars(amount);});root.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>{session.select(Number(b.dataset.card));draw();});act('pay-new',()=>set('add'));act('pay-topup',()=>set('topup'));act('pay-start',()=>{session.request(amount);set('tap');});
  }
  cleanup=()=>{alive=false;clearTimeout(timer);pin='';// Leaving before completion cancels the local request and never deducts funds.
   if(session.phase==='processing'){session.phase='wallet';session.pending=null;}else session.cancel();};
  draw();
 },unmount(){cleanup();}};});
}
