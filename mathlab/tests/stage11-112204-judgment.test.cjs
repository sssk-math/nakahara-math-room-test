'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const isolated=process.env.MATHLAB_112204_JUDGMENT_SECTION;
const dir=isolated?path.resolve(__dirname,'../../source/mathlab'):path.resolve(__dirname,'..');
const E=require(path.join(dir,'mathlab_engine.js')),J=require(path.join(dir,'mathlab_judgment.js'));
globalThis.MathLABEngine=E;
const A=isolated?{metadata:{materialId:'112204',materialName:'分数の乗法・除法',generationVersion:3,problemSetId:'112204-main',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:['112203'],allowedInputKeys:[...'0123456789+-*()','frac','left','right'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}},...Function(fs.readFileSync(isolated,'utf8')+'\nreturn judgmentAPI;')()}:require(path.join(dir,'112204_mathlab.js'));
const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){const r=a%b;a=b;b=r;}return a;};
const prod=a=>a.reduce((p,v)=>p*v,1n);
const opLists=['*','/','**','*/','/*','//','***','**/','*/*','/**','*//','/*/','//*','///'];
const ids=[];for(const op of opLists){const dm=[...op].filter(c=>c==='/').length,mm=op.length+1-dm;for(let m=0;m<=mm;m++)for(let d=0;d<=dm;d++)if(m||d)ids.push([op,m,d]);}
function q(terms,ops,number=41){
 let n=BigInt(terms[0][0]),d=BigInt(terms[0][1]),m=terms[0][1]>1?1:0,f=0;
 for(let i=0;i<ops.length;i++){const [a,b]=terms[i+1].map(BigInt);if(ops[i]==='*'){n*=a;d*=b;if(b>1n)m++;}else{n*=b;d*=a;if(b>1n)f++;}}
 if(d<0n){n=-n;d=-d;}const g=gcd(n,d);
 const id=ids.findIndex(r=>r[0]===ops&&r[1]===m&&r[2]===f);
 assert(id>=0);
 return {number,id:String(id),terms,ops:[...ops],answer:[Number(n/g),Number(d/g)],attrs:{}};
}
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const ex=phase=>({mode:'exam',phase,roundNumber:null});
const h=(...acceptedSteps)=>({acceptedSteps});
const eq=(q,input,result,stage,extra={})=>{const r=E.judgeInput(ctx(q,input,extra),A);assert.equal(r.result,result,JSON.stringify({q,input,extra,r}));assert.equal(r.stage,stage,JSON.stringify({q,input,extra,r}));if(result==='pending')assert.equal(r.reason,'requiredStep');};
const sample=q([[-3,4],[9,8],[2,1]],'/*'),a='(-(3)/(4))*(8)/(9)*2',b='-((3)/(4)*(8)/(9)*2)',c='-(3*8*2)/(4*9)',c1='-(3*8*2)/(4*9*1)',d='-(3*2*2)/(9)',e='-(1*2*2)/(3)',f='-(2*2)/(3)';
test('five stages: S1 fraction integration mandatory only windows; other stages optional',()=>{
 eq(sample,a,'intermediate',1);eq(sample,b,'intermediate',2,h(a));eq(sample,c,'intermediate',3,h(a,b));eq(sample,d,'intermediate',4,h(a,b,c));eq(sample,e,'intermediate',4,h(a,b,c,d));eq(sample,'-4/3','correct',5,h(a,b,c,d,e));
 for(const number of [1,40,41,50,51,90,91,100,101,500]){
  const x={...sample,number},required=number>=41&&number<=50||number>=91&&number<=100;
  eq(x,'-4/3',required?'pending':'correct',required?null:5);
  eq(x,d,required?'pending':'intermediate',required?null:4);
  eq(x,'-4/3','correct',5,h(c));
 }
 for(const m of [{roundNumber:2},{roundNumber:5},ex('early'),ex('late')])for(const [text,stage] of [[a,1],[b,2],[c,3],[d,4],[e,4],[f,4],['-4/3',5]])eq(sample,text,stage===5?'correct':'intermediate',stage,m);
});
test('stage1 original order & negative bracket, multiplication only stage1 excluded; stage2 positive/negative marks',()=>{
 eq(sample,'(-3/4)*(8/9)*2','intermediate',1);eq(sample,'(-3/4)*2*(8/9)','incorrect',null);
 for(const text of ['-3/4*(8/9)*2','(-3/4)*(9/8)*2','(3/4)*(8/9)*2','-((3/4)*2*(8/9))','-(3/4)*(8/9)*2'])eq(sample,text,'incorrect',null);
 eq(sample,b,'intermediate',2);eq(sample,a,'incorrect',null,h(a));eq(sample,b,'incorrect',null,h(b));
 const x=q([[-2,3],[-4,5]],'*');
 assert.equal(E.getInitialStage(A,ctx(x)),1);
 eq(x,'(-2/3)*(-4/5)','incorrect',null);eq(x,'(2/3)*(4/5)','intermediate',2);eq(x,'+((2/3)*(4/5))','intermediate',2);
 const y=q([[2,3],[4,5]],'/');
 eq(y,'(2/3)*(5/4)','intermediate',1);eq(y,'+((2/3)*(5/4))','incorrect',null,h('(2/3)*(5/4)'));
 assert.equal(E.getNormalHint(A,ctx(y,'',h('(2/3)*(5/4)'))),'1つの分数にまとめよう');
});
test('stage3 exact ordered numerator & denominator; integer-derived denominator one omission',()=>{
 for(const m of [{},ex('early'),ex('late')]){
  eq(sample,c,'intermediate',3,m);eq(sample,c1,'intermediate',3,m);
  eq(sample,'-(8*3*2)/(4*9)','incorrect',null,m);eq(sample,'-(3*8*2)/(9*4)','incorrect',null,m);
  eq(sample,'-(24*2)/(4*9)','incorrect',null,m);eq(sample,'-(3*2*4*2)/(4*9)','incorrect',null,m);
  eq(sample,c1,'incorrect',null,{...m,...h(c)});eq(sample,c,'incorrect',null,{...m,...h(c1)});
 }
 const x=q([[5,8],[9,7]],'*');
 eq(x,'5*9/8*7','intermediate',3);eq(x,'+(5*9)/(8*7)','intermediate',3);
});
test('original numerator one (including inverse-derived) cannot vanish in any intermediate',()=>{
 const x=q([[1,2],[4,3],[5,7]],'**'),s='(1*4*5)/(2*3*7)';
 eq(x,s,'intermediate',3);eq(x,'(4*5)/(2*3*7)','incorrect',null);
 eq(x,'(1*2*5)/(3*7)','intermediate',4,h(s));eq(x,'(2*5)/(3*7)','incorrect',null,h(s));eq(x,'(2*1*5)/(3*7)','incorrect',null,h(s));
 const y=q([[2,3],[4,1],[5,2]],'/*'),t='(2*1*5)/(3*4*2)';
 eq(y,t,'intermediate',3);eq(y,'(2*5)/(3*4*2)','incorrect',null);
 eq(y,'(1*1*5)/(3*2*2)','intermediate',4,h(t));eq(y,'(1*5)/(3*2*2)','intermediate',4,h(t));eq(y,'(5)/(3*2*2)','incorrect',null,h(t));
});
test('stage4 strict ordered divisor correspondence, decline common factor >1, optional generated units cannot revive',()=>{
 for(const m of [{roundNumber:2},ex('early'),ex('late')]){
  eq(sample,'-(8*2)/(4*3)','intermediate',4,{...m,...h(c)});
  const hist={...m,...h(c,'-(8*2)/(4*3)')};
  eq(sample,f,'intermediate',4,hist);
  eq(sample,'-(1*2*2)/(3)','incorrect',null,hist);
  eq(sample,'-(2*2)/(3*1*1)','incorrect',null,hist);
  eq(sample,'-(4)/(3)','correct',5,hist);
  for(const invalid of ['-(6*2*2)/(3*4*6)','-(6*2)/(9)','-(2*3*2)/(9)','-(12)/(9)','-(1*4*3)/(9)','-(9*4)/(27)'])eq(sample,invalid,'incorrect',null,m);
  eq(sample,e,'intermediate',4,{...m,...h(c,d)});
  eq(sample,f,'incorrect',null,{...m,...h(c,d,e)}); // removal of 1 alone has no reduction
  eq(sample,d,'incorrect',null,{...m,...h(c,d,e)});
 }
 const x=q([[3,4],[8,3]],'*');
 eq(x,'(1*2)/(1*1)','intermediate',4,{roundNumber:2});eq(x,'1*2','intermediate',4,{roundNumber:2});
 eq(x,'2','correct',5,{roundNumber:2});eq(x,'2/1','incorrect',null,{roundNumber:2,...h('1*2')}); // not new progress
});
test('stage4 not applicable when gcd=1; no cosmetics, factor grouping, splitting',()=>{
 const x=q([[1,2],[3,5]],'*'),s='(1*3)/(2*5)';
 eq(x,s,'intermediate',3);eq(x,'3/10','correct',5,h(s));eq(x,'3/10','pending',null);
 for(const text of ['(3)/(2*5)','(1*3)/(10)','(1*1*3)/(2*5)','(3*1)/(2*5)','(1*3)/(5*2)'])eq(x,text,'incorrect',null,h(s));
 assert.equal(E.getNormalHint(A,ctx(x,'',h(s))),'答えを求めよう');
});
test('standard final forms, malformed sign/leading zero, no internal digit concatenation',()=>{
 for(const m of [{roundNumber:3},ex('early'),ex('late')]){
  eq(sample,' −4/3 ','correct',5,m);eq(sample,'-(4)/(3)','correct',5,m);
  for(const invalid of ['(-4)/3','4/-3','4/(-3)','-(04)/(3)','-4/03','(-4/3)','-((4)/(3))','-4.0/3','-(4)/(3)*1','0/0','-1 2/3','-4/0','-(4)/(3)=0','1 2','-0'])eq(sample,invalid,'incorrect',null,m);
  eq(sample,'-4/3*1','intermediate',4,m); // formal linear fraction denominator 3*1, genuine reduction
  eq(sample,'','ignored',null,m);
 }
 const x=q([[3,4],[8,3]],'*');
 eq(x,'2','correct',5,{roundNumber:2});for(const invalid of ['+2','02','(2)','2.0','2 0','-0','2/1'])eq(x,invalid,'incorrect',null,{roundNumber:2,...h('(1*2)/(1*1)')});
 const y=q([[1,2],[3,5]],'*');
 eq(y,'3/10','correct',5,{roundNumber:2});eq(y,'+3/10','incorrect',null,{roundNumber:2});eq(y,'+(3)/(10)','incorrect',null,{roundNumber:2});
});
test('force3 with earlier stages accepted but lock intact; stage4/final pending until 3; S1 pending hint',()=>{
 for(const roundNumber of [1,4]){
  const m={roundNumber,forceTarget:3};
  eq(sample,'-4/3','pending',null,m);eq(sample,d,'pending',null,m);eq(sample,'-2','incorrect',null,m);
  eq(sample,a,'intermediate',1,m);eq(sample,b,'intermediate',2,{...m,...h(a)});eq(sample,c,'intermediate',3,{...m,...h(a,b)});
  eq(sample,a,'incorrect',null,{...m,...h(a,b)});eq(sample,c,'incorrect',null,{roundNumber,forceTarget:'final',...h(c)});
  eq(sample,'-4/3','correct',5,{roundNumber,forceTarget:'final',...h(c)});
 }
 assert.equal(E.getNormalHint(A,ctx(sample,'',{pending:true})),'1つの分数にまとめよう');
});
test('formal hints & model stage3/full denominator and final; exam never has learning support',()=>{
 const hint=['わり算をかけ算になおそう','積の符号を決めよう','1つの分数にまとめよう','約分できるところを探そう','答えを求めよう'];
 for(const [idx,history] of [[0,[]],[1,[a]],[2,[a,b]],[3,[c]],[4,[c,d,e]]]){
  const x=ctx(sample,'',h(...history));assert.equal(E.getNormalHint(A,x),hint[idx]);assert.equal(E.getOperationHint(A,x),hint[idx]);
 }
 for(let roundNumber=1;roundNumber<=5;roundNumber++){
  const x=ctx(sample,'',{roundNumber});assert.equal(E.getForcedStage(A,x),3);assert.equal(E.getIncorrectStage(A,x),3);assert.equal(E.getForcedModel(A,x),c1);assert.equal(E.getForcedHint(A,x),hint[2]);if(roundNumber>1)assert.equal(E.getNormalHint(A,x),null);
  const y={...x,...h(c)};assert.equal(E.getForcedStage(A,y),'final');assert.equal(E.getForcedModel(A,y),'-(4)/(3)');assert.equal(E.getForcedHint(A,y),hint[4]);
 }
 for(const phase of ['early','late']){const x=ctx(sample,'',ex(phase));assert.equal(E.getForcedStage(A,x),'final');for(const fn of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[fn](A,x),null);assert.throws(()=>E.getForcedModel(A,x));}
});
test('J2: actual saved errors; forced destination starts 0, one model immediately at second mistake, manual continuation and exam exclusion',()=>{
 for(const roundNumber of [1,4]){
  const a=J.create({adapter:A,question:sample,mode:'practice',roundNumber,token:1});
  const run=(input,saved=true)=>{const p=a.begin(input,1);assert.equal(p.ok,true,JSON.stringify(p));return a.finish(p,{token:1,saved});};
  assert.equal(run('21',false).ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
  assert.equal(run('22').model,null);let r=run('23');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,3);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,c1);const shown=r.model;assert.deepEqual(r.state.forcedModel,shown);
  assert.equal(run('-4/3').result,'pending');assert.equal(run('').result,'ignored');assert.equal(run('24').model,null);
  r=run('25');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);assert.equal(r.state.acceptedSteps.length,0);
  assert.equal(run('26').model,null);
  r=run('(-3/4)*(8/9)*2');assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,3);assert.deepEqual(r.state.forcedModel,shown);
  r=run(c);assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.stageIncorrectCount,0);
  r=run('27');assert.equal(r.state.forceTarget,'final');assert.equal(r.state.stageIncorrectCount,0);assert.equal(run('28').model,null);const finalWrong=run('29');assert.equal(finalWrong.model,null);assert.equal(finalWrong.state.forcedModel,null);
  assert.equal(run('-4/3').result,'correct');assert.equal(a.snapshot().locked,true);
 }
 for(const phase of ['early','late']){const a=J.create({adapter:A,question:sample,mode:'exam',phase,token:1}),run=s=>a.finish(a.begin(s,1),{token:1,saved:true});for(let i=0;i<4;i++){const r=run('30');assert.equal(r.state.forceTarget,null);assert.equal(r.model,null);assert.equal(r.state.forcedModel,null);}assert.equal(run('-4/3').result,'correct');}
});
test('acceptedStageSteps authoritative, malformed history and resurrected 1 rejected',()=>{
 eq(sample,'-4/3','correct',5,{acceptedStageSteps:[{input:c,stage:3}],acceptedSteps:['bogus']});
 eq(sample,'-4/3','incorrect',null,{acceptedStageSteps:[{input:c,stage:2}]});
 eq(sample,'-4/3','incorrect',null,{acceptedStageSteps:[{input:c,stage:3},{input:'-(8*2)/(4*3)',stage:4},{input:'-(1*2*2)/(3)',stage:4}]});
});
function expected(q){
 const n=[],d=[],sg=[],mag=[];let sign=1n;
 for(let i=0;i<q.terms.length;i++){
  const [v,w]=q.terms[i].map(BigInt),neg=v<0n,div=q.ops[i-1]==='/',a=div?w:abs(v),b=div?abs(v):w;
  n.push(a);d.push(b);const atom=b===1n?String(a):'('+a+')/('+b+')';sg.push(neg?'(-'+atom+')':atom);mag.push(atom);
  if(neg)sign=-sign;
 }
 const A=prod(n),B=prod(d),g=gcd(A,B),p=sign<0n?'-':'',answer=B===g?p+A/g:p+A/g+'/'+B/g;
 const first=sg.join('*'),second=sign<0n?'-('+mag.join('*')+')':'+('+mag.join('*')+')',third=p+'('+n.join('*')+')/('+d.join('*')+')';
 let reduction=null,omitted=null;
 for(let i=0;i<n.length&&!reduction;i++)for(let j=0;j<d.length;j++){const factor=gcd(n[i],d[j]);if(factor>1n){
  const aa=n.slice(),bb=d.slice();aa[i]/=factor;bb[j]/=factor;reduction=p+'('+aa.join('*')+')/('+bb.join('*')+')';
  if(aa[i]===1n&&aa.length>1)aa.splice(i,1);if(bb[j]===1n&&bb.length>1)bb.splice(j,1);omitted=p+'('+aa.join('*')+')/('+bb.join('*')+')';break;
 }}
 return {first,second,third,answer,canonical:B===g?p+A/g:p+'('+A/g+')/('+B/g+')',reduction,omitted,div:q.ops.includes('/'),hasNeg:sign<0n||q.terms.some(v=>v[0]<0)};
}
function exerciseCheck(x,roundNumber,counters){
 const e=expected(x),m={roundNumber},required=roundNumber===1&&(x.number>=41&&x.number<=50||x.number>=91&&x.number<=100);
 eq(x,e.answer,required?'pending':'correct',required?null:5,m);counters.probes++;
 if(e.div){eq(x,e.first,'intermediate',1,m);counters.intermediate++;counters.probes++;}
 else if(e.hasNeg){eq(x,e.first,'incorrect',null,m);counters.probes++;}
 if(!e.div||e.hasNeg){eq(x,e.second,'intermediate',2,e.div?{...m,...h(e.first)}:m);counters.intermediate++;counters.probes++;}
 else{eq(x,e.second,'incorrect',null,{...m,...h(e.first)});counters.probes++;}
 eq(x,e.third,'intermediate',3,m);counters.intermediate++;counters.probes++;
 eq(x,e.third,'incorrect',null,{...m,...h(e.third)});counters.probes++;
 assert.equal(E.getForcedModel(A,ctx(x,'',m)),e.third);
 eq(x,e.answer,'correct',5,{...m,...h(e.third)});counters.probes++;
 if(e.reduction){
  for(const text of new Set([e.reduction,e.omitted])){
   // Canonical single numerator/denominator may be the actual exact final.
   const isFinal=text===e.canonical;eq(x,text,isFinal?'correct':'intermediate',isFinal?5:4,{...m,...h(e.third)});counters.reduction++;counters.probes++;
  }
 }
 eq(x,'0','incorrect',null,m);counters.probes++;
}
function identity(q){let m=[],d=[];q.terms.forEach((t,i)=>(q.ops[i-1]==='/'?d:m).push(t));const sort=a=>a.slice().sort((x,y)=>x[0]-y[0]||x[1]-y[1]);return JSON.stringify([sort(m),sort(d)]);}
if(!isolated){
 test('formal mathematical key and J06 context, signed pairs differ from reciprocal conversion or sign relocation',()=>{
  const x=q([[2,3],[-4,1],[5,7]],'*/'),y=q([[-4,1],[5,7],[2,3]],'/*'),z=q([[2,3],[-4,1],[7,5]],'**'),w=q([[-2,3],[4,1],[5,7]],'*/');
  for(const c of [{mode:'practice',phase:1},{mode:'practice',phase:5},{mode:'exam',phase:'early'},{mode:'exam',phase:'late'}]){
   for(const q of [x,y,z,w])assert.equal(E.getQuestionIdentity(A,q,c),identity(q));
   assert.equal(E.getQuestionIdentity(A,x,c),E.getQuestionIdentity(A,y,c));assert.notEqual(E.getQuestionIdentity(A,x,c),E.getQuestionIdentity(A,z,c));assert.notEqual(E.getQuestionIdentity(A,x,c),E.getQuestionIdentity(A,w,c));
  }
  assert.throws(()=>E.getQuestionIdentity(A,x,{mode:'exam',phase:'middle'}));assert.throws(()=>E.getQuestionIdentity(A,x,{mode:'practice',phase:null}));
 });
 test('actual 500 exercises and 500 same-seed replay; independent factor structure, answer and conditional S1',async()=>{
  let seen=0;const counters={probes:0,intermediate:0,reduction:0},idCounts={};
  for(let p=1;p<=5;p++){
   const u=await E.generateRound({roundNumber:p},A),v=await E.generateRound({roundNumber:p},A);
   assert.equal(u.ok,true,JSON.stringify(u));assert.equal(v.ok,true,JSON.stringify(v));assert.deepEqual(u.set.questions,v.set.questions);
   for(const x of u.set.questions){seen++;idCounts[x.id]=(idCounts[x.id]??0)+1;exerciseCheck(x,p,counters);}
  }
  assert.equal(seen,500);console.log(JSON.stringify({actualQuestions:seen,regenerated:500,...counters,idCounts}));
 });
 test('two actual exam phases 4 sets per phase, 48 questions, every applicable stage',async()=>{
  let seen=0,probes=0,reductions=0;
  for(const phase of ['early','late'])for(let i=0;i<4;i++){
   const r=await E.execute({material:'112204',mode:'exam',phase,seed:(i+1).toString(16).padStart(32,'0'),count:6,previous:[]},A);assert.equal(r.ok,true,JSON.stringify(r));
   for(const x of r.set.questions){seen++;const e=expected(x),m=ex(phase);eq(x,e.answer,'correct',5,m);probes++;
    if(e.div){eq(x,e.first,'intermediate',1,m);probes++;}
    if(!e.div||e.hasNeg){eq(x,e.second,'intermediate',2,e.div?{...m,...h(e.first)}:m);probes++;}
    eq(x,e.third,'intermediate',3,m);eq(x,e.third,'incorrect',null,{...m,...h(e.third)});eq(x,'0','incorrect',null,m);probes+=3;
    if(e.reduction){const isFinal=e.reduction===e.canonical;eq(x,e.reduction,isFinal?'correct':'intermediate',isFinal?5:4,{...m,...h(e.third)});reductions++;probes++;}
   }
  }
  assert.equal(seen,48);console.log(JSON.stringify({actualExamQuestions:seen,examJudgmentProbes:probes,examReductions:reductions}));
 });
}
