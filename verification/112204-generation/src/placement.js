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
export function improvePlacementObjective(rows,prior,mode,r,opts={}){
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
export function generatePlacement(stage,rng,priorRows=[],options={}){
 if(typeof rng!=='function')throw Error('配置乱数が必要です');
 if(stage===1)return buildStage1(rng);
 if(stage===2)return buildStage2(rng,options);
 if(stage>=3&&stage<=5)return buildStage345(stage,rng,priorRows,options);
 throw Error('教材ステージ範囲外');
}
