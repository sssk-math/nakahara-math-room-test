import {generationInterface as a,generateRound,generateExam,exerciseDiagnostics,resetGenerationCacheForTests} from '../src/generation-interface.js';
import {buildNumeric} from '../src/numeric.js';
import {WorkBudget,SearchLimit} from '../src/common.js';
import {makeValidator} from './html-generation-validator.js';
const check=(v,msg)=>{if(!v)throw Error(msg)};
export function runInterfaceTests(){
 const v=makeValidator(a), start=performance.now(), summary={rounds:[],exams:[],failures:[],seeded:true};
 const baseline=[], examBaseline=[];
 const memory=()=>typeof process!=='undefined'&&process.memoryUsage?{heapUsed:process.memoryUsage().heapUsed,rss:process.memoryUsage().rss}:performance.memory?{heapUsed:performance.memory.usedJSHeapSize,heapTotal:performance.memory.totalJSHeapSize,heapLimit:performance.memory.jsHeapSizeLimit}:null;
 summary.memoryMethod=typeof process!=='undefined'?'Node process memoryUsage, GC inclusive':'Chromium JS heap (performance.memory, GC inclusive; not OS RSS)';
 summary.memoryStart=memory();
 for(let n=1;n<=5;n++){
   const memoryBefore=memory(), t=performance.now(),r=generateRound({roundNumber:n,memberId:'9999',memberName:'A'});
   const keys=v(r,100,false,n);check(new Set(keys).size===100,'practice duplicate');
   check(keys.every(Boolean),'empty key');
   const bytes=JSON.stringify(r);
   baseline.push(bytes);
   summary.rounds.push({n,count:keys.length,ms:performance.now()-t,memoryBefore,memoryAfter:memory()});
   r.questions[r.questionOrder[0]].answer='invalid';
   check(JSON.stringify(generateRound({roundNumber:n,memberId:'1234',memberName:'B'}))===bytes,'caller mutated cached data');
 }
 resetGenerationCacheForTests();
 const coldT=performance.now(); check(JSON.stringify(generateRound({roundNumber:5}))===baseline[4],'cold direct access'); summary.coldDirectStage5={ms:performance.now()-coldT,memory:memory()};
 for(const n of [5,1,3,2,4])check(JSON.stringify(generateRound({roundNumber:n,memberId:'5678'}))===baseline[n-1],'order changed stage '+n);
 let previous;
 for(let i=0;i<12;i++){
   const memoryBefore=memory(), t=performance.now(),exam=generateExam({seed:'contract-'+i,previousQuestionIds:previous});
   const keys=v(exam,10,true);
   check(new Set(keys).size===10,'exam duplicate');
   check(JSON.stringify(exam)===JSON.stringify(generateExam({seed:'contract-'+i,previousQuestionIds:previous})),'exam seed reproducibility');
   examBaseline.push(JSON.stringify(exam));
   summary.exams.push({i,count:10,ms:performance.now()-t,memoryBefore,memoryAfter:memory(),overlap:previous?keys.filter(k=>previous.includes(k)).length:0});
   previous=keys;
 }
 // Public runtime entry with no explicit seed: independent exam entropy.
 const randomSignatures=new Set();
 let randomPrior;
 for(let i=0;i<12;i++){
   const x=generateExam({previousQuestionIds:randomPrior});
   const ids=v(x,10,true);
   randomSignatures.add(JSON.stringify(ids));
   randomPrior=ids;
 }
 check(randomSignatures.size===12,'runtime exam seed not varying');
 summary.randomRuntimeUnique=randomSignatures.size;
 const historical=generateExam({seed:'history-schema',previousQuestionIds:previous});
 const viaRecord=generateExam({seed:'history-schema',previousExam:{questionIdentities:previous}});
 check(JSON.stringify(historical)===JSON.stringify(viaRecord),'full prior identifiers not forwarded');
 const old=generateExam({seed:'old-record',previousExam:{questions:[]}});
 check(JSON.stringify(old)===JSON.stringify(generateExam({seed:'old-record'})),'legacy record compatibility');
 summary.previousIdentitySchema=true;
 const r=generateRound({roundNumber:1});
 for(const [name,mut] of [['short',x=>x.questionOrder.pop()],['invalid',x=>x.questions[x.questionOrder[0]].answer='invalid'],['wrong version',x=>x.generationVersion=2]]){
   const x=JSON.parse(JSON.stringify(r));mut(x);let rejected=false;
   try{v(x,100,false,1)}catch{rejected=true}
   check(rejected,'invalid set not rejected: '+name);summary.failures.push(name);
 }
 for(const n of [0,6,null,1.5]){let rejected=false;try{generateRound({roundNumber:n})}catch{rejected=true}check(rejected,'invalid stage accepted');}
 // Actual finite-domain failures, not just deliberately malformed result objects.
 const row={id:0,types:'TT',signs:'++',block:1,index:1,red:0};
 for(const [name,quota,budget] of [['impossible-integer-TT',[[[1,0,0],0]],new WorkBudget(500000)],['real-exact-budget-zero',[[[0,1,0],0]],new WorkBudget(0)]]){
   let failure;try{buildNumeric([row],{stage:1,seed:'real-failure-'+name,quotaOverride:quota,immutable:new Map(),budget});}catch(e){failure=e;}
   check(failure,'generation returned partial/impossible set: '+name);
   if(name==='real-exact-budget-zero')check(failure instanceof SearchLimit||failure.name==='SearchLimit','wrong cap failure: '+failure);
   summary.failures.push(name);
 }
 summary.memoryEnd=memory();summary.ms=performance.now()-start;return {summary,baseline,examBaseline};
}
