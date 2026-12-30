/* MathLAB 122203 分数式×数／分配法則を含む式の計算 — formal 2nd edition. */
(function(root){'use strict';const engine=typeof module==='object'&&module.exports?require('./mathlab_engine.js'):root.MathLABEngine,linear=typeof module==='object'&&module.exports?require('./mathlab_linear.js'):root.MathLABLinear;if(!engine||!linear)throw Error('122203 common contract unavailable');
/* 122203 formal generation. Exact bounded-integer arithmetic; request-local
   sampled candidates. Search limitation is never declared mathematical depletion. */
function make122203Generator(engine,linear){
'use strict';
const ID='122203',VERSION=1,SET='122203-main';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
const metadata=freeze({materialId:ID,materialName:'分数式×数／分配法則を含む式の計算',questionType:'linear',idCount:14,generationVersion:VERSION,problemSetId:SET,learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:['122202','122102','122103'],prerequisiteStages:{'122202':[1],'122102':[1,2],'122103':[1]},allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','x','a','y','b','frac','left','right','*','÷'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],phaseSettings:{early:{questionCount:6,rowTimeSeconds:30},late:{questionCount:5,rowTimeSeconds:45}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}});
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
function rat(n,d){if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g||0,d/g]}
const range=(a,b)=>Array.from({length:b-a},(_,i)=>i+a),rep=(a,n)=>Array(n).fill(a),repIds=(a,n)=>a.flatMap((x,i)=>rep(x,n[i]));
const counts=[[20,20,15,15,15,15,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,15,15,15,15,15,10,5,10],[9,9,8,8,8,8,8,8,7,6,6,6,4,5],[7,7,6,7,9,9,8,7,7,7,7,7,6,6],[6,6,4,6,8,10,6,6,6,6,9,9,9,9]];
const types=[[60,25,15],[80,15,5],[60,25,15],[55,25,20],[50,30,20]],vanishTargets=[[100,0,0,0],[90,4,5,1],[88,5,6,1],[86,6,7,1],[84,7,8,1]],redTargets=[90,60,65,70,75],signTargets=[[50,50,0,0],[30,30,25,15],[20,30,30,20],[15,30,30,25],[10,25,30,35]],negTargets=[50,40,50,55,60],fracTargets=[0,0,10,15,20],moveTargets=[0,0,20,30,40];
const rand=(r,a,b)=>a+Math.floor(r()*(b-a+1)),choose=(r,a)=>a[rand(r,0,a.length-1)],shuffle=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=rand(r,0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
function blocks(s){
 if(s===1)return [[rep(0,5),true],[rep(1,5),true],[repIds([0,1],[10,10]),false],[rep(2,5),true],[rep(3,5),true],[repIds([2,3],[5,5]),false],[rep(4,5),true],[rep(5,5),true],[repIds([4,5],[5,5]),false],[repIds(range(0,6),rep(5,6)),false]];
 if(s===2)return [[rep(6,5),true],[rep(7,5),true],[rep(8,5),true],[repIds([6,7,8],[5,5,5]),false],[rep(9,5),true],[rep(10,5),true],[repIds([9,10],[5,5]),false],[rep(11,4),true],[rep(12,2),true],[rep(13,4),true],[repIds([11,12,13],[4,2,4]),false],[repIds(range(6,14),[5,5,5,5,5,2,1,2]),false]];
 const b=Array.from({length:5},()=>[]);for(const [a,z]of [[0,6],[6,14]]){let k=0;for(let i=a;i<z;i++)for(let j=0;j<counts[s-1][i];j++)b[(k++)%5].push(i)}return b.map(p=>[p,false])
}
function schedule(s,r,prev){
 let out=[];for(const [seq,fixed]of blocks(s)){if(fixed){out.push(...seq);continue}let done=false,lim=s<3?3:2;
 for(let j=0;j<500;j++){let a=shuffle(r,seq),c=prev.concat(out).slice(-6).concat(a);let ok=true;for(let k=c.length-a.length;k<c.length;k++){if(k>=lim&&c.slice(k-lim,k+1).every(v=>v===c[k])){ok=false;break}}if(ok){out.push(...a);done=true;break}}if(!done)throw Error('ORDER_SEARCH_LIMIT')
 }return out
}
function group(r,s,op,sg,base,moveProb,phase){
 const mag=s<=2?9:s===3?12:15,dmax=s<=3?9:12,mmax=s<=3?9:12;
 let a=rand(r,1,mag)*(s===1?1:choose(r,[-1,1])),b=rand(r,1,mag)*choose(r,[-1,1]),d=base?rand(r,2,dmax):1;
 if(gcd(gcd(a,b),d)!==1)return null;
 let neg=sg||choose(r,[-1,1]),n,k;
 let frRate=phase==='late'?.20:fracTargets[s-1]/100;
 if(s>=3&&r()<frRate){n=rand(r,1,9);k=rand(r,2,9);if(gcd(n,k)!==1)return null}else{n=rand(r,2,mmax);k=1}
 const constantFirst=s>=3&&r()<moveProb,side=op==='/'?'R':base?'R':s>=3&&r()<moveProb?'R':'L';
 return{a,b,d,n:n*neg,k,op,sign:1,constantFirst,side}
}
const desc=(gs,ss)=>JSON.stringify([...gs.map(g=>['G',g.d===1?0:g.d,g.op,[g.n,g.k],g.a*g.sign,g.b*g.sign]),...ss.map(x=>['S',x.kind,x.value])].map(JSON.stringify).sort());
const key=q=>desc(q.gs,q.ss),anskey=q=>JSON.stringify(q.ans);
function candidate(id,s,r,phase=''){
 const base=id<6,op=[4,5,11,12].includes(id)?'/':'*',sg=[0,2,4].includes(id)?1:[1,3,5].includes(id)?-1:0,prob=s<3?0:phase==='late'?.15:moveTargets[s-1]/100;
 let g=group(r,s,op,sg,base,prob,phase);if(!g)return null;if(base)g.side=[2,3].includes(id)?'L':'R';
 let gs=[g],ss=[],join=id===9?1:id===10?-1:id>=6?choose(r,[1,-1]):0;
 if([6,7,8,11].includes(id)){const kinds=id===6?['M']:id===7?['N']:id===8?['M','N']:[choose(r,['M','N'])];for(const j of kinds)ss.push({kind:j,value:join*rand(r,1,s<=2?9:s===3?12:15)});
  if(id===8&&!phase&&r()<.5)ss[1].value=-ss[1].value;
 }
 if([9,10,12,13].includes(id)){let h=group(r,s,[12,13].includes(id)?'/':'*',0,false,prob,phase);if(!h)return null;h.sign=join;gs.push(h)}
 let parts=[...gs.map(g=>({g})),...ss.map(x=>({x}))];
 // Moved positions are recoverable from raw expression; swap leading and
 // following terms only when the original outer plus can stay explicit.
 if(s>=3){
  if(id===8&&r()<prob){[ss[0],ss[1]]=[ss[1],ss[0]];parts=[{g},...ss.map(x=>({x}))]}
  if(ss.length&&ss[0].value>0&&r()<prob){const x=parts.splice(1,1)[0];parts.unshift(x)}
  if(id===13&&join===1&&r()<prob){[gs[0],gs[1]]=[gs[1],gs[0]];parts=gs.map(g=>({g}))}
 }
 const moved=gs.filter(g=>g.constantFirst).length+gs.filter(g=>g.d===1&&g.op==='*'&&g.side==='R').length+Number(ss.length>0&&!!parts[0].x)+Number(id===8&&ss[0].kind==='N')+Number(id===13&&gs[0].op==='/');
 const outer=parts.slice(1).map(p=>p.g?p.g.sign:Math.sign(p.x.value)),relation=outer.includes(1)&&outer.includes(-1)?'mixed':outer.includes(-1)?'minus':outer.length?'plus':'none';
 let terms=[[],[]],red=false;
 for(const {a,b,d,n,k,op,sign}of gs){const u=op==='*'?n:k*Math.sign(n),h=op==='*'?d*k:d*Math.abs(n);for(const [j,v]of [a,b].entries()){red||=gcd(v*u,h)>1;terms[j].push(rat(v*u*sign,h))}}
 for(const x of ss)terms[x.kind==='M'?0:1].push([x.value,1]);
 const ans=terms.map(ts=>{let d=ts.reduce((z,t)=>z*t[1]/gcd(z,t[1]),1),n=ts.reduce((z,t)=>z+t[0]*(d/t[1]),0);red||=d>1&&gcd(n,d)>1;return rat(n,d)});
 const nmax=s<=2?49:s===3?69:99,dmax=s<=2?9:s===3?12:20;
 if(ans.some(z=>Math.abs(z[0])>nmax||z[1]>dmax)||((s===1||phase)&&ans.some(z=>z[0]===0)))return null;
 const nz=ans.filter(z=>z[0]!==0),type=nz.every(z=>z[1]===1)?0:nz.every(z=>z[1]!==1)?2:1,vanish=Number(!ans[0][0])+2*Number(!ans[1][0]),target=gs.some(g=>g.d>1||g.op==='/'||g.k>1),neg=gs.filter(g=>g.n<0).length,fractionCount=gs.filter(g=>g.k>1).length;
 return{id,gs,ss,parts,moved,relation,ans,type,vanish,target,red:target&&red,neg,fractionCount}
}
const int=n=>({kind:'integer',digits:String(Math.abs(n))}),variable=name=>({kind:'variable',name}),unary=child=>({kind:'unary',op:'-',child}),paren=child=>({kind:'group',child}),frac=(numerator,denominator)=>({kind:'fraction',numerator,denominator}),bin=(op,left,right,style)=>({kind:'binary',op,left,right,...(op==='*'?{multiplicationStyle:style}:{})});
function term(n,v){const t=v?(Math.abs(n)===1?variable(v):bin('*',int(n),variable(v),'implicit')):int(n);return n<0?unary(t):t}
function scalar(g,leading){const x=g.k===1?int(g.n):frac(int(g.n),int(g.k));return g.n>=0?x:leading?unary(x):paren(unary(x))}
function body(g,v){
 const a=g.constantFirst?g.b:g.a,b=g.constantFirst?g.a:g.b,inside=bin(b<0?'-':'+',term(a,g.constantFirst?null:v),term(Math.abs(b),g.constantFirst?v:null));
 return g.d===1?paren(inside):frac(inside,int(g.d))
}
function expression(q,v){
 let x=null;
 for(const p of q.parts){
  let a,sg;if(p.g){const g=p.g,t=body(g,v);sg=g.sign;
    a=g.op==='/'?bin('/',t,scalar(g,false)):g.side==='L'?bin('*',scalar(g,x===null),t,g.d===1?'implicit':'explicit'):bin('*',t,scalar(g,false),'explicit')
   }else{sg=Math.sign(p.x.value);a=term(x===null?p.x.value:Math.abs(p.x.value),p.x.kind==='M'?v:null)}
  if(x===null){if(p.g&&sg<0)throw Error('LEADING-GROUP-OUTER-MINUS');x=a}else x=bin(sg<0?'-':'+',x,a)
 }
 return x
}
function question(c,v,num){return{type:'linear',number:num,id:String(c.id),variable:v,expression:expression(c,v),answer:{variable:v,coefficient:c.ans[0],constant:c.ans[1]},attrs:{}}}
function decode(q){
 const v=q.variable,all=[],ss=[];
 function integer(x){if(x?.kind!=='integer'||!/^[1-9][0-9]*$/.test(x.digits))throw Error('RAW_INTEGER');return Number(x.digits)}
 function unsigned(x){if(x?.kind==='group')x=x.child;let s=1;if(x?.kind==='unary'&&x.op==='-'){s=-1;x=x.child}return[x,s]}
 function mono(x){let [a,s]=unsigned(x);if(a?.kind==='variable'&&a.name===v)return['M',s];if(a?.kind==='binary'&&a.op==='*'&&a.right?.kind==='variable'&&a.right.name===v){let [k,sg]=unsigned(a.left);return['M',s*sg*integer(k)]}return['N',s*integer(a)]}
 function side(x){let [a,s]=unsigned(x);return a?.kind==='fraction'?[s*integer(a.numerator),integer(a.denominator)]:[s*integer(a),1]}
 const isBody=x=>x?.kind==='fraction'&&x.numerator?.kind==='binary'&&['+','-'].includes(x.numerator.op)||x?.kind==='group'&&x.child?.kind==='binary'&&['+','-'].includes(x.child.op);
 function rec(x,sign){
  if(x?.kind==='binary'&&['+','-'].includes(x.op)){rec(x.left,sign);rec(x.right,sign*(x.op==='-'?-1:1));return}
  const l=isBody(x.left),r=isBody(x.right);
  if(x.kind==='binary'&&['*','/'].includes(x.op)&&l!==r){
   const b=l?x.left:x.right,inside=b.kind==='group'?b.child:b.numerator,d=b.kind==='group'?1:integer(b.denominator),a=mono(inside.left),z=mono(inside.right);z[1]*=inside.op==='-'?-1:1;if(a[0]===z[0])throw Error('BODY');const [n,k]=side(l?x.right:x.left);all.push({d,op:x.op,n,k,a:a[0]==='M'?a[1]:z[1],b:a[0]==='N'?a[1]:z[1],sign});return
  }const [kind,value]=mono(x);ss.push({kind,value:value*sign})
 }
 rec(q.expression,1);return desc(all,ss)
}
function getQuestionIdentity(q){return decode(q)}
function getQuestionLabel(q){return linear.label(q.expression)}
const inc=(m,k)=>m.set(k,(m.get(k)||0)+1);
function frequencies(q){return q.gs.flatMap(g=>[['O',Math.abs(g.n)],['M',Math.abs(g.a)],['N',Math.abs(g.b)],...(g.k>1?[['D',g.k]]:[]),...(g.d>1?[['D',g.d]]:[])]).concat(q.ss.map(x=>[x.kind,Math.abs(x.value)]))}
function frequencyCost(q,fq,s=3,scale=100){/* frequency-cost */
 // Compare role-normalized squared-sum increments, using expected total
 // opportunities for each role. Actual m*S/N²-1 is measured separately.
 // Both same-number occurrences in one item count.
 const m=new Map;for(const [k,v]of frequencies(q))inc(m,k+':'+v);
 const cap=s<=2?9:s===3?12:15,dcap=s<=3?8:11,ocap=s<=3?9:12;
 const weights={O:ocap,M:cap/2.25,N:cap/2.25,D:dcap*4};
 return [...m].reduce((z,[k,v])=>z+(2*(fq.get(k)||0)*v+v*v)*weights[k[0]]/scale,0)
}
function practiceCandidates(s,r,ids,history){
 const seen=new Set(history.map(decode)),ga=new Map,ca=new Map,fq=new Map,selected=[],type=[0,0,0],van=[0,0,0,0],sgs=[0,0,0,0],singleKinds={M:0,N:0};let redCount=0,redScope=0,nGroups=0,fr=0,neg=0,moves=0,prev=null;
 for(const q of history){const a=JSON.stringify([q.answer.coefficient,q.answer.constant]);inc(ga,a);prev=a}
 const plans=s===1?[shuffle(r,[...rep('0:1',60),...rep('1:1',5),...rep('2:0',5)]),shuffle(r,[...rep('1:1',20),...rep('2:1',5),...rep('2:0',5)])]:null,groupIndex=[0,0];
 for(const [i,id]of ids.entries()){
  const klass=Number(id>=4),preferred=plans?plans[klass][groupIndex[klass]++]:null;let best=null,backup=null,accepted=0;
  for(let trial=0;trial<1600;trial++){
   const q=candidate(id,s,r);if(!q)continue;const k=key(q),a=anskey(q);if(seen.has(k)||(ca.get(a)||0)>=2||(ga.get(a)||0)>=5||prev===a)continue;
   const sg=q.gs.map(g=>(g.a<0?2:0)+(g.b<0?1:0)),cats=sg.map(j=>sgs[j]-signTargets[s-1][j]*(nGroups+1)/100);
   let loss=4*(type[q.type]-types[s-1][q.type]*(i+1)/100)+3*(van[q.vanish]-vanishTargets[s-1][q.vanish]*(i+1)/100)+.7*cats.reduce((z,j)=>z+j,0);
   if(q.target)loss+=1.5*(q.red?1:-1)*(redCount-redTargets[s-1]*(redScope+1)/100);
   loss+=.4*q.neg*(neg-negTargets[s-1]*(nGroups+q.gs.length)/100)+.8*q.fractionCount*(fr-fracTargets[s-1]*(nGroups+q.gs.length)/100)+.2*q.moved*(moves-moveTargets[s-1]*(nGroups+q.gs.length)/100);
   if(id===11)loss+=2*(singleKinds[q.ss[0].kind]-singleKinds[q.ss[0].kind==='M'?'N':'M']);
   loss+=.6*frequencyCost(q,fq,s);
   const item={q,k,a,loss};if(!preferred||preferred===q.type+':'+Number(q.red)){accepted++;if(!best||loss<best.loss)best=item;if(accepted>=10)break}else if(!backup||loss<backup.loss)backup=item
  }
  if(!best)best=backup;if(!best)return null;
  const {q,k,a}=best;selected.push(q);seen.add(k);inc(ca,a);inc(ga,a);prev=a;type[q.type]++;van[q.vanish]++;if(q.target){redScope++;redCount+=Number(q.red)}
  for(const g of q.gs){sgs[(g.a<0?2:0)+(g.b<0?1:0)]++;nGroups++}fr+=q.fractionCount;neg+=q.neg;moves+=q.moved;if(id===11)singleKinds[q.ss[0].kind]++;for(const [k,v]of frequencies(q))inc(fq,k+':'+v)
 }
 return selected
}
function vector(q,phase){return [Number(q.neg>0),q.fractionCount,Number(q.relation==='minus'),Number(q.id>=6&&q.moved>0),Number(q.red),Number(q.type===0),Number(q.type===1),Number(q.type===2),Number(phase==='early'&&q.gs[0].b<0)]}
function prepareCandidates(ids,s,r,phase,attempts,blocked){
 const pools=new Map;
 for(const id of ids){const p=new Map;for(let j=0;j<attempts;j++){const q=candidate(id,s,r,phase);if(!q||q.fractionCount>1)continue;const k=key(q);if(blocked.has(k))continue;const v=vector(q,phase),tag=v.join(',');if(!p.has(tag))p.set(tag,{v,data:[],keys:new Set});const b=p.get(tag);if(b.keys.has(k)||b.data.length>=32)continue;b.keys.add(k);b.data.push({q,k})}pools.set(id,shuffle(r,[...p.values()]))}
 return pools
}
function selectExam(ids,pools,r,phase){
 const target=phase==='early'?[3,0,0,0,5,3,2,1,3]:[2,1,2,1,2,3,1,1,0],order=ids.slice().sort((a,b)=>pools.get(a).length-pools.get(b).length),memo=new Map,chosen=new Map,used=new Set,fq=new Map;let nodes=0;
 const rem=(a,b)=>a.map((v,i)=>v-b[i]),valid=(a,n)=>a.every(v=>v>=0&&v<=n);
 function can(i,need){if(++nodes>100000)throw Error('SEARCH_LIMIT');if(i===order.length)return need.every(x=>!x);const tag=i+'|'+need.join(',');if(memo.has(tag))return memo.get(tag);const n=order.length-i-1;let ok=false;for(const b of pools.get(order[i])){let x=rem(need,b.v);if(valid(x,n)&&can(i+1,x)){ok=true;break}}memo.set(tag,ok);return ok}
 function dfs(i,need){if(i===order.length)return need.every(x=>!x);const id=order[i],n=order.length-i-1;for(const b of pools.get(id)){if(++nodes>100000)throw Error('SEARCH_LIMIT');const x=rem(need,b.v);if(!valid(x,n)||!can(i+1,x))continue;
  const data=shuffle(r,b.data).sort((a,b)=>frequencyCost(a.q,fq,phase==='early'?1:3,1)-frequencyCost(b.q,fq,phase==='early'?1:3,1));for(const a of data){if(++nodes>100000)throw Error('SEARCH_LIMIT');if(used.has(a.k))continue;chosen.set(id,a.q);used.add(a.k);const f=frequencies(a.q).map(([k,v])=>k+':'+v);for(const k of f)inc(fq,k);if(dfs(i+1,x))return true;for(const k of f)fq.set(k,fq.get(k)-1);chosen.delete(id);used.delete(a.k)}
 }return false}
 if(!can(0,target)||!dfs(0,target))return null;
 const seq=phase==='early'?[...shuffle(r,ids.slice(0,4)),...shuffle(r,ids.slice(4))]:[ids[0],...shuffle(r,ids.slice(1,3)),...shuffle(r,ids.slice(3))];return seq.map(id=>chosen.get(id))
}
function generate(r){
 const err=engine.requestError(r,metadata);if(err)return{ok:false,code:err};
 const pr=r.mode==='practice',s=pr?r.phase:r.phase==='early'?1:3,rng=engine.rngFor(r.seed),history=r.previous,letters=['x','a','y','b'];let chosen=null,blocked;
 try{blocked=new Set(history.map(decode))}catch{return{ok:false,code:'INVALID_REQUEST'}}
 try{
  if(pr){
   for(let a=0;a<3&&!chosen;a++){const ids=schedule(s,rng,history.map(q=>Number(q.id)));chosen=practiceCandidates(s,rng,ids,history)}
  }else{
   // Draw once. Retry sampled numerical candidates, never reroll approved ID selection.
   const ids=r.phase==='early'?range(0,6):[rand(rng,0,5),rand(rng,6,8),rand(rng,9,10),11,rand(rng,12,13)];
   for(let a=0;a<3&&!chosen;a++)chosen=selectExam(ids,prepareCandidates(ids,s,rng,r.phase,(s===1?600:1200)*(2**a),blocked),rng,r.phase);
  }
 }catch{return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'}}
 if(!chosen)return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 const vs=pr?shuffle(rng,letters.flatMap(v=>rep(v,25))):chosen.map(()=>choose(rng,letters)),start=pr?(s-1)*100:0;
 return{material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:VERSION,problemSetId:SET,questions:chosen.map((q,i)=>question(q,vs[i],start+i+1)),plan:{}}
}
return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel})
}

/* 122203 independent validator: exact BigInt raw AST reconstruction.
 * Formal 2nd edition AE618E... §§2–6. No generator/engine dependencies. */
function make122203Validator() {
'use strict';
const MATRIX=[[20,20,15,15,15,15,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,15,15,15,15,15,10,5,10],[9,9,8,8,8,8,8,8,7,6,6,6,4,5],[7,7,6,7,9,9,8,7,7,7,7,7,6,6],[6,6,4,6,8,10,6,6,6,6,9,9,9,9]];
const letters=['x','a','y','b'],own=(a,k)=>Object.prototype.hasOwnProperty.call(a,k),obj=a=>!!a&&typeof a==='object'&&!Array.isArray(a),shape=(a,k)=>obj(a)&&Object.keys(a).length===k.length&&k.every(x=>own(a,x)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sum=a=>a.reduce((x,y)=>x+y,0),abs=a=>a<0n?-a:a,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a},lcm=(a,b)=>a/gcd(a,b)*b,zz=()=>[0n,1n],rat=(a,b=1n)=>{need(b!==0n,'DIVIDE-ZERO');if(b<0n){a=-a;b=-b}let g=gcd(a,b);return[a/g,b/g]},add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),numeric=a=>a.map(Number),eqRat=(x,y)=>dense(x)&&x.length===2&&x.every(Number.isSafeInteger)&&BigInt(x[0])===y[0]&&BigInt(x[1])===y[1];
function need(ok,msg){if(!ok)throw Error(msg)}
const bin=(x,o)=>x?.kind==='binary'&&x.op===o,additive=x=>bin(x,'+')||bin(x,'-');
function integer(x){need(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'RAW-INTEGER');return BigInt(x.digits)}
function ungroup(x){let s=1n,wrapped=false;if(x?.kind==='group'){need(shape(x,['kind','child']),'RAW-SIGNED-GROUP');wrapped=true;x=x.child}
 if(x?.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','RAW-UNARY');s=-1n;x=x.child}
 need(!wrapped||s<0n,'RAW-UNNEEDED-GROUP');return[x,s]
}
function scalar(x,st){
 const [a,sg]=ungroup(x);let n,d;
 if(a?.kind==='fraction'){
  need(st>=3&&shape(a,['kind','numerator','denominator']),'SCALAR-FRACTION-STAGE');
  n=integer(a.numerator);d=integer(a.denominator);need(n<=9n&&d>=2n&&d<=9n&&gcd(n,d)===1n,'SCALAR-FRACTION-RANGE')
 }else{n=integer(a);d=1n;need(n<=BigInt(st<=3?9:12)&&(n!==1n||sg<0n),'SCALAR-INTEGER-RANGE')}
 return [sg*n,d]
}
function mono(x,v,cap){
 const [a,sg]=ungroup(x);let n,k;
 if(a?.kind==='variable'){need(shape(a,['kind','name'])&&a.name===v,'VARIABLE-MISMATCH');k='M';n=sg}
 else if(bin(a,'*')){
  need(shape(a,['kind','op','multiplicationStyle','left','right'])&&a.multiplicationStyle==='implicit'&&shape(a.right,['kind','name'])&&a.right.kind==='variable'&&a.right.name===v,'RAW-MONOMIAL');
  const [c,t]=ungroup(a.left);need(!(sg<0n&&t<0n),'DOUBLE-NEGATIVE');n=sg*t*integer(c);need(abs(n)>1n,'COEFFICIENT-ONE');k='M'
 }else {n=sg*integer(a);k='N'}
 need(abs(n)<=BigInt(cap),'ORIGINAL-VALUE-RANGE');return{k,n}
}
function chain(x){let a=[];while(additive(x)){need(shape(x,['kind','op','left','right']),'RAW-ADD-SHAPE');a.unshift({sign:x.op==='+'?1n:-1n,node:x.right});x=x.left}a.unshift({sign:1n,node:x});return a}
function groupish(x){return x?.kind==='group'&&additive(x.child)||x?.kind==='fraction'&&additive(x.numerator)}
function body(x,v,st){
 const f=x.kind==='fraction';let n,d=1n;
 if(f){need(shape(x,['kind','numerator','denominator']),'RAW-FRACTION');n=x.numerator;d=integer(x.denominator);need(d>=2n&&d<=BigInt(st<=3?9:12),'FRACTION-EXPRESSION-DEN')}
 else {need(shape(x,['kind','child'])&&x.kind==='group','RAW-BRACKET');n=x.child}
 const cap=st<=2?9:st===3?12:15,parts=chain(n);
 need(parts.length===2,'GROUP-TERM-NUMBER');
 const a=mono(parts[0].node,v,cap),b=mono(parts[1].node,v,cap);b.n*=parts[1].sign;
 need(a.k!==b.k,'GROUP-M-N');
 if(st<=2)need(a.k==='M','INITIAL-M-FIRST');
 if(st===1)need(a.n>0n,'S1-FIRST-POSITIVE');
 const m=a.k==='M'?a.n:b.n,c=a.k==='N'?a.n:b.n;
 need(!f||gcd(gcd(m,c),d)===1n,'WHOLE-FRACTION-REDUCIBILITY');
 return{f,d,m,c,first:a.k}
}
function readOne(q,num,st,exam=false){
 need(Number.isInteger(st)&&st>=1&&st<=5,'SOURCE-STAGE');
 need(shape(q,['type','number','id','variable','expression','answer','attrs'])&&q.type==='linear'&&q.number===num&&letters.includes(q.variable)&&typeof q.id==='string'&&/^(?:[0-9]|1[0-3])$/.test(q.id)&&shape(q.attrs,[]),'QUESTION-ENVELOPE');
 const v=q.variable,cap=st<=2?9:st===3?12:15,parts=chain(q.expression),gs=[],ss=[],all=[],values={outer:[],coefficient:[],constant:[],denominator:[]};
 need(parts.length<=3,'DIRECT-TERM-LIMIT');
 let reductions=0;
 for(let j=0;j<parts.length;j++){
  const {node:x,sign}=parts[j];
  // A leading negated group is an external subtraction, not a scalar
  // (source syntax may wrap the whole scaled group; see normalized raw shape).
  if(bin(x,'*')||bin(x,'/')){
   const l=groupish(x.left),r=groupish(x.right);
   if(l||r){
    need(l!==r&&(x.op==='*'||l),'GROUP-OPERATION-FORM');
    need(shape(x,['kind','op','left','right'])||x.op==='*'&&shape(x,['kind','op','left','right','multiplicationStyle'])&&['explicit','implicit'].includes(x.multiplicationStyle),'GROUP-OPERATION-AST');
    const a=body(l?x.left:x.right,v,st), k=scalar(l?x.right:x.left,st),side=l?'R':'L';
    if(!a.f&&st===2&&x.op==='*')need(side==='L','S2-MULTIPLIER-LEFT');
    const factor=x.op==='*'?k:[k[1],k[0]];
    for(const [t,n]of [['M',a.m],['N',a.c]]){
      const u=n*factor[0],d=a.d*factor[1];if(abs(d)>1n&&gcd(u,d)>1n)reductions++;
      const val=rat(sign*u,d);all.push({kind:t,val});
    }
    gs.push({...a,k,side,op:x.op,sign,index:j});
    values.outer.push(Number(abs(k[0])));if(k[1]>1n)values.denominator.push(Number(k[1]));if(a.f)values.denominator.push(Number(a.d));values.coefficient.push(Number(abs(a.m)));values.constant.push(Number(abs(a.c)));
    continue
   }
  }
  const a=mono(x,v,cap);ss.push({...a,sign,index:j});all.push({kind:a.k,val:rat(a.n*sign)});values[a.k==='M'?'coefficient':'constant'].push(Number(abs(a.n)));
 }
 let id=-1;
 if(gs.length===1&&gs[0].f&&ss.length===0){const g=gs[0],negative=Number(g.k[0]<0n);id=g.op==='/'?4+negative:g.side==='L'?2+negative:negative}
 else if(gs.every(g=>!g.f)){
  if(gs.length===1&&ss.length===1){id=gs[0].op==='/'?11:ss[0].k==='M'?6:7}
  if(gs.length===1&&ss.length===2&&gs[0].op==='*'&&ss[0].k!==ss[1].k)id=8;
  if(gs.length===2&&ss.length===0){const [a,b]=gs;id=a.op==='*'&&b.op==='*'?(b.sign>0n?9:10):a.op==='/'&&b.op==='/'?12:13}
 }
 need(id===Number(q.id)&&id>=0,'ID-STRUCTURE-MISMATCH');
 need(st!==1||id<6,'S1-BASIC');need(st!==2||id>=6,'S2-APPLICATION');
 if(st===2){need(gs.every((g,i)=>g.index===i),'S2-GROUPS-FIRST');if(id===8)need(ss[0].k==='M','S2-SINGLE-M-FIRST');if(id===13)need(gs[0].op==='*','S2-MULTIPLY-FIRST')}
 let A=[],commonReduction=0;
 for(const k of ['M','N']){
  const a=all.filter(x=>x.kind===k).map(x=>x.val),L=a.reduce((d,x)=>lcm(d,x[1]),1n),n=a.reduce((s,x)=>s+x[0]*(L/x[1]),0n);
  if(L>1n&&gcd(n,L)>1n)commonReduction++;
  A.push(rat(n,L))
 }
 const [m,c]=A,limN=BigInt([49,49,69,99,99][st-1]),limD=BigInt([9,9,12,20,20][st-1]);
 need(A.every(([a,b])=>abs(a)<=limN&&b<=limD),'ANSWER-LIMIT');
 need(st!==1&&!exam||A.every(([a])=>a!==0n),'CANCELLATION-PROHIBITED');
 need(shape(q.answer,['variable','coefficient','constant'])&&q.answer.variable===v&&eqRat(q.answer.coefficient,m)&&eqRat(q.answer.constant,c),'ANSWER-EXACT');
 const fractionCount=gs.filter(g=>g.k[1]>1n).length,negativeCount=gs.filter(g=>g.k[0]<0n).length,negativeOne=gs.filter(g=>g.k[0]===-1n&&g.k[1]===1n).length;
 const target=gs.some(g=>g.f||g.op==='/'||g.k[1]>1n),D1=target&&(reductions+commonReduction>0),nonzeroParts=A.filter(([n])=>n!==0n),answerClass=nonzeroParts.every(([,d])=>d===1n)?0:nonzeroParts.every(([,d])=>d>1n)?2:1,cancel=m[0]===0n?c[0]===0n?3:1:c[0]===0n?2:0;
 const moved=gs.filter(g=>g.first==='N').length+gs.filter(g=>!g.f&&g.op==='*'&&g.side==='R').length+Number(ss.length>0&&gs.some(g=>g.index>0))+Number(id===8&&ss[0].k==='N')+Number(id===13&&gs[0].op==='/');
 // Outer relation derived raw AST operators; ID8 mixed separate category.
 const ext=parts.slice(1).map(x=>x.sign<0n?'-':'+').join('');
 const relation=id<6?'none':ext.includes('+')&&ext.includes('-')?'mixed':ext.includes('-')?'minus':'plus';
 const desc=gs.map(g=>['G',g.f?Number(g.d):0,g.op,numeric(g.k),Number(g.m*g.sign),Number(g.c*g.sign)]);
 for(const a of ss)desc.push(['S',a.k,Number(a.n*a.sign)]);
 const key=JSON.stringify(desc.map(JSON.stringify).sort());
 const row={id,letter:v,signs:gs.map(g=>(g.m<0n?2:0)+(g.c<0n?1:0)),groups:gs.length,fractionCount,negativeCount,negativeOne,integerCount:gs.length-fractionCount,target,D1,answerClass,cancel,moved,relation,ext,single:id===11?ss[0].k:null,key,answerKey:JSON.stringify(A.map(numeric)),frequency:values};
 return row
}
function practice(rows,st){
 const counts=Array.from({length:14},(_,i)=>rows.filter(x=>x.id===i).length);need(same(counts,MATRIX[st-1]),'P-ID-QUOTA');
 need(letters.every(l=>rows.filter(x=>x.letter===l).length===25),'P-LETTER-QUOTA');
 const block=(lo,hi,ids,q)=>{const a=rows.slice(lo-1,hi);need(a.every(x=>ids.includes(x.id))&&same(ids.map(id=>a.filter(x=>x.id===id).length),q),'P-BLOCK-'+lo+'-'+hi)};
 if(st===1){block(1,5,[0],[5]);block(6,10,[1],[5]);block(11,30,[0,1],[10,10]);block(31,35,[2],[5]);block(36,40,[3],[5]);block(41,50,[2,3],[5,5]);block(51,55,[4],[5]);block(56,60,[5],[5]);block(61,70,[4,5],[5,5]);block(71,100,[0,1,2,3,4,5],[5,5,5,5,5,5])}
 if(st===2){block(1,5,[6],[5]);block(6,10,[7],[5]);block(11,15,[8],[5]);block(16,30,[6,7,8],[5,5,5]);block(31,35,[9],[5]);block(36,40,[10],[5]);block(41,50,[9,10],[5,5]);block(51,54,[11],[4]);block(55,56,[12],[2]);block(57,60,[13],[4]);block(61,70,[11,12,13],[4,2,4]);block(71,100,[6,7,8,9,10,11,12,13],[5,5,5,5,5,2,1,2])}
 if(st>=3)for(let j=0;j<5;j++)need(rows.slice(j*20,j*20+20).filter(x=>x.id<6).length===[10,9,8][st-3],'P-MIX-BLOCK');
 need(sum(rows.map(x=>x.negativeOne))*20<=sum(rows.map(x=>x.integerCount)),'P-NEGATIVE-ONE-LIMIT');
 const seen=new Map;for(let i=0;i<rows.length;i++){const x=rows[i];seen.set(x.answerKey,(seen.get(x.answerKey)||0)+1);need(seen.get(x.answerKey)<=2,'P-ANSWER-COUNT');if(i)need(x.answerKey!==rows[i-1].answerKey,'P-ANSWER-ADJACENT')}
}
function permittedFixed(st,pos){if(st===1)return [ [1,5],[6,10],[31,35],[36,40],[51,55],[56,60]].some(([a,b])=>a<=pos&&pos<=b);if(st===2)return [[1,5],[6,10],[11,15],[31,35],[36,40],[51,54],[55,56],[57,60]].some(([a,b])=>a<=pos&&pos<=b);return false}
function runCheck(all){let run=0,prev=null,nonfixed=0;for(let j=0;j<all.length;j++){const x=all[j],st=Math.floor(j/100)+1,pos=j%100+1;run=x.id===prev?run+1:1;if(run===1)nonfixed=0;if(!permittedFixed(st,pos))nonfixed++;
 // only a run entirely in an approved individual block is exempt;
 // fixed run may not extend into shuffled region.
 if(!permittedFixed(st,pos))need(run<=(st<=2?3:2),'P-ID-ADJACENT');
 if(j>0)need(x.answerKey!==all[j-1].answerKey,'P-ANSWER-ADJACENT-GLOBAL');prev=x.id}}
function unique(rows){need(new Set(rows.map(x=>x.key)).size===rows.length,'MATH-DUPLICATE')}
function draw(seed){
 let h=2166136261;for(let j=0;j<seed.length;j++)h=Math.imul(h^seed.charCodeAt(j),16777619);
 const r=()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296};
 return [Math.floor(r()*6),Math.floor(r()*3)+6,Math.floor(r()*2)+9,11,Math.floor(r()*2)+12];
}
function examRows(rows,p,seed=null){
 if(p==='early'){
  need(rows.length===6&&same(rows.slice(0,4).map(x=>x.id).sort((a,b)=>a-b),[0,1,2,3])&&same(rows.slice(4).map(x=>x.id).sort((a,b)=>a-b),[4,5]),'E-EARLY-ID');
  need(rows.filter(x=>x.signs[0]===0).length===3&&rows.filter(x=>x.signs[0]===1).length===3,'E-EARLY-SIGN');
  need(rows.every(x=>x.fractionCount===0),'E-EARLY-SCALAR-FRAC');
 } else {
  need(rows.length===5&&rows[0].id<6&&rows.slice(1,3).some(x=>x.id>=6&&x.id<=8)&&rows.slice(1,3).some(x=>x.id===9||x.id===10)&&rows.slice(3).some(x=>x.id===11)&&rows.slice(3).some(x=>x.id===12||x.id===13),'E-LATE-ID');
  need(sum(rows.map(x=>x.fractionCount))===1,'E-LATE-SCALAR-FRAC');
  if(seed!==null)need(same(rows.map(x=>x.id).sort((a,b)=>a-b),draw(seed)),'E-LATE-DRAW-SEED');
  need(rows.slice(1).filter(x=>x.relation==='plus').length===2&&rows.slice(1).filter(x=>x.relation==='minus').length===2,'E-LATE-OUTER-RELATION');
  need(rows.slice(1).filter(x=>x.moved>0).length===1,'E-LATE-PLACEMENT');
 }
 need(rows.filter(x=>x.negativeCount>0).length===(p==='early'?3:2),'E-NEGATIVE');
 need(rows.filter(x=>x.D1).length===(p==='early'?5:2),'E-D1');
 need(same([0,1,2].map(c=>rows.filter(x=>x.answerClass===c).length),p==='early'?[3,2,1]:[3,1,1]),'E-ANSWER-TYPE');
 need(rows.every(x=>x.cancel===0),'E-NO-CANCEL');unique(rows)
}
function validate(r,set){
 try{
 const p=r?.phase,m=r?.mode,practiceMode=m==='practice',n=practiceMode?100:p==='early'?6:5,st=practiceMode?p:p==='early'?1:3;
 need(obj(r)&&r.material==='122203'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024&&(practiceMode?Number.isInteger(p)&&p>=1&&p<=5:m==='exam'&&['early','late'].includes(p)),'REQUEST');
 need(!practiceMode||r.seed===['mathlab','122203',1,p,'practice'].join(':'),'SEED');
 need(r.count===n&&dense(r.previous)&&(practiceMode?r.previous.length===(p-1)*100:[0,n].includes(r.previous.length)),'REQUEST-HISTORY');
 need(obj(set)&&set.material===r.material&&set.mode===m&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122203-main'&&dense(set.questions)&&set.questions.length===n,'SET-ENVELOPE');
 need(shape(set.plan,[]),'PLAN');
 const rows=set.questions.map((q,i)=>readOne(q,i+1+(practiceMode?(p-1)*100:0),st,!practiceMode)),old=[];
 if(practiceMode){for(let j=1;j<p;j++){const a=r.previous.slice((j-1)*100,j*100).map((q,i)=>readOne(q,(j-1)*100+i+1,j));practice(a,j);old.push(...a)}practice(rows,p);const all=[...old,...rows];unique(all);runCheck(all);let seen=new Map;for(const q of all){seen.set(q.answerKey,(seen.get(q.answerKey)||0)+1);need(seen.get(q.answerKey)<=5,'P-ANSWER-GLOBAL-COUNT')}}
 else{examRows(rows,p,r.seed);if(r.previous.length){const a=r.previous.map((q,i)=>readOne(q,i+1,st,true));examRows(a,p);old.push(...a)}}
 const keys=new Set(old.map(x=>x.key)),frequency={};for(const k of ['outer','coefficient','constant','denominator']){const c={};for(const x of rows.flatMap(r=>r.frequency[k]))c[x]=(c[x]||0)+1;frequency[k]={counts:c,squaredSum:sum(Object.values(c).map(n=>n*n))}}
 return{ok:true,errors:[],metrics:{D1:rows.filter(x=>x.D1).length,D1Target:rows.filter(x=>x.target).length,answerTypes:[0,1,2].map(c=>rows.filter(x=>x.answerClass===c).length),cancel:[0,1,2,3].map(c=>rows.filter(x=>x.cancel===c).length),negativeCount:sum(rows.map(x=>x.negativeCount)),scalarCount:sum(rows.map(x=>x.groups)),fractionCount:sum(rows.map(x=>x.fractionCount)),moves:sum(rows.map(x=>x.moved)),groups:sum(rows.map(x=>x.groups)),signs:[0,1,2,3].map(c=>rows.flatMap(x=>x.signs).filter(v=>v===c).length),id8Relations:['++','--','+-','-+'].map(z=>rows.filter(x=>x.id===8&&x.ext===z).length),id11Kinds:['M','N'].map(k=>rows.filter(x=>x.id===11&&x.single===k).length),previousOverlap:rows.filter(x=>keys.has(x.key)).length,frequency}}
 }catch(e){return{ok:false,errors:[{code:'122203-INDEPENDENT',detail:String(e.message)}]}}
 }
 return Object.freeze({validate,readOne,allowed:(id,st)=>Number.isInteger(id)&&id>=0&&id<14&&MATRIX[st-1]?.[id]>0})
}

/* 122203 independent educational judgment. All pathways are specific to
 * the original typed operands; exact value equivalence alone is insufficient. */
function make122203Judgment(linear){
'use strict';
const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a},rat=(n,d=1n)=>{if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]},mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),inv=a=>rat(a[1],a[0]),neg=a=>[-a[0],a[1]],eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],pair=(q,v)=>linear.evaluateExact(q,v),bin=(x,o)=>x?.kind==='binary'&&x.op===o,add=x=>bin(x,'+')||bin(x,'-'),int=x=>x?.kind==='integer'&&/^(0|[1-9][0-9]*)$/.test(x.digits)?BigInt(x.digits):null;
const f=(n,d)=>'('+String(n)+')/('+String(d)+')',par=s=>'('+s+')',str=n=>String(n),isVar=(x,v)=>x?.kind==='variable'&&x.name===v;
function ungroup(x){while(x?.kind==='group')x=x.child;return x}
function sign(x){let n=1n;while(x?.kind==='group'||x?.kind==='unary'&&x.op==='-'){if(x.kind==='unary')n=-n;x=x.child}return[x,n]}
function rawScalar(x){const[y,s]=sign(x);if(int(y)!==null)return[s*int(y),1n];if(y?.kind==='fraction'){const [a,sa]=sign(y.numerator),[b,sb]=sign(y.denominator);if(int(a)!==null&&int(b)!==null&&int(b)!==0n)return[s*sa*sb*int(a),int(b)]}return null}
function atom(x,v){const[y,s]=sign(x);if(isVar(y,v))return{kind:'M',n:s};
 if(bin(y,'*')&&y.multiplicationStyle==='implicit'&&isVar(y.right,v)){const r=rawScalar(y.left);if(r&&r[1]===1n)return{kind:'M',n:s*r[0]}}
 const r=rawScalar(y);if(r&&r[1]===1n)return{kind:'N',n:s*r[0]};return null}
