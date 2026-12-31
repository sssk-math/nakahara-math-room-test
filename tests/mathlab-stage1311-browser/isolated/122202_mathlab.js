/* MathLAB 122202 分配法則 — formal problem generation, 2nd edition. */
(function(root){'use strict';const engine=typeof module==='object'&&module.exports?require('./mathlab_engine.js'):root.MathLABEngine,linear=typeof module==='object'&&module.exports?require('./mathlab_linear.js'):root.MathLABLinear;if(!engine||!linear)throw Error('122202 common contract unavailable');
/* 122202 formal generator. Request-local finite mathematical domains. */
function make122202Generator(engine,linear){
"use strict";
const ID='122202',VERSION=1,SET='122202-main';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
const metadata=freeze({materialId:ID,materialName:'分配法則',questionType:'linear',idCount:28,maxInputNodes:22,generationVersion:VERSION,problemSetId:SET,learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:['122201'],prerequisiteStages:{'122201':[1]},allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','x','a','y','b','frac','left','right','*','÷'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],phaseSettings:{early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:6,rowTimeSeconds:60}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:2,cumulativeStars:200},{phase:'late',completedStage:3,cumulativeStars:300}]}});
const CAPS=[[5,9,9,45,9,5],[9,9,12,81,12,9],[9,12,16,99,16,9],[9,16,20,99,20,9],[9,20,24,99,24,9],[5,9,9,45,9,5],[9,12,12,81,12,9],[9,16,20,99,20,9]];
const MR=[[4,4,4,4],[3,4,4,4],[3,3,4,4],[3,3,3,4],[2,3,3,4]],DR=[[4,4,4,4],[4,4,5,5],[4,5,5,6],[4,5,6,7],[5,6,6,7]],FORMS=[[20,4,4,4],[20,6,6,4],[20,6,6,8],[18,8,8,10],[16,10,10,12]];
const PROPER=[11,12,14,14,13],REDUCE=[6,10,17,25,35],LET=[[100,0,0,0],[70,30,0,0],[50,30,20,0],[40,30,20,10],[25,25,25,25]],MF=[82,70,60,50,50];
const BLOCKS=[[],[[12,7,1],[12,7,1],[12,7,1],[12,7,1],[12,8,0]],[[11,8,1],[11,8,1],[11,8,1],[11,8,1],[12,8,0]],[[10,9,1],[10,9,1],[10,9,1],[10,9,1],[12,8,0]],[[10,9,1],[10,9,1],[9,10,1],[9,10,1],[10,10,0]]];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
function rat(n,d){if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]}
const group=id=>Math.floor(id/4),kind=id=>id<16?'M':id<24?'D':'N';
function signed(id,[k,a,b]){const g=group(id),s=id%4;return [([1,3,5,6].includes(g)?-1:1)*k,(s>=2?-1:1)*a,(s%2?-1:1)*b]}
const key=(id,c)=>JSON.stringify([kind(id),...signed(id,c)]);
function shuffle(r,a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const choose=(r,a)=>a[Math.floor(r()*a.length)],rep=(a,n)=>a.flatMap((v,i)=>Array(n[i]).fill(v));
function prepare([O,A,B,I,N,D]){
 const p={M:[],N:[],D:new Map()};
 for(let a=1;a<=A;a++)for(let b=1;b<=B;b++){
  if(a<=I&&b<=I)p.N.push([1,a,b]);
  for(let k=2;k<=O;k++){
   if(k*a<=I&&k*b<=I)p.M.push([k,a,b]);
   const [an,ad]=rat(a,k),[bn,bd]=rat(b,k);
   if((ad===1?an>I:an>N||ad>D)||(bd===1?bn>I:bn>N||bd>D))continue;
   const f=Number(ad>1)+2*Number(bd>1),q=Number(ad>1&&an<ad)+Number(bd>1&&bn<bd),r=Number(ad>1&&gcd(a,k)>1)+Number(bd>1&&gcd(b,k)>1);
   const t=f*9+q*3+r;if(!p.D.has(t))p.D.set(t,[]);p.D.get(t).push([k,a,b]);
  }
 }
 return p
}
const slot=id=>({id,constantFirst:false,letter:'x'});
function setForms(r,slots,counts){const v=shuffle(r,rep([0,1,2,3],counts));if(v.length!==slots.length)throw Error('form count');slots.forEach((s,i)=>s.form=v[i])}
function practiceSlots(s,r){
 if(s===0){
  const seq=[],mixes=[[],[],[]];
  for(let g=0;g<6;g++){
   const ids=[...shuffle(r,rep([g*4,g*4+1],[3,3])),...shuffle(r,rep([g*4+2,g*4+3],[2,2]))].map(slot);
   if(g>=4)setForms(r,ids,[7,1,1,1]);seq.push(...ids)
  }
  seq.push(...shuffle(r,[24,25,26,27]).map(slot));
  for(let g=0;g<6;g++){const items=shuffle(r,rep([g*4,g*4+1,g*4+2,g*4+3],[1,1,2,2])).map(slot);if(g>=4)setForms(r,items,[3,1,1,1]);for(let j=0;j<3;j++)mixes[j].push(...items.slice(j*2,j*2+2))}
  const mix=mixes.flatMap(b=>shuffle(r,b)),orders=shuffle(r,rep([true,false],[18,18]));mix.forEach((v,i)=>v.constantFirst=orders[i]);return seq.concat(mix)
 }
 const b={M:[],D:[],N:[]};
 for(let g=0;g<7;g++){const row=g<4?MR[s]:g<6?DR[s]:[1,1,1,1],items=rep([g*4,g*4+1,g*4+2,g*4+3],row).map(slot);
  if(g===4||g===5)setForms(r,items,FORMS[s].map(n=>n/2));b[kind(g*4)].push(...items)}
 for(const k of Object.keys(b))b[k]=shuffle(r,b[k]);
 const seq=shuffle(r,BLOCKS[s]).flatMap(ns=>shuffle(r,['M','D','N'].flatMap((k,i)=>b[k].splice(0,ns[i]))));
 if(Object.values(b).some(x=>x.length)||seq.length!==100)throw Error('block count');
 const orders=shuffle(r,rep([false,true],[MF[s],100-MF[s]])),letters=shuffle(r,rep(['x','a','y','b'],LET[s]));seq.forEach((x,i)=>{x.constantFirst=orders[i];x.letter=letters[i]});return seq
}
function examSlots(p,r){
 const groups=p===0?[0,1,2,3,choose(r,[1,3]),6,4,5]:p===1?[...shuffle(r,[0,1,2,3]).slice(0,3).sort(),6,4,5]:[...choose(r,[[0,3],[1,2]]),6,4,5,5];
 function good(ids){const s=ids.map(i=>i%4);return new Set(ids).size===ids.length&&new Set(s).size===4&&s.filter(i=>i>=2).length>=Math.floor(ids.length/2)&&s.filter(i=>i%2).length>=Math.floor(ids.length/2)}
 let ids=null;for(let i=0;i<100&&!ids;i++){const a=groups.map(g=>g*4+Math.floor(r()*4));if(good(a))ids=a}
 if(!ids){let n=0;const search=(a=[])=>{if(a.length===groups.length){if(good(a)&&r()<1/++n)ids=a;return}for(let s=0;s<4;s++)search([...a,groups[a.length]*4+s])};search()}
 if(!ids)throw Error('no exam ID plan');
 const seq=ids.map(slot),m=seq.filter(s=>kind(s.id)==='M'),d=seq.filter(s=>kind(s.id)==='D'),neg=seq.find(s=>kind(s.id)==='N');
 let nc=p===2?3:2;if(p===2&&r()<.5){neg.constantFirst=true;nc--}
 const first=choose(r,m),second=choose(r,d);first.constantFirst=second.constantFirst=true;if(nc===3)choose(r,[...m,...d].filter(s=>s!==first&&s!==second)).constantFirst=true;
 const forms=shuffle(r,p===0?[0,choose(r,[1,2])]:p===1?[choose(r,[1,2]),3]:[1,2,3]);d.forEach((s,i)=>s.form=forms[i]);
 return [...shuffle(r,m),neg,...shuffle(r,d)]
}
const integer=n=>({kind:'integer',digits:String(Math.abs(n))}),variable=v=>({kind:'variable',name:v}),unary=child=>({kind:'unary',op:'-',child}),paren=child=>({kind:'group',child}),bin=(op,left,right,style)=>({kind:'binary',op,left,right,...(op==='*'?{multiplicationStyle:style}: {})});
function term(n,v){const node=v?(Math.abs(n)===1?variable(v):bin('*',integer(n),variable(v),'implicit')):integer(n);return n<0?unary(node):node}
function question(s,c,num){
 const [k,a,b]=signed(s.id,c),v=s.letter,g=group(s.id),first=s.constantFirst?b:a,second=s.constantFirst?a:b;
 const inside=paren(bin(second<0?'-':'+',term(first,s.constantFirst?null:v),term(Math.abs(second),s.constantFirst?v:null)));
 const outer=k<0?paren(unary(integer(k))):integer(k);
 const expression=g<2?bin('*',outer,inside,'implicit'):g<4?bin('*',inside,outer,'explicit'):g<6?bin('/',inside,outer):unary(inside);
 return{type:'linear',number:num,id:String(s.id),variable:v,expression,answer:{variable:v,coefficient:g===4||g===5?rat(a,k):[a*k,1],constant:g===4||g===5?rat(b,k):[b*k,1]},attrs:{}}
}
function decode(q){
 if(q?.type!=='linear')throw Error('not linear');
 const x=q.expression;
 const int=a=>{if(a?.kind!=='integer'||!/^[1-9][0-9]*$/.test(a.digits))throw Error('int');return Number(a.digits)};
 function sign(a){let n=1;if(a?.kind==='group')a=a.child;if(a?.kind==='unary'&&a.op==='-'){n=-1;a=a.child}return[a,n]}
 function side(a){const [node,s]=sign(a);return s*int(node)}
 function inner(a){const [n,s]=sign(a);if(n?.kind==='variable'&&n.name===q.variable)return{a:s};if(n?.kind==='binary'&&n.op==='*'&&n.right?.kind==='variable'&&n.right.name===q.variable)return{a:s*int(n.left)};return{b:s*int(n)}}
 let k,op,t;
 if(x?.kind==='unary'&&x.op==='-'&&x.child?.kind==='group'){k=-1;op='N';t=x.child.child}
 else if(x?.kind==='binary'&&['*','/'].includes(x.op)){op=x.op==='*'?'M':'D';if(x.left?.kind==='group'&&x.left.child?.kind==='binary'&&['+','-'].includes(x.left.child.op)){t=x.left.child;k=side(x.right)}else if(op==='M'&&x.right?.kind==='group'){t=x.right.child;k=side(x.left)}else throw Error('shape')}
 else throw Error('shape');
 if(t?.kind!=='binary'||!['+','-'].includes(t.op))throw Error('inside');
 const l=inner(t.left),r=inner(t.right);if(('a'in l)===('a'in r))throw Error('two terms');
 const sk=t.op==='-'?-1:1,a='a'in l?l.a:r.a*sk,b='b'in l?l.b:r.b*sk;
 return JSON.stringify([op,k,a,b])
}
function getQuestionIdentity(q){return decode(q)}
// Display-only projection: remove unnecessary grouping around a negative
// scalar immediately before an implicit multiplication of a parenthesized sum.
// Do not mutate source AST, generator, identity, saved data, or judgment.
function questionDisplayExpression(q){
 const x=q.expression,left=x?.left,sign=left?.child,scalar=sign?.child;
 const scalarNumber=scalar?.kind==='integer'||scalar?.kind==='decimal'||(scalar?.kind==='fraction'&&scalar.numerator?.kind==='integer'&&scalar.denominator?.kind==='integer');
 return x?.kind==='binary'&&x.op==='*'&&x.multiplicationStyle==='implicit'&&x.right?.kind==='group'&&left?.kind==='group'&&sign?.kind==='unary'&&sign.op==='-'&&scalarNumber?{...x,left:sign}:x;
}
function getQuestionLabel(q){return linear.label(questionDisplayExpression(q))}
function getQuestionMathList(q){return linear.toMathList(questionDisplayExpression(q))}
function getCandidates(p,s){const k=kind(s.id);return k==='D'?p.D.get(s.attr)||[]:p[k]}
function solveAttrs(p,slots,forbid,targetP,targetR,minR,r){
 const cs=slots.map(s=>[...p.D.entries()].filter(([t,a])=>Math.floor(t/9)===s.form&&a.some(c=>!forbid.has(key(s.id,c)))).map(([t])=>t));
 if(cs.some(a=>!a.length))return false;
 // DP state contains exact reachable proper/reduction totals. Each bit index
 // represents total reductions (0–48); BigInt avoids truncating high bits.
 const dp=Array(cs.length+1);dp[cs.length]=new Map([[0,1n]]);
 for(let i=cs.length-1;i>=0;i--){const d=new Map;for(const t of cs[i]){let p=Math.floor(t%9/3),r=t%3;for(const [v,m] of dp[i+1])d.set(p+v,(d.get(p+v)||0n)|(m<<BigInt(r)))}dp[i]=d}
 const mask=dp[0].get(targetP)||0n,rs=[];for(let i=minR;i<=2*slots.length;i++)if(mask&(1n<<BigInt(i)))rs.push(i);
 if(!rs.length)return false;
 let q=targetP,v=targetR===null?choose(r,rs):choose(r,rs.filter(x=>Math.abs(x-targetR)===Math.min(...rs.map(t=>Math.abs(t-targetR)))));
 for(let i=0;i<slots.length;i++){const viable=cs[i].filter(t=>{const p=Math.floor(t%9/3),a=t%3;return p<=q&&a<=v&&((dp[i+1].get(q-p)||0n)&(1n<<BigInt(v-a)))!==0n});if(!viable.length)return false;const t=choose(r,viable);slots[i].attr=t;q-=Math.floor(t%9/3);v-=t%3}
 return q===0&&v===0
}
function proofShortage(p,practice,phase,blocked){
 const available=new Map,forms=new Map,ops=new Map;
 function bump(m,k,v){if(!m.has(k))m.set(k,new Set);m.get(k).add(v)}
 for(let id=0;id<28;id++){const op=kind(id),cells=op==='D'?[...p.D]:[[0,p[op]]];for(const [t,arr]of cells)for(const c of arr){const y=key(id,c);if(blocked.has(y))continue;const [k,a,b]=signed(id,c),s=k<0?-1:1; bump(available,[op,s,Math.sign(a),Math.sign(b)].join(':'),y);bump(ops,op,y);if(op==='D'){bump(forms,[s,Math.floor(t/9)].join(':'),y);bump(forms,[s].join(':'),y)}}}
 const deficits=[],test=(scope,required,values)=>{let n=values?.size||0;if(n<required)deficits.push({scope,required,available:n})};
 if(practice){for(const [op,signs,rows,m]of [['M',[1,-1],MR[phase],2],['D',[1,-1],DR[phase],1],['N',[-1],[1,1,1,1],1]])for(const s of signs)rows.forEach((n,j)=>{const a=[op,s,j>=2?-1:1,j%2?-1:1].join(':');test(a,m*n,available.get(a))});
 for(const s of [1,-1])FORMS[phase].forEach((n,f)=>test('D:'+s+':'+f,n/2,forms.get(s+':'+f)))}
 else{['M','D','N'].forEach((x,i)=>test(x,[[5,2,1],[3,2,1],[2,3,1]][phase][i],ops.get(x)));test('D:+',1,forms.get('1'));test('D:-',phase===2?2:1,forms.get('-1'))}
 return deficits.length>0
}
function select(p,seq,forbid,opt,r,caps,full){
 const used=new Set,chosen=new Map,freq=[new Map,new Map,new Map],outerN=seq.filter(s=>kind(s.id)!=='N').length,weights=[(caps[0]-1)*seq.length*seq.length,caps[1]*outerN*outerN,caps[2]*outerN*outerN];
 // Most constrained slots first; preserves approved order on reconstruction.
 const slots=shuffle(r,seq).sort((a,b)=>getCandidates(p,a).length-getCandidates(p,b).length);
 for(const s of slots){
  const a=getCandidates(p,s);let best=null,score=Infinity;
  const accept=c=>{const k=key(s.id,c);if(used.has(k)||forbid.has(k))return;let v=0;if(opt)for(let j=kind(s.id)==='N'?1:0;j<3;j++)v+=(2*(freq[j].get(c[j])||0)+1)*weights[j];if(v<score){score=v;best=c}};
  if(!full)for(let j=0;j<Math.min(32,a.length);j++)accept(choose(r,a));
  if(!best)for(const c of shuffle(r,a)){accept(c);if(best&&!opt)break}
  if(!best)return null;
  const k=key(s.id,best);used.add(k);chosen.set(s,best);for(let j=kind(s.id)==='N'?1:0;j<3;j++)freq[j].set(best[j],(freq[j].get(best[j])||0)+1)
 }
 return seq.map(s=>[s,chosen.get(s)])
}
function generate(r){
 const err=engine.requestError(r,metadata);if(err)return{ok:false,code:err};
 const practice=r.mode==='practice',ph=practice?r.phase-1:metadata.examConfig.phases.indexOf(r.phase),rng=engine.rngFor(r.seed),caps=CAPS[practice?ph:ph+5],p=prepare(caps),history=new Set;
 try{for(const q of r.previous)history.add(decode(q))}catch{return{ok:false,code:'INVALID_REQUEST'}}
 const targetP=practice?PROPER[ph]:ph===0?Number(engine.rngFor(r.seed+':proper')()<.7):1,targetR=practice?REDUCE[ph]:null,minR=practice?0:[0,2,3][ph];
 let picked=null,proven=false;
 for(let pass=0;pass<3&&!picked;pass++){
  if(pass===2){if(!history.size||!(proven=proofShortage(p,practice,ph,history)))break}
  const forbid=pass===2?new Set():history,attempts=pass===0?32:8;
  for(let i=0;i<attempts&&!picked;i++){
   const seq=practice?practiceSlots(ph,rng):examSlots(ph,rng),ds=seq.filter(s=>kind(s.id)==='D');
   if(!solveAttrs(p,ds,forbid,targetP,targetR,minR,rng)&&!( !practice&&ph===0&&solveAttrs(p,ds,forbid,1-targetP,targetR,minR,rng)))continue;
   picked=select(p,seq,forbid,true,rng,caps,pass!==0)
  }
 }
 if(!picked)return{ok:false,code:proofShortage(p,practice,ph,new Set())?'EXHAUSTED_PROVEN':'SEARCH_LIMIT_UNPROVEN'};
 let properCount=0,reduceCount=0,fractionCount=0;
 for(const [s]of picked)if(kind(s.id)==='D'){const t=s.attr;properCount+=Math.floor(t%9/3);reduceCount+=t%3;const f=Math.floor(t/9);fractionCount+=Number(f&1)+Number(!!(f&2))}
 const start=practice?ph*100:0;
 return{material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:VERSION,problemSetId:SET,questions:picked.map(([s,c],i)=>question(s,c,start+i+1)),plan:{properCount,reduceCount,fractionCount}}
}
return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel,getQuestionMathList})
}
if(typeof module==='object'&&module.exports)module.exports=make122202Generator;
/* 122202 formal independent validator. No generator or judge dependency. */
function make122202Validator(){
'use strict';
const phaseNames=['early','middle','late'],letters=['x','a','y','b'];
const practiceLimits=[[5,9,9,45,9,5],[9,9,12,81,12,9],[9,12,16,99,16,9],[9,16,20,99,20,9],[9,20,24,99,24,9]];
const examLimits=[[5,9,9,45,9,5],[9,12,12,81,12,9],[9,16,20,99,20,9]];
const multCounts=[[4,4,4,4],[3,4,4,4],[3,3,4,4],[3,3,3,4],[2,3,3,4]];
const divCounts=[[4,4,4,4],[4,4,5,5],[4,5,5,6],[4,5,6,7],[5,6,6,7]];
const formEach=[[10,2,2,2],[10,3,3,2],[10,3,3,4],[9,4,4,5],[8,5,5,6]];
const proper=[11,12,14,14,13],frac=[16,20,28,36,44],reduceGoals=[6,10,17,25,35],letterCounts=[[100,0,0,0],[70,30,0,0],[50,30,20,0],[40,30,20,10],[25,25,25,25]],firstCounts=[82,70,60,50,50];
const blocks=[null,[[12,7,1],[12,7,1],[12,7,1],[12,7,1],[12,8,0]],[[11,8,1],[11,8,1],[11,8,1],[11,8,1],[12,8,0]],[[10,9,1],[10,9,1],[10,9,1],[10,9,1],[12,8,0]],[[10,9,1],[10,9,1],[9,10,1],[9,10,1],[10,10,0]]];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),shape=(o,ks)=>obj(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean),eq=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]),sum=a=>a.reduce((x,y)=>x+y,0),counts=(a,f,n)=>Array.from({length:n},(_,i)=>a.filter(x=>f(x)===i).length),abs=x=>x<0n?-x:x,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a},reduce=(n,d=1n)=>{if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]};
function need(ok,code,msg){if(!ok)throw Object.assign(Error(msg),{code})}
function digit(x){need(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'RAW-INTEGER','nonzero integer source');return BigInt(x.digits)}
function negative(x){if(x?.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','RAW-SIGN','only unary minus');return [x.child,-1n]}return[x,1n]}
function scalar(a){if(a?.kind==='group'){need(shape(a,['kind','child']),'RAW-GROUP','scalar group');a=a.child;need(a?.kind==='unary','RAW-GROUP','unnecessary scalar group')}const[x,s]=negative(a);return s*digit(x)}
function term(a,v){
 const[x,s]=negative(a),isVar=q=>shape(q,['kind','name'])&&q.kind==='variable'&&q.name===v;
 if(isVar(x))return ['M',s];
 if(x?.kind==='binary'){need(shape(x,['kind','op','multiplicationStyle','left','right'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&isVar(x.right),'RAW-MONOMIAL','coefficient then single letter');const c=scalar(x.left);need(abs(c)>1n&&!(s<0n&&c<0n),'RAW-MONOMIAL','omit coefficient one, no double sign');return['M',s*c]}
 return ['N',s*digit(x)]
}
function group(x,v){
 need(shape(x,['kind','child'])&&x.kind==='group','RAW-GROUP','one two-term group');const t=x.child;
 need(shape(t,['kind','op','left','right'])&&t.kind==='binary'&&['+','-'].includes(t.op),'RAW-GROUP','two-term plus/minus');
 const l=term(t.left,v),r=term(t.right,v);need(l[0]!==r[0],'RAW-GROUP','exactly one M and N');
 // A signed right raw term is unnecessary in source formula, but preserve its exact effective sign if present.
 const rv=r[1]*(t.op==='-'?-1n:1n);return l[0]==='M'?{a:l[1],b:rv,first:0}:{a:rv,b:l[1],first:1}
}
function classify(q,num,limits){
 need(obj(q)&&q.type==='linear'&&q.number===num&&letters.includes(q.variable)&&typeof q.id==='string'&&/^(?:[0-9]|1[0-9]|2[0-7])$/.test(q.id),'QUESTION','question envelope');
 const x=q.expression;let k,c,g;
 if(x?.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','RAW-FORM','negative group');k=-1n;c=6;g=group(x.child,q.variable)}
 else{
  need(obj(x)&&x.kind==='binary'&&['*','/'].includes(x.op)&&(shape(x,['kind','op','left','right'])||(x.op==='*'&&shape(x,['kind','op','left','right','multiplicationStyle'])&&['explicit','implicit'].includes(x.multiplicationStyle))),'RAW-FORM','source operation');
  if(x.op==='/'){g=group(x.left,q.variable);k=scalar(x.right);c=k>0n?4:5}
  else {let leftGroup=x.left?.kind==='group'&&x.left.child?.kind==='binary';if(leftGroup){g=group(x.left,q.variable);k=scalar(x.right);c=k>0n?2:3}else{g=group(x.right,q.variable);k=scalar(x.left);c=k>0n?0:1}}
 }
 const {a,b,first}=g,sg=(a<0n?2:0)+(b<0n?1:0),id=c*4+sg,op=c<4?0:c<6?1:2;
 need(String(id)===q.id,'ID','signed raw classification disagrees');
 need((c===6?k===-1n:abs(k)>=2n&&abs(k)<=BigInt(limits[0]))&&abs(a)<=BigInt(limits[1])&&abs(b)<=BigInt(limits[2]),'RAW-RANGE','outer/inner bounds');
 const aa=op===1?reduce(a,k):reduce(a*k),bb=op===1?reduce(b,k):reduce(b*k),answers=[aa,bb];
 for(const[n,d]of answers)need(d===1n?abs(n)<=BigInt(limits[3]):abs(n)<=BigInt(limits[4])&&d<=BigInt(limits[5]),'ANSWER-RANGE','reduced result limits');
 const ar=q.answer,exact=(x,y)=>dense(x)&&x.length===2&&x.every(Number.isSafeInteger)&&BigInt(x[0])===y[0]&&BigInt(x[1])===y[1];
 need(shape(ar,['variable','coefficient','constant'])&&ar.variable===q.variable&&exact(ar.coefficient,aa)&&exact(ar.constant,bb),'ANSWER','independent rational answer');
 const fractionCount=answers.filter(z=>z[1]>1n).length,properCount=answers.filter(z=>z[1]>1n&&abs(z[0])<z[1]).length,reductionCount=op===1?Number(aa[1]>1n&&gcd(a,k)>1n)+Number(bb[1]>1n&&gcd(b,k)>1n):0;
 const answerForm=Number(aa[1]>1n)+2*Number(bb[1]>1n),key=JSON.stringify([['M','D','N'][op],Number(k),Number(a),Number(b)]);
 const row={id,category:c,op,sg,letter:letters.indexOf(q.variable),first,answerForm,properCount,reductionCount,fractionCount,key,outer:Number(k),coefficient:Number(a),constant:Number(b)};
 checkAttrs(q.attrs,row);
 return row;
}
// Attribute and plan schemas are checked separately from the independent mathematical decisions.
function checkAttrs(attrs,r){need(shape(attrs,[]),'ATTR','empty material-specific attrs')}
function checkPlan(plan,rows){need(shape(plan,['properCount','reduceCount','fractionCount'])&&Object.values(plan).every(Number.isSafeInteger)&&plan.properCount===sum(rows.map(x=>x.properCount))&&plan.reduceCount===sum(rows.map(x=>x.reductionCount))&&plan.fractionCount===sum(rows.map(x=>x.fractionCount)),'PLAN','independently recomputed noninteger fraction counts')}
function checkPractice(rows,s,check){
 const i=s-1,expected=[...Array.from({length:4},()=>multCounts[i]).flat(),...Array.from({length:2},()=>divCounts[i]).flat(),1,1,1,1];
 check(eq(counts(rows,x=>x.id,28),expected),'P-ID','stage 28-ID quotas');
 check(eq(counts(rows,x=>x.letter,4),letterCounts[i]),'P-LETTER','letters');
 check(rows.filter(x=>x.first===0).length===firstCounts[i],'P-FIRST','inner order quota');
 for(let c=4;c<=5;c++)check(eq(counts(rows.filter(x=>x.category===c),x=>x.answerForm,4),formEach[i]),'P-DIV-FORM','division format by divisor sign');
 check(sum(rows.map(x=>x.properCount))===proper[i]&&sum(rows.map(x=>x.fractionCount))===frac[i],'P-FRACTION','proper/improper counts');
 if(s===1){
  for(let c=0;c<6;c++){const block=rows.slice(c*10,c*10+10);check(block.every(x=>x.category===c)&&eq(counts(block.slice(0,6),x=>x.sg,4),[3,3,0,0])&&eq(counts(block.slice(6),x=>x.sg,4),[0,0,2,2]),'P-S1-BLOCK','S1 classification and sign order')}
  check(eq(counts(rows.slice(60,64),x=>x.id-24,4),[1,1,1,1])&&rows.slice(0,64).every(x=>x.first===0),'P-S1-BLOCK','negative group and first item');
  for(let j=64;j<100;j+=12)check(eq(counts(rows.slice(j,j+12),x=>x.category,7),[2,2,2,2,2,2,0]),'P-S1-MIX','mixed twelve');
  for(let c=4;c<=5;c++){check(eq(counts(rows.slice(0,60).filter(x=>x.category===c),x=>x.answerForm,4),[7,1,1,1]),'P-S1-DIV','basic forms');check(eq(counts(rows.slice(64).filter(x=>x.category===c),x=>x.answerForm,4),[3,1,1,1]),'P-S1-DIV','mixed forms')}
 }else{
  const got=Array.from({length:5},(_,j)=>counts(rows.slice(j*20,j*20+20),x=>x.op,3).join(',')).sort();
  check(eq(got,blocks[i].map(x=>x.join(',')).sort()),'P-BLOCK','20-question operation multi-set');
 }
}
function checkExam(rows,p,check){
 const n=phaseNames.indexOf(p),m=[5,3,2][n],d=[2,2,3][n],cd=counts(rows,x=>x.category,7),forms=counts(rows.filter(x=>x.op===1),x=>x.answerForm,4);
 check(rows.slice(0,m).every(x=>x.op===0)&&rows[m]?.op===2&&rows.slice(m+1).length===d&&rows.slice(m+1).every(x=>x.op===1),'E-ORDER','M→N→Q');
 check(new Set(rows.map(x=>x.id)).size===rows.length,'E-ID','unique IDs');
 const mult=cd.slice(0,4);
 check(n===0?eq(mult,[1,2,1,1])||eq(mult,[1,1,1,2]):n===1?mult.every(x=>x===0||x===1)&&sum(mult)===3:eq(mult,[1,0,0,1])||eq(mult,[0,1,1,0]),'E-MULT','allowed classification allocation');
 check(cd[4]===1&&cd[5]===(n===2?2:1)&&cd[6]===1,'E-DIV','divisor sign and negative group');
 check(counts(rows,x=>x.sg,4).every(x=>x>0)&&rows.filter(x=>x.coefficient<0).length>=[4,3,3][n]&&rows.filter(x=>x.constant<0).length>=[4,3,3][n],'E-SIGN','four signs, minimum negatives');
 check(rows.every(x=>x.letter===0)&&rows.filter(x=>x.first===0).length===[6,4,3][n]&&rows.some(x=>x.op===0&&x.first===1)&&rows.some(x=>x.op===1&&x.first===1)&&(n===2||rows[m].first===0),'E-FIRST','letters and inner order');
 check(n===0?forms[0]===1&&forms[1]+forms[2]===1&&forms[3]===0:n===1?forms[0]===0&&forms[1]+forms[2]===1&&forms[3]===1:eq(forms,[0,1,1,1]),'E-FORM','exact division fractions');
 const fc=sum(rows.map(x=>x.fractionCount)),pc=sum(rows.map(x=>x.properCount)),rc=sum(rows.map(x=>x.reductionCount));
 check(fc===[1,3,4][n]&&(n===0||pc===1)&&rc>=[0,2,3][n],'E-FRACTION','proper and necessary reduction');
 check(n===0||[4,5].every(c=>rows.some(x=>x.category===c&&x.fractionCount>0)),'E-DIV-SIGN','both divisor signs fractional');
}
function validate(r,set){
 const errors=[],check=(ok,code,detail)=>{if(!ok)errors.push({code,detail})};
 try{
  need(obj(r)&&r.material==='122202'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request');
  const {mode,phase:p}=r,practice=mode==='practice',i=practice?p-1:phaseNames.indexOf(p);
  need(practice?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&i>=0,'ENVELOPE','mode/phase');
  const n=practice?100:i===0?8:6;
  need(r.count===n&&dense(r.previous)&&(practice?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','history size');
  need(!practice||r.seed===['mathlab','122202',1,p,'practice'].join(':'),'SEED','canonical practice seed');
  need(obj(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122202-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate');
  const rows=set.questions.map((q,j)=>classify(q,j+1+(practice?100*i:0),(practice?practiceLimits:examLimits)[i]));
  const old=[],uniq=(a,code)=>{check(new Set(a.map(x=>x.key)).size===a.length,code,'mathematical duplicate in same set')};
  if(practice){for(let j=0;j<i;j++){const prior=r.previous.slice(j*100,j*100+100).map((q,k)=>classify(q,j*100+k+1,practiceLimits[j]));checkPractice(prior,j+1,check);uniq(prior,'P-HISTORY-DUP');old.push(...prior)}checkPractice(rows,p,check);uniq(rows,'P-DUP')}
  else{if(r.previous.length){const prior=r.previous.map((q,j)=>classify(q,j+1,examLimits[i]));checkExam(prior,p,check);uniq(prior,'E-HISTORY-DUP');old.push(...prior)}checkExam(rows,p,check);uniq(rows,'E-DUP')}
  checkPlan(set.plan,rows);
  const properCount=sum(rows.map(x=>x.properCount)),reductionCount=sum(rows.map(x=>x.reductionCount)),fractionCount=sum(rows.map(x=>x.fractionCount));
  const oldKeys=new Set(old.map(x=>x.key)),freq={outer:{},coefficient:{},constant:{}};
  for(const row of rows)for(const k of Object.keys(freq)){if(k==='outer'&&row.op===2)continue;const key=Math.abs(row[k]);freq[k][key]=(freq[k][key]||0)+1}
  const metrics={properCount,reductionCount,fractionCount,previousOverlap:rows.filter(x=>oldKeys.has(x.key)).length,reduceGoal:practice?reduceGoals[i]:null,properGoal:practice?proper[i]:i===0?.7:1,frequency:Object.fromEntries(Object.entries(freq).map(([k,c])=>[k,{counts:c,squaredSum:sum(Object.values(c).map(x=>x*x))}]))};
  return{ok:errors.length===0,errors,metrics};
 }catch(e){errors.push({code:e.code||'QUESTION',detail:String(e.message)});return{ok:false,errors}}
}
return Object.freeze({validate});
}
if(typeof module==='object'&&module.exports)module.exports=make122202Validator;
/* 122202 formal education judgement; source values parsed independently from
 * typed raw AST. Does not generate questions or alter shared engine/storage. */
function make122202Judgment(linear){
'use strict';
const abs=n=>n<0n?-n:n,gcd=(a,b)=>b?gcd(b,a%b):abs(a),rat=(n,d=1n)=>{if(!d)throw Error('zero');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]},eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const grp=x=>x?.kind==='group',bin=(x,op)=>x?.kind==='binary'&&x.op===op;
const integer=x=>x?.kind==='integer'&&/^(?:0|[1-9][0-9]*)$/.test(x.digits)?BigInt(x.digits):null;
function signedInt(x){if(grp(x))x=x.child;if(x?.kind==='unary'&&x.op==='-'){const n=integer(x.child);if(n!==null)return -n}return integer(x)}
function signedMono(x,v){
 let sign=1n;if(x?.kind==='unary'&&x.op==='-'){sign=-1n;x=x.child}
 if(x?.kind==='variable'&&x.name===v)return sign;
 if(bin(x,'*')&&x.multiplicationStyle==='implicit'&&x.right?.kind==='variable'&&x.right.name===v){const n=signedInt(x.left);if(n!==null)return sign*n}
 return null;
}
function source(q){
 let x=q.expression,k,kind,inner,left=true;
 if(x?.kind==='unary'&&x.op==='-'&&grp(x.child)){kind='neg';k=-1n;inner=x.child.child}
 else if(bin(x,'*')||bin(x,'/')){
  kind=x.op==='*'?'mul':'div';left=!grp(x.left)||grp(x.left)&&signedInt(x.left)!==null;
  if(kind==='div')left=false;
  const g=left?x.right:x.left,o=left?x.left:x.right;
  if(!grp(g))throw Error('group');k=signedInt(o);inner=g.child;
 }else throw Error('source');
 if(k===null||k===0n||!['+','-'].includes(inner?.op)||inner.kind!=='binary')throw Error('source');
 const a1=signedMono(inner.left,q.variable),a2=signedMono(inner.right,q.variable);
 if((a1===null)===(a2===null))throw Error('mono and constant');
 const monoFirst=a1!==null,sgn=inner.op==='-'?-1n:1n;
 const a=monoFirst?a1:sgn*a2,b=monoFirst?sgn*signedInt(inner.right):signedInt(inner.left);
 if(!a||!b)throw Error('nonzero');
 const coef=kind==='div'?rat(a,k):rat(a*k),constant=kind==='div'?rat(b,k):rat(b*k);
 if(!eq(coef,q.answer.coefficient.map(BigInt))||!eq(constant,q.answer.constant.map(BigInt)))throw Error('answer');
 return {kind,k,a,b,v:q.variable,left,monoFirst,coef,constant};
}
const term=(n,v)=>v?(abs(n)===1n?v:String(abs(n))+v):String(abs(n));
const parenSigned=n=>n<0n?'('+String(n)+')':String(n);
const rawFrac=(n,d)=>'('+String(n)+')/('+String(d)+')';
const orders=s=>s.monoFirst?['MN']:['NM','MN'];
const pair=(s,order)=>order==='MN'?[[s.a,s.v,s.coef],[s.b,'',s.constant]]:[[s.b,'',s.constant],[s.a,s.v,s.coef]];
function standardTerm(r,v){
 const [n,d]=r,body=d===1n?term(n,v):rawFrac(abs(n),d)+v;return {sign:n<0n?-1:1,body};
}
function combine(t,u){return (t.sign<0?'-':'')+t.body+(u.sign<0?'-':'+')+u.body}
function forms(s,order){return pair(s,order).map(([,v,r])=>standardTerm(r,v))}
function standard(s,order){return combine(...forms(s,order))}
const key=(text,v)=>JSON.stringify(linear.parseInput(text,v));
function add(map,text,s,details){try{map.set(key(text,s.v),{text,...details})}catch{}}
function distributed(s,n,v){
 const other=parenSigned(s.k),m=term(n,v),rawNeg='(-'+m+')';
 const join=a=>s.kind==='div'?a+'÷'+other:s.left?other+'×'+a:a+'×'+other;
 const reps=[{sign:n<0n?-1:1,body:join(m)}];
 if(n<0n)reps.push({sign:1,body:join(rawNeg)});
 return reps;
}
function fractions(s,n,v,r){
 // First pathway: exact original divisor and numerator, minus either at
 // expression level or inside signed numerator as in the approved examples.
 const out=[{sign:n<0n?-1:1,body:rawFrac(abs(n),s.k)+v,score:[1,Number(abs(s.k))]}];
 if(n<0n)out.push({sign:1,body:rawFrac(n,s.k)+v,score:[1,Number(abs(s.k))]});
 // Second pathway: process the sign outside positive-denominator fractions.
 // A proper reduction divides numerator and denominator by the same divisor.
 const g=gcd(n,s.k);
 for(let d=1n;d<=g;d++)if(g%d===0n){
  const den=abs(s.k)/d;
  out.push({sign:r[0]<0n?-1:1,body:rawFrac(abs(n)/d,den)+v,score:[0,Number(den)]});
 }
 if(r[1]===1n)out.push({...standardTerm(r,v),score:[0,0]});
 return out;
}
function maps(s,preferredMN,native=false){
 const step1=new Map,step2=new Map,final=new Map;
 for(const order of orders(s)){
  const p=pair(s,order),canIntermediate=!(preferredMN&&order==='NM');
  add(final,standard(s,order),s,{order,stage:3});
  if(canIntermediate){for(const t of distributed(s,p[0][0],p[0][1]))for(const u of distributed(s,p[1][0],p[1][1]))add(step1,combine(t,u),s,{order,stage:1});
   if(s.kind==='neg')add(step1,standard(s,order),s,{order,stage:1});
   if(s.kind==='div')for(const t of fractions(s,...p[0]))for(const u of fractions(s,...p[1])){
    if(t.score[1]===0&&u.score[1]===0)continue; // both integers require fractionization
    const score=order==='MN'?[t.score,u.score]:[u.score,t.score];
    add(step2,combine(t,u),s,{order,stage:2,score});
   }
  }
 }
 // PROPOSAL ONLY: retain every old accepted stage-1 form. For a negative
 // left multiplier, also permit omitting only its leading unnecessary pair
 // of parentheses. No other factor, placement, stage, or term-order changes.
 if(native&&(s.kind==='mul'||s.kind==='neg')&&s.left&&s.k<0n){
  const prefix=parenSigned(s.k)+'×';
  for(const v of [...step1.values()])if(v.text.startsWith(prefix))
   add(step1,String(s.k)+'×'+v.text.slice(prefix.length),s,{order:v.order,stage:v.stage});
 }
 return {step1,step2,final};
}
const correct=(stage,answerStage)=>({result:'correct',stage,...(answerStage===undefined?{}:{answerStage})});
const intermediate=stage=>({result:'intermediate',stage});
const wrong=reason=>({result:'incorrect',stage:null,reason});
const pending=()=>({result:'pending',stage:null,reason:'requiredStep'});
function walk(n,p){return !!n&&(p(n)||['child','left','right','numerator','denominator'].some(k=>walk(n[k],p)))}
function reasonFor(text,s,x){
 if(/^\s*\+/.test(text))return'leadingPlus';
 if(walk(x,n=>bin(n,'*')&&n.multiplicationStyle==='implicit'&&n.right?.kind==='variable'&&signedInt(n.left)!==null&&abs(signedInt(n.left))===1n))return'coefficientOne';
 if(walk(x,n=>n.kind==='decimal')||/\d\s+\d/.test(text))return'fractionOrInteger';
 if(walk(x,n=>n.kind==='fraction'&&walk(n.numerator,z=>z.kind==='variable')))return'variableInNumerator';
 if(walk(x,n=>n.kind==='fraction'&&signedInt(n.denominator)===1n))return'denominatorOne';
 if(walk(x,n=>n.kind==='fraction'&&[n.numerator,n.denominator].some(y=>{const z=signedInt(y);return z!==null&&z<0n})))return'fractionSign';
 if(walk(x,n=>n.kind==='fraction'&&signedInt(n.numerator)!==null&&signedInt(n.denominator)!==null&&gcd(signedInt(n.numerator),signedInt(n.denominator))>1n))return'unreduced';
 if(walk(x,n=>grp(n))||/[+\-]\([+-]/.test(text))return'unnecessaryParentheses';
 if(s.monoFirst&&bin(x,x.op)&&['+','-'].includes(x.op)&&!walk(x.left,n=>n.kind==='variable'))return'termOrder';
 return'format';
}
const formatMessages={leadingPlus:'式の先頭の＋は省略しよう。',coefficientOne:'文字の係数が1、−1のときの書き方を確認しよう。',fractionOrInteger:'整数または分数で表そう。',variableInNumerator:'分数を文字の係数として表そう。',denominatorOne:'整数で表そう。',fractionSign:'負の符号は分数の前に書こう。',unreduced:'分数を約分しよう。',unnecessaryParentheses:'括弧を使わずに表そう。',termOrder:'文字項を先に書こう。',nonProgress:'次の計算に進もう。',format:'式の書き方を確認しよう。'};
function commented(ctx,r){if(r.result!=='incorrect'||r.reason==='mathMismatch'||r.reason==='invalidQuestion')return r;return {...r,feedback:{kind:'notation',...(ctx.mode==='practice'?{practiceMessage:formatMessages[r.reason]||formatMessages.format}:{})}}}
function prior(s,ctx,native=false){
 let last=null,usedMN=false;
 const all=maps(s,false,native);
 for(const t of ctx.acceptedSteps||[]){try{
  const k=key(t,s.v);const p=all.step2.get(k)||all.step1.get(k);
  if(p){last=p;if(p.order==='MN')usedMN=true}
 }catch{}}
 return {last,usedMN};
}
function less(next,old){
 const weight=x=>x[0]*1000+x[1],a=next.map(weight),b=old.map(weight);
 return a.every((n,i)=>n<=b[i])&&a.some((n,i)=>n<b[i]);
}
function classifyInput(ctx,native=false){
 if(typeof ctx.input!=='string'||!ctx.input.trim())return{result:'ignored',stage:null,reason:'empty'};
 try{
  const q=ctx.question,s=source(q);
  if(!linear.validateQuestion(q))return wrong('invalidQuestion');
  const x=linear.parseInput(ctx.input,s.v),e=linear.evaluateExact(x,s.v);
  if(!eq(e.coefficient,s.coef)||!eq(e.constant,s.constant))return wrong('mathMismatch');
  const p=prior(s,ctx,native),m=maps(s,p.usedMN,native),k=JSON.stringify(x),f=m.final.get(k),one=m.step1.get(k),two=m.step2.get(k);
  const needed=s.kind==='div'?2:1,reach=ctx.reachedStage||0,force=ctx.mode==='practice'?ctx.forceTarget:null,required=ctx.mode==='practice'&&ctx.roundNumber===1?needed:0;
  const must=Number.isInteger(force)?Math.max(required,force):required;
  const step=two||one;
  // If a mathematically valid STANDARD final is itself an approved necessary
  // intermediate, return the explicit stage witness on the one manual judge.
  if(f){
   if(reach>=must)return correct(needed+1);
   if(step&&step.stage===needed&&step.stage>=must)return correct(needed+1,step.stage);
   return pending();
  }
  if(!step)return wrong(reasonFor(ctx.input,s,x));
  if(force==='final'||step.stage<reach)return wrong('nonProgress');
  if(step.stage===reach){if(step.stage!==2||!p.last||p.last.stage!==2||!less(step.score,p.last.score))return wrong('nonProgress')}
  return intermediate(step.stage);
 }catch(error){return wrong('format')}
}
function judgeInput(ctx){return commented(ctx,classifyInput(ctx,false))}
 // Native engine requests only. Direct source-delegation remains on the
 // prior judgment contract and cannot inherit this notation proposal.
 function judgeNativeInput(ctx){return commented(ctx,classifyInput(ctx,true))}
function requiredStage(ctx){const s=source(ctx.question);return s.kind==='div'?2:1}
function model(ctx,target,native=false){
 const s=source(ctx.question),m=maps(s,prior(s,ctx,native).usedMN,native);
 if(target==='final')return standard(s,'MN');
 const pool=target===2?m.step2:m.step1;
 // PROPOSAL ONLY: direct-factor standard, without parentheses on the
 // leading negative multiplier; later negative factors remain grouped.
 if(native&&target===1&&(s.kind==='mul'||s.kind==='neg')&&s.left&&s.k<0n){
  const factor=(n,v)=>n<0n?'(-'+term(n,v)+')':term(n,v);
  const text=String(s.k)+'×'+factor(s.a,s.v)+'+'+parenSigned(s.k)+'×'+factor(s.b,'');
  const entry=pool.get(key(text,s.v));
  if(!entry)throw Error('required direct model missing');
  return entry.text;
 }
 // Prefer a required intermediate that is not a standard final answer. If
 // every allowed model is also final, provide the data; the separate explicit
 // presentation callback signals suppression without auto-judgement.
 for(const [k,v] of pool)if(v.order==='MN'&&!m.final.has(k))return v.text;
 for(const v of pool.values())if(v.order==='MN')return v.text;
 throw Error('required model missing');
}
const hint=s=>s.kind==='div'?'かっこの中の文字項と定数項を、それぞれ外側の数でわろう。':s.kind==='neg'?'かっこの中の各項の符号を反対にしよう。':'外側の数を、かっこの中の文字項と定数項それぞれにかけよう。';
function target(ctx){const n=requiredStage(ctx);return (ctx.reachedStage||0)<n?n:'final'}
return Object.freeze({judgeInput,judgeNativeInput,getInitialStage:()=>0,getIncorrectStage(ctx){return ctx.forceTarget??target(ctx)},getForcedStage(ctx){return ctx.mode==='exam'?'final':target(ctx)},getForcedModel(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:model(ctx,ctx.forceTarget,false)},getNativeForcedModel(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:model(ctx,ctx.forceTarget,true)},isForcedModelFinalAnswer(ctx,value){const s=source(ctx.question);return maps(s,false).final.has(key(value,s.v))},getNormalHint(ctx){return ctx.mode==='exam'||!(ctx.roundNumber===1||ctx.acceptedSteps?.length)?null:hint(source(ctx.question))},getForcedHint(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:hint(source(ctx.question))},getOperationHint(ctx){return ctx.mode==='exam'?null:'途中式または答えを入力しよう。'}});
}
if(typeof module==='object'&&module.exports)module.exports=make122202Judgment;
const adapter=Object.freeze({...make122202Generator(engine,linear),...make122202Validator(),...make122202Judgment(linear)});if(!engine.metadataValid(adapter.metadata))throw Error('122202 metadata contract');if(typeof module==='object'&&module.exports)module.exports=adapter;else root.MathLabMaterial=adapter;})(globalThis);
