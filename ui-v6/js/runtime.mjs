import {runtimeMode} from './runtime-mode.mjs';
const mode=runtimeMode(location.search);
document.body.dataset.runtime=mode;
for(const link of document.querySelectorAll('[data-mode]'))link.setAttribute('aria-current',link.dataset.mode===mode?'true':'false');
try {
 if(mode==='live')await import('./real-wallet.mjs?v=pro-onboarding2');
 else await import('./preview.mjs?v=pro-onboarding2');
 const {mountControlCenter}=await import('./control-center.mjs?v=pro-onboarding2');
 window.INJ.controlCenter=mountControlCenter();
} catch(error) {
 document.querySelector('#deviceState').textContent='Unable to load '+mode+' mode. Reload to retry.';
 console.error('SafeOS runtime failed',error);
}
