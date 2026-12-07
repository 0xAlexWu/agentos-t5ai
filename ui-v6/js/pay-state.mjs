// Experience-track ledger: in memory only. No banking, NFC or real-wallet dependencies.
export class PaySession {
 constructor(verifyPin=pin=>pin==='1234'){this.verifyPin=verifyPin;this.cards=[];this.selected=0;this.phase='wallet';this.pending=null;this.receipt=null;this.entries=[];this.sequence=0;}
 get card(){return this.cards[this.selected]||null;}
 addCard({network,label,last4}){if(!['visa','mastercard'].includes(network)||!/^\d{4}$/.test(last4))throw Error('Enter the last four digits.');if(this.cards.length>=5)throw Error('You can add up to five cards.');this.cards.push({id:++this.sequence,network,label:String(label||'Ninja').trim().slice(0,24)||'Ninja',last4,balance:0});this.selected=this.cards.length-1;this.phase='wallet';}
 select(index){if(this.phase==='processing')throw Error('Payment in progress.');if(!this.cards[index])throw Error('Card unavailable.');this.selected=index;}
 topUp(cents){if(!this.card||!Number.isSafeInteger(cents)||cents<=0||cents>50000)throw Error('Choose an amount up to $500.');this.card.balance+=cents;this.entries.unshift({kind:'topup',cents,card:this.card.id,id:++this.sequence});this.phase='wallet';}
 request(cents=150){if(!this.card)throw Error('Add a card first.');if(!Number.isSafeInteger(cents)||cents<=0||cents>this.card.balance)throw Error('Insufficient balance. Top up your card.');this.pending={id:++this.sequence,card:this.card.id,cents,merchant:'Ninja Coffee'};this.phase='tap';}
 tap(){if(this.phase!=='tap')throw Error('No payment request.');this.phase='pin';}
 verify(pin){if(this.phase!=='pin')throw Error('No PIN requested.');if(!this.verifyPin(pin))return false;this.phase='processing';return true;}
 settle(id){if(this.phase!=='processing'||this.pending?.id!==id)return false;const card=this.cards.find(c=>c.id===this.pending.card);if(!card||card.balance<this.pending.cents)throw Error('Payment could not complete.');card.balance-=this.pending.cents;this.receipt={...this.pending,balance:card.balance,network:card.network,last4:card.last4};this.entries.unshift({kind:'payment',...this.pending});this.pending=null;this.phase='complete';return true;}
 cancel(){if(this.phase==='processing')return false;this.pending=null;this.phase='wallet';return true;}
}
export const dollars=cents=>'$'+(cents/100).toFixed(2);
