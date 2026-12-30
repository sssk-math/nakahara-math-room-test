'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const L=require('../mathlab_linear.js'),E=require('../mathlab_engine.js');
const i=digits=>({kind:'integer',digits:String(digits)});
const v=(name='x')=>({kind:'variable',name});
const u=(op,child)=>({kind:'unary',op,child});
const b=(op,left,right,multiplicationStyle)=>({kind:'binary',op,left,right,...(multiplicationStyle?{multiplicationStyle}:{})});
const f=(numerator,denominator)=>({kind:'fraction',numerator,denominator});
const s=n=>n<0?u('-',i(-n)):i(n);
const q=(number=1,id='0',expression=L.parseInput('(6x-9)/(4)÷3','x'))=>({type:'linear',number,id,variable:'x',expression,answer:L.evaluate(expression,'x'),attrs:{}});
const oldq=(number=1)=>({number,id:'0',terms:[[1,2],[1,3]],ops:['+'],answer:[5,6],attrs:{}});
const value=(text,variable='x')=>L.evaluate(L.parseInput(text,variable),variable);
const expected=(coefficient,constant,variable='x')=>({variable,coefficient,constant});
const phases=['early','middle','late'];
function metadata(settings=[[8,30],[6,45],[6,60]],ps=phases){
 return {materialId:'999901',materialName:'synthetic design verification',questionType:'linear',idCount:4,generationVersion:1,problemSetId:'type-test',learningStageEnd:1,learningClearRate:.8,
 prerequisiteMaterials:['999900'],prerequisiteStages:{'999900':[1,2]},allowedInputKeys:['1','2','x','frac','÷','.'],supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:[...ps],phaseSettings:Object.fromEntries(ps.map((p,j)=>[p,{questionCount:settings[j][0],rowTimeSeconds:settings[j][1]}])),
 totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:ps.slice(1).map((p,j)=>({phase:p,completedStage:j+1,cumulativeStars:(j+1)*100}))}};
}
const req=(m,p='early',count=E.resolveExamConfig(m,p)?.questionCount,previous=[])=>({material:m.materialId,mode:'exam',phase:p,count,seed:'synthetic',previous});
const adapter=(m=metadata())=>({metadata:m,generate(r){const {previous,...rest}=r;return{...rest,generationVersion:m.generationVersion,problemSetId:m.problemSetId,plan:{},questions:Array.from({length:r.count},(_,j)=>q(j+1+(r.mode==='practice'?(r.phase-1)*100:0)))}} ,validate(){return {ok:true,errors:[]}}});
const ctx=(m,question=q(),mode='practice',phase=null)=>({question,input:'1',mode,phase,roundNumber:mode==='practice'?1:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null});
for(const [name,text,a,c] of [
 ['exact addition','0.1x+0.2x',[3,10],[0,1]],
 ['decimal division','1.2x÷0.3',[4,1],[0,1]],
 ['signed distributive','-3(2x-5)',[-6,1],[15,1]],
 ['signs before fractions','-(6x-9)/(12)',[-1,2],[3,4]],
 ['negative denominator','(6x-9)/(-12)',[-1,2],[3,4]],
 ['fractional scalar','(2)/(3)×(3x-5)',[2,1],[-10,3]],
 ['decimal raw cancellation','9007199254740993x-9007199254740992x',[1,1],[0,1]],
 ['whole expression zero','x-x+4-4',[0,1],[0,1]],
 ['whole expression division','(6x-9)/(4)÷3',[1,2],[-3,4]],
 ['ID8 sample','3(2x-5)+4x-7',[10,1],[-22,1]],
 ['left associativity','12x÷2÷3',[2,1],[0,1]],
 ['unary signs','3x-(-5x)',[8,1],[0,1]],
 ['proper grouping','2(3x-(2x+4))',[2,1],[-8,1]]
])test('exact '+name,()=>A.deepEqual(value(text),expected(a,c)));
test('same value is not same raw form; signs, unexpanded, fractional and implicit distinctions',()=>{
 const pairs=[
 ['(2)/(4)x','(1)/(2)x'],['(x)/(2)','(1)/(2)x'],['+3x','3x'],
 ['(3)x','3x'],['3×x','3x'],['3x+2','2+3x'],['0.50x','0.5x'],
 ['3x÷2','(3)/(2)x'],['-(3)/(4)x','(3)/(-4)x'],['3(2x+1)','6x+3'],
 ['((2x-1))/(3)','(2x-1)/(3)']
 ];
 for(const [a,b0]of pairs){
  const x=L.parseInput(a,'x'),y=L.parseInput(b0,'x');
  A.deepEqual(L.evaluateExact(x,'x'),L.evaluateExact(y,'x'));
  A.notDeepEqual(x,y);
  A.deepEqual(L.parseInput(L.label(x),'x'),x);
  A.deepEqual(L.parseInput(L.label(y),'x'),y);
 }
});
test('fraction UI nodes retain nested real parentheses; explicit division not a fraction',()=>{
 const expr=L.parseInput('((6x-9))/(4)÷3','x'), frac=expr.left;
 A.equal(expr.op,'/');A.equal(frac.kind,'fraction');A.equal(frac.numerator.kind,'group');
 const list=L.toMathList(expr);A.equal(list[0].type,'frac');A.equal(list[0].num[0].value,'(');A.equal(list[1].value,'÷');
 A.equal(L.label(expr),'((6x-9))/(4)÷3');
});
for(const text of ['',' ','1.','x+','(x+2','(1)/()','2 3','(x)²','x+y','1e2x','[x]','x=2','1..2x'])test('parse rejects '+JSON.stringify(text),()=>A.throws(()=>L.parseInput(text,'x'),TypeError));
for(const text of ['x×x','(x-x)×x','1÷(x-x+1)','x÷0','(3x)/(0)','(2x)/(x)','9999999999999999999x'])test('math rejects '+text,()=>A.throws(()=>value(text),TypeError));
test('AST bad fields/unknown nodes/cycle/nonlinear and answer corruption fail safely',()=>{
 const good=q(),cyc={kind:'group'};cyc.child=cyc;
 A.ok(L.validateQuestion(good));A.ok(E.question(good));A.ok(E.exact(good));
 for(const expression of [cyc,{kind:'unknown'}, {...i(1),rogue:true}, b('*',v(),v()), f(i(1),i(0)),v('y'),b('+',v(),i('a')),b('/',i(1),i(2),'implicit')]){
  const bad={...good,expression};A.equal(L.validateQuestion(bad),false);A.equal(E.exact(bad),false);
 }
 for(const bad of [{...good,type:'unknown'},{...good,type:undefined},{...good,terms:[]},
 {...good,answer:{...good.answer,coefficient:[2,4]}},{...good,answer:{...good.answer,constant:[-3,5]}},
 {...good,answer:{...good.answer,variable:'y'}},{...good,attrs:{bad:Infinity}}]){
  A.equal(E.exact(bad),false);
 }
 A.equal(E.question({...oldq(),type:'unknown'}),false);A.equal(E.question({...oldq(),expression:v()}),false);
 A.ok(E.question(oldq()));A.ok(E.exact(oldq()));
});
test('independent finite rational coefficient oracle: 1152 structures',()=>{
 // Direct closed form (a*(c*x+n)+k)/d with brute-force divisor search.
 // This oracle neither uses parser, gcd library, nor linear evaluation.
 const reduce=(n,d)=>{for(let k=d;k>=1;k--)if(n%k===0&&d%k===0)return[n/k,d/k]};
 let checked=0;
 for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(let n=-2;n<=2;n++)for(let k=-2;k<=2;k++)for(let d=1;d<=3;d++){
  if(a===0||c===0||(n===0&&k===0))continue;
  const expr=f(b('+',b('*',s(a),{kind:'group',child:b('+',b('*',s(c),v(),'implicit'),s(n))},'explicit'),s(k)),i(d));
  A.deepEqual(L.evaluate(expr,'x'),expected(reduce(a*c,d),reduce(a*n+k,d)));checked++;
 }
 // 4*4*(25-1)*3 =1152 complete finite cases.
 A.equal(checked,1152);
});
test('resolve all 17 planned phases synthetic settings; immutable and no hidden scalar fallback',()=>{
 const rows=[ [[10,20],[8,30],[8,45]],[[8,30],[6,45],[6,60]],[[8,30],[6,45],[6,60]],[[8,30],[6,45],[6,60]],[[8,30],[6,45],[6,60]],[[6,30],[5,45]] ];
 let count=0;
 for(const row of rows){const ps=row.length===2?['early','late']:phases,m=metadata(row,ps),original=structuredClone(m);A.ok(E.metadataValid(m));
  for(const [j,p] of ps.entries()){const cfg=E.resolveExamConfig(m,p);A.deepEqual([cfg.questionCount,cfg.rowTimeSeconds],row[j]);A.ok(Object.isFrozen(cfg)&&Object.isFrozen(cfg.transitions)&&Object.isFrozen(cfg.phases));A.equal('phaseSettings'in cfg,false);A.deepEqual(m,original);count++;}
  if(ps.length===2)A.equal(E.resolveExamConfig(m,'middle'),null);
 }A.equal(count,17);
 const old=metadata();delete old.questionType;delete old.idCount;delete old.prerequisiteStages;delete old.examConfig.phaseSettings;Object.assign(old.examConfig,{questionCount:8,rowTimeSeconds:30});
 A.ok(E.metadataValid(old));for(const p of phases){const c=E.resolveExamConfig(old,p);A.equal(c.questionCount,8);A.equal(c.rowTimeSeconds,30);}
});
for(const [name,mutate]of[
 ['unknown type',m=>m.questionType='mystery'],['undefined type',m=>m.questionType=undefined],
 ['missing idCount',m=>delete m.idCount],['empty ID range',m=>m.idCount=0],
 ['missing prereq map',m=>delete m.prerequisiteStages],['wrong map',m=>m.prerequisiteStages={'999999':[1]}],
 ['duplicate stage',m=>m.prerequisiteStages={'999900':[1,1]}],['unordered stage',m=>m.prerequisiteStages={'999900':[2,1]}],
 ['invalid stage',m=>m.prerequisiteStages={'999900':[6]}],['missing phase map',m=>delete m.examConfig.phaseSettings],
 ['missing phase',m=>delete m.examConfig.phaseSettings.middle],['extra phase',m=>m.examConfig.phaseSettings.wrong={questionCount:8,rowTimeSeconds:30}],
 ['invalid count',m=>m.examConfig.phaseSettings.late.questionCount=0],['invalid seconds',m=>m.examConfig.phaseSettings.late.rowTimeSeconds=0],
 ['partial scalar',m=>m.examConfig.questionCount=8],['conflicting scalar',m=>Object.assign(m.examConfig,{questionCount:8,rowTimeSeconds:30})]
])test('metadata rejects '+name,()=>{const m=metadata();mutate(m);A.equal(E.metadataValid(m),false)});
test('metadata expected stage/type/phase mismatch rejects and original metadata is preserved',()=>{
 const m=metadata(),e=structuredClone(m);A.ok(E.metadataMatchesExpected(m,e));
 e.examConfig.phaseSettings.middle.rowTimeSeconds++;A.equal(E.metadataMatchesExpected(m,e),false);
 e.examConfig.phaseSettings.middle.rowTimeSeconds--;e.prerequisiteStages['999900']=[2];A.equal(E.metadataMatchesExpected(m,e),false);
 e.prerequisiteStages['999900']=[1,2];e.idCount++;A.equal(E.metadataMatchesExpected(m,e),false);
});
test('new typed execute for variable count, validator called exactly once before success',async()=>{
 const a=adapter(metadata([[6,30],[5,45]],['early','late']));let calls=0;
 a.validate=(r,set)=>{calls++;A.equal(r.count,set.questions.length);return{ok:true,errors:[]}};
 for(const p of a.metadata.examConfig.phases){const r=req(a.metadata,p);const res=await E.execute(r,a);A.ok(res.ok);A.ok(E.verify(r,a.metadata,res.set));}
 A.equal(calls,2);
 A.equal((await E.execute(req(a.metadata,'late',6),a)).code,'INVALID_COUNT');
 A.equal((await E.execute(req(a.metadata,'middle',5),a)).code,'INVALID_PHASE');
});
test('bad typed data never adopted, validation self-report cannot bypass mathematical or type check',async()=>{
 for(const mutate of [
 s=>s.questions[0]=oldq(),s=>s.questions[0].answer.coefficient=[2,1],
 s=>s.questions[0].id='4',s=>s.questions[0].type='unknown',s=>s.questions[0].number=2,
 s=>s.questions[0].expression=f(v(),i(0)),s=>s.phase='late'
 ]){
 const a=adapter(),original=a.generate;a.generate=r=>{const s=original(r);mutate(s);return s};
 A.equal((await E.execute(req(a.metadata),a)).code,'VALIDATION_FAILURE');
 }
 const a=adapter();a.validate=()=>({ok:false,errors:[{code:'independent'}]});
 A.equal((await E.execute(req(a.metadata),a)).code,'VALIDATION_FAILURE');
 A.equal((await E.execute(req(a.metadata,'early',8,Array.from({length:8},(_,i)=>oldq(i+1))),a)).code,'INVALID_REQUEST');
});
test('typed practice deterministic regeneration and incompatible legacy set rejection',async()=>{
 const a=adapter(),one=await E.generateRound({roundNumber:2},a),two=await E.generateRound({roundNumber:2},a);
 A.ok(one.ok);A.deepEqual(one,two);A.ok(E.isCompatibleRound(one.set,a.metadata));
 const bad=structuredClone(one.set);bad.questions[0]=oldq(101);A.equal(E.isCompatibleRound(bad,a.metadata),false);
});
test('exam hints hidden before calling any provider; old numeric label and manual verdict still untouched',()=>{
 const a=adapter();let called=0;
 for(const h of ['getNormalHint','getForcedHint','getOperationHint'])a[h]=()=>{called++;return 'math hint'};
 for(const p of a.metadata.examConfig.phases)for(const h of ['getNormalHint','getForcedHint','getOperationHint'])A.equal(E[h](a,ctx(a.metadata,q(),'exam',p)),null);
 A.equal(called,0);A.equal(E.getNormalHint(a,ctx(a.metadata)),'math hint');A.equal(called,1);
 a.judgeInput=()=>({result:'pending',stage:null,reason:'requiredStep'});A.equal(E.judgeInput(ctx(a.metadata),a).result,'pending');
 A.throws(()=>E.judgeInput(ctx(a.metadata,oldq()),a),TypeError);
});

