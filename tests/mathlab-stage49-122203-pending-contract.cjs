'use strict';
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const root=path.resolve(process.argv[2]||path.resolve(__dirname,'../stage49-root/repo/mathlab')),L=require(root+'/mathlab_linear.js'),base=require(root+'/122203_mathlab.js'),C=require(root+'/mathlab_judgment.js'),E=require(root+'/mathlab_engine.js');
const local=process.argv[3]; const adapter=local?Object.freeze({...base,...require(path.resolve(local))(L)}):base;
const exp=L.parseInput('3(2x-5)+4x','x'),q={type:'linear',number:1,id:'6',variable:'x',expression:exp,answer:L.evaluate(exp,'x'),attrs:{}};
const out=[];
function check(name,run){try{const details=run();out.push({name,...details,ok:details.ok===true})}catch(e){out.push({name,ok:false,error:String(e)})}}
function make(roundNumber){return C.create({adapter,question:q,mode:'practice',roundNumber,token:'synthetic-pending'});}
function actual(a,input){const p=a.begin(input,'synthetic-pending');return {plan:p,finish:p.ok?a.finish(p,{token:'synthetic-pending'}):null}}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
check('S1 pending verdict, nonnumeric stage and no save/history/count change',()=>{const a=make(1),before=a.snapshot(),{plan,finish}=actual(a,'10x-15'),after=a.snapshot();return{ok:plan.ok&&plan.result==='pending'&&plan.judged.stage===null&&plan.requiresSave===false&&finish.ok&&same(before,after),before,plan,finish,after}});
check('S3 drill two errors force important step; pending does not mutate state',()=>{const a=make(3),wrong1=actual(a,'99x-99'),repeat=actual(a,'99x-99'),wrong2=actual(a,'98x-99'),before=a.snapshot(),{plan,finish}=actual(a,'10x-15'),after=a.snapshot();return{ok:wrong1.finish?.ok&&repeat.finish?.result==='ignored'&&repeat.finish?.judged.reason==='repeatedIncorrect'&&repeat.finish?.state.materialIncorrectCount===1&&wrong2.finish?.ok&&before.forceTarget===1&&plan.ok&&plan.result==='pending'&&plan.judged.stage===null&&!plan.requiresSave&&finish.ok&&same(before,after),wrong1,repeat,wrong2,before,plan,finish,after}});
check('S1 pending does not block subsequent important step and final',()=>{const a=make(1),pend=actual(a,'10x-15'),inter=actual(a,'6x-15+4x'),final=actual(a,'10x-15'),after=a.snapshot();return{ok:pend.finish?.ok&&inter.finish?.result==='intermediate'&&final.finish?.result==='correct'&&after.locked&&after.materialIncorrectCount===0,pend,inter,final,after}});
check('S3 final without forcing permitted',()=>{const a=make(3),{plan,finish}=actual(a,'10x-15');return{ok:plan.ok&&finish?.result==='correct'&&finish.state.locked,plan,finish}});
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
console.log(JSON.stringify({source:root,productSHA:sha(root+'/122203_mathlab.js'),commonSHA:sha(root+'/mathlab_judgment.js'),component:local?sha(path.resolve(local)):null,passed:out.filter(x=>x.ok).length,total:out.length,tests:out},null,2));
if(out.some(x=>!x.ok))process.exitCode=1;
