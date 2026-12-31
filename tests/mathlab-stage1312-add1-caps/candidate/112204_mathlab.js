(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112204',GENERATION_VERSION=3,PROBLEM_SET_ID='112204-main';
const metadata={maxInputNodes:37,
 materialId:MATERIAL_ID,materialName:'分数の乗法・除法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112203'],
 allowedInputKeys:[...'0123456789+-*()','frac','left','right'],supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','late'],questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);
// ---- 112204 正式問題生成：候補層・確率計画・数学的全許容配置探索 ----
const generatorAPI=(()=>{
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
const modules={};
modules['common']=(function(){
'use strict';
const OPS=Object.freeze(['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD']);
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
function pool(type,limit){if(!['I','T','K'].includes(type)||!Number.isInteger(limit)||limit<2||limit>30)throw Error('pool');const out=[];for(let n=1;n<=limit;n++){if(type==='I'){out.push([n,1]);continue}for(let d=2;d<=limit;d++)if(gcd(n,d)===1&&(type==='T'?n<d:n>d))out.push([n,d]);}return out;}
const allowedOperand=(id,i,n,d)=>Math.abs(n)!==1||d!==1||(i===0&&OPS[id][0]==='D');
// All operands are <=30: four factors give at most 810000, within exact
// integer arithmetic. No unapproved pre-reduction product cap is applied.
function candidate(id,terms,limit=30){
 const op=OPS[id];if(!op||!Array.isArray(terms)||terms.length!==op.length+1||!terms.some(v=>Array.isArray(v)&&v[1]>1))return null;
 let a=1,b=1;
 for(let i=0;i<terms.length;i++){
  const [n,d]=terms[i];
  if(!Number.isInteger(n)||!Number.isInteger(d)||!n||d<1||Math.abs(n)>limit||d>limit||gcd(n,d)!==1||!allowedOperand(id,i,n,d))return null;
  if(i&&op[i-1]==='D'){a*=d;b*=n}else{a*=n;b*=d}
 }
 if(b<0){a=-a;b=-b}const g=gcd(a,b),n=a/g,d=b/g;
 if(Math.max(Math.abs(n),d)>99)return null;
 return [id,terms.map(t=>t.slice()),Number(g>1),d===1?0:Math.abs(n)<d?1:2,key(id,terms)];
}
function key(id,terms){
 if(!OPS[id]||!Array.isArray(terms)||terms.length!==OPS[id].length+1)throw Error('key');
 const m=[],d=[];
 terms.forEach((v,i)=>(i&&OPS[id][i-1]==='D'?d:m).push(v.slice()));
 const sort=(a,b)=>a[0]-b[0]||a[1]-b[1];
 return JSON.stringify([m.sort(sort),d.sort(sort)]);
}
function shuffle(xs,rng){const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function expandedCount(terms,base){return terms.reduce((n,[a,b])=>n+Number(Math.abs(a)>base)+Number(b>base),0);}
function tierOf(q,past,base=9){return expandedCount(q[1],base)?2:Number(past.has(q[4]));}

const sharedPoolCache=new Map();
function cachedPool(t,limit){
 const k=t+limit;if(!sharedPoolCache.has(k))sharedPoolCache.set(k,pool(t,limit));return sharedPoolCache.get(k);
}
function sampleRow(row,r,draws,limit){
 const ps=[...row.types].map(t=>cachedPool(t,limit)),out=new Map();
 for(let j=0;j<draws;j++){
  const vals=ps.map((p,i)=>{const [n,d]=p[Math.floor(r()*p.length)];return [row.signs[i]==='-'?-n:n,d];});
  const q=candidate(row.id,vals,limit);
  if(q&&(!(row.red===0||row.red===1)||q[2]===row.red))out.set(q[4],q);
 }
 return [...out.values()];
}
return {OPS,gcd,candidate,key,pool,shuffle,allowedOperand,sampleRow};})();
modules['placement']=(function(){
// Confirmed exercise placement tables from Stage3/4/5 final artifacts.
const TABLES={"4":{"ids":[[2,1,2,1,2],[2,3,2,3,2],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,1,0],[2,1,1,1,1],[1,2,1,1,1],[1,1,1,1,2],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[0,0,1,1,1]],"signs":[[[1,1,2],[0,3,3,2],[0,1,1,3,3]],[[0,2,2],[1,2,3,2],[0,1,1,3,3]],[[0,2,2],[1,2,3,2],[0,1,1,3,3]],[[0,2,2],[0,3,3,2],[1,0,1,3,3]],[[0,2,2],[0,2,2,4],[1,1,2,1,3]]],"fractions":[[[1,3],[1,2,5],[0,0,4,4]],[[1,3],[0,2,6],[0,1,5,2]],[[1,3],[0,2,6],[0,1,4,3]],[[0,4],[1,2,5],[1,0,3,4]],[[0,4],[1,2,5],[0,2,2,4]]],"tk":[3,4,8,15,8,7,16,15,7,2,4,5,4,2]},"5":{"ids":[[1,1,0,1,1],[1,1,2,1,1],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,1,1],[2,2,1,1,1],[1,1,2,2,1],[1,1,2,1,2],[2,1,1,1,1],[1,2,1,1,1],[1,1,1,2,1],[1,1,1,1,2]],"signs":[[[1,0,1],[0,3,3,2],[0,1,1,4,4]],[[0,1,1],[1,2,2,3],[0,1,2,3,4]],[[0,1,1],[1,2,2,3],[0,1,2,3,4]],[[0,1,1],[0,3,2,3],[1,0,2,3,4]],[[0,1,1],[0,2,3,3],[1,1,1,3,4]]],"fractions":[[[1,1],[0,1,7],[0,1,3,6]],[[0,2],[1,1,6],[0,0,4,6]],[[0,2],[1,1,6],[0,0,4,6]],[[0,2],[0,1,7],[1,1,1,7]],[[0,2],[0,1,7],[0,1,3,6]]],"tk":[2,2,5,7,5,8,16,16,8,4,7,9,7,4]},"3":{"ids":[[3,2,2,3,2],[3,4,4,3,4],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,0,0],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[1,0,0,1,1],[1,0,1,0,1],[0,1,1,1,0],[0,1,0,1,1]],"signs":[[[1,2,3],[0,3,3,2],[0,1,1,2,2]],[[0,3,3],[1,2,3,2],[0,1,1,2,2]],[[0,3,3],[0,3,3,2],[1,0,1,2,2]],[[1,3,2],[0,2,4,2],[0,1,1,2,2]],[[0,3,3],[1,2,3,2],[0,1,1,2,2]]],"fractions":[[[2,4],[1,3,4],[1,1,1,3]],[[1,5],[2,2,4],[1,1,1,3]],[[1,5],[1,3,4],[1,1,2,2]],[[1,5],[1,3,4],[0,2,3,1]],[[1,5],[1,3,4],[0,1,5,0]]],"tk":[7,8,11,22,11,5,11,11,5,1,2,3,2,1]}};
const PLACEMENT_OPS=['*','/','**','*/','/*','//','***','**/','*/*','/**','*//','/*/','//*','///'];
const ar=i=>PLACEMENT_OPS[i].length+1;
const cnt=(s,c)=>[...s].filter(x=>x===c).length;
const iff=s=>s.replace(/[TK]/g,'F'), tk=s=>[...s.replace(/I/g,'')].sort().join('');
const rep=(v,n)=>Array.from({length:n},()=>v);
const expand=(v,cs)=>v.flatMap((x,i)=>rep(x,cs[i]||0));
const sh=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const lex=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];return false;};
const row=(id,signs,types,red=null)=>({id,signs,types,red});
const signPat=(n,k,r)=>sh([...rep('-',k),...rep('+',n-k)],r).join('');
const ifPat=(n,k,r)=>sh([...rep('F',k),...rep('I',n-k)],r).join('');
function tkPat(f,c,r){const a=sh([...c],r);let j=0;return [...f].map(x=>x==='I'?'I':a[j++]).join('');}
const pat=(x,m)=>m==='sign'?x.signs:m==='if'?iff(x.types):x.types;
function metrics(rows,prior,mode,priorFirst=false,tkDiv=true,exactWeight=false){
 const seen=new Set(),old=new Set(prior.map(x=>x.id+':'+pat(x,mode)));
 let dup=0,previous=0,fdiv=0,td=0;
 const pos=Array.from({length:5},(_,n)=>rep(0,n)), perId=Array.from({length:14},()=>[0,0]);
 for(const x of rows){
  const p=pat(x,mode),key=x.id+':'+p;
  if(seen.has(key))dup++;seen.add(key);if(old.has(key))previous++;
  for(let j=0;j<p.length;j++){
   const a=p[j],div=j>0&&PLACEMENT_OPS[x.id][j-1]==='/';
   if(mode==='tk'){const d=a==='T'?1:a==='K'?-1:0;pos[p.length][j]+=d;perId[x.id][0]+=d;perId[x.id][1]+=Math.abs(d);if(div)td+=d;}
   else{const yes=a===(mode==='sign'?'-':'F');pos[p.length][j]+=Number(yes);if(mode==='if'&&div&&yes)fdiv++;}
  }
 }
 const spread=mode==='tk'?pos.flat().reduce((n,x)=>n+Math.abs(x),0):pos.reduce((n,a)=>n+a.reduce((m,x,i)=>m+a.slice(i+1).reduce((z,y)=>z+Math.abs(x-y),0),0),0);
 const base=priorFirst?[previous,dup]:[dup,previous];
 if(mode==='sign')return [...base,spread];
 if(mode==='if')return [...base,-fdiv,spread];
 // Stage2 Python prototype used an exact common denominator for proportion metrics.
 const gcd=(a,b)=>b?gcd(b,a%b):a; const denominator=exactWeight?perId.reduce((l,[,k])=>k?l/gcd(l,k)*k:l,1):1;
 const rounded=k=>{const x=10000/k,n=Math.floor(x);return x-n===.5?n+(n%2):Math.round(x);};
 return [...base,perId.reduce((n,[d,k])=>n+(k?(exactWeight?denominator/k:rounded(k))*Math.abs(d):0),0),...(tkDiv?[Math.abs(td)]:[]),spread];
}
// Feasible deterministic lexicographic local optimization. Every accepted move
// preserves fixed block/arity distributions; cross-block moves use equal count.
function optimize(rows,prior,mode,r,opts={}){
 const key=mode==='sign'?'signs':'types',n=rows.length,limit=Math.min(100000,opts.limit??7200);
 const cls=x=>mode==='sign'?cnt(x.signs,'-'):mode==='if'?cnt(x.types,'F'):cnt(iff(x.types),'F');
 const same=(a,b)=>mode==='tk'?cls(a)===cls(b):ar(a.id)===ar(b.id);
 const compatible=(a,b)=>same(a,b)&&(a.block===b.block||mode!=='tk'&&cls(a)===cls(b));
 const grouped=rows.map(a=>rows.map((_,i)=>i).filter(i=>same(a,rows[i])&&a.block===rows[i].block));
 let score=metrics(rows,prior,mode,opts.priorFirst,opts.tkDiv,opts.exactWeight),accepted=0,strict=0;
 const perm=(dest,source)=>mode==='tk'?tkPat(iff(dest),tk(source),r):sh([...source],r).join('');
 for(let i=0;i<limit;i++){
  const a=Math.floor(r()*n),x=rows[a];
  let choices=grouped[a],b;
  // Every fourth step permits a cross-block swap at equal cardinality.
  if(i%4===0&&mode!=='tk'){
    choices=rows.map((_,j)=>j).filter(j=>compatible(x,rows[j]));
  }
  b=choices[Math.floor(r()*choices.length)];
  const y=rows[b];
  let is=[a,b];
  // Coordinated 3-cycles preserve the count quota in this block.
  if(i%7===0&&x.block===y.block&&a!==b){
    const c=grouped[a][Math.floor(r()*grouped[a].length)];
    if(c!==a&&c!==b)is.push(c);
  }
  if(a===b)is=[a];
  const old=is.map(j=>rows[j][key]);
  const vals=is.map((j,k)=>perm(old[k],old[(k+1)%old.length]));
  if(vals.every((v,k)=>v===old[k]))continue;
  is.forEach((j,k)=>rows[j][key]=vals[k]);
  const trial=metrics(rows,prior,mode,opts.priorFirst,opts.tkDiv,opts.exactWeight);
  const better=lex(trial,score),equal=trial.every((v,k)=>v===score[k]);
  if(better||equal&&r()<0.25){score=trial;accepted++;if(better)strict++;}
  else is.forEach((j,k)=>rows[j][key]=old[k]);
 }
 return {objective:score,nodes:limit,accepted,strict,method:'bounded lexicographic feasible swaps and 3-cycles (not global-optimum guarantee)'};
}
// Comparison-only polishing for a saved hard-feasible input; no upstream
// allocation or pattern identity changes except the selected mode.
function improvePlacementObjective(rows,prior,mode,r,opts={}){
 const copy=rows.map(x=>({...x}));
 if(mode==='if')copy.forEach(x=>x.types=iff(x.types));
 const result=optimize(copy,prior,mode,r,opts);
 return {rows:copy,result};
}
function indexRows(blocks,stage){let index=(stage-1)*100+1;return blocks.flatMap((b,j)=>b.map(x=>({...x,block:j+1,index:index++})));}
function buildStage1(r){
 const blocks=[];
 for(let b=0;b<5;b++){
  const out=[];
  if([0,1,3].includes(b)){
   for(const id of b<2?[b]:[0,1]){
    const ts=['TT','TT','TT','TK','TK','KT','KT','KK','KK','KK',...rep('TI',3-id),...rep('KI',2+id),...rep('IT',2+id),...rep('IK',3-id)];
    for(let gi=0;gi<3;gi++){
     const group=['FF','FI','IF'][gi],v=sh(ts.filter(t=>iff(t)===group),r);
     let signs,reds;
     if(b<2){signs=rep('++',v.length);const k=(id===0?[3,1,2]:[3,2,1])[gi];reds=[...rep(0,k),...rep(1,v.length-k)];}
     else{const m=id===0?[[2,2,1],[3,1,1],[5,2,3]]:[[3,1,1],[2,1,2],[5,3,2]];
      signs=sh(expand(['+-','-+','--'],m.map(a=>a[gi])),r);reds=rep(null,v.length);}
     for(let i=0;i<v.length;i++)out.push(row(id,signs[i],v[i],reds[i]));
    }
   }
  }else{
   const ids=sh(expand([2,3,4,5],b===2?[3,3,2,2]:[2,2,3,3]),r);
   const singles=sh(b===2?['T','T','K']:['T','K','K'],r),doubles=sh(['TT','TK','KK'],r),types=[];
   for(let j=0;j<3;j++){const a=['I','I','I'];a[j]=singles[j];types.push(a.join(''));}
   for(let j=0;j<3;j++){const a=sh([...doubles[j]],r);a.splice(j,0,'I');types.push(a.join(''));}
   for(const a of ['TTT','TTK','TKK','KKK'])types.push(sh([...a],r).join(''));
   const doubleNeg=sh(['+--','-+-','--+'],r);
   const signs=b===2?rep('+++',10):sh(['++-','+-+','-++',...doubleNeg,...doubleNeg.slice(0,2),'---','---'],r);
   ids.forEach((id,i)=>out.push(row(id,signs[i],types[i])));
  }
  blocks.push(b<2?out:sh(out,r));
 }
 return indexRows(blocks,1);
}
function buildStage2(r,opts){
 const b1=[],b2=[],b3=[],b4=[];
 const s1=[[4,4,7],[3,4,8]],t1=[[2,2,2,2,2,2,1,2],[3,3,3,3,1,0,1,1]],t1names=['TT','TK','KT','KK','TI','KI','IT','IK'];
 for(let id=0;id<2;id++){const ss=sh(expand(['+-','-+','--'],s1[id]),r),ts=sh(expand(t1names,t1[id]),r);ss.forEach((s,i)=>b1.push(row(id,s,ts[i])));}
 const s2names=['+++','++-','+-+','-++','+--','-+-','--+','---'],s2=[[1,1,1,1,1,1,1,1],[1,1,0,1,1,1,0,2],[1,0,1,1,1,1,1,1],[1,1,1,1,1,1,1,1]];
 const f2names=['FII','IFI','IIF','FFI','FIF','IFF','FFF'],f2=[[1,1,1,2,1,1,1],[0,0,1,0,2,1,3],[0,1,0,2,0,1,3],[0,1,1,1,1,0,4]];
 for(let j=0;j<4;j++){const ss=sh(expand(s2names,s2[j]),r),ts=sh(expand(f2names,f2[j]),r);ss.forEach((s,i)=>b2.push({...row(j+2,s,ts[i]),block:2}));}
 const combo2={'T':4,'K':3,'TT':4,'KT':4,'KK':4,'TTT':2,'KTT':3,'KKT':4,'KKK':2};
 fillTK(b2,combo2,r);optimize(b2,[],'tk',r,{limit:opts.nodes,tkDiv:false,exactWeight:true});
 [[6,'++++','TIII'],[6,'-+++','TTII'],[7,'++++','IIIK'],[7,'+++-','TIIK'],[8,'++++','IIKK'],[9,'++++','TTIT'],[10,'+---','TITK'],[11,'-+--','IKKT'],[12,'--+-','KKKI'],[13,'----','TKTK']].forEach(a=>b3.push(row(...a)));
 const counts=[5,5,2,3,3,2,1,1,2,2,1,1,1,1],neg=[[1,5,4],[1,3,3,3],[0,0,3,4,3]],frac=[[2,8],[1,4,5],[0,3,4,3]];
 const prior=[...b1,...b2,...b3];
 fillSF(b4,counts,neg,frac,4,r);
 optimize(b4,prior,'sign',r,{limit:opts.nodes,priorFirst:true});optimize(b4,prior,'if',r,{limit:opts.nodes,priorFirst:true});
 fillTK(b4,{'T':2,'K':1,'TT':5,'KT':5,'KK':5,'TTT':2,'KTT':3,'KKT':3,'KKK':1,'KTTT':1,'KKKT':1,'KKKK':1},r);
 optimize(b4,prior,'tk',r,{limit:opts.nodes,priorFirst:true,exactWeight:true});
 return indexRows([sh(b1,r),b2,b3,sh(b4,r)],2);
}
function fillSF(rows,counts,neg,frac,b,r){
 for(let a=2;a<=4;a++){
  const ids=sh(expand(Array.from({length:14},(_,i)=>i),counts).filter(i=>ar(i)===a),r);
  const ss=sh(expand(Array.from({length:a+1},(_,i)=>i),neg[a-2]),r);
  const fs=sh(expand(Array.from({length:a},(_,i)=>i+1),frac[a-2]),r);
  if(ids.length!==ss.length||ids.length!==fs.length)throw Error('配置配分不整合');
  ids.forEach((id,i)=>rows.push({...row(id,signPat(a,ss[i],r),ifPat(a,fs[i],r)),block:b}));
 }
}
function fillTK(rows,combos,r){
 const groups=Array.from({length:5},()=>[]);
 for(const [s,n] of Object.entries(combos))groups[s.length].push(...rep(s,n));
 for(let n=1;n<=4;n++){
  const rr=rows.filter(x=>cnt(x.types,'F')===n),ss=sh(groups[n],r);
  if(rr.length!==ss.length)throw Error('T/K配分不整合');
  rr.forEach((x,i)=>x.types=tkPat(x.types,ss[i],r));
 }
}
const tkNames=['T','K','TT','KT','KK','TTT','KTT','KKT','KKK','TTTT','KTTT','KKTT','KKKT','KKKK'];
// Dynamic block allocation: bounded backtracking over feasible per-block combination counts.
// Exact stage totals, per-block F counts and T targets are hard constraints; the local
// deviation score orders search and a seeded tie order is used. No precomputed block plan.
function dynamicCombos(fSets,quota,targets,r,limit=100000){
 const needs=fSets.map(f=>Array.from({length:5},(_,n)=>f.reduce((s,cs)=>s+(cs[n-1]||0),0)));
 const slots=Array.from({length:5},(_,b)=>Array.from({length:5},(_,n)=>rep(0,needs[b][n])));
 const make=()=>{for(let n=1;n<=4;n++){const pool=sh(expand(tkNames.map((_,i)=>i),quota).filter(i=>tkNames[i].length===n),r);for(let b=0;b<5;b++)slots[b][n]=pool.splice(0,needs[b][n]);}};
 const total=b=>slots[b].flat().reduce((s,i)=>s+cnt(tkNames[i],'T'),0);
 let nodes=0, solved=false;
 // Swap combination labels across equal fraction-count slots, selecting changes
 // that reduce distance from the exact per-block T targets. Random restarts are bounded.
 for(let attempt=0;attempt<100&&!solved;attempt++){
  make();let d=targets.map((t,b)=>total(b)-t);
  for(let i=0;i<200;i++){
   if(d.every(x=>!x)){solved=true;break;}
   let best=null,bestDelta=0;
   for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)if(d[a]!==d[b]){
    for(let n=1;n<=4;n++)for(let x=0;x<slots[a][n].length;x++)for(let y=0;y<slots[b][n].length;y++){
     if(++nodes>limit)throw Error('配置探索上限');
     const change=cnt(tkNames[slots[b][n][y]],'T')-cnt(tkNames[slots[a][n][x]],'T');
     const improvement=Math.abs(d[a])+Math.abs(d[b])-Math.abs(d[a]+change)-Math.abs(d[b]-change);
     if(improvement>bestDelta||improvement===bestDelta&&improvement>0&&r()<0.25){best=[a,b,n,x,y,change];bestDelta=improvement;}
    }
   }
   if(!best)break;
   const [a,b,n,x,y,c]=best;[slots[a][n][x],slots[b][n][y]]=[slots[b][n][y],slots[a][n][x]];d[a]+=c;d[b]-=c;
  }
 }
 if(!solved)throw Error('T/K組合せ割当失敗');
 // Two coordinated swaps preserve both T totals and F-category totals.
 // Improve stage-average combination deviation with exact feasible moves.
 const counts=()=>slots.map(ls=>{const cs=rep(0,14);ls.flat().forEach(i=>cs[i]++);return cs;});
 const score=()=>counts().flatMap(cs=>cs.map((c,i)=>Math.abs(c*5-quota[i]))).reduce((a,b)=>a+b,0);
 let value=score();
 for(let k=0;k<6000&&nodes<limit;k++,nodes++){
  const a=Math.floor(r()*5),b=Math.floor(r()*5);if(a===b)continue;
  const n=1+Math.floor(r()*4),m=1+Math.floor(r()*4);
  if(!slots[a][n].length||!slots[b][n].length||!slots[a][m].length||!slots[b][m].length)continue;
  const x=Math.floor(r()*slots[a][n].length),y=Math.floor(r()*slots[b][n].length),u=Math.floor(r()*slots[a][m].length),v=Math.floor(r()*slots[b][m].length);
  if(n===m&&(x===u||y===v))continue;
  const delta=(i,j)=>cnt(tkNames[j],'T')-cnt(tkNames[i],'T');
  if(delta(slots[a][n][x],slots[b][n][y])+delta(slots[a][m][u],slots[b][m][v])!==0)continue;
  const swap=()=>{[slots[a][n][x],slots[b][n][y]]=[slots[b][n][y],slots[a][n][x]];[slots[a][m][u],slots[b][m][v]]=[slots[b][m][v],slots[a][m][u]];};
  swap();const next=score();if(next<=value)value=next;else swap();
 }
 if(targets.some((t,b)=>total(b)!==t))throw Error('T/K配分不整合');
 return {counts:counts(),nodes};
}
function buildStage345(stage,r,prior,opts){
 const table=TABLES[stage],order=()=>sh([0,1,2,3,4],r),io=order(),so=order(),fo=order();
 const fSets=fo.map(j=>table.fractions[j]),rows=[];
 for(let b=0;b<5;b++)fillSF(rows,table.ids.map(x=>x[io[b]]),table.signs[so[b]],fSets[b],b+1,r);
 const logs={idSets:io.map(x=>x+1),signSets:so.map(x=>x+1),fractionSets:fo.map(x=>x+1)};
 logs.sign=optimize(rows,prior,'sign',r,{limit:opts.nodes});logs.if=optimize(rows,prior,'if',r,{limit:opts.nodes});
 const totals=fSets.map(f=>f.reduce((s,cs)=>s+cs.reduce((a,n,j)=>a+n*(j+1),0),0));
 const target=totals.map(x=>Math.floor(x/2)),odd=sh(target.map((_,i)=>i).filter(i=>totals[i]%2),r);
 const T=table.tk.reduce((n,x,i)=>n+x*cnt(tkNames[i],'T'),0);
 const up=T-target.reduce((a,b)=>a+b,0);for(let i=0;i<up;i++)target[odd[i]]++;
 const {counts,nodes}=dynamicCombos(fSets,table.tk,target,r);logs.combo={nodes,targets:target,counts};
 for(let b=0;b<5;b++)fillTK(rows.filter(x=>x.block===b+1),Object.fromEntries(tkNames.map((s,i)=>[s,counts[b][i]])),r);
 logs.tk=optimize(rows,prior,'tk',r,{limit:opts.nodes});
 const result=indexRows(Array.from({length:5},(_,i)=>sh(rows.filter(x=>x.block===i+1),r)),stage);
 if(opts.trace)Object.assign(opts.trace,logs);return result;
}
function generatePlacement(stage,rng,priorRows=[],options={}){
 if(typeof rng!=='function')throw Error('配置乱数が必要です');
 if(stage===1)return buildStage1(rng);
 if(stage===2)return buildStage2(rng,options);
 if(stage>=3&&stage<=5)return buildStage345(stage,rng,priorRows,options);
 throw Error('教材ステージ範囲外');
}

