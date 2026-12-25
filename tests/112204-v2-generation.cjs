const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../mathlab/112204_mathlab.js'),'utf8');
const out=process.env.MATHLAB_ARTIFACT_DIR||path.resolve('artifacts/112204-v2-generation');fs.mkdirSync(out,{recursive:true});
const hash=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const seedIndex=Number(process.env.MATHLAB_SEED_INDEX??-1);
const examStart=Number(process.env.MATHLAB_EXAM_START??1),examEnd=Number(process.env.MATHLAB_EXAM_END??1000);
function load(src=source,tag=null,balance=true){
 const m='root.MathLab112204Generation=modules["generation-interface"].generationInterface;';
 assert.equal(src.split(m).length,2);src=src.replace(m,m+'root.__modules=modules;');
 if(tag!==null){const marker="seed:stageSeed(n,'numbers')";assert.equal(src.split(marker).length,2);src=src.replace(marker,marker+'+":"+JSON.stringify('+JSON.stringify(tag)+')');}
 if(!balance){const marker="seed:stageSeed(n,'numbers')";assert.equal(src.split(marker).length,2);src=src.replace('planner:(rng)=>generatePlacement(n,rng,priorRows)','balance:false,planner:(rng)=>generatePlacement(n,rng,priorRows)');}
 const c={console,performance,crypto:crypto.webcrypto};c.globalThis=c;c.window=c;vm.createContext(c);vm.runInContext(src,c);return c;
}
const ops=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const abs=x=>x<0n?-x:x,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a};
const errors=[],summary=[],rowsCsv=['mode,seed,stage,number,id,terms,answer,red,kind,identity,tier'];
function question(q,prior,base,ext,strict=true){
 const fail=(msg)=>{throw Error(msg+': '+JSON.stringify(q))};
 let A=1n,B=1n,m=[],d=[];let expanded=0,unitsAllowed=0;
 q.terms.forEach(([n,z],i)=>{if(!Number.isInteger(n)||!Number.isInteger(z)||!n||z<1||Math.abs(n)>ext||z>ext||gcd(BigInt(n),BigInt(z))!==1n)fail('operand range/reduction');
  if(Math.abs(n)===1&&z===1){if(strict&&(i>0||ops[q.patternId][0]==='M'))fail('forbidden unit');unitsAllowed++;}
  expanded+=Number(Math.abs(n)>base)+Number(z>base);
  if(i&&ops[q.patternId][i-1]==='D'){A*=BigInt(z);B*=BigInt(n);d.push([n,z]);}else{A*=BigInt(n);B*=BigInt(z);m.push([n,z]);}});
 if(q.terms.length!==ops[q.patternId].length+1||q.terms.every(x=>x[1]===1))fail('arity/fraction');
 if(B<0n){A=-A;B=-B;}const g=gcd(A,B),a=A/g,b=B/g;
 const ans=b===1n?String(a):(a<0n?'-':'')+'('+abs(a)+')/('+b+')';
 const sort=(x,y)=>x[0]-y[0]||x[1]-y[1],identity=JSON.stringify([m.sort(sort),d.sort(sort)]);
 if(abs(a)>99n||b>99n||ans!==q.answer||identity!==q.identity||q.reduction!==(g>1n)||q.answerType!==(b===1n?'I':abs(a)<b?'T':'K'))fail('independent arithmetic/key');
 return {expanded,unitsAllowed,tier:expanded?2:prior.has(identity)?1:0};
}
function stats(r,prior,base,ext,mode,seed,stage,strict=true){
 const used=new Set(),frequencies=[{}, {}, {}],tiers=[0,0,0];let expandedComponents=0,unitsAllowed=0;
 for(const [i,k] of r.questionOrder.entries()){const q=r.questions[k],z=question(q,prior,base,ext,strict);assert(!used.has(q.identity));used.add(q.identity);tiers[z.tier]++;expandedComponents+=z.expanded;unitsAllowed+=z.unitsAllowed;
  for(const [n,d] of q.terms){const inc=(i,v)=>frequencies[i][v]=(frequencies[i][v]||0)+1;if(d===1)inc(0,Math.abs(n));else{inc(1,Math.abs(n));inc(2,d);}}
  const csv=[mode,seed,stage,q.problemNumber,q.patternId,JSON.stringify(q.terms),q.answer,q.reduction,q.answerType,q.identity,z.tier].map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',');
  rowsCsv.push(csv);
 }
 const score=(lo,hi)=>frequencies.reduce((s,f,i)=>{const start=Math.max(lo,i===2?2:1),a=Array.from({length:hi-start+1},(_,j)=>f[start+j]||0),n=a.reduce((x,y)=>x+y,0);return s+(n?a.length*a.reduce((x,y)=>x+y*y,0)/(n*n)-1:0);},0)/3;
 return {mode,seed,stage,hash:hash(r),tiers,expandedComponents,unitsAllowed,frequencies,baseScore:score(1,base),expandedScore:score(base+1,ext)};
}
function save(name,x){fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(x));}
const flat=x=>JSON.parse(JSON.stringify(x));
function chain(tag,mode,balance=true,src=source,strict=true){
 const c=load(src,tag,balance),m=c.MathLabMaterial,api=c.__modules['generation-interface'];const prior=new Set(),all=[];
 for(let stage=1;stage<=5;stage++){
  let t=performance.now();const r=flat(m.generateRound({roundNumber:stage})),ms=performance.now()-t;assert.equal(r.questionOrder.length,100);assert.equal(m.isCompatibleRound(r),true);
  assert.deepEqual(r.questionOrder,Array.from({length:100},(_,i)=>'q'+String((stage-1)*100+i+1).padStart(3,'0')));
  const raw=flat(api.exerciseDiagnostics(stage));assert.equal(raw.questions.length,100);
  const item=stats(r,prior,stage>=4?20:9,stage>=4?30:20,mode,tag??0,stage,strict);item.ms=ms;item.meta=raw.meta;summary.push(item);
  for(const k of r.questionOrder){assert.ok(m.validateQuestion(r.questions[k]));prior.add(r.questions[k].identity);}
  all.push({...raw,packed:r});console.log(mode,tag??0,stage,item.hash,item.tiers,'ms',Math.round(ms));
 }
 save(mode+'-'+(tag??0),all);return all;
}
function attempt(name,fn){try{return fn();}catch(e){errors.push({name,error:String(e.stack||e)});console.error('FAIL',name,e.message);}}
if(process.env.MATHLAB_MODE!=='exam'){
 const selectors=seedIndex<0?Array.from({length:10},(_,i)=>i):[seedIndex];
 for(const seed of selectors)attempt('exercise '+seed,()=>{const tag=seed===0?null:seed,first=chain(tag,'exercise');if(seed===0||seed===1){const again=chain(tag,'repeat');assert.deepEqual(again.map(x=>x.packed),first.map(x=>x.packed));}if(seed===0||seed===1||seed===2){const off=chain(tag,'unbalanced',false);for(let i=0;i<5;i++)assert.deepEqual(off[i].rows,first[i].rows,'paired placement');}});
 const old=process.env.MATHLAB_OLD_SOURCE;if(old&&selectors.includes(0))attempt('old',()=>chain(null,'old',true,fs.readFileSync(old,'utf8'),false));
 if(seedIndex<=0){const c=load(),a=c.__modules.common;
 // Actual exact generator boundary, no generation code changed. Fixed I/T row with +1
 // as a multiplication operand must have zero matches with integer unit term.
 const candidates=Array.from(a.exactCandidates(0,'IT','++',[[0,1]],0,{base:9,max:9}));
 const bad=candidates.filter(q=>q[1].some(([n,d],i)=>Math.abs(n)===1&&d===1));save('exact-unit-boundary',{all:candidates.length,forbidden:bad,valid:bad.map(q=>a.candidate(q[0],q[1],9)!==null)});
 if(bad.length)errors.push({name:'exact-unit-boundary',error:'forbidden unit candidates yielded: '+bad.length});}
}
if(process.env.MATHLAB_MODE!=='exercise'){
 const c=load(),m=c.MathLabMaterial,rawApi=c.__modules.exam,seq=path.join(out,'exam-'+examStart+'-'+examEnd+'.jsonl');fs.writeFileSync(seq,'');let prev=[];
 // Split jobs still reconstruct previous exams from seed 1; independently
 // deterministic previous-exam chain, not reset at split boundaries.
 for(let seed=1;seed<=examEnd;seed++)attempt('exam '+seed,()=>{
  let t=performance.now();const prevKeys=prev.slice(),r=flat(m.generateExam({seed,previousQuestionIds:prevKeys})),ms=performance.now()-t;
  const raw=flat(rawApi.generateExam({seed,previousQuestionIds:prevKeys}));
  assert.deepEqual(raw.questions.map(q=>q[4]),r.questionOrder.map(k=>r.questions[k].identity));assert.equal(r.questionOrder.length,10);
  if(seed>=examStart){const s=stats(r,new Set(prev),9,20,'exam',seed,'exam');summary.push({...s,ms,meta:raw.meta});
   fs.appendFileSync(seq,JSON.stringify({...raw,seed,packed:r,prior:prevKeys})+'\n');
   if(seed<=12||seed%100===0)assert.deepEqual(flat(m.generateExam({seed,previousQuestionIds:prevKeys})),r,'seed reproducibility');
  }
  prev=r.questionOrder.map(k=>r.questions[k].identity);
  if(seed%100===0)console.log('exam',seed,'complete',Math.round(ms));
 });
}
save('summary',{sourceSha256:hash(source),node:process.version,summary,errors});
fs.writeFileSync(path.join(out,'questions.csv'),rowsCsv.join('\n')+'\n');console.log('SUMMARY',summary.length,errors.length);if(errors.length)process.exitCode=1;
