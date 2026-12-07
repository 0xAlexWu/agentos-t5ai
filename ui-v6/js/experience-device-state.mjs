// Presentation-only device state. This module never touches real radios, keys or credentials.
export const KNOWN_NETWORKS=Object.freeze([
 {ssid:'Kjevent03',secure:true},{ssid:'Kjevent05',secure:true},
 {ssid:'Kojin_Event01',secure:true},{ssid:'YANH',secure:false}
]);
export function scanSignals(random=Math.random){return Object.fromEntries(KNOWN_NETWORKS.map(({ssid})=>{const rssi=-42-Math.floor(random()*44);return [ssid,{rssi,strength:rssi>=-57?3:rssi>=-71?2:1}];}));}
export class ExperienceDevice {
 constructor({schedule=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id),random=Math.random}={}){this.random=random;this.schedule=schedule;this.cancel=cancel;this.jobs={join:null,cold:[],activation:null};this.listeners=new Set();this.state={preview:true,signals:scanSignals(this.random),wifi:true,bluetooth:true,external:true,camera:true,connected:null,joining:null,cold:false,coldPhase:'idle',coldStep:0,progress:0,keyReady:false,beforeCold:null,activation:'idle',notifications:[{title:'Welcome to INJ Pass Pro',message:'Your device is ready to explore.'}]};}
 subscribe(fn){this.listeners.add(fn);fn(this.state);return ()=>this.listeners.delete(fn);}
 emit(){for(const fn of this.listeners)fn(this.state);}
 note(title,message){this.state.notifications=[{title,message},...this.state.notifications].slice(0,6);}
 clearNotifications(){this.state.notifications=[];this.emit();}
 cancelJob(name){if(this.jobs[name]!==null)this.cancel(this.jobs[name]);this.jobs[name]=null;}
 disconnect(){this.cancelJob('join');this.state.joining=null;this.state.connected=null;this.cancelJob('activation');if(this.state.activation==='activating')this.state.activation='offline';}
 scan(){if(!this.state.wifi||this.state.cold)return false;this.state.signals=scanSignals(this.random);this.emit();return true;}
 setWifi(on){if(this.state.cold)return false;const wasOn=this.state.wifi;this.state.wifi=!!on;if(!on)this.disconnect();else if(!wasOn)this.state.signals=scanSignals(this.random);this.emit();return true;}
 setBluetooth(on){if(this.state.cold)return false;this.state.bluetooth=!!on;this.emit();return true;}
 join(ssid){if(!KNOWN_NETWORKS.some(n=>n.ssid===ssid))throw Error('Network unavailable.');if(this.state.cold||!this.state.wifi)return false;this.disconnect();this.state.joining=ssid;this.emit();this.jobs.join=this.schedule(()=>{this.jobs.join=null;if(!this.state.wifi||this.state.cold||this.state.joining!==ssid)return;this.state.joining=null;this.state.connected=ssid;this.note('Wi-Fi connected',ssid);this.emit();},850);return true;}
 forget(){this.disconnect();this.emit();}
 startActivation(){this.cancelJob('activation');if(!this.state.wifi||!this.state.connected||this.state.cold){this.state.activation='offline';this.emit();return false;}this.state.activation='activating';this.emit();this.jobs.activation=this.schedule(()=>{this.jobs.activation=null;if(!this.state.connected||!this.state.wifi||this.state.cold)return;this.state.activation='complete';this.note('Activation complete','INJ Pass Pro is ready to set up.');this.emit();},1600);return true;}
 beginCold(){if(this.state.cold)return;this.state.beforeCold={wifi:this.state.wifi,bluetooth:this.state.bluetooth,external:this.state.external,camera:this.state.camera,connected:this.state.connected};this.disconnect();Object.assign(this.state,{cold:true,wifi:false,bluetooth:false,external:false,camera:false,coldPhase:'disconnecting',coldStep:0,progress:0});this.note('Snowflake enabled','Wireless connections are off.');this.emit();const later=(ms,fn)=>this.jobs.cold.push(this.schedule(()=>{if(!this.state.cold)return;fn();this.emit();},ms));
  for(let i=1;i<=4;i++)later(i*350,()=>this.state.coldStep=i);
  later(1650,()=>{this.state.coldPhase='entropy';this.state.progress=0;});
  for(let i=1;i<=5;i++)later(1650+i*180,()=>this.state.progress=i*20);
  later(2650,()=>{this.state.coldPhase='keys';this.state.progress=0;});
  for(let i=1;i<=5;i++)later(2650+i*180,()=>this.state.progress=i*20);
  later(3750,()=>{this.state.coldPhase='ready';this.state.keyReady=true;this.note('Offline wallet ready','Snowflake is protecting your offline session.');});
 }
 exitCold(){if(!this.state.cold)return;for(const job of this.jobs.cold)this.cancel(job);this.jobs.cold=[];Object.assign(this.state,this.state.beforeCold||{wifi:true,bluetooth:true,external:true,camera:true,connected:null},{cold:false,coldPhase:'idle',progress:0,beforeCold:null});this.note('Cold Mode disabled','Your previous connections have been restored.');this.emit();}
}