test('signed implicit monomial renders standard form without unnecessary inner parentheses',()=>{
 const m={kind:"binary",op:"*",left:{kind:"integer",digits:"9"},right:{kind:"variable",name:"x"},multiplicationStyle:"implicit"};
 const raw={kind:"group",child:{kind:"unary",op:"-",child:m}};
 A.equal(L.label(raw),"(-9x)");
 A.equal(L.toMathList(raw).map(t=>t.value).join(""),"(-9x)");
 A.deepEqual(L.evaluateExact(raw,"x"),L.evaluateExact(L.parseInput(L.label(raw),"x"),"x"));
 // A general unsigned product of parentheses is not a monomial.
 const general={kind:"unary",op:"-",child:{kind:"binary",op:"*",left:{kind:"integer",digits:"2"},right:{kind:"group",child:{kind:"binary",op:"+",left:{kind:"variable",name:"x"},right:{kind:"integer",digits:"3"}}},multiplicationStyle:"implicit"}};
 A.equal(L.label(general),"-(2(x+3))");
});

test('signed simple fractional coefficient omits only artificial inner monomial parentheses',()=>{
 const f={kind:"fraction",numerator:{kind:"integer",digits:"2"},denominator:{kind:"integer",digits:"3"}};
 const m={kind:"binary",op:"*",left:f,right:{kind:"variable",name:"x"},multiplicationStyle:"implicit"};
 const raw={kind:"group",child:{kind:"unary",op:"-",child:m}};
 A.equal(L.label(raw),"(-(2)/(3)x)");
 A.deepEqual(L.toMathList(raw),[{type:"char",value:"("},{type:"char",value:"-"},{type:"frac",num:[{type:"char",value:"2"}],den:[{type:"char",value:"3"}]},{type:"char",value:"x"},{type:"char",value:")"}]);
 A.deepEqual(L.evaluateExact(raw,"x"),L.evaluateExact(L.parseInput(L.label(raw),"x"),"x"));
 const compound={...f,numerator:{kind:"binary",op:"+",left:{kind:"integer",digits:"1"},right:{kind:"integer",digits:"1"}}};
 const general={kind:"unary",op:"-",child:{...m,left:compound}};
 A.equal(L.label(general),"-((1+1)/(3)x)");
});
