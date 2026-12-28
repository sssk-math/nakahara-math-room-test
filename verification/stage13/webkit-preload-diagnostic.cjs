// Verification-only adapter: redirect old suites' browser launcher to Playwright
// WebKit and create iPad-equivalent contexts. No assertion or product rewrite.
// Run node --require ./verification/stage13/webkit-preload.cjs tests/mathlab-stage11-...-browser.cjs --json ...
'use strict';
const Module=require('module'),old=Module._load,p=old.call(Module,'playwright',module,false),descriptor=p.devices['iPad Pro 11 landscape'];
const launcher=new Proxy(p.webkit,{get(target,name){
 if(name==='launch')return async opts=>{
  let {args,executablePath,...rest}=opts||{}; // Chromium-specific executable/flags; use installer-managed WebKit.
  const browser=await target.launch(rest), create=browser.newContext.bind(browser);
  browser.newContext=async o=>{
   const c=await create({...descriptor,screen:{width:1194,height:834},...(o||{})});
   const makePage=c.newPage.bind(c);
   c.newPage=async (...args)=>{
    const page=await makePage(...args),oldWait=page.waitForFunction.bind(page);
    page.waitForFunction=async (predicate,...a)=>{
     try{return await oldWait(predicate,...a)}catch(e){
      // Diagnostic only; never alter original predicate, args, timeout, or result.
      if(String(predicate).includes('naturalWidth')){
       const obs=await page.evaluate(async()=>{
        const detail=document.querySelector('#collectionDialogDetail'),imgs=[...(detail?.querySelectorAll('img')||[])];
        let rows=[];
        for(const x of imgs){
         const rect=x.getBoundingClientRect(),v={src:x.getAttribute('src'),complete:x.complete,naturalWidth:x.naturalWidth,naturalHeight:x.naturalHeight,render:[rect.width,rect.height],loading:x.loading};
         try {
          const r=await fetch(x.src),b=new Uint8Array(await r.arrayBuffer());v.response={status:r.status,type:r.headers.get('content-type'),bytes:b.length};
          if(b[0]===137&&b[1]===80){let dv=new DataView(b.buffer);v.sourceDimensions=[dv.getUint32(16),dv.getUint32(20)]}
          else{let d=new DOMParser().parseFromString(new TextDecoder().decode(b),'image/svg+xml'),s=d.documentElement;v.sourceDimensions=[s.getAttribute('width'),s.getAttribute('height')];v.viewBox=s.getAttribute('viewBox')}
         }catch(err){v.fetchError=String(err)} rows.push(v);
        }
        return {userAgent:navigator.userAgent,dpr:devicePixelRatio,material:detail?.dataset.materialId,imgs:rows,imgCount:imgs.length,cards:detail?.querySelectorAll('.collection-badge')?.length,fallbackSvg:detail?.querySelectorAll('.collection-badge-image-box svg')?.length};
       }).catch(error=>({diagnosticError:String(error)}));console.error('WEBKIT-BADGE-IMAGE-DIAGNOSTIC',JSON.stringify(obs));
      }
      throw e;
     }
    };
    return page;
   };
   return c;
  };
  return browser;
 };
 const value=target[name];return typeof value==='function'?value.bind(target):value;
}});
Module._load=function(request,...args){
 const result=old.call(this,request,...args);
 return request==='playwright' ? {...result,chromium:launcher} : result;
};
