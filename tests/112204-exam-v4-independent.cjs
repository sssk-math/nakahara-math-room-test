/* Independent phase-specific six-question quota and arithmetic verification. Only a read-only module export is added in VM. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../mathlab/112204_mathlab.js'),'utf8');
const out=process.env.MATHLAB_ARTIFACT_DIR||path.resolve('artifacts/exam-v4-generation');fs.mkdirSync(out,{recursive:true});
const sha=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const plain=x=>JSON.parse(JSON.stringify(x));
const tag='root.MathLab112204Generation=modules["generation-interface"].generationInterface;';
assert.equal(source.split(tag).length,2);
function load(){const c={console,performance,crypto:crypto.webcrypto};vm.createContext(c);vm.runInContext(source.replace(tag,tag+'root.__auditModules=modules;'),c);return c;}
const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const abs=x=>x<0n?-x:x,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a};
const sum=a=>a.reduce((x,y)=>x+y,0),eq=(a,b,msg)=>assert.deepEqual(a,b,msg);
const sorted=a=>a.slice().sort((a,b)=>a-b);
function verifyQuestion(q){
 const id=q.patternId,ts=q.terms;assert.ok(Number.isInteger(id)&&OPS[id]);assert.equal(ts.length,OPS[id].length+1);
 let a=1n,b=1n,m=[],d=[],neg=0,fc=0,tc=0,kc=0,ic=0,units=0,expanded=0;
 for(const [i,[n,z]] of ts.entries()){
  assert(Number.isInteger(n)&&Number.isInteger(z)&&n&&z>=1&&Math.abs(n)<=20&&z<=20&&gcd(BigInt(n),BigInt(z))===1n);
  if(Math.abs(n)===1&&z===1){assert(i===0&&OPS[id][0]==='D','integer ±1 prohibited in this position');units++;}
  neg+=Number(n<0);ic+=Number(z===1);fc+=Number(z!==1);tc+=Number(z!==1&&Math.abs(n)<z);kc+=Number(z>1&&Math.abs(n)>z);
  expanded+=Number(Math.abs(n)>9)+Number(z>9);
  if(i&&OPS[id][i-1]==='D'){a*=BigInt(z);b*=BigInt(n);d.push([n,z]);}else{a*=BigInt(n);b*=BigInt(z);m.push([n,z]);}
 }
 assert(fc>0);if(b<0n){a=-a;b=-b;}const g=gcd(a,b);a/=g;b/=g;
 assert(abs(a)<=99n&&b<=99n);let answer=b===1n?String(a):(a<0n?'-':'')+'('+abs(a)+')/('+b+')',kind=b===1n?'I':abs(a)<b?'T':'K';
 const cmp=(x,y)=>x[0]-y[0]||x[1]-y[1],identity=JSON.stringify([m.sort(cmp),d.sort(cmp)]);
 eq(q.answer,answer,'BigInt answer');eq(q.answerType,kind);eq(q.identity,identity);eq(q.reduction,g>1n);
 eq(q.sign,a>0n?1:-1);eq(q.operators,OPS[id].split(''));
 return {id,arity:ts.length,neg,fc,tc,kc,ic,units,expanded,sign:a>0n?1:-1,kind,red:g>1n,identity,types:ts.map(([n,z])=>z===1?'I':Math.abs(n)<z?'T':'K').join(''),signs:ts.map(([n])=>n>0?'+':'-').join('')};
}
function frequency(questions){
 const f=[Array(21).fill(0),Array(21).fill(0),Array(21).fill(0)];for(let q of questions)for(let [n,z] of q.terms){if(z===1)f[0][Math.abs(n)]++;else{f[1][Math.abs(n)]++;f[2][z]++;}}
 const scores=[[1,9],[10,20]].map(([lo,hi])=>f.reduce((s,c,i)=>{let a=c.slice(Math.max(lo,i===2?2:1),hi+1),n=sum(a);return s+(n?a.length*sum(a.map(z=>z*z))/(n*n)-1:0)},0)/3);
 return {f,scores};
}
const PHASE={early:{arity:[2,2,2,3,3,3],groups:[[1,1,2],[2,2,3]],neg:['1,1,2|2,2,3','1,2,2|1,2,3'],combos:2,frac:11},late:{arity:[2,2,2,3,3,4],groups:[[1,1,2],[2,3],[3]],neg:['1,1,2|1,2|4','1,1,2|2,3|2','1,2,2|1,2|3','1,2,2|2,3|1'],combos:24,frac:12}};
function verifyPacked(r,prev,phase){
 const spec=PHASE[phase];assert(spec);eq(r.examPhase,phase,'packed examPhase');
 eq(r.questionOrder,['e001','e002','e003','e004','e005','e006']);eq(Object.keys(r.questions).sort(),r.questionOrder);
 const qs=r.questionOrder.map(k=>r.questions[k]),z=qs.map(verifyQuestion);
 eq(qs.map(q=>q.problemNumber),[1,2,3,4,5,6]);eq(z.map(q=>q.arity),spec.arity,'arity block order');
 eq(sorted(z.slice(0,3).map(x=>x.id)),[0,1,1]);
 const group=z.filter(x=>x.arity===3).map(x=>x.id);
 assert.equal(group.filter(i=>[2,5].includes(i)).length,1);
 if(phase==='early')eq(sorted(group.filter(i=>[3,4].includes(i))),[3,4]);
 else{assert.equal(group.filter(i=>[3,4].includes(i)).length,1);assert([7,8,9,10,11,12].includes(z[5].id));}
 const blocks=[2,3,...(phase==='late'?[4]:[])].map(a=>z.filter(x=>x.arity===a));
 blocks.forEach((b,i)=>eq(sorted(b.map(x=>x.fc)),spec.groups[i]));
 const neg=blocks.map(b=>sorted(b.map(x=>x.neg)).join(',')).join('|');assert(spec.neg.includes(neg),'negative count distribution '+neg);
 const positives=blocks.map(b=>b.filter(x=>x.sign===1).length);
 const normal=phase==='early'?[1,2]:[1,1,1],mirror=blocks.map((b,i)=>b.length-normal[i]);
 assert(JSON.stringify(positives)===JSON.stringify(normal)||JSON.stringify(positives)===JSON.stringify(mirror),'block sign '+positives);
 eq(sum(z.map(x=>x.neg)),11);eq(sum(z.map(x=>x.ic)),4);eq(sum(z.map(x=>x.fc)),spec.frac);
 const tc=sum(z.map(x=>x.tc)),kc=sum(z.map(x=>x.kc));assert(phase==='early'?((tc===5&&kc===6)||(tc===6&&kc===5)):(tc===6&&kc===6));
 eq(z.slice(0,3).filter(x=>!x.red).length,2);assert(z.slice(3).every(x=>x.red));
 for(let sign of [-1,1])eq(z.filter(x=>x.sign===sign).map(x=>x.kind).sort(),['I','K','T']);
 eq(new Set(z.map(x=>x.identity)).size,6);
 const f=frequency(qs);eq(f.f.map(sum),[4,spec.frac,spec.frac]);
 const reuse=z.filter(x=>prev.includes(x.identity)).length,expanded=z.filter(x=>x.expanded).length;
 return {z,phase,combination:sorted(z.map(x=>x.id)).join(','),neg,positives,tc,kc,reuse,expanded,expandedComponents:sum(z.map(x=>x.expanded)),units:sum(z.map(x=>x.units)),...f};
}
function verifyRaw(d,r,prev,phase){
 eq(d.questions.map(x=>x[4]),r.questionOrder.map(k=>r.questions[k].identity));
 const v=verifyPacked(r,prev,phase);eq(d.meta.examPhase,phase);
 for(let i=0;i<6;i++){const q=v.z[i],row=d.rows[i],raw=d.questions[i];eq(row.id,q.id);eq(row.types,q.types);eq(row.signs,q.signs);eq(raw[0],q.id);eq(raw[2],Number(q.red));eq(raw[3],['I','T','K'].indexOf(q.kind));eq(raw[1],r.questions[r.questionOrder[i]].terms);}
 for(let i=0;i<2;i++)assert(Math.abs(v.scores[i]-d.score[i])<1e-8,'frequency score');
 assert(d.meta.retries<=27&&d.meta.exactPairs<=5000000);
 eq(d.meta.expanded,v.expanded);eq(d.meta.reuse,v.reuse);if(d.meta.layout?.negativeDistribution!==undefined)eq(PHASE[phase].neg[d.meta.layout.negativeDistribution-1],v.neg);if(d.meta.layout?.trueCount!==undefined)eq(d.meta.layout.trueCount,v.tc);
 if(d.meta.layout?.layoutNodes!==undefined)assert(d.meta.layout.layoutNodes<=100000);
 if(d.meta.layout?.tkNodes!==undefined)assert(d.meta.layout.tkNodes<=100000);
 return v;
}
function packRaw(d,phase){const questions={},questionOrder=[];for(let i=0;i<6;i++){let q=d.questions[i],id='e'+String(i+1).padStart(3,'0'),ts=q[1];let a=1n,b=1n;ts.forEach(([n,z],j)=>{if(j&&OPS[q[0]][j-1]==='D'){a*=BigInt(z);b*=BigInt(n)}else{a*=BigInt(n);b*=BigInt(z)}});if(b<0n){a=-a;b=-b;}let g=gcd(a,b);a/=g;b/=g;
 questions[id]={patternId:q[0],terms:ts,identity:q[4],problemNumber:i+1,answerType:['I','T','K'][q[3]],reduction:!!q[2],answer:b===1n?String(a):(a<0n?'-':'')+'('+abs(a)+')/('+b+')',sign:a>0n?1:-1,operators:OPS[q[0]].split('')};questionOrder.push(id);
 }return {questions,questionOrder,examPhase:phase};}
const c=load(),m=c.MathLabMaterial,raw=c.__auditModules.exam,exercise=[],errs=[];
const start=Number(process.env.MATHLAB_EXAM_START||1),end=Number(process.env.MATHLAB_EXAM_END||1000);
const mode=process.env.MATHLAB_MODE||'all',phases=process.env.MATHLAB_EXAM_PHASE?[process.env.MATHLAB_EXAM_PHASE]:['early','late'];
function loadOld(){const p=process.env.MATHLAB_OLD_SOURCE;assert.ok(p,'provide MATHLAB_OLD_SOURCE');const ref={console,performance,crypto:crypto.webcrypto};vm.createContext(ref);vm.runInContext(fs.readFileSync(p,'utf8'),ref);return ref.MathLabMaterial;}
if(mode!=='exam'){
 const baseline=process.env.MATHLAB_BASELINE;
 let old;if(baseline&&fs.existsSync(baseline))old=JSON.parse(fs.readFileSync(baseline,'utf8'));else{const ref=loadOld();old=Array.from({length:5},(_,i)=>({packed:plain(ref.generateRound({roundNumber:i+1}))}));}
 let all=[];
 for(let n=1;n<=5;n++){let r=plain(m.generateRound({roundNumber:n}));eq(r,old[n-1].packed,'formal exercise exact equality');exercise.push({stage:n,hash:sha(r),questions:100});all.push(r);}
 const re=load().MathLabMaterial;for(let n=5;n>=1;n--)eq(sha(plain(re.generateRound({roundNumber:n}))),exercise[n-1].hash);
 fs.writeFileSync(path.join(out,'exercise500.json'),JSON.stringify({sourceSha256:sha(source),exercise,packed:all},null,2));
 console.log('formal500 content/order/metadata exact same + fresh VM reverse access PASS');
}
function combinations(phase){let out=[];for(const a of [2,5]){if(phase==='early')out.push([0,1,1,a,3,4]);else for(const b of [3,4])for(const d of [7,8,9,10,11,12])out.push([0,1,1,a,b,d]);}return out}
function keys(r){return r.questionOrder.map(k=>r.questions[k].identity);}
const mean=xs=>xs.length?sum(xs)/xs.length:null;
const hist=xs=>Object.fromEntries([...new Set(xs)].sort().map(k=>[k,xs.filter(x=>x===k).length]));
const summaries={};
if(mode!=='exercise'){
 let prev=[];
 for(const phase of phases){
 const seq=[],frequencyPairs=[],localErrors=[],csv=['phase,seed,questionNumber,id,terms,answer,identity,expanded,reused'],filename=path.join(out,phase+'-exam-'+start+'-'+end+'.jsonl');fs.writeFileSync(filename,'');
 // A single full run chains early1000 directly into late1. Split CI runs
 // reconstruct their own phase prefix; explicit cross-phase fixtures below
 // exercise the boundary independently on every complete phase run.
 for(let seed=1;seed<=end;seed++){
  try{
   const prevBefore=prev.slice(),t=performance.now(),arg={examPhase:phase,seed,previousQuestionIds:prevBefore},r=plain(m.generateExam(arg)),ms=performance.now()-t;
   const d=plain(raw.generateExam(arg)),v=verifyRaw(d,r,prevBefore,phase);
   if(seed>=start){seq.push({seed,ms,hash:sha(r),...v,meta:d.meta});fs.appendFileSync(filename,JSON.stringify({phase,seed,prior:prevBefore,packed:r,raw:d,verification:v})+'\n');for(let i=0;i<r.questionOrder.length;i++){let q=r.questions[r.questionOrder[i]];csv.push([phase,seed,i+1,q.patternId,JSON.stringify(q.terms),q.answer,q.identity,v.z[i].expanded,prevBefore.includes(q.identity)].map(x=>'"'+String(x).replaceAll('"','""')+'"').join(','));}}
   if(seed<=12||seed%100===0){eq(plain(m.generateExam(arg)),r,'determinism');if(prevBefore.length)eq(plain(m.generateExam({examPhase:phase,seed,previousExam:{questionIdentities:prevBefore}})),r,'previousExam fallback');}
   if(seed<=100&&start===1&&process.env.MATHLAB_SKIP_FREQUENCY!=='1'){
    const off=plain(raw.generateExam({...arg,balance:false})),offv=verifyRaw(off,packRaw(off,phase),prevBefore,phase);
    frequencyPairs.push({seed,on:d,off,prevBefore,onScore:v.scores,offScore:offv.scores,samePlacement:JSON.stringify(d.rows)===JSON.stringify(off.rows)});
   }
   prev=keys(r);
  }catch(e){localErrors.push({phase,seed,error:String(e.stack||e)});console.error('FAIL',phase,seed,e.message);}
  if(seed%100===0)console.log('exam',phase,seed,'verified',seq.length,'failures',localErrors.length);
 }
 const ids=new Set(seq.map(x=>x.combination)),neg=new Set(seq.map(x=>x.neg)),pairs=frequencyPairs.filter(x=>x.samePlacement);
 const fixed=[],fixedDistributions=[];
 if(start===1&&end>=1000){for(const fixedIds of combinations(phase)){const seed='fixed-v4-'+phase+'-'+fixedIds.join(',');try{const r=plain(m.generateExam({examPhase:phase,seed,fixedIds})),v=verifyPacked(r,[],phase);eq(v.combination,sorted(fixedIds).join(','));fixed.push({phase,fixedIds,seed,packed:r});}catch(e){localErrors.push({fixedIds,error:String(e.stack||e)})}}
 if(ids.size!==PHASE[phase].combos)localErrors.push({error:'ID combo coverage '+ids.size});
 if(neg.size!==PHASE[phase].neg.length)localErrors.push({error:'negative distribution coverage '+neg.size});
 if(phase==='early'&&new Set(seq.map(x=>x.tc)).size!==2)localErrors.push({error:'early T/K counts coverage'});
 if(seq.length!==1000)localErrors.push({error:'exam count '+seq.length});
 fs.writeFileSync(path.join(out,phase+'-fixed-combinations.json'),JSON.stringify(fixed));
 for(const fixedIds of combinations(phase))for(let negativeDistribution=1;negativeDistribution<=PHASE[phase].neg.length;negativeDistribution++)for(const trueCount of phase==='early'?[5,6]:[6]){
  const seed='fixed-v4-'+phase+'-'+fixedIds.join(',')+'-'+negativeDistribution+'-'+trueCount;
  try{const r=plain(m.generateExam({examPhase:phase,seed,fixedIds,negativeDistribution,trueCount})),v=verifyPacked(r,[],phase);eq(v.combination,sorted(fixedIds).join(','));eq(v.neg,PHASE[phase].neg[negativeDistribution-1]);eq(v.tc,trueCount);fixedDistributions.push({phase,fixedIds,negativeDistribution,trueCount,seed,packed:r});}
  catch(e){localErrors.push({fixedIds,negativeDistribution,trueCount,error:String(e.stack||e)});}
 }fs.writeFileSync(path.join(out,phase+'-fixed-distributions.json'),JSON.stringify(fixedDistributions));
 }
 const times=seq.map(x=>x.ms).sort((a,b)=>a-b);
 summaries[phase]={examStart:start,examEnd:end,sets:seq.length,questions:seq.length*6,idCount:ids.size,idCombinations:hist(seq.map(x=>x.combination)),fixedIdCount:fixed.length,fixedDistributionCount:fixedDistributions.length,negativeDistributionCount:neg.size,negativeDistributions:hist(seq.map(x=>x.neg)),tkDistribution:hist(seq.map(x=>x.tc+','+x.kc)),reuse:sum(seq.map(x=>x.reuse)),expanded:sum(seq.map(x=>x.expanded)),units:sum(seq.map(x=>x.units)),retries:sum(seq.map(x=>x.meta.retries)),exactPairs:sum(seq.map(x=>x.meta.exactPairs)),meanMs:mean(times),minMs:times[0],medianMs:times[Math.floor(times.length/2)],p95Ms:times[Math.max(0,Math.ceil(times.length*.95)-1)],maxMs:times.at(-1),meanScore:mean(seq.map(x=>x.scores[0])),frequency:{pairs:frequencyPairs.length,samePlacement:pairs.length,onMean:mean(pairs.map(x=>x.onScore[0])),offMean:mean(pairs.map(x=>x.offScore[0])),improved:pairs.filter(x=>x.onScore[0]<x.offScore[0]).length},errors:localErrors};
 errs.push(...localErrors);fs.writeFileSync(path.join(out,phase+'-questions.csv'),csv.join('\n')+'\n');fs.writeFileSync(path.join(out,phase+'-frequency-paired.json'),JSON.stringify(frequencyPairs));console.log('PHASE SUMMARY',phase,summaries[phase]);
 }
 const cross=[],directedCross=[];
 if(start===1){
 for(let seed=1;seed<=12;seed++){
  try{
   const early=plain(m.generateExam({examPhase:'early',seed})),prior=keys(early),late=plain(m.generateExam({examPhase:'late',seed,previousQuestionIds:prior}));verifyPacked(early,[],'early');const v=verifyPacked(late,prior,'late');
   eq(plain(m.generateExam({examPhase:'late',seed,previousExam:{questionIdentities:prior}})),late);
   const again=plain(m.generateExam({examPhase:'early',seed,previousQuestionIds:prior}));const same=verifyPacked(again,prior,'early');
   cross.push({seed,prior,late,samePhase:again,lateOverlap:v.reuse,sameOverlap:same.reuse});
  }catch(e){errs.push({crossSeed:seed,error:String(e.stack||e)});}
 }
 // Find real independently generated early/late collisions, then prove the
 // earlier phase's actual six keys alter the later public result.
 const earlyByKey=new Map();
 for(let seed=1;seed<=60;seed++){const r=plain(m.generateExam({examPhase:'early',seed}));verifyPacked(r,[],'early');for(const k of keys(r))if(!earlyByKey.has(k))earlyByKey.set(k,{seed,r});}
 for(let seed=1;seed<=120&&directedCross.length<12;seed++){
  const baseline=plain(m.generateExam({examPhase:'late',seed}));const k=keys(baseline).find(k=>earlyByKey.has(k));if(!k)continue;
  const early=earlyByKey.get(k),prior=keys(early.r),before=keys(baseline).filter(x=>prior.includes(x)).length;assert(before>0);
  const late=plain(m.generateExam({examPhase:'late',seed,previousQuestionIds:prior})),v=verifyPacked(late,prior,'late');
  directedCross.push({earlySeed:early.seed,lateSeed:seed,early:early.r,baseline,late,beforeOverlap:before,afterOverlap:v.reuse});
 }
 if(!directedCross.length)errs.push({error:'directed actual cross-phase collision unavailable; cannot prove history effect'});
 fs.writeFileSync(path.join(out,'cross-phase-directed-collisions.json'),JSON.stringify(directedCross));
 for(const phase of phases){
  try{
   // Intentionally empty sampled pools are a controlled failure injection,
   // not a naturally observed candidate shortage. Full public failure path
   // is separately tested by UI and exact-scope integration.
   assert.throws(()=>raw.generateExam({examPhase:phase,seed:'failure',forceEmptyPools:true,maxAttempts:0}));
   assert.throws(()=>raw.generateExam({examPhase:phase,seed:'bad-cap',maxAttempts:28}));
   verifyPacked(plain(m.generateExam({examPhase:phase,seed:'after-failure'})),[],phase);
  }catch(e){errs.push({failurePhase:phase,error:String(e.stack||e)});}
 }
 fs.writeFileSync(path.join(out,'cross-phase-history.json'),JSON.stringify(cross));
 }
 const result={sourceSha256:sha(source),phaseSummaries:summaries,crossPhaseChecks:cross.length,directedCrossCases:directedCross.length,directedCrossBefore:sum(directedCross.map(x=>x.beforeOverlap)),directedCrossAfter:sum(directedCross.map(x=>x.afterOverlap)),crossPhaseOverlap:sum(cross.map(x=>x.lateOverlap)),directedSamePhaseOverlap:sum(cross.map(x=>x.sameOverlap)),errors:errs};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(result,null,2));console.log('SUMMARY',result);if(errs.length)process.exitCode=1;
}
