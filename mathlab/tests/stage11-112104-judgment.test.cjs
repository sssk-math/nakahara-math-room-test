'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../mathlab_engine.js'),J=require('../mathlab_judgment.js');
globalThis.MathLABEngine=E;
const A=require('../112104_mathlab.js');
const G=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a;};
const raw=(terms,ops,number=1)=>{
 let n=0,d=1;for(let i=0;i<terms.length;i++){const [a,b]=terms[i];n=n*b+(i&&ops[i-1]==='-'?-a:a)*d;d*=b;const g=G(n,d);n/=g;d/=g;}
 const shape=terms.map(t=>t[1]===1?'I':'F').join(''),base=({FF:0,IF:2,FI:4,FFF:6,IFF:10,FIF:14,FFI:18,IIF:22,IFI:26,FII:30})[shape];
 const id=String(base+(terms.length===2?(ops[0]==='-'?1:0):(ops[0]==='-'?2:0)+(ops[1]==='-'?1:0)));
 return {number,id,terms,ops,answer:[n,d],attrs:{}};
};
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const ex=phase=>({mode:'exam',phase,roundNumber:null});
const drill={roundNumber:2};
const eq=(q,input,result,stage,extra={},reason)=>{const r=E.judgeInput(ctx(q,input,extra),A);assert.equal(r.result,result,JSON.stringify({q,input,extra,r}));assert.equal(r.stage,stage);if(reason)assert.equal(r.reason,reason);return r;};
const hist=(...acceptedSteps)=>({acceptedSteps});
const Q=raw([[1,2],[1,3]],['+']),D=raw([[1,2],[1,3]],['+'],101);
test('required common in learning and early; optional in drill and late',()=>{
 for(const m of [{},ex('early')]){
  eq(Q,'5/6','pending',null,m,'requiredStep');eq(Q,'(5)/(6)','pending',null,m,'requiredStep');
  eq(Q,'+5/6','incorrect',null,m);eq(Q,'6/6','incorrect',null,m);
  eq(Q,'(3)/(6)+(2)/(6)','intermediate',2,m);const r=eq(Q,'(3+2)/(6)','intermediate',3,m);assert.equal(r.answerStage,2);
  eq(Q,'5/6','correct',5,{...m,...hist('(3)/(6)+(2)/(6)')});
  eq(Q,'5/6','correct',5,{...m,...hist('(3+2)/(6)')});
 }
 eq(D,'5/6','correct',5,drill);eq(Q,'5/6','correct',5,ex('late'));
 const s2=raw([[1,2],[1,3],[1,6]],['+','+'],181);eq(s2,'1','pending',null,{roundNumber:2},'requiredStep');
 const s3=raw([[1,2],[1,3]],['+'],201);eq(s3,'5/6','correct',5,{roundNumber:3});
});
test('LCM only accepted; correct non-LCM pending, incorrect/partial/backtracking precedence',()=>{
 const q=raw([[1,4],[1,6]],['+']);
 for(const mode of [{},ex('early'),ex('late')]){
  eq(q,'(3)/(12)+(2)/(12)','intermediate',2,mode);
  // 24 used to be within the old product envelope (4*6); 48 exceeded it.
  // Both are mathematically equivalent, but only LCM=12 now progresses.
  for(const D of [24,36,48]){
   const n=D/4,m=D/6;
   eq(q,`(${n})/(${D})+(${m})/(${D})`,'pending',null,mode,'nonLeastCommonDenominator');
   eq(q,`(${n}+${m})/(${D})`,'pending',null,mode,'nonLeastCommonDenominator');
  }
  eq(q,'(13)/(48)+(8)/(48)','incorrect',null,mode);
  eq(q,'(2)/(8)+(1)/(6)','incorrect',null,mode);
  eq(q,'(6)/(24)+(1)/(6)','incorrect',null,mode);
  eq(q,'(12)/(48)+(8)/(48)','incorrect',null,{...mode,...hist('(3)/(12)+(2)/(12)')});
 }
});
test('signed normalization, original/reorder and backwards rejection',()=>{
 const q=raw([[1,2],[-1,3]],['+']);
 eq(q,'(1)/(2)-(1)/(3)','intermediate',1);
 eq(q,'(1)/(2)+(-(1)/(3))','incorrect',null);
 eq(q,'(1)/(2)-(1)/(3)','incorrect',null,hist('(1)/(2)-(1)/(3)'));
 eq(q,'(3)/(6)-(2)/(6)','intermediate',2);
 eq(q,'(1)/(2)-(1)/(3)','incorrect',null,hist('(3)/(6)-(2)/(6)'));
 const same=raw([[1,6],[-5,6]],['+']);
 eq(same,'(1)/(6)-(5)/(6)','intermediate',1);
 eq(same,'(1-5)/(6)','intermediate',3,hist('(1)/(6)-(5)/(6)'));
 const ordered=raw([[-1,2],[1,3],[1,4]],['+','+']);
 eq(ordered,'(4)/(12)+(3)/(12)-(6)/(12)','intermediate',2,ex('early'));
 eq(ordered,'-(6)/(12)+(3)/(12)+(4)/(12)','incorrect',null,ex('early'));
 eq(ordered,'-(6)/(12)+(3)/(12)+(4)/(12)','intermediate',2);
});
test('exercise-only integer /1 conversion, no partial common or reversal',()=>{
 const q=raw([[2,1],[1,3]],['+']);
 eq(q,'(2)/(1)+(1)/(3)','intermediate',1);
 eq(q,'(2)/(1)+(1)/(3)','incorrect',null,ex('early'));
 eq(q,'(2)/(1)+(1)/(3)','incorrect',null,hist('(2)/(1)+(1)/(3)'));
 eq(q,'(2)/(1)+(2)/(6)','incorrect',null);
 eq(q,'(6)/(3)+(1)/(3)','intermediate',2,hist('(2)/(1)+(1)/(3)'));
 eq(q,'(2)/(1)+(1)/(3)','incorrect',null,hist('(6)/(3)+(1)/(3)'));
});
test('numerator allowed negative-expression shapes, negative atom forbidden',()=>{
 const q=raw([[-5,6],[1,6]],['+']);
 for(const mode of [{},ex('early'),ex('late')]){
  for(const s of ['(-5+1)/6','-(5-1)/6','(1-5)/6'])eq(q,s,'intermediate',3,mode);
  eq(q,'-4/6','intermediate',4,mode);eq(q,'-2/3','correct',5,mode);
  for(const s of ['(-4)/6','4/(-6)','4/-6','-02/3','+(-2/3)','(-2/3)','-2/03','-2.0/3'])eq(q,s,'incorrect',null,mode);
  eq(q,'(1-5)/6','incorrect',null,{...mode,...hist('(-5+1)/6')});
 }
});
test('exam same-sign partial aggregation; no mixing, splitting or early reduction',()=>{
 const q=raw([[1,2],[1,3],[1,6]],['+','+']),m=ex('early'),common='(3)/(6)+(2)/(6)+(1)/(6)';
 eq(q,'(5+1)/(6)','incorrect',null,m);
 eq(q,'(5+1)/(6)','intermediate',3,{...m,...hist(common)});
 eq(q,'(5)/(6)+(1)/(6)','intermediate',2,{...m,...hist(common)});
 eq(q,'(5+1)/(6)','intermediate',3,{...m,...hist(common,'(5)/(6)+(1)/(6)')});
 eq(q,'(3+2+1)/(6)','incorrect',null,{...m,...hist(common,'(5+1)/(6)')});
 eq(q,'(3+2+1)/(3)','incorrect',null,{...m,...hist(common)});
 const mixed=raw([[1,2],[1,3],[1,6]],['+','-']),common2='(3)/(6)+(2)/(6)-(1)/(6)';
 eq(mixed,'(5-1)/(6)','intermediate',3,{...m,...hist(common2)});
 eq(mixed,'(2+2)/(6)','incorrect',null,{...m,...hist(common2)});
});
test('reduction must genuinely decrease divisor; integer and zero strict',()=>{
 const q=raw([[-5,2],[1,2]],['+']);
 eq(q,'-4/2','intermediate',4,ex('late'));eq(q,'-2','correct',5,ex('late'));eq(q,'-2/1','incorrect',null,ex('late'));
 const r=raw([[-7,8],[-1,8]],['+']);
 eq(r,'-8/8','intermediate',4,ex('late'));eq(r,'-4/4','intermediate',4,{...ex('late'),...hist('-8/8')});
 eq(r,'-2/2','intermediate',4,{...ex('late'),...hist('-8/8','-4/4')});
 eq(r,'-4/4','incorrect',null,{...ex('late'),...hist('-8/8','-4/4','-2/2')});
 eq(r,'-1','correct',5,{...ex('late'),...hist('-8/8','-4/4','-2/2')});
 const z=raw([[1,6],[1,6]],['-']);
 eq(z,'0','correct',5,ex('late'));eq(z,'0/6','incorrect',null,ex('late'));eq(z,'0/6','incorrect',null);eq(z,'0/3','intermediate',4);eq(z,'0/2','incorrect',null,hist('0/3'));eq(z,'0/1','incorrect',null);eq(z,'+0','incorrect',null);eq(z,'-0','incorrect',null);
});
test('J2 combined common + numerator explicitly satisfies numeric force target after save',()=>{
 const a=J.create({adapter:A,question:Q,mode:'practice',roundNumber:1,token:1});
 const run=(s,saved=true)=>{const p=a.begin(s,1);assert.equal(p.ok,true,JSON.stringify(p));return a.finish(p,{token:1,saved})};
 assert.equal(run('4/6',false).ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
 assert.equal(run('7/6').model,null);let r=run('4/6');assert.equal(r.state.forceTarget,2);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,'(3)/(6)+(2)/(6)');const shown=r.model;assert.deepEqual(r.state.forcedModel,shown);
 assert.equal(run('5/6').result,'pending');assert.equal(run('7/6').model,null);
 r=run('4/6');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);assert.equal(r.state.acceptedSteps.length,0);
 r=run('(3+2)/(6)');assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.reachedStage,3);assert.equal(r.state.acceptedStageSteps[0].stage,3);assert.equal(r.state.forcedModel,null);
 r=run('5/6');assert.equal(r.result,'correct');assert.equal(r.state.locked,true);
});
test('force satisfaction marker must match numeric target and not precede it',()=>{
 for(const marker of [{stage:3,answerStage:1},{stage:1,answerStage:2},{stage:3,answerStage:'final'}]){
   const B={...A,judgeInput(c){if(c.input==='(99+99)/(7)')return {result:'intermediate',...marker};return A.judgeInput(c)}};
   const a=J.create({adapter:B,question:Q,mode:'practice',roundNumber:1,token:1});
   const run=s=>a.finish(a.begin(s,1),{token:1,saved:true});
   run('4/6');run('7/6');assert.equal(a.snapshot().forceTarget,2);
   assert.equal(run('(99+99)/(7)').state.forceTarget,2);
 }
});
test('exam no hints, model or automatic forced migration',()=>{
 for(const phase of ['early','late']){
   const c=ctx(Q,'',ex(phase));for(const h of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[h](A,c),null);
   assert.throws(()=>E.getForcedModel(A,c));
   const a=J.create({adapter:A,question:Q,mode:'exam',phase,token:1});
   for(let i=0;i<4;i++){const r=a.finish(a.begin('4/6',1),{token:1,saved:true});assert.equal(r.model,null);assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);}
 }
});
test('500 generated + 500 same-seed exercises, all representative mathematical stages',async()=>{
 let seen=0,reproduced=0,probes=0,learning=0,drills=0,stageCounts={1:0,2:0,3:0,4:0,5:0};
 for(let stage=1;stage<=5;stage++){
   const u=await E.generateRound({roundNumber:stage},A),v=await E.generateRound({roundNumber:stage},A);
   assert.equal(u.ok,true,JSON.stringify(u));assert.equal(v.ok,true,JSON.stringify(v));assert.deepEqual(u.set.questions,v.set.questions);reproduced+=100;
   for(const q of u.set.questions){
     seen++;const L=q.terms.reduce((l,t)=>l*t[1]/G(l,t[1]),1),terms=q.terms.map(([n,d],i)=>[(i&&q.ops[i-1]==='-'?-n:n),d]),nums=terms.map(([n,d])=>n*L/d),N=nums.reduce((a,b)=>a+b,0),g=G(N,L),n=N/g,d=L/g;
     const final=d===1?String(n):n+'/'+d,need=new Set(terms.map(t=>t[1])).size>1,learn=q.number<=100||q.number>=181&&q.number<=200;
     if(learn)learning++;else drills++;
     const param={roundNumber:stage},history=[];
     eq(q,final,learn&&need?'pending':'correct',learn&&need?null:5,param,learn&&need?'requiredStep':undefined);probes++;
     eq(q,'+0','incorrect',null,param);probes++;
     if(q.terms.some(([n],i)=>i&&n<0)){
       const sign=terms.map(([n,d],i)=>(n<0?'-':i?'+':'')+(d===1?Math.abs(n):'('+Math.abs(n)+')/('+d+')')).join('');
       eq(q,sign,'intermediate',1,param);probes++;stageCounts[1]++;
       history.push(sign);eq(q,sign,'incorrect',null,{...param,...hist(...history)});probes++;
     }
     if(need){
       const common=nums.map((n,i)=>(n<0?'-':i?'+':'')+'('+Math.abs(n)+')/('+L+')').join('');
       assert.equal(E.getForcedModel(A,ctx(q,'',{...param,...hist(...history),forceTarget:2})),common);
       eq(q,common,'intermediate',2,{...param,...hist(...history)});probes++;stageCounts[2]++;history.push(common);
     }
     const numerator='('+nums.map((v,i)=>(i&&v>0?'+':'')+v).join('')+')/('+L+')';
     eq(q,numerator,'intermediate',3,{...param,...hist(...history)});probes++;stageCounts[3]++;history.push(numerator);
     if(N!==0&&g>1){
       const unreduced=N+'/'+L;eq(q,unreduced,'intermediate',4,{...param,...hist(...history)});probes++;stageCounts[4]++;history.push(unreduced);
       eq(q,unreduced,'incorrect',null,{...param,...hist(...history)});probes++;
     }
     eq(q,final,'correct',5,{...param,...hist(...history)});probes++;stageCounts[5]++;
   }
 }
 assert.equal(seen,500);assert.equal(reproduced,500);assert.equal(learning,120);assert.equal(drills,380);
 console.log(JSON.stringify({actualQuestions:seen,regenerated:reproduced,learning,drills,stageCounts,judgmentProbes:probes}));
});
test('actual generated exam examples: both phase contracts and exact actual numerator forms',async()=>{
 let count=0,probes=0;
 for(const phase of ['early','late'])for(let i=0;i<4;i++){
   const request={material:'112104',mode:'exam',phase,seed:(i+1).toString(16).padStart(32,'0'),count:6,previous:[]};
   const r=await E.execute(request,A);assert.equal(r.ok,true,JSON.stringify(r));
   for(const q of r.set.questions){
     count++;
     const L=q.terms.reduce((l,t)=>l*t[1]/G(l,t[1]),1),terms=q.terms.map(([n,d],i)=>[(i&&q.ops[i-1]==='-'?-n:n),d]),ns=terms.map(([n,d])=>n*L/d),[n,d]=q.answer,final=d===1?String(n):n+'/'+d;
     const need=new Set(terms.map(t=>t[1])).size>1,mode=ex(phase);
     eq(q,final,phase==='early'&&need?'pending':'correct',phase==='early'&&need?null:5,mode,phase==='early'&&need?'requiredStep':undefined);probes++;
     const model='('+ns.map((v,j)=>(j&&v>0?'+':'')+v).join('')+')/('+L+')';
     eq(q,model,'intermediate',3,mode);probes++;
     eq(q,final,'correct',5,{...mode,...hist(model)});probes++;
     eq(q,'0/1','incorrect',null,mode);probes++;
   }
 }
 console.log(JSON.stringify({actualExamQuestions:count,examJudgmentProbes:probes}));
 assert.equal(count,48);
});
