'use strict';
// Independent approved data/route oracle from Stage9. No source generator
// helper is used. Every comparison calls the actual common engine/adapter.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=process.cwd(),E=require(path.join(root,'mathlab/mathlab_engine.js')),M=require(path.join(root,'mathlab/122101_mathlab.js')),J=require(path.join(root,'mathlab/mathlab_judgment.js'));
const z=require('node:zlib'),read=(f)=>f.endsWith('.gz')?z.gunzipSync(fs.readFileSync(f)).toString('utf8'):fs.readFileSync(f,'utf8');
const fixture=JSON.parse(read(process.env.FIXTURES||path.join(__dirname,'122101-approved-fixtures.json.gz')));
const norm=s=>s==null?null:s.replaceAll('−','-').replaceAll('＋','+'),hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const report={checks:{},errors:[],generationVersion:M.metadata.generationVersion};
function check(k,ok,detail){report.checks[k]=(report.checks[k]||0)+1;if(!ok&&report.errors.length<100)report.errors.push({k,detail});if(!ok)report.failures=(report.failures||0)+1;}
function indep(ast,v){switch(ast.kind){case 'integer':return [0,+ast.digits];case 'variable':A.equal(ast.name,v);return [1,0];case 'unary':A.equal(ast.op,'-');return indep(ast.child,v).map(x=>-x);case 'group':return indep(ast.child,v);case 'binary':{let l=indep(ast.left,v),r=indep(ast.right,v);if(ast.op==='+')return [l[0]+r[0],l[1]+r[1]];if(ast.op==='-')return [l[0]-r[0],l[1]-r[1]];A.equal(ast.op,'*');A.equal(l[0]*r[0],0);return [l[0]*r[1]+r[0]*l[1],l[1]*r[1]];}default:throw Error(ast.kind)}}
function terms(ast,v){const a=[];function walk(n,s){if(n.kind==='binary'&&['+','-'].includes(n.op)){walk(n.left,s);walk(n.right,n.op==='-'?-s:s);return;}const [m,k]=indep(n,v);A.ok((m!==0)!==(k!==0));a.push([m?'M':'N',s*(m||k)]);}walk(ast,1);return a;}
const makeCtx=(q,row={})=>({question:q,mode:'practice',roundNumber:Math.ceil(q.number/100),phase:null,input:row.input??'',acceptedSteps:row.history||[],acceptedStageSteps:(row.history||[]).map((input,i)=>({input,stage:row.phase===1?1:row.history.length===1?2:i+1})),answerHistory:[],reachedStage:row.phase||0,currentStage:(row.phase||0)+1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:row.forced??null});
function result(v){if(v.result==='intermediate')return 'step'+v.stage;if(v.result==='incorrect')return v.reason==='mathMismatch'?'math_error':v.reason==='syntax'?'syntax':'format_error';return v.result;}
(async()=>{
const actual=[],sets=[];for(let phase=1;phase<=5;phase++){
 const req={material:'122101',mode:'practice',phase,seed:E.practiceSeed(M.metadata,phase),count:100,previous:actual.slice()};
 const x=await E.execute(req,M),y=await E.execute(req,M);A.ok(x.ok,JSON.stringify(x));A.deepEqual(x,y);sets.push(x.set);
 for(const q of x.set.questions){const f=fixture[q.number-1];check('approved_problem_and_order',q.number===f.number&&M.getQuestionLabel(q)===norm(f.question),q.number);check('independent_exact_answer',JSON.stringify(indep(q.expression,q.variable))===JSON.stringify(f.value)&&JSON.stringify([q.answer.coefficient[0],q.answer.constant[0]])===JSON.stringify(f.value),q.number);actual.push(q);}
 // Fixed approved question cannot be changed or replaced even with another valid question.
 const changed=structuredClone(x.set);changed.questions[0].number++;check('validator_negative_number',M.validate(req,changed).ok===false,phase);
 const answer=structuredClone(x.set);answer.questions[0].answer.coefficient[0]++;check('validator_negative_answer',M.validate(req,answer).ok===false,phase);
 if(phase>1){const wrong=structuredClone(req);wrong.previous[0].number++;check('validator_bad_history',M.validate(wrong,x.set).ok===false,phase);}
}
const keys=actual.map(q=>JSON.stringify(terms(q.expression,q.variable).sort((a,b)=>a[0].localeCompare(b[0])||a[1]-b[1])));
for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)check('124750_pair_independent',keys[i]!==keys[j],[i+1,j+1]);
report.stageDigests=sets.map(hash);report.allQuestionsSha=hash(actual);report.termCounts=actual.reduce((o,q)=>{let n=terms(q.expression,q.variable).length;o[n]=(o[n]||0)+1;return o},{});
// Optional exhaustive independent Stage9 state/format oracle (same 104731 test vectors).
if(process.env.PATH_FIXTURES){for(const line of read(process.env.PATH_FIXTURES).trimEnd().split('\n')){const row=JSON.parse(line),q=actual[row.number-1],ctx=makeCtx(q,row);const v=result(E.judgeInput(ctx,M));check('exhaustive_actual_vs_independent',v===row.expected,{...row,got:v});}}
for(const q of actual){const f=fixture[q.number-1],direct=makeCtx(q,{input:norm(f.answer)});check('direct_correct',result(E.judgeInput(direct,M))==='correct',q.number);
 const badInputs=['+','()',`999${q.variable}`,'+'+norm(f.answer),'('+norm(f.answer)+')',norm(f.answer)+'+0'];
 for(const input of badInputs)check('invalid_rejection',result(E.judgeInput(makeCtx(q,{input}),M))!=='correct',{q:q.number,input});
 const stageForms=[];if(f.step1)stageForms.push([1,f.step1]);if(f.optional_step1)stageForms.push([1,f.optional_step1]);for(const s of f.step2_forms)stageForms.push([2,s]);
 for(const [stage,form] of stageForms){const input=norm(form);check('unforced_step',result(E.judgeInput(makeCtx(q,{input}),M))==='step'+stage,{q:q.number,input});check('unforced_skip_final',result(E.judgeInput(makeCtx(q,{input:norm(f.answer),phase:stage,history:[input]}),M))==='correct',q.number);}
 if(f.optional_group)check('ordered_group_only_after_optional_accepted',result(E.judgeInput(makeCtx(q,{input:norm(f.optional_group),phase:1,history:[norm(f.optional_step1)]}),M))==='step2',q.number);
 // Actual common controller: two distinct incorrect inputs, repeated
 // same input ignored, required model retained, bypass pending, explicit
 // manual intermediate releases force (without notebook autofill).
 const attempt=J.create({adapter:M,question:q,mode:'practice',roundNumber:Math.ceil(q.number/100),token:'stage9'});
 const submit=input=>{const p=attempt.begin(input,'stage9');A.ok(p.ok,JSON.stringify(p));return attempt.finish(p,{saved:true,token:'stage9'});};
 const first=submit('999'+q.variable),sameWrong=submit('999'+q.variable),second=submit('998'+q.variable);
 check('first_wrong_count',first.result==='incorrect'&&first.state.materialIncorrectCount===1,q.number);
 check('repeat_wrong_ignored',sameWrong.result==='ignored'&&sameWrong.state.materialIncorrectCount===1,q.number);
 const target=f.forced_targets[0]??null;check('force_target',second.state.forceTarget===target,{q:q.number,target,actual:second.state.forceTarget});
 if(target!==null){
  const want=norm(target===1?f.step1:f.step2),model=second.state.forcedModel?.input;
  check('forced_model_exact',model===want,{q:q.number,model,want});
  const skipped=submit(norm(f.answer));check('forced_final_pending',skipped.result==='pending'&&skipped.state.materialIncorrectCount===2&&skipped.state.forceTarget===target,q.number);
  const third=submit('997'+q.variable);check('force_model_retained',third.state.forcedModel?.input===model,q.number);
  const manual=submit(model);check('manual_required_stage_releases',manual.result==='intermediate'&&manual.state.forceTarget===null,q.number);
 }else check('unnecessary_force_absent',second.state.forcedModel===null,q.number);
 const end=submit(norm(f.answer));check('remaining_optional_final',end.result==='correct',q.number);
}
const out=process.env.AUDIT_OUT||'evidence/approved-product-audit.json';fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,errors:report.errors.slice(0,5)}));if(report.failures)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
