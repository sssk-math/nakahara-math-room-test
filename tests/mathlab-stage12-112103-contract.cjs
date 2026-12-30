// Independent formal 112103 fixed mathematical/educational contract.
// No product edits, learner data, external providers or fixture adoption.
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),C=require('node:crypto'),vm=require('node:vm'),path=require('node:path');
global.window=global;const E=require('../mathlab/mathlab_engine.js');global.MathLABEngine=E;
const J=require('../mathlab/mathlab_judgment.js'),G=require('../mathlab/mathlab_generation_control.js');
const src=path.join(__dirname,'../mathlab/112103_mathlab.js'),source=fs.readFileSync(src,'utf8');vm.runInThisContext(source,{filename:src});const M=global.MathLabMaterial;
const sha=x=>C.createHash('sha256').update(x).digest('hex'),raw=JSON.stringify,clone=structuredClone,eq=(a,b)=>raw(a)===raw(b);
const total=xs=>xs.reduce((a,b)=>a+b,0),count=(xs,fn)=>xs.filter(fn).length,counts=xs=>xs.reduce((o,x)=>(o[x]=(o[x]??0)+1,o),{}),sumSq=xs=>total(Object.values(counts(xs)).map(x=>x*x)),hget=(h,k)=>h[k]??0;
const ZERO='正の項の和と、負の項の絶対値の和を比べてみよう。';
const TABLE=[[3,0,20,10,8,5,2],[3,1,20,15,11,7,4],[3,2,20,15,11,8,4],[4,0,10,10,8,6,4],[4,1,10,15,12,9,6],[4,2,15,20,15,11,7],[4,3,5,5,5,4,3],[5,0,0,2,5,8,10],[5,1,0,2,7,12,17],[5,2,0,3,10,16,23],[5,3,0,2,5,9,13],[5,4,0,1,3,5,7]];
const earlyID={0:2,1:2,2:2,4:1,5:1},lateID={0:1,1:1,2:2,4:1,5:2,8:1};
const family=ops=>ops.every(x=>x==='+')?0:ops.every(x=>x==='-')?1:2;
const band=z=>z===0?0:Math.abs(z)<=5?1:Math.abs(z)<=10?2:Math.abs(z)<=20?3:4;
const clean=(v,ops)=>v.map((x,i)=>i===0||ops[i-1]==='+'?x:-x);
const normalizedKey=(v)=>[...v].sort((a,b)=>a-b).join(',');
const expr=v=>v.map((x,i)=>i&&x>0?'+'+x:String(x)).join('');
const shown=(v,o,b)=>v.map((x,i)=>(i?o[i-1]:'')+(b.includes(i)?'('+x+')':String(x))).join('');
const letters=x=>x.replace(/−/g,'-').replace(/＋/g,'+').replace(/\s/g,'');
function row(q){
 const v=q.terms.map(x=>x[0]),o=q.ops,br=q.attrs.brackets,c=clean(v,o),ans=total(c),n=v.length,k=br.length,p=count(c,x=>x>0),negative=count(v,x=>x<0),digit=count(v,x=>Math.abs(x)>=10),f=family(o);
 return {n,k,v,o,br,c,ans,p,negative,digit,f,id:String((n-3)*3+f),key:v.join(',')+'|'+o.join('')+'|'+br.join(','),nk:normalizedKey(c),label:shown(v,o,br)};
}
const result={sourceSHA:sha(source),cases:[],practice:[],exam:{},probes:[],bounds:{},pilot:{},judges:{}};
const t=async(name,f)=>{try{await f();result.cases.push({name,pass:true})}catch(e){result.cases.push({name,pass:false,error:e.stack??String(e)});console.error('FAIL',name,e.message);process.exitCode=1}};
function analyze(set,mode,phase,previous=[],verifyIdentity=true){
 const expected=mode==='practice'?100:8,qs=set.questions,hi=mode==='practice'?(phase<=3?9:20):phase==='early'?9:20;
 A.equal(qs.length,expected);
 const identities=new Map(),byKey=new Map();
 const rs=qs.map((q,i)=>{
  A.equal(q.number,(mode==='practice'?(phase-1)*100:0)+i+1);A.ok([3,4,5].includes(q.terms.length));A.ok(q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1&&Math.abs(t[0])<=hi));A.equal(q.ops.length,q.terms.length-1);A.ok(q.ops.every(x=>x==='+'||x==='-'));A.ok(Array.isArray(q.attrs.brackets));
  const r=row(q);A.equal(q.id,r.id);A.deepEqual(q.answer,[r.ans,1]);
  if(Object.hasOwn(q.attrs,'zero_hint'))A.equal(q.attrs.zero_hint,r.ans===0?ZERO:null);
  const wantBr=r.v.flatMap((x,j)=>x<0&&(mode==='exam'||j>0)?[j]:[]);A.deepEqual(r.br,wantBr);
  if(verifyIdentity){
   const k=E.getQuestionIdentity(M,q,{mode,phase}),mathKey=mode==='exam'?r.nk:r.key;
   A.equal(typeof k,'string');if(identities.has(k))A.equal(identities.get(k),mathKey);if(byKey.has(mathKey))A.equal(byKey.get(mathKey),k);identities.set(k,mathKey);byKey.set(mathKey,k);
   // Printed equation independently built from original signed operands.
   A.equal(letters(M.getQuestionLabel(q)),r.label);
  }
  return r;
 });
 if(mode==='practice'){
  const slots=Object.fromEntries(TABLE.filter(x=>x[phase+1]>0).map(x=>[x[0]+','+x[1],x[phase+1]]));A.deepEqual(counts(rs.map(r=>r.n+','+r.k)),slots);
  for(const r of rs){
   A.ok(new Set(r.v.map(Math.abs)).size===r.n);A.ok(r.p>0&&r.p<r.n);
   const plus=count(r.br,j=>r.o[j-1]==='+'),minus=r.k-plus;A.ok(r.k===0||r.k===1&&minus===1||r.k===2&&minus===1||r.k>=3&&minus>=1&&plus>=1);
  }
  if(phase===1){
   for(const [a,b,shape] of [[0,10,{'3,0':10}],[10,20,{'3,1':10}],[20,30,{'3,2':10}],[30,60,{'3,0':10,'3,1':10,'3,2':10}],[60,65,{'4,0':5}],[65,70,{'4,1':5}],[70,80,{'4,2':10}],[80,85,{'4,3':5}],[85,100,{'4,0':5,'4,1':5,'4,2':5}]])A.deepEqual(counts(rs.slice(a,b).map(r=>r.n+','+r.k)),shape);
   for(const [n,answerSigns,bands] of [[3,[29,29,2],[10,10,8,1]],[4,[19,19,2],[5,5,4,5]]]){
    const v=rs.filter(r=>r.n===n).map(r=>r.ans);A.deepEqual([count(v,x=>x>0),count(v,x=>x<0),count(v,x=>x===0)],answerSigns);
    for(const sign of [1,-1]){const a=v.filter(x=>Math.sign(x)===sign).map(Math.abs);A.deepEqual([[1,5],[6,10],[11,15],[16,23]].map(([l,h])=>count(a,x=>x>=l&&x<=h)),bands);}
    A.ok(v.every(a=>Math.abs(a)<=(n===3?16:23)));
   }
   const freq=counts(rs.map(r=>r.ans));A.equal(freq[0],4);
   for(let i=1;i<=23;i++){const [lo,hi]=i<=10?[2,4]:i<=15?[2,3]:[0,2];A.ok([hget(freq,i),hget(freq,-i)].every(n=>n>=lo&&n<=hi));A.ok(Math.abs(hget(freq,i)-hget(freq,-i))<=1);}
   A.equal(new Set(rs.map(r=>r.key)).size,100);A.equal(count(rs,(r,i)=>i>0&&r.ans===rs[i-1].ans),0);
  }else if(phase===2)A.deepEqual(rs.map(r=>r.n),[...Array(40).fill(3),...Array(50).fill(4),...Array(10).fill(5)]);
  else{const split={3:70,4:50,5:30}[phase];A.ok(rs.slice(0,split).every(r=>r.n!==5));A.ok(rs.slice(split).every(r=>r.n===5));}
  return {rs};
 }
 A.deepEqual(counts(rs.map(r=>r.id)),phase==='early'?earlyID:lateID);
 A.equal(count(rs,r=>r.p===0||r.p===r.n),phase==='early'?1:0);
 A.equal(new Set(rs.map(r=>r.nk)).size,8);A.equal(new Set(rs.map(r=>Math.abs(r.ans))).size,8);A.equal(count(rs,r=>r.ans===0),1);
 A.ok(rs.every(r=>r.negative>=1&&r.negative<r.n&&(r.n===3?r.negative<=2:r.n===4?phase==='early'||r.negative>=2:r.negative>=2)));
 A.ok(rs.every(r=>r.n!==5||r.p===2||r.p===3));
 A.ok(rs.every(r=>total(r.c.filter(x=>x>0))<=99&&Math.abs(total(r.c.filter(x=>x<0)))<=99&&Math.abs(r.ans)<=99));
 const pos=count(rs,r=>r.ans>0),neg=count(rs,r=>r.ans<0);A.ok([3,4].includes(pos));A.equal(pos+neg,7);
 A.equal(total(rs.map(r=>r.n)),phase==='early'?26:29);
 const d=count(rs,r=>r.digit>0);if(phase==='early')A.equal(d,0);else{A.ok([3,4].includes(d));A.ok(rs.every(r=>r.digit<=1));}
 A.equal(set.plan.positive_answers,pos);A.equal(set.plan.two_digit_questions,d);
 return {rs,pos,d};
}
function metrics(rs,previous=[],phase=null){
 const pkeys=new Set(previous.map(q=>row(q).key)),nkeys=new Set(previous.map(q=>row(q).nk)),used=new Set(pkeys);let last=previous.at(-1)?.answer?.[0]??null,dups=0,adj=0;
 for(const r of rs){if(used.has(r.key))dups++;used.add(r.key);if(r.ans===last)adj++;last=r.ans;}
 const abs=rs.flatMap(r=>r.v.map(Math.abs)),f=counts(abs),freq=sumSq(abs),answer=counts(rs.map(r=>r.ans)),bands=Array.from({length:5},(_,i)=>count(rs,r=>band(r.ans)===i)),target=phase==='early'?[1,2,3,2,0]:[1,2,2,2,1],d=total(abs.map(x=>Number(x>=10)));
 const norm=phase==='early'?9*freq/26**2-1:phase==='late'?.5*(9*total(Object.entries(f).filter(([k])=>+k<10).map(([,v])=>v*v))/(29-d)**2-1)+.5*(11*total(Object.entries(f).filter(([k])=>+k>=10).map(([,v])=>v*v))/d**2-1):null;
 const m3=rs.filter(r=>r.n===3&&r.p>0&&r.p<3),m4=rs.filter(r=>r.n===4&&r.p>0&&r.p<4);
 const first=counts(rs.map(r=>r.n+','+r.k+','+(r.v[0]<0))),positions=counts(rs.map(r=>r.n+','+r.k+','+r.br.join('.'))),signs=counts(rs.flatMap(r=>r.o.flatMap((o,i)=>!r.br.includes(i+1)?[r.n+','+r.k+','+o]:[])));
 return {frequency:freq,frequencyCounts:f,answerCounts:answer,bands,bandL1:phase?total(bands.map((v,i)=>Math.abs(v-target[i])))/2:null,bandExact:phase?eq(bands,target):null,normalized:norm,group1:phase==='late'?9*total(Object.entries(f).filter(([k])=>+k<10).map(([,v])=>v*v))/(29-d)**2-1:null,group2:phase==='late'?11*total(Object.entries(f).filter(([k])=>+k>=10).map(([,v])=>v*v))/d**2-1:null,dups,adj,previousFormalExpressionOverlap:count(rs,r=>pkeys.has(r.key)),previousOverlap:count(rs,r=>nkeys.has(r.nk)),mixed3Difference:Math.abs(count(m3,r=>r.p===1)-count(m3,r=>r.p===2)),mixed4Unbalanced:count(m4,r=>r.p!==2),mixed4Total:m4.length,firstSigns:first,bracketPositions:positions,unbracketedOperators:signs,firstSignsSq:total(Object.values(first).map(v=>v*v)),bracketPositionsSq:total(Object.values(positions).map(v=>v*v)),unbracketedOperatorsSq:total(Object.values(signs).map(v=>v*v)),termCount:abs.length,ids:counts(rs.map(r=>r.id)),adjacentIDPairs:rs.slice(1).filter((r,i)=>r.id===rs[i].id).length};
}
function stages(q){
 const r=row(q),norm=expr(r.c),sorted=[...r.c.filter(x=>x>0),...r.c.filter(x=>x<0)],ordered=expr(sorted),pos=total(r.c.filter(x=>x>0)),neg=-total(r.c.filter(x=>x<0));
 const out=[];if(r.br.length)out.push([1,norm]);if(r.p>0&&r.p<r.n&&norm!==ordered)out.push([2,ordered]);
 if(r.p>0&&r.p<r.n)out.push([3,pos+'-'+neg]);return out;
}
function ctx(q,input,mode,phase,extra={}){return {question:q,input,mode,phase:mode==='exam'?phase:null,roundNumber:mode==='practice'?phase:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra}}
const judge=(q,input,mode,phase,extra={})=>E.judgeInput(ctx(q,input,mode,phase,extra),M);
function finalJudgments(q,mode,phase){
 const r=row(q),needed=stages(q),v=String(r.ans),initial=E.getInitialStage(M,ctx(q,'',mode,phase));
 A.equal(judge(q,' '+v+' ',mode,phase,{reachedStage:typeof initial==='number'?initial:0,currentStage:typeof initial==='number'?initial+1:initial}).result,mode==='exam'&&phase==='early'&&needed.length?'pending':'correct');
 const bad=r.ans===0?'+0':r.ans>0?'+'+v:'-0'+Math.abs(r.ans);
 A.equal(judge(q,bad,mode,phase).result,'incorrect');
 if(mode==='exam'&&phase==='early'){
  const attempt=J.create({adapter:M,question:q,mode:'exam',phase,token:'p'});
  for(let i=0;i<needed.length;i++){
   const [stage,input]=needed[i];const p=attempt.begin(input,'p');A.equal(p.ok,true);A.equal(p.result,'intermediate',r.label+' step'+stage+' '+input);A.equal(p.judged.stage,stage);attempt.finish(p,{saved:true,token:'p'});
  }
  const p=attempt.begin(v,'p');A.equal(p.ok,true);A.equal(p.result,'correct');attempt.finish(p,{saved:true,token:'p'});
 }
}
const stage12Seed=(phase,i)=>require('node:crypto').createHash('sha256').update('MathLAB-stage12-v1|'+(process.env.STAGE12_SERIES||'base')+'|112103|'+phase+'|'+i).digest('hex').slice(0,32);
const seed=stage12Seed;
const stat=(samples)=>{const a=[...samples].sort((x,y)=>x-y),p=f=>a[Math.max(0,Math.ceil(f*a.length)-1)]??null;return {count:a.length,mean:a.length?total(a)/a.length:null,median:p(.5),p95:p(.95),p99:p(.99),max:a.at(-1)??null}};
function loadCopy(s,name){vm.runInThisContext(s,{filename:src+'#'+name});const m=global.MathLabMaterial;global.MathLabMaterial=M;return m}
function rng(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
function draw(r,n){return Math.floor(r()*n)}
function shuffle(r,x){x=[...x];for(let i=x.length-1;i>0;i--){let j=draw(r,i+1);[x[i],x[j]]=[x[j],x[i]]}return x}
function practicePlanOracle(req){
 const stage=req.phase,r=rng([req.seed,'112103',stage,'practice','plan'].join('|'));
 const slots=(n,k,x)=>Array.from({length:x},()=>[n,k]);
 let blocks=stage===1?[slots(3,0,10),slots(3,1,10),slots(3,2,10),[0,1,2].flatMap(k=>slots(3,k,10)),slots(4,0,5),slots(4,1,5),slots(4,2,10),slots(4,3,5),[0,1,2].flatMap(k=>slots(4,k,5))]:(()=>{const xs=TABLE.flatMap(([n,k,...a])=>slots(n,k,a[stage-1]));return stage===2?[3,4,5].map(n=>xs.filter(x=>x[0]===n)):[xs.filter(x=>x[0]!==5),xs.filter(x=>x[0]===5)]})();
 return blocks.flatMap(b=>shuffle(r,b));
}
function examPlanOracle(req){
 const r=rng([req.seed,'112103',req.phase,'plan'].join('|'));
 let slots=Object.entries(req.phase==='early'?earlyID:lateID).flatMap(([id,n])=>Array(n).fill(Number(id)));
 slots=shuffle(r,slots);
 const early=req.phase==='early',same=early?slots.map((id,i)=>id%3!==0?i:null).filter(x=>x!==null):[];
 const sameIdx=early?same[draw(r,same.length)]:-1,d=early?0:[3,4][draw(r,2)];
 const digits=new Set(shuffle(r,Array.from({length:8},(_,i)=>i)).slice(0,d));
 const n3=shuffle(r,slots.map((id,i)=>id<3&&i!==sameIdx?i:null).filter(x=>x!==null)),start=[1,2][draw(r,2)],desired=new Map(n3.map((i,j)=>[i,j%2?3-start:start]));
 for(let i=0;i<slots.length;i++)if(i!==sameIdx){if(slots[i]>=3&&slots[i]<6)desired.set(i,2);if(slots[i]>=6)desired.set(i,[2,3][draw(r,2)]);}
 const plan={positive_answers:[3,4][draw(r,2)],two_digit_questions:d};
 return {plan,slots:slots.map((id,i)=>({id:String(id),same:i===sameIdx,digit:digits.has(i),desired:desired.get(i)??null}))};
}
async function main(){
 A.ok(M.metadata,'formal nested adapter required');const m=M.metadata;
 await t('M04 metadata, formal 12 methods',()=>{
  const expect={materialId:'112103',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:['112101','112102'],supportsExam:true,examConfig:{phases:['early','late'],questionCount:8,rowTimeSeconds:30,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:3,cumulativeStars:300}]}};
  A.equal(E.metadataMatchesExpected(m,expect),true);A.equal(m.generationVersion,2);A.equal(m.problemSetId,'112103-main');A.equal(m.supportsStageNavigation,true);A.deepEqual(new Set(m.allowedInputKeys),new Set([...Array.from({length:10},(_,i)=>String(i)),'+','-','(',')','left','right']));
  for(const f of ['generate','validate','getQuestionLabel','getQuestionIdentity','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof M[f],'function');
 });
 const mk=(v,o,br)=>({number:1,terms:v.map(x=>[x,1]),ops:o,id:String((v.length-3)*3+family(o)),attrs:{brackets:br},answer:[total(clean(v,o)),1]});
 await t('R02 all nine ID definitions, exercise displayed order vs exam normalized multiset',()=>{
  const get=(q,mode,phase)=>E.getQuestionIdentity(M,q,{mode,phase});
  for(const n of [3,4,5])for(const f of [0,1,2]){const o=Array.from({length:n-1},(_,i)=>f===0?'+':f===1?'-':i===0?'+':'-'),v=Array.from({length:n},(_,i)=>i%2===0?i+2:-(i+2)),q=mk(v,o,v.flatMap((a,i)=>a<0?[i]:[]));A.equal(q.id,String((n-3)*3+f));A.equal(E.exact(q),true);A.throws(()=>E.getQuestionIdentity(M,q));}
  const q=mk([1,-2,-3,4],['+','-','-'],[1,2]),rewritten=mk([3,1,-4,-2],['+','+','+'],[2,3]),signFlipped=mk([-3,-1,4,2],['+','+','+'],[0,1]);
  A.equal(get(q,'exam','early'),get(rewritten,'exam','early'));A.notEqual(get(q,'practice',1),get(rewritten,'practice',1));A.notEqual(get(q,'exam','early'),get(signFlipped,'exam','early'));
 });
 // Controlled counterfactual evaluation in a separate product copy; only
 // frequency score goes to zero (not fixed plan, band priority or previous avoidance).
 const a='const sc=[Number(used.has(ky)),Number(ans===last),sf]',b="score+=phase==='early'?d:d*(a<10?9/(29-digitCount)**2:11/digitCount**2)/2";
 A.ok(source.includes(a)&&source.includes(b),'OFF hook must match exactly');
 const off=loadCopy(source.replace(a,'const sc=[Number(used.has(ky)),Number(ans===last),0]').replace(b,'score+=0'),'OFF');
 let previous=[],offPrevious=[],all=[];
 for(let s=1;s<=5;s++)await t('S'+s+' fixed educational distribution, mathematical, replay & OFF comparison',async()=>{
  const req={material:'112103',mode:'practice',phase:s,seed:'mathlab:112103:2:'+s+':practice',count:100,previous:clone(previous)},start=performance.now();const got=await E.execute(req,M),elapsed=performance.now()-start;A.equal(got.ok,true,got.code);
  const {rs}=analyze(got.set,'practice',s,previous);A.deepEqual(rs.map(r=>[r.n,r.k]),practicePlanOracle(req));A.deepEqual(await E.execute(req,M),got);A.deepEqual(await E.generateRound({roundNumber:s},M),got);
  for(const q of got.set.questions)finalJudgments(q,'practice',s);
  // OFF generated prior stages are deterministic OFF histories, but each
  // stage paired with identical ON histories too (report separately if desired).
  const offReq={...req,previous:clone(previous)},offStart=performance.now(),contrast=await E.execute(offReq,off),offElapsed=performance.now()-offStart;
  let offStats=null,offError=null;
  if(contrast.ok){try{const vs=analyze(contrast.set,'practice',s,previous,false);A.deepEqual(contrast.set.plan,got.set.plan);A.deepEqual(vs.rs.map(r=>[r.n,r.k]),rs.map(r=>[r.n,r.k]));offStats=metrics(vs.rs,previous)}catch(e){offError=e.message;}}
  else offError=contrast.code;
  result.practice.push({stage:s,seed:req.seed,elapsed,questions:got.set.questions,plan:got.set.plan,metrics:metrics(rs,previous),off:{elapsed:offElapsed,error:offError,questions:contrast.set?.questions,metrics:offStats}});
  all.push(...got.set.questions);previous.push(...got.set.questions);
 });
 const N=process.argv.includes('--smoke')?20:2000;
 for(const phase of ['early','late']){
  const attempts=[],times=[],verifyTimes=[],axes={positive_answers:{},two_digit_questions:{}},comparison=[],freq=[],norm=[],bandErrors=[],over=[],m3=[],m4=[],m4Total=[],matchedSeeds=[];let prev=[],failed=0,invalid=0,deadline=0,successful=0,judgeFails=0;
  for(let i=0;i<N;i++){
   const req={material:'112103',mode:'exam',phase,seed:seed(phase,i),count:8,previous:clone(prev)},start=performance.now();const got=await E.execute(req,M),elapsed=performance.now()-start;times.push(elapsed);if(elapsed>=3000)deadline++;
   if(!got.ok){failed++;attempts.push({i,seed:req.seed,elapsed,code:got.code});continue;}
   try{
    const st=performance.now(),{rs,pos,d}=analyze(got.set,'exam',phase,prev);verifyTimes.push(performance.now()-st);
    const expected=examPlanOracle(req);A.deepEqual(expected.plan,got.set.plan);
    A.deepEqual(counts(expected.slots.map(x=>[x.id,x.same,x.digit].join('|'))),counts(rs.map(x=>[x.id,x.p===0||x.p===x.n,x.digit>0].join('|'))));
    matchedSeeds.push(i);
    const a=metrics(rs,req.previous,phase);freq.push(a.frequency);norm.push(a.normalized);bandErrors.push(a.bandL1);over.push(a.previousOverlap);m3.push(a.mixed3Difference);m4.push(a.mixed4Unbalanced);m4Total.push(a.mixed4Total);
    axes.positive_answers[pos]=(axes.positive_answers[pos]??0)+1;axes.two_digit_questions[d]=(axes.two_digit_questions[d]??0)+1;
    if(i<20)A.deepEqual(await E.execute(req,M),got);
    for(const q of got.set.questions){try{finalJudgments(q,'exam',phase)}catch(error){judgeFails++;if(judgeFails<=2)console.error('JUDGE_FAIL',phase,i,row(q).label,error.message);}}
    if(i<200){
     const contrast=await E.execute(req,off);
     if(!contrast.ok)comparison.push({i,seed:req.seed,ok:false,code:contrast.code,on:a});
     else {try{const x=analyze(contrast.set,'exam',phase,req.previous,false);A.deepEqual(contrast.set.plan,got.set.plan);comparison.push({i,seed:req.seed,ok:true,on:a,off:metrics(x.rs,req.previous,phase),offQuestions:contrast.set.questions})}catch(e){comparison.push({i,seed:req.seed,ok:false,error:e.message,on:a})}}
    }
    attempts.push({i,seed:req.seed,elapsed,questions:got.set.questions,plan:got.set.plan,independentDraw:expected,metrics:a});successful++;prev=got.set.questions;
   }catch(e){invalid++;attempts.push({i,seed:req.seed,elapsed,error:e.stack,set:got.set});if(invalid<=3)console.error('INVALID',phase,i,e.message);}
  }
  const probabilityAxes=[['positive_answers',[3,4]],...(phase==='early'?[]:[['two_digit_questions',[3,4]]])],probs=probabilityAxes.flatMap(([axis,values])=>values.map(v=>{const observed=axes[axis][v]??0,expected=N/2,z=(observed-expected)/Math.sqrt(N/4);return {axis,value:v,observed,expected,z,pass:Math.abs(z)<=5}}));
  result.exam[phase]={planned:N,successful,failed,invalid,deadline,judgeFails,matchedSeeds:matchedSeeds.length,timing:stat(times),externalCheck:stat(verifyTimes),axes,probabilities:probs,frequency:stat(freq),normalized:stat(norm),bandExact:count(bandErrors,x=>x===0),bandL1:stat(bandErrors),previousOverlap:stat(over),mixed3Difference:stat(m3),mixed4Unbalanced:total(m4),mixed4Total:total(m4Total),comparison,attempts};
  await t(phase+' predefined '+N+' seeds all fixed, formal judging, time, probability, same plan',()=>{A.equal(successful,N);A.equal(failed,0);A.equal(invalid,0);A.equal(deadline,0);A.equal(judgeFails,0);A.equal(matchedSeeds.length,N);A.ok(probs.every(x=>x.pass));A.equal(comparison.length,Math.min(200,N));});
 }
 for(const r of result.practice)await t('S'+r.stage+' bad candidate mutation rejected',async()=>{
  const before=result.practice.slice(0,r.stage-1).flatMap(x=>x.questions),req={material:'112103',mode:'practice',phase:r.stage,seed:r.seed,count:100,previous:before},base=await E.execute(req,M);A.equal(base.ok,true);
  for(const [name,mut] of [['answer',s=>s.questions[0].answer=[999,1]],['ID',s=>s.questions[0].id='9'],['valid-range wrong ID',s=>s.questions[0].id=String((Number(s.questions[0].id)+1)%9)],['brackets',s=>s.questions[0].attrs.brackets=[99]],['noninteger',s=>s.questions[0].terms[0][1]=2],['zero operand',s=>s.questions[0].terms[0][0]=0],['signed absolute duplicate',s=>s.questions[0].terms[1]=[-s.questions[0].terms[0][0],1]],['number',s=>s.questions[0].number++],['range',s=>s.questions[0].terms[0][0]=21],['operator',s=>s.questions[0].ops[0]='*'],['count',s=>s.questions.pop()],['plan',s=>s.plan.stage=99],['version',s=>s.generationVersion++],['problem set',s=>s.problemSetId='other']]){
   const x=clone(base.set);mut(x);const v=await M.validate(req,x);A.equal(v.ok,false,name);result.probes.push({scope:'practice',stage:r.stage,name,codes:v.errors.map(e=>e.code),pass:true});
  }
 });
 for(const phase of ['early','late'])await t(phase+' exam malformed candidate mutation rejected',async()=>{
  const req={material:'112103',mode:'exam',phase,seed:seed(phase,0),count:8,previous:[]},base=await E.execute(req,M);A.equal(base.ok,true);
  for(const [name,mut] of [['answer',s=>s.questions[0].answer=[999,1]],['ID',s=>s.questions[0].id='9'],['valid-range wrong ID',s=>s.questions[0].id=String((Number(s.questions[0].id)+1)%9)],['brackets',s=>s.questions[0].attrs.brackets=[99]],['noninteger',s=>s.questions[0].terms[0][1]=2],['zero operand',s=>s.questions[0].terms[0][0]=0],['number',s=>s.questions[0].number++],['range',s=>s.questions[0].terms[0][0]=21],['operator',s=>s.questions[0].ops[0]='*'],['count',s=>s.questions.pop()],['plan',s=>s.plan.positive_answers=99],['version',s=>s.generationVersion++],['problem set',s=>s.problemSetId='other'],['duplicate',s=>s.questions[1]={...clone(s.questions[0]),number:2}],['same absolute answer',s=>{const q=s.questions[1];q.terms=q.terms.map(([x,b])=>[-x,b]);q.answer=[-s.questions[0].answer[0],1];}]]){
   const x=clone(base.set);mut(x);const v=await M.validate(req,x);A.equal(v.ok,false,name);result.probes.push({scope:'exam',phase,name,codes:v.errors.map(e=>e.code),pass:true});
  }
 });
 await t('bounded exploration safety and candidate mathematical feasibility',()=>{
  // The exact independently enumerated number of signed mixed multisets of
  // distinct magnitudes for 3/4 terms: C(9,n)*(2**n-2).
  let ns={};for(const n of [3,4]){let ct=0;function walk(v,last){if(v.length===n){for(let mask=1;mask<(1<<n)-1;mask++)ct++;return}for(let x=last+1;x<=9;x++)walk([...v,x],x)}walk([],0);A.equal(ct,n===3?504:1764);ns[n]=ct;}
  A.ok(source.includes('maxNodes=120000'));const bounded=loadCopy(source.replace('maxNodes=120000','maxNodes=0'),'SEARCH_LIMIT');const req={material:'112103',mode:'exam',phase:'early',seed:seed('early',0),count:8,previous:[]};A.deepEqual(bounded.generate(req),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
  result.bounds={independentCanonicalCandidates:ns,searchLimitSafe:true};
 });
 await t('independent full finite sign/operator templates and representation boundary proof',()=>{
  const marker='return {generate,getQuestionLabel,getQuestionIdentity};';A.ok(source.includes(marker));
  const x=loadCopy(source.replace(marker,'return {generate,getQuestionLabel,getQuestionIdentity,templates,canonicalByAnswer,reprPractice};'),'FINITE_BOUNDARY');
  let nCases=0,checks=0,empty=0,representationCases=0;
  for(const phase of ['early','late'])for(const n of phase==='early'?[3,4]:[3,4,5])for(const f of [0,1,2])for(const same of [false,true])for(const desired of [null,...Array.from({length:n+1},(_,i)=>i)]){
   const expected=[];
   // Independent exhaustive loops in different order: actual normalized sign
   // assignment first, then each operator vector; rederive display signs.
   for(let t=0;t<2**n;t++){
    const ns=Array.from({length:n},(_,i)=>(t>>i)&1?1:-1),p=count(ns,x=>x===1);
    if((p===0||p===n)!==same||desired!==null&&p!==desired||n===5&&p!==2&&p!==3)continue;
    for(let bits=0;bits<2**(n-1);bits++){
     const o=Array.from({length:n-1},(_,i)=>(bits>>i)&1?'-':'+');if(family(o)!==f)continue;
     const ds=ns.map((x,i)=>i>0&&o[i-1]==='-'?-x:x),neg=count(ds,x=>x<0),lo=n===3?1:phase==='late'?2:1,hi=n-1;
     if(neg>=lo&&neg<=hi)expected.push(raw([o,ds,ns]));checks++;
    }
   }
   const actual=x.templates(n,f,phase,same,desired).map(raw);A.deepEqual([...actual].sort(),expected.sort());nCases++;if(!expected.length)empty++;
  }
  for(const n of [3,4]){
   const expected=new Map();function rec(arr,last){if(arr.length===n){for(let bits=1;bits<2**n-1;bits++){const v=arr.map((x,i)=>(bits>>i)&1?x:-x),ans=total(v);if(!expected.has(ans))expected.set(ans,[]);expected.get(ans).push(raw(v));}return}for(let j=last+1;j<=9;j++)rec([...arr,j],j)}rec([],0);
   const actual=x.canonicalByAnswer(n);A.deepEqual([...actual.keys()].sort((a,b)=>a-b),[...expected.keys()].sort((a,b)=>a-b));
   for(const [ans,v] of expected)A.deepEqual(actual.get(ans).map(raw).sort(),v.sort());
  }
  const genRng=seed=>{let f=rng(seed);f.choice=v=>v[draw(f,v.length)];f.shuffle=v=>{const q=shuffle(f,v);v.splice(0,v.length,...q);return v};f.sample=(v,n)=>shuffle(f,v).slice(0,n);return f};
  for(const n of [3,4,5])for(let bits=1;bits<2**n-1;bits++)for(let k=0;k<n;k++){
   const v=Array.from({length:n},(_,i)=>(bits>>i)&1?i+1:-i-1),a=x.reprPractice(v,k,genRng(n+'/'+bits+'/'+k));A.ok(a);const [d,o,br]=a,p=count(br,j=>o[j-1]==='+');A.deepEqual([...clean(d,o)].sort((a,b)=>a-b),[...v].sort((a,b)=>a-b));A.equal(br.length,k);A.ok(k===0||k===1&&p===0||k===2&&p===1||k>=3&&p>=1&&p<k);representationCases++;
  }
  const emptyCopy=loadCopy(source.replace('let pools=slots.map((_,i)=>samplePool(i,64));','let pools=slots.map(()=>[]);').replace('samplePool(i,160)','[]').replace('samplePool(i,400,false)','[]'),'EMPTY_SUBSET');
  const req={material:'112103',mode:'exam',phase:'early',seed:seed('early',0),count:8,previous:[]};A.deepEqual(emptyCopy.generate(req),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
  Object.assign(result.bounds,{finiteTemplateCases:nCases,templateAssignmentsCompared:checks,emptyFiniteTemplates:empty,representationCases,emptySubsetSafe:true});
 });
 await t('§7 worked example, required steps/partial/wrong format/reordered groups, J05/J06',()=>{
  const q=mk([1,-2,-3,4],['+','-','-'],[1,2]);A.equal(M.getQuestionLabel(q),'1+(-2)-(-3)-4');
  const mid1='1-2+3-4',mid2='3+1-4-2',mid3='4-6',final='-2';
  A.equal(judge(q,mid1,'exam','early').result,'intermediate');A.equal(judge(q,mid2,'exam','early').result,'pending');A.equal(judge(q,mid3,'exam','early').result,'pending');A.equal(judge(q,final,'exam','early').result,'pending');
  const step=(inputs,stage)=>({acceptedSteps:inputs,acceptedStageSteps:inputs.map((input,i)=>({input,stage:i+1})),reachedStage:stage,currentStage:stage+1});
  A.equal(judge(q,mid2,'exam','early',step([mid1],1)).result,'intermediate');A.equal(judge(q,mid3,'exam','early',step([mid1,mid2],2)).result,'intermediate');A.equal(judge(q,final,'exam','early',step([mid1,mid2,mid3],3)).result,'correct');
  A.equal(judge(q,mid2,'practice',1,step([mid1,mid2],2)).result,'incorrect');A.equal(judge(q,mid1,'practice',1,step([mid1,mid2],2)).result,'incorrect');
  A.equal(judge(q,' 3+1-4-2 ','practice',1,step([mid1,mid2],2)).result,'incorrect');
  for(const bad of ['1-2-(-3)-4','1-2-3-4','-2-4+1+3','1+3-2','1+3-2-4+0','2+2-1-5','4-2-4','1+3-6','2-4','5-7','-6+4','4+(-6)','-02','-2.0','(-2)','-2+0','0-2','--2','4+-6','4--6','4-6=-2'])A.equal(judge(q,bad,'practice',1).result,'incorrect',bad);
  for(const mode of ['practice','exam'])A.equal(judge(q,final,mode,mode==='practice'?1:'late').result,'correct');
  A.equal(judge(q,'','practice',1).result,'ignored');A.throws(()=>E.getQuestionIdentity(M,q));A.throws(()=>E.getForcedModel(M,ctx(q,'','exam','early')));
  const labels=['かっこをはずそう','正の項を先に、負の項を後に並べよう','正の項、負の項をそれぞれまとめよう','絶対値の差を求め、絶対値の大きい方の符号を付けよう'];
  for(let i=0;i<4;i++){const steps=[mid1,mid2,mid3].slice(0,i),c=ctx(q,'','practice',1,step(steps,i));A.equal(E.getNormalHint(M,c),labels[i]);A.equal(E.getForcedModel(M,{...c,forceTarget:i===3?'final':i+1}),[mid1,'1+3-2-4',mid3,final][i]);}
  const zero=mk([1,2,3],['+','-'],[]);A.equal(judge(zero,'0','practice',1).result,'correct');for(const bad of ['+0','-0','00','0.0','(0)'])A.equal(judge(zero,bad,'practice',1).result,'incorrect');A.equal(E.getNormalHint(M,ctx(zero,'','practice',1,{reachedStage:3,currentStage:4})),ZERO);
  const same=mk([-2,-3,4],['+','-'],[0,1]);A.equal(judge(same,'-9','exam','early').result,'pending');A.equal(judge(same,'-2-3-4','exam','early').result,'intermediate');A.equal(judge(same,'-9','exam','early',{acceptedSteps:['-2-3-4'],acceptedStageSteps:[{input:'-2-3-4',stage:1}],reachedStage:1,currentStage:2}).result,'correct');
  const dup=mk([2,-2,2],['+','+'],[1]);A.equal(judge(dup,'2+2-2','exam','early').result,'pending');A.equal(judge(dup,'2-2+2','exam','early').result,'intermediate');
 });
 await t('actual common J2 force stage0, two new errors model once, manual and exam nonapplication',()=>{
  const q=mk([1,-2,-3,4],['+','-','-'],[1,2]),a=J.create({adapter:M,question:q,mode:'practice',roundNumber:1,token:'j2'}),fire=input=>{const p=a.begin(input,'j2');A.equal(p.ok,true);return a.finish(p,{saved:true,token:'j2'})};
  A.equal(fire('bad').state.materialIncorrectCount,1);const duplicate=fire('bad');A.equal(duplicate.result,'ignored');A.equal(duplicate.state.materialIncorrectCount,1);A.equal(duplicate.state.forcedModel,null);const x=fire('bad2');A.equal(x.state.forceTarget,1);A.equal(x.state.stageIncorrectCount,0);A.equal(x.model.input,'1-2+3-4');A.deepEqual(x.state.forcedModel,x.model);const third=fire('bad3'),fourth=fire('bad4');A.equal(third.model,null);A.equal(fourth.model,null);A.deepEqual(third.state.forcedModel,x.model);A.deepEqual(fourth.state.forcedModel,x.model);A.equal(fourth.state.acceptedSteps.length,0);const fifth=fire('bad4');A.equal(fifth.result,'ignored');A.equal(fifth.state.materialIncorrectCount,4);A.equal(fifth.model,null);A.deepEqual(fifth.state.forcedModel,x.model);const accepted=fire('1-2+3-4');A.equal(accepted.result,'intermediate');A.equal(accepted.state.forcedModel,null);A.equal(fire('-2').result,'correct');
  const ex=J.create({adapter:M,question:q,mode:'exam',phase:'early',token:'x'});for(let k=0;k<4;k++){const p=ex.begin('bad','x');const a=ex.finish(p,{saved:true,token:'x'});A.equal(a.state.materialIncorrectCount,1);A.equal(a.result,k===0?'incorrect':'ignored');A.equal(a.model,null);A.equal(a.state.forceTarget,null);A.equal(a.state.forcedModel,null);}
 });
 // Supplementary exact same-request split-time replay. No overlap with
 // the primary timing judgment; no extra sets counted in basic scale.
 result.splitTiming={};
 for(const phase of ['early','late']){
  let prev=[],times=[],validation=[],fail=0,equal=0;
  for(const p of result.exam[phase].attempts){
   const req={material:'112103',mode:'exam',phase,seed:p.seed,count:8,previous:clone(prev)},a=performance.now(),g=await M.generate(req),b=performance.now(),validated=await M.validate(req,g),c=performance.now();
   times.push(b-a);validation.push(c-b);
   if(g?.ok===false||!validated?.ok){fail++;continue;}if(eq(g.questions,p.questions)&&eq(g.plan,p.plan))equal++;prev=g.questions;
  }
  result.splitTiming[phase]={generation:stat(times),validation:stat(validation),matched:equal,failed:fail};
  await t(phase+' supplementary same-seed split generation/validator timing replay',()=>{A.equal(fail,0);A.equal(equal,N);});
 }
 const out={...result,total:result.cases.length,pass:count(result.cases,c=>c.pass),fail:count(result.cases,c=>!c.pass)};const i=process.argv.indexOf('--json');if(i>=0)fs.writeFileSync(process.argv[i+1],JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({total:out.total,pass:out.pass,fail:out.fail,practice:out.practice.length,exam:Object.fromEntries(Object.entries(out.exam).map(([k,v])=>[k,{planned:v.planned,successful:v.successful,failed:v.failed,invalid:v.invalid,judgeFails:v.judgeFails,deadline:v.deadline,timing:v.timing,probabilities:v.probabilities,bandExact:v.bandExact,bandL1:v.bandL1,frequency:v.frequency,previousOverlap:v.previousOverlap,normalized:v.normalized,comparison:v.comparison.length}]))}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