return {improvePlacementObjective:improvePlacementObjective,generatePlacement:generatePlacement,TABLES};})();
modules['numeric']=(function(){
// 112204 numeric selection; finite DP + seeded candidate sampling.
const {candidate:commonCandidate,pool:commonPool,key:commonKey}=modules['common'];

const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const poolCache=new Map();
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const rngFrom=seed=>engine().rngFor(String(seed));
const pick=(x,r)=>x[Math.floor(r()*x.length)];
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function canonicalKey(id,vals){return commonKey(id,vals)}
function evaluate(row,raw){
  const vals=raw.map(([n,d],i)=>[Math.abs(n)*(row.signs[i]==='-'?-1:1),d]);
  return commonCandidate(row.id,vals,30);
}
function pool(t,L){const key=t+L;if(!poolCache.has(key))poolCache.set(key,commonPool(t,L));return poolCache.get(key)}
const pair=q=>q[3]*2+q[2];
const pos=r=>[...r.signs].filter(s=>s==='-').length%2===0;
const fixedRed=r=>r.red===0||r.red===1?r.red:null;
const sample=modules.common.sampleRow;
const countArrays=()=>Array.from({length:3},()=>new Int32Array(31));
function add(q,c){for(const [n,d] of q[1]){if(d===1)c[0][Math.abs(n)]++;else{c[1][Math.abs(n)]++;c[2][d]++}}}
function components(q,max){return q[1].reduce((n,[a,d])=>n+Number(Math.abs(a)>max)+Number(d>max),0)}
function scoreRange(cs,lo,hi){let z=0;for(let j=0;j<3;j++){const start=Math.max(lo,j===2?2:1),k=hi-start+1;let n=0,s=0;for(let i=start;i<=hi;i++){const c=cs[j][i];n+=c;s+=c*c}z+=n?k*s/n/n-1:0}return z/3}
function frequencyScore(cs,base,extended){return [scoreRange(cs,1,base),scoreRange(cs,base+1,extended)]}
function frequencyAfter(q,cs,base,ext,stage){const next=cs.map(c=>c.slice());add(q,next);return stage===1?[scoreRange(next,1,components(q,base)||cs.some(c=>c.slice(base+1).some(x=>x))?ext:base)]:frequencyScore(next,base,ext)}
const compare=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]-b[i]}return 0};
const tierOf=(q,prior,max)=>components(q,max)?2:Number(prior.has(q[4]));
const defaultQuotas=stage=>stage===1?[[[4,8,8],14],[[4,8,8],14],[[2,4,4],7],[[8,16,16],28],[[2,4,4],7]]:stage===2?[[[6,12,12],22],[[6,12,12],23],[[2,4,4],8],[[6,12,12],27]]:Array.from({length:5},()=>[[4,8,8],stage===3?17:stage===4?19:20]);
function suffix(rows,opts,positiveQuota){
  const memo=new Map();
  function ok(i,k,red,p){
    if(k.some(x=>x<0)||red<0||red>k.reduce((a,b)=>a+b,0)||p&&p.some((x,j)=>x<0||x>k[j]))return false;
    if(i===rows.length)return !k.some(x=>x)&&red===0&&(!p||!p.some(x=>x));
    const m=i+'|'+k+'|'+red+'|'+(p||'');if(memo.has(m))return memo.get(m);
    for(const code of opts[i]){
      const kind=code>>1,z=code&1,n=k.slice(),np=p&&p.slice();n[kind]--;if(np&&pos(rows[i]))np[kind]--;
      if(ok(i+1,n,red-z,np)){memo.set(m,true);return true}
    }
    memo.set(m,false);return false;
  }
  return ok;
}
function allocate(blocks,opts,quotas,global,r){
  if(!global){
    return blocks.every((b,i)=>suffix(b,opts[i])(0,quotas[i][0],quotas[i][1],null))?blocks.map(()=>null):null
  }
  const poss=blocks.map((rows,bi)=>{
    const [k,z]=quotas[bi],n=rows.filter(pos).length,ok=suffix(rows,opts[bi]),a=[];
    for(let i=0;i<=k[0];i++)for(let j=0;j<=k[1];j++){const l=n-i-j;if(l>=0&&l<=k[2]&&ok(0,k,z,[i,j,l]))a.push([i,j,l])}
    return a;
  });
  const memo=new Map();function can(i,p){
    if(p.some(x=>x<0))return false;if(i===poss.length)return !p.some(x=>x);
    const m=i+'|'+p;if(memo.has(m))return memo.get(m);
    const yes=poss[i].some(q=>can(i+1,p.map((x,j)=>x-q[j])));memo.set(m,yes);return yes;
  }
  if(!can(0,global))return null;
  let rem=global.slice();return poss.map((a,i)=>{const q=pick(a.filter(q=>can(i+1,rem.map((x,j)=>x-q[j]))),r);rem=rem.map((x,j)=>x-q[j]);return q});
}
function selectSample(rows,opts){
  const {stage,base,ext,prior,r,draws,tier=0,fixed=new Map(),overrides=new Map(),exactSelect,budget}=opts;
  const blockIds=[...new Set(rows.map(x=>x.block))].sort((a,b)=>a-b);
  const blocks=blockIds.map(b=>rows.filter(x=>x.block===b));
  const quotas=opts.quotas;
  const fixedKeys=new Set([...fixed.values()].map(q=>q[4])),pools=new Map(),events={draws:0,exact:0};
  for(const row of rows){
    let candidates;if(fixed.has(row.index))candidates=[fixed.get(row.index)];
    else if(overrides.has(row.index))candidates=overrides.get(row.index);
    else{candidates=sample(row,r,draws,base);events.draws+=draws}
    pools.set(row.index,candidates.filter(q=>tierOf(q,prior,base)<=tier&&(fixed.has(row.index)||!fixedKeys.has(q[4]))));
  }
  const options=()=>blocks.map(b=>b.map(row=>[...new Set(pools.get(row.index).map(pair))].sort((a,b)=>a-b)));
  let choices=options(),assigned=allocate(blocks,choices,quotas,opts.global,r);
  // An exact supplement checks missing reduction/result categories, not just random misses.
  if(!assigned&&opts.supplement&&exactSelect){
    for(const row of rows){
      if(!opts.affected.has(row.index)||fixed.has(row.index))continue;
      const have=new Set(pools.get(row.index).map(pair)),qts=quotas[blockIds.indexOf(row.block)];
      for(let code=0;code<6;code++){
        const k=code>>1,z=code&1;
        if(have.has(code)||!qts[0][k]||(fixedRed(row)!==null&&fixedRed(row)!==z))continue;
        const q=exactSelect(row,[code],{prior,used:fixedKeys,counts:countArrays(),base,ext,tier,rng:r,budget,stage});
        if(q){pools.get(row.index).push(q);events.exact++}
      }
    }
    choices=options();assigned=allocate(blocks,choices,quotas,opts.global,r);
  }
  if(!assigned)return {failure:{index:rows.find(x=>!pools.get(x.index).length)?.index??rows[0].index,pools,partial:new Map(),proof:!!opts.supplement&&opts.affected.size===rows.length},events};
  const used=new Set(),counts=countArrays(),out=new Map();
  for(let bi=0;bi<blocks.length;bi++){
    const rs=blocks[bi],ok=suffix(rs,choices[bi]),k=quotas[bi][0].slice(),p=assigned[bi]?.slice()??null;let red=quotas[bi][1];
    for(let i=0;i<rs.length;i++){
      const row=rs[i],allowed=[];
      for(const code of tier>0?[0,1,2,3,4,5].filter(c=>fixedRed(row)===null||(c&1)===fixedRed(row)):choices[bi][i]){const z=code&1,j=code>>1,n=k.slice(),pp=p&&p.slice();n[j]--;if(pp&&pos(row))pp[j]--;if(ok(i+1,n,red-z,pp))allowed.push(code)}
      let candidates=pools.get(row.index).filter(q=>allowed.includes(pair(q))&&!used.has(q[4]));let proved=false;
      if((!candidates.length||tier>0&&candidates.every(q=>tierOf(q,prior,base)>0))&&exactSelect&&!fixed.has(row.index)){
        const q=exactSelect(row,allowed,{prior,used:new Set([...used,...fixedKeys]),counts,base,ext,tier,rng:r,budget,stage});
        if(q){candidates=[q];events.exact++}else{candidates=[];proved=true;}
      }
      if(!candidates.length)return {failure:{index:row.index,pools,partial:out,proof:proved},events};
      const rank=q=>[tierOf(q,prior,base),...(stage===1?[]:[components(q,base)]),...(opts.balance===false?[]:frequencyAfter(q,counts,base,ext,stage))];
      let winner=null,best=null;
      for(const q of shuffle(candidates,r)){const score=rank(q);if(!best||compare(score,best)<0){winner=q;best=score}}
      out.set(row.index,winner);used.add(winner[4]);add(winner,counts);
      const code=pair(winner);k[code>>1]--;red-=code&1;if(p&&pos(row))p[code>>1]--;
    }
  }
  return {rows,questions:rows.map(row=>out.get(row.index)),events,score:frequencyScore(counts,base,ext)};
}

