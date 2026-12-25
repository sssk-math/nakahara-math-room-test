const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const out=process.env.MATHLAB_ARTIFACT_DIR||'report';fs.mkdirSync(out,{recursive:true});
function load(src){const c={console,performance,crypto:crypto.webcrypto};c.window=c;c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync(src,'utf8'),c);return c.MathLabMaterial;}
const m=load(path.join(__dirname,'../mathlab/112204_mathlab.js')),old=load(process.env.MATHLAB_OLD_SOURCE);
const json=x=>JSON.parse(JSON.stringify(x)),gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),frac=(a,b,s)=>(s<0?'-':'')+'('+a.join('*')+')/('+b.join('*')+')';
let checks=0,errors=[],by={},sets=[];
function check(label,fn){checks++;try{fn();by[label]=(by[label]||0)+1;}catch(e){errors.push({label,error:String(e.stack||e)});}}
for(let s=1;s<=5;s++)sets.push({stage:s,mode:'exercise',r:m.generateRound({roundNumber:s})});
let prev=[];for(let i=1;i<=Number(process.env.MATHLAB_JUDGE_EXAM_COUNT||100);i++){const r=m.generateExam({seed:i,previousQuestionIds:prev});assert.equal(r.questionOrder.length,6);sets.push({stage:1,mode:'exam',r});prev=r.questionOrder.map(id=>r.questions[id].identity);}
for(const {stage,mode,r} of sets)for(const id of r.questionOrder){const q=r.questions[id],n=q.problemNumber,required=mode!=='exam'&&stage===1&&((n>=41&&n<=50)||(n>=91&&n<=100));
 const oldQuestion={...q},base={question:q,roundNumber:stage,mode,acceptedStageSteps:[],reachedStage:0,forceTarget:null},prior={...base,question:oldQuestion};
 const final=m.judgeInput({...base,input:q.answer});check('final-gate',()=>assert.equal(final.result,required?'pending':'correct'));
 const third=frac(q.num,q.den,q.sign),forms=[q.answer,third,q.expression,'0','999999','+0','-0','00','',q.sign<0?q.answer.slice(1):'-'+q.answer];
 const t=q.inverseFactors.map(([n,d])=>{const v=d===1?String(Math.abs(n)):frac([Math.abs(n)],[d],1);return {n,v}});
 forms.push(t.map(({n,v})=>n<0?'(-'+v+')':v).join('*'),(q.sign<0?'-':'+')+'('+t.map(x=>x.v).join('*')+')');
 if(q.reduction){const a=q.num.slice(),b=q.den.slice();outer:for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){const g=gcd(a[i],b[j]);if(g>1){a[i]/=g;b[j]/=g;break outer;}}forms.push(frac(a,b,q.sign));}
 for(const reachedStage of [0,1,2,3,4,5])for(const forceTarget of [null,3,'final']){
 const ctx={...base,reachedStage,forceTarget,acceptedStageSteps:reachedStage>=3?[{input:third,stage:3}]:[]},ref={...ctx,question:oldQuestion};
 for(const input of forms)check('old-judgment-same-semantics',()=>assert.deepEqual(json(m.judgeInput({...ctx,input})),json(old.judgeInput({...ref,input}))));
 for(const fn of ['getForcedStage','getForcedHint','getNormalHint'])check(fn,()=>assert.equal(m[fn](ctx),old[fn](ref)));
 check('pending-hint',()=>assert.equal(m.getNormalHint({...ctx,pending:true}),old.getNormalHint({...ref,pending:true})));
 }
}
fs.writeFileSync(path.join(out,'exam-v3-judgment-regression.json'),JSON.stringify({questions:sets.reduce((s,x)=>s+x.r.questionOrder.length,0),checks,passed:checks-errors.length,by,errors,reference:'previous accepted v2 exact source; same actual V3 generated question, question number, judgment state and inputs, no old exam regeneration'},null,2));console.log('JUDGMENT',checks-errors.length,'/',checks,'failures',errors.length);if(errors.length)process.exitCode=1;
