'use strict';
// Explicitly separate simulation document only. Formal product files are not patched.
(() => {
 if(!location.pathname.endsWith('/mathlab/fault.html'))return;
 const mode=new URLSearchParams(location.search).get('fault'),allowed=['delay','timeout','stale','workerfail','quota','idb'];if(!allowed.includes(mode))throw Error('invalid fault mode');
 const material=new URLSearchParams(location.search).get('material');
 if(!/^112(?:10[1-4]|20[1-4])$/.test(material))throw Error('invalid fault material');
 if(mode==='idb'){Object.defineProperty(window,'indexedDB',{configurable:true,value:undefined})}
 let armed=false;
 if(mode==='quota'){
  const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(armed&&this===localStorage&&k==='mathlab_test_'+material)throw new DOMException('第13工程模擬書込失敗','QuotaExceededError');return nativeSet.call(this,k,v)};
 }
 if(mode==='workerfail')window.Worker=class{constructor(){throw Error('第13工程模擬Worker起動失敗')}};
 if(['delay','timeout','stale'].includes(mode)){
  const WorkerReal=window.Worker;
  window.Worker=class{
   constructor(...args){this._worker=new WorkerReal(...args);this.onmessage=null;this.onerror=null;this.onmessageerror=null;this._timers=new Set();this._worker.onmessage=e=>{let data=e.data;if(mode==='stale'&&data&&typeof data==='object')data={...data,token:Number(data.token)+1};const delay=mode==='delay'?500:mode==='timeout'?3300:0;const t=setTimeout(()=>{this._timers.delete(t);this.onmessage?.({data})},delay);this._timers.add(t)};this._worker.onerror=e=>this.onerror?.(e);this._worker.onmessageerror=e=>this.onmessageerror?.(e)}
   postMessage(...x){return this._worker.postMessage(...x)}terminate(){for(const t of this._timers)clearTimeout(t);this._timers.clear();this._worker.terminate()}
   addEventListener(...a){this._worker.addEventListener(...a)}removeEventListener(...a){this._worker.removeEventListener(...a)}
  };
 }
 document.addEventListener('DOMContentLoaded',()=>{const badge=document.createElement('div');badge.textContent='第13工程 模擬異常系 '+mode+'（通常動作と別）';badge.style.cssText='position:fixed;bottom:2px;left:2px;z-index:99999;background:#8b1c1c;color:white;border-radius:4px;padding:2px 6px;font:12px system-ui;pointer-events:none';document.body.append(badge);if(mode==='quota'){const arm=document.createElement('button');arm.id='stage13QuotaArm';arm.textContent='模擬書込失敗を有効';arm.type='button';arm.style.cssText='position:fixed;right:4px;bottom:3px;z-index:99999;background:#8b1c1c;color:white;border:1px solid white;padding:6px 12px;font:14px system-ui;border-radius:5px';arm.onclick=()=>{armed=true;arm.textContent='模擬書込失敗 有効';arm.disabled=true};document.body.append(arm)}})
})();