return {rngFrom,selectSample,defaultQuotas,canonicalKey};})();
modules['exam']=(function(){
const {allowedOperand}=modules['common'];

// Native JS exam generator, port of the approved TTKK Python exam prototype.
// Layout enumeration is finite and lexicographic; no Python runtime or saved layouts.

const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const N=6, KIND=[2,2,2], POS=[1,1,1], RED=4;
const count=(s,t)=>[...s].filter(x=>x===t).length, ar=id=>OPS[id].length+1;
const zero=n=>Array(n).fill(0), cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
const pick=(a,r)=>a[Math.floor(r()*a.length)], shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rng=(seed,tag='')=>engine().rngFor(String(seed)+':112204:exam:'+tag);
const PHASES=Object.freeze({
 early:{blocks:[3,3],negative:[[[1,1,2],[2,2,3]],[[1,2,2],[1,2,3]]],fractions:[[1,1,2],[2,2,3]],trueCounts:[5,6]},
 late:{blocks:[3,2,1],negative:[[[1,1,2],[1,2],[4]],[[1,1,2],[2,3],[2]],[[1,2,2],[1,2],[3]],[[1,2,2],[2,3],[1]]],fractions:[[1,1,2],[2,3],[3]],trueCounts:[6]}
});
function phaseConfig(examPhase='early'){if(!Object.hasOwn(PHASES,examPhase))throw Error('exam phase invalid');return PHASES[examPhase];}
function checkedIds(ids,examPhase='early'){
 phaseConfig(examPhase);
 if(!Array.isArray(ids)||ids.length!==N||!ids.every(id=>Number.isInteger(id)&&id>=0&&id<OPS.length))throw Error('exam ID composition');
 const x=ids.slice().sort((a,b)=>a-b);
 if(x[0]!==0||x[1]!==1||x[2]!==1||![2,5].includes(x.filter(id=>id===2||id===5)[0])||x.filter(id=>id===2||id===5).length!==1)throw Error('exam ID composition');
 if(examPhase==='early'){if(x.filter(id=>id===3).length!==1||x.filter(id=>id===4).length!==1)throw Error('exam ID composition');}
 else if(x.filter(id=>id===3||id===4).length!==1||x.filter(id=>id>=7&&id<=12).length!==1)throw Error('exam ID composition');
 return x;
}
function makeIds(examPhase,r){return checkedIds([0,1,1,pick([2,5],r),...(examPhase==='early'?[3,4]:[pick([3,4],r),pick([7,8,9,10,11,12],r)])],examPhase);}
const dispersion=v=>v.reduce((sum,x,i)=>sum+v.slice(i+1).reduce((s,y)=>s+Math.abs(x-y),0),0);
function bestBlock(ids,counts,chars,mode,r){
 const n=ar(ids[0]),assigned=shuffle(counts,r),values=assigned.map(k=>shuffle([...Array(k).fill(chars[1]),...Array(n-k).fill(chars[0])],r).join(''));
 return {values,metric:[],nodes:ids.length};
}
const tkLayoutCache=new Map();
function bestTK(rows,r,trueCount){
 const k=JSON.stringify([trueCount,rows.map(x=>[x.id,x.types])]);let saved=tkLayoutCache.get(k);
 if(saved)return {values:pick(saved.ties,r),metric:saved.metric,nodes:saved.nodes};
 const fs=[];for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].types.length;j++)if(rows[i].types[j]==='F')fs.push([i,j]);
 if(![11,12].includes(rows.reduce((n,x)=>n+x.types.length-count(x.types,'I'),0)))throw Error('exam fraction count');
 const starts={2:0,3:2,4:5},weights=rows.map(x=>Math.round(10000/(x.types.length-count(x.types,'I')))),d=zero(6),pos=zero(9);
 let fixedT=0,fixedDiv=0;for(let j=0;j<rows.length;j++)for(let l=0;l<rows[j].types.length;l++){const ch=rows[j].types[l];if(ch!=='T'&&ch!=='K')continue;const v=ch==='T'?1:-1;fixedT+=Number(ch==='T');d[j]+=v;pos[starts[ar(rows[j].id)]+l]+=v;if(l&&OPS[rows[j].id][l-1]==='D')fixedDiv+=v;}
 const goal=trueCount-fixedT;let nodes=0,best=null,ties=[],choice=zero(fs.length);
 function walk(i,t,div){
  ++nodes;
  if(t>goal||t+fs.length-i<goal)return;
  if(i===fs.length){const rank=[d.reduce((a,x,j)=>a+Math.abs(x)*weights[j],0),Math.abs(div),pos.reduce((a,x)=>a+Math.abs(x),0)],c=best?cmp(rank,best):-1;if(c<=0){const vals=rows.map(x=>x.types.split(''));fs.forEach(([j,l],k)=>vals[j][l]=choice[k]?'T':'K');const v=vals.map(x=>x.join(''));if(c<0){best=rank;ties=[v];}else ties.push(v);}return;}
  const [j,l]=fs[i],p=starts[ar(rows[j].id)]+l,isDiv=l&&OPS[rows[j].id][l-1]==='D';
  for(let z=0;z<=1;z++){choice[i]=z;const v=z?1:-1;d[j]+=v;pos[p]+=v;walk(i+1,t+z,div+(isDiv?v:0));d[j]-=v;pos[p]-=v;}
 }
 walk(0,0,fixedDiv);if(!ties.length)throw Error('exam TK infeasible');
 saved={ties,metric:best,nodes};tkLayoutCache.set(k,saved);if(tkLayoutCache.size>64)tkLayoutCache.delete(tkLayoutCache.keys().next().value);
 return {values:pick(ties,r),metric:best,nodes};
}
function generateExamLayout(seed,{attempt=0,fixedIds=null,examPhase='early',negativeDistribution=null,trueCount=null}={}){
 const config=phaseConfig(examPhase),r=rng(seed,'layout:'+attempt),ids=fixedIds?checkedIds(fixedIds,examPhase):makeIds(examPhase,r);
 const distribution=negativeDistribution??(1+Math.floor(r()*config.negative.length)),neg=config.negative[distribution-1];
 if(!Number.isInteger(distribution)||!neg)throw Error('exam negative distribution');
 trueCount=trueCount??pick(config.trueCounts,r);if(!config.trueCounts.includes(trueCount))throw Error('exam trueCount');
 const rows=[],sign=[],ifMetric=[];let nodes=0,offset=0;
 for(let b=0;b<config.blocks.length;b++){
  const size=config.blocks[b],pair=ids.slice(offset,offset+size),sg=bestBlock(pair,neg[b],'+-','sign',r),fx=bestBlock(pair,config.fractions[b],'IF','if',r),red=b===0?shuffle([0,0,1],r):Array(size).fill(1);
  offset+=size;nodes+=sg.nodes+fx.nodes;sign.push(sg.metric);ifMetric.push(fx.metric);
  for(let j=0;j<size;j++)rows.push({block:b+1,index:rows.length+1,id:pair[j],signs:sg.values[j],types:fx.values[j],red:red[j]});
 }
 const tk=bestTK(rows,r,trueCount);rows.forEach((row,i)=>row.types=tk.values[i]);
 return {rows,trace:{ids:[...ids],examPhase,negativeDistribution:distribution,signReversed:neg[0].filter(n=>n%2===0).length===2,trueCount,sign,if:ifMetric,tk:tk.metric,layoutNodes:nodes,tkNodes:tk.nodes}};
}
const keyOf=q=>q[4],expCount=q=>q[1].reduce((s,[n,d])=>s+Number(Math.abs(n)>9)+Number(d>9),0),tierOf=(q,prior)=>expCount(q)?2:prior.has(keyOf(q))?1:0;
const positive=row=>count(row.signs,'-')%2===0, pair=q=>q[3]*2+q[2];
function sample(row,r,draws){return modules.common.sampleRow(row,r,draws,9);}
function increment(q,cs,delta=1){for(let [n,d] of q[1]){n=Math.abs(n);if(d===1)cs[0][n]+=delta;else{cs[1][n]+=delta;cs[2][d]+=delta;}}}
function score(cs){return [[1,9],[10,20]].map(([lo,hi])=>cs.reduce((s,ct,j)=>{let start=Math.max(lo,j===2?2:1),N=0,sq=0;for(let i=start;i<=hi;i++){N+=ct[i];sq+=ct[i]*ct[i]}return s+(N?(hi-start+1)*sq/(N*N)-1:0)},0)/3)}
function suffix(rows,opts){const memo=new Map();function ok(i,k,red,p){if(Math.min(...k,red,...p)<0||red>k[0]+k[1]+k[2]||p.some((a,j)=>a>k[j]))return false;if(i===rows.length)return ![...k,red,...p].some(Boolean);const key=[i,...k,red,...p].join(',');if(memo.has(key))return memo.get(key);let result=false;for(let z of opts[i]){let kind=z>>1,re=z&1,kk=[...k],pp=[...p];kk[kind]--;if(positive(rows[i]))pp[kind]--;if(ok(i+1,kk,red-re,pp)){result=true;break;}}memo.set(key,result);return result;}return ok}
function select(rows,prior,seed,draws,balance,{overrides=new Map(),fixed=new Map(),tier=0,failure={},ledger=null}={}){
 const r=rng(seed,'numeric'),reserved=new Set([...fixed.values()].map(keyOf)),pools=rows.map(row=>(fixed.has(row.index)?[fixed.get(row.index)]:overrides.has(row.index)?overrides.get(row.index):sample(row,r,draws)).filter(q=>tierOf(q,prior)<=tier&&(row.red===undefined||q[2]===row.red)&&(fixed.has(row.index)||!reserved.has(keyOf(q)))));
 failure.pools=new Map(rows.map((row,i)=>[row.index,pools[i]]));failure.partial=new Map();failure.index=rows.find((_,i)=>!pools[i].length)?.index??rows[0].index;
 const opts=pools.map(p=>[...new Set(p.map(pair))].sort((a,b)=>a-b)),ok=suffix(rows,opts);if(!ok(0,KIND.slice(),RED,POS.slice()))return null;
 let k=KIND.slice(),red=RED,pos=POS.slice(),out=[],used=new Set(),cs=[zero(21),zero(21),zero(21)];
 for(let i=0;i<rows.length;i++){let row=rows[i],permitted=new Set();for(let z of opts[i]){const kind=z>>1,re=z&1,kk=[...k],pp=[...pos];kk[kind]--;if(positive(row))pp[kind]--;if(ok(i+1,kk,red-re,pp))permitted.add(z);}
  let options=pools[i].filter(q=>permitted.has(pair(q))&&!used.has(keyOf(q)));
  if(!options.length){failure.index=row.index;return null;}
  let best=null,bscore=null;for(const q of shuffle(options,r)){const prefix=[tierOf(q,prior),expCount(q),Number(prior.has(keyOf(q)))];let rank=prefix;if(balance){increment(q,cs);rank=[...prefix,...score(cs)];increment(q,cs,-1)}if(!bscore||cmp(rank,bscore)<0){best=q;bscore=rank}}
  out.push(best);used.add(keyOf(best));increment(best,cs);failure.partial.set(row.index,best);const kind=best[3];k[kind]--;red-=best[2];if(positive(row))pos[kind]--;
 }
 return {rows,questions:out,score:score(cs)};
}

