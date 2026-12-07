// UI-only state. Hardware adapters must verify radio shutdown before claiming isolation.
export function createControlState(preview=true){return {preview,cold:false,wifi:true,bluetooth:true,beforeCold:null,notifications:[{title:preview?'Welcome to AgentOS':'Device controls',message:preview?'Your AgentOS is ready.':'Hardware radio controls require native integration.'}]};}
export function controlTransition(state,event){
 if(event==='clear')return {...state,notifications:[]};
 if(!state.preview)return state;
 if(event==='cold'){
  const cold=!state.cold,beforeCold=cold?{wifi:state.wifi,bluetooth:state.bluetooth}:null;
  return {...state,cold,beforeCold,wifi:cold?false:state.beforeCold.wifi,bluetooth:cold?false:state.beforeCold.bluetooth,notifications:[{title:cold?'Cold Mode enabled':'Cold Mode disabled',message:cold?'Wi-Fi and Bluetooth are off.':'Previous connections restored.'},...state.notifications].slice(0,6)};
 }
 if(['wifi','bluetooth'].includes(event)&&!state.cold)return {...state,[event]:!state[event]};
 return state;
}
export function isTopPull({startX,startY,x,y,scale=1}){return startY<=32*scale&&startY>=0&&y-startY>=38*scale&&y-startY>Math.abs(x-startX)*1.25;}
