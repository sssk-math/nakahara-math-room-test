'use strict';
// Formal 122201 T06 native Worker cold performance: each phase 200/engine, each time fresh Worker.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE47_WORKER_OUTPUT||'evidence/stage47-122201-worker');
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const M=require(root+'/122201_mathlab.js'),meta=M.metadata,N=200,engine=process.argv[2]||'chromium';A(['chromium','webkit'].includes(engine));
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
// Independent exact classification rebuilt from raw AST, no use of adapter
// metadata classification, attrs, plan, validator or private generation key.
function decode(q,s){
 const n=q.expression;A.equal(n.kind,'binary');A.ok(['*','/'].includes(n.op));if(n.op==='*')A.equal(n.multiplicationStyle,'explicit');
 const unwrap=x=>{let sign=1;while(x.kind==='group'||x.kind==='unary'){if(x.kind==='unary'){A.ok(['+','-'].includes(x.op));if(x.op==='-')sign=-sign;}x=x.child}return [x,sign]};
 function scalar(x){let [v,sign]=unwrap(x);if(v.kind==='integer'){A.match(v.digits,/^[1-9]\d*$/);return {r:rat(BigInt(sign)*BigInt(v.digits)),t:0,raw:BigInt(v.digits)}}
 if(v.kind==='fraction'){A.equal(v.numerator.kind,'integer');A.equal(v.denominator.kind,'integer');const a=BigInt(v.numerator.digits),b=BigInt(v.denominator.digits);A.ok(a>0n&&b>=2n&&b<=9n&&gcd(a,b)===1n);return {r:rat(BigInt(sign)*a,b),t:1,raw:a}}
 A.equal(v.kind,'decimal');A.match(v.fractional,/^[1-9]$/);A.match(v.whole,/^\d+$/);const a=BigInt(v.whole)*10n+BigInt(v.fractional);return {r:rat(BigInt(sign)*a,10n),t:2,raw:a}}
 function mono(x){const [v,sg]=unwrap(x);if(v.kind==='variable'){A.equal(v.name,q.variable);return {r:rat(BigInt(sg)),t:0,raw:1n}}
 A.equal(v.kind,'binary');A.equal(v.op,'*');A.equal(v.multiplicationStyle,'implicit');A.equal(v.right.kind,'variable');A.equal(v.right.name,q.variable);const a=scalar(v.left);A.ok(abs(a.r[0])!==a.r[1],'coefficient 1 must be omitted');a.r=mul(a.r,rat(BigInt(sg)));return a}
 const hasVar=x=>x.kind==='variable'||x.child&&hasVar(x.child)||x.left&&hasVar(x.left)||x.right&&hasVar(x.right);
 const left=!!hasVar(n.left),right=!!hasVar(n.right);A.notEqual(left,right);if(n.op==='/')A.ok(left);
 const c=mono(left?n.left:n.right),o=scalar(left?n.right:n.left),form=n.op==='/'?2:left?0:1,id=form*3+c.t;A.equal(q.id,String(id));
 A.ok(c.r[0]!==0n&&o.r[0]!==0n);A.notEqual(abs(o.r[0]),o.r[1]);if(s>1)A.notEqual(abs(c.r[0]),c.r[1]);if(s===1)A.ok(!([c.t,o.t].includes(1)&&[c.t,o.t].includes(2)));
 const int=[9,19,29,39,49][s-1],mult=[9,9,9,19,19][s-1],frac=[9,9,19,29,39][s-1],decimal=[9,14,19,24,29][s-1],ai=[29,39,49,69,99][s-1],af=[19,29,39,49,59][s-1],ad=[499,999,1499,1999,2499][s-1];
 for(const [v,k]of [[c,int],[o,form===2?9:mult]])A.ok(v.raw<=BigInt(v.t===0?k:v.t===1?frac:decimal));
 if(form!==2)A.ok(c.raw<10n||o.raw<10n);
 const fractionProblem=c.t===1||o.t===1,an=abs(c.r[0]),ad0=c.r[1],bn=abs(o.r[0]),bd=o.r[1],rn=an*(form===2?bd:bn),rd=ad0*(form===2?bn:bd);
 if(fractionProblem){A.ok(an<10n||(form===2?bd:bn)<10n);A.ok(ad0<10n||(form===2?bn:bd)<10n)}
 const answer=form===2?div(c.r,o.r):mul(c.r,o.r);A.deepEqual(q.answer,{variable:q.variable,coefficient:ser(answer),constant:[0,1]});
 A.deepEqual(evaluate(q.expression,q.variable).map(ser),[ser(answer),[0,1]]);
 if(answer[1]===1n)A.ok(abs(answer[0])<=BigInt(ai));else if(fractionProblem||c.t!==2&&o.t!==2){A.ok(abs(answer[0])<=BigInt(af)&&answer[1]<=BigInt(af))}else{let d=answer[1];for(const f of [2n,5n])while(d%f===0n)d/=f;if(d===1n){A.equal(100n%answer[1],0n);A.ok(abs(answer[0])*100n<=BigInt(ad)*answer[1])}else A.ok(abs(answer[0])<=BigInt(af)&&answer[1]<=BigInt(af))}
 const sign=(c.r[0]<0n?2:0)+(o.r[0]<0n?1:0),key=JSON.stringify([form===2?'Q':'M',...(form===2?[ser(c.r),ser(o.r)]:[ser(c.r),ser(o.r)].sort((a,b)=>a[0]-b[0]||a[1]-b[1]))]);
 return {id,form,c:c.t,o:o.t,sign,key,proper:[c,o].filter(v=>v.t===1&&abs(v.r[0])<v.r[1]).length,fr:[c,o].filter(v=>v.t===1).length,fp:fractionProblem?1:0,reduce:fractionProblem&&gcd(rn,rd)>1n?1:0,mix:[c.t,o.t].sort().join('')==='12'?1:0,positive:answer[0]>0n?1:0};
}
function independent(set,phase,count){
 const ix=['early','middle','late'].indexOf(phase);A.ok(ix>=0);const s=[1,3,5][ix],rows=set.questions.map((q,i)=>{A.equal(q.number,i+1);A.equal(q.type,'linear');A.ok((s===1?['x']:['x','a','y','b']).includes(q.variable));return decode(q,s)});
 A.equal(rows.length,count);const keys=rows.map(x=>x.key);A.equal(new Set(keys).size,count);
 const counts=(k,n)=>Array.from({length:n},(_,i)=>rows.filter(x=>x[k]===i).length);
 A.deepEqual(counts('form',3),[[2,2,4],[1,2,3],[1,1,4]][ix]);A.deepEqual(counts('c',3),[[3,3,2],[2,3,1],[1,4,1]][ix]);A.deepEqual(counts('o',3),[[4,3,1],[2,3,1],[2,3,1]][ix]);A.deepEqual(counts('sign',4),[[2,2,2,2],[1,1,2,2],[0,1,2,3]][ix]);A.equal(rows.reduce((a,x)=>a+x.mix,0),[0,1,1][ix]);A.equal(rows.reduce((a,x)=>a+x.positive,0),count/2);
 if(ix===0)A.deepEqual(rows.map(x=>x.form===2),[false,false,false,false,true,true,true,true]);
 return {questions:count,ids:rows.map(x=>x.id),keys,proper:rows.reduce((a,x)=>a+x.proper,0),fractions:rows.reduce((a,x)=>a+x.fr,0),reducible:rows.reduce((a,x)=>a+x.reduce,0),fractionProblems:rows.reduce((a,x)=>a+x.fp,0)};
}
const mime='application/javascript';
// Separate diagnostic route only. No candidate prebuilding or cached exam
// questions. Static finite FRACS list is part of module load. Timing of
// template/candidate is nested in select and must not be added a second time.
function diagnosticSource(source){
 let text=source;
 for(const name of ['domain','practiceSlots','examSlots','select','generate']){
  const pattern=new RegExp('function '+name+'\\s*\\(','g');A.equal([...text.matchAll(pattern)].length,1,'diagnostic function '+name);
  text=text.replace(pattern,'function '+name+'(...args){return globalThis.__stage47Measure("'+name+'",__stage47_original_'+name+',args)}\nfunction __stage47_original_'+name+'(');
 }
 return 'globalThis.__stage47Profile={};globalThis.__stage47Measure=function(n,f,a){const t=performance.now();try{return f(...a)}finally{const z=globalThis.__stage47Profile[n]??={ms:0,calls:0};z.ms+=performance.now()-t;z.calls++}};\n'+text;
}
const serve=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost').pathname,parts=url.split('/'),scene=parts[1],file=parts[2];
 const scripts='<script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>';
 if(file==='check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="utf-8">'+scripts)}
 const f=path.join(root,file||'');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime);res.setHeader('Cache-Control','no-store');
 const b=fs.readFileSync(f);if(file==='122201_mathlab.js'&&['slow','timeout','timed'].includes(scene)){
  if(scene==='slow'||scene==='timeout')return res.end(b.toString()+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){await new Promise(resolve=>setTimeout(resolve,'+(scene==='slow'?450:3100)+'));return a.generate(r)}});}')
  // Secondary diagnostic only, never counted in cold acceptance. Same actual adapter, observation wrapper.
  return res.end(diagnosticSource(b.toString())+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){const start=performance.now();globalThis.__stage47Profile={};try{return await a.generate(r)}finally{console.log("__STAGE47_GENERATE__"+(performance.now()-start));console.log("__STAGE47_PROFILE__"+JSON.stringify(globalThis.__stage47Profile))}},validate:async function(r,s){const start=performance.now();try{return await a.validate(r,s)}finally{console.log("__STAGE47_VALIDATE__"+(performance.now()-start))}}});}')
 }
 res.end(b)
});
(async()=>{await new Promise(r=>serve.listen(0,'127.0.0.1',r));let b;try{
 const Artifacts=Object.fromEntries(['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122201_mathlab.js'].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));Artifacts.suite=hash(fs.readFileSync(__filename));
 b=await (engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const base='http://127.0.0.1:'+serve.address().port,summaries=[];
 for(const [phase,count,seconds] of groups){const rows=[];let previous=[],previousKeys=[],p,c;const file=path.join(out,engine+'-'+phase+'.ndjson');fs.writeFileSync(file,'');
 try{for(let i=0;i<N;i++){
  if(i%100===0){if(c)await c.close();c=await b.newContext();p=await c.newPage();await p.goto(base+'/formal/check.html')}
  const seed=hash('MathLAB-stage47-122201-native-v1|'+phase+'|'+i).slice(0,32),req={material:'122201',mode:'exam',phase,count,seed,previous};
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
 for(const scene of ['timed','slow','timeout']){const ctx=await b.newContext(),page=await ctx.newPage(),events=[];page.on('console',m=>{if(m.text().startsWith('__STAGE47_'))events.push(m.text())});
 try{await page.goto(base+'/'+scene+'/check.html');const req={material:'122201',mode:'exam',phase,count,seed:hash('MathLAB-stage47-diagnostic|'+phase).slice(0,32),previous:[]};
  const row=await page.evaluate(async({req,meta})=>{let prep=[];const start=performance.now(),ctl=MathLABGenerationControl.create({onPreparing:()=>prep.push(performance.now()-start)});const result=await ctl.start(req,meta,()=>true);return {result:{ok:result.ok,code:result.code},ms:performance.now()-start,prep}}, {req,meta});
  await page.waitForTimeout(100);row.scene=scene;row.events=events;row.pass=scene==='timeout'?row.result.ok===false&&row.result.code==='TIMEOUT'&&row.prep.length===1&&row.prep[0]>=290&&row.ms>=2990:row.result.ok===true&&row.ms<3000&&(scene!=='slow'||row.prep.length===1&&row.prep[0]>=290);
  if(scene==='timed'){const a=events.find(x=>x.startsWith('__STAGE47_GENERATE__')),v=events.find(x=>x.startsWith('__STAGE47_VALIDATE__'));if(a&&v){row.generateMs=Number(a.slice('__STAGE47_GENERATE__'.length));row.validateMs=Number(v.slice('__STAGE47_VALIDATE__'.length));row.otherWorkerAndCommunicationMs=row.ms-row.generateMs-row.validateMs;const profile=events.find(x=>x.startsWith('__STAGE47_PROFILE__'));if(profile){const z=JSON.parse(profile.slice('__STAGE47_PROFILE__'.length));row.profile=z;row.planMs=z.examSlots?.ms||0;row.candidatePreparationMeasuredMs=z.domain?.ms||0;row.selectInclusiveMs=z.select?.ms||0;row.selectExclusiveOfDomainMs=row.selectInclusiveMs-row.candidatePreparationMeasuredMs;row.otherGenerationMs=row.generateMs-row.planMs-row.selectInclusiveMs}else row.profileUnobserved=true}else row.breakdownUnobserved=true}
  secondary.push(row);if(!row.pass)process.exitCode=1
 }finally{await ctx.close()}}
 fs.writeFileSync(path.join(out,engine+'-'+phase+'-diagnostics.json'),JSON.stringify(secondary,null,2)+'\n');
 }
}finally{if(b)await b.close();serve.close()}})().catch(e=>{console.error(e);process.exitCode=1;serve.close()});