return {generateExamLayout,select,makeIds,rng,phaseConfig};})();

// New prototype controller. Fixed plan first; regenerate candidates/positions
// under the same exam draw. No inherited production repair caps or saved problems.
const E=modules.exam, P=modules.placement, N=modules.numeric, C=modules.common;
const OPS=C.OPS;

// The mathematical ID records expression operation order and counts of
// fraction-bearing multiplicative sides. Positional order within a side is
// a teaching/layout attribute; no extra IDs for sign, T/K or output form.
const IDS=[];
for(let i=0;i<OPS.length;i++){
 const mul=1+[...OPS[i]].filter(c=>c==='M').length,div=[...OPS[i]].filter(c=>c==='D').length;
 for(let fmul=0;fmul<=mul;fmul++)for(let fdiv=0;fdiv<=div;fdiv++)
  if(fmul||fdiv)IDS.push([i,fmul,fdiv]);
}
function pid(id,terms){
 let m=0,d=0;
 for(let j=0;j<terms.length;j++)if(terms[j][1]!==1){if(j&&OPS[id][j-1]==='D')d++;else m++}
 return String(IDS.findIndex(x=>x[0]===id&&x[1]===m&&x[2]===d));
}
function keyFrom(q){return C.key(OPS.indexOf(q.ops.map(x=>x==='*'?'M':'D').join('')),q.terms);}
function pack(tuple,row,number){
 const [i,terms,red,k]=tuple, ops=OPS[i].split('').map(x=>x==='M'?'*':'/');
 let a=1,b=1;for(let j=0;j<terms.length;j++){const [n,d]=terms[j];if(j&&ops[j-1]==='/'){a*=d;b*=n}else{a*=n;b*=d}}
 if(b<0){a=-a;b=-b} const g=C.gcd(a,b);
 return {number,terms,ops,id:pid(i,terms),attrs:{signs:terms.map(([n])=>n<0?'-':'+').join(''),types:terms.map(([n,d])=>d===1?'I':Math.abs(n)<d?'T':'K').join(''),reduction:!!red,answer_kind:'ITK'[k],block:row.block},answer:[a/g,b/g]};
}
// Deterministic finite domain enumeration. A sample miss is never proof.
// Exact all-plan search. Each slot describes ALL admissible structural choices;
// quota labels conserve the fixed draw, never reroll it to bypass a hard condition.
const range=n=>Array.from({length:n},(_,i)=>i);
const cnt=(s,c)=>[...s].filter(x=>x===c).length;
const arity=id=>OPS[id].length+1;
const products=(alphabet,n)=>n===0?['']:products(alphabet,n-1).flatMap(s=>[...alphabet].map(c=>s+c));
const permute=a=>a.length===0?[[]]:a.flatMap((x,i)=>a.indexOf(x)===i?permute(a.filter((_,j)=>i!==j)).map(y=>[x,...y]):[]);
const multiset=a=>Object.fromEntries([...new Set(a)].map(x=>[x,a.filter(y=>y===x).length]));
const typeKey=t=>[...t.replace(/I/g,'')].sort().join('');
const fiKey=t=>t.replace(/[TK]/g,'F');
const universalSlots=(block,n,ids,extra={})=>Array.from({length:n},()=>({block,ids,...extra}));
function specBuilder(){
 const slots=[],rules=[];
 const add=(block,n,ids,extra={})=>slots.push(...universalSlots(block,n,ids,extra));
 const rule=(name,match,label,counts)=>rules.push({name,match,label,counts});
 const table=(name,match,label,ks,ns)=>rule(name,match,label,Object.fromEntries(ks.map((k,i)=>[k,ns[i]||0])));
 const block=(b)=>r=>r.block===b, op=(b,id)=>r=>r.block===b&&r.id===id;
 const qu=(name,b,label,ks,ns)=>table(name,block(b),label,ks,ns);
 const ruleMulti=(name,b,label,values)=>rule(name,block(b),label,multiset(values));
 return {slots,rules,add,rule,table,block,op,qu,ruleMulti};
}
function examSpec(fixedIds,phase,dist,trueCount){
 const cfg=E.phaseConfig(phase),b=specBuilder();let offset=0;
 for(let j=0;j<cfg.blocks.length;j++){
  const n=cfg.blocks[j],block=j+1;
  for(const id of fixedIds.slice(offset,offset+n))b.add(block,1,[id],{red:j===0?null:1});
  offset+=n;
  b.ruleMulti('neg'+block,block,r=>cnt(r.signs,'-'),cfg.negative[dist-1][j]);
  b.ruleMulti('frac'+block,block,r=>r.types.length-cnt(r.types,'I'),cfg.fractions[j]);
 }
 
 // Additive quota: each T decrements global T count; likewise answer/reduction.
 return {slots:b.slots,rules:b.rules,quotas:[[[2,2,2],4]],quotaBlock:()=>0,positiveQuota:[1,1,1],totalT:trueCount,blockRed:new Map([[1,1]])};
}
const names=['T','K','TT','KT','KK','TTT','KTT','KKT','KKK','TTTT','KTTT','KKTT','KKKT','KKKK'];
const ops14=range(14), NAMES2=['TT','TK','KT','KK','TI','KI','IT','IK'],SIG3=['+++','++-','+-+','-++','+--','-+-','--+','---'],FI3=['FII','IFI','IIF','FFI','FIF','IFF','FFF'];
function stage12Spec(stage,variant=0){
 const b=specBuilder(),{slots,rules,add,rule,table,block,op,qu}=b;
 const neg=r=>cnt(r.signs,'-'),fc=r=>r.types.length-cnt(r.types,'I');
 if(stage===1){
  for(let id=0;id<2;id++){
   const k=[3,1+id,2-id];['FF','FI','IF'].forEach((fi,g)=>{for(let j=0;j<[10,5,5][g];j++)add(id+1,1,[id],{signs:'++',fi,red:+(j>=k[g])})});
   table('types'+id,block(id+1),r=>r.types,NAMES2,[3,2,2,3,3-id,2+id,2+id,3-id]);
  }
  add(3,10,[2,3,4,5],{signs:'+++'});
  add(4,40,[0,1],{minNeg:1});add(5,10,[2,3,4,5],{minNeg:1});
  qu('op3',3,r=>r.id,[2,3,4,5],[3,3,2,2]);qu('op4',4,r=>r.id,[0,1],[20,20]);qu('op5',5,r=>r.id,[2,3,4,5],[2,2,3,3]);
  for(let id=0;id<2;id++){
   table('4types'+id,op(4,id),r=>r.types,NAMES2,[3,2,2,3,3-id,2+id,2+id,3-id]);
   const matrix=id===0?[[2,2,1],[3,1,1],[5,2,3]]:[[3,1,1],[2,1,2],[5,3,2]];
   ['+-','-+','--'].forEach((s,i)=>table('4cross'+id+s,r=>r.block===4&&r.id===id&&r.signs===s,r=>fiKey(r.types),['FF','FI','IF'],matrix[i]));
  }
  for(const [bl,j] of [[3,0],[5,1]]){
   qu('FI'+bl,bl,r=>fiKey(r.types),FI3,[1,1,1,1,1,1,4]);qu('TK'+bl,bl,r=>typeKey(r.types),names.slice(0,9),[2-j,1+j,1,1,1,1,1,1,1]);
  }
  const ds=['+--','-+-','--+'];
  qu('5sign',5,r=>r.signs,['++-','+-+','-++',...ds,'---'],[1,1,1,...ds.map((_,i)=>i===variant?1:2),2]);
  return {slots,rules,quotas:N.defaultQuotas(1),totalT:81,totalI:58,positiveCount:75};
 }
 add(1,30,[0,1]);qu('1ops',1,r=>r.id,[0,1],[15,15]);
 for(const [id,sc,tc] of [[0,[4,4,7],[2,2,2,2,2,2,1,2]],[1,[3,4,8],[3,3,3,3,1,0,1,1]]]){
  table('1sign'+id,op(1,id),r=>r.signs,['+-','-+','--'],sc);table('1types'+id,op(1,id),r=>r.types,NAMES2,tc);
 }
 const scs=[[1,1,1,1,1,1,1,1],[1,1,0,1,1,1,0,2],[1,0,1,1,1,1,1,1],[1,1,1,1,1,1,1,1]],fcs=[[1,1,1,2,1,1,1],[0,0,1,0,2,1,3],[0,1,0,2,0,1,3],[0,1,1,1,1,0,4]];
 for(let j=0;j<4;j++){add(2,[8,7,7,8][j],[j+2]);table('2sign'+j,op(2,j+2),r=>r.signs,SIG3,scs[j]);table('2fi'+j,op(2,j+2),r=>fiKey(r.types),FI3,fcs[j])}
 qu('2TK',2,r=>typeKey(r.types),names,[4,3,4,4,4,2,3,4,2,0,0,0,0,0]);
 for(const [id,signs,types] of [[6,'++++','TIII'],[6,'-+++','TTII'],[7,'++++','IIIK'],[7,'+++-','TIIK'],[8,'++++','IIKK'],[9,'++++','TTIT'],[10,'+---','TITK'],[11,'-+--','IKKT'],[12,'--+-','KKKI'],[13,'----','TKTK']])add(3,1,[id],{signs,types});
 add(4,30,ops14);qu('4ops',4,r=>r.id,ops14,[5,5,2,3,3,2,1,1,2,2,1,1,1,1]);
 for(let a=2;a<=4;a++){const m=r=>r.block===4&&arity(r.id)===a;table('4neg'+a,m,neg,range(a+1),[[1,5,4],[1,3,3,3],[0,0,3,4,3]][a-2]);table('4frac'+a,m,fc,range(a).map(x=>x+1),[[2,8],[1,4,5],[0,3,4,3]][a-2]);}
 qu('4tk',4,r=>typeKey(r.types),names,[2,1,5,5,5,2,3,3,1,0,1,0,1,1]);
 const negCounts=[[0,15,15,0,0],[4,10,11,5,0],[4,2,0,3,1],[2,8,10,7,3]],fracCounts=[[10,20,0,0],[7,12,11,0],[2,3,4,1],[3,15,9,3]];
 for(let bl=1;bl<=4;bl++){qu('blneg'+bl,bl,neg,range(5),negCounts[bl-1]);qu('blfrac'+bl,bl,fc,[1,2,3,4],fracCounts[bl-1]);}
 return {slots,rules,quotas:N.defaultQuotas(2),blockPositive:[15,15,5,15],blockT:[25,32,12,36],blockI:[10,26,16,18]};
}
function stage345Spec(stage,orders){
 const {slots,rules,add,rule,table,qu}=specBuilder(),t=P.TABLES[stage], [io,so,fo]=orders;
 for(let bl=1;bl<=5;bl++){
  add(bl,20,ops14);qu('ops'+bl,bl,r=>r.id,ops14,t.ids.map(x=>x[io[bl-1]]));
  for(let a=2;a<=4;a++){
   const match=r=>r.block===bl&&arity(r.id)===a;
   table('neg'+bl+' '+a,match,r=>cnt(r.signs,'-'),range(a+1),t.signs[so[bl-1]][a-2]);
   table('frac'+bl+' '+a,match,r=>r.types.length-cnt(r.types,'I'),range(a).map(x=>x+1),t.fractions[fo[bl-1]][a-2]);
  }
 }
 table('TK',()=>true,r=>typeKey(r.types),names,t.tk);
 return {slots,rules,trace:{idSets:io.map(x=>x+1),signSets:so.map(x=>x+1),fractionSets:fo.map(x=>x+1)},quotas:N.defaultQuotas(stage),positiveQuota:[10,20,20],blockPositive:[10,10,10,10,10],totalT:[117,136,153][stage-3],totalI:[65,48,34][stage-3],blockBalance:true};
}
function* exerciseSpecs(stage){
 if(stage===1){for(let i=0;i<3;i++)yield stage12Spec(stage,i);return;}
 if(stage===2){yield stage12Spec(stage);return;}
 const ps=permute([0,1,2,3,4]);
 for(const io of ps)for(const so of ps)for(const fo of ps)yield stage345Spec(stage,[io,so,fo]);
}
// Search over all valid templates and all raw candidates, including equal-key
// expressions in different structural rows. Distinctness checked only on set.
function exactAllPlans(specs,{base,ext,prior,seed,optimize,deadline,maxNodes=250000,stage=null,startTier=0,tiers=[0,1,2],preferredLayouts=null}){
 const budget={nodes:0,max:maxNodes,deadline,raw:0},diagnostics=[],rng=E.rng(seed,'global-exact');
 const limitReached=()=>budget.nodes>=budget.max||performance.now()>budget.deadline;
 function tick(){if(limitReached())throw new Error('SEARCH_LIMIT');budget.nodes++;}
 const rawPools=new Map();
 function operands(t,L){const k=t+':'+L;if(!rawPools.has(k))rawPools.set(k,C.pool(t,L));return rawPools.get(k)}
 function* templates(slot){
  if(slot.options){for(const row of slot.options){tick();yield {...row,block:slot.block}}return;}
  for(const id of slot.ids){
   const a=arity(id),signs=slot.signs?[slot.signs]:products('+-',a),types=slot.types?[slot.types]:products('ITK',a);
   for(const s of signs)for(const t of types){
    tick();if(!/[TK]/.test(t)||slot.fi&&fiKey(t)!==slot.fi||slot.minNeg&&cnt(s,'-')<slot.minNeg)continue;
    yield {id,signs:s,types:t,red:slot.red??null,block:slot.block};
   }
  }
 }
 function* candidates(row,L,tier){
  const vals=[],ps=[...row.types].map(t=>operands(t,L)),seen=new Set();
  function* walk(i){
   tick();
   if(i===ps.length){budget.raw++;const v=C.candidate(row.id,vals,L);if(!v||seen.has(v[4])||[0,1].includes(row.red)&&v[2]!==row.red||tier===0&&prior.has(v[4]))return;seen.add(v[4]);yield v;return;}
   for(const [n,d]of ps[i]){vals[i]=[row.signs[i]==='-'?-n:n,d];yield* walk(i+1)}
  }
  yield* walk(0);
 }
 function solve(spec,tier,overrides=null){
  const rules=spec.rules.map(r=>({...r,left:{...r.counts}})),ks=spec.quotas.map(x=>x[0].slice()),rs=spec.quotas.map(x=>x[1]),pq=spec.positiveQuota?.slice(),slots=spec.slots,used=new Set(),rows=[],out=[];
  let T=0,I=0,positive=0;const bT={},bI={},bPos={},bRed={},bF={};
  const freq=[new Map(),new Map(),new Map()],exp=q=>q[1].reduce((n,[a,d])=>n+ +(Math.abs(a)>base)+ +(d>base),0);
  function addFreq(q,delta,fs=freq){for(const [n,d]of q[1]){const inc=(i,v)=>fs[i].set(v,(fs[i].get(v)||0)+delta);if(d===1)inc(0,Math.abs(n));else{inc(1,Math.abs(n));inc(2,d)}}}
  function score(fs,lo,hi){return fs.reduce((s,m,i)=>{let L=Math.max(lo,i===2?2:1),n=0,ss=0;for(const [v,c]of m)if(v>=L&&v<=hi){n+=c;ss+=c*c}return s+(n?(hi-L+1)*ss/(n*n)-1:0)},0)/3}
  const rank=q=>{const e=exp(q),priorUsed=+prior.has(q[4]),fs=freq.map(m=>new Map(m));addFreq(q,1,fs);
   const hierarchy=[e?2:priorUsed,...(stage===1?[]:[e]),...(stage===null?[priorUsed]:[])];
   return [...hierarchy,...(!optimize?[]:stage===1?[score(fs,1,tier===2?ext:base)]:[score(fs,1,base),score(fs,base+1,ext)])];};
  const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
  const within=(v,max)=>max===undefined||v<=max;
  function walk(i){
   tick();
   if(i===slots.length)return rules.every(r=>Object.values(r.left).every(x=>x===0))&&ks.flat().every(x=>x===0)&&rs.every(x=>x===0)&&(!pq||pq.every(x=>x===0))&&(spec.totalT===undefined||T===spec.totalT)&&(spec.totalI===undefined||I===spec.totalI)&&(spec.positiveCount===undefined||positive===spec.positiveCount)&&(!spec.blockPositive||spec.blockPositive.every((x,j)=>x===(bPos[j+1]||0)))&&(!spec.blockT||spec.blockT.every((x,j)=>x===(bT[j+1]||0)))&&(!spec.blockI||spec.blockI.every((x,j)=>x===(bI[j+1]||0)))&&(!spec.blockRed||[...spec.blockRed].every(([j,x])=>x===(bRed[j]||0)))&&(!spec.blockBalance||range(5).every(j=>Math.abs(2*(bT[j+1]||0)-(bF[j+1]||0))<=1));
   const slot=slots[i],b=slot.block,qb=spec.quotaBlock?spec.quotaBlock(b):b-1;
   for(const row of templates(slot)){
    const labels=rules.filter(r=>r.match(row)).map(r=>[r,String(r.label(row))]);
    if(labels.some(([r,k])=>!(r.left[k]>0)))continue;
    const t=cnt(row.types,'T'),iv=cnt(row.types,'I'),f=row.types.length-iv,pos=+(cnt(row.signs,'-')%2===0);
    if(!within(T+t,spec.totalT)||!within(I+iv,spec.totalI)||!within(positive+pos,spec.positiveCount)||!within((bT[b]||0)+t,spec.blockT?.[b-1])||!within((bI[b]||0)+iv,spec.blockI?.[b-1])||!within((bPos[b]||0)+pos,spec.blockPositive?.[b-1]))continue;
    labels.forEach(([r,k])=>r.left[k]--);T+=t;I+=iv;positive+=pos;bT[b]=(bT[b]||0)+t;bI[b]=(bI[b]||0)+iv;bF[b]=(bF[b]||0)+f;bPos[b]=(bPos[b]||0)+pos;
    // Enumerate this structural row completely before ranking eligible
    // mathematical candidates. Interruption cannot be converted into a proof.
    const eligible=[];
    for(const q of (overrides?overrides[i]:candidates(row,tier<2?base:ext,tier))){
     const k=q[3],red=q[2];if(used.has(q[4])||ks[qb][k]<=0||rs[qb]<red||pos&&pq&&pq[k]<=0||!within((bRed[b]||0)+red,spec.blockRed?.get(b)))continue;
     eligible.push([q,rank(q),rng()]);
    }
    eligible.sort((a,b)=>cmp(a[1],b[1])||a[2]-b[2]);
    for(const [q] of eligible){tick();const k=q[3],red=q[2];
     ks[qb][k]--;rs[qb]-=red;if(pos&&pq)pq[k]--;bRed[b]=(bRed[b]||0)+red;used.add(q[4]);rows.push({...row,index:i+1});out.push(q);addFreq(q,1);
     if(walk(i+1))return true;
     addFreq(q,-1);out.pop();rows.pop();used.delete(q[4]);bRed[b]-=red;if(pos&&pq)pq[k]++;rs[qb]+=red;ks[qb][k]++;
    }
    bPos[b]-=pos;bF[b]-=f;bI[b]-=iv;bT[b]-=t;positive-=pos;I-=iv;T-=t;labels.forEach(([r,k])=>r.left[k]++);
   }
   return false;
  }
  return walk(0)?{rows,questions:out,trace:spec.trace}:null;
 }
 // Witness-only acceleration on a normal permitted layout. Finite candidate
 // prefixes are exhaustively searched as a set; a miss has NO proof force.
 if(preferredLayouts&&startTier===0&&tiers.includes(0)){
  const finalMax=budget.max,finalDeadline=budget.deadline,preferredBudget=Math.min(finalMax,Math.floor(finalMax/4)),preferredDeadline=Math.min(finalDeadline,performance.now()+400);
  for(const preferredRows of preferredLayouts){
  if(budget.nodes>=preferredBudget||performance.now()>=preferredDeadline)break;
  budget.max=Math.min(preferredBudget,budget.nodes+10000);budget.deadline=Math.min(preferredDeadline,performance.now()+90);
  try{
   const prefixPools=preferredRows.map(row=>{
    const ps=[...row.types].map(t=>C.shuffle(operands(t,base),rng)),vals=[],out=new Map(),cap=160;
    function walk(i){
     tick();
     if(out.size>=cap)return false;
     if(i===ps.length){budget.raw++;const q=C.candidate(row.id,vals,base);
      if(q&&(![0,1].includes(row.red)||q[2]===row.red)&&!prior.has(q[4]))out.set(q[4],q);
      return true;}
     for(const [n,d]of ps[i]){vals[i]=[row.signs[i]==='-'?-n:n,d];if(!walk(i+1))return false}return true;
    }
    walk(0);return [...out.values()];
   });
   const spec={slots:preferredRows.map(r=>({block:r.block,options:[r]})),rules:[],quotas:[[[2,2,2],4]],quotaBlock:()=>0,positiveQuota:[1,1,1]};
   const found=solve(spec,0,prefixPools);
   if(found){diagnostics.push({tier:0,status:'success',scope:'fixed_layout_finite_witness',proofOfAbsence:false});return {...found,status:'success',tier:0,candidate_count:budget.raw,search_nodes:budget.nodes,diagnostics}}
   diagnostics.push({tier:0,status:'witness_miss',scope:'fixed_layout_finite_witness',proofOfAbsence:false});
  }catch(e){if(e.message!=='SEARCH_LIMIT')throw e;diagnostics.push({tier:0,status:'witness_search_limit',scope:'fixed_layout_finite_witness',proofOfAbsence:false});}
  finally{budget.max=finalMax;budget.deadline=finalDeadline}
  }
 }
 for(const tier of tiers.filter(x=>x>=startTier)){
  let layouts=0;
  try{
   for(const spec of specs()){
    tick();layouts++;const found=solve(spec,tier);
    if(found){diagnostics.push({tier,status:'success',scope:'all_allowed_placements',specsVisited:layouts});return {...found,status:'success',tier,candidate_count:budget.raw,search_nodes:budget.nodes,diagnostics}}
   }
   diagnostics.push({tier,status:'exhausted',scope:'all_allowed_placements',specsVisited:layouts});
  }catch(e){if(e.message!=='SEARCH_LIMIT')throw e;diagnostics.push({tier,status:'search_limit',scope:'all_allowed_placements',specsVisited:layouts});return {status:'search_limit',candidate_count:budget.raw,search_nodes:budget.nodes,diagnostics}}
 }
 return {status:'exhausted',candidate_count:budget.raw,search_nodes:budget.nodes,diagnostics};
}
function exam(req){
 const r=E.rng(req.seed,'plan-v8'), phase=req.phase, cfg=E.phaseConfig(phase);
 const fixedIds=E.makeIds(phase,r), dist=1+Math.floor(r()*cfg.negative.length), trueCount=cfg.trueCounts[Math.floor(r()*cfg.trueCounts.length)];
 const prior=new Set((req.previous||[]).map(keyFrom));let candidates=0;
 let draws=120,attempt=0,output=null,lastRows=null;const deadline=performance.now()+2500;let exact=null;
 // Compare complete frequency scores from both first feasible selectors,
 // with identical fixed plan and history. No local greedy improvement
 // is assumed to improve the whole set. Both stay in the base tier.
 let balanced=null,plain=null;
 for(attempt=0;attempt<32;attempt++){
  if(performance.now()>deadline)break;
  const layout=E.generateExamLayout(req.seed,{attempt,fixedIds,examPhase:phase,negativeDistribution:dist,trueCount});
  lastRows=layout.rows;const failure={};
  if(attempt===8)draws=300;
  if(attempt===16)draws=600;
  if(!req.optimize){
   output=E.select(layout.rows,prior,req.seed+':'+attempt,draws,false,{failure});
   candidates+=draws*layout.rows.length;
   if(output)break;
  }else{
   if(!balanced){balanced=E.select(layout.rows,prior,req.seed+':'+attempt,draws,true,{failure});candidates+=draws*layout.rows.length;}
   if(!plain){plain=E.select(layout.rows,prior,req.seed+':'+attempt,draws,false,{failure:{}});candidates+=draws*layout.rows.length;}
   if(balanced&&plain)break;
  }
 }
 if(req.optimize&&!output){
  output=!balanced?plain:!plain?balanced:plain.score[0]<balanced.score[0]?plain:balanced;
 }
 if(!output){
  exact=exactAllPlans(()=>[examSpec(fixedIds,phase,dist,trueCount)],{base:9,ext:20,prior,seed:req.seed,optimize:req.optimize,deadline,preferredLayouts:[lastRows,...range(4).map(i=>E.generateExamLayout(req.seed,{attempt:32+i,fixedIds,examPhase:phase,negativeDistribution:dist,trueCount}).rows)].filter(Boolean)});
  candidates+=exact.candidate_count;
  if(exact.status!=='success')return {ok:false,code:exact.status==='search_limit'?'SEARCH_LIMIT_UNPROVEN':'EXHAUSTED_PROVEN'};
  output={rows:exact.rows,questions:exact.questions};
 }
 const q=output.questions.map((v,i)=>pack(v,output.rows[i],i+1));
 // block-local shuffle, after adoption
 const questions=cfg.blocks.flatMap((n,b)=>C.shuffle(q.filter(x=>x.attrs.block===b+1),E.rng(req.seed,'order:'+b)));
 questions.forEach((x,i)=>x.number=i+1);
 const plan={ops:fixedIds.map(i=>OPS[i]),negative_distribution:dist,true_count:trueCount,candidate_layer:exact?.tier||0};
 if(plan.candidate_layer)plan.layer_proof=layerProof(exact);
 return {questions,plan};
}
function priorRows(prev){return prev.map(q=>({id:OPS.indexOf(q.ops.map(x=>x==='*'?'M':'D').join('')),signs:q.terms.map(([n])=>n<0?'-':'+').join(''),types:q.terms.map(([n,d])=>d===1?'I':Math.abs(n)<d?'T':'K').join('')}));}
function stage(req,prev){
 const s=req.phase, base=s>=4?20:9, ext=s>=4?30:20, prior=new Set(prev.map(keyFrom));
 let candidates=0, draws=180, result=null, placementTrace={},attempt,lastRows=null,exact=null;const deadline=Infinity;
 for(attempt=0;attempt<26;attempt++){
  if(performance.now()>deadline)break;
  if(attempt===8)draws=400;if(attempt===16)draws=800;
  let trace={};
  let rows;try{rows=P.generatePlacement(s,N.rngFrom(req.seed+':practice-layout:'+s+':'+attempt),priorRows(prev),{nodes:1500,trace});}catch(err){if(['配置探索上限','T/K組合せ割当失敗'].includes(err.message))continue;throw err;}
  lastRows=rows;result=N.selectSample(rows,{stage:s,base,ext,prior,r:N.rngFrom(req.seed+':practice-values:'+s+':'+attempt),draws,tier:0,quotas:N.defaultQuotas(s),global:s>=3?[10,20,20]:null,balance:req.optimize});
  candidates+=draws*rows.length;placementTrace=trace;
  if(!result.failure)break;
 }
 if(!result||result.failure){
  exact=exactAllPlans(()=>exerciseSpecs(s),{base,ext,prior,seed:req.seed,optimize:req.optimize,deadline,stage:s,tiers:s===1?[0,2]:[0,1,2]});
  candidates+=exact.candidate_count;
  if(exact.status!=='success')return {ok:false,code:exact.status==='search_limit'?'SEARCH_LIMIT_UNPROVEN':'EXHAUSTED_PROVEN'};
  result={rows:exact.rows,questions:exact.questions};placementTrace=exact.trace||{};
 }
 const plan={stage:s,candidate_layer:exact?.tier||0};
 if(s>=3)for(const k of ['idSets','signSets','fractionSets'])plan[k]=placementTrace[k];
 if(plan.candidate_layer)plan.layer_proof=layerProof(exact);
 return {questions:result.questions.map((v,i)=>pack(v,result.rows[i],(s-1)*100+i+1)),plan};
}

