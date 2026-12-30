'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const repo=path.resolve(process.env.MATHLAB_ROOT||path.join(__dirname,'../mathlab')),L=require(repo+'/mathlab_linear.js'),J=require(repo+'/122202_mathlab.js'),E=require(repo+'/mathlab_engine.js'),New=require(repo+'/mathlab_judgment.js'),Merged=New;
const rows=[],T=(name,f)=>{try{const detail=f();rows.push({name,pass:true,detail});}catch(e){rows.push({name,pass:false,error:e.stack});console.error('FAIL',name,e.message)}};
function question(src,id=0,v='x'){const expression=L.parseInput(src,v);return{type:'linear',number:1,id:String(id),variable:v,expression,answer:L.evaluate(expression,v),attrs:{}}}
function context(src,extra={}){return{question:typeof src==='string'?question(src):src,input:'',mode:'practice',phase:null,roundNumber:1,reachedStage:0,currentStage:1,forceTarget:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0,...extra}}
function check(src,input,expected,extra={}){const r=J.judgeInput(context(src,{input,...extra}));A.equal(r.result,expected);return r}
let formal17=[
 ['(-3)(2x-5)','(-3)×2x-(-3)×5','intermediate'],['(-3)(2x-5)','(-3)×2x+(-3)×(-5)','intermediate'],['(-3)(2x-5)','(-3×2)x-(-3)×5','incorrect'],['(-3)(2x-5)','-(3×2)x+3×5','incorrect'],
 ['(6x-9)÷(-4)','6x÷(-4)-9÷(-4)','intermediate'],['(6x-9)÷(-4)','6x÷(-4)+(-9)÷(-4)','intermediate'],['(6x-9)÷(-4)','(6÷(-4))x-9÷(-4)','incorrect'],['(6x-9)÷(-4)','-(6x÷4)+9÷4','incorrect'],
 ['(6x-9)÷(-4)','(6)/(-4)x-(9)/(-4)','intermediate'],['(6x-9)÷(-4)','(6)/(-4)x+(-9)/(-4)','intermediate'],['(6x-9)÷(-4)','(-6)/(4)x+(9)/(4)','incorrect'],['(6x-9)÷(-4)','-(6)/(4)x+(9)/(4)','intermediate'],['(6x-9)÷(-4)','-(3)/(2)x+(9)/(4)','correct'],
 ['-(2x-5)','(-1)×2x-(-1)×5','intermediate'],['-(2x-5)','(-1)×2x+(-1)×(-5)','intermediate'],['-(2x-5)','-2x-(-5)','incorrect'],['-(2x-5)','-2x+5','correct']];
for(const [i,r] of formal17.entries())T('canonical approved table '+(i+1),()=>check(...r));
let final17=[
 ['3(2x-5)','+6x-15','leadingPlus'],['-( -x-3)','1x+3','coefficientOne'],['-(x-3)','-1x+3','coefficientOne'],
 ['3(2x-5)','6x+(-15)','unnecessaryParentheses'],['3(2x+5)','6x+(+15)','unnecessaryParentheses'],['(-3)(2x-5)','(-6)x+15','unnecessaryParentheses'],['3(2x-5)','(6x-15)','unnecessaryParentheses'],
 ['(6x-9)÷4','(6)/(4)x-(9)/(4)','intermediate'], // valid II, not final
 ['(6x-9)÷(-4)','(-3)/(2)x+(9)/(4)','fractionSign'],['(6x-9)÷(-4)','(3)/(-2)x+(9)/(4)','fractionSign'],['(6x-9)÷4','(3x)/(2)-(9)/(4)','variableInNumerator'],
 ['(6x-9)÷4','1 1/2 x-9/4','format'],['(6x-9)÷4','1.5x-2.25','fractionOrInteger'],['(6x-9)÷3','(2)/(1)x-(3)/(1)','intermediate'], // proper division stage II, not final
 ['(6x-9)÷4','(3)/(2)x+(-(9)/(4))','unnecessaryParentheses'],
 ['(2x-3)÷4','(1)/(2)x-(3)/(4)','correct'],
 ['3(2x-5)','-15+6x','termOrder']];
