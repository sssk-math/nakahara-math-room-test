const A=require('node:assert/strict'),path=require('node:path');
const c=path.resolve(process.argv[2]),b=path.resolve(process.argv[3]);
const ids=['112101','112102','112103','112104','112201','112202','112203','112204','122101'];
function fraction(a){const [n,d]=a;return d===1?String(n):(n<0?'-':'')+'('+Math.abs(n)+')/('+d+')';}
function final(q){if(Array.isArray(q.answer))return fraction(q.answer);const c=q.answer.coefficient,k=q.answer.constant,v=q.variable;return (c[0]?(c[0]===c[1]?'':c[0]===-c[1]?'-':fraction(c))+v:'')+(k[0]?(c[0]&&k[0]>0?'+':'')+fraction(k):'')||'0';}
function transition(a,x){const p=a.begin(x,'isolated');if(!p.ok)return {p};return {p,f:a.finish(p,{saved:true,token:'isolated'})};}
(async()=>{let checks={questions:0,forced:0,forcedCorrectNoShortcut:0,models:0};for(const id of ids){const a=require(path.join(c,id+'_mathlab.js')),o=require(path.join(b,id+'_mathlab.js')),e=require(path.join(c,'mathlab_engine.js')),f=require(path.join(b,'mathlab_engine.js')),j=require(path.join(c,'mathlab_judgment.js')),k=require(path.join(b,'mathlab_judgment.js'));
 for(let phase=1;phase<=5;phase++){const x=await e.generateRound({roundNumber:phase},a),y=await f.generateRound({roundNumber:phase},o);A.ok(x.ok&&y.ok);A.deepEqual(x.set,y.set);
 for(let i=0;i<x.set.questions.length;i++){const q=x.set.questions[i],old=y.set.questions[i],p=j.create({adapter:a,question:q,mode:'practice',roundNumber:phase,token:'isolated',legacy:!a.metadata}),z=k.create({adapter:o,question:old,mode:'practice',roundNumber:phase,token:'isolated',legacy:!o.metadata});checks.questions++;
 for(const input of ['99999','99998'])A.deepEqual(transition(p,input),transition(z,input),id+' '+q.number+' '+input);
 const original=z.snapshot();A.deepEqual(p.snapshot(),original);if(original.forceTarget!==null&&original.forceTarget!=='final'){checks.forced++;const input=final(q);let pp=transition(p,input),zz=transition(z,input);A.deepEqual(pp,zz,id+' '+q.number+' direct final '+input);A.deepEqual(p.snapshot(),z.snapshot());if(zz.f?.result==='pending')checks.forcedCorrectNoShortcut++;if(original.forcedModel?.input){checks.models++;let m=original.forcedModel.input;A.deepEqual(transition(p,m),transition(z,m),id+' '+q.number+' model');}}
 }}
 console.log('PASS',id,JSON.stringify(checks));
 }console.log('TOTAL',JSON.stringify(checks));})().catch(e=>{console.error(e);process.exitCode=1});
