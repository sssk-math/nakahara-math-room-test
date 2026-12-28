'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),cp=require('node:child_process');
const repo=path.resolve(__dirname,'..'),root=path.join(repo,'mathlab'),base='f48f26e98bf10dd875995b4a44699325cde11406';
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const M=require(root+'/112104_mathlab.js'),oldSource=cp.execFileSync('git',['show',base+':mathlab/112104_mathlab.js'],{cwd:repo,encoding:'utf8'});
const context=vm.createContext({performance,console,structuredClone});vm.runInContext(fs.readFileSync(root+'/mathlab_engine.js','utf8'),context);vm.runInContext(oldSource,context);const O=context.MathLabMaterial;
const plain=x=>JSON.parse(JSON.stringify(x)),clone=structuredClone,den=q=>q.terms.map(t=>t[1]).sort((a,b)=>a-b).join(':'),sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function oldRun(r){context.reqJSON=JSON.stringify(r);return plain(vm.runInContext('(()=>{const r=JSON.parse(reqJSON),set=MathLabMaterial.generate(r);if(set.ok===false)throw Error(set.code);const check=MathLabMaterial.validate(r,set);if(!check.ok)throw Error(JSON.stringify(check.errors));return set})()',context))}
const practice=(phase,previous,meta=M.metadata)=>({material:'112104',mode:'practice',phase,seed:E.practiceSeed(meta,phase),count:100,previous});
function swap(qs,a,b){const x=qs[a];qs[a]=qs[b];qs[b]=x;qs[a].number=a+1;qs[b].number=b+1}
(async()=>{
 const mode=process.argv[2]||'practice',output=process.argv[3]||'revision.json';
 if(mode==='practice'){
  const rounds=[],times=[],prior=[];for(let p=1;p<=5;p++){const req=practice(p,prior.slice()),t=performance.now(),a=await E.execute(req,M);A.equal(a.ok,true,JSON.stringify(a));times.push(performance.now()-t);rounds.push(a.set);prior.push(...a.set.questions)}
  A.equal(prior.length,500);A.equal(new Set(prior.map(q=>M.getQuestionIdentity(q,{mode:'practice'}))).size,500);
  for(let i=1;i<prior.length;i++)A.notEqual(den(prior[i]),den(prior[i-1]));
  fs.writeFileSync(output,JSON.stringify(prior,null,2));
  for(const stage of [5,1,3,2,4]){const s=await E.generateRound({roundNumber:stage},M);A.equal(s.ok,true);A.deepEqual(s.set,rounds[stage-1]);}
  const req=practice(1,[]),orig=rounds[0],rejected=[];
  for(const [name,mut] of [
   ['fixed operation',s=>swap(s.questions,1,2)],
   ['learning block R',s=>swap(s.questions,0,3)],
   ['first TT',s=>{const j=s.questions.slice(0,13).findIndex(q=>q.attrs.tk!=='TT');swap(s.questions,0,j)}],
   ['same denominator within block',s=>{const q=s.questions;let found=false;for(let i=39;i<52&&!found;i++)for(let j=i+2;j<52&&!found;j++)if(den(q[i])===den(q[j])){swap(q,i+1,j);found=true}A.ok(found)}],
   ['wrong exact answer',s=>s.questions[0].answer=[999,1]],
   ['wrong ID',s=>s.questions[0].id='33']
  ]){const x=clone(orig);mut(x);const v=M.validate(req,x);A.equal(v.ok,false,name);rejected.push({name,errors:v.errors})}
  let boundary=null;for(let stage=2;stage<=5&&!boundary;stage++){const start=rounds[stage-2].questions.at(-1),set=rounds[stage-1],j=set.questions.slice(0,stage===2?80:stage===3?50:stage===4?30:100).findIndex(q=>den(q)===den(start));if(j>0){const x=clone(set),q=x.questions;x.questions[0]=q[j];x.questions[j]=clone(set.questions[0]);x.questions[0].number=(stage-1)*100+1;x.questions[j].number=(stage-1)*100+j+1;const v=M.validate(practice(stage,prior.slice(0,(stage-1)*100)),x);A.equal(v.ok,false);A.ok(v.errors.some(e=>e.detail.includes('adjacent denominator combination')));boundary={stage,j,errors:v.errors}}}
  A.ok(boundary,'boundary negative fixture');
  const old=oldRun(practice(1,[],O.metadata));A.deepEqual(old.questions,require('./fixtures/112104-v2-practice.json'));A.equal(E.isCompatibleRound(old,M.metadata),false);
  fs.writeFileSync(output+'.summary.json',JSON.stringify({count:500,adjacency:499,boundaries:4,stageOrder:[5,1,3,2,4],maxMs:Math.max(...times),times,hash:sha(prior),negative:rejected,boundary,oldV2Incompatible:true},null,2));console.log('Revision practice: 500, 499, 4, all direct stage access reproduced; 7 negative cases');
 }else{
  A.ok(['early','late'].includes(mode));const N=Number(process.env.REVISION_EXAM_SETS||4000),times=[],records=[];let previous=[];
  for(let i=0;i<N;i++){const r={material:'112104',mode:'exam',phase:mode,seed:crypto.createHash('sha256').update('112104-revision-20261229|'+mode+'|'+i).digest('hex').slice(0,32),count:6,previous:previous.slice()},t=performance.now(),a=await E.execute(r,M);times.push(performance.now()-t);A.equal(a.ok,true,JSON.stringify(a));const b=oldRun(r);A.deepEqual(a.set.questions,b.questions);A.deepEqual(a.set.plan,b.plan);previous=a.set.questions;records.push({seed:r.seed,hash:sha({questions:previous,plan:a.set.plan}),ms:times.at(-1)})}
  times.sort((a,b)=>a-b);fs.writeFileSync(output,JSON.stringify({mode,sets:N,questions:N*6,maxMs:times.at(-1),p95:times[Math.ceil(N*.95)-1],p99:times[Math.ceil(N*.99)-1],records},null,2));console.log('Exam exact old/new questions and plan',mode,N);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
