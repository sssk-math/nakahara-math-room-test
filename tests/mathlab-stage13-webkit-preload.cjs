// Verification-only adapter: redirect old suites' browser launcher to Playwright
// WebKit and create iPad-equivalent contexts. No assertion or product rewrite.
// Run node --require ./verification/stage13/webkit-preload.cjs tests/mathlab-stage11-...-browser.cjs --json ...
'use strict';
const Module=require('module'),old=Module._load,p=old.call(Module,'playwright',module,false),descriptor=p.devices['iPad Pro 11 landscape'];
const launcher=new Proxy(p.webkit,{get(target,name){
 if(name==='launch')return async opts=>{
  let {args,executablePath,...rest}=opts||{}; // Chromium-specific executable/flags; use installer-managed WebKit.
  const browser=await target.launch(rest), create=browser.newContext.bind(browser);
  browser.newContext=async o=>create({...descriptor,screen:{width:1194,height:834},...(o||{})});
  return browser;
 };
 const value=target[name];return typeof value==='function'?value.bind(target):value;
}});
Module._load=function(request,...args){
 const result=old.call(this,request,...args);
 return request==='playwright' ? {...result,chromium:launcher} : result;
};