function layerProof(exact){
 const out=exact.diagnostics.filter(x=>x.status==='exhausted'&&x.scope==='all_allowed_placements');
 if(!out.length)throw Error('SEARCH_LIMIT_UNPROVEN');
 return out.map(({tier,status,scope,specsVisited})=>({tier,status,scope,specsVisited}));
}
function validHistory(q){
 return q&&Array.isArray(q.terms)&&q.terms.length>=2&&q.terms.length<=4&&q.terms.every(t=>Array.isArray(t)&&t.length===2&&t.every(Number.isSafeInteger))&&Array.isArray(q.ops)&&q.ops.length===q.terms.length-1&&q.ops.every(x=>x==='*'||x==='/')&&!!C.candidate(OPS.indexOf(q.ops.map(x=>x==='*'?'M':'D').join('')),q.terms,30);
}
function generate(req){
 const e=engine();if(!e)return {ok:false,code:'INVALID_SETTINGS'};
 const bad=e.requestError(req,metadata);if(bad)return {ok:false,code:bad};
 if(req.mode==='practice'&&req.seed!==e.practiceSeed(metadata,req.phase))return {ok:false,code:'INVALID_SETTINGS'};
 if(!req.previous.every(validHistory))return {ok:false,code:'INVALID_REQUEST'};
 const optimize=true;
 let result;
 try{result=req.mode==='exam'?exam({...req,optimize}):stage({...req,optimize},req.previous);}
 catch(e){return {ok:false,code:['SEARCH_LIMIT','SEARCH_LIMIT_UNPROVEN','配置探索上限','T/K組合せ割当失敗'].includes(e?.message)?'SEARCH_LIMIT_UNPROVEN':'GENERATOR_FAILURE'};}
 if(result.ok===false)return result;
 return {material:req.material,mode:req.mode,phase:req.phase,seed:req.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,...result};
}
function getQuestionLabel(q){
 const label=([n,d])=>{const x=d===1?String(Math.abs(n)):'\\frac{'+Math.abs(n)+'}{'+d+'}';return n<0?'(-'+x+')':x};
 const terms=q.terms.map(label);return terms[0]+q.ops.map((op,i)=>(op==='*'?'\\times ':'\\div ')+terms[i+1]).join('');
}
function getQuestionIdentity(q,ctx){if(!ctx||!['practice','exam'].includes(ctx.mode))throw TypeError('IdentityContext');return keyFrom(q);}
return {generate,getQuestionLabel,getQuestionIdentity};

})();
// ---- 4. 独立検証（正式第1版2～6・9章） ----
// Independent 8-7 development validator carried forward, formal corrections;
// no dependency on generator candidate pools or claimed classification.
const v204=(()=>{
// Independent rational verifier. No generator imports.
const dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>Object.prototype.hasOwnProperty.call(x,i)),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const OPLIST=["M", "D", "MM", "MD", "DM", "DD", "MMM", "MMD", "MDM", "DMM", "MDD", "DMD", "DDM", "DDD"];
const OPS=[["3,2,2,3,2", "3,4,4,3,4", "2,1,2,1,2", "2,3,2,3,2", "2,2,3,2,3", "2,2,1,2,1", "1,1,1,0,0", "1,1,1,1,1", "1,1,1,1,1", "1,1,1,1,1", "1,0,0,1,1", "1,0,1,0,1", "0,1,1,1,0", "0,1,0,1,1"], ["2,1,2,1,2", "2,3,2,3,2", "2,1,2,1,2", "2,3,2,3,2", "2,2,3,2,3", "2,2,1,2,1", "1,1,1,1,0", "2,1,1,1,1", "1,2,1,1,1", "1,1,1,1,2", "1,1,1,1,1", "1,1,1,1,1", "1,1,1,1,1", "0,0,1,1,1"], ["1,1,0,1,1", "1,1,2,1,1", "2,1,2,1,2", "2,3,2,3,2", "2,2,3,2,3", "2,2,1,2,1", "1,1,1,1,1", "2,2,1,1,1", "1,1,2,2,1", "1,1,2,1,2", "2,1,1,1,1", "1,2,1,1,1", "1,1,1,2,1", "1,1,1,1,2"]];
const NEG=[["1,2,3|0,3,3,2|0,1,1,2,2", "0,3,3|1,2,3,2|0,1,1,2,2", "0,3,3|0,3,3,2|1,0,1,2,2", "1,3,2|0,2,4,2|0,1,1,2,2", "0,3,3|1,2,3,2|0,1,1,2,2"], ["1,1,2|0,3,3,2|0,1,1,3,3", "0,2,2|1,2,3,2|0,1,1,3,3", "0,2,2|1,2,3,2|0,1,1,3,3", "0,2,2|0,3,3,2|1,0,1,3,3", "0,2,2|0,2,2,4|1,1,2,1,3"], ["1,0,1|0,3,3,2|0,1,1,4,4", "0,1,1|1,2,2,3|0,1,2,3,4", "0,1,1|1,2,2,3|0,1,2,3,4", "0,1,1|0,3,2,3|1,0,2,3,4", "0,1,1|0,2,3,3|1,1,1,3,4"]];
const FRAC=[["2,4|1,3,4|1,1,1,3", "1,5|2,2,4|1,1,1,3", "1,5|1,3,4|1,1,2,2", "1,5|1,3,4|0,2,3,1", "1,5|1,3,4|0,1,5,0"], ["1,3|1,2,5|0,0,4,4", "1,3|0,2,6|0,1,5,2", "1,3|0,2,6|0,1,4,3", "0,4|1,2,5|1,0,3,4", "0,4|1,2,5|0,2,2,4"], ["1,1|0,1,7|0,1,3,6", "0,2|1,1,6|0,0,4,6", "0,2|1,1,6|0,0,4,6", "0,2|0,1,7|1,1,1,7", "0,2|0,1,7|0,1,3,6"]];
const TK=["T", "K", "TT", "TK", "KK", "TTT", "TTK", "TKK", "KKK", "TTTT", "TTTK", "TTKK", "TKKK", "KKKK"];
const TK_COUNTS=[[7, 8, 11, 22, 11, 5, 11, 11, 5, 1, 2, 3, 2, 1], [3, 4, 8, 15, 8, 7, 16, 15, 7, 2, 4, 5, 4, 2], [2, 2, 5, 7, 5, 8, 16, 16, 8, 4, 7, 9, 7, 4]];
const PROBABILITIES={"early": {"negative_distribution": {"1": 0.5, "2": 0.5}, "same_op": {"MM": 0.5, "DD": 0.5}, "true_count": {"5": 0.5, "6": 0.5}, "op_plan": {"DD|DM|MD": 0.5, "DM|MD|MM": 0.5}, "sign_reversed": {"0": 0.5, "1": 0.5}}, "late": {"negative_distribution": {"1": 0.25, "2": 0.25, "3": 0.25, "4": 0.25}, "same_op": {"MM": 0.5, "DD": 0.5}, "mixed3": {"MD": 0.5, "DM": 0.5}, "mixed4": {"MMD": 0.16666666666666666, "MDM": 0.16666666666666666, "DMM": 0.16666666666666666, "MDD": 0.16666666666666666, "DMD": 0.16666666666666666, "DDM": 0.16666666666666666}, "op_plan": {"MD|MM|MMD": 0.041666666666666664, "MD|MM|MDM": 0.041666666666666664, "MD|MM|DMM": 0.041666666666666664, "MD|MM|MDD": 0.041666666666666664, "MD|MM|DMD": 0.041666666666666664, "MD|MM|DDM": 0.041666666666666664, "DM|MM|MMD": 0.041666666666666664, "DM|MM|MDM": 0.041666666666666664, "DM|MM|DMM": 0.041666666666666664, "DM|MM|MDD": 0.041666666666666664, "DM|MM|DMD": 0.041666666666666664, "DM|MM|DDM": 0.041666666666666664, "DD|MD|MMD": 0.041666666666666664, "DD|MD|MDM": 0.041666666666666664, "DD|MD|DMM": 0.041666666666666664, "DD|MD|MDD": 0.041666666666666664, "DD|MD|DMD": 0.041666666666666664, "DD|MD|DDM": 0.041666666666666664, "DD|DM|MMD": 0.041666666666666664, "DD|DM|MDM": 0.041666666666666664, "DD|DM|DMM": 0.041666666666666664, "DD|DM|MDD": 0.041666666666666664, "DD|DM|DMD": 0.041666666666666664, "DD|DM|DDM": 0.041666666666666664}, "sign_reversed": {"0": 0.5, "1": 0.5}}};
const seq=n=>Array.from({length:n},(_,i)=>i);
const count=(s,c)=>[...s].filter(x=>x===c).length;
const sum=a=>a.reduce((s,x)=>s+x,0);
const sort=a=>a.slice().sort();
const norm=x=>Array.isArray(x)?x.map(norm):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,norm(x[k])])):x;
const key=x=>JSON.stringify(norm(x));
const eqs=(a,b)=>key(a)===key(b);
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a};
const nums=s=>s.split(',').map(Number),groups=s=>s.split('|').map(nums);
const counter=(q,f=x=>x)=>{const out={};for(const x of q){const k=typeof f==='string'?x[f]:f(x);out[k]=(out[k]||0)+1}return out};
const ctable=(ks,ns)=>Object.fromEntries([...ks].map((k,i)=>[k,ns[i]||0]).filter(x=>x[1]));
const split=(q,ns)=>{let i=0;return ns.map(n=>{let r=q.slice(i,i+n);i+=n;return r})};
const counts3=(q,f,start)=>[2,3,4].map(a=>seq(a-start+1).map(n=>q.filter(x=>x.terms.length===a&&x[f]===n+start).length));
const IDS=[];
for(const op of OPLIST)for(let m=0;m<=count(op,'M')+1;m++)for(let d=0;d<=count(op,'D');d++)if(m||d)IDS.push([op,m,d]);
function classify(q,ext) {
 const raw=q.terms,op=q.ops.map(x=>x==='*'?'M':x==='/'?'D':'?').join('');
 if(!OPLIST.includes(op)||!dense(q.ops)||!dense(raw)||raw.length!==op.length+1||q.ops.length!==op.length)throw Error('arity/op');
 let a=1n,b=1n,na=1n,nb=1n;const sides=[[],[]];
 for(let j=0;j<raw.length;j++){
  const [n,d]=raw[j];if(!dense(raw[j])||raw[j].length!==2||!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||!n||d<1||Math.abs(n)>ext||d>ext||gcd(BigInt(n),BigInt(d))!==1n)throw Error('operand');
  if(d===1&&Math.abs(n)===1&&!(j===0&&op[0]==='D'))throw Error('integer ±1');
  const div=j&&op[j-1]==='D',x=BigInt(n),y=BigInt(d);
  if(div){a*=y;b*=x;na*=y;nb*=x<0n?-x:x}else{a*=x;b*=y;na*=x<0n?-x:x;nb*=y}
  if(b<0n){a=-a;b=-b}let g=gcd(a,b);a/=g;b/=g;
  sides[div?1:0].push([n,d]);
 }
 if(!raw.some(x=>x[1]>1))throw Error('no fraction');
 if(a>99n||a< -99n||b>99n)throw Error('answer range');const G=gcd(na,nb),signedRaw=(raw.filter(x=>x[0]<0).length%2?-na:na);if(a!==signedRaw/G||b!==nb/G)throw Error('independent arithmetic mismatch');
 const types=raw.map(([n,d])=>d===1?'I':Math.abs(n)<d?'T':'K').join(''),fi=types.replace(/[TK]/g,'F'),signs=raw.map(([n])=>n>0?'+':'-').join('');
 const fm=[...fi].filter((c,j)=>c==='F'&&(j===0||op[j-1]==='M')).length,fd=count(fi,'F')-fm;
 const tag=String(IDS.findIndex(x=>eqs(x,[op,fm,fd]))),red=gcd(na,nb)>1n,kind=b===1n?'I':a>b||a< -b?'K':'T';
 return {terms:raw,op,types,fi,tk:[...types.replace(/I/g,'')].sort().reverse().join(''),signs,neg:count(signs,'-'),f:count(fi,'F'),red,kind,pos:a>0n,key:JSON.stringify(sides.map(x=>x.sort((a,b)=>a[0]-b[0]||a[1]-b[1]))),id:tag,answer:[Number(a),Number(b)]};
}
function validateCandidate(q,limit=9,historical=false){try{const d=classify(q,limit),errors=[];if(!dense(q.answer)||!q.answer.every(Number.isSafeInteger)||!eqs(q.answer,d.answer))errors.push('answer');if(historical)return {errors,classification:d};if(q.id!==d.id)errors.push('id');if(!obj(q.attrs)||!eqs(Object.keys(q.attrs).sort(),['answer_kind','block','reduction','signs','types']))errors.push('attrs fields');
 for(const [k,v] of Object.entries({signs:d.signs,types:d.types,reduction:d.red,answer_kind:d.kind}))if(!eqs(q.attrs?.[k],v))errors.push(k);
 return {errors,classification:d};}catch(e){return {errors:[String(e)]}}}
