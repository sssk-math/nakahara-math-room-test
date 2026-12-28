'use strict';
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../mathlab_exam_runtime.js');
const cfg=(count=10,row=20,phases=['early','late'])=>({phases,questionCount:count,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative'});
function harness(config=cfg(),streaks,phase='early'){
 let clock=0;const r=R.create({now:()=>clock});
 const snap=()=>r.snapshot(),time=v=>{clock=v};
 function begin(){const x=r.begin({phase,examConfig:config,streaks});A.equal(x.event,'begun');return x.state.token}
 const token=()=>snap().token,epoch=()=>snap().rowEpoch;
 function activate(start=1000){const t=begin();A.equal(r.generationSucceeded(t).event,'generated');time(start);A.equal(r.firstRendered(t).event,'activated');return t}
 const tick=(at=clock,more={})=>{time(at);return r.tick({token:token(),rowEpoch:epoch(),...more})};
 const judge=(verdict,at=clock,more={})=>{time(at);return r.judge({token:token(),rowEpoch:epoch(),verdict,input:'123',...more})};
 return {r,snap,time,begin,activate,token,epoch,tick,judge};
}
const verify=(x,event)=>{A.equal(x.ok,true);A.equal(x.event,event)};
test('all approved row durations and 17 phases start only after first render',()=>{
 const mats=[[10,20,2],[10,20,2],[8,30,2],[6,45,2],[10,20,2],[8,30,3],[6,45,2],[6,45,2]];let count=0;
 for(const [n,row,pc] of mats)for(const phase of pc===3?['early','middle','late']:['early','late']){
  const h=harness(cfg(n,row,pc===3?['early','middle','late']:['early','late']),undefined,phase),t=h.begin();
  A.equal(h.snap().state,'generating');A.equal(h.snap().startedAt,null);A.equal(h.snap().deadline,null);A.equal(h.snap().lp,5);A.equal(h.snap().tp,3);
  h.time(40000);verify(h.r.generationSucceeded(t),'generated');A.equal(h.snap().deadline,null);
  h.time(64000);verify(h.r.firstRendered(t),'activated');A.equal(h.snap().deadline,364000);A.equal(h.snap().rowDeadline,64000+row*1000);
  A.equal(h.snap().totalRemainingMs,300000);A.equal(h.snap().rowRemainingMs,row*1000);A.equal(h.snap().questions.length,n);count++;
 }
 A.equal(count,17);
});
test('generation and initial rendering failures do not create result or modify original streaks',()=>{
 for(const rendering of [false,true]){
  const prev={phase:{current:3,max:7},material:{current:8,max:11}};
  const h=harness(cfg(),prev),t=h.begin();if(rendering)h.r.generationSucceeded(t);
  verify(h.r.generationFailed(t,'TIMEOUT'),'stopped');const s=h.snap();
  A.equal(s.terminal,null);A.equal(s.startedAt,null);A.equal(s.lp,5);A.equal(s.tp,3);A.deepEqual(s.streaks,prev);A.deepEqual(s.questions,[]);
  A.equal(h.r.firstRendered(t).ok,false);verify(h.r.returnBefore(t),'before');A.equal(h.begin(),t+1);
 }
});
test('pending and ignored both count as started without losses, reset or streak change',()=>{
 const h=harness(cfg(),{phase:{current:4,max:4},material:{current:9,max:12}});h.activate();
 const d=h.snap().rowDeadline;
 verify(h.judge({result:'pending',stage:null},2000),'pending');
 verify(h.judge({result:'ignored',stage:null},3000,{input:''}),'ignored');
 const s=h.snap();A.equal(s.rowDeadline,d);A.equal(s.rowEpoch,1);A.equal(s.lp,5);A.equal(s.tp,3);A.deepEqual(s.streaks,{phase:{current:4,max:4},material:{current:9,max:12}});
 A.equal(s.questions[0].started,true);A.deepEqual(s.questions[0].answers,[{kind:'judge',value:'123',result:'pending',stage:null},{kind:'judge',value:'',result:'ignored',stage:null}]);
});
test('incorrect charges independent LP, holds row deadline, starts new streak on subsequent final correct',()=>{
 const h=harness(cfg(),{phase:{current:4,max:5},material:{current:11,max:12}});h.activate();
 const d=h.snap().rowDeadline;verify(h.judge({result:'incorrect',stage:null},2000),'incorrect');
 A.equal(h.snap().lp,4);A.equal(h.snap().tp,3);A.equal(h.snap().rowDeadline,d);A.deepEqual(h.snap().streaks,{phase:{current:0,max:5},material:{current:0,max:12}});
 verify(h.judge({result:'correct',stage:2},3000),'correct');
 A.equal(h.snap().index,1);A.equal(h.snap().rowDeadline,23000);A.equal(h.snap().noMistakeQuestionCount,0);
 A.deepEqual(h.snap().streaks,{phase:{current:1,max:5},material:{current:1,max:12}});
});
test('accepted intermediate resets row only, stale epoch cannot consume or judge',()=>{
 const h=harness();h.activate();const old=h.epoch();
 verify(h.judge({result:'intermediate',stage:1},7000),'intermediate');
 A.equal(h.snap().rowDeadline,27000);A.equal(h.snap().deadline,301000);A.equal(h.snap().rowEpoch,old+1);A.equal(h.snap().correctCount,0);
 const before=h.snap();A.equal(h.r.tick({token:h.token(),rowEpoch:old,at:301000}).event,'stale');A.deepEqual(h.snap(),before);
 A.equal(h.r.judge({token:h.token(),rowEpoch:old,at:8010,verdict:'correct'}).event,'stale');A.deepEqual(h.snap(),before);
});
test('row timeout preserves actual input and steps, increments TP epoch once, no auto-advance or LP loss',()=>{
 const h=harness();h.activate();verify(h.judge({result:'intermediate',stage:1},2000),'intermediate');
 const epoch=h.epoch();const r=h.tick(22000,{pendingInput:'12+3'});verify(r,'rowTimeout');
 A.equal(r.keepInput,true);A.equal(r.keepSteps,true);A.equal(h.snap().index,0);A.equal(h.snap().lp,5);A.equal(h.snap().tp,2);A.equal(h.snap().rowDeadline,42000);A.equal(h.epoch(),epoch+1);
 A.deepEqual(h.snap().questions[0].answers,[{kind:'judge',value:'123',result:'intermediate',stage:1},{kind:'rowTimeout',value:'12+3',result:'rowTimeout',stage:null}]);
 const before=h.snap();A.equal(h.r.tick({token:h.token(),rowEpoch:epoch,at:22000}).event,'stale');A.deepEqual(h.snap(),before);
 verify(h.judge({result:'correct',stage:2},23000),'correct');A.equal(h.snap().noMistakeQuestionCount,0);A.equal(h.snap().tp,2);
});
test('TP cumulative across correct and intermediate; third timeout formal end once',()=>{
 const h=harness(cfg(6,20));h.activate();
 verify(h.tick(21000),'rowTimeout');
 verify(h.judge('correct',22000),'correct');
 verify(h.tick(42000),'rowTimeout');
 verify(h.judge('intermediate',43000),'intermediate');
 const last=h.tick(63000);verify(last,'finished');A.equal(last.reason,'rowTimeoutLimit');
 const s=h.snap();A.equal(s.tp,0);A.equal(s.lp,5);A.equal(s.state,'ending');A.equal(s.terminal.rowTimeoutCount,3);A.equal(s.terminal.correctCount,1);A.equal(s.terminal.formal,true);
 A.equal(h.r.tick({token:h.token(),rowEpoch:h.epoch(),at:64000}).ok,false);A.deepEqual(h.snap(),s);
 verify(h.r.completeEnd(h.token()),'result');A.equal(h.r.completeEnd(h.token()).ok,false);
});
test('LP fifth incorrect formally ends, same problem and cumulative TP independent',()=>{
 const h=harness();h.activate();verify(h.tick(21000),'rowTimeout');
 for(let i=1;i<=4;i++)verify(h.judge('incorrect',21000+i),'incorrect');
 const r=h.judge('incorrect',21005);verify(r,'finished');A.equal(r.reason,'mistakeLimit');
 const s=h.snap();A.equal(s.lp,0);A.equal(s.tp,2);A.equal(s.index,0);A.equal(s.terminal.incorrectCount,5);
 A.equal(s.terminal.questions[0].answers.filter(x=>x.result==='incorrect').length,5);
 A.equal(h.judge('correct',21006).ok,false);A.deepEqual(h.snap(),s);
});
test('whole time limit wins over aligned row deadline and late accepted input',()=>{
 const h=harness();h.activate(1000);
 for(let i=1;i<=14;i++)verify(h.judge('intermediate',1000+i*19000),'intermediate');
 // Re-establish row deadline exactly at the total deadline.
 verify(h.judge('intermediate',281000),'intermediate');A.equal(h.snap().rowDeadline,h.snap().deadline);
 const r=h.judge({result:'correct',stage:2},301000,{input:'unfinished'});
 verify(r,'finished');A.equal(r.reason,'timeUp');const s=h.snap();
 A.equal(s.tp,3);A.equal(s.lp,5);A.equal(s.correctCount,0);A.equal(s.terminal.elapsedMs,300000);A.equal(s.terminal.streaks.material.current,0);
 A.equal(s.terminal.questions[0].answers.at(-1).kind,'unsubmittedAtTimeUp');A.equal(s.terminal.questions[0].answers.at(-1).value,'unfinished');
});
test('late judge at row deadline is not accepted even if correct; whole deadline prioritizes before evaluation',()=>{
 const h=harness();h.activate();
 verify(h.judge('correct',21000),'rowTimeout');A.equal(h.snap().correctCount,0);A.equal(h.snap().questions[0].answers.length,1);
 A.equal(h.snap().questions[0].answers[0].kind,'rowTimeout');
 const r=h.tick(350000,{pendingInput:'x'});verify(r,'finished');A.equal(r.reason,'timeUp');A.equal(h.snap().terminal.elapsedMs,300000);
});
test('all-correct clear and result freeze, no-miss counts and previous maximum tracked separately',()=>{
 const prev={phase:{current:2,max:3},material:{current:8,max:11}},h=harness(cfg(3,45),prev);h.activate();
 verify(h.judge('correct',2000),'correct');verify(h.judge('correct',3000),'correct');verify(h.judge('correct',4000),'finished');
 const s=h.snap();A.equal(s.terminal.reason,'clear');A.equal(s.terminal.perfect,true);A.equal(s.terminal.noMistakeQuestionCount,3);A.equal(s.terminal.elapsedMs,3000);
 A.deepEqual(s.terminal.streaks,{phase:{current:5,max:5},material:{current:11,max:11}});A.deepEqual(s.terminal.questions.map(x=>x.finalCorrect),[true,true,true]);
 h.snap().terminal.questions[0].answers=[];A.equal(h.snap().terminal.questions[0].answers.length,1);
 verify(h.r.completeEnd(h.token()),'result');A.deepEqual(h.snap().terminal,s.terminal);A.equal(h.r.stop(h.token(),'CONFLICT').ok,false);
});
test('clear with an incorrect and timed-out question correctly counts no-miss questions',()=>{
 const h=harness(cfg(3,45));h.activate();verify(h.judge('incorrect',2000),'incorrect');
 verify(h.judge('correct',3000),'correct');verify(h.tick(48000),'rowTimeout');verify(h.judge('correct',49000),'correct');
 verify(h.judge('correct',50000),'finished');const t=h.snap().terminal;
 A.equal(t.clear,true);A.equal(t.perfect,false);A.equal(t.noMistakeQuestionCount,1);A.equal(t.incorrectCount,1);A.equal(t.rowTimeoutCount,1);
});
test('confirmation continues timer, cancel does not reset current row',()=>{
 const h=harness();h.activate();verify(h.r.openInterrupt({token:h.token(),at:10000}),'confirming');
 const deadline=h.snap().rowDeadline;A.equal(deadline,21000);
 A.equal(h.r.judge({token:h.token(),rowEpoch:h.epoch(),at:11000,verdict:'correct'}).ok,false);
 verify(h.r.cancelInterrupt({token:h.token(),at:13000}),'active');A.equal(h.snap().rowDeadline,deadline);
 verify(h.r.openInterrupt({token:h.token(),at:14000}),'confirming');h.time(21000);verify(h.r.tick({token:h.token(),rowEpoch:h.epoch(),pendingInput:'keep'}),'rowTimeout');
 A.equal(h.snap().state,'confirming');A.equal(h.snap().tp,2);A.equal(h.snap().rowDeadline,41000);
 verify(h.r.cancelInterrupt({token:h.token(),at:22000}),'active');A.equal(h.snap().rowDeadline,41000);
});
test('whole limit and TP loss during confirmation take formal priority over interrupt',()=>{
 const a=harness();a.activate();verify(a.r.openInterrupt({token:a.token(),at:10000}),'confirming');
 const t=a.r.confirmInterrupt({token:a.token(),at:301000,pendingInput:'x'});verify(t,'finished');A.equal(t.reason,'timeUp');
 const b=harness();b.activate();verify(b.tick(21000),'rowTimeout');verify(b.tick(41000),'rowTimeout');
 verify(b.r.openInterrupt({token:b.token(),at:50000}),'confirming');const r=b.r.confirmInterrupt({token:b.token(),at:61000});
 verify(r,'finished');A.equal(r.reason,'rowTimeoutLimit');
});
test('voluntary interruption zeroes two current streaks only, previous maxima not overwritten',()=>{
 const prev={phase:{current:3,max:3},material:{current:5,max:5}},h=harness(cfg(6,45),prev);h.activate();
 verify(h.judge('correct',2000),'correct');A.deepEqual(h.snap().streaks,{phase:{current:4,max:4},material:{current:6,max:6}});
 verify(h.r.openInterrupt({token:h.token(),at:3000}),'confirming');
 verify(h.r.confirmInterrupt({token:h.token(),at:4000}),'interrupted');
 A.deepEqual(h.snap().terminal.streaks,{phase:{current:0,max:3},material:{current:0,max:5}});A.equal(h.snap().terminal.formal,false);
 A.equal(h.r.completeEnd(h.token()).ok,false);A.equal(h.r.confirmInterrupt({token:h.token(),at:5000}).ok,false);
 const old=h.token();verify(h.r.returnBefore(old),'before');A.equal(h.begin(),old+1);A.equal(h.r.tick({token:old,rowEpoch:1,at:400000}).ok,false);
});
test('displayed-only vs judged empty vs timeout vs unsubmitted timeup reflect actual started questions',()=>{
 const h=harness(cfg(4,30));h.activate();
 verify(h.judge('ignored',2000,{input:''}),'ignored');A.equal(h.snap().questions[0].started,true);
 verify(h.judge('correct',3000),'correct');verify(h.tick(33000,{pendingInput:''}),'rowTimeout');
 verify(h.judge('correct',34000),'correct');verify(h.tick(301000,{pendingInput:'unfinished'}),'finished');
 const q=h.snap().terminal.questions;
 A.deepEqual(q.map(x=>x.started),[true,true,true,false]);A.equal(q[2].unsubmittedAtTimeUp,true);A.equal(q[3].answers.length,0);
 const a=harness();a.activate();verify(a.tick(301000,{pendingInput:''}),'finished');A.equal(a.snap().terminal.questions[0].started,false);
});
test('safe stop active/confirming/ending restores original streaks and discards unsaved result; old/result tokens rejected',()=>{
 for(const mode of ['active','confirming','ending']){
  const prev={phase:{current:2,max:2},material:{current:3,max:3}},h=harness(cfg(3,20),prev);h.activate();
  verify(h.judge('correct',2000),'correct');
  if(mode==='confirming')verify(h.r.openInterrupt({token:h.token(),at:3000}),'confirming');
  if(mode==='ending')verify(h.tick(301000),'finished');
  A.equal(h.r.stop(h.token()+1,'CONFLICT').ok,false);verify(h.r.stop(h.token(),'CONFLICT'),'stopped');
  const s=h.snap();A.equal(s.terminal,null);A.equal(s.stopCode,'CONFLICT');A.deepEqual(s.streaks,prev);A.equal(s.startedAt,null);A.equal(s.correctCount,0);A.deepEqual(s.questions,[]);
  A.equal(h.r.completeEnd(h.token()).ok,false);A.equal(h.r.stop(h.token(),'CONFLICT').ok,false);
 }
});
test('invalid config, stale row/token, nonmonotonic clock and invalid verdict cannot mutate results',()=>{
 const h=harness();A.equal(h.r.begin({phase:'middle',examConfig:cfg()}).ok,false);A.equal(h.r.begin({phase:'early',examConfig:{...cfg(),tpLimit:2}}).ok,false);
 h.activate();const old=h.snap();A.equal(h.r.tick({token:h.token(),rowEpoch:h.epoch(),at:999}).ok,false);A.deepEqual(h.snap(),old);
 A.equal(h.r.firstRendered(h.token(),1000).ok,false);A.deepEqual(h.snap(),old);
 A.equal(h.r.tick({token:h.token(),at:301000}).ok,false);A.deepEqual(h.snap(),old);
 A.equal(h.r.judge({token:h.token(),rowEpoch:h.epoch(),at:1000,verdict:'bad'}).ok,false);A.deepEqual(h.snap(),old);
 A.equal(h.r.judge({token:h.token(),rowEpoch:h.epoch(),at:1000,verdict:{result:'correct',stage:-1}}).ok,false);A.deepEqual(h.snap(),old);
});

test('formal non-clear keeps attained maximum while whole timeup breaks both current streaks',()=>{
 const h=harness(cfg(6,45),{phase:{current:4,max:4},material:{current:8,max:8}});h.activate();
 verify(h.judge('correct',2000),'correct');verify(h.judge('correct',3000),'correct');
 verify(h.tick(301000),'finished');
 A.deepEqual(h.snap().terminal.streaks,{phase:{current:0,max:6},material:{current:0,max:10}});
 A.equal(h.snap().terminal.correctCount,2);A.equal(h.snap().terminal.perfect,false);
});

test('safe integer streak boundary stops before overflow and preserves original streaks',()=>{
 const M=Number.MAX_SAFE_INTEGER;
 for(const prev of [
  {phase:{current:M,max:M},material:{current:0,max:1}},
  {phase:{current:0,max:1},material:{current:M,max:M}},
  {phase:{current:M,max:M},material:{current:M,max:M}}
 ]){
  const h=harness(cfg(3,20),prev);h.activate();
  verify(h.judge('correct',2000),'stopped');
  const s=h.snap();A.equal(s.stopCode,'INTERNAL');A.equal(s.terminal,null);A.equal(s.correctCount,0);
  A.deepEqual(s.streaks,prev);A.equal(h.r.completeEnd(h.token()).ok,false);
  A.equal(h.judge('correct',3000).event,'stale');
 }
 const prev={phase:{current:M-1,max:M},material:{current:0,max:1}},h=harness(cfg(3,20),prev);h.activate();
 verify(h.judge('correct',2000),'correct');A.equal(h.snap().streaks.phase.current,M);
 verify(h.judge('correct',3000),'stopped');A.deepEqual(h.snap().streaks,prev);A.equal(h.snap().terminal,null);
 // A legitimate earlier error resets the streak so a subsequent correct can be safe.
 const q=harness(cfg(3,20),{phase:{current:M,max:M},material:{current:M,max:M}});q.activate();
 verify(q.judge('incorrect',2000),'incorrect');verify(q.judge('correct',3000),'correct');
 A.equal(q.snap().streaks.phase.current,1);A.equal(q.snap().streaks.phase.max,M);
});
