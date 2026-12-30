'use strict';
// Formal 122202 T06 native Worker cold performance: each phase 200/engine, each time fresh Worker.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE48_WORKER_OUTPUT||'evidence/stage48-122202-worker');
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const M=require(root+'/122202_mathlab.js'),meta=M.metadata,N=200,engine=process.argv[2]||'chromium';A(['chromium','webkit'].includes(engine));
const groups=[['early',8,30],['middle',6,45],['late',6,60]].filter(x=>!process.argv[3]||x[0]===process.argv[3]);A(groups.length);
fs.mkdirSync(out,{recursive:true});const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a};
const rat=(a,b=1n)=>{A.notEqual(b,0n);if(b<0n){a=-a;b=-b}const g=gcd(a,b);return [a/g,b/g]};
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
const zero=[0n,1n],one=[1n,1n],abs=n=>n<0n?-n:n,ser=a=>a.map(Number);
function evaluate(n,v){
 if(n.kind==='decimal')return [zero,rat(BigInt(n.whole+n.fractional),10n**BigInt(n.fractional.length))];if(n.kind==='integer')return [zero,rat(BigInt(n.digits))];if(n.kind==='variable'){A.equal(n.name,v);return [one,zero]}
 if(n.kind==='group')return evaluate(n.child,v);
 if(n.kind==='unary'){const a=evaluate(n.child,v);return n.op==='-'?a.map(neg):a}
 const l=evaluate(n.kind==='fraction'?n.numerator:n.left,v),r=evaluate(n.kind==='fraction'?n.denominator:n.right,v),o=n.kind==='fraction'?'/':n.op;
 if(o==='+')return [add(l[0],r[0]),add(l[1],r[1])];if(o==='-')return [add(l[0],neg(r[0])),add(l[1],neg(r[1]))];
 if(o==='*'){A.ok(l[0][0]===0n||r[0][0]===0n);return [add(mul(l[0],r[1]),mul(l[1],r[0])),mul(l[1],r[1])]}
 A.equal(o,'/');A.equal(r[0][0],0n);return [div(l[0],r[1]),div(l[1],r[1])]
}
// Independent integer/BigInt reconstruction, from raw AST; no authored
// metadata attributes, generator classification helpers or validator reused.
function decode(q,phase){
 const ix=['early','middle','late'].indexOf(phase),cap=[[5,9,9,45,9,5],[9,12,12,81,12,9],[9,16,20,99,20,9]][ix];
 A.equal(q.type,'linear');A.equal(q.variable,'x');const n=q.expression;
 function signed(z){if(z.kind==='group')z=z.child;let sign=1n;if(z.kind==='unary'){A.equal(z.op,'-');z=z.child;sign=-1n;}return [z,sign]}
 function integer(z){let [x,k]=signed(z);A.equal(x.kind,'integer');A.match(x.digits,/^[1-9]\d*$/);return k*BigInt(x.digits)}
 function term(z){const [x,k]=signed(z);if(x.kind==='variable'){A.equal(x.name,'x');return {kind:'a',value:k}}if(x.kind==='binary'){A.equal(x.op,'*');A.equal(x.multiplicationStyle,'implicit');A.equal(x.right.kind,'variable');A.equal(x.right.name,'x');const v=integer(x.left);A.ok(v>1n);return {kind:'a',value:k*v}}return {kind:'b',value:integer(x)*k}}
 let k,g,grp,kind;
 if(n.kind==='unary'){A.equal(n.op,'-');k=-1n;grp=n.child;g=6;kind='N'}
 else{A.equal(n.kind,'binary');if(n.op==='/'){grp=n.left;k=integer(n.right);g=k>0n?4:5;kind='D'}else{A.equal(n.op,'*');kind='M';if(n.left.kind==='group'&&n.left.child.kind==='binary'&&['+','-'].includes(n.left.child.op)){grp=n.left;k=integer(n.right);g=k>0n?2:3;A.equal(n.multiplicationStyle,'explicit')}else{grp=n.right;k=integer(n.left);g=k>0n?0:1;A.equal(n.multiplicationStyle,'implicit')}}}
 A.equal(grp.kind,'group');A.equal(grp.child.kind,'binary');A.ok(['+','-'].includes(grp.child.op));const left=term(grp.child.left),right=term(grp.child.right);A.notEqual(left.kind,right.kind);A.ok(right.value>0n);
 if(grp.child.op==='-')right.value=-right.value;
 const a=left.kind==='a'?left.value:right.value,b=left.kind==='b'?left.value:right.value,cf=left.kind==='b',id=g*4+Number(a<0n)*2+Number(b<0n);
 A.equal(q.id,String(id));A.ok(abs(a)>0n&&abs(a)<=BigInt(cap[1]));A.ok(abs(b)>0n&&abs(b)<=BigInt(cap[2]));A.ok(g===6?k===-1n:abs(k)>=2n&&abs(k)<=BigInt(cap[0]));
 const aa=kind==='D'?rat(a,k):rat(a*k),bb=kind==='D'?rat(b,k):rat(b*k);
 A.deepEqual(q.answer,{variable:'x',coefficient:ser(aa),constant:ser(bb)});A.deepEqual(evaluate(n,'x').map(ser),[ser(aa),ser(bb)]);
 for(const r of [aa,bb])A.ok(r[1]===1n?abs(r[0])<=BigInt(cap[3]):abs(r[0])<=BigInt(cap[4])&&r[1]<=BigInt(cap[5]));
 const proper=[aa,bb].filter(r=>r[1]>1n&&abs(r[0])<r[1]).length,fr=[aa,bb].filter(r=>r[1]>1n).length,form=Number(aa[1]>1n)+2*Number(bb[1]>1n),reduce=kind==='D'?(Number(aa[1]>1n&&gcd(a,k)>1n)+Number(bb[1]>1n&&gcd(b,k)>1n)):0;
 return {id,g,kind,cf,proper,fr,form,reduce,negA:a<0n,negB:b<0n,key:JSON.stringify([kind,Number(k),Number(a),Number(b)])}
}
function independent(set,phase,count){
 const ix=['early','middle','late'].indexOf(phase),m=[5,3,2][ix],d=[2,2,3][ix],rows=set.questions.map((q,i)=>{A.equal(q.number,i+1);return decode(q,phase)});
 A.equal(rows.length,count);const keys=rows.map(x=>x.key);A.equal(new Set(keys).size,count);A.equal(new Set(rows.map(x=>x.id)).size,count);
 A.deepEqual(rows.map(x=>x.kind),[...Array(m).fill('M'),'N',...Array(d).fill('D')]);
 const group=Array.from({length:7},(_,g)=>rows.filter(x=>x.g===g).length);
 if(ix===0)A.ok(JSON.stringify(group)===JSON.stringify([1,2,1,1,1,1,1])||JSON.stringify(group)===JSON.stringify([1,1,1,2,1,1,1]));
 if(ix===1){A.equal(group.slice(0,4).filter(n=>n===1).length,3);A.deepEqual(group.slice(4),[1,1,1]);}
 if(ix===2)A.ok(JSON.stringify(group)===JSON.stringify([1,0,0,1,1,2,1])||JSON.stringify(group)===JSON.stringify([0,1,1,0,1,2,1]));
 A.equal(new Set(rows.map(x=>x.id%4)).size,4);A.ok(rows.filter(x=>x.negA).length>=[4,3,3][ix]);A.ok(rows.filter(x=>x.negB).length>=[4,3,3][ix]);
 A.equal(rows.filter(x=>x.cf).length,[2,2,3][ix]);A.ok(rows.some(x=>x.kind==='M'&&x.cf)&&rows.some(x=>x.kind==='D'&&x.cf));if(ix<2)A.equal(rows.find(x=>x.kind==='N').cf,false);
 const divs=rows.filter(x=>x.kind==='D'),forms=Array.from({length:4},(_,f)=>divs.filter(x=>x.form===f).length);
 if(ix===0){A.equal(forms[0],1);A.equal(forms[1]+forms[2],1);A.equal(forms[3],0)}
 if(ix===1){A.equal(forms[0],0);A.equal(forms[1]+forms[2],1);A.equal(forms[3],1)}
 if(ix===2)A.deepEqual(forms,[0,1,1,1]);if(ix>0)A.equal(new Set(divs.filter(x=>x.fr).map(x=>x.g)).size,2);
 const proper=rows.reduce((a,x)=>a+x.proper,0),fractions=rows.reduce((a,x)=>a+x.fr,0),reducible=rows.reduce((a,x)=>a+x.reduce,0);
 A.equal(fractions,[1,3,4][ix]);if(ix>0){A.equal(proper,1);A.ok(reducible>=[0,2,3][ix])}
 return {questions:count,ids:rows.map(x=>x.id),keys,proper,fractions,reducible,forms,groups:group};
}
const mime='application/javascript';
// Separate diagnostic route only. No candidate prebuilding or cached exam
// questions. Static finite FRACS list is part of module load. Timing of
// template/candidate is nested in select and must not be added a second time.
function diagnosticSource(source){
 let text=source;
 for(const name of ['prepare','practiceSlots','examSlots','select','generate']){
  const pattern=new RegExp('function '+name+'\\s*\\(','g');A.equal([...text.matchAll(pattern)].length,1,'diagnostic function '+name);
  text=text.replace(pattern,'function '+name+'(...args){return globalThis.__stage48Measure("'+name+'",__stage48_original_'+name+',args)}\nfunction __stage48_original_'+name+'(');
 }
 return 'globalThis.__stage48Profile={};globalThis.__stage48Measure=function(n,f,a){const t=performance.now();try{return f(...a)}finally{const z=globalThis.__stage48Profile[n]??={ms:0,calls:0};z.ms+=performance.now()-t;z.calls++}};\n'+text;
}
const serve=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost').pathname,parts=url.split('/'),scene=parts[1],file=parts[2];
 const scripts='<script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>';
 if(file==='check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="utf-8">'+scripts)}
 const f=path.join(root,file||'');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime);res.setHeader('Cache-Control','no-store');
 const b=fs.readFileSync(f);if(file==='122202_mathlab.js'&&['slow','timeout','timed'].includes(scene)){
  if(scene==='slow'||scene==='timeout')return res.end(b.toString()+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){await new Promise(resolve=>setTimeout(resolve,'+(scene==='slow'?450:3100)+'));return a.generate(r)}});}')
  // Secondary diagnostic only, never counted in cold acceptance. Same actual adapter, observation wrapper.
  return res.end(diagnosticSource(b.toString())+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){const start=performance.now();globalThis.__stage48Profile={};try{return await a.generate(r)}finally{console.log("__STAGE48_GENERATE__"+(performance.now()-start));console.log("__STAGE48_PROFILE__"+JSON.stringify(globalThis.__stage48Profile))}},validate:async function(r,s){const start=performance.now();try{return await a.validate(r,s)}finally{console.log("__STAGE48_VALIDATE__"+(performance.now()-start))}}});}')
 }
 res.end(b)
});
(async()=>{await new Promise(r=>serve.listen(0,'127.0.0.1',r));let b;try{
 const Artifacts=Object.fromEntries(['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122202_mathlab.js'].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));Artifacts.suite=hash(fs.readFileSync(__filename));
 b=await (engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const base='http://127.0.0.1:'+serve.address().port,summaries=[];
 for(const [phase,count,seconds] of groups){const rows=[];let previous=[],previousKeys=[],p,c;const file=path.join(out,engine+'-'+phase+'.ndjson');fs.writeFileSync(file,'');
 try{for(let i=0;i<N;i++){
  if(i%100===0){if(c)await c.close();c=await b.newContext();p=await c.newPage();await p.goto(base+'/formal/check.html')}
  const seed=hash('MathLAB-stage48-122202-native-v1|'+phase+'|'+i).slice(0,32),req={material:'122202',mode:'exam',phase,count,seed,previous};
  const row=await p.evaluate(async({req,meta})=>{const cfg=MathLABEngine.resolveExamConfig(meta,req.phase);let prepare=0,prepAt=null;const controller=MathLABGenerationControl.create({onPreparing:()=>{prepare++;prepAt=performance.now()}});const start=performance.now();const result=await controller.start(req,meta,()=>true);return {result,ms:performance.now()-start,prepare,prepareElapsed:prepAt===null?null:prepAt-start,cfg}},{req,meta});
  row.i=i;row.seed=seed;row.previousCount=previous.length;row.freshContext=i%100===0;
  // Replay separate from browser wall clock; instrumentation does not affect the native timing.
  const d={};const observed={...M,generate:async r=>{const s=performance.now();try{return await M.generate(r)}finally{d.generateMs=performance.now()-s}},validate:async (r,s)=>{const t=performance.now();try{return await M.validate(r,s)}finally{d.validateMs=performance.now()-t}}};
  const r0=performance.now(),replay=await E.execute(req,observed),replayMs=performance.now()-r0;row.replayEqual=JSON.stringify(replay)===JSON.stringify(row.result);row.nodeReplay={...d,totalMs:replayMs,otherMs:replayMs-(d.generateMs||0)-(d.validateMs||0)};
  try{A.equal(row.cfg.questionCount,count);A.equal(row.cfg.rowTimeSeconds,seconds);A.ok(row.result.ok);row.independent=independent(row.result.set,phase,count);row.recentOverlap=row.independent.keys.filter(k=>previousKeys.includes(k)).length;previousKeys=row.independent.keys}catch(e){row.independentError=e.stack||String(e)}
  row.pass=row.result.ok===true&&row.ms<3000&&row.replayEqual===true&&!row.independentError;
  rows.push(row);fs.appendFileSync(file,JSON.stringify(row)+'\n');if(row.result.ok)previous=row.result.set.questions;
 }}catch(e){fs.appendFileSync(file,JSON.stringify({error:e.stack||String(e)})+'\n')}finally{if(c)await c.close()}
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b),q=p=>times[Math.max(0,Math.ceil(times.length*p)-1)],s={phase,count,seconds,engine,expected:N,observed:rows.length,failed:rows.filter(r=>!r.pass).length,overDeadline:rows.filter(r=>r.ms>=3000).length,first:rows[0]?.ms,firstContextRows:rows.filter(r=>r.freshContext).map(r=>({i:r.i,ms:r.ms})),mean:times.reduce((a,b)=>a+b,0)/times.length,median:q(.5),p95:q(.95),p99:q(.99),max:times.at(-1),browser:b.version(),node:process.version,os:os.platform()+' '+os.release(),cpu:os.cpus()[0]?.model,Artifacts};
 summaries.push(s);console.log(JSON.stringify(s));fs.writeFileSync(path.join(out,engine+'-summary.json'),JSON.stringify(summaries,null,2)+'\n');if(s.observed!==N||s.failed||s.overDeadline)process.exitCode=1;
 // Secondary native Worker diagnosis on separate fresh context; never counted as acceptance timings.
 const secondary=[];
 for(const scene of ['timed','slow','timeout']){const ctx=await b.newContext(),page=await ctx.newPage(),events=[];page.on('console',m=>{if(m.text().startsWith('__STAGE48_'))events.push(m.text())});
 try{await page.goto(base+'/'+scene+'/check.html');const req={material:'122202',mode:'exam',phase,count,seed:hash('MathLAB-stage48-diagnostic|'+phase).slice(0,32),previous:[]};
  const row=await page.evaluate(async({req,meta})=>{let prep=[];const start=performance.now(),ctl=MathLABGenerationControl.create({onPreparing:()=>prep.push(performance.now()-start)});const result=await ctl.start(req,meta,()=>true);return {result:{ok:result.ok,code:result.code},ms:performance.now()-start,prep}}, {req,meta});
  await page.waitForTimeout(100);row.scene=scene;row.events=events;row.pass=scene==='timeout'?row.result.ok===false&&row.result.code==='TIMEOUT'&&row.prep.length===1&&row.prep[0]>=290&&row.ms>=2990:row.result.ok===true&&row.ms<3000&&(scene!=='slow'||row.prep.length===1&&row.prep[0]>=290);
  if(scene==='timed'){const a=events.find(x=>x.startsWith('__STAGE48_GENERATE__')),v=events.find(x=>x.startsWith('__STAGE48_VALIDATE__'));if(a&&v){row.generateMs=Number(a.slice('__STAGE48_GENERATE__'.length));row.validateMs=Number(v.slice('__STAGE48_VALIDATE__'.length));row.otherWorkerAndCommunicationMs=row.ms-row.generateMs-row.validateMs;const profile=events.find(x=>x.startsWith('__STAGE48_PROFILE__'));if(profile){const z=JSON.parse(profile.slice('__STAGE48_PROFILE__'.length));row.profile=z;row.planMs=z.examSlots?.ms||0;row.candidatePreparationMeasuredMs=z.prepare?.ms||0;row.selectInclusiveMs=z.select?.ms||0;row.selectExclusiveOfPreparationMs=row.selectInclusiveMs;row.otherGenerationMs=row.generateMs-row.planMs-row.selectInclusiveMs-row.candidatePreparationMeasuredMs}else row.profileUnobserved=true}else row.breakdownUnobserved=true}
  secondary.push(row);if(!row.pass)process.exitCode=1
 }finally{await ctx.close()}}
 fs.writeFileSync(path.join(out,engine+'-'+phase+'-diagnostics.json'),JSON.stringify(secondary,null,2)+'\n');
 }
}finally{if(b)await b.close();serve.close()}})().catch(e=>{console.error(e);process.exitCode=1;serve.close()});