function metrics(q,base,ext){let fs=[{}, {}, {}];const inc=(i,v)=>fs[i][v]=(fs[i][v]||0)+1;for(const x of q)for(const [n,d] of x.terms){if(d===1)inc(0,Math.abs(n));else{inc(1,Math.abs(n));inc(2,d)}}
 const score=(lo,hi)=>sum(fs.map((f,i)=>{const L=Math.max(lo,i===2?2:1),vs=seq(hi-L+1).map(j=>f[L+j]||0),N=sum(vs);return N?(hi-L+1)*sum(vs.map(n=>n*n))/N**2-1:0}))/3;
 const expanded=q.filter(x=>x.terms.some(([n,d])=>Math.abs(n)>base||d>base)).length,expanded_components=q.reduce((s,x)=>s+x.terms.reduce((v,[n,d])=>v+Number(Math.abs(n)>base)+Number(d>base),0),0);return {frequency:score(1,base),frequency_base:score(1,base),frequency_extended:score(base+1,ext),frequency_current_range:score(1,expanded?ext:base),frequency_counts:fs,expanded,expanded_components};
}
function audit(mode,phase,questions,plan={},historical=false){
 const errors=[],observations={},eq=(t,a,b)=>{if(!eqs(a,b))errors.push(t+': '+JSON.stringify(a)+' != '+JSON.stringify(b))};
 if(!['practice','exam'].includes(mode)||!(mode==='practice'?[1,2,3,4,5].includes(phase):['early','late'].includes(phase)))return {errors:['mode/phase'],observations,metrics:{}};
 const base=mode==='practice'&&phase>=4?20:9,ext=base===20?30:20;
 if(!Array.isArray(questions))return {errors:['questions'],observations,metrics:{}};
 eq('question count',questions.length,mode==='practice'?100:6);
 if(errors.length)return {errors,observations,metrics:{}};
 const cuts=mode==='exam'?(phase==='early'?[3,6]:[3,5,6]):phase===1?[20,40,50,90,100]:phase===2?[30,60,70,100]:[20,40,60,80,100],qs=[];questions.forEach((q,i)=>{const v=validateCandidate(q,ext);errors.push(...v.errors.map(x=>i+': '+x));eq('number',q.number,(mode==='practice'?(phase-1)*100:0)+i+1);eq('block',q.attrs?.block,1+cuts.findIndex(n=>i<n));if(v.classification)qs.push(v.classification)});
 if(qs.length!==questions.length)return {errors,observations,metrics:{}};
 eq('unique',new Set(qs.map(x=>x.key)).size,qs.length);
 const blockcheck=(b,red,ks)=>{eq('reduction count',sum(b.map(x=>+x.red)),red);eq('answer kind',counter(b,'kind'),ctable('ITK',ks))};
 if(mode==='exam'){
  const cfg=phase==='early'?[3,3]:[3,2,1],bs=split(qs,cfg);
  eq('ordered arities',qs.map(x=>x.terms.length),cfg.flatMap((n,i)=>Array(n).fill(i+2)));
  eq('2 operand ops',sort(bs[0].map(x=>x.op)),['D','D','M']);
  const a3=sort(bs[1].map(x=>x.op));
  if(phase==='early'){if(![['DD','DM','MD'],['DM','MD','MM']].some(x=>eqs(x,a3)))errors.push('early ops')}
  else {if(a3.filter(x=>['MM','DD'].includes(x)).length!==1||a3.filter(x=>['MD','DM'].includes(x)).length!==1)errors.push('late ops');if(!OPLIST.slice(7,13).includes(bs[2][0].op))errors.push('four operand ops')}
  const neg=phase==='early'?[[[1,1,2],[2,2,3]],[[1,2,2],[1,2,3]]]:[[[1,1,2],[1,2],[4]],[[1,1,2],[2,3],[2]],[[1,2,2],[1,2],[3]],[[1,2,2],[2,3],[1]]];
  const dist=neg.findIndex(x=>eqs(x,bs.map(b=>sort(b.map(x=>x.neg)))))+1;
  if(!dist)errors.push('negative distribution');else{eq('draw negative plan',dist,plan.negative_distribution);observations.negative_distribution=dist}
  eq('fraction counts per question',bs.map(b=>sort(b.map(x=>x.f))),phase==='early'?[[1,1,2],[2,2,3]]:[[1,1,2],[2,3],[3]]);
  eq('total negatives',sum(qs.map(x=>x.neg)),11);eq('total integers',sum(qs.map(x=>count(x.types,'I'))),4);
  const T=sum(qs.map(x=>count(x.types,'T')));if(!(phase==='early'?[5,6]:[6]).includes(T))errors.push('T/K count');
  eq('T/K draw',T,plan.true_count);blockcheck(qs,4,[2,2,2]);eq('positive types',counter(qs.filter(x=>x.pos),'kind'),{I:1,T:1,K:1});
  eq('two-term reduction',sum(bs[0].map(x=>+x.red)),1);for(const b of bs.slice(1))eq('>=3 all reductions',sum(b.map(x=>+x.red)),b.length);
  eq('operation draw',sort(qs.map(x=>x.op)),sort(plan.ops||[]));
  observations.same_op=a3.find(x=>['MM','DD'].includes(x))||'invalid';
  if(phase==='early')observations.true_count=T;else{observations.mixed3=a3.find(x=>['MD','DM'].includes(x))||'invalid';observations.mixed4=bs[2][0].op}
  observations.op_plan=[...a3,...(phase==='late'?[bs[2][0].op]:[])].join('|');observations.sign_reversed=+(sum(bs[0].map(x=>+x.pos))===2);const standard=phase==='early'?[1,2]:[1,1,1],rev=(dist===2||dist===3||dist===4)&& (phase==='early'?dist===2:dist>=3);eq('standard/reversed block signs',bs.map(b=>sum(b.map(x=>+x.pos))),rev?standard.map((v,i)=>cfg[i]-v):standard);
 }else if(phase===1){
 const bs=split(qs,[20,20,10,40,10]), reds=[14,14,7,28,7],ks=[[4,8,8],[4,8,8],[2,4,4],[8,16,16],[2,4,4]];
 bs.forEach((b,i)=>{blockcheck(b,reds[i],ks[i]);eq('block sign',b.every(x=>i<3?x.neg===0:x.neg>0),true)});
 eq('S1 op order quotas',bs.map(b=>counter(b,'op')),[{M:20},{D:20},ctable(['MM','MD','DM','DD'],[3,3,2,2]),{M:20,D:20},ctable(['MM','MD','DM','DD'],[2,2,3,3])]);
 const pat=['TT','TK','KT','KK','TI','KI','IT','IK'];
 for(const [j,b] of [[0,bs[0]],[1,bs[1]],[0,bs[3].filter(x=>x.op==='M')],[1,bs[3].filter(x=>x.op==='D')]])eq('S1 two type',counter(b,'types'),ctable(pat,[3,2,2,3,3-j,2+j,2+j,3-j]));
 for(const [b,j] of [[bs[0],0],[bs[1],1]]){let i=0;for(const [n,nr,fi] of [[10,3,'FF'],[5,1+j,'FI'],[5,2-j,'IF']]){b.slice(i,i+n).forEach((x,k)=>eq('S1 FI/order',[x.fi,x.red],[fi,k>=nr]));i+=n}}
 for(const [op,table] of [['M',[[2,2,1],[3,1,1],[5,2,3]]],['D',[[3,1,1],[2,1,2],[5,3,2]]]])['+-','-+','--'].forEach((sig,i)=>eq('S1 fourth sign/FI',counter(bs[3].filter(x=>x.op===op&&x.signs===sig),'fi'),ctable(['FF','FI','IF'],table[i])));
 [bs[2],bs[4]].forEach((b,j)=>{eq('S1 three FI',counter(b,'fi'),ctable(['FII','IFI','IIF','FFI','FIF','IFF','FFF'],[1,1,1,1,1,1,4]));eq('S1 three TK',counter(b,'tk'),ctable(TK.slice(0,9),[2-j,1+j,1,1,1,1,1,1,1]))});
 const signKind=(b,t,s)=>b.some(x=>x.types.split('').some((v,i)=>v===t&&x.signs[i]===s));for(const t of ['T','K'])for(const sign of ['+','-'])eq('S1 block4 sign T/K presence',signKind(bs[3],t,sign),true);for(const t of ['I','F'])eq('S1 block5 negative '+t,bs[4].some(x=>x.fi.split('').some((v,i)=>v===t&&x.signs[i]==='-')),true);const sig=counter(bs[4],'signs');eq('single negatives',['++-','+-+','-++'].map(x=>sig[x]||0),[1,1,1]);eq('double negatives',sort(['+--','-+-','--+'].map(x=>sig[x]||0)),[1,2,2]);eq('all negatives',sig['---'],2);
 eq('S1 global TKI',[...'TKI'].map(c=>sum(qs.map(x=>count(x.types,c)))),[81,81,58]);eq('global f',counter(qs,'f'),ctable([1,2,3],[46,46,8]));eq('positive',sum(qs.map(x=>+x.pos)),75);
 }else if(phase===2){
 const [b1,b2,b3,b4]=split(qs,[30,30,10,30]);
 const opcols=[[15,15,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,8,7,7,8,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,2,2,1,1,1,1,1,1],[5,5,2,3,3,2,1,1,2,2,1,1,1,1]];
 [b1,b2,b3,b4].forEach((b,j)=>{eq('S2 block ops',counter(b,'op'),ctable(OPLIST,opcols[j]));eq('S2 block neg',counter(b,'neg'),ctable(seq(5),[[0,15,15,0,0],[4,10,11,5,0],[4,2,0,3,1],[2,8,10,7,3]][j]));eq('S2 block frac',counter(b,'f'),ctable([1,2,3,4],[[10,20,0,0],[7,12,11,0],[2,3,4,1],[3,15,9,3]][j]));eq('S2 block ITK',[...'ITK'].map(c=>sum(b.map(x=>count(x.types,c)))),[[10,25,25],[26,32,32],[16,12,12],[18,36,36]][j]);blockcheck(b,[22,23,8,27][j],[[6,12,12],[6,12,12],[2,4,4],[6,12,12]][j]);eq('block positive',sum(b.map(x=>+x.pos)),[15,15,5,15][j])});
 for(const [op,sc,tc] of [['M',[4,4,7],[2,2,2,2,2,2,1,2]],['D',[3,4,8],[3,3,3,3,1,0,1,1]]]){const b=b1.filter(x=>x.op===op);eq('S2 b1 sign',counter(b,'signs'),ctable(['+-','-+','--'],sc));eq('S2 b1 types',counter(b,'types'),ctable(['TT','TK','KT','KK','TI','KI','IT','IK'],tc))}
 eq('S2 b2 order',b2.map(x=>x.op),['MM','MD','DM','DD'].flatMap((x,i)=>Array([8,7,7,8][i]).fill(x)));
 const scs=[[1,1,1,1,1,1,1,1],[1,1,0,1,1,1,0,2],[1,0,1,1,1,1,1,1],[1,1,1,1,1,1,1,1]],fcs=[[1,1,1,2,1,1,1],[0,0,1,0,2,1,3],[0,1,0,2,0,1,3],[0,1,1,1,1,0,4]];
 OPLIST.slice(2,6).forEach((op,i)=>{const b=b2.filter(x=>x.op===op);eq('S2 b2 sign',counter(b,'signs'),ctable(['+++','++-','+-+','-++','+--','-+-','--+','---'],scs[i]));eq('S2 b2 FI',counter(b,'fi'),ctable(['FII','IFI','IIF','FFI','FIF','IFF','FFF'],fcs[i]))});
 eq('S2 b2 TK',counter(b2,'tk'),ctable(TK,[4,3,4,4,4,2,3,4,2,0,0,0,0,0]));
 eq('S2 b3 fixed',b3.map(x=>[x.op,x.signs,x.types]),[['MMM','++++','TIII'],['MMM','-+++','TTII'],['MMD','++++','IIIK'],['MMD','+++-','TIIK'],['MDM','++++','IIKK'],['DMM','++++','TTIT'],['MDD','+---','TITK'],['DMD','-+--','IKKT'],['DDM','--+-','KKKI'],['DDD','----','TKTK']]);
 eq('S2 b4 neg',counts3(b4,'neg',0),groups('1,5,4|1,3,3,3|0,0,3,4,3'));eq('S2 b4 f',counts3(b4,'f',1),groups('2,8|1,4,5|0,3,4,3'));eq('S2 b4 TK',counter(b4,'tk'),ctable(TK,[2,1,5,5,5,2,3,3,1,0,1,0,1,1]));
 }else{
 const s=phase-3,bs=split(qs,[20,20,20,20,20]);
 const expected=seq(5).map(i=>OPLIST.map((_,j)=>nums(OPS[s][j])[i]));
 const actual=bs.map(b=>OPLIST.map(o=>b.filter(x=>x.op===o).length));
 eq('S345 op sets',counter(actual,key),counter(expected,key));eq('S345 neg sets',counter(bs.map(b=>counts3(b,'neg',0)),key),counter(NEG[s].map(groups),key));eq('S345 fraction sets',counter(bs.map(b=>counts3(b,'f',1)),key),counter(FRAC[s].map(groups),key));if(!historical){for(const k of ['idSets','signSets','fractionSets'])eq('plan '+k+' permutation',Array.isArray(plan[k])?plan[k].slice().sort((a,b)=>a-b):null,[1,2,3,4,5]);if(!errors.length){for(let i=0;i<5;i++){eq('plan op set '+i,actual[i],expected[plan.idSets[i]-1]);eq('plan sign set '+i,counts3(bs[i],'neg',0),groups(NEG[s][plan.signSets[i]-1]));eq('plan fraction set '+i,counts3(bs[i],'f',1),groups(FRAC[s][plan.fractionSets[i]-1]));}}}eq('S345 TK combos',counter(qs,'tk'),ctable(TK,TK_COUNTS[s]));
 for(const b of bs){blockcheck(b,[17,19,20][s],[4,8,8]);eq('S345 block positive',sum(b.map(x=>+x.pos)),10);if(Math.abs(sum(b.map(x=>count(x.types,'T')-count(x.types,'K'))))>1)errors.push('S345 block balance')}
 eq('S345 global ITK',[...'ITK'].map(c=>sum(qs.map(x=>count(x.types,c)))),[[65,117,118],[48,136,136],[34,153,153]][s]);eq('S345 positive types',counter(qs.filter(x=>x.pos),'kind'),ctable('ITK',[10,20,20]));
 }
 return {errors,observations,metrics:metrics(qs,base,ext),classification:qs};
}

