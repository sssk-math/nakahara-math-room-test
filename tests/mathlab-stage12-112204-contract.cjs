'use strict';
// Independent external oracle: expected tables extracted verbatim from the
// SHA-verified formal Markdown, not from generator or product validator.
const A=require('node:assert/strict'),F=require('node:fs'),P=require('node:path'),C=require('node:crypto'),VM=require('node:vm'),OS=require('node:os'),{performance}=require('node:perf_hooks');
const fixturePath=F.existsSync(P.join(__dirname,'fixtures/112204-formal-tables.json'))?P.join(__dirname,'fixtures/112204-formal-tables.json'):P.join(__dirname,'formal-tables.json');
const spec=JSON.parse(F.readFileSync(fixturePath)),T=spec.tables112204.map(x=>x.rows),sha=x=>C.createHash('sha256').update(x).digest('hex');
const abs=a=>a<0n?-a:a,gcd=(a,b)=>b===0n?abs(a):gcd(b,a%b),sum=a=>a.reduce((s,x)=>s+x,0),prod=a=>a.reduce((s,x)=>s*BigInt(x),1n),num=x=>Number(x),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),count=(a,p)=>a.filter(p).length,sort=a=>a.slice().sort((x,y)=>x-y),clone=structuredClone;
function rat(a,b){A.notEqual(b,0n);const g=gcd(a,b)*(b<0n?-1n:1n);return [a/g,b/g]}
const op=s=>s.replace(/×/g,'M').replace(/÷/g,'D'),sg=s=>s.replace(/[＋]/g,'+').replace(/[−]/g,'-'),fi=s=>s.replace(/[TKX]/g,'F'),tk=s=>s.replace(/I/g,'').split('').sort().reverse().join(''),nums=s=>s==='―'?[]:s.split(/[／/・,]/).map(Number);
const ops=[...new Set(T[1].map(x=>op(x[1])))],ids=new Map(T[1].map(r=>[JSON.stringify([op(r[1]),+r[2],+r[3]]),r[0]]));
A.equal(ids.size,79);A.equal(sum(Object.values(spec.formalSpecFiles).map(x=>x.ids.length)),169);
function hist(a,f=x=>x){let h=new Map;for(const v of a){const k=f(v);h.set(k,(h.get(k)||0)+1)}return h}
function counts(rows,key,kinds){let m=hist(rows,key);return kinds.map(k=>m.get(k)||0)}
function verifyCounts(rows,key,exp,label){let act=hist(rows,key);for(const [k,n] of Object.entries(exp)){A.equal(act.get(k)||0,n,label+' '+k);act.delete(k)}A.equal(act.size,0,label+' extra categories');}
function kinds(rows){return counts(rows,x=>x.kind,['I','T','K'])}
function types(rows){return ['I','T','K'].map(t=>sum(rows.map(x=>count(x.types.split(''),c=>c===t))))}
function reduction(rows){return [count(rows,x=>!x.reduced),count(rows,x=>x.reduced)]}
function range(text){let s=text.match(/\d+/g).map(Number);return [s[0],s.at(-1)]}
const opListShape=(r)=>Object.fromEntries(r.split(', ').map(x=>x.split(':')).map(([x,v])=>[op(x),+v]));
function readQuestion(q,number,block,ext,historical=false){
 A(q&&typeof q==='object'&&Array.isArray(q.terms)&&Array.isArray(q.ops));A.equal(q.number,number);let code=q.ops.map(x=>x==='*'?'M':x==='/'?'D':'?').join('');A(ops.includes(code)&&q.ops.length===code.length&&q.terms.length===code.length+1);
 let n=1n,d=1n,multi=[],div=[],numeratorFactors=[],denominatorFactors=[];const raw=q.terms.map((x,j)=>{
  A(Array.isArray(x)&&x.length===2&&x.every(Number.isSafeInteger)&&x[0]!==0&&x[1]>=1&&Math.abs(x[0])<=ext&&x[1]<=ext&&gcd(BigInt(x[0]),BigInt(x[1]))===1n);A(!(x[1]===1&&Math.abs(x[0])===1)||j===0&&code[0]==='D');
  const isDiv=j>0&&code[j-1]==='D';(isDiv?div:multi).push(x);if(isDiv){n*=BigInt(x[1]);d*=BigInt(x[0]);numeratorFactors.push(x[1]);denominatorFactors.push(x[0]);}else{n*=BigInt(x[0]);d*=BigInt(x[1]);numeratorFactors.push(x[0]);denominatorFactors.push(x[1]);}[n,d]=rat(n,d);return x;
 });
 let [A0,B0]=[prod(numeratorFactors),prod(denominatorFactors)];if(B0<0n){A0=-A0;B0=-B0};A.deepEqual(rat(A0,B0),[n,d]);A(abs(n)<=99n&&d<=99n);A.deepEqual(q.answer,[Number(n),Number(d)]);
 const fraction=raw.filter(x=>x[1]>1).length;A(fraction>0);const types=raw.map(([a,b])=>b===1?'I':Math.abs(a)<b?'T':'K').join(''),signs=raw.map(([a])=>a<0?'-':'+').join(''),kind=d===1n?'I':abs(n)<d?'T':'K',reduced=gcd(A0,B0)>1n;
 const id=ids.get(JSON.stringify([code,count(multi,x=>x[1]>1),count(div,x=>x[1]>1)]));A.notEqual(id,undefined);
 const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1],key=JSON.stringify([multi.slice().sort(cmp),div.slice().sort(cmp)]);
 if(!historical){A.equal(q.id,id);A.deepEqual(q.attrs,{signs,types,reduction:reduced,answer_kind:kind,block});}
 return {raw,op:code,id,types,fi:fi(types),tk:tk(types),signs,neg:count(raw,x=>x[0]<0),arity:raw.length,f:fraction,reduced,kind,positive:n>0n,key,answer:q.answer,rawProduct:[String(A0),String(B0)]}
}
function rng(seed,salt){let s=seed+':112204:exam:'+salt,h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
function draw(phase,seed){const r=rng(seed,'plan-v8'),pick=x=>x[Math.floor(r()*x.length)],chosen=['M','D','D',pick(['MM','DD'])];if(phase==='early')chosen.push('MD','DM');else chosen.push(pick(['MD','DM']),pick(['MMD','MDM','DMM','MDD','DMD','DDM']));const negative_distribution=1+Math.floor(r()*(phase==='early'?2:4)),true_count=pick(phase==='early'?[5,6]:[6]);return {ops:chosen.sort((a,b)=>ops.indexOf(a)-ops.indexOf(b)),negative_distribution,true_count}}
function frequency(rows,base,ext,stage){const fs=[new Map(),new Map(),new Map()],inc=(m,k)=>m.set(k,(m.get(k)||0)+1);
 let expanded=0,expandedComponents=0;for(const r of rows){let e=0;for(const [n,d] of r.raw){if(d===1)inc(fs[0],Math.abs(n));else{inc(fs[1],Math.abs(n));inc(fs[2],d)}e+=Number(Math.abs(n)>base)+Number(d>base)}expanded+=Number(e>0);expandedComponents+=e;}
 function score(lo,hi){const groups=fs.map((m,j)=>{const begin=Math.max(lo,j===2?2:1),k=hi-begin+1,cs=arr(k,i=>m.get(begin+i)||0),N=sum(cs),S=sum(cs.map(c=>c*c));return {k,N,S,score:N?k*S/N**2-1:0}});return {groups,total:sum(groups.map(g=>g.score))/3}}
 const basic=score(1,base),extension=score(base+1,ext),current=score(1,expanded?ext:base);
 return {frequency:stage===1?current.total:basic.total,frequency_base:basic.total,frequency_extended:extension.total,frequency_current_range:current.total,expanded,expandedComponents,counts:fs.map(m=>Object.fromEntries(m)),basic,extension,current};
}
function layerCheck(mode,stage,plan,rs,prev,metrics){const t=plan.candidate_layer,tiers=mode==='practice'&&stage===1?[0,2]:[0,1,2];A(tiers.includes(t));
 const keys=mode==='exam'?['ops','negative_distribution','true_count','candidate_layer']:stage<3?['stage','candidate_layer']:['stage','idSets','signSets','fractionSets','candidate_layer'];
 const old=new Set(prev.map(x=>x.key));metrics.previousOverlap=count(rs,x=>old.has(x.key));metrics.layer=t;
 if(t!==0){keys.push('layer_proof');const pre=tiers.slice(0,tiers.indexOf(t));A(Array.isArray(plan.layer_proof)&&plan.layer_proof.length===pre.length);for(let i=0;i<pre.length;i++){let p=plan.layer_proof[i];A.equal(p.tier,pre[i]);A.equal(p.scope,'all_allowed_placements');A.equal(p.status,'exhausted');A(Number.isSafeInteger(p.specsVisited)&&p.specsVisited>0);}metrics.proofNeedsFullIndependentReview=true;}
 A.deepEqual(Object.keys(plan).sort(),keys.sort());if(t===0)A.equal(metrics.previousOverlap,0);if(t<2)A.equal(metrics.expandedComponents,0);if(t===1)A(metrics.previousOverlap>0);if(t===2)A(metrics.expandedComponents>0);
}
function checkS1(rs,bs){
 T[3].slice(0,-1).forEach((r,i)=>{const b=bs[i];verifyCounts(b,x=>x.op,opListShape(r[3]),'S1 block op');A(b.every(x=>i<3?x.neg===0:x.neg>0));A.deepEqual(reduction(b),nums(r[4]));A.deepEqual(kinds(b),nums(r[5]));});
 const pat=rows=>rows.filter(x=>x[0]!=='合計');for(const [i,b]of [[0,bs[0]],[1,bs[1]],[0,bs[3].filter(x=>x.op==='M')],[1,bs[3].filter(x=>x.op==='D')]])verifyCounts(b,x=>x.types,Object.fromEntries(pat(T[4]).map(x=>[x[0],+x[i+1]])),'S1 2 types');
 for(const r of T[5]){const [a,b]=range(r[0]);A(rs.slice(a-1,b).every(x=>x.fi===fi(r[1])&&x.reduced===(r[2]==='必要')),'S1 numbered FI/reduce')}
 for(const r of T[6]){const b=bs[3].filter(x=>x.op===op(r[0])&&x.signs===sg(r[1]));A.deepEqual(counts(b,x=>x.fi,['FF','FI','IF']),r.slice(2,5).map(Number));}
 for(let i=0;i<=1;i++){let b=bs[i?4:2];verifyCounts(b,x=>x.fi,{FII:1,IFI:1,IIF:1,FFI:1,FIF:1,IFF:1,FFF:4},'S1 3 FI');for(const r of T[7].slice(0,-1))A.equal(count(b,x=>count(x.types.split(''),t=>t==='T')===+r[0]&&count(x.types.split(''),t=>t==='K')===+r[1]),+r[i+2]);}
 for(const r of T[8].slice(0,-1))A.deepEqual(types(bs[+r[0]-1]),[+r[3],+r[1],+r[2]]);
 A.deepEqual(types(rs),[58,81,81]);A.deepEqual(counts(rs,x=>x.f,[1,2,3]),[46,46,8]);A.equal(count(rs,x=>x.positive),75);
 A.deepEqual(counts(bs[4],x=>x.signs,['++-','+-+','-++']),[1,1,1]);A.deepEqual(sort(counts(bs[4],x=>x.signs,['+--','-+-','--+'])),[1,2,2]);A.equal(count(bs[4],x=>x.signs==='---'),2);
 for(let i of [3,4])for(const t of (i===3?['T','K']:['I','F']))if(i===3){for(const sign of ['+','-'])A(bs[i].some(x=>x.types.split('').some((v,j)=>v===t&&x.signs[j]===sign)))}else A(bs[i].some(x=>x.fi.split('').some((v,j)=>v===t&&x.signs[j]==='-')));
}
function checkS2(rs,bs){
 for(let i=0;i<4;i++){let b=bs[i],e=T[10];verifyCounts(b,x=>x.op,Object.fromEntries(T[9].map(r=>[op(r[0]),+r[i+1]])),'S2 block op');A.equal(b.length,+e[1][i+1]);A.deepEqual(counts(b,x=>x.neg,[0,1,2,3,4]),e.slice(2,7).map(r=>+r[i+1]));A.equal(count(b,x=>x.positive),+e[7][i+1]);A.equal(count(b,x=>!x.positive),+e[8][i+1]);A.deepEqual(counts(b,x=>x.f,[1,2,3,4]),e.slice(9,13).map(r=>+r[i+1]));A.deepEqual(types(b),e.slice(13,16).map(r=>+r[i+1]));A.deepEqual(reduction(b),e.slice(16,18).map(r=>+r[i+1]));A.deepEqual(kinds(b),e.slice(18,21).map(r=>+r[i+1]));}
 for(const [i,o]of ['M','D'].entries()){let b=bs[0].filter(x=>x.op===o);verifyCounts(b,x=>x.signs,Object.fromEntries(T[11].map(r=>[r[0],+r[i+1]])),'S2 B1 signs');verifyCounts(b,x=>x.types,Object.fromEntries(T[12].map(r=>[r[0],+r[i+1]])),'S2 B1 types');}
 A.deepEqual(bs[1].map(x=>x.op),['MM','MD','DM','DD'].flatMap((x,i)=>arr([8,7,7,8][i],()=>x)));
 for(const [i,o]of ['MM','MD','DM','DD'].entries()){let b=bs[1].filter(x=>x.op===o);verifyCounts(b,x=>x.signs,Object.fromEntries(T[13].map(r=>[r[0],+r[i+1]])),'S2 B2 signs');verifyCounts(b,x=>x.fi,Object.fromEntries(T[14].map(r=>[r[0],+r[i+1]])),'S2 B2 FI');}
 A.deepEqual(bs[2].map(x=>[x.op,x.signs,x.types]),T[15].map(r=>[op(r[1]),r[2],r[3]]));for(const r of T[16]){let b=bs[3].filter(x=>x.arity===+r[0]);A.deepEqual(counts(b,x=>x.neg,[0,1,2,3,4]),r.slice(1,6).map(Number));A.deepEqual(counts(b,x=>x.f,[1,2,3,4]),r.slice(6).map(Number));}
 for(const i of [1,3])verifyCounts(bs[i],x=>x.tk,Object.fromEntries(T[17].map(r=>[r[0],+r[i===1?1:2]])),'S2 combo');
}
function checkS345(stage,plan,rs,bs){const [opTable,negTable,fracTable]=stage===3?[18,19,20]:stage===4?[23,24,25]:[26,27,28];for(const k of ['idSets','signSets','fractionSets'])A.deepEqual(sort(plan[k]),[1,2,3,4,5]);
 for(let i=0;i<5;i++){const b=bs[i],j=plan.idSets[i],ns=plan.signSets[i],fs=plan.fractionSets[i];verifyCounts(b,x=>x.op,Object.fromEntries(T[opTable].map(r=>[op(r[0]),+r[j]])),'S345 op permutation');for(let a=2;a<=4;a++){let c=b.filter(x=>x.arity===a);A.deepEqual(counts(c,x=>x.neg,arr(a+1,i=>i)),nums(T[negTable][ns-1][a-1]));A.deepEqual(counts(c,x=>x.f,arr(a,i=>i+1)),nums(T[fracTable][fs-1][a-1]));}
  A.equal(count(b,x=>x.positive),10);A.deepEqual(kinds(b),nums(T[37][3][stage-2]));A.deepEqual(reduction(b),nums(T[37][1][stage-2]));const [I,U,K]=types(b);A(Math.abs(U-K)<=1);}
 const t=stage===3?T[21]:T[29],j=stage===5?2:1;verifyCounts(rs,x=>x.tk,Object.fromEntries(t.map(r=>[r[0],+r[j]])),'S345 TK');A.deepEqual(types(rs),stage===3?[65,117,118]:nums(T[22][5][stage-3]));A.deepEqual(kinds(rs.filter(x=>x.positive)),nums(T[37][4][stage-2]));A.deepEqual(kinds(rs.filter(x=>!x.positive)),nums(T[37][5][stage-2]));A.deepEqual(reduction(rs),nums(T[37][0][stage-2]));A.deepEqual(kinds(rs),nums(T[37][2][stage-2]));
}
function checkExam(p,seed,rs,bs,plan){const ep=p==='early',wanted=draw(p,seed);for(const k of Object.keys(wanted))A.deepEqual(plan[k],wanted[k]);A.deepEqual(rs.map(x=>x.op).sort((a,b)=>ops.indexOf(a)-ops.indexOf(b)),wanted.ops);
 A.deepEqual(rs.map(x=>x.arity),ep?[2,2,2,3,3,3]:[2,2,2,3,3,4]);A.equal(count(rs,x=>x.neg>0),6);A.equal(sum(rs.map(x=>x.neg)),11);A.equal(sum(rs.map(x=>x.arity)),ep?15:16);A.equal(count(rs,x=>x.positive),3);A.deepEqual(types(rs),[4,plan.true_count,ep?11-plan.true_count:6]);
 const candidates=T[33].slice(ep?0:2,ep?2:6).map(r=>r.slice(1,ep?3:4).map(nums));const actual=bs.map(b=>sort(b.map(x=>x.neg)));const dist=candidates.findIndex(c=>JSON.stringify(c)===JSON.stringify(actual))+1;A.equal(dist,plan.negative_distribution);A(dist>0);
 for(let i=0;i<bs.length;i++){A.deepEqual(sort(bs[i].map(x=>x.f)),nums(T[34][i][ep?1:2]));}
 const std=T[32][ep?0:1].slice(1,ep?3:4).map(v=>nums(v)[0]),rev=ep?dist===2:dist>=3;A.deepEqual(bs.map(b=>count(b,x=>x.positive)),rev?std.map((n,i)=>bs[i].length-n):std);
 A.deepEqual(reduction(bs[0]),[2,1]);A(bs.slice(1).flat().every(x=>x.reduced));A.deepEqual(kinds(rs),[2,2,2]);A.deepEqual(kinds(rs.filter(x=>x.positive)),[1,1,1]);A.deepEqual(kinds(rs.filter(x=>!x.positive)),[1,1,1]);
 const a=bs[1].map(x=>x.op).sort(),obs={negative_distribution:dist,same_op:a.find(x=>x==='MM'||x==='DD'),op_plan:[...a,...(ep?[]:[bs[2][0].op])].join('|'),sign_reversed:Number(rev)};
 if(ep)obs.true_count=plan.true_count;else{obs.mixed3=a.find(x=>x==='MD'||x==='DM');obs.mixed4=bs[2][0].op;}
 return obs;
}
const blocks=(mode,phase)=>mode==='exam'?(phase==='early'?[3,3]:[3,2,1]):phase===1?[20,20,10,40,10]:phase===2?[30,30,10,30]:[20,20,20,20,20];
function audit(request,set,metadata){
 const {mode,phase,seed,previous}=request,p=mode==='practice';A.equal(set.material,'112204');A.equal(set.mode,mode);A.equal(set.phase,phase);A.equal(set.seed,seed);A.equal(set.generationVersion,metadata.generationVersion);A.equal(set.problemSetId,metadata.problemSetId);A.equal(request.count,p?100:6);A.equal(set.questions.length,request.count);
 const base=p&&phase>=4?20:9,ext=base===20?30:20,bs=[];let start=0;
 for(const [i,l]of blocks(mode,phase).entries()){bs.push(set.questions.slice(start,start+l).map((q,j)=>readQuestion(q,(p?(phase-1)*100:0)+start+j+1,i+1,ext)));start+=l}
 const rs=bs.flat();A.equal(new Set(rs.map(x=>x.key)).size,rs.length);const prev=previous.map((q,i)=>readQuestion(q,i+1,null,p?Math.floor(i/100)+1>=4?30:20:20,true));
 const plan=set.plan;let obs={};if(p){A.equal(plan.stage,phase);if(phase===1)checkS1(rs,bs);else if(phase===2)checkS2(rs,bs);else checkS345(phase,plan,rs,bs);}else obs=checkExam(phase,seed,rs,bs,plan);
 const metrics=frequency(rs,base,ext,p?phase:null);layerCheck(mode,phase,plan,rs,prev,metrics);return {obs,metrics,ids:[...new Set(rs.map(x=>x.id))]};
}
const uniform=a=>Object.fromEntries(a.map(x=>[x,1/a.length])),probability={early:{negative_distribution:uniform([1,2]),same_op:uniform(['MM','DD']),true_count:uniform([5,6]),op_plan:uniform(['DD|DM|MD','DM|MD|MM']),sign_reversed:uniform([0,1])},late:{negative_distribution:uniform([1,2,3,4]),same_op:uniform(['MM','DD']),mixed3:uniform(['MD','DM']),mixed4:uniform(['MMD','MDM','DMM','MDD','DMD','DDM']),op_plan:uniform(['MD|MM','DM|MM','DD|MD','DD|DM'].flatMap(x=>['MMD','MDM','DMM','MDD','DMD','DDM'].map(y=>x+'|'+y))),sign_reversed:uniform([0,1])}};
const stage12Seed=(phase,i)=>require('node:crypto').createHash('sha256').update('MathLAB-stage12-v1|'+(process.env.STAGE12_SERIES||'base')+'|112204|'+phase+'|'+i).digest('hex').slice(0,32);
const seed=stage12Seed;
const stat=x=>{if(!x.length)return null;let a=x.slice().sort((u,v)=>u-v),q=p=>a[Math.ceil(p*a.length)-1];return {first:x[0],mean:sum(x)/x.length,median:x.length%2?q(.5):(a[a.length/2-1]+a[a.length/2])/2,p95:q(.95),p99:q(.99),max:a.at(-1)}};
module.exports={audit,readQuestion,draw,probability,seed,stat,formalSpec:spec,frequency};

if(require.main===module)(async()=>{
 const argv=process.argv,arg=(k,d)=>{const i=argv.indexOf('--'+k);return i<0?d:argv[i+1]},base=P.resolve(arg('material-dir',F.existsSync(P.join(__dirname,'../mathlab/112204_mathlab.js'))?P.join(__dirname,'../mathlab'):P.join(__dirname,'../../source/mathlab'))),
 fixture=P.resolve(arg('fixture',F.existsSync(P.join(__dirname,'fixtures/112204-seeds-B-manifest.json'))?P.join(__dirname,'fixtures/112204-seeds-B-manifest.json'):P.join(__dirname,'seeds-B-manifest.json'))),phase=arg('phase','all'),series=arg('series','A'),out=P.resolve(arg('output','./112204-contract-results'));
 A(['all','practice','early','late'].includes(phase));A(['A','B','C'].includes(series));F.mkdirSync(out,{recursive:true});
 const E=require(P.join(base,'mathlab_engine.js')),M=require(P.join(base,'112204_mathlab.js')),meta=M.metadata,source=F.readFileSync(P.join(base,'112204_mathlab.js'),'utf8'),engineSource=F.readFileSync(P.join(base,'mathlab_engine.js'),'utf8');
 const summary={sourceSHA:sha(source),generationValidationSHA:sha(source.slice(0,source.indexOf('const judgmentAPI'))),env:{node:process.version,cpu:OS.cpus()[0]?.model,cpus:OS.cpus().length},series,phase,cases:[],practice:null,exam:{},formalSpecSHAs:Object.fromEntries(Object.entries(spec.formalSpecFiles).map(([k,v])=>[k,v.sha256]))};
 A.equal(meta.materialId,'112204');A.equal(meta.materialName,'分数の乗法・除法');A.deepEqual(meta.prerequisiteMaterials,['112203']);A.equal(meta.learningStageEnd,1);A.equal(meta.generationVersion,3);A.equal(meta.problemSetId,'112204-main');A.equal(meta.examConfig.questionCount,6);A.equal(meta.examConfig.rowTimeSeconds,45);A.equal(meta.examConfig.totalTimeSeconds,300);A.equal(meta.examConfig.lpLimit,5);A.equal(meta.examConfig.tpLimit,3);A.equal(meta.examConfig.rowTimeoutMode,'cumulative');A.deepEqual(meta.examConfig.phases,['early','late']);A.deepEqual(meta.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);
 const checks=[];function check(name,fn){try{fn();checks.push({name,pass:true});}catch(e){checks.push({name,pass:false,error:String(e.stack||e)});process.exitCode=1;}}
 const manifest=series==='B'?JSON.parse(F.readFileSync(fixture)):null;function seeds(p){if(series==='A')return arr(2000,i=>seed(p,i));A.equal(manifest.countPerPhase,600);const ss=arr(manifest.countPerPhase,i=>sha('stage11-112204-independent-B|'+manifest.salt+'|'+p+'|'+i).slice(0,32));A.equal(sha(ss.join('')),manifest.seedListSHA256[p]);return ss;}
 const vmJSON=x=>JSON.parse(JSON.stringify(x));
 // Isolated same-realm engine and material. In secondary seed case only
 // practiceSeed is overridden, not production gate or mathematics.
 function vmAdapter(materialSource,secondary=false){
  const ctx=VM.createContext({performance,console,crypto:globalThis.crypto});VM.runInContext(engineSource,ctx);
  if(secondary)ctx.__stage12FocusSeed=(id,s)=>sha('MathLAB-stage12-v1|focus|'+id+'|practice|'+s).slice(0,32);
  if(secondary)VM.runInContext("globalThis.MathLABEngine=Object.freeze({...globalThis.MathLABEngine,practiceSeed:(m,s)=>globalThis.__stage12FocusSeed(m.materialId,s)});",ctx);
  VM.runInContext(materialSource,ctx);const meta=vmJSON(ctx.MathLabMaterial.metadata);
  const exec=(s,args)=>{ctx.__input=JSON.stringify(args);const r=VM.runInContext(s,ctx);return r&&typeof r.then==='function'?r.then(vmJSON):vmJSON(r)};
  return {meta,seed:s=>exec('MathLABEngine.practiceSeed(MathLabMaterial.metadata,JSON.parse(__input))',s),execute:r=>exec('MathLABEngine.execute(JSON.parse(__input),MathLabMaterial)',r),generate:r=>exec('MathLabMaterial.generate(JSON.parse(__input))',r),validate:(r,s)=>exec('MathLabMaterial.validate(...JSON.parse(__input))',[r,s]),context:ctx};
 }
 const normal={meta,seed:s=>E.practiceSeed(meta,s),execute:r=>E.execute(r,M),generate:r=>M.generate(r),validate:(r,s)=>M.validate(r,s)};
 let OFF=null;if(series==='A'&&phase!=='practice'){const marker='const optimize=true;';A.equal(source.split(marker).length,2);const offSource=source.replace(marker,'const optimize=false; /* isolated frequency comparison */');OFF=vmAdapter(offSource);summary.offSHA=sha(offSource);}
 const write=(f,row)=>F.appendFileSync(f,JSON.stringify(row)+'\n');
 async function run(req,i,adapter=normal){
  const t=performance.now();let g;const row={i,seed:req.seed,previous:req.previous,ok:false,error:null};try{
   g=await adapter.execute(clone(req));row.ms=performance.now()-t;if(!g.ok)throw Error('GENERATION '+JSON.stringify(g));
   row.questions=g.set.questions;row.plan=g.set.plan;row.fullSetSHA=sha(JSON.stringify(g.set));const a=performance.now();row.independent=audit(req,g.set,adapter.meta);row.auditMs=performance.now()-a;
   const t1=performance.now(),again=adapter.generate(clone(req)),t2=performance.now(),v=adapter.validate(clone(req),again),t3=performance.now();row.generationReplayMs=t2-t1;row.validatorReplayMs=t3-t2;row.replayMs=t3-t1;
   A(v.ok,JSON.stringify(v));A.deepEqual(again,g.set);row.replayEqual=true;row.replaySHA=sha(JSON.stringify(again));
   const met=row.independent.metrics;A.equal(v.metrics.previous_overlap,met.previousOverlap);A.equal(v.metrics.expanded,met.expanded);A.equal(v.metrics.expanded_components,met.expandedComponents);A(Math.abs(v.metrics.frequency_base-met.frequency_base)<1e-10);A(Math.abs(v.metrics.frequency_extended-met.frequency_extended)<1e-10);
   if(met.proofNeedsFullIndependentReview)throw Error('LAYER_PROOF_REQUIRES_INDEPENDENT_FULL_REVIEW');
   if(req.mode==='exam')A(row.ms<3000&&row.replayMs<3000,'deadline>=3000');
   row.ok=true;
  }catch(e){row.error=String(e.stack||e);row.ms??=performance.now()-t;row.replayEqual??=false;}
  return row;
 }
 if(series!=='C'&&(phase==='all'||phase==='practice')){
  summary.practice={};for(const [name,adapter]of [['series1',normal],['series2',vmAdapter(source,true)]]){
   const f=P.join(out,'112204-practice-'+name+'.ndjson');F.writeFileSync(f,'');let previous=[],rows=[];
   for(let s=1;s<=5;s++){let req={material:'112204',mode:'practice',phase:s,seed:adapter.seed(s),count:100,previous:clone(previous)},row=await run(req,s,adapter);rows.push(row);if(row.ok)previous.push(...row.questions);write(f,row);console.log('practice',name,s,row.ok,row.error||'');}
   check(name+' practice 500 fixed allocation + exact replay',()=>{A.equal(rows.filter(r=>r.ok).length,5);A.equal(rows.filter(r=>r.replayEqual).length,5)});
   summary.practice[name]={stages:5,successful:rows.filter(r=>r.ok).length,questions:100*rows.filter(r=>r.ok).length,replay:100*rows.filter(r=>r.replayEqual).length,formalIDs:[...new Set(rows.flatMap(x=>x.independent?.ids||[]))].sort((a,b)=>+a-+b),metrics:rows.map(x=>({stage:x.i,seed:x.seed,ms:x.ms,generationReplayMs:x.generationReplayMs,validatorReplayMs:x.validatorReplayMs,...x.independent?.metrics})),failures:rows.filter(x=>!x.ok).map(x=>({stage:x.i,error:x.error}))};
  }
 }
 for(const p of ['early','late'])if(series!=='C'&&(phase==='all'||phase===p)){
  const ss=seeds(p),file=P.join(out,'112204-'+series+'-'+p+'.ndjson'),con=P.join(out,'112204-'+series+'-'+p+'-contrast.ndjson');F.writeFileSync(file,'');if(OFF)F.writeFileSync(con,'');
  let previous=[],rows=[],comparisons=[],observed={};for(let i=0;i<ss.length;i++){
   const req={material:'112204',mode:'exam',phase:p,seed:ss[i],count:6,previous:clone(previous)},row=await run(req,i);rows.push(row);write(file,row);
   if(row.ok){for(const [k,v] of Object.entries(row.independent.obs)){observed[k]??={};observed[k][v]=(observed[k][v]||0)+1}
    if(OFF&&i<200){const q={i,seed:req.seed,previous:req.previous,plan:row.plan,on:row.independent.metrics};try{
      const t=performance.now(),off=await OFF.execute(clone(req));q.offMs=performance.now()-t;A(off.ok,JSON.stringify(off));const ind=audit(req,off.set,meta);q.off=ind.metrics;q.offPlan=off.set.plan;q.offQuestions=off.set.questions;
      q.upperEqual=JSON.stringify(off.set.plan)===JSON.stringify(row.plan)&&ind.metrics.expandedComponents===q.on.expandedComponents&&ind.metrics.previousOverlap===q.on.previousOverlap&&ind.metrics.layer===q.on.layer;
     }catch(e){q.error=String(e.stack||e);}comparisons.push(q);write(con,q);
    }
    previous=clone(row.questions);
   }
   if((i+1)%250===0)console.log(series,p,i+1,'pass',rows.filter(x=>x.ok).length,'overlap',rows.filter(x=>x.independent?.metrics.previousOverlap>0).length,'layer',rows.filter(x=>x.independent?.metrics.layer>0).length);
  }
  const probs={};for(const [k,dist]of Object.entries(probability[p]))for(const [v,pr]of Object.entries(dist)){const actual=observed[k]?.[v]||0,tol=5*Math.sqrt(ss.length*pr*(1-pr));probs[k+'='+v]={actual,n:ss.length,p:pr,low:Math.ceil(ss.length*pr-tol),high:Math.floor(ss.length*pr+tol),pass:Math.abs(actual-ss.length*pr)<=tol}}
  const ok=rows.filter(x=>x.ok),mets=ok.map(x=>x.independent.metrics),allm=rows.map(x=>x.independent?.metrics).filter(Boolean),mm=k=>sum(mets.map(m=>m[k]||0));
  const sameUpper=comparisons.filter(c=>c.off&&c.upperEqual),contrast={count:comparisons.length,pass:comparisons.filter(c=>!c.error).length,upperEqual:sameUpper.length,improved:sameUpper.filter(c=>c.on.frequency_base<c.off.frequency_base-1e-10).length,equal:sameUpper.filter(c=>Math.abs(c.on.frequency_base-c.off.frequency_base)<=1e-10).length,worse:sameUpper.filter(c=>c.on.frequency_base>c.off.frequency_base+1e-10).length,exceptions:comparisons.filter(c=>!c.upperEqual||c.error).map(c=>({i:c.i,seed:c.seed,error:c.error,upperEqual:c.upperEqual}))};
  summary.exam[p]={planned:ss.length,successful:ok.length,failed:rows.length-ok.length,replay:rows.filter(x=>x.replayEqual).length,deadline:rows.filter(x=>x.ms>=3000||x.replayMs>=3000).length,probabilities:probs,drawCounts:observed,overlapSets:allm.filter(m=>m.previousOverlap>0).length,overlapQuestions:sum(allm.map(m=>m.previousOverlap||0)),expandedSets:allm.filter(m=>m.expanded>0).length,expandedQuestions:sum(allm.map(m=>m.expanded||0)),layers:Object.fromEntries([0,1,2].map(i=>[i,allm.filter(m=>m.layer===i).length])),frequencyMean:mets.length?mm('frequency_base')/mets.length:null,timing:stat(rows.map(x=>x.ms).filter(Number.isFinite)),generationReplay:stat(rows.map(x=>x.generationReplayMs).filter(Number.isFinite)),validatorReplay:stat(rows.map(x=>x.validatorReplayMs).filter(Number.isFinite)),replayTiming:stat(rows.map(x=>x.replayMs).filter(Number.isFinite)),externalTiming:stat(rows.map(x=>x.auditMs).filter(Number.isFinite)),formalIDs:[...new Set(ok.flatMap(x=>x.independent.ids))].sort((a,b)=>+a-+b),contrast,failedCases:rows.filter(x=>!x.ok).map(x=>({i:x.i,seed:x.seed,error:x.error})),overlapCases:rows.filter(x=>x.independent?.metrics.previousOverlap).map(x=>({i:x.i,seed:x.seed,H:x.independent.metrics.previousOverlap,layer:x.independent.metrics.layer}))};
  check(p+' all '+ss.length+' formal+mathematics+deadline+replay',()=>{A.equal(ok.length,ss.length);A.equal(summary.exam[p].deadline,0);A.equal(summary.exam[p].replay,ss.length)});check(p+' probability each preregistered axis',()=>A(Object.values(probs).every(x=>x.pass),JSON.stringify(probs)));if(OFF)check(p+' 200 frequency OFF controls',()=>{A.equal(contrast.count,200);A.equal(contrast.pass,200)});
  console.log(JSON.stringify({...summary.exam[p],failedCases:summary.exam[p].failedCases.slice(0,3),overlapCases:summary.exam[p].overlapCases.slice(0,3)}));
 }
 if(series==='C')summary.C=await runC({source,normal,vmAdapter,base,out,check});
 summary.cases=checks;summary.total=checks.length;summary.pass=checks.filter(x=>x.pass).length;summary.fail=checks.length-summary.pass;
 const name=phase==='practice'?'112204-practice-summary.json':'112204-'+series+'-'+phase+'-summary.json';F.writeFileSync(P.join(out,name),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify({sourceSHA:summary.sourceSHA,generationValidationSHA:summary.generationValidationSHA,total:summary.total,pass:summary.pass,fail:summary.fail}));
})().catch(e=>{console.error(e);process.exitCode=1});

async function runC({source,normal,vmAdapter,base,out,check}){
 const cases=[],witnesses=[],draws=[],matrix={};const caseTest=(name,fn)=>{try{const detail=fn();cases.push({name,pass:true,detail})}catch(e){cases.push({name,pass:false,error:String(e.stack||e)})}};
 const maker=(terms,code,number=1,block=1)=>{
  const op=code.split('').map(x=>x==='M'?'*':'/'),m=[],d=[];let a=1n,b=1n;
  terms.forEach((t,i)=>{let div=i>0&&op[i-1]==='/';(div?d:m).push(t);if(div){a*=BigInt(t[1]);b*=BigInt(t[0])}else{a*=BigInt(t[0]);b*=BigInt(t[1])}});
  let [n,h]=rat(a,b),id=ids.get(JSON.stringify([code,count(m,x=>x[1]>1),count(d,x=>x[1]>1)]));
  return {number,id,terms,ops:op,answer:[Number(n),Number(h)],attrs:{signs:terms.map(x=>x[0]<0?'-':'+').join(''),types:terms.map(([a,b])=>b===1?'I':Math.abs(a)<b?'T':'K').join(''),reduction:gcd(a,b)>1n,answer_kind:h===1n?'I':abs(n)<h?'T':'K',block}};
 };
 const marker='function validate(request,candidate){';A.equal(source.split(marker).length,2);const isolated=vmAdapter(source.replace(marker,'globalThis.__v204=v204;'+marker));
 function readCandidate(q,lim){isolated.context.__input=JSON.stringify([q,lim]);return vmResult(VM.runInContext('__v204.validateCandidate(...JSON.parse(__input))',isolated.context))}
 function vmResult(x){return JSON.parse(JSON.stringify(x))}
 for(const row of T[1]){
  const [id,operation,mf,df]=row,code=op(operation);let m=+mf,d=+df;
  const terms=arr(code.length+1,j=>{const div=j>0&&code[j-1]==='D';if(div?(d--)>0:(m--)>0)return [1,2];return [2,1]});
  caseTest('formal ID '+id,()=>{const q=maker(terms,code);A.equal(q.id,id);const a=readQuestion(q,1,1,9);A.equal(a.id,id);const v=readCandidate(q,9);A.equal(v.errors.length,0);A.equal(v.classification.id,id);const bad=readCandidate({...q,id:'79'},9);A(bad.errors.includes('id'));witnesses.push({q,classification:{id:a.id,key:a.key,rawProduct:a.rawProduct},validator:v.errors,bad:bad.errors});return {id,key:a.key}});
 }
 caseTest('all169 formal table IDs and 17 official metadata exam phases',()=>{let idsTotal=0,phaseTotal=0,materials=[];for(const [id,s]of Object.entries(spec.formalSpecFiles)){const m=require(P.join(base,id+'_mathlab.js'));A.equal(m.metadata.materialId,id);A.deepEqual(s.ids,arr(s.ids.length,i=>i));idsTotal+=s.ids.length;phaseTotal+=m.metadata.examConfig.phases.length;materials.push({id,formalIDs:s.ids,examPhases:m.metadata.examConfig.phases,formalSHA:s.sha256});}A.equal(idsTotal,169);A.equal(phaseTotal,17);return {idsTotal,phaseTotal,materials};});
 const drawKey=(p,d)=>JSON.stringify(p==='early'?[d.ops,d.negative_distribution,d.true_count]:[d.ops,d.negative_distribution,d.true_count]);
 for(const phase of ['early','late']){
  let wanted=new Set();for(const same of ['MM','DD'])for(const mixed of phase==='early'?['MD|DM']:['MD','DM'])for(const op4 of phase==='early'?['']:['MMD','MDM','DMM','MDD','DMD','DDM'])for(let dist=1;dist<=(phase==='early'?2:4);dist++)for(const True of phase==='early'?[5,6]:[6]){
   let set=['M','D','D',same,...mixed.split('|'),...(op4?[op4]:[])].sort((a,b)=>ops.indexOf(a)-ops.indexOf(b));wanted.add(drawKey(phase,{ops:set,negative_distribution:dist,true_count:True}));
  }A.equal(wanted.size,phase==='early'?8:96);const need=new Set(wanted);let searches=0,passed=0;
  for(let i=0;need.size&&i<100000;i++){const seed=sha('stage11-112204-draw-witness-v1|'+phase+'|'+i).slice(0,32),d=draw(phase,seed),k=drawKey(phase,d);searches++;if(!need.has(k))continue;need.delete(k);
   const request={material:'112204',mode:'exam',phase,seed,count:6,previous:[]},start=performance.now(),g=await normal.execute(clone(request)),ms=performance.now()-start;
   if(g.ok){try{const a=audit(request,g.set,normal.meta);A(ms<3000);A.equal(k,drawKey(phase,g.set.plan));A.equal(a.metrics.layer,0);A.equal(a.metrics.previousOverlap,0);draws.push({phase,i,seed,combo:JSON.parse(k),ms,ok:true,questions:g.set.questions,plan:g.set.plan,independent:a});passed++;}catch(e){draws.push({phase,i,seed,combo:JSON.parse(k),ms,ok:false,error:String(e.stack||e)});}}
   else draws.push({phase,i,seed,combo:JSON.parse(k),ms,ok:false,error:JSON.stringify(g)});
  }
  matrix[phase]={expected:wanted.size,seen:wanted.size-need.size,pass:passed,seedSearchAttempts:searches};caseTest('all draw combinations '+phase,()=>{A.equal(need.size,0);A.equal(passed,wanted.size);return matrix[phase]});
 }
 const reference=draws.find(d=>d.phase==='early'&&d.ok),request={material:'112204',mode:'exam',phase:'early',seed:reference.seed,count:6,previous:[]},set={material:'112204',mode:'exam',phase:'early',seed:reference.seed,generationVersion:normal.meta.generationVersion,problemSetId:normal.meta.problemSetId,questions:reference.questions,plan:reference.plan};
 function mutate(name,change){caseTest(name,()=>{let r=clone(request),s=clone(set);change(r,s);const v=normal.validate(r,s);A.equal(v.ok,false);return {errors:v.errors}});}
 mutate('ID 79 rejected',(r,s)=>s.questions[0].id='79');mutate('wrong answer rejected',(r,s)=>s.questions[0].answer=[1,99]);for(const a of ['signs','types','reduction','answer_kind','block'])mutate('attrs '+a+' rejected',(r,s)=>s.questions[0].attrs[a]=null);
 mutate('invalid number rejected',(r,s)=>s.questions[0].number=99);mutate('wrong generation version rejected',(r,s)=>s.generationVersion++);mutate('plan mismatched draw rejected',(r,s)=>s.plan.true_count=s.plan.true_count===5?6:5);
 mutate('fresh layer prior history rejected',(r,s)=>r.previous=clone(s.questions));mutate('layer unproven reuse rejected',(r,s)=>{r.previous=clone(s.questions);s.plan.candidate_layer=1});mutate('layer wrong proof scope rejected',(r,s)=>{r.previous=clone(s.questions);s.plan.candidate_layer=1;s.plan.layer_proof=[{tier:0,status:'exhausted',scope:'single_layout',specsVisited:1}];});mutate('layer expansion unproved rejected',(r,s)=>s.plan.candidate_layer=2);
 for(const [name,terms,code,limit,ok]of [
  ['positive 1 first dividend allowed',[[1,1],[2,3]],'D',9,true],['negative 1 first dividend allowed',[[-1,1],[2,3]],'D',9,true],
  ['+1 multiplier forbidden',[[2,3],[1,1]],'M',9,false],['-1 divisor forbidden',[[2,3],[-1,1]],'D',9,false],['+1 first multiplication forbidden',[[1,1],[2,3]],'M',9,false],
  ['fraction numerator one allowed',[[1,2],[3,4]],'M',9,true],['final 1 allowed',[[3,2],[2,3]],'M',9,true],
  ['expanded 20 accepted only as candidate',[[20,19],[19,20]],'M',20,true],['20 in basic9 forbidden',[[20,19],[19,20]],'M',9,false],['30 expanded in S4/5',[[30,29],[29,30]],'M',30,true],
  ['final upper99 exceeded',[[9,1],[8,1],[7,1],[2,3]],'MMM',9,false],['no raw product cap',[[20,19],[19,20],[20,19],[19,20]],'MMM',20,true],
  ['unreduced fraction rejected',[[2,4],[3,2]],'M',9,false]
 ])caseTest(name,()=>{const q=maker(terms,code),v=readCandidate(q,limit);A.equal(v.errors.length===0,ok);let accept=false;try{readQuestion(q,1,1,limit);accept=true}catch{}A.equal(accept,ok);return {q,errors:v.errors}});
 caseTest('signed multiset identity independent from display, sign relocation and reciprocal notation',()=>{
  const a=maker([[2,3],[-4,1],[5,7]],'MD'),b=maker([[-4,1],[5,7],[2,3]],'DM'),c=maker([[-2,3],[4,1],[5,7]],'MD'),d=maker([[2,3],[-4,1],[7,5]],'MM');
  const v=[a,b,c,d].map(q=>readQuestion(q,1,1,9).key);A.equal(v[0],v[1]);A.notEqual(v[0],v[2]);A.notEqual(v[0],v[3]);
  const keys=[a,b,c,d].map(q=>{isolated.context.__input=JSON.stringify(q);return VM.runInContext('MathLabMaterial.getQuestionIdentity(JSON.parse(__input),{mode:"exam"})',isolated.context)});A.deepEqual(keys,v);return {keys};
 });
 const result={total:cases.length,pass:cases.filter(x=>x.pass).length,cases,matrix,idWitnesses:witnesses,drawWitnesses:draws};
 F.writeFileSync(P.join(out,'112204-C-details.json'),JSON.stringify(result,null,2)+'\n');check('C all independent tests',()=>A.equal(result.total,result.pass,JSON.stringify(cases.filter(x=>!x.pass))));return {total:result.total,pass:result.pass,matrix,idWitnesses:witnesses.length};
}
