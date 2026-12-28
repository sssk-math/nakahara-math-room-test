'use strict';
const test=require('node:test'),A=require('node:assert/strict'),R=require('../mathlab_exam_runtime.js');
const cfg=(count=6,row=45)=>({phases:['early','late'],questionCount:count,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative'});
const question=(n)=>({number:n,id:'0',terms:[[n,1],[2,1]],ops:['+'],attrs:{display:'basic',selection_index:n,diagnostics:{candidate:7}},answer:[n+2,1],label:'derived'});
const verified=(count=6)=>({material:'112104',mode:'exam',phase:'early',generationVersion:7,problemSetId:'test',seed:'0123456789abcdef0123456789abcdef',questions:Array.from({length:count},(_,i)=>question(i+1)),plan:{candidateCount:999},diagnostics:{ms:50}});
function harness(count=6,streaks={phase:{current:2,max:3},material:{current:7,max:8}}){
 let now=0;const r=R.create({now:()=>now}),b=r.begin({phase:'early',examConfig:cfg(count),streaks});
 const token=b.state.token;r.generationSucceeded(token);r.firstRendered(token,1000);now=1000;
 const snap=()=>r.snapshot();
 function judge(verdict,input='x',at=++now,inputRevision){now=at;return r.judge({token,rowEpoch:snap().rowEpoch,at,verdict,input,inputRevision});}
 function tick(at,pendingInput='',inputRevision){now=at;return r.tick({token,rowEpoch:snap().rowEpoch,at,pendingInput,inputRevision});}
 function data(){return {terminal:snap().terminal,verifiedSet:verified(count),examId:'abcdef12',examDate:'2026-12-28T15:20:30.000Z',configVersion:'current',questionIdentities:Array.from({length:count},(_,i)=>'key'+i)};}
 return {r,token,snap,judge,tick,data,freeze:()=>R.freezeFormalOutcome(data())};
}
const is= (out,event)=>{A.equal(out.ok,true);A.equal(out.event,event)};
test('strict freeze planned all questions, actual histories, streaks, no diagnostics, immutable',()=>{
 const h=harness();
 is(h.judge({result:'ignored',stage:null},'',2000,0),'ignored');
 is(h.judge({result:'intermediate',stage:1},'actual-step',3000,1),'intermediate');
 is(h.judge({result:'correct',stage:2},'3',4000,2),'correct');
 is(h.tick(49000,'typed-not-judged',3),'rowTimeout');
 is(h.judge({result:'incorrect',stage:null},'mistake',50000,4),'incorrect');
 is(h.judge({result:'correct',stage:2},'4',51000,5),'correct');
 is(h.tick(301000,'unfinished',6),'finished');
 const original=h.data(),out=R.freezeFormalOutcome(original);
 A.equal(out.result,'timeUp');A.equal(out.elapsedMs,300000);A.equal(out.correctCount,2);A.equal(out.rowTimeoutCount,1);A.equal(out.incorrectCount,1);A.equal(out.noMistakeQuestionCount,1);
 A.deepEqual(out.streaks,{phase:{current:0,max:3},material:{current:0,max:8}});
 A.equal(out.questions.length,6);A.deepEqual(out.questions.map(q=>q.started),[true,true,true,false,false,false]);
 A.deepEqual(out.questions[0].answers,[{kind:'judge',value:'',result:'ignored',stage:null},{kind:'judge',value:'actual-step',result:'intermediate',stage:1},{kind:'judge',value:'3',result:'correct',stage:2}]);
 A.deepEqual(out.questions[1].answers.map(x=>x.result),['rowTimeout','incorrect','correct']);
 A.deepEqual(out.questions[2].answers,[{kind:'unsubmittedAtTimeUp',value:'unfinished',result:'unsubmitted',stage:null}]);
 A.deepEqual(out.questions.map(x=>x.question.answer),original.verifiedSet.questions.map(x=>x.answer));
 A.equal(out.questions[0].question.attrs.display,'basic');A.equal(out.questions[0].question.attrs.selection_index,undefined);
 A.equal(out.questions[0].question.attrs.diagnostics,undefined);A.equal(out.questions[0].question.label,undefined);
 A.equal(out.plan,undefined);A.equal(out.diagnostics,undefined);A.equal(out.terminal,undefined);
 A.throws(()=>{out.questions[0].question.answer[0]=99},TypeError);
 original.verifiedSet.questions[0].terms[0][0]=55;original.terminal.questions[0].answers.length=0;
 A.equal(out.questions[0].question.terms[0][0],1);A.equal(out.questions[0].answers.length,3);
});
test('exact persisted detail fields and NEW flags; all planned but review filters actual started',()=>{
 const h=harness();is(h.judge('correct','3',2000),'correct');is(h.tick(301000,''),'finished');const out=h.freeze();
 const det=R.toExamDetail(out,{newBestTime:false,newStreak:true});
 const keys=['examId','examDate','phase','elapsedMs','result','correctCount','incorrectCount','rowTimeoutCount','noMistakeQuestionCount','configVersion','generationVersion','seed','questionIdentities','questions','consecutiveCorrectCount','newBestTime','newStreak'];
 A.deepEqual(Object.keys(det).sort(),keys.sort());A.equal(det.questions.length,6);A.equal(det.newStreak,true);A.equal(det.streaks,undefined);
 A.deepEqual(Object.keys(det.questions[0]).sort(),['answers','finalCorrect','question','started']);
 A.deepEqual(Object.keys(det.questions[0].answers[0]).sort(),['kind','result','stage','value']);
 const prior=JSON.stringify(det),review=R.reviewQuestions(det);A.equal(review.length,1);A.equal(review[0].question.number,1);
 A.equal(review[0].answers[0].isCorrect,true);A.deepEqual(review[0].question.answer,[3,1]);A.equal(JSON.stringify(det),prior);
 A.throws(()=>{review[0].question.answer[0]=7},TypeError);
 A.throws(()=>R.toExamDetail(out,{newBestTime:true,newStreak:false}),TypeError);
});
test('empty judge counts, plain display not started, no review for timeup with no activity',()=>{
 const h=harness();is(h.judge('ignored','',2000),'ignored');is(h.tick(301000,''),'finished');
 const out=h.freeze();A.deepEqual(out.questions.map(x=>x.started),[true,false,false,false,false,false]);
 const rev=R.reviewQuestions(out);A.equal(rev.length,1);A.equal(rev[0].answers[0].result,'ignored');A.equal(rev[0].answers[0].isCorrect,false);
 const a=harness();is(a.tick(301000,''),'finished');A.deepEqual(R.reviewQuestions(a.freeze()),[]);
});
test('retained submitted incorrect/pending input not duplicated, edited identical input revision is new unsubmitted',()=>{
 for(const verdict of ['incorrect','pending','ignored']){
  const h=harness();is(h.judge(verdict,'same',2000,4),verdict);is(h.tick(301000,'same',4),'finished');
  A.deepEqual(h.freeze().questions[0].answers.map(x=>x.result),[verdict]);
  const j=harness();is(j.judge(verdict,'same',2000,4),verdict);is(j.tick(301000,'same',6),'finished');
  A.deepEqual(j.freeze().questions[0].answers.map(x=>x.result),[verdict,'unsubmitted']);
 }
 const old=harness();is(old.judge('incorrect','same',2000),'incorrect');is(old.tick(301000,'same'),'finished');
 A.deepEqual(old.freeze().questions[0].answers.map(x=>x.result),['incorrect']);
});
test('new input after accepted intermediate and timeout pending input records exact unfinished value',()=>{
 const h=harness();is(h.judge({result:'intermediate',stage:1},'step',2000,2),'intermediate');
 is(h.tick(47000,'step',4),'rowTimeout');is(h.tick(301000,'step',4),'finished');
 const answers=h.freeze().questions[0].answers;
 A.deepEqual(answers.map(x=>x.result),['intermediate','rowTimeout','unsubmitted']);
 A.ok(answers.every(x=>x.value==='step'));
 A.ok(answers.every(x=>!Object.hasOwn(x,'inputRevision')));
});
test('builder rejects generation, interruption, invalid phase/time, malformed planned set and identity mismatch',()=>{
 const a=harness();A.throws(()=>R.freezeFormalOutcome(a.data()),TypeError);
 a.r.openInterrupt({token:a.token,at:2000});a.r.confirmInterrupt({token:a.token,at:3000});A.throws(()=>a.freeze(),TypeError);
 const h=harness();is(h.tick(301000,''),'finished');
 for(const mutate of [
  x=>x.terminal.formal=false,x=>x.terminal.reason='interrupted',x=>x.terminal.elapsedMs=500,x=>x.terminal.currentQuestionIndex=3,
  x=>x.verifiedSet.phase='late',x=>x.verifiedSet.questions.pop(),x=>x.verifiedSet.questions[0].number=2,
  x=>x.verifiedSet.questions[0].answer=[8,0],x=>x.verifiedSet.questions[0].attrs={bad:undefined},
  x=>x.questionIdentities[1]=x.questionIdentities[0],x=>x.questionIdentities[0]=' ',x=>delete x.questionIdentities,
  x=>x.examId='not hex',x=>x.examDate='2026-02-30T00:00:00Z',x=>x.configVersion=' ',x=>x.verifiedSet.generationVersion=0,
  x=>x.terminal.streaks.material.current=1,x=>x.terminal.correctCount=1
 ]){const d=h.data();mutate(d);A.throws(()=>R.freezeFormalOutcome(d),TypeError);}
});
test('builder and review reject false started flag, invalid event, repeated correct and events after exhaustion',()=>{
 const h=harness();is(h.judge('correct','3',2000),'correct');is(h.tick(301000,''),'finished');
 const base=h.data();
 for(const mutate of [
  x=>x.terminal.questions[0].started=false,
  x=>x.terminal.questions[0].answers[0].kind='rowTimeout',
  x=>x.terminal.questions[0].answers.push({...x.terminal.questions[0].answers[0]}),
  x=>x.terminal.questions[2].answers.push({kind:'judge',value:'x',stage:null,result:'ignored'}),
  x=>x.terminal.questions[1].unsubmittedAtTimeUp=true
 ]){const d=structuredClone(base);mutate(d);A.throws(()=>R.freezeFormalOutcome(d),TypeError);}
 const o=h.freeze();
 for(const mutate of [x=>x.questions[0].started=false,x=>x.questions[0].answers[0].stage=-1,x=>x.questions[0].finalCorrect=false]){
  const d=structuredClone(o);mutate(d);A.throws(()=>R.reviewQuestions(d),TypeError);
 }
 const m=harness();for(let i=0;i<4;i++)is(m.judge('incorrect','wrong',2000+i),'incorrect');is(m.judge('incorrect','wrong',2004),'finished');
 const impossible=m.data();impossible.terminal.questions[0].answers.push({kind:'judge',value:'',result:'ignored',stage:null});
 A.throws(()=>R.freezeFormalOutcome(impossible),TypeError);
});
test('exact result times and flags use saved count, elapsed integer, and never regenerate',()=>{
 const h=harness(6);for(let i=0;i<5;i++)is(h.judge('correct',String(i+3),1100+i),'correct');
 is(h.judge('correct','8',2530),'finished');const o=h.freeze(),d=R.toExamDetail(o,{newBestTime:true,newStreak:true});
 const stats=R.resultStats(d);A.equal(stats.count,6);A.equal(stats.correctCount,6);A.equal(stats.elapsedTime,1530);A.equal(stats.elapsedText,'0:01.5');
 A.equal(stats.averageText,'0.26秒');A.equal(stats.newBestTime,true);A.equal(stats.newStreak,true);
 A.equal(stats.noMistakeQuestionCount,6);A.equal(stats.mistakeCount,0);
 A.deepEqual(R.reviewQuestions(d).map(q=>q.question.answer),d.questions.map(q=>q.question.answer));
 const bad=harness();is(bad.tick(301000),'finished');A.equal(R.resultStats(bad.freeze()).elapsedText,'未クリア');A.equal(R.resultStats(bad.freeze()).averageText,'未クリア');
});
test('all four formal reasons with identical protocol counts and retained max, no transient flags saved',()=>{
 const l=harness();for(let i=0;i<5;i++)l.judge('incorrect','x',2000+i);
 const lo=l.freeze();A.equal(lo.result,'mistakeLimit');A.equal(lo.incorrectCount,5);A.equal(lo.streaks.phase.current,0);
 const t=harness();t.tick(46000);t.tick(91000);t.tick(136000);
 const to=t.freeze();A.equal(to.result,'rowTimeoutLimit');A.equal(to.rowTimeoutCount,3);A.equal(to.correctCount,0);
 const c=harness(1);c.judge('correct','3',2000);A.equal(c.freeze().result,'clear');
 const w=harness();w.tick(301000,'');A.equal(w.freeze().result,'timeUp');A.equal(w.freeze().elapsedMs,300000);
});

test('timeUp terminal exact 300000 despite fractional monotonic subtraction; near-boundary other reason stays below limit',()=>{
 const start=4168874.439099957,deadline=start+300000;
 A.ok(deadline-start<300000,'fixture exposes floating-point subtraction below exact limit');
 const r=R.create({now:()=>start}),x=r.begin({phase:'early',examConfig:cfg(6)});
 r.generationSucceeded(x.state.token);r.firstRendered(x.state.token,start);
 is(r.tick({token:x.state.token,rowEpoch:r.snapshot().rowEpoch,at:deadline}),'finished');
 const t=r.snapshot().terminal;A.equal(t.reason,'timeUp');A.equal(t.elapsedMs,300000);A.equal(r.snapshot().elapsedMs,300000);
 const o=R.freezeFormalOutcome({terminal:t,verifiedSet:verified(),examId:'aa12',examDate:'2026-12-28T00:00:00Z',configVersion:'current',questionIdentities:Array.from({length:6},(_,i)=>'key'+i)});
 A.equal(o.elapsedMs,300000);
 const c=R.create({now:()=>start}),b=c.begin({phase:'early',examConfig:cfg(1)});
 c.generationSucceeded(b.state.token);c.firstRendered(b.state.token,start);
 for(let i=1;i<=7;i++)is(c.judge({token:b.state.token,rowEpoch:c.snapshot().rowEpoch,at:start+40000*i,verdict:'intermediate',input:'step'}),'intermediate');
 is(c.judge({token:b.state.token,rowEpoch:c.snapshot().rowEpoch,at:deadline-.001,verdict:'correct',input:'answer'}),'finished');
 A.equal(c.snapshot().terminal.reason,'clear');A.equal(c.snapshot().terminal.elapsedMs,299999);
});
test('saved old generationVersion 0 read-only review/stats, but new frozen outcome/detail must be positive version',()=>{
 const h=harness();h.judge('correct','3',2000);h.tick(301000,'');
 const old=structuredClone(R.toExamDetail(h.freeze(),{newBestTime:false,newStreak:false}));old.generationVersion=0;
 A.equal(R.reviewQuestions(old)[0].question.number,1);A.equal(R.resultStats(old).count,6);
 A.throws(()=>R.toExamDetail({...h.freeze(),generationVersion:0},{newBestTime:false,newStreak:false}),TypeError);
 const d=h.data();d.verifiedSet.generationVersion=0;A.throws(()=>R.freezeFormalOutcome(d),TypeError);
});