function draw(phase,seed){
 const text=seed+':112204:exam:plan-v8';let h=0x811c9dc5;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),0x01000193);
 const r=()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
 const choose=a=>a[Math.floor(r()*a.length)];
 const ops=['M','D','D',choose(['MM','DD'])];
 if(phase==='early')ops.push('MD','DM');else ops.push(choose(['MD','DM']),choose(['MMD','MDM','DMM','MDD','DMD','DDM']));
 const negative_distribution=1+Math.floor(r()*(phase==='early'?2:4)),true_count=choose(phase==='early'?[5,6]:[6]);
 return {ops:ops.sort((a,b)=>OPLIST.indexOf(a)-OPLIST.indexOf(b)),negative_distribution,true_count};
}
function layerCheck(mode,phase,plan,qs,prior,measure,errors){
 const ks=mode==='exam'?['ops','negative_distribution','true_count','candidate_layer']:phase>=3?['stage','idSets','signSets','fractionSets','candidate_layer']:['stage','candidate_layer'];
 const tier=plan.candidate_layer,allowed=mode==='practice'&&phase===1?[0,2]:[0,1,2],prev=allowed.slice(0,allowed.indexOf(tier)),expanded=measure.expanded,overlap=qs.filter(q=>prior.has(q.key)).length;
 measure.previous_overlap=overlap;measure.candidate_layer=tier;
 if(!allowed.includes(tier)){errors.push('LAYER invalid candidate_layer');return}
 if(tier>0)ks.push('layer_proof');
 if(!eqs(Object.keys(plan).sort(),ks.sort()))errors.push('PLAN shape');
 if(tier<2&&expanded)errors.push('LAYER expansion without upper proof');
 if(tier===0&&overlap)errors.push('LAYER prior duplicate in fresh tier');
 if(tier===1&&!overlap)errors.push('LAYER no prior duplicate in claimed reused tier');
 if(tier===2&&!expanded)errors.push('LAYER no expansion in claimed expanded tier');
 if(tier>0){const proof=plan.layer_proof;if(!dense(proof)||proof.length!==prev.length){errors.push('LAYER missing full proof summary');return}
 for(let i=0;i<proof.length;i++){const p=proof[i];if(!obj(p)||!eqs(Object.keys(p).sort(),['scope','specsVisited','status','tier'])||p.tier!==prev[i]||p.status!=='exhausted'||p.scope!=='all_allowed_placements'||!Number.isSafeInteger(p.specsVisited)||p.specsVisited<1)errors.push('LAYER unproven prior layer');}
 }
}
return {audit,draw,validateCandidate,classify,layerCheck,IDS,PROBABILITIES,dense,obj};
})();

