'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),copy=x=>JSON.parse(JSON.stringify(x));
const components=process.argv.includes('--components');
const G=components?require('../stage48-gen/work/generator.js')(require('../stage47-root/repo/mathlab/mathlab_engine.js'),require('../stage47-root/repo/mathlab/mathlab_linear.js')):require('../mathlab/122202_mathlab.js');
const V=components?require('./validator.js')():G;
const makeR=(mode,phase,previous=[])=>({material:'122202',mode,phase,count:mode==='practice'?100:phase==='early'?8:6,seed:mode==='practice'?'mathlab:122202:1:'+phase+':practice':'122202-negative-'+phase,previous});
const base=makeR('practice',1),candidate=G.generate(base),early=makeR('exam','early'),exam=G.generate(early),results=[];
function record(name,r,s,fn,code){r=copy(r);s=copy(s);fn(r,s);const out=V.validate(r,s);results.push({name,expected:code,codes:out.errors.map(e=>e.code),ok:!out.ok&&out.errors.some(e=>e.code===code)})}
function p(name,fn,code){record(name,base,candidate,fn,code)}
function e(name,fn,code){record(name,early,exam,fn,code)}
let previous=[],positive=0,history=[];
for(let st=1;st<=5;st++){const r=makeR('practice',st,previous),s=G.generate(r),v=V.validate(r,s);assert(v.ok,JSON.stringify(v.errors));positive+=100;history.push([r,s]);previous=[...previous,...s.questions]}
for(const ph of ['early','middle','late']){const r=makeR('exam',ph),s=G.generate(r);assert(V.validate(r,s).ok);positive+=s.questions.length}
const n=(d)=>({kind:'integer',digits:String(d)}),v={kind:'variable',name:'x'},u=child=>({kind:'unary',op:'-',child}),g=child=>({kind:'group',child}),b=(op,left,right,multiplicationStyle)=>({kind:'binary',op,left,right,...(multiplicationStyle?{multiplicationStyle}:{})});
const firstGroup=s=>s.questions[0].expression.right.child;
p('wrong id',(r,s)=>s.questions[0].id='27','ID');
p('fake attrs',(r,s)=>s.questions[0].attrs.x=1,'ATTR');
p('incorrect final coefficient',(r,s)=>s.questions[0].answer.coefficient[0]++,'ANSWER');
p('incorrect constant',(r,s)=>s.questions[0].answer.constant[0]++,'ANSWER');
p('unreduced answer pair',(r,s)=>s.questions[0].answer.coefficient=s.questions[0].answer.coefficient.map(v=>v*2),'ANSWER');
p('wrong answer letter',(r,s)=>s.questions[0].answer.variable='a','ANSWER');
p('wrong source variable',(r,s)=>s.questions[0].variable='z','QUESTION');
p('wrong ordinal',(r,s)=>s.questions[0].number=2,'QUESTION');
p('noncanonical seed',(r,s)=>{r.seed='x';s.seed='x'},'SEED');
p('unknown phase',(r,s)=>r.phase=7,'ENVELOPE');
p('material mismatch',(r,s)=>s.material='122201','ENVELOPE');
p('version mismatch',(r,s)=>s.generationVersion=99,'ENVELOPE');
p('problemSet mismatch',(r,s)=>s.problemSetId='fake','ENVELOPE');
p('wrong history size',(r,s)=>r.previous.push(s.questions[0]),'HISTORY');
p('sparse questions',(r,s)=>delete s.questions[1],'ENVELOPE');
p('missing question',(r,s)=>s.questions.pop(),'ENVELOPE');
p('fake proper count',(r,s)=>s.plan.properCount++,'PLAN');
p('fake reduce count',(r,s)=>s.plan.reduceCount++,'PLAN');
p('missing fraction counter',(r,s)=>delete s.plan.fractionCount,'PLAN');
p('outer zero',(r,s)=>s.questions[0].expression.left=n(0),'RAW-INTEGER');
p('outer one',(r,s)=>s.questions[0].expression.left=n(1),'RAW-RANGE');
p('outer above cap',(r,s)=>s.questions[0].expression.left=n(6),'RAW-RANGE');
p('explicit written coefficient 1',(r,s)=>firstGroup(s).left=b('*',n(1),v,'implicit'),'RAW-MONOMIAL');
p('wrong variable in source',(r,s)=>firstGroup(s).left={kind:'variable',name:'a'},'RAW-INTEGER');
p('coefficient above cap',(r,s)=>firstGroup(s).left=b('*',n(10),v,'implicit'),'RAW-RANGE');
p('constant above cap',(r,s)=>firstGroup(s).right=n(10),'RAW-RANGE');
p('same kinds in group',(r,s)=>{firstGroup(s).left=n(2);firstGroup(s).right=n(3)},'RAW-GROUP');
p('nested group',(r,s)=>firstGroup(s).left=g(v),'RAW-INTEGER');
p('outer fraction',(r,s)=>s.questions[0].expression.left={kind:'fraction',numerator:n(1),denominator:n(2)},'RAW-INTEGER');
p('outer decimal',(r,s)=>s.questions[0].expression.left={kind:'decimal',whole:'1',fractional:'5'},'RAW-INTEGER');
p('division scalar by group',(r,s)=>{s.questions[0].expression.op='/';delete s.questions[0].expression.multiplicationStyle}, 'RAW-GROUP');
p('duplicate corrected ordinal',(r,s)=>{s.questions[1]=copy(s.questions[0]);s.questions[1].number=2},'P-DUP');
p('S1 basic block reordered',(r,s)=>{[s.questions[0],s.questions[99]]=[s.questions[99],s.questions[0]];s.questions[0].number=1;s.questions[99].number=100},'P-S1-BLOCK');
record('S2 wrong earlier history ordinal',history[1][0],history[1][1],(r,s)=>r.previous[0].number=2,'QUESTION');
record('S2 cross-stage history contains invalid attrs',history[1][0],history[1][1],(r,s)=>r.previous[0].attrs.x=2,'ATTR');
e('exam reverse blocks',(r,s)=>s.questions.reverse().forEach((q,i)=>q.number=i+1),'E-ORDER');
e('exam duplicate ID',(r,s)=>{s.questions[1]=copy(s.questions[0]);s.questions[1].number=2},'E-ID');
e('exam duplicate key',(r,s)=>{s.questions[1]=copy(s.questions[0]);s.questions[1].number=2},'E-DUP');
e('exam fake plan reduction',(r,s)=>s.plan.reduceCount+=1,'PLAN');
e('prior exam wrong size',(r,s)=>r.previous.push(s.questions[0]),'HISTORY');
e('exam prior allowed attempt with same keys',(r,s)=>{r.previous=copy(s.questions);s.plan.properCount++},'PLAN');
// An exact identical prior exam remains an effort target, never a hard rejection.
const rr={...early,previous:copy(exam.questions)},overlap=V.validate(rr,exam);assert(overlap.ok&&overlap.metrics.previousOverlap===8);
const out={positive,historyOverlapEffort:8,passed:results.filter(x=>x.ok).length,total:results.length,results};
console.log(JSON.stringify(out,null,2));if(out.passed!==out.total)process.exitCode=1;