function sumTerms(x,s=1n,out=[]){if(add(x)){sumTerms(x.left,s,out);sumTerms(x.right,x.op==='-'?-s:s,out)}else out.push({x,s});return out}
function poly(x,v){const y=ungroup(x);if(!add(y))return null;const list=sumTerms(y).map(t=>{const a=atom(t.x,v);return a?{kind:a.kind,n:a.n*t.s}:null});
 return list.length===2&&list.every(Boolean)&&new Set(list.map(t=>t.kind)).size===2&&list.every(t=>t.n!==0n)?list:null}
function original(q){
 const id=+q.id,v=q.variable,parts=[];
 for(const t of sumTerms(q.expression)){
  let [x,s]=sign(t.x);s*=t.s;
  if(bin(x,'*')||bin(x,'/')){
   const scalarL=rawScalar(x.left),scalarR=rawScalar(x.right);let sc,body,left;
   if(scalarL&&x.op==='*'){sc=scalarL;body=ungroup(x.right);left=true}
   else if(scalarR){sc=scalarR;body=ungroup(x.left);left=false}
   if(sc&&body){let ds=1n,p;
    if(body.kind==='fraction'){ds=int(body.denominator);p=poly(body.numerator,v)}else p=poly(body,v);
    if(p&&ds&&sc[0]&&sc[1]){parts.push({type:'scale',s,left,op:x.op,style:x.multiplicationStyle,sc,den:ds,atoms:p});continue}}
  }
  const a=atom(t.x,v);if(a){parts.push({type:'atom',s:t.s,atoms:[a]});continue}
  throw Error('source structure')
 }
 if(id<0||id>13||!parts.some(p=>p.type==='scale'))throw Error('ID/source');
 return{id,v,parts}
}
function signedBody(n,b){return n<0n?'-'+b:b}
function integerAtom(n,v=''){return signedBody(n,(v&&abs(n)===1n?'':str(abs(n)))+v)}
function coefficient(r,v=''){const [n,d]=r;return signedBody(n,(d===1n?(v&&abs(n)===1n?'':str(abs(n))):f(abs(n),d))+v)}
function sum(xs){return xs.map((x,i)=>x[0]==='-'?x:i?'+'+x:x).join('')||'0'}
function termText(a,v){return integerAtom(a.n,a.kind==='M'?v:'')}
function polyText(atoms,v,scale=1n){return sum(atoms.map(t=>termText({kind:t.kind,n:t.n*scale},v)))}
function scalarText(r,groupNegative=true){const s=coefficient(r);return r[0]<0n&&groupNegative?par(s):s}
function wrapFactor(text){return text[0]==='-'?par(text):text}
function operation(p,v,recip=false){
 const body=p.den===1n?par(polyText(p.atoms,v)):f(polyText(p.atoms,v),p.den);
 const r=recip&&p.op==='/'?inv(p.sc):p.sc,op=recip&&p.op==='/'?'×':p.op==='/'?'÷':'×';
 return p.left&&op==='×'?(p.op==='*'&&p.style==='implicit'?scalarText(r,false)+body:scalarText(r)+op+body):body+op+scalarText(r);
}
function rawKey(text,v){try{return JSON.stringify(linear.parseInput(text,v))}catch{return null}}
function keyExpr(expr,v){return rawKey(linear.label(expr),v)}
function makeCandidates(q){
 const o=original(q),v=o.v,ids=o.id,paths=[],keys=new Set;
 function accept(text,level=1){try{const p=linear.parseInput(text,v),z=pair(p,v);if(!eq(z.coefficient,q.answer.coefficient.map(BigInt))||!eq(z.constant,q.answer.constant.map(BigInt)))return;const k=JSON.stringify(p);if(k===keyExpr(q.expression,v)||keys.has(k))return;keys.add(k);paths.push({text,key:k,level})}catch{}}
 function acceptMany(list,level=1){for(const x of list)accept(x,level)}
 function basic(p){
  const ds=p.den,originalText=polyText(p.atoms,v),a=p.sc[0]*p.s,b=p.sc[1],qv=rat(a,b);
  if(b===1n&&p.op==='*'&&ids<4){
   const common=gcd(abs(a),ds),fac=[1n];for(let d=2n;d<=common;d++)if(common%d===0n)fac.push(d);
   for(const g of fac){const k=a/g,d=ds/g,outer=scalarText([k,1n]),left=scalarText([k,1n],false),base=f(originalText,d);
    if(ids===0||ids===1){
     if(g>1n)accept(base+'×'+outer,1);
     accept(f(par(originalText)+'×'+outer,d),g===1n?1:2);
    }else if(ids===2){
     if(g>1n){accept(left+'×'+base,1);accept(f(left+'×'+par(originalText),d),2)}
     accept(f(left+par(originalText),d),g===1n?1:2);
    }else{
     if(g>1n)accept(left+'×'+base,1);
     accept(f(left+par(originalText),d),g===1n?1:2);
    }
    // Unreduced distributed numerator is the approved calculated product.
    if(g===1n)accept(f(polyText(p.atoms,v,a),ds),3);
   }
  }else if(b===1n&&p.op==='/'&&ids>=4&&ids<6){
   const k=a,d=ds*abs(k),base=f(originalText,ds);
   accept(base+'×'+scalarText(inv([k,1n])),1);
   if(k>0n)accept(f(originalText,d),2);
   else{
    accept('-'+f(originalText,d),2);accept(f(originalText,-d),2);
    accept(f(originalText,str(ds)+'×'+par(str(k))),2);
    accept('-'+f(originalText,str(ds)+'×'+str(abs(k))),2);
   }
   // Exact simplified component division and the individually approved
   // reduced, negative-outside fraction; both may already be final.
   accept(sum(p.atoms.map(t=>coefficient(rat(t.n,ds*k),t.kind==='M'?v:''))),3);
   if(k<0n){const z=gcd(gcd(p.atoms[0].n,p.atoms[1].n),d);if(z>1n)accept('-'+f(polyText(p.atoms.map(t=>({...t,n:t.n/z})),v),d/z),3)}
  }else{
   // Fractional multiplier / divisor: exact approved supplementary forms.
   const k=p.op==='/'?inv(qv):qv, n=k[0],d=k[1]*ds;
   if(p.op==='/')accept(f(originalText,ds)+'×'+scalarText(k),1);
   if(ds>1n){
    // When a fractional outside operand is integrated into the original
    // fraction, retain its signed numerator and the denominator product.
    // This is the source-role preservation of §7.2 and §7.5.
    const denProduct=str(ds)+'×'+str(k[1]), signedNum=scalarText([n,1n]);
    if(n===1n){accept(f(originalText,denProduct),1)}
    else if(p.left&&p.op==='*'){
     accept(f(scalarText([n,1n],false)+par(originalText),denProduct),1);
     if(k[1]!==1n)accept(f(scalarText([n,1n],false)+par(originalText),d),2)
    }else{
     accept(f(par(originalText)+'×'+signedNum,denProduct),1);
     if(k[1]!==1n)accept(f(par(originalText)+'×'+signedNum,d),2)
    }
   }
   const direct=p.atoms.map(t=>{
    const x=mul([t.n,1n],rat(p.s,1n)),m=mul(x,k);
    const factor=coefficient([abs(t.n),1n],t.kind==='M'?v:'');
    return signedBody(m[0],scalarText([abs(n),k[1]])+'×'+factor)
   });
   accept(sum(direct),1);
   if(p.op==='/'){
    accept(sum(p.atoms.map(t=>signedBody(mul([t.n,1n],qv)[0],integerAtom(abs(t.n),t.kind==='M'?v:'')+'×'+scalarText(inv(qv))))),1);
    accept(sum(p.atoms.map(t=>signedBody(t.n,integerAtom(abs(t.n),t.kind==='M'?v:'')+'÷'+scalarText(qv)))),1);
   }
   accept(f(polyText(p.atoms,v,n),d),2);
   if(n<0n)accept('-'+f(polyText(p.atoms,v,-n),d),2);
   accept(sum(p.atoms.map(t=>signedBody(t.n*n,f(abs(t.n*n),d)+(t.kind==='M'?v:'')))),2);
   const g=gcd(abs(n),d);if(g>1n){const rr=rat(n,d);accept(scalarText(rr,false)+par(originalText),2)}
   const pg=gcd(gcd(p.atoms[0].n,p.atoms[1].n),d);if(pg>1n&&d%pg===0n){let a=p.atoms.map(t=>({...t,n:t.n/pg}));accept(scalarText([n,d/pg],false)+par(polyText(a,v)),2)}
  }
 }
 if(ids<6){basic(o.parts[0]);return paths}
 const expanded=[];
 for(const p of o.parts){if(p.type==='atom'){const t=p.atoms[0];expanded.push({kind:t.kind,r:[t.n*p.s,1n]})}
  else{const k=p.op==='/'?inv(p.sc):p.sc;for(const t of p.atoms)expanded.push({kind:t.kind,r:mul(mul([t.n,p.den],k),[p.s,1n])})}}
 const expandedText=rs=>sum(rs.map(t=>coefficient(t.r,t.kind==='M'?v:'')));
 accept(expandedText(expanded),3);
 if([6,8,9,10,11,12,13].includes(ids)&&expanded.filter(t=>t.kind==='M').length>=2)accept(expandedText(expanded.filter(t=>t.kind==='M').concat(expanded.filter(t=>t.kind==='N'))),4);
 if(ids>=11||o.parts.filter(p=>p.type==='scale').every(p=>p.sc[1]>1n)){
  // All division groups transformed together; retain the original nondivision
  // groups and singletons. No partially evaluated block is offered.
  const reverse=[];
  for(const p of o.parts){let text;
   if(p.type==='atom'){text=termText(p.atoms[0],v);if(p.s<0n)text=text[0]==='-'?text.slice(1):'-'+text}
   else{text=operation(p,v,true);if(p.s<0n)text='-'+text}
   reverse.push(text);
  }
  if(ids>=11)accept(sum(reverse),1);
  // Preserve original term order and raw operand roles. Approved sign-
  // processed equivalents are generated from the same operands.
  let choices=[];
  for(const p of o.parts){
   if(p.type==='atom'){choices.push([integerAtom(p.atoms[0].n*p.s,p.atoms[0].kind==='M'?v:'')]);continue}
   const k=p.op==='/'?inv(p.sc):p.sc;
   for(const t of p.atoms){
    const letter=t.kind==='M'?v:'',term=integerAtom(abs(t.n),letter);
    const isLeft=p.left&&p.op==='*',multiply=(a,b)=>a+'×'+b;
    const signedFactor=scalarText(k),positiveFactor=scalarText([abs(k[0]),k[1]]);
    const raw=signedBody(t.n*p.s,isLeft?multiply(signedFactor,term):multiply(term,signedFactor));
    const eff=signedBody(t.n*p.s*k[0],isLeft?multiply(positiveFactor,term):multiply(term,positiveFactor));
    const rawAlt=isLeft&&k[0]<0n?signedBody(t.n*p.s*-1n,multiply(positiveFactor,term)):raw;
    const preserved=signedBody(p.s,isLeft?multiply(signedFactor,wrapFactor(integerAtom(t.n,letter))):multiply(wrapFactor(integerAtom(t.n,letter)),signedFactor));
    choices.push([...new Set([raw,eff,rawAlt,preserved])])
   }
  }
  function rec(i,x){if(i===choices.length){accept(sum(x),2);return}for(const y of choices[i])rec(i+1,[...x,y])}
  rec(0,[]);
 }
 // Supplemental individual fractional multiplier expansion may apply to
 // pure multiplication compound only by computing both sides; uncomputed
 // extra mixed/distributed paths are not introduced for IDs 6–10.
 return paths;
}
function finalType(n,v){
 function monomial(x){
  let y=x,s=1n;if(y?.kind==='unary'&&y.op==='-'){s=-1n;y=y.child}if(y?.kind==='group'||y?.kind==='unary')return null;if(isVar(y,v))return[s,1n];
  if(bin(y,'*')&&y.multiplicationStyle==='implicit'&&isVar(y.right,v)){
   let a=y.left;if(a?.kind==='group'&&a.child.kind==='fraction')a=a.child;
   const r=standardScalar(a);if(!r||abs(r[0])===r[1]||s<0n&&r[0]<0n)return null;return[s*r[0],r[1]]
  }return null;
 }
 function standardScalar(x){let y=x,s=1n;if(y?.kind==='unary'&&y.op==='-'){s=-1n;y=y.child}
  const z=int(y);if(z!==null)return[s*z,1n];
  if(y?.kind==='fraction'){const [a,sa]=sign(y.numerator),d=int(y.denominator);const n=int(a);if(d!==null&&d>1n&&n!==null&&n!==0n&&gcd(n,d)===1n)return[n*sa*s,d]}
  return null
 }
 if(n?.kind==='group')return false;
 if(int(n)===0n)return true;
 // Two-term numerator of one reduced fraction, with positive denominator.
 let x=n,s=1n;if(x?.kind==='unary'&&x.op==='-'){s=-1n;x=x.child}
 if(x?.kind==='fraction'&&x.numerator&&add(x.numerator)){
  const d=int(x.denominator),p=poly(x.numerator,v);
  if(d!==null&&d>1n&&p&&p[0].kind==='M'&&p[1].kind==='N'&&gcd(gcd(p[0].n,p[1].n),d)===1n){
   // Reject explicit 1x and gratuitous negative second unary.
   const terms=sumTerms(x.numerator);if(terms.some((t,i)=>{if(t.x.kind==='group'||i>0&&t.x.kind==='unary')return true;const [a]=sign(t.x);return bin(a,'*')&&isVar(a.right,v)&&int(a.left)===1n}))return false;
   return true
  }
 }
 if(add(n)){if(add(n.left)||add(n.right)||n.right.kind==='unary'||n.right.kind==='group')return false;
  const a=monomial(n.left),b=standardScalar(n.right);return !!(a&&a[0]&&b&&b[0]&&b[0]>0n)
 }
 const a=monomial(n),b=standardScalar(n);
 return !!(a&&a[0]||b&&b[0]);
}
function finalText(q){const a=q.answer.coefficient.map(BigInt),b=q.answer.constant.map(BigInt);return sum([a[0]?coefficient(a,q.variable):'',b[0]?coefficient(b):''].filter(Boolean))}
function classifyInput(ctx){
 const q=ctx.question,input=ctx.input;
 if(typeof input!=='string'||!input.trim())return{result:'ignored',stage:null,reason:'empty'};
 try{
  const z=linear.parseInput(input,q.variable),exact=pair(z,q.variable),a=q.answer;
  if(!eq(exact.coefficient,a.coefficient.map(BigInt))||!eq(exact.constant,a.constant.map(BigInt)))return{result:'incorrect',stage:null,reason:'mathMismatch'};
  const paths=makeCandidates(q),k=JSON.stringify(z),p=paths.find(x=>x.key===k),accepted=(ctx.acceptedSteps||[]).map(x=>rawKey(x,q.variable)),prior=Math.max(0,...paths.filter(x=>accepted.includes(x.key)).map(x=>x.level)),reached=Number(ctx.reachedStage)||0;
  if(accepted.includes(k)||k===keyExpr(q.expression,q.variable))return{result:'incorrect',stage:null,reason:'nonProgress'};
  if(p&&p.level<=prior&&accepted.length)return{result:'incorrect',stage:null,reason:'nonProgress'};
  const required=ctx.mode!=='exam'&&((ctx.roundNumber<=2&&ctx.roundNumber>0)||ctx.forceTarget===1)&&reached<1;
  if(finalType(z,q.variable)){if(required&&!p)return{result:'pending',stage:null,reason:'requiredStep'};return{result:'correct',stage:Math.max(2,reached+1),...(p&&required?{answerStage:1}:{})}}
  if(p&&ctx.forceTarget!=='final')return{result:'intermediate',stage:Math.max(1,reached+1)};
  return{result:'incorrect',stage:null,reason:'notation'};
 }catch{return{result:'incorrect',stage:null,reason:'format'}}
}
function judgeInput(ctx){const r=classifyInput(ctx);if(r.result!=='incorrect'||r.reason==='mathMismatch'||r.reason==='invalidQuestion')return r;const msg=r.reason==='nonProgress'?'次の計算に進もう。':r.reason==='notation'?'式の書き方を確認しよう。':'式の入力を確認しよう。';return {...r,feedback:{kind:'notation',...(ctx.mode==='practice'?{practiceMessage:msg}:{})}}}
function target(ctx){if(ctx.mode==='exam')return'final';if((ctx.reachedStage||0)>=1)return'final';return makeCandidates(ctx.question).some(p=>!finalType(linear.parseInput(p.text,ctx.question.variable),ctx.question.variable))?1:'final'}
function voluntary(ctx){if(ctx.acceptedSteps?.length||ctx.forceTarget!=null)return true;try{return typeof ctx.input==='string'&&ctx.input.trim()&&!finalType(linear.parseInput(ctx.input,ctx.question.variable),ctx.question.variable)}catch{return false}}
const hintFor=q=>Number(q.id)<6?Number(q.id)>=4?'わる数の逆数と分母に着目しよう。':'分子の式と外側の数に着目しよう。':Number(q.id)>=11?'わる数の逆数をかっこの各項に分配しよう。':'かっこの外の数を、かっこ内のそれぞれの項にかけよう。';
return Object.freeze({judgeInput,getInitialStage:()=>0,getForcedStage:target,getIncorrectStage:ctx=>ctx.forceTarget??target(ctx),
 getForcedModel(ctx){if(ctx.mode==='exam'||ctx.forceTarget==null)return null;if(ctx.forceTarget==='final')return finalText(ctx.question);try{return makeCandidates(ctx.question).find(p=>!finalType(linear.parseInput(p.text,ctx.question.variable),ctx.question.variable))?.text??null}catch{return null}},
 isForcedModelFinalAnswer(ctx,text){try{return finalType(linear.parseInput(text,ctx.question.variable),ctx.question.variable)}catch{return false}},
 getNormalHint(ctx){return ctx.mode==='exam'||ctx.roundNumber>=3&&!voluntary(ctx)?null:hintFor(ctx.question)},
 getForcedHint(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:ctx.forceTarget==='final'?'同類項をまとめ、約分しよう。':hintFor(ctx.question)},
 getOperationHint(ctx){if(ctx.mode==='exam')return null;return '途中式または答えを入力しよう。'}
});
}

const adapter=Object.freeze({...make122203Generator(engine,linear),validate:make122203Validator().validate,...make122203Judgment(linear)});if(!engine.metadataValid(adapter.metadata))throw Error('122203 metadata contract');if(typeof module==='object'&&module.exports)module.exports=adapter;else root.MathLabMaterial=adapter;})(globalThis);