for(const [i,[src,input,expected]] of final17.entries())T('final notation '+(i+1),()=>{const r=J.judgeInput(context(src,{input,roundNumber:2}));if(['intermediate','correct'].includes(expected))A.equal(r.result,expected);else {A.equal(r.result,'incorrect');A.equal(r.reason,expected)}return r});
const special=[
 ['both integer raw II','(6x-9)÷3','(6)/(3)x-(9)/(3)','intermediate',{}],
 ['both integer direct pending','(6x-9)÷3','2x-3','pending',{}],
 ['both integer direct drill','(6x-9)÷3','2x-3','correct',{roundNumber:2}],
 ['both integer II reached','(6x-9)÷3','2x-3','correct',{reachedStage:2,acceptedSteps:['(6)/(3)x-(9)/(3)']}],
 ['mixed coeff integer','(6x+5)÷3','2x+(5)/(3)','correct',{}],
 ['mixed const integer','(5x+6)÷3','(5)/(3)x+2','correct',{}],
 ['negative direct','-(x+3)','-x-3','correct',{}],
 ['optional phase no hints','(6x-9)÷3','2x-3','correct',{mode:'exam',phase:'early',roundNumber:null,forceTarget:2}],
 ['actual wrong sign','(-3)(2x-5)','6x+15','incorrect',{}],
 ['same expression','(-3)(2x-5)','(-3)(2x-5)','incorrect',{}],
 ['blank','(-3)(2x-5)','','ignored',{}],
 ['const first orig retained','3(-5+2x)','-3×5+3×2x','intermediate',{}],
 ['const to variable','3(-5+2x)','3×2x-3×5','intermediate',{}],
 ['variable to const fail','3(2x-5)','-3×5+3×2x','incorrect',{}],
 ['const first final okay','3(-5+2x)','-15+6x','correct',{roundNumber:2}],
 ['MN chosen reverse intermediate forbidden','( -9+6x)÷(-4)','-(9)/(-4)+(6)/(-4)x','incorrect',{reachedStage:1,acceptedSteps:['6x÷(-4)-9÷(-4)']}],
 ['no rewind II->I','(6x-9)÷(-4)','6x÷(-4)-9÷(-4)','incorrect',{reachedStage:2,acceptedSteps:['(6)/(-4)x-(9)/(-4)']}],
 ['no repeat II raw','(6x-9)÷(-4)','(6)/(-4)x-(9)/(-4)','incorrect',{reachedStage:2,acceptedSteps:['(6)/(-4)x-(9)/(-4)']}],
 ['I->II accepted','(6x-9)÷(-4)','(6)/(-4)x-(9)/(-4)','intermediate',{reachedStage:1,acceptedSteps:['6x÷(-4)-9÷(-4)'],forceTarget:2}],
 ['II normalizes sign','(6x-9)÷(-4)','-(6)/(4)x+(9)/(4)','intermediate',{reachedStage:2,acceptedSteps:['(6)/(-4)x-(9)/(-4)']}],
 ['II skips to direct simultaneous','(6x-9)÷(-4)','-(3)/(2)x+(9)/(4)','correct',{forceTarget:2}],
 ['II partial reduction not final','(8x-12)÷16','(4)/(8)x-(3)/(4)','intermediate',{reachedStage:2,acceptedSteps:['(8)/(16)x-(12)/(16)']}],
 ['II reverse reduction','(8x-12)÷16','(8)/(16)x-(12)/(16)','incorrect',{reachedStage:2,acceptedSteps:['(4)/(8)x-(3)/(4)']}],
 ['wrong variable','(6x-9)÷3','2y-3','incorrect',{}]
];
for(const [n,s,i,r,c] of special)T(n,()=>check(s,i,r,c));
const m=J.metadata,ad={...J};
const initial=(C,q,mode='practice',over={})=>C.create({adapter:{...ad,...over},question:q,mode,phase:mode==='exam'?'early':null,roundNumber:mode==='practice'?1:null,token:'t'});
const apply=(s,input,saved=true)=>{const p=s.begin(input,'t');A.ok(p.ok,JSON.stringify(p));return s.finish(p,{saved,token:'t'})};
for(const [name,src,input] of [['divII simultaneous','(6x-9)÷(-4)','-(3)/(2)x+(9)/(4)'],['neg I simultaneous','-(2x-5)','-2x+5'],['integer+frac','(6x+5)÷3','2x+(5)/(3)'],['frac+integer','(5x+6)÷3','(5)/(3)x+2']]){
 for(const [v,C] of [['actual common',New]])T(v+' '+name,()=>{let s=initial(C,question(src));apply(s,'0');apply(s,'1');let p=apply(s,input);A.equal(p.result,'correct');A.equal(p.state.locked,true);A.equal(p.state.materialIncorrectCount,2);return p});
}
for(const [v,C] of [['actual common',New]])T(v+' all integer skip and optional I',()=>{let s=initial(C,question('(6x-9)÷3'));apply(s,'0');apply(s,'1');let p=apply(s,'2x-3');A.equal(p.result,'pending');A.equal(p.state.materialIncorrectCount,2);A.equal(p.state.forceTarget,2);p=apply(s,'6x÷3-9÷3');A.equal(p.result,'intermediate');A.equal(p.state.forceTarget,2);p=apply(s,'(6)/(3)x-(9)/(3)');A.equal(p.result,'intermediate');A.equal(p.state.forceTarget,null);p=apply(s,'2x-3');A.equal(p.result,'correct');return p.state;});
T('actual common explicit suppression final-shaped model, single callback, provider data retained',()=>{
 let models=0,decisions=0;
 const q=question('(2x+3)÷5'),s=initial(New,q,'practice',{getForcedModel(c){models++;return J.getForcedModel(c)},isForcedModelFinalAnswer(c,d){decisions++;return J.isForcedModelFinalAnswer(c,d)}});
 const immediate=Object.hasOwn(s.snapshot(),'forcedModel');
 apply(s,'0');let duplicate=apply(s,'0');A.equal(duplicate.result,'ignored');A.equal(duplicate.state.materialIncorrectCount,1);let p=apply(s,'1');A.equal(p.state.forceTarget,2);A.equal(p.model,null);
 if(immediate){A.equal(p.state.forcedModel,null);A.equal(models,1);A.equal(decisions,1);}
 else {A.equal(models,0);apply(s,'2');p=apply(s,'3');A.equal(models,1);A.equal(decisions,1);}
 A.equal(p.model,null);A.equal(p.state.modelShown[2],true);A.equal(p.supportError,undefined);
 p=apply(s,'2');A.equal(p.model,null);A.equal(models,1);A.equal(decisions,1);
 p=apply(s,'(2)/(5)x+(3)/(5)');A.equal(p.result,'correct');A.equal(p.state.locked,true);A.equal(p.state.forceTarget,null);return {immediate,models,decisions,state:p.state};
});
T('actual required model / optional progress and pending',()=>{
 const q=question('(6x-9)÷3'),s=initial(New,q);const immediate=Object.hasOwn(s.snapshot(),'forcedModel');apply(s,'0');let p=apply(s,'1');if(!immediate){apply(s,'2');p=apply(s,'3');}
 A.equal(p.model.stage,2);const model=p.model;
 p=apply(s,'2x-3');A.equal(p.result,'pending');if(immediate)A.deepEqual(p.state.forcedModel,model);
 p=apply(s,'6x÷3-9÷3');A.equal(p.result,'intermediate');A.equal(p.state.forceTarget,2);if(immediate)A.deepEqual(p.state.forcedModel,model);
 p=apply(s,model.input);A.equal(p.result,'intermediate');A.equal(p.state.forceTarget,null);if(immediate)A.equal(p.state.forcedModel,null);
 p=apply(s,'0');A.equal(p.state.forceTarget,'final');A.equal(p.model,null);
 const old=s.snapshot();p=apply(s,'0');A.equal(p.result,'ignored');A.deepEqual(p.state,old);if(immediate)A.equal(p.model,null);return {immediate,state:p.state};
});
for(const C of [New])T('transaction failure preserves prior count '+(C===New?'proposal':'merged'),()=>{
 const q=question('-(2x-5)'),s=initial(C,q);apply(s,'0');const old=s.snapshot(),p=apply(s,'1',false);A.equal(p.code,'SAVE_FAILED');A.deepEqual(s.snapshot(),old);return s.snapshot()
});
T('exam no forced model or feedback leak',()=>{
 for(const C of [New]){let called=0,s=initial(C,question('(6x-9)÷3'),'exam',{getForcedModel(){called++;throw Error('must never call')},isForcedModelFinalAnswer(){called++;throw Error('must never call')}});for(let i=0;i<2;i++){const p=apply(s,i===0?'+2x-3':'2x+(-3)');A.equal(p.state.materialIncorrectCount,i+1);A.equal(p.state.forceTarget,null);A.equal(p.model,null);A.deepEqual(p.judged.feedback,{kind:'notation'});}A.equal(called,0);A.equal(apply(s,'2x-3').result,'correct');}
 return true
});
T('feedback provider malicious malformed rejected; legacy old untouched',()=>{
 const q=question('-(2x-5)'),ctx=context(q,{input:'-2x+5'});
 for(const r of [{result:'correct',stage:2,feedback:{kind:'notation',practiceMessage:'x'}},{result:'incorrect',stage:null,feedback:{kind:'notation'}},{result:'incorrect',stage:null,feedback:{kind:'notation',practiceMessage:'x',html:'<b>'}},{result:'incorrect',stage:null,feedback:{kind:'other',practiceMessage:'x'}}])A.throws(()=>E.judgeInput(ctx,{...ad,judgeInput:()=>r}),/JudgeFeedback/);
 A.throws(()=>E.judgeInput({...ctx,mode:'exam',phase:'early',roundNumber:null},{...ad,judgeInput:()=>({result:'incorrect',stage:null,feedback:{kind:'notation',practiceMessage:'forbidden'}})}),/JudgeFeedback/);
 return true;
});
T('old null model provider fault maintained; callback malformed rejects',()=>{
 const c=context(question('-(2x-5)'),{forceTarget:1,input:''});
 A.throws(()=>E.getForcedModel({...ad,getForcedModel:()=>null},c),/ForcedModel/);
 A.throws(()=>E.forcedModelPresentation({...ad,isForcedModelFinalAnswer:()=>null},c,'test'),/ModelPresentationResult/);
 A.equal(E.forcedModelPresentation({...ad,isForcedModelFinalAnswer:undefined},c,'test'),true);return true;
});
T('negative force barrier legacy/wrong-stage/missing declaration',()=>{
 const q=question('-(2x-5)'),ctx=context(q,{input:'-2x+5',forceTarget:1});
 for(const C of [New]){
 for(const r of [{result:'correct',stage:2},{result:'correct',stage:2,answerStage:2},{result:'correct',stage:0,answerStage:1},{result:'correct',stage:2,answerStage:'final'}])A.equal(C.classify({...ad,judgeInput:()=>r},ctx).result,'pending');
 A.equal(C.classify({...ad,judgeInput:()=>({result:'correct',stage:2,answerStage:1})},ctx,{legacy:true}).result,'pending');
 }return true;
});
// For every previous actual adapter, the generic force barrier must not
// reinterpret a direct final-success result lacking a valid explicit witness.
for(const id of ['112101','112102','112103','112104','112201','112202','112203','112204','122101','122102','122103','122201'])T('previous actual adapter metadata contract '+id,()=>{
 const G=require(repo+'/'+id+'_mathlab.js'),phase=1,q=G.generate({material:id,mode:'practice',phase,count:100,seed:E.practiceSeed(G.metadata,phase),previous:[]}).questions[0];
 const c=context(q,{input:'0',forceTarget:1});
 for(const C of [New])A.equal(C.classify({...G,judgeInput:()=>({result:'correct',stage:2})},c).result,'pending');
 return {id:q.id,type:q.type??'numeric'}
});
// Formal generated products, no test-only judge injection for these cases.
const generated=runGenerated(repo);
const report={scope:'actual formal production file and candidate common; historical reproduction performed separately',source:require('node:crypto').createHash('sha256').update(fs.readFileSync(repo+'/122202_mathlab.js')).digest('hex'),contract:{total:rows.length,passed:rows.filter(x=>x.pass).length,rows},generated};
const oi=process.argv.indexOf('--json');if(oi>=0){const out=process.argv[oi+1];fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2));}
console.log('judge-contract',report.contract.passed,report.contract.total,'generated',generated.passed,generated.total,'coverage',generated.coverage.length,'suppressed',generated.suppressed);
if(rows.some(x=>!x.pass)||generated.total!==generated.passed)process.exitCode=1;

