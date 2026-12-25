/* Independent six-question quota and arithmetic verification. Only a read-only module export is added in VM. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../mathlab/112204_mathlab.js'),'utf8');
const out=process.env.MATHLAB_ARTIFACT_DIR||path.resolve('artifacts/exam-v3-generation');fs.mkdirSync(out,{recursive:true});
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
function verifyPacked(r,prev){
 eq(r.questionOrder,['e001','e002','e003','e004','e005','e006']);eq(Object.keys(r.questions).sort(),r.questionOrder);
 const qs=r.questionOrder.map(k=>r.questions[k]),z=qs.map(verifyQuestion);
 eq(qs.map(q=>q.problemNumber),[1,2,3,4,5,6]);
 eq(z.map(q=>q.arity),[2,2,3,3,4,4],'arity block order');
 eq(sorted(z.slice(0,2).map(x=>x.id)),[0,1]);
 assert(z.slice(2,4).filter(x=>[2,5].includes(x.id)).length===1&&z.slice(2,4).filter(x=>[3,4].includes(x.id)).length===1);
 assert(z.slice(4).filter(x=>[7,8,9].includes(x.id)).length===1&&z.slice(4).filter(x=>[10,11,12].includes(x.id)).length===1);
 for(const [i,t] of [[0,[[1,2],[1,2]]],[2,[[1,2],[2,3]]],[4,[[3,4],[3,3]]]]){
  const b=z.slice(i,i+2);eq(sorted(b.map(x=>x.neg)),t[0]);eq(sorted(b.map(x=>x.fc)),t[1]);eq(sorted(b.map(x=>x.sign)),[-1,1]);
 }
 eq([sum(z.map(x=>x.neg)),sum(z.map(x=>x.ic)),sum(z.map(x=>x.tc)),sum(z.map(x=>x.kc))],[13,4,7,7]);
 eq(z.slice(0,2).filter(x=>!x.red).length,1);assert(z.slice(2).every(x=>x.red));
 for(let sign of [-1,1])eq(z.filter(x=>x.sign===sign).map(x=>x.kind).sort(),['I','K','T']);
 eq(new Set(z.map(x=>x.identity)).size,6);
 const f=frequency(qs);eq(f.f.map(sum),[4,14,14]);
 let reuse=z.filter(x=>prev.includes(x.identity)).length,expanded=z.filter(x=>x.expanded).length;
 return {z,combination:sorted(z.map(x=>x.id)).join(','),reuse,expanded,expandedComponents:sum(z.map(x=>x.expanded)),units:sum(z.map(x=>x.units)),...f};
}
function verifyRaw(d,r,prev){
 eq(d.questions.map(x=>x[4]),r.questionOrder.map(k=>r.questions[k].identity));
 const v=verifyPacked(r,prev);
 for(let i=0;i<6;i++){const q=v.z[i],row=d.rows[i],raw=d.questions[i];eq(row.id,q.id);eq(row.types,q.types);eq(row.signs,q.signs);eq(raw[0],q.id);eq(raw[2],Number(q.red));eq(raw[3],['I','T','K'].indexOf(q.kind));eq(raw[1],r.questions[r.questionOrder[i]].terms);}
 for(let i=0;i<2;i++)assert(Math.abs(v.scores[i]-d.score[i])<1e-8,'frequency score');
 assert(d.meta.retries<=27&&d.meta.exactPairs<=5000000);
 eq(d.meta.expanded,v.expanded);eq(d.meta.reuse,v.reuse);
 return v;
}
function packRaw(d){const questions={},questionOrder=[];for(let i=0;i<6;i++){let q=d.questions[i],id='e'+String(i+1).padStart(3,'0'),ts=q[1];let a=1n,b=1n;ts.forEach(([n,z],j)=>{if(j&&OPS[q[0]][j-1]==='D'){a*=BigInt(z);b*=BigInt(n)}else{a*=BigInt(n);b*=BigInt(z)}});if(b<0n){a=-a;b=-b;}let g=gcd(a,b);a/=g;b/=g;
 questions[id]={patternId:q[0],terms:ts,identity:q[4],problemNumber:i+1,answerType:['I','T','K'][q[3]],reduction:!!q[2],answer:b===1n?String(a):(a<0n?'-':'')+'('+abs(a)+')/('+b+')',sign:a>0n?1:-1,operators:OPS[q[0]].split('')};questionOrder.push(id);
 }return {questions,questionOrder};}
const c=load(),m=c.MathLabMaterial,raw=c.__auditModules.exam,exercise=[],errs=[],seq=[];
const start=Number(process.env.MATHLAB_EXAM_START||1),end=Number(process.env.MATHLAB_EXAM_END||1000);
const mode=process.env.MATHLAB_MODE||'all';
if(mode!=='exam'){
 const baseline=process.env.MATHLAB_BASELINE||path.resolve(__dirname,'../../../unitv2-retest-generation/formal/exercise-0.json');
 let old;if(fs.existsSync(baseline))old=JSON.parse(fs.readFileSync(baseline,'utf8'));else{const p=process.env.MATHLAB_OLD_SOURCE;assert.ok(p,'provide MATHLAB_BASELINE or MATHLAB_OLD_SOURCE');const ref={console,performance,crypto:crypto.webcrypto};vm.createContext(ref);vm.runInContext(fs.readFileSync(p,'utf8'),ref);old=Array.from({length:5},(_,i)=>({packed:plain(ref.MathLabMaterial.generateRound({roundNumber:i+1}))}));}
 for(let n=1;n<=5;n++){let r=plain(m.generateRound({roundNumber:n}));eq(r,old[n-1].packed,'formal exercise exact equality');exercise.push({stage:n,hash:sha(r),questions:100});}
 const re=load().MathLabMaterial;for(let n=5;n>=1;n--)eq(sha(plain(re.generateRound({roundNumber:n}))),exercise[n-1].hash);
 fs.writeFileSync(path.join(out,'exercise500.json'),JSON.stringify(exercise,null,2));
 console.log('formal500 content/order/metadata exact same + fresh VM reverse access PASS');
}
if(mode!=='exercise'){
 const filename=path.join(out,'exam-'+start+'-'+end+'.jsonl');fs.writeFileSync(filename,'');let prev=[],frequencyPairs=[];const csv=['seed,questionNumber,id,terms,answer,identity,expanded,reused'];
 for(let seed=1;seed<=end;seed++){
  try{
   const prevBefore=prev.slice(),t=performance.now(),r=plain(m.generateExam({seed,previousQuestionIds:prevBefore})),ms=performance.now()-t;
   const d=plain(raw.generateExam({seed,previousQuestionIds:prevBefore})),v=verifyRaw(d,r,prevBefore);
   if(seed>=start){seq.push({seed,ms,hash:sha(r),...v,meta:d.meta});fs.appendFileSync(filename,JSON.stringify({seed,prior:prevBefore,packed:r,raw:d,verification:v})+'\n');for(let i=0;i<r.questionOrder.length;i++){let q=r.questions[r.questionOrder[i]];csv.push([seed,i+1,q.patternId,JSON.stringify(q.terms),q.answer,q.identity,v.z[i].expanded,prevBefore.includes(q.identity)].map(x=>'"'+String(x).replaceAll('"','""')+'"').join(','));}}
   if(seed<=12||seed%100===0){eq(plain(m.generateExam({seed,previousQuestionIds:prevBefore})),r,'determinism');if(prevBefore.length)eq(plain(m.generateExam({seed,previousExam:{questionIdentities:prevBefore}})),r,'previousExam fallback');}
   if(seed<=100&&start===1&&process.env.MATHLAB_SKIP_FREQUENCY!=='1'){
    const off=plain(raw.generateExam({seed,previousQuestionIds:prevBefore,balance:false})),offv=verifyRaw(off,packRaw(off),prevBefore);
    frequencyPairs.push({seed,on:d,off,prevBefore,onScore:v.scores,offScore:offv.scores,samePlacement:JSON.stringify(d.rows)===JSON.stringify(off.rows)});
   }
   prev=r.questionOrder.map(k=>r.questions[k].identity);
  }catch(e){errs.push({seed,error:String(e.stack||e)});console.error('FAIL',seed,e.message);}
  if(seed%100===0)console.log('exam',seed,'verified',seq.length,'failures',errs.length);
 }
 const historyChecks=[];
 if(start===1&&process.env.MATHLAB_OLD_SOURCE){
  const ref={console,performance,crypto:crypto.webcrypto};vm.createContext(ref);vm.runInContext(fs.readFileSync(process.env.MATHLAB_OLD_SOURCE,'utf8'),ref);
  const old=plain(ref.MathLabMaterial.generateExam({seed:9})),keys=old.questionOrder.map(k=>old.questions[k].identity);assert.equal(keys.length,10);
  const seed='v3-legacy-history',r=plain(m.generateExam({seed,previousQuestionIds:keys})),rawResult=plain(raw.generateExam({seed,previousQuestionIds:keys}));verifyRaw(rawResult,r,keys);
  eq(plain(m.generateExam({seed,previousExam:{questionIdentities:keys}})),r);
  const blank=plain(m.generateExam({seed}));eq(plain(m.generateExam({seed,previousQuestionIds:keys.slice(0,5)})),blank);
  eq(plain(m.generateExam({seed,previousQuestionIds:Array(6).fill(keys[0])})),blank);
  historyChecks.push({legacyTen:keys,raw:rawResult,actual:r,malformedIgnored:true});
  fs.writeFileSync(path.join(out,'history-contract.json'),JSON.stringify(historyChecks));
 }
 const ids=new Set(seq.map(x=>x.combination)),pairs=frequencyPairs.filter(x=>x.samePlacement);
 const fixedCombinations=[];if(start===1&&end>=1000){for(const a of [2,5])for(const b of [3,4])for(const d of [7,8,9])for(const e of [10,11,12]){const fixedIds=[0,1,a,b,d,e],seed='fixed-v3-'+fixedIds.join(',');try{const r=plain(m.generateExam({seed,fixedIds})),v=verifyPacked(r,[]);eq(v.combination,sorted(fixedIds).join(','));fixedCombinations.push({fixedIds,seed,packed:r});}catch(e){errs.push({fixedIds,error:String(e.stack||e)})}}fs.writeFileSync(path.join(out,'36-fixed-id-combinations.json'),JSON.stringify(fixedCombinations));}
 if(start===1&&end>=1000&&ids.size!==36)errs.push({error:'ID combo coverage '+ids.size});
 if(start===1&&end>=1000&&seq.length!==1000)errs.push({error:'exam count '+seq.length});
 const mean=(xs)=>xs.length?sum(xs)/xs.length:null;
 const summary={sourceSha256:sha(source),examStart:start,examEnd:end,sets:seq.length,questions:seq.length*6,historyChecks:historyChecks.length,idCount:ids.size,fixedIdCount:fixedCombinations.length,idCombinations:[...ids].sort(),reuse:sum(seq.map(x=>x.reuse)),expanded:sum(seq.map(x=>x.expanded)),units:sum(seq.map(x=>x.units)),retries:sum(seq.map(x=>x.meta.retries)),exactPairs:sum(seq.map(x=>x.meta.exactPairs)),meanMs:mean(seq.map(x=>x.ms)),meanScore:mean(seq.map(x=>x.scores[0])),frequency:{pairs:frequencyPairs.length,samePlacement:pairs.length,onMean:mean(pairs.map(x=>x.onScore[0])),offMean:mean(pairs.map(x=>x.offScore[0])),improved:pairs.filter(x=>x.onScore[0]<x.offScore[0]).length},errors:errs};
 fs.writeFileSync(path.join(out,'questions.csv'),csv.join('\n')+'\n');fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2));fs.writeFileSync(path.join(out,'frequency-paired.json'),JSON.stringify(frequencyPairs));console.log(summary);
 if(errs.length)process.exitCode=1;
}
