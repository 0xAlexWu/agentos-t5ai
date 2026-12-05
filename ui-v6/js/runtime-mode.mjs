// A design-preview entry point. Real-wallet behavior is explicitly opt-in.
export function runtimeMode(search='') {
 return new URLSearchParams(search).get('mode')==='live'?'live':'preview';
}