function validate(request,candidate){
 const errors=[];let observations={},metrics={};const {dense,obj}=v204,need=(ok,msg)=>{if(!ok)errors.push(msg)};
 try{
  if(!obj(request)||!obj(candidate)||request.material!=='112204'||!['practice','exam'].includes(request.mode)||typeof request.seed!=='string'||request.seed.length===0||request.seed.length>1024)throw Error('REQUEST invalid');
  const {mode,phase,seed}=request,p=mode==='practice',count=p?100:6;
  if(!(p?[1,2,3,4,5].includes(phase):['early','late'].includes(phase))||request.count!==count||!dense(request.previous)||!(p?request.previous.length===(phase-1)*100:[0,6].includes(request.previous.length)))throw Error('CONTRACT request');
  if(candidate.material!==request.material||candidate.mode!==mode||candidate.phase!==phase||candidate.seed!==seed||candidate.generationVersion!==metadata.generationVersion||candidate.problemSetId!==metadata.problemSetId||!obj(candidate.plan)||!dense(candidate.questions)||candidate.questions.length!==count)throw Error('CONTRACT response');
  if(p){const e=root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);if(!e||seed!==e.practiceSeed(metadata,phase))throw Error('CONTRACT practice seed')}
  const prevKeys=new Set();
  for(let i=0;i<request.previous.length;i++){
   const q=request.previous[i];need(obj(q)&&q.number===i+1,'CONTRACT prev number');
   const stage=Math.floor(i/100)+1,limit=p?(stage>=4?30:20):20,r=v204.validateCandidate(q,limit,!p);errors.push(...r.errors.map(s=>'previous '+(i+1)+' '+s));if(r.classification)prevKeys.add(r.classification.key);
  }
  if(p&&!errors.length)for(let s=1;s<phase;s++){
   const prior=request.previous.slice((s-1)*100,s*100),r=v204.audit('practice',s,prior,{},true);errors.push(...r.errors.map(x=>'previous S'+s+' '+x));
  }
  if(p)need(candidate.plan.stage===phase,'PLAN stage');
  else{const expected=v204.draw(phase,seed);for(const k of Object.keys(expected))need(JSON.stringify(candidate.plan[k])===JSON.stringify(expected[k]),'PLAN seed '+k)}
  if(!errors.length){let r=v204.audit(mode,phase,candidate.questions,candidate.plan);errors.push(...r.errors);observations=r.observations;metrics=r.metrics;
   if(!errors.length)v204.layerCheck(mode,phase,candidate.plan,r.classification,prevKeys,metrics,errors);
  }
 }catch(e){errors.push(String(e.message||e))}
 return {ok:errors.length===0,errors:errors.map(detail=>({code:detail.startsWith('CONTRACT')?'CONTRACT':detail.startsWith('REQUEST')?'REQUEST':detail.startsWith('LAYER')?'LAYER':'INDEPENDENT_VALIDATION',detail})),observations,metrics};
}
// ---- 判定・学習支援：112204 正式仕様第7・8章 ----
const judgmentAPI=(()=>{
 const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;};
 const prod=a=>a.reduce((p,v)=>p*v,1n),eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const norm=v=>typeof v==='string'&&v.length<=1024&&!/[0-9０-９]\s+[0-9０-９]/.test(v)?v.trim().replace(/[０-９＋－（）＊／]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/−/g,'-').replace(/[×✕]/g,'*').replace(/\s/g,''):'\u0000';
 const pos=/^[1-9][0-9]*$/;
 function split(s,mark){
   let depth=0,start=0,out=[];
   for(let i=0;i<s.length;i++){if(s[i]==='(')depth++;else if(s[i]===')')depth--;else if(depth===0&&s[i]===mark){out.push(s.slice(start,i));start=i+1;}if(depth<0)return null;}
   if(depth!==0)return null;out.push(s.slice(start));return out;
 }
 function ungroup(s){
   if(s[0]!=='('||s.at(-1)!==')')return {s,wrapped:false};
   let k=0;for(let i=0;i<s.length;i++){if(s[i]==='(')k++;else if(s[i]===')')k--;if(k<0||k===0&&i<s.length-1)return {s,wrapped:false};}
   return k===0?{s:s.slice(1,-1),wrapped:true}:{s,wrapped:false};
 }
 function unwrap(s){let u;while((u=ungroup(s)).wrapped)s=u.s;return s;}
 function signOf(s){return /^[+-]/.test(s)?{s:s.slice(1),sign:s[0]==='-'?-1n:1n,mark:s[0]}:{s,sign:1n,mark:''};}
 function info(ctx){
   const q=ctx.question;
   if(!q||!Array.isArray(q.terms)||q.terms.length<2||q.terms.length>4||!Array.isArray(q.ops)||q.ops.length!==q.terms.length-1||q.ops.some(o=>o!=='*'&&o!=='/')||
    !q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&Number.isSafeInteger(t[1])&&t[0]!==0&&t[1]>0&&gcd(BigInt(t[0]),BigInt(t[1]))===1n))return null;
   const terms=q.terms.map(([n,d],i)=>{
     const a=abs(BigInt(n)),b=BigInt(d),inverse=i>0&&q.ops[i-1]==='/';
     return {n:inverse?b:a,d:inverse?a:b,sign:n<0?-1n:1n};
   });
   const n=terms.map(t=>t.n),d=terms.map(t=>t.d),sign=terms.reduce((s,t)=>s*t.sign,1n),a=prod(n),b=prod(d),g=gcd(a,b);
   const exam=ctx.mode==='exam',learn=!exam&&ctx.roundNumber===1&&((q.number>=41&&q.number<=50)||(q.number>=91&&q.number<=100));
   return {terms,n,d,sign,div:q.ops.includes('/'),red:g>1n,answer:[sign*a/g,b/g],exam,learn};
 }
 function atom(text){
   const u=ungroup(text),a=signOf(unwrap(text)),parts=split(a.s,'/');
   if(!parts||parts.length>2)return null;
   const n=unwrap(parts[0]),d=parts.length===2?unwrap(parts[1]):'1';
   if(!pos.test(n)||!pos.test(d)||a.mark==='+'||a.sign<0n&&!u.wrapped)return null;
   return {n:BigInt(n),d:BigInt(d),sign:a.sign,fraction:parts.length===2};
 }
 function product(text,x){
   const u=signOf(text);let absolute=false,body=text;
   if(u.mark&&ungroup(u.s).wrapped){absolute=true;body=unwrap(u.s);}
   else if(!u.mark&&ungroup(u.s).wrapped){absolute=true;body=unwrap(u.s);}
   const parts=split(body,'*');if(!parts||parts.length!==x.terms.length)return null;
   const ts=parts.map(atom);if(ts.some(t=>!t))return null;
   if(ts.some((t,i)=>t.n!==x.terms[i].n||t.d!==x.terms[i].d||t.fraction!==(x.terms[i].d!==1n)))return null;
   const signed=ts.every((t,i)=>t.sign===x.terms[i].sign),magnitudes=ts.every(t=>t.sign===1n);
   if(absolute)return magnitudes&&u.sign===x.sign?2:null;
   if(x.div&&signed)return 1;
   if(magnitudes&&x.sign===1n)return 2;
   return null;
 }
 function factors(text){
   const a=split(unwrap(text),'*');
   if(!a||!a.length||a.length>4||!a.every(t=>pos.test(t)))return null;
   return a.map(BigInt);
 }
 function integrated(text){
   const u=signOf(text),q=split(unwrap(u.s),'/');
   if(!q||q.length!==2)return null;
   const n=factors(q[0]),d=factors(q[1]);
   return n&&d?{n,d,sign:u.sign,mark:u.mark}:null;
 }
 function reductionParts(text){
   const p=integrated(text);if(p)return p;
   // A denominator made entirely of units may vanish. A product of at
   // least two factors remains a stage 4 expression, never a final answer.
   const u=signOf(text),n=factors(u.s);
   return n&&n.length>=2?{n,d:[],sign:u.sign,mark:u.mark}:null;
 }
 function stage3(x,it){
   if(!it||it.sign!==x.sign||!eq(x.n,it.n))return false;
   function go(i,j){
    if(i===x.d.length)return j===it.d.length;
    return j<it.d.length&&x.d[i]===it.d[j]&&go(i+1,j+1)||x.d[i]===1n&&go(i+1,j);
   }
   return go(0,0);
 }
 // An input slot must be reached by replacing exactly one earlier slot
 // with a divisor. Skipping an earlier slot means reducing it to 1 and
 // omitting that 1. Original numerator units cannot be skipped. Store
 // every possible origin mask, because values may coincide.
 // A skipped slot is absent from all later bases: no unit may resurrect.
 function mappings(old,next,masks){
   if(next.length>old.length)return [];
   const result=new Set();
   for(const mask of masks){
     function go(i,j,newMask){
       if(i===old.length){if(j===next.length)result.add(newMask);return;}
       if(old.length-i<next.length-j)return;
       const required=(mask>>i)&1;
       if(j<next.length&&old[i]%next[j]===0n)go(i+1,j+1,newMask|(required<<j));
       if(!required)go(i+1,j,newMask);
     }
     go(0,0,0);
   }
   return [...result];
 }
 const initial=x=>({stage:0,n:x.n.slice(),d:x.d.slice(),masks:[x.n.reduce((mask,v,i)=>v===1n?mask|(1<<i):mask,0)]});
 function reducible(x,s,it){
   if(!x.red||!it||it.sign!==x.sign||!it.n.length)return null;
   const A=prod(s.n),B=prod(s.d),C=prod(it.n),D=prod(it.d);
   if(C>=A||D>=B||A%C!==0n||B%D!==0n||A/C!==B/D||A/C<=1n)return null;
   const nr=mappings(s.n,it.n,s.masks),dr=mappings(s.d,it.d,[0]);
   return nr.length&&dr.length?{stage:4,n:it.n.slice(),d:it.d.slice(),masks:nr}:null;
 }
 const fmt=(n,d)=>d===1n?String(n):(n<0n?'-':'')+'('+abs(n)+')/('+d+')';
 const final=x=>fmt(...x.answer);
 const finalForm=(text,x)=>text===final(x)||x.answer[1]>1n&&text===x.answer[0]+'/'+x.answer[1];
 const wrong=()=>({result:'incorrect',stage:null}),pending=()=>({result:'pending',stage:null,reason:'requiredStep'});
 const step=(stage,state)=>({result:'intermediate',stage,state});
 function evaluate(x,s,text){
   if(!text)return {result:'ignored',stage:null,reason:'empty'};
   if(finalForm(text,x))return x.learn&&s.stage<3?pending():{result:'correct',stage:5};
   const p=product(text,x);
   if(p!==null){
     if(s.stage>=p||s.stage>=3)return wrong();
     // For a positive-only converted product, a cosmetically wrapped or
     // explicitly + expression after stage 1 is not another operation.
     if(p===2&&s.stage===1&&x.terms.every(t=>t.sign>0n))return wrong();
     return step(p,{...s,stage:p});
   }
   const it=integrated(text);
   // Irreducible noninteger results in nonstandard final notation
   // (e.g. positive leading '+') are not intermediate answers.
   if(it&&it.n.length===1&&it.d.length===1&&it.d[0]>1n&&gcd(it.n[0],it.d[0])===1n)return wrong();
   if(s.stage<3&&stage3(x,it))return step(3,{...s,stage:3,n:it.n.slice(),d:it.d.slice()});
   const next=reducible(x,s,reductionParts(text));
   if(!next)return wrong();
   if(x.learn&&s.stage<3)return pending();
   return step(4,next);
 }
 function replay(x,ctx){
   let s=initial(x);
   const rows=ctx.acceptedStageSteps?.length?ctx.acceptedStageSteps:((ctx.acceptedSteps??[]).map(input=>({input})));
   for(const row of rows){
     const r=evaluate(x,s,norm(row.input));
     if(r.result!=='intermediate'||row.stage!==undefined&&row.stage!==r.stage)return null;
     s=r.state;
   }
   return s;
 }
 function judgeInput(ctx){
   const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s)return wrong();
   const r=evaluate(x,s,norm(ctx.input));
   if(!x.exam&&Number.isInteger(ctx.forceTarget)&&(r.result==='correct'||r.result==='intermediate'&&r.stage>ctx.forceTarget))return pending();
   const {state,...verdict}=r;return verdict;
 }
 const needed=(x,s)=>s.stage<3?3:'final';
 const hints={1:'わり算をかけ算になおそう',2:'積の符号を決めよう',3:'1つの分数にまとめよう',4:'約分できるところを探そう',5:'答えを求めよう',final:'答えを求めよう'};
 function getInitialStage(ctx){const x=info(ctx);if(!x)return 'final';return x.div?0:1;}
 function getForcedStage(ctx){const x=info(ctx),s=x&&replay(x,ctx);return !x||!s||x.exam?'final':needed(x,s);}
 function getIncorrectStage(ctx){return getForcedStage(ctx);}
 function getForcedModel(ctx){
   const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s||x.exam)return null;
   const target=ctx.forceTarget??needed(x,s);
   if(target==='final'||target===5)return final(x);
   if(target===3)return (x.sign<0n?'-':'')+'('+x.n.join('*')+')/('+x.d.join('*')+')';
   // Only stages 3 and final are actual learning-support destinations.
   return null;
 }
 function getNormalHint(ctx){
   if(ctx.mode!=='practice'||ctx.roundNumber!==1)return null;
   const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s)return null;
   if(ctx.pending&&s.stage<3)return hints[3];
   const stage=s.stage<1&&x.div?1:s.stage<2&&!(s.stage===1&&x.terms.every(t=>t.sign>0n))?2:s.stage<3?3:gcd(prod(s.n),prod(s.d))>1n?4:5;
   return hints[ctx.forceTarget??stage]??hints[5];
 }
 const getOperationHint=ctx=>getNormalHint(ctx);
 function getForcedHint(ctx){if(ctx.mode==='exam')return null;return hints[ctx.forceTarget??getForcedStage(ctx)]??hints[5];}
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint,getForcedHint,getOperationHint,getForcedModel};
})();
// ---- 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
