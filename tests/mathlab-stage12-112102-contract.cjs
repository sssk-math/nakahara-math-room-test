// Independent formal 112102 verification. No real profile/record data.
// node tests/mathlab-stage11-112102-contract.cjs --json path [--smoke]
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),C=require('node:crypto'),vm=require('node:vm'),path=require('node:path');
global.window=global;const E=require('../mathlab/mathlab_engine.js');global.MathLABEngine=E;
const J=require('../mathlab/mathlab_judgment.js'),G=require('../mathlab/mathlab_generation_control.js');
const src=path.join(__dirname,'../mathlab/112102_mathlab.js'),source=fs.readFileSync(src,'utf8');vm.runInThisContext(source,{filename:src});const M=global.MathLabMaterial;
const sha=x=>C.createHash('sha256').update(x).digest('hex'),clone=structuredClone,raw=JSON.stringify,eq=(x,y)=>raw(x)===raw(y);
const B='basic',S='simplified',L='left_bare',R='right_bare',D='both_bare',ID=['PP','PN','NP','NN'];
const CL=['PPP','PNP','NNP','PPZ','NNZ','PPN','NPN','NNN'];
const SIMPLE=[['PNP',S],['NNP',S],['NNZ',S],['PPN',S],['NPN',L],['NPN',R],['NPN',D],['NNN',S]];
const EXTRA=[['PPN',B],['NNN',S],['NPN',B],['NNN',B],['PNP',S],['NNP',S],['NNZ',S],['PPN',S],['PPN',S],['PPN',S],['PPP',B],['PNP',B],['NNP',B],['NPN',L],['NPN',D],['NPN',D],['PPZ',B],['NNZ',B],['NPN',R],['NPN',D]];
const nflag=n=>n>0?'P':n<0?'N':'Z',category=(a,b)=>nflag(a)+nflag(b)+nflag(a-b),key=(a,b,mode='exam')=>mode==='practice'||a<=b?a+','+b:b+','+a;
const counts=xs=>xs.reduce((m,x)=>(m[x]=(m[x]??0)+1,m),{}),sumSq=xs=>Object.values(counts(xs)).reduce((s,x)=>s+x*x,0);
const signLabel=n=>'('+(n>0?'+':'')+n+')';
const label=(a,b,d)=>d===B?signLabel(a)+'-'+signLabel(b):d===L?a+'-'+signLabel(b):d===R?signLabel(a)+'-'+b:d===D?a+'-'+b:a+'-'+(b<0?signLabel(b):b);
const row=(q,mode='exam')=>{const [a,b]=q.terms.map(x=>x[0]);return {a,b,z:a-b,c:category(a,b),key:key(a,b,mode),id:String(ID.indexOf(nflag(a)+nflag(b))),d:q.attrs.display}};
const getQty=(rs,k)=>rs.filter(x=>x.c===k).length;
const allRows=(hi,late=false,mode='exam')=>{const out=[];for(let a=-hi;a<=hi;a++)for(let b=-hi;b<=hi;b++){if(a===0||b===0||late&&Math.abs(a)>9&&Math.abs(b)>9)continue;out.push({a,b,z:a-b,c:category(a,b),key:key(a,b,mode)})}return out};
const P9=allRows(9),P20=allRows(20),L20=allRows(20,true);
const result={sourceSHA:sha(source),cases:[],practice:[],exam:{},bounds:{},variance:{},comparison:{},probes:[],validationErrors:[]};
const t=(name,fn)=>Promise.resolve().then(fn).then(()=>{result.cases.push({name,pass:true})},e=>{result.cases.push({name,pass:false,error:e.stack??String(e)});console.error('FAIL',name,e.message);process.exitCode=1});
function analyze(set,mode,phase){
 const qs=set.questions,n=mode==='exam'?10:100,hi=mode==='exam'?(phase==='early'?9:20):phase<=3?9:20;
 A.equal(qs.length,n);const rs=qs.map((q,i)=>{A.equal(q.number,i+1+(mode==='practice'?(phase-1)*100:0));A.deepEqual(q.ops,['-']);A.equal(q.terms.length,2);
  for(const [a,b] of q.terms){A.equal(Number.isSafeInteger(a),true);A.equal(b,1);A.ok(a!==0&&Math.abs(a)<=hi)}
  const r=row(q,mode);A.deepEqual(q.answer,[r.a-r.b,1]);A.equal(q.id,r.id);A.equal(q.attrs.answer_sign,nflag(r.z));
  A.ok([B,S,L,R,D].includes(r.d));A.equal(M.getQuestionLabel(q),label(r.a,r.b,r.d));return r;
 });
 const seenKeys=new Map(),identities=new Map();
 for(let i=0;i<rs.length;i++){const r=rs[i],k=E.getQuestionIdentity(M,qs[i],{mode,phase});A.equal(typeof k,'string');if(seenKeys.has(r.key))A.equal(k,seenKeys.get(r.key));if(identities.has(k))A.equal(r.key,identities.get(k));seenKeys.set(r.key,k);identities.set(k,r.key);
  const q=clone(qs[i]);q.terms.reverse();const reverse=E.getQuestionIdentity(M,q,{mode,phase});if(mode==='exam'||r.a===r.b)A.equal(reverse,k);else A.notEqual(reverse,k);
 }
 if(mode==='exam'){
  A.equal(new Set(rs.map(r=>r.key)).size,10);A.ok(Object.values(counts(rs.map(r=>r.z))).every(v=>v<=2));
  A.ok(rs.every((r,i)=>i===0||r.z!==rs[i-1].z));A.ok(rs.every((r,i)=>i<2||r.id!==rs[i-1].id||r.id!==rs[i-2].id));A.equal(rs.filter(r=>r.z===0).length,1);
  A.ok([1,2].includes(getQty(rs,'NNP')));A.equal(getQty(rs,'NNP')+getQty(rs,'NNN'),3);
  const draw={nn_positive_two:String(Number(getQty(rs,'NNP')===2))};
  if(phase==='early'){
   A.ok(rs.every(r=>r.d===B));A.equal(getQty(rs,'PPP'),1);A.equal(getQty(rs,'PPN'),1);A.equal(getQty(rs,'PNP'),2);A.equal(getQty(rs,'NPN'),2);A.equal(getQty(rs,'PPZ')+getQty(rs,'NNZ'),1);
   return {rs,draw:{...draw,zero_nn:String(Number(getQty(rs,'NNZ')===1))}};
  }
  A.ok(rs.every(r=>!(Math.abs(r.a)>9&&Math.abs(r.b)>9)));A.equal(getQty(rs,'PPP'),0);A.equal(getQty(rs,'PPZ'),0);A.equal(getQty(rs,'PPN'),1);A.equal(getQty(rs,'NNZ'),1);
  const pn=getQty(rs,'PNP'),np=getQty(rs,'NPN');A.ok([2,3].includes(pn)&&pn+np===5);
  A.ok(rs.every(r=>r.c==='NPN'?[L,R,D].includes(r.d):r.d===S));
  return {rs,draw:{...draw,pn_three:String(Number(pn===3))},displays:rs.filter(r=>r.c==='NPN').map(r=>r.d)};
 }
 if(phase===1){
  const slots=[...[...CL.map(c=>[c,B]),...SIMPLE].flatMap(x=>Array.from({length:5},()=>x)),...EXTRA];
  A.deepEqual(rs.map(r=>[r.c,r.d]),slots);
 }else{
  const expected=Object.fromEntries(SIMPLE.map(([c,d],i)=>[c+'|'+d,[10,12,11,20,12,12,11,12][i]]));A.deepEqual(counts(rs.map(r=>r.c+'|'+r.d)),expected);
  A.deepEqual(counts(rs.map(r=>nflag(r.a)+nflag(-r.b))),{PP:10,PN:20,NP:35,NN:35});
 }
 return {rs};
}
const metrics=rs=>{const axis=[sumSq(rs.map(r=>Math.abs(r.a))),sumSq(rs.map(r=>Math.abs(r.b))),sumSq(rs.map(r=>r.z))];return {frequency:sumSq(rs.flatMap(r=>[Math.abs(r.a),Math.abs(r.b)])),threeAxis:axis,threeAxisTotal:axis.reduce((a,b)=>a+b,0),display:counts(rs.map(r=>r.d)),classes:counts(rs.map(r=>r.c)),distinct:new Set(rs.map(r=>r.key)).size}};
const overlap=(rs,prev)=>{const k=new Set(prev.map(q=>row(q).key));return rs.filter(r=>k.has(r.key)).length};
const lex=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length};
function independentRng(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
function shuffled(xs,r){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const bump=(m,k,n=1)=>m.set(k,(m.get(k)??0)+n);
function makeState(){return {uses:new Map(),freq:new Map(),last:new Map()}}
function addState(st,r,s){bump(st.uses,r.key);bump(st.freq,Math.abs(r.a));bump(st.freq,Math.abs(r.b));st.last.set(r.key,s)}
function delta(st,r){const a=Math.abs(r.a),b=Math.abs(r.b),v=st.freq;return a===b?4*(v.get(a)??0)+4:2*(v.get(a)??0)+2*(v.get(b)??0)+2}
function selectionAudit(stage,set,req){
 const byNo=new Map(set.questions.map(q=>[q.number,row(q,'practice')])),order=set.plan.selectionOrder;
 A.equal(order.length,100);A.equal(new Set(order).size,100);A.ok(order.every(no=>byNo.has(no)));
 const seq=order.map(no=>byNo.get(no)),pool=allRows(stage<=3?9:20,false,'practice'),use=new Map(),l=new Map(),r=new Map(),z=new Map();let examined=0,reuse=0;
 const want=stage===1?[...[...CL.map(c=>[c,B]),...SIMPLE].flatMap(x=>Array.from({length:5},()=>x)),...EXTRA]:SIMPLE.flatMap((x,i)=>Array.from({length:[10,12,11,20,12,12,11,12][i]},()=>x));
 A.deepEqual(seq.map(x=>[x.c,x.d]),want);
 for(const q of seq){
  const score=x=>[use.get(x.key)??0,2*((l.get(Math.abs(x.a))??0)+(r.get(Math.abs(x.b))??0)+(z.get(x.z)??0))+3];
  let best=null;for(const x of pool.filter(x=>x.c===q.c)){examined++;const s=score(x);if(best===null||lex(s,best)<0)best=s;}A.deepEqual(score(q),best);
  if(use.has(q.key))reuse++;bump(use,q.key);bump(l,Math.abs(q.a));bump(r,Math.abs(q.b));bump(z,q.z);
 }
 const orderTrue=stage===1?order:shuffled(order,independentRng([req.seed,'int2','-','practice',stage,'place'].join('|')));
 A.deepEqual(orderTrue,set.questions.map(q=>q.number),'Fisher-Yates independent exact sequence');
 return {examined,reuse};
}
function baselinePractice(req,rs){
 const stage=req.phase,rng=independentRng(req.seed),pool=allRows(stage<=3?9:20,false,'practice'),use=new Map(),out=[];
 // preserve actual fixed slots in the pre-shuffle mathematical ordering.
 const slots=stage===1?[...[...CL.map(c=>[c,B]),...SIMPLE].flatMap(x=>Array.from({length:5},()=>x)),...EXTRA]:SIMPLE.flatMap((x,i)=>Array.from({length:[10,12,11,20,12,12,11,12][i]},()=>x));
 for(const [c,d] of slots){
  const cand=pool.filter(q=>q.c===c);let n=Infinity;for(const q of cand)n=Math.min(n,use.get(q.key)??0);
  const opts=cand.filter(q=>(use.get(q.key)??0)===n),q=opts[Math.floor(rng()*opts.length)];if(!q)return null;bump(use,q.key);out.push({...q,d,id:String(ID.indexOf(q.c.slice(0,2)))});
 }
 return stage===1?out:shuffled(out,independentRng([req.seed,'int2','-','practice',stage,'place'].join('|')));
}
function baselineExam(req,rs){
 // Independent no-frequency candidate-selection baseline; identical seed &
 // fixed class/display counts and previous-key exclusion priority. No product
 // generator or function is invoked to choose candidate/placement.
 const rng=independentRng(req.seed),pool=req.phase==='early'?P9:L20,slots=rs.map(r=>({c:r.c,d:r.d})),prev=new Set(req.previous.map(q=>row(q).key));
 const size=c=>pool.filter(q=>q.c===c).length;
 for(let attempt=0;attempt<20;attempt++){
  const used=new Set(),answers=new Map(),selected=[];
  for(const slot of shuffled(slots,rng).sort((a,b)=>size(a.c)-size(b.c))){
   const eligible=pool.filter(q=>q.c===slot.c&&!used.has(q.key)&&(answers.get(q.z)??0)<2);
   if(!eligible.length)break;const fresh=eligible.filter(q=>!prev.has(q.key)),opts=fresh.length?fresh:eligible;
   const q={...opts[Math.floor(rng()*opts.length)],d:slot.d,id:String(ID.indexOf(slot.c.slice(0,2)))};
   used.add(q.key);bump(answers,q.z);selected.push(q);
  }
  if(selected.length!==10)continue;
  let explored=0;
  const walk=(rem,path)=>{if(!rem.length)return path;for(const q of shuffled(rem,rng)){if(++explored>100000)return null;if(path.length&&q.z===path.at(-1).z||path.length>=2&&q.id===path.at(-1).id&&q.id===path.at(-2).id)continue;const got=walk(rem.filter(x=>x!==q),[...path,q]);if(got)return got;}return null};
  const placed=walk(selected,[]);if(placed)return placed;
 }
 return null;
}
function ctx(q,input,mode='practice',phase=1,extra={}){return {question:q,input,mode,phase:mode==='exam'?phase:null,roundNumber:mode==='practice'?phase:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra}}
function intermediate(r){if(r.d===D||r.d===S&&r.a>0&&r.b>0)return null;return String(r.a)+(r.b<0?'+':'-')+Math.abs(r.b)}
function judge(q,input,mode,phase,extra){return E.judgeInput(ctx(q,input,mode,phase,extra),M).result}
const stage12Seed=(phase,i)=>require('node:crypto').createHash('sha256').update('MathLAB-stage12-v1|'+(process.env.STAGE12_SERIES||'base')+'|112102|'+phase+'|'+i).digest('hex').slice(0,32);
const seed=stage12Seed;
const summary=x=>{const z=[...x].sort((a,b)=>a-b),p=f=>z[Math.max(0,Math.ceil(f*z.length)-1)]??null;return {mean:z.reduce((a,b)=>a+b,0)/z.length,median:p(.5),p95:p(.95),p99:p(.99),max:z.at(-1),count:z.length}};
async function main(){
 A.ok(M.metadata,'formal nested adapter required');const meta=M.metadata;
 await t('metadata M04 formal and 12 API',()=>{A.equal(meta.materialId,'112102');A.equal(meta.learningStageEnd,1);A.deepEqual(meta.prerequisiteMaterials,['112101']);A.equal(meta.learningClearRate,.8);A.deepEqual(meta.examConfig,{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]});A.ok(meta.generationVersion===3);A.ok(meta.problemSetId);A.deepEqual(new Set(meta.allowedInputKeys),new Set(['0','1','2','3','4','5','6','7','8','9','+','-','(',')','left','right']));for(const f of ['generate','validate','getQuestionLabel','getQuestionIdentity','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof M[f],'function')});
 for(const [caseId,alter] of [
 ['T060',m=>m.prerequisiteMaterials=[]],['T061',m=>m.examConfig.questionCount=9],['T062',m=>m.examConfig.rowTimeSeconds=30],
 ['T063',m=>m.examConfig.transitions[0].completedStage=3],['T064',m=>m.examConfig.transitions[0].cumulativeStars=100]
 ])await t('M04 '+caseId+' metadata mismatch denied with formal expectation',()=>{
  const expected={materialId:'112102',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:['112101'],supportsExam:true,examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}},m=clone(meta);
  A.equal(E.metadataMatchesExpected(meta,expected),true);alter(m);A.equal(E.metadataMatchesExpected(m,expected),false);
  result.probes.push({scope:'M04',caseId,pass:true});
 });
 await t('candidate universe and R02 mathematical key exact',()=>{for(const [p,ordered,unique] of [[P9,324,171],[P20,1600,820],[L20,1116,567],[allRows(9,false,'practice'),324,324],[allRows(20,false,'practice'),1600,1600]]){A.equal(p.length,ordered);A.equal(new Set(p.map(r=>r.key)).size,unique)}});
 await t('R02 practice ordered, exam swap prohibition, addition-only transformed equivalence allowed',()=>{
  const mk=(a,b)=>({number:1,id:String(ID.indexOf(nflag(a)+nflag(b))),terms:[[a,1],[b,1]],ops:['-'],answer:[a-b,1],attrs:{display:B,answer_sign:nflag(a-b)}});
  const x=mk(7,3),rev=mk(3,7),addEquivalent=mk(-3,-7);
  A.notEqual(E.getQuestionIdentity(M,x,{mode:'practice',phase:1}),E.getQuestionIdentity(M,rev,{mode:'practice',phase:1}));
  A.equal(E.getQuestionIdentity(M,x,{mode:'exam',phase:'early'}),E.getQuestionIdentity(M,rev,{mode:'exam',phase:'early'}));
  A.notEqual(E.getQuestionIdentity(M,x,{mode:'exam',phase:'early'}),E.getQuestionIdentity(M,addEquivalent,{mode:'exam',phase:'early'}));
 });

 const previous=[],practiceRequests=[],exercise=[],baselinePrevious=[];
 for(let s=1;s<=5;s++)await t('exercise S'+s+' generation, fixed distribution, all math and replay',async()=>{
  const req={material:'112102',mode:'practice',phase:s,seed:'mathlab:112102:'+meta.generationVersion+':'+s+':practice',count:100,previous:clone(previous)};practiceRequests.push(req);
  const got=await E.execute(req,M);A.equal(got.ok,true,got.code);const set=got.set,{rs}=analyze(set,'practice',s),replay=await E.execute(req,M);A.deepEqual(replay,got);
  const all=await E.generateRound({roundNumber:s},M);A.deepEqual(all,got);
  const select=selectionAudit(s,set,req);
  const base=baselinePractice(req,rs);A.ok(base);baselinePrevious.push(...base);
  previous.push(...set.questions);exercise.push(...set.questions);result.practice.push({s,request:req,questions:set.questions,plan:set.plan,selection:select,...metrics(rs),baseline:{...metrics(base),questions:base},cumulative:null});
 });
 await t('exercise final answer all 500, exact and invalid forms, J05/J06',()=>{
  A.equal(exercise.length,500);for(const q of exercise){const phase=Math.ceil(q.number/100),r=row(q),v=String(r.z);
   A.equal(judge(q,v,'practice',phase),'correct');A.equal(judge(q,' '+v+' ','practice',phase),'correct');
   A.equal(judge(q,v==='0'?'00':r.z>0?'0'+v:'-0'+(-r.z),'practice',phase),'incorrect');
   A.equal(judge(q,r.z>=0?'+'+v:v.slice(1),'practice',phase),'incorrect');
   if(!r.z)A.equal(judge(q,'-0','practice',phase),'incorrect');
   A.equal(judge(q,'','practice',phase),'ignored');
   const mid=intermediate(r);if(mid!==null)A.equal(judge(q,mid,'practice',phase),'intermediate',q.number+' '+label(r.a,r.b,r.d)+' -> '+mid);
   if(mid!==null)A.throws(()=>E.getForcedModel(M,ctx(q,v,'exam','early')));
   A.throws(()=>E.getQuestionIdentity(M,q));
  }
 });
 await t('all practice plan mutations and validator independent reclassification',async()=>{
  for(const s of result.practice){const req=s.request,original=await E.execute(req,M);A.equal(original.ok,true);
   const variants=[['wrong version',x=>x.generationVersion++],['wrong problemSetId',x=>x.problemSetId='old'],['wrong answer',x=>x.questions[0].answer=[999,1]],['wrong ID',x=>x.questions[0].id=String((Number(x.questions[0].id)+1)%4)],['R02 upper ID',x=>x.questions[0].id='4'],['display invalid',x=>x.questions[0].attrs.display='other'],['sign attr',x=>x.questions[0].attrs.answer_sign='Z'],['numeric 0',x=>{x.questions[0].terms[0]=[0,1];x.questions[0].answer=[-x.questions[0].terms[1][0],1]}],['bad numbering',x=>x.questions[0].number=999],['malformed plan',x=>x.plan.selectionOrder=[1,1]],['short set',x=>x.questions.pop()]];
   for(const [name,mut] of variants){const x=clone(original.set);mut(x);if(eq(x,original.set))continue;const r=await M.validate(req,x);A.equal(r.ok,false,'S'+s.s+' '+name);result.probes.push({scope:'practice',phase:s.s,name,errorCodes:r.errors.map(e=>e.code),pass:true})}
  }
 });
 await t('J05/J06 stage/model/normalization/force semantics all 8 math classes, both displays',()=>{
  const fixtures=[...CL.map(c=>[c,B]),...SIMPLE];
  for(const [c,d] of fixtures){const r=P9.find(r=>r.c===c);
   const q={number:1,terms:[[r.a,1],[r.b,1]],ops:['-'],id:String(ID.indexOf(r.c.slice(0,2))),answer:[r.z,1],attrs:{display:d,answer_sign:nflag(r.z)}};
   const mr={...r,d},mid=intermediate(mr),base=ctx(q,'wrong','practice',d===B?1:2),final=String(r.z);
   A.equal(E.getInitialStage(M,base),mid===null?'final':0);
   A.equal(E.getNormalHint(M,base),mid===null?'式を計算して、答えを入力しよう。':'ひく数の符号に注目しよう。');
   A.equal(E.getForcedStage(M,base),mid===null?'final':1);
   A.equal(E.getForcedModel(M,{...base,forceTarget:mid===null?'final':1}),mid??final);
   A.equal(E.getOperationHint(M,base),mid===null?'式を計算して、答えを入力しよう。':'ひく数の符号を反対にして、かっこを外そう。');
   A.equal(E.getForcedHint(M,base),mid===null?'式を計算して、答えを入力しよう。':'ひく数の符号を反対にして、かっこを外そう。');
   if(mid!==null){
    A.equal(judge(q,final,'practice',d===B?1:2,{forceTarget:1,currentStage:1}),'pending');A.equal(judge(q,mid,'practice',d===B?1:2),'intermediate');
    const reached={reachedStage:1,currentStage:'final',acceptedSteps:[mid],acceptedStageSteps:[{input:mid,stage:1}]};
    A.equal(judge(q,mid,'practice',d===B?1:2,reached),'incorrect');A.equal(judge(q,final,'practice',d===B?1:2,reached),'correct');A.equal(E.getForcedModel(M,{...base,...reached,forceTarget:'final'}),final);
    A.equal(E.getNormalHint(M,{...base,materialIncorrectCount:2}),'ひく数の符号に注目しよう。');
    A.equal(judge(q,label(r.a,r.b,d),'practice',d===B?1:2),'incorrect');
   }
   for(const phase of ['early','late']){A.equal(judge(q,final,'exam',phase),'correct');A.throws(()=>E.getForcedModel(M,ctx(q,'wrong','exam',phase)));}
   result.probes.push({scope:'judge',class:r.c,display:d,pass:true});
  }
 });
 await t('actual shared J2 two mistakes then forced target 0 + immediate model once, retained until manual',()=>{
  const q=exercise.find(q=>q.attrs.display===B&&q.answer[0]!==0),attempt=J.create({adapter:M,question:q,mode:'practice',roundNumber:1,token:'real'});
  const fire=input=>{const p=attempt.begin(input,'real');A.equal(p.ok,true);return attempt.finish(p,{saved:true,token:'real'})};
  A.equal(fire('wrong').state.materialIncorrectCount,1);const duplicate=fire('wrong');A.equal(duplicate.result,'ignored');A.equal(duplicate.state.materialIncorrectCount,1);A.equal(duplicate.state.forcedModel,null);const second=fire('wrong2');A.equal(second.state.forceTarget,1);A.equal(second.state.stageIncorrectCount,0);
  A.equal(second.model.input,intermediate(row(q)));A.deepEqual(second.state.forcedModel,second.model);const third=fire('wrong3'),fourth=fire('wrong4');A.equal(third.model,null);A.equal(fourth.model,null);A.deepEqual(third.state.forcedModel,second.model);A.deepEqual(fourth.state.forcedModel,second.model);A.equal(fourth.state.acceptedSteps.length,0);const fifth=fire('wrong4');A.equal(fifth.result,'ignored');A.equal(fifth.state.materialIncorrectCount,4);A.equal(fifth.model,null);A.deepEqual(fifth.state.forcedModel,second.model);
  const accepted=fire(intermediate(row(q)));A.equal(accepted.result,'intermediate');A.equal(accepted.state.forcedModel,null);A.equal(fire(String(q.answer[0])).result,'correct');
  const ex=J.create({adapter:M,question:q,mode:'exam',phase:'early',token:'ex'});for(let i=0;i<4;i++){const p=ex.begin('wrong','ex');const z=ex.finish(p,{saved:true,token:'ex'});A.equal(z.state.materialIncorrectCount,1);A.equal(z.result,i===0?'incorrect':'ignored');A.equal(z.model,null);A.equal(z.state.forceTarget,null);A.equal(z.state.forcedModel,null);}
 });
 await t('private candidate and placement boundary on test-only instrumented production copy',()=>{
  const expose='return {generate,getQuestionLabel,getQuestionIdentity};',patch='return {generate,getQuestionLabel,getQuestionIdentity,chooseBest,placeExam,pools};';
  A.ok(source.includes(expose));const load=s=>{vm.runInThisContext(s,{filename:src+'#independent-instrumentation'});const x=global.MathLabMaterial;global.MathLabMaterial=M;return x};
  const a=load(source.replace(expose,patch)),r=()=>0;
  A.equal(a.chooseBest([],()=>[0],r),null);A.equal(a.chooseBest([1,2],()=>null,r),null);A.equal(a.chooseBest([1],()=>[0],r),1);
  const q={id:'0',answer:[1,1]};A.equal(a.placeExam([q,q,q],r),null);
  const bounded=load(source.replace(expose,patch).replace('if(++explored>1_000_000)','if(++explored>0)'));const req={material:'112102',mode:'exam',phase:'early',count:10,seed:seed('early',0),previous:[]};
  A.deepEqual(bounded.generate(req),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
  result.bounds={genuineEmpty:true,genuineAllIneligible:true,oneCandidate:true,impossibleOrder:true,searchLimitSafe:true};
 });
 const N=process.argv.includes('--smoke')?20:2000;
 // Instrument separate test-only evaluated copy to expose selection order
 // (not stored in formal exam plan). Do not change the product file.
 const hookStart='for(let attempt=0;attempt<20;attempt++){',hookPick='questions.push(mk(picked,d));';
 const instrumentedSource=source.replace(hookStart,hookStart+'root.__auditSelection=[];').replaceAll(hookPick,hookPick+'if(root.__auditSelection)root.__auditSelection.push([picked[0],picked[1],d]);');
 A.notEqual(instrumentedSource,source);vm.runInThisContext(instrumentedSource,{filename:src+'#selection-trace'});const tracer=global.MathLabMaterial;global.MathLabMaterial=M;
 function examRank(req,set,trace){
  A.equal(trace.length,10);const rs=set.questions.map(row),actual=trace.map(([a,b,d])=>({a,b,d,c:category(a,b),z:a-b,key:key(a,b)}));A.deepEqual(counts(actual.map(x=>x.key)),counts(rs.map(x=>x.key)));
  const used=new Set(),answers=new Map(),st=makeState(),prevKeys=new Set(req.previous.map(q=>row(q).key)),pool=req.phase==='early'?P9:L20;
  let examined=0;
  for(const r of actual){const eligible=pool.filter(x=>x.c===r.c&&!used.has(x.key)&&(answers.get(x.z)??0)<2);const score=x=>[Number(prevKeys.has(x.key)),delta(st,x)];let best=null;for(const x of eligible){examined++;const z=score(x);if(best===null||lex(z,best)<0)best=z}A.deepEqual(score(r),best);used.add(r.key);bump(answers,r.z);addState(st,r,0);}
  return examined;
 }
 for(const phase of ['early','late']){
  const attempts=[],times=[],verifyTimes=[],axes={},freq=[],over=[],comparison=[];let npDisplayCount=0;let prev=[],failed=0,late=0,invalid=0,successful=0,judgeFails=0;
  for(let i=0;i<N;i++){
   const req={material:'112102',mode:'exam',phase,seed:seed(phase,i),count:10,previous:clone(prev)},start=performance.now();
   const got=await E.execute(req,M),elapsed=performance.now()-start;times.push(elapsed);let error=null;
   if(elapsed>=3000)late++;
   if(!got.ok){failed++;attempts.push({i,seed:req.seed,elapsed,code:got.code});continue}
   try{const st=performance.now(),{rs,draw,displays}=analyze(got.set,'exam',phase);verifyTimes.push(performance.now()-st);
    for(const [k,v] of Object.entries(draw)){axes[k]??={};axes[k][v]=(axes[k][v]??0)+1}
    const f=metrics(rs).frequency,o=overlap(rs,req.previous);freq.push(f);over.push(o);
    const drawR=independentRng([req.seed,'int2','-','exam',phase,'structure'].join('|'));
    const first=Math.floor(drawR()*2),second=Math.floor(drawR()*2);
    A.equal(draw.nn_positive_two,String(first));
    if(phase==='early')A.equal(draw.zero_nn,String(second));else{
     A.equal(draw.pn_three,String(second));const expected=Array.from({length:second===1?2:3},()=>[L,R,D][Math.floor(drawR()*3)]);
     A.deepEqual(counts(displays),counts(expected));axes.display??={};for(const d of displays){axes.display[d]=(axes.display[d]??0)+1;npDisplayCount++;}
    }
    global.__auditSelection=null;const traced=await tracer.generate(req);A.deepEqual(traced,got.set);const trace=global.__auditSelection;delete global.__auditSelection;const rankExamined=examRank(req,got.set,trace);
    A.deepEqual(await E.execute(req,M),got);
    if(i<200){const off=baselineExam(req,rs);comparison.push({i,seed:req.seed,valid:!!off,on:f,off:off?metrics(off).frequency:null,onOverlap:o,offOverlap:off?overlap(off,req.previous):null});}
    // Actual judged final answer on every generated problem.
    for(const q of got.set.questions){const r=row(q);if(judge(q,String(r.z),'exam',phase)!=='correct'||judge(q,r.z>=0?'+'+r.z:'0'+r.z,'exam',phase)!=='incorrect')judgeFails++;}
    attempts.push({i,seed:req.seed,elapsed,draw,frequency:f,overlap:o,rankExamined,questions:got.set.questions,plan:got.set.plan});
    prev=got.set.questions;successful++;
   }catch(e){invalid++;error=e.stack??String(e);attempts.push({i,seed:req.seed,elapsed,error,set:got.set});if(invalid<=3)console.error('INVALID',phase,i,e.message)}
  }
  const halves={'0':.5,'1':.5},probabilities=phase==='early'?{nn_positive_two:halves,zero_nn:halves}:{nn_positive_two:halves,pn_three:halves,display:{[L]:1/3,[R]:1/3,[D]:1/3}};
  const stat=Object.entries(probabilities).flatMap(([axis,values])=>Object.entries(values).map(([v,p])=>{const denom=axis==='display'?npDisplayCount:N,observed=axes[axis]?.[v]??0,expected=denom*p,z=(observed-expected)/Math.sqrt(denom*p*(1-p));return {axis,value:v,p,denom,observed,expected,z,pass:Math.abs(z)<=5}}));
  result.exam[phase]={planned:N,successful,failed,invalid,late,judgeFails,timing:summary(times),externalVerification:summary(verifyTimes),axes,stat,frequency:summary(freq),previousOverlap:summary(over),comparison,attempts};
  await t(phase+' '+N+' fixed preregistered seeds, generation + independent math + timing + probabilities',()=>{A.equal(failed,0);A.equal(invalid,0);A.equal(late,0);A.equal(judgeFails,0);A.equal(successful,N);A.ok(stat.every(x=>x.pass));A.equal(comparison.length,Math.min(200,N));A.ok(comparison.every(c=>c.valid));});
 }
 for(const phase of ['early','late'])await t(phase+' exam independently rejects malformed math/attrs/duplicate/order/plan/zero/number',async()=>{
  const req={material:'112102',mode:'exam',phase,count:10,seed:seed(phase,0),previous:[]},good=await E.execute(req,M);A.equal(good.ok,true);
  const cases=[['wrong version',x=>x.generationVersion++],['wrong problemSetId',x=>x.problemSetId='old'],['arithmetic',x=>x.questions[0].answer=[900,1]],['ID',x=>x.questions[0].id=String((Number(x.questions[0].id)+1)%4)],['R02 upper ID',x=>x.questions[0].id='4'],['display',x=>x.questions[0].attrs.display=phase==='early'?S:B],['math dup',x=>x.questions[1]={...clone(x.questions[0]),number:2}],['reversal dup',x=>x.questions[1]={...clone(x.questions[0]),terms:[...x.questions[0].terms].reverse(),number:2}],['0 addend',x=>{x.questions[0].terms[0]=[0,1];x.questions[0].answer=[-x.questions[0].terms[1][0],1]}],['range',x=>{x.questions[0].terms[0]=[21,1];x.questions[0].answer=[21-x.questions[0].terms[1][0],1]}],['plan',x=>x.plan.draw={bad:true}],['count',x=>x.questions.pop()],['missing slot',x=>x.plan.slots.pop()]];
  for(const [name,mut] of cases){const x=clone(good.set);mut(x);const r=await M.validate(req,x);A.equal(r.ok,false,phase+' '+name);result.probes.push({scope:'exam',phase,name,errorCodes:r.errors.map(e=>e.code),pass:true})}
 });
 const i=process.argv.indexOf('--json');const o={...result,total:result.cases.length,pass:result.cases.filter(c=>c.pass).length,fail:result.cases.filter(c=>!c.pass).length};if(i>=0)fs.writeFileSync(process.argv[i+1],JSON.stringify(o,null,2)+'\n');console.log(JSON.stringify({total:o.total,pass:o.pass,fail:o.fail,practice:result.practice.length,exam:Object.fromEntries(Object.entries(result.exam).map(([k,v])=>[k,{planned:v.planned,successful:v.successful,failed:v.failed,invalid:v.invalid,late:v.late,judgeFails:v.judgeFails,timing:v.timing,stat:v.stat,frequency:v.frequency,previousOverlap:v.previousOverlap}]))}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
