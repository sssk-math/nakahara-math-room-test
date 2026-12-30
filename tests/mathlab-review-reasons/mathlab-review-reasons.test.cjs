'use strict';
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const product=process.argv[2]||path.join(__dirname,'mathlab_review_reasons.js'),R=require(path.resolve(product));
const out=process.argv[3]||path.join(__dirname,'selftest-results.json'),report={sha256:crypto.createHash('sha256').update(fs.readFileSync(product)).digest('hex'),cases:[]};
const generic={shortLabel:'不正解',facts:['不正解'],advice:'入力した式を見直そう。',codes:[]};
const rule=[
 ['incompleteExpression','式未完成','式が途中で終わっています。'],
 ['unbalancedParenthesis','かっこ不整合','かっこの対応が合っていません。'],
 ['illegalInputSymbol','入力形式','使用できない文字や記号が入力されています。'],
 ['variableMismatch','文字の表記','問題で指定された文字と異なる文字が入力されています。'],
 ['zeroDenominator','分母が0','分母が0になっています。'],
 ['zeroDivisor','0で除算','0で割る式になっています。'],
 ['unsupportedExpression','式の構造','この教材で扱う式の構造ではありません。']
];
function expected(codes){const items=rule.filter(x=>codes.includes(x[0]));return items.length?{shortLabel:items[0][1]+(items.length>1?' 他':''),facts:items.map(x=>x[2]),advice:items[0][0]==='incompleteExpression'?'入力内容を確認しよう。':'入力した式を見直そう。',codes:items.map(x=>x[0])}:generic;}
function tc(name,f){try{const observed=f();report.cases.push({name,pass:true,observed});console.log('PASS '+name)}catch(e){report.cases.push({name,pass:false,error:e.stack||String(e)});console.error('FAIL '+name+' '+e.message)}}
const numeric=Object.freeze({questionType:'numeric',materialId:'112101'}),linear=Object.freeze({questionType:'linear',materialId:'122301',variable:'x'});
const evt=value=>Object.freeze({kind:'judge',result:'incorrect',stage:null,value});
const cases=[
 ['approved unfinished example','−6−',numeric,['incompleteExpression']],
 ['same wrong number neither sign oracle nor correction','5',numeric,[]],
 ['ordinary different wrong answer','−6',numeric,[]],
 ['only unary sign','-',numeric,['incompleteExpression']],
 ['trailing division','5÷',numeric,['incompleteExpression']],
 ['serialized empty denominator','(3)/()',numeric,['incompleteExpression']],
 ['serialized empty numerator','()/(3)',numeric,['incompleteExpression']],
 ['trailing decimal dot','1.',linear,['incompleteExpression']],
 ['unclosed bracket','(1+2',numeric,['unbalancedParenthesis']],
 ['extra closing bracket','1+2)',numeric,['unbalancedParenthesis']],
 ['closing preceding opener',')1(',numeric,['incompleteExpression','unbalancedParenthesis']],
 ['both trailing operator and bracket','(1+',numeric,['incompleteExpression','unbalancedParenthesis']],
 ['same depth not correct order',')(1',numeric,['unbalancedParenthesis']],
 ['valid parenthesis not intrinsically wrong','(4)',numeric,[]],
 ['numeric unsupported letters','x+2',numeric,['illegalInputSymbol']],
 ['unknown symbol','1@2',numeric,['illegalInputSymbol']],
 ['raw HTML not copied','<img src=x onerror=1>',linear,['illegalInputSymbol','variableMismatch']],
 ['linear wrong letter','y',linear,['variableMismatch']],
 ['linear uppercase different actual letter','X',linear,['variableMismatch']],
 ['known specified letter no error diagnosis','x+3',linear,[]],
 ['two independent proofs typed y/0','y/0',linear,['variableMismatch','zeroDenominator']],
 ['typed y/0 plus explicit divide by zero','y/0+5÷0',linear,['variableMismatch','zeroDenominator','zeroDivisor']],
 ['literal zero denominator','(3)/(0)',numeric,['zeroDenominator']],
 ['unreduced zero denominator literal zeros','3/00',numeric,['zeroDenominator']],
 ['constant denominator difference equals zero','3/(2-2)',numeric,['zeroDenominator']],
 ['explicit zero divisor','3÷0',numeric,['zeroDivisor']],
 ['constant divisor difference equals zero','3÷(2-2)',numeric,['zeroDivisor']],
 ['decimal zero divisor','3÷0.0',linear,['zeroDivisor']],
 ['nested denominator 0/2 yields zero','3/(0/2)',numeric,['zeroDenominator']],
 ['nested invalid divisor only inner operation','3/(2÷(1-1))',numeric,['zeroDivisor']],
 ['negative zero divisor','3÷(-0)',numeric,['zeroDivisor']],
 ['zero numerator not zero denominator','0/3',numeric,[]],
 ['nonzero denominator difference','3/(2-1)',numeric,[]],
 ['fraction with decimal divisor exact nonzero','3/(0.1+0.2)',linear,[]],
 ['exact finite decimal cancellation','3/(0.1+0.2-0.3)',linear,['zeroDenominator']],
 ['fraction after positive integer can be legal','(3)/(4)x',linear,[]],
 ['division first then multiplication with letter','3/4x+2',linear,[]],
 ['input uses middle multiplication from serializer','3×(4)',numeric,[]],
 ['linear forbidden nonlinear multiplication','x×x',linear,['unsupportedExpression']],
 ['linear forbidden implicit multiplication','xx',linear,['unsupportedExpression']],
 ['linear variable-containing divisor','3/(x+2)',linear,['unsupportedExpression']],
 ['linear divisor containing cancelling variables','x/(x-x)',linear,['unsupportedExpression']],
 ['linear exact wrong letter plus nonlinear','x×y',linear,['variableMismatch','unsupportedExpression']],
 ['linear unknown variable structural judgment suppressed','x×x',{questionType:'linear'},[]],
 ['linear unknown variable not diagnosed as mismatch','y/0',{questionType:'linear'},['zeroDenominator']],
 ['unknown historical question type no guess','−6−',{},[]],
 ['unknown historical invalid type no guess','y/0',{questionType:'legacy',variable:'x'},[]],
 ['fullwidth normalized operators and digits','５－',numeric,['incompleteExpression']],
 ['fullwidth actual wrong letter zero denominator','ｙ／０',linear,['variableMismatch','zeroDenominator']],
 ['unsupported grammar not guessed malformed reason','2+*3',numeric,[]],
 ['ambiguous adjacent numbers not guessed','1 2',numeric,[]],
 ['do not infer zero fact from globally unparseable input','(1/0)+',numeric,['incompleteExpression']],
 ['incomplete plus wrong symbol both literal facts','6@-',numeric,['incompleteExpression','illegalInputSymbol']],
 ['full valid raw form with coefficient 1 may be legitimate','1x',linear,[]],
 ['full valid raw initial plus may be legitimate','+4',numeric,[]],
 ['unreduced form may be legitimate','(6)/(8)',numeric,[]],
 ['denominator 1 may be genuine intermediate','(4)/(1)',numeric,[]],
 ['negative numerator may be meaningful','(-3)/4',linear,[]],
 ['typed fractional variable numerator may be allowed','(x+1)/2',linear,[]],
 ['unnecessary-looking parentheses not assumed','((3))',linear,[]],
 ['repeated unary signs do not imply definite cause in first stage','-(-3)',linear,[]],
 ['long leading zero not universal grade violation','0003',numeric,[]],
 ['context-free syntax only on known historical type','x÷0',{questionType:'linear'},['zeroDivisor']],
 ['division involving decimal hypothetically valid','0.5x÷2',linear,[]],
 ['empty incorrect imported row generic not fabricated','',numeric,[]],
 ['overlong historical input safe fallback','x'.repeat(4100),linear,[]],
 ['deep bracket input safe parse fallback','('.repeat(70)+'3'+')'.repeat(70),numeric,[]],
 ['long exact numeric token does not cause crash','9'.repeat(130)+'/0',numeric,[]],
 ['unexpected unmatched dot remains generic','.',linear,[]]
];
for(const [name,input,c,codes] of cases)tc(name,()=>{const event=evt(input),copy=JSON.stringify(event),actual=R.classify(event,c);A.deepEqual(actual,expected(codes));A.equal(JSON.stringify(event),copy);return actual});
for(const result of ['correct','intermediate','pending','ignored','unsubmitted','rowTimeout'])tc('nonincorrect '+result,()=>{A.equal(R.classify({kind:'judge',result,value:'y/0',stage:null},linear),null);return null});
for(const kind of ['rowTimeout','unsubmittedAtTimeUp','unknown'])tc('nonjudge '+kind,()=>{A.equal(R.classify({kind,result:'incorrect',value:'y/0'},linear),null);return null});
tc('answer, expected formula, current grader, history, reason are never read',()=>{
 const accesses=[];
 const trap=label=>({get(){accesses.push(label);throw Error(label);}});
 const c={questionType:'linear',variable:'x'};for(const key of ['answer','question','expected','acceptedSteps','answerHistory','getForcedModel','judgeInput'])Object.defineProperty(c,key,trap(key));
 const e={kind:'judge',result:'incorrect',value:'5',stage:null};Object.defineProperty(e,'reason',trap('reason'));
 A.deepEqual(R.classify(e,c),generic);A.deepEqual(accesses,[]);return{accesses};
});
tc('numeric context does not read irrelevant variable getter',()=>{
 const c={questionType:'numeric',get variable(){throw Error('irrelevant variable read')}};
 A.deepEqual(R.classify(evt('-6-'),c),expected(['incompleteExpression']));
 return true;
});
tc('wrong text and code unaffected by answer change in context or event',()=>{
 const observations=[];
 for(const answer of [-5,-6,5,6,0,[-5,1],{coefficient:[0,1],constant:[4,1]},null]){
  const context={...numeric,answer};for(const input of ['5','-6-','3/0','1/2']){
   const r=R.classify({...evt(input),answer,reason:'signMismatch'},context);
   A.deepEqual(r,R.classify(evt(input),numeric));observations.push(r.codes);
  }
 }
 return{runs:observations.length};
});
tc('invalid event/context getter fallback without exception text',()=>{
 const c={get questionType(){throw Error('SECRET') }};
 const r=R.classify(evt('5'),c);A.deepEqual(r,generic);A.ok(!JSON.stringify(r).includes('SECRET'));
 return r;
});
tc('merge fixed code order, dedup and no copied untrusted text',()=>{
 const a=R.classify(evt('y/0'),linear),b=R.classify(evt('6-'),numeric);
 const r=R.merge([a,b,a,generic,{codes:['evil'],facts:['SECRET'],advice:'SECRET',shortLabel:'SECRET'}]);
 A.deepEqual(r,expected(['incompleteExpression','variableMismatch','zeroDenominator']));
 A.deepEqual(R.merge([b,a]),r);A.ok(!JSON.stringify(r).includes('SECRET'));return r;
});
tc('merge generic/no results and malformed input',()=>{
 A.deepEqual(R.merge([generic,null]),generic);A.equal(R.merge([null]),null);A.equal(R.merge([]),null);A.equal(R.merge(null),null);
 A.deepEqual(R.merge([{get codes(){throw Error('SECRET')}}]),generic);return true;
});
tc('browser IIFE isolated realm, no dependency on external grading or storage',()=>{
 const realm={};Object.defineProperty(realm,'localStorage',{get(){throw Error('storage forbidden')}});
 Object.defineProperty(realm,'MathLABEngine',{get(){throw Error('grade forbidden')}});
 vm.createContext(realm);vm.runInContext(fs.readFileSync(product,'utf8'),realm);
 A.equal(typeof realm.MathLabReviewReasons.classify,'function');A.equal(typeof realm.MathLabReviewReasons.merge,'function');
 const r=realm.MathLabReviewReasons.classify(evt('y/0'),linear);A.deepEqual(JSON.parse(JSON.stringify(r)),expected(['variableMismatch','zeroDenominator']));
 return true;
});
tc('all 15 material IDs reason independence, same structural fixtures across type',()=>{
 const numericIDs=['112101','112102','112103','112104','112201','112202','112203','112204'],linearIDs=['122101','122102','122103','122201','122202','122203','122301'];let count=0;
 for(const id of [...numericIDs,...linearIDs]){
  const c={...numericIDs.includes(id)?numeric:linear,materialId:id};
  for(const [input,codes] of [['-6-',['incompleteExpression']],['(6',['unbalancedParenthesis']],['3/0',['zeroDenominator']],['3÷0',['zeroDivisor']],['5',[]],['−6',[]],['(6)/(8)',[]],['+4',[]]]){
   A.deepEqual(R.classify(evt(input),c),expected(codes));count++;
  }
 }
 return{assertions:count};
});
report.total=report.cases.length;report.passed=report.cases.filter(x=>x.pass).length;
fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({sha:report.sha256,total:report.total,passed:report.passed}));
if(report.total!==report.passed)process.exitCode=1;
