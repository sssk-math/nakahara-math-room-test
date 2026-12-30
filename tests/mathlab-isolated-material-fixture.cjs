'use strict';
// Test-only isolated OFF generator: load actual engine and altered material in
// the same realm, then serialize data at the realm boundary. The engine's
// plain-record guard intentionally rejects foreign prototypes. No production
// or independent oracle changes; only fixture transport is corrected.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {performance}=require('node:perf_hooks');
module.exports=(base,materialSource)=>{
  const ctx=vm.createContext({performance,console,crypto:globalThis.crypto});
  vm.runInContext(fs.readFileSync(path.join(base,'mathlab_engine.js'),'utf8'),ctx,{filename:'isolated-actual-engine.js'});
  vm.runInContext(materialSource,ctx,{filename:'isolated-frequency-off-material.js'});
  const call=(method,args)=>{
    ctx.__fixtureInput=JSON.stringify(args);
    const result=vm.runInContext('JSON.stringify(MathLabMaterial.'+method+'(...JSON.parse(__fixtureInput)))',ctx);
    return JSON.parse(result);
  };
  return Object.freeze({generate:(...args)=>call('generate',args),validate:(...args)=>call('validate',args)});
};