function runGenerated(repo){const crypto=require('node:crypto');
const root=path.resolve(repo),L=require(root+'/mathlab_linear.js'),E=require(root+'/mathlab_engine.js'),M=require(root+'/122202_mathlab.js'),C=require(root+'/mathlab_judgment.js');
const hash=(x)=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),rows=[],sets=[],errors=[];
function context(q,mode='practice',phase=null,roundNumber=1){return{question:q,input:'',mode,phase,roundNumber,reachedStage:0,currentStage:1,forceTarget:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0}}
const abs=n=>Math.abs(n);
function form(n,d,v=''){if(d===1)return (n<0?'-':'')+(v&&abs(n)===1?'':String(abs(n)))+v;return(n<0?'-':'')+'('+abs(n)+')/('+d+')'+v}
function final(q){const a=form(...q.answer.coefficient,q.variable),b=form(...q.answer.constant);return a+(b.startsWith('-')?'':'+')+b}
function apply(s,input,saved=true){const p=s.begin(input,'token');A.ok(p.ok,JSON.stringify(p));const r=s.finish(p,{saved,token:'token'});A.ok(saved?r.ok:!r.ok,JSON.stringify(r));return r}
function test(q,mode,phase){
 const stage=mode==='practice'?phase:1,ctx=context(q,'practice',null,stage),force=M.getForcedStage(ctx);
 A.equal(force,Number(q.id)>=16&&Number(q.id)<24?2:1);
 const answer=final(q),model=M.getForcedModel({...ctx,forceTarget:force}),suppress=M.isForcedModelFinalAnswer({...ctx,forceTarget:force},model);
 A.equal(M.getForcedModel({...ctx,forceTarget:'final'}),answer);
 const forward=M.judgeInput({...ctx,input:model,forceTarget:force});
 A.ok(['correct','intermediate'].includes(forward.result),JSON.stringify({q:L.label(q.expression),model,forward}));
 A.equal(forward.result==='correct',suppress);
 const direct=M.judgeInput({...ctx,input:answer});
 const directAllowed=Number(q.id)>=24||Number(q.id)>=16&&Number(q.id)<24&&(q.answer.coefficient[1]!==1||q.answer.constant[1]!==1)||stage>1;
 // All division mixed & fractional reduced forms allow simultaneous, and
 // both integers require fractionization in S1. Multiplication final skip S1 forbidden.
 A.equal(direct.result,directAllowed?'correct':'pending');
 const ad={...M,getForcedModel(c){calls++;return M.getForcedModel(c)},isForcedModelFinalAnswer(c,v){callback++;return M.isForcedModelFinalAnswer(c,v)}};
 let calls=0,callback=0,s=C.create({adapter:ad,question:q,mode:'practice',phase:null,roundNumber:stage,token:'token'});
 // Wrong 0 fails any nonzero two-term problem.
 const immediate=Object.hasOwn(s.snapshot(),'forcedModel');let r=apply(s,'0');A.equal(r.result,'incorrect');const first=s.snapshot();r=apply(s,'0');A.equal(r.result,'ignored');A.deepEqual(r.state,first);r=apply(s,'1');A.equal(r.state.forceTarget,force);if(!immediate){A.equal(calls,0);apply(s,'2');r=apply(s,'3');}A.equal(calls,1);A.equal(callback,1);
 A.equal(r.model?.input??null,suppress?null:model);if(immediate)A.equal(r.state.forcedModel?.input??null,suppress?null:model);
 const held=r.state.forcedModel;
 r=apply(s,immediate?'2':'4');A.equal(calls,1);A.deepEqual(r.state.forcedModel,held);A.equal(r.state.materialIncorrectCount,immediate?3:5);A.equal(r.state.answerHistory.length,immediate?3:5);const beforeRepeat=s.snapshot();r=apply(s,immediate?'2':'4');A.equal(r.result,'ignored');A.deepEqual(r.state,beforeRepeat);
 r=apply(s,model);A.equal(r.result,forward.result);A.equal(r.state.forceTarget,null);if(immediate)A.equal(r.state.forcedModel,null);
 if(r.result==='intermediate')r=apply(s,answer);
 A.equal(r.result,'correct');A.equal(r.state.locked,true);
 // Actual exam context always allows final direct, no model/hints. Check 3
 // wrong submissions at every generated question, plus final direct acceptance.
 const ec=context(q,'exam',mode==='practice'?'early':phase,null);
 A.equal(M.getNormalHint(ec),null);A.equal(M.getForcedHint(ec),null);A.equal(M.getOperationHint(ec),null);A.equal(M.getForcedModel({...ec,forceTarget:force}),null);
 let y=C.create({adapter:ad,question:q,mode:'exam',phase:ec.phase,roundNumber:null,token:'token'});
 for(let k=0;k<3;k++){const rr=apply(y,String(k));A.equal(rr.state.forceTarget,null);A.equal(rr.model,null);A.equal(rr.state.materialIncorrectCount,k+1);}
 A.equal(apply(y,answer).result,'correct');A.equal(calls,1);A.equal(callback,1);
 return {mode,phase,id:q.id,source:L.label(q.expression),answer,model,suppress,modelResult:forward.result,direct:direct.result,pass:true};
}
function run(req){
 const set=M.generate(req),v=M.validate(req,set);A.ok(v.ok,JSON.stringify(v.errors));sets.push({mode:req.mode,phase:req.phase,count:set.questions.length,sha:hash(set.questions)});
 for(const q of set.questions)try{rows.push(test(q,req.mode,req.phase))}catch(e){errors.push({id:q.id,phase:req.phase,mode:req.mode,q:L.label(q.expression),error:e.stack})}
 return set.questions;
}
let prev=[];for(let n=1;n<=5;n++)prev.push(...run({material:'122202',mode:'practice',phase:n,count:100,seed:E.practiceSeed(M.metadata,n),previous:prev.slice()}));
for(const phase of ['early','middle','late'])for(let i=0;i<2;i++)run({material:'122202',mode:'exam',phase,count:phase==='early'?8:6,seed:'judge-122202-'+phase+'-'+i,previous:[]});
const r={scope:'Product adapter + common integration candidate; official practice seed 500 plus exam 40; no existing records or real UI',artifact:crypto.createHash('sha256').update(fs.readFileSync(root+'/122202_mathlab.js')).digest('hex'),passed:rows.length,total:rows.length+errors.length,sets,coverage:Array.from(new Set(rows.map(r=>r.id))).sort((a,b)=>+a-+b),suppressed:rows.filter(r=>r.suppress).length,rows,errors};
return r;
}
