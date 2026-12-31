/* MathLAB 122201 乗法・除法 — formal problem generation first edition.
 * Stage4-7 material-specific contracts only. Combined independent components.
 */
(function(root){
"use strict";
const engine=typeof module==="object"&&module.exports?require("./mathlab_engine.js"):root.MathLABEngine;
const linear=typeof module==="object"&&module.exports?require("./mathlab_linear.js"):root.MathLABLinear;
if(!engine||!linear)throw Error("122201 common contract unavailable");
/* 122201 formal generator. Request-local candidate domains, exact rational
 * integer arithmetic. No pre-generated sets, persisted pool, or global cache.
 * The approved education prototype is used as feasibility guidance only.
 */
function make122201Generator(engine,linear){
"use strict";
const ID='122201',VERSION=1,SET='122201-main';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const metadata=freeze({maxInputNodes:20,materialId:ID,materialName:'乗法・除法',questionType:'linear',idCount:9,generationVersion:VERSION,problemSetId:SET,learningStageEnd:1,learningClearRate:.8,
 prerequisiteMaterials:['122101','112204'],prerequisiteStages:{'122101':[1,2],'112204':[1]},
 allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','x','a','y','b','frac','left','right','.','*','÷'],
 supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],
 phaseSettings:{early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:6,rowTimeSeconds:60}},
 totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',
 transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:3,cumulativeStars:300}]}});
const N=[[10,10,10,10,10,10,15,15,10],[10,12,8,10,12,8,15,16,9],[7,11,7,7,11,7,16,23,11],[6,12,7,6,12,7,13,26,11],[4,10,6,4,10,6,12,35,13]];
const M=[[[15,15,5],[10,25,0],[25,0,5]],[[18,14,3],[10,28,2],[17,3,5]],[[16,11,3],[10,32,3],[14,7,4]],[[14,8,3],[10,36,4],[11,11,3]],[[11,7,2],[12,38,5],[7,15,3]]];
const S1=[[5,3,2],[4,6,0],[8,0,2],[5,3,2],[4,6,0],[8,0,2],[5,9,1],[2,13,0],[9,0,1]];
const SG=[[25,25,25,25],[20,25,25,30],[15,25,25,35],[10,25,25,40],[10,25,25,40]];
const LT=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
const XI=[9,19,29,39,49],XO=[9,9,9,19,19],XF=[9,9,19,29,39],XD=[9,14,19,24,29],AI=[29,39,49,69,99],AF=[19,29,39,49,59],AD=[499,999,1499,1999,2499],TP=[.7,.6,.5,.4,.3],TR=[.6,.7,.8,.85,.9];
const EX=[[0,[2,2,4],[3,3,2],[4,3,1],[2,2,2,2],0,.7,.6],[2,[1,2,3],[2,3,1],[2,3,1],[1,1,2,2],1,.5,.8],[4,[1,1,4],[1,4,1],[2,3,1],[0,1,2,3],1,.3,.9]];
const K=['I','F','D'],SGN=[[1,1],[1,-1],[-1,1],[-1,-1]],LET=['x','a','y','b'];
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a}
function norm(n,d){if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]}
function rep(a,n){return a.flatMap((x,i)=>Array(n[i]).fill(x))}
function shuffle(r,a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];
function key(div,c,o){return JSON.stringify(div?['Q',c,o]:['M',...[c,o].sort(cmp)])}
function positiveValues(s,t,coeff,div){
 if(t===0)return Array.from({length:coeff?XI[s]:div?9:XO[s]},(_,i)=>i+1).filter(n=>n!==1||coeff&&s===0).map(n=>[n,1,t]);
 if(t===1){const a=[];for(let d=2;d<=9;d++)for(let n=1;n<=XF[s];n++)if(gcd(n,d)===1)a.push([n,d,t]);return a}
 return Array.from({length:XD[s]},(_,i)=>i+1).filter(n=>n%10!==0).map(n=>[n,10,t])
}
function frequencyKeys(c,o,ans){
 const a=[];for(const[n,d,t]of[c,o]){
  if(t===0)a.push('I:' +Math.abs(n));
  if(t===1)a.push('FN:'+Math.abs(n),'FD:'+d);
  if(t===2)a.push('D:'+Math.abs(n));
 }a.push('A:'+Math.abs(ans[0])+'/'+ans[1]);return a
}
function domain(s,ct,ot,div){
 if(s===0&&((ct===1&&ot===2)||(ct===2&&ot===1)))return[];
 const cValues=positiveValues(s,ct,true,div),oValues=positiveValues(s,ot,false,div),blocks=new Map;
 for(const c of cValues)for(const o of oValues){
  if(!div&&c[0]>=10&&o[0]>=10)continue;
  const[a,b]=norm(c[0],c[1]),[u,v]=norm(o[0],o[1]),fc=Number(ct===1)+Number(ot===1);
  if(fc&&((a>=10&&(div?v:u)>=10)||(b>=10&&(div?u:v)>=10)))continue;
  const rn=div?a*v:a*u,rd=div?b*u:b*v,[n,d]=norm(rn,rd);
  let finalType=0;if(d===1){if(n>AI[s])continue}
  else if(fc||ct!==2&&ot!==2){if(n>AF[s]||d>AF[s])continue;finalType=1}
  else{let rest=d;for(const factor of[2,5])while(rest%factor===0)rest/=factor;
   if(rest===1){if(100%d!==0||n*100>AD[s]*d)continue;finalType=2}
   else{if(n>AF[s]||d>AF[s])continue;finalType=1}
  }
  const proper=Number(ct===1&&a<b)+Number(ot===1&&u<v),reduce=Number(fc>0&&gcd(rn,rd)>1),feat=proper*2+reduce;
  if(!blocks.has(feat))blocks.set(feat,[]);
  blocks.get(feat).push({c,o,ca:[a,b],oa:[u,v],ans:[n,d,finalType],proper,reduce,frequency:frequencyKeys(c,o,[n,d])});
 }
 return [...blocks.entries()]
}
function practiceSlots(s,r){
 let pairs=[];
 if(s===0){for(let i=0;i<9;i++)for(let o=0;o<3;o++)for(let n=0;n<S1[i][o];n++)pairs.push([i,o])}
 else for(let ct=0;ct<3;ct++){let ids=rep([ct,ct+3,ct+6],[N[s][ct],N[s][ct+3],N[s][ct+6]]),others=shuffle(r,rep([0,1,2],M[s][ct]));for(let i=0;i<ids.length;i++)pairs.push([ids[i],others[i]])}
 pairs=shuffle(r,pairs);const signs=shuffle(r,rep([0,1,2,3],SG[s]));return pairs.map((x,i)=>[...x,signs[i]])
}
function examSlots(p,r){
 const[,forms,cts,ots,signs,mix]=EX[p],f=rep([0,1,2],forms),c=rep([0,1,2],cts),o=rep([0,1,2],ots);
 let a,b;
 for(let i=0;i<128;i++){a=shuffle(r,c);b=shuffle(r,o);if(a.reduce((n,t,j)=>n+Number(t+b[j]===3&&t!==0&&b[j]!==0),0)===mix){const sg=shuffle(r,rep([0,1,2,3],signs));return f.map((v,j)=>[v*3+a[j],b[j],sg[j]])}}
 // Enumerate unique type arrangements only when sampled allocation did not
 // reach the approved mixed count; finite and small (exam <=8 questions).
 function* permutations(counts,prefix=[]){if(prefix.length===f.length){yield prefix;return}for(let i=0;i<3;i++)if(counts[i]){counts[i]--;yield*permutations(counts,[...prefix,i]);counts[i]++}}
 for(a of permutations([...cts]))for(b of permutations([...ots]))if(a.reduce((n,t,j)=>n+Number(t+b[j]===3&&t!==0&&b[j]!==0),0)===mix){const sg=shuffle(r,rep([0,1,2,3],signs));return f.map((v,j)=>[v*3+a[j],b[j],sg[j]])}
 return null
}
function decode(q){
 if(q?.type!=='linear')throw Error('linear');
 const root=q.expression;if(root?.kind!=='binary'||!['*','/'].includes(root.op)||root.op==='*'&&root.multiplicationStyle!=='explicit')throw Error('form');
 function unwrap(x){let s=1;if(x?.kind==='group')x=x.child;if(x?.kind==='unary'&&x.op==='-'){s=-1;x=x.child}return[x,s]}
 function int(x){if(x?.kind==='integer'&&/^[1-9][0-9]*$/.test(x.digits))return Number(x.digits);throw Error('int')}
 function scalar(x){const[v,s]=unwrap(x);if(v?.kind==='integer')return[s*int(v),1,0];
  if(v?.kind==='fraction'){const n=int(v.numerator),d=int(v.denominator);if(d<2||gcd(n,d)!==1)throw Error('frac');return[s*n,d,1]}
  if(v?.kind==='decimal'&&/^\d$/.test(v.fractional)&&/^\d+$/.test(v.whole)){const n=Number(v.whole)*10+Number(v.fractional);if(n%10===0)throw Error('decimal');return[s*n,10,2]}
  throw Error('scalar')
 }
 function mono(x){const[v,s]=unwrap(x);if(v?.kind==='variable'&&v.name===q.variable)return[s,1,0];if(v?.kind==='binary'&&v.op==='*'&&v.multiplicationStyle==='implicit'&&v.right?.kind==='variable'&&v.right.name===q.variable){const[n,d,t]=scalar(v.left);return[n*s,d,t]}throw Error('mono')}
 let c,o;
 if(root.op==='/'){c=mono(root.left);o=scalar(root.right)}
 else{try{c=mono(root.left);o=scalar(root.right)}catch{c=mono(root.right);o=scalar(root.left)}}
 const ca=norm(c[0],c[1]),oa=norm(o[0],o[1]);return{c,o,key:key(root.op==='/',ca,oa)}
}
function getQuestionIdentity(q){return decode(q).key}
function getQuestionLabel(q){return linear.label(q.expression)}
function integer(n){return{kind:'integer',digits:String(n)}}
function scalar([n,d,t]){const a=Math.abs(n);return t===0?integer(a):t===1?{kind:'fraction',numerator:integer(a),denominator:integer(d)}:{kind:'decimal',whole:String(Math.floor(a/10)),fractional:String(a%10)}}
function signed(node,s){return s<0?{kind:'group',child:{kind:'unary',op:'-',child:node}}:node}
function mono(c,letter){const v={kind:'variable',name:letter};return signed(c[2]===0&&Math.abs(c[0])===1?v:{kind:'binary',op:'*',multiplicationStyle:'implicit',left:scalar(c),right:v},Math.sign(c[0]))}
function question(row,number,letter){
 const {id,c,o,ans}=row;let a=mono(c,letter),b=signed(scalar(o),Math.sign(o[0]));
 if(id>=3&&id<6)[a,b]=[b,a];
 return {type:'linear',number,id:String(id),variable:letter,expression:{kind:'binary',op:id>=6?'/':'*',...(id<6?{multiplicationStyle:'explicit'}:{}),left:a,right:b},
  answer:{variable:letter,coefficient:[ans[0],ans[1]],constant:[0,1]},attrs:{}}
}
function adjust(map,keys,delta){for(const k of keys)map.set(k,(map.get(k)||0)+delta)}
function penalty(map,keys){let score=0;const seen=new Map;for(const k of keys){const n=(map.get(k)||0)+(seen.get(k)||0);score+=2*n+1;seen.set(k,(seen.get(k)||0)+1)}return score}
function generate(r){
 const e=engine.requestError(r,metadata);if(e)return{ok:false,code:e};
 const practice=r.mode==='practice',p=practice?r.phase-1:metadata.examConfig.phases.indexOf(r.phase),level=practice?p:EX[p][0],rng=engine.rngFor(r.seed);
 const domains=new Map,recent=new Set,history=new Set,priorFreq=new Map;
 try{for(const q of r.previous){const d=decode(q);if(practice){history.add(d.key);adjust(priorFreq,frequencyKeys(d.c,d.o,q.answer.coefficient),1)}else recent.add(d.key)}}catch{return{ok:false,code:'INVALID_REQUEST'}}
 const goals=practice?[TP[level],TR[level]]:EX[p].slice(-2),enabled=practice&&level>0;
 const lookup=([id,ot])=>{const ct=id%3,div=id>=6,k=[ct,ot,div].join(':');if(!domains.has(k))domains.set(k,domain(level,ct,ot,div));return domains.get(k)};
 function materialize(u,slot){
  const [id,,sg]=slot,[cs,os]=SGN[sg],c=[u.c[0]*cs,u.c[1],u.c[2]],o=[u.o[0]*os,u.o[1],u.o[2]],ans=[u.ans[0]*cs*os,u.ans[1],u.ans[2]],identity=key(id>=6,[u.ca[0]*cs,u.ca[1]],[u.oa[0]*os,u.oa[1]]);
  return{...u,id,c,o,ans,key:identity}
 }
 function pickBucket(arr,slot,used,blocked,freq,old){
  const valid=x=>!used.has(x.key)&&!blocked.has(x.key)||old!==undefined&&x.key===old.key&&!blocked.has(x.key);
  let best=null,score=Infinity;
  const observe=u=>{const x=materialize(u,slot);if(!valid(x))return;const v=enabled?penalty(freq,x.frequency):0;if(v<score||v===score&&rng()<.5){best=x;score=v}};
  // Sample then prove this exact candidate bucket has no unused key before
  // expanding to another bucket. Never infer mathematical global exhaustion.
  for(let i=0;i<Math.min(12,arr.length);i++)observe(arr[Math.floor(rng()*arr.length)]);
  if(!best)for(const u of arr)observe(u);
  return best?{best,score}:null
 }
 function select(slots,avoidRecent){
  const blocked=practice?history:avoidRecent?recent:new Set(),used=new Set(),freq=new Map(priorFreq);
  const ordered=shuffle(rng,slots).map(slot=>({slot,groups:lookup(slot)})).sort((a,b)=>a.groups.reduce((n,x)=>n+x[1].length,0)-b.groups.reduce((n,x)=>n+x[1].length,0));
  let proper=0,reduce=0,fc=0,fp=0;const rows=[];
  for(const {slot,groups}of ordered){
   const n=Number(slot[0]%3===1)+Number(slot[1]===1);fc+=n;fp+=Number(n>0);
   let best=null,score=Infinity,fs=Infinity;
   for(const [feat,arr]of groups){const chosen=pickBucket(arr,slot,used,blocked,freq),value=(proper+(feat>>1)-fc*goals[0])**2+(reduce+(feat%2)-fp*goals[1])**2;
    if(chosen&&(value<score||value===score&&chosen.score<fs)){best=chosen.best;score=value;fs=chosen.score}
   }
   if(!best)return null;
   rows.push({slot,best});proper+=best.proper;reduce+=best.reduce;used.add(best.key);adjust(freq,best.frequency,1);
  }
  const objective=(a,b)=>practice?(a-fc*goals[0])**2+(b-fp*goals[1])**2:(a-fc*goals[0])**2+10*Math.max(0,Math.ceil(fp*goals[1])-b)**2;
  for(let pass=0;pass<3;pass++){
   let changed=false;for(const row of shuffle(rng,rows)){
    const old=row.best;let current=objective(proper,reduce),replacement=null,fs=Infinity;
    used.delete(old.key);adjust(freq,old.frequency,-1);
    for(const [feat,arr]of lookup(row.slot)){
     const value=objective(proper-old.proper+(feat>>1),reduce-old.reduce+(feat%2));if(value>=current-1e-10)continue;
     const chosen=pickBucket(arr,row.slot,used,blocked,freq,old);if(chosen&&(replacement===null||value<current||value===current&&chosen.score<fs)){replacement=chosen.best;current=value;fs=chosen.score}
    }
    if(replacement){row.best=replacement;proper+=replacement.proper-old.proper;reduce+=replacement.reduce-old.reduce;changed=true}
    used.add(row.best.key);adjust(freq,row.best.frequency,1);
   }
   if(!changed)break
  }
  return{rows:rows.map(x=>x.best),properCount:proper,reduceCount:reduce,fractionCount:fc,fractionProblems:fp};
 }
 let selected=null;
 // Retry fixed-margin allocations; no unproved reuse is permitted. Recent
 // examination overlap alone is an effort target, so only it may be relaxed.
 for(let i=0;i<12&&!selected;i++){const slots=practice?practiceSlots(level,rng):examSlots(p,rng);if(slots)selected=select(slots,true)}
 if(!selected&&!practice)for(let i=0;i<6&&!selected;i++){const slots=examSlots(p,rng);if(slots)selected=select(slots,false)}
 if(!selected)return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 let rows=shuffle(rng,selected.rows);
 if(practice&&level===0)rows.sort((a,b)=>Number(a.id>=6)-Number(b.id>=6)||a.id%3-b.id%3||a.o[2]-b.o[2]);
 else if(practice&&level===1||!practice&&p===0)rows.sort((a,b)=>Number(a.id>=6)-Number(b.id>=6));
 const letters=practice?shuffle(rng,rep(LET,LT[level])):rows.map(()=>{const allowed=LET.filter((_,i)=>LT[level][i]>0);return allowed[Math.floor(rng()*allowed.length)]});
 const start=practice?p*100:0;
 return{material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:VERSION,problemSetId:SET,questions:rows.map((q,i)=>question(q,start+i+1,letters[i])),plan:{properCount:selected.properCount,reduceCount:selected.reduceCount,fractionCount:selected.fractionCount,fractionProblems:selected.fractionProblems}}
}
return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel})
}
if(typeof module==='object'&&module.exports)module.exports=make122201Generator;

/* Independent 122201 validator. No generator, rendering, common arithmetic, or identities imported. */
function make122201Validator(){
'use strict';
const ID=[[10,10,10,10,10,10,15,15,10],[10,12,8,10,12,8,15,16,9],[7,11,7,7,11,7,16,23,11],[6,12,7,6,12,7,13,26,11],[4,10,6,4,10,6,12,35,13]];
const PAIR=[[15,15,5,10,25,0,25,0,5],[18,14,3,10,28,2,17,3,5],[16,11,3,10,32,3,14,7,4],[14,8,3,10,36,4,11,11,3],[11,7,2,12,38,5,7,15,3]];
const S1=[[5,3,2],[4,6,0],[8,0,2],[5,3,2],[4,6,0],[8,0,2],[5,9,1],[2,13,0],[9,0,1]];
const SIGN=[[25,25,25,25],[20,25,25,30],[15,25,25,35],[10,25,25,40],[10,25,25,40]],LETTER=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
const EOPS=[[2,2,4],[1,2,3],[1,1,4]],ECT=[[3,3,2],[2,3,1],[1,4,1]],EOT=[[4,3,1],[2,3,1],[2,3,1]],ESIGN=[[2,2,2,2],[1,1,2,2],[0,1,2,3]],EMIX=[0,1,1];
const LIMIT_INT=[9,19,29,39,49],MUL=[9,9,9,19,19],FRAC=[9,9,19,29,39],DEC=[9,14,19,24,29],OUT_INT=[29,39,49,69,99],OUT_ND=[19,29,39,49,59],OUT_D=[499,999,1499,1999,2499];
const L=['x','a','y','b'],P=['early','middle','late'],T=['I','F','D'];
const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;},rat=(n,d)=>{if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return[n/g,d/g]},sum=a=>a.reduce((x,y)=>x+y,0),eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),shape=(x,k)=>obj(x)&&Object.keys(x).length===k.length&&k.every(y=>own(x,y)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean),tally=(rs,f,n)=>Array.from({length:n},(_,i)=>rs.filter(r=>f(r)===i).length);
function need(ok,code,msg){if(!ok)throw Object.assign(Error(msg),{code});}
function integer(x){need(shape(x,['kind','digits'])&&x.kind==='integer'&&/^[1-9][0-9]?$/.test(x.digits),'OPERAND','nonzero canonical numeric digit');return BigInt(x.digits)}
function signNode(x){let sign=1n,wrapped=false;if(x?.kind==='group'){need(shape(x,['kind','child']),'FORM','group');x=x.child;wrapped=true}if(x?.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','FORM','only unary negative in original');sign=-1n;x=x.child;}need(!wrapped||sign===-1n,'FORM','unneeded positive group');return{x,sign,wrapped};}
function scalar(x){let n,d,type,raw; if(x?.kind==='fraction'){need(shape(x,['kind','numerator','denominator']),'FORM','fraction shape');n=integer(x.numerator);d=integer(x.denominator);need(d>=2n&&d<=9n&&gcd(n,d)===1n,'FRACTION','reduced noninteger positive denominator');type=1;raw=n}
else if(x?.kind==='decimal'){need(shape(x,['kind','whole','fractional'])&&/^[0-2]$/.test(x.whole)&&/^[1-9]$/.test(x.fractional),'DECIMAL','one nonzero decimal place');raw=BigInt(x.whole)*10n+BigInt(x.fractional);[n,d]=rat(raw,10n);type=2}
else{n=integer(x);d=1n;type=0;raw=n}return{n,d,type,raw}}
function readSide(node,v){const a=signNode(node);let x=a.x;const variable=q=>shape(q,['kind','name'])&&q.kind==='variable'&&q.name===v;
if(variable(x))return{n:a.sign,d:1n,type:0,raw:1n,monomial:true,wrapped:a.wrapped}
if(x?.kind==='binary'){need(shape(x,['kind','op','left','right','multiplicationStyle'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&variable(x.right),'FORM','single monomial coefficient before same letter'); const b=signNode(x.left);need(!(a.sign<0n&&b.sign<0n)&&!b.wrapped,'FORM','source sign');const c=scalar(b.x);need(c.n!==c.d,'COEFF-ONE','coefficient one must omit 1');return{...c,n:c.n*a.sign*b.sign,monomial:true,wrapped:a.wrapped}}
const c=scalar(x);return{...c,n:c.n*a.sign,monomial:false,wrapped:a.wrapped}}
function read(q,i,st,exam){
 need(obj(q)&&q.type==='linear'&&q.number===i&&L.includes(q.variable)&&typeof q.id==='string'&&/^[0-8]$/.test(q.id)&&shape(q.attrs,[]),'QUESTION','question number/id/type/variable/attrs');
 const x=q.expression;need(obj(x)&&x.kind==='binary'&&['*','/'].includes(x.op)&&(x.op==='*'?(shape(x,['kind','op','left','right'])||shape(x,['kind','op','left','right','multiplicationStyle'])&&x.multiplicationStyle==='explicit'):shape(x,['kind','op','left','right'])),'FORM','two explicit operands');
 const l=readSide(x.left,q.variable),r=readSide(x.right,q.variable);need(l.monomial!==r.monomial&&(x.op==='*'||l.monomial),'FORM','monomial times number or monomial divided by number');
 const c=l.monomial?l:r,o=l.monomial?r:l,op=x.op==='/'?2:l.monomial?0:1,id=op*3+c.type;
 need(String(id)===q.id,'ID','raw coefficient type and position do not match id');
 const s=st-1,mix=(c.type===1&&o.type===2)||(c.type===2&&o.type===1);
 need(st>1||!mix,'MIX','S1 mixed fractions/decimals prohibited');
 need(st===1||c.n!==c.d&&c.n!==-c.d,'COEFF-ONE','source ±1 only S1');need(o.n!==o.d&&o.n!==-o.d,'PARTNER-ONE','partner ±1 prohibited');
 function check(a,isC){need(a.raw<=BigInt(a.type===0?(isC?LIMIT_INT[s]:op===2?9:MUL[s]):a.type===1?FRAC[s]:DEC[s]),'RANGE','raw number bound');}
 check(c,true);check(o,false);
 need(L.indexOf(q.variable)<(st===1?1:st===2?2:4),'LETTER','stage letter range');
 const n=c.n*(op===2?o.d:o.n),d=c.d*(op===2?o.n:o.d),[an,ad]=rat(n,d);
 if(op!==2)need(!(c.raw>=10n&&o.raw>=10n),'TWO-DIGIT','raw multiplication both two digits');
 if(c.type===1||o.type===1){const a=abs(c.n),b=op===2?o.d:abs(o.n),z=c.d,w=op===2?abs(o.n):o.d;need(!(a>=10n&&b>=10n)&&!(z>=10n&&w>=10n),'TWO-DIGIT','rational product two-digit factors')}
 let answerType;if(ad===1n){answerType='I';need(abs(an)<=BigInt(OUT_INT[s]),'ANSWER-RANGE','integer result bound')}
 else if(c.type===1||o.type===1||c.type===0&&o.type===0){answerType='F'}
 else{let rest=ad;while(rest%2n===0n)rest/=2n;while(rest%5n===0n)rest/=5n;
 if(rest===1n){answerType='D';need(100n%ad===0n&&abs(an)*100n/ad<=BigInt(OUT_D[s]),'ANSWER-RANGE','finite decimal precision/value')}else answerType='F'}
 if(answerType==='F')need(abs(an)<=BigInt(OUT_ND[s])&&ad<=BigInt(OUT_ND[s]),'ANSWER-RANGE','reduced answer bounds');
 const ar=q.answer;need(shape(ar,['variable','coefficient','constant'])&&ar.variable===q.variable&&dense(ar.coefficient)&&ar.coefficient.length===2&&ar.coefficient.every(Number.isSafeInteger)&&BigInt(ar.coefficient[0])===an&&BigInt(ar.coefficient[1])===ad&&dense(ar.constant)&&eq(ar.constant,[0,1]),'ANSWER','claimed exact coefficient and zero constant');
 const pairs=[[Number(c.n),Number(c.d)],[Number(o.n),Number(o.d)]],key=JSON.stringify(op===2?['Q',...pairs]:['M',...pairs.sort((a,b)=>a[0]-b[0]||a[1]-b[1])]);
 const fractions=[c,o].filter(a=>a.type===1),reduction=fractions.length>0&&gcd(n,d)>1n;
 return{id,c:c.type,o:o.type,op,letter:L.indexOf(q.variable),sign:(c.n<0n?2:0)+(o.n<0n?1:0),mix:Number(mix),frac:fractions.length,proper:fractions.filter(a=>abs(a.n)<a.d).length,reduction:Number(reduction),key,positive:Number(an>0n),answer:[Number(an),Number(ad)],raw:[c,o]};
}
function order(rows,st,check){const s=st-1;
 check(eq(tally(rows,x=>x.id,9),ID[s]),'P-ID','fixed ID distribution');
 check(eq(tally(rows,x=>x.c*3+x.o,9),PAIR[s]),'P-PAIR','coefficient/partner matrix');
 check(eq(tally(rows,x=>x.sign,4),SIGN[s]),'P-SIGN','fixed signs');
 check(eq(tally(rows,x=>x.letter,4),LETTER[s]),'P-LETTER','fixed letters');
 if(st===1){for(let id=0;id<9;id++)check(eq(tally(rows.filter(x=>x.id===id),x=>x.o,3),S1[id]),'P-S1-MATRIX','ID × partner S1');
 const rank=x=>(x.op===2?9:0)+x.c*3+x.o;check(rows.every((x,i)=>!i||rank(rows[i-1])<=rank(x)),'P-ORDER','fixed S1 subblocks');}
 if(st===2)check(rows.slice(0,60).every(x=>x.op!==2)&&rows.slice(60).every(x=>x.op===2),'P-ORDER','S2 multiplication first');
}
function exam(rows,ph,check){const s=P.indexOf(ph);
 check(eq(tally(rows,x=>x.op,3),EOPS[s]),'E-OP','exam operation quota');check(eq(tally(rows,x=>x.c,3),ECT[s]),'E-COEFF','coefficient quota');check(eq(tally(rows,x=>x.o,3),EOT[s]),'E-PARTNER','partner quota');check(eq(tally(rows,x=>x.sign,4),ESIGN[s]),'E-SIGN','sign quota');check(sum(rows.map(x=>x.mix))===EMIX[s],'E-MIX','mixed quota');if(s===0)check(rows.slice(0,4).every(x=>x.op!==2)&&rows.slice(4).every(x=>x.op===2),'E-ORDER','early multiplication first');
}
function validate(r,set){const errors=[],check=(b,code,detail)=>{if(!b)errors.push({code,detail})};try{
 const mode=r?.mode,p=r?.phase;need(obj(r)&&r.material==='122201'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request');need(mode==='practice'?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&P.includes(p),'ENVELOPE','mode phase');
 const n=mode==='practice'?100:p==='early'?8:6,st=mode==='practice'?p:[1,3,5][P.indexOf(p)];need(r.count===n&&dense(r.previous)&&(mode==='practice'?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','history count');
 need(mode!=='practice'||r.seed===['mathlab','122201',1,p,'practice'].join(':'),'SEED','canonical practice seed required');
 need(obj(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122201-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate');
 need(shape(set.plan,['properCount','reduceCount','fractionCount','fractionProblems'])&&Object.values(set.plan).every(Number.isSafeInteger),'PLAN','candidate plan counters');
 const parse=(qs,offset,s)=>qs.map((q,i)=>read(q,i+offset+1,s,mode==='exam')),rows=parse(set.questions,mode==='practice'?(p-1)*100:0,st),old=[];
 let hist=new Set();const unique=(rs,h,code)=>{for(const a of rs){check(!h.has(a.key),code,'duplicate signed mathematical key');h.add(a.key)}};
 if(mode==='practice'){for(let s=1;s<p;s++){const pr=parse(r.previous.slice((s-1)*100,s*100),(s-1)*100,s);order(pr,s,check);unique(pr,hist,'P-DUP');old.push(...pr)}order(rows,p,check);unique(rows,hist,'P-DUP')}
 else{if(r.previous.length){const pr=parse(r.previous,0,st);exam(pr,p,check);unique(pr,hist,'E-HISTORY-DUP');old.push(...pr)}exam(rows,p,check);unique(rows,new Set(),'E-DUP')}
 const properCount=sum(rows.map(x=>x.proper)),reduceCount=sum(rows.map(x=>x.reduction)),fractionCount=sum(rows.map(x=>x.frac)),fractionProblems=rows.filter(x=>x.frac>0).length;
 check(eq([set.plan.properCount,set.plan.reduceCount,set.plan.fractionCount,set.plan.fractionProblems],[properCount,reduceCount,fractionCount,fractionProblems]),'PLAN','counters differ from raw');
 check(sum(rows.map(x=>x.positive))===n/2,'ANSWER-SIGN','sign distribution');
 const prev=new Set(old.map(x=>x.key)),overlap=rows.filter(x=>prev.has(x.key)).length;
 const goalP=mode==='practice'?[70,60,50,40,30][p-1]:p==='middle'?50:null,goalR=mode==='practice'?[60,70,80,85,90][p-1]:[60,80,90][P.indexOf(p)];
 const freq={integer:{},numerator:{},denominator:{},decimal:{},answer:{}},bump=(m,k)=>m[k]=(m[k]||0)+1;for(const x of rows){for(const a of x.raw){if(a.type===0)bump(freq.integer,''+abs(a.n));if(a.type===1){bump(freq.numerator,''+abs(a.n));bump(freq.denominator,''+a.d)}if(a.type===2)bump(freq.decimal,''+a.raw)}bump(freq.answer,x.answer.join('/'))}
 return{ok:errors.length===0,errors,metrics:{properCount,reduceCount,fractionCount,fractionProblems,properGoal:goalP,reductionGoal:goalR,properDeviation:goalP==null?null:properCount*100/fractionCount-goalP,reductionDeviation:reduceCount*100/fractionProblems-goalR,previousOverlap:overlap,frequency:Object.fromEntries(Object.entries(freq).map(([k,counts])=>[k,{counts,squaredSum:sum(Object.values(counts).map(v=>v*v))}]))}};
 }catch(e){errors.push({code:e.code||'QUESTION',detail:String(e.message)});return{ok:false,errors}}
}
return Object.freeze({validate});
}
if(typeof module==='object'&&module.exports)module.exports=make122201Validator;

/* 122201 material-local judgment. Exact arithmetic and original typed structure.
 * No product UI, storage, generator classifications or answer-label comparisons. */
function make122201Judgment(linear){
'use strict';
const abs=x=>x<0n?-x:x,gcd=(x,y)=>{x=abs(x);y=abs(y);while(y)[x,y]=[y,x%y];return x;},rat=(n,d=1n)=>{if(!d)throw Error('zero');if(d<0n){n=-n;d=-d}let g=gcd(n,d);return[n/g,d/g]},mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]),eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],positive=a=>[abs(a[0]),a[1]],neg=a=>[-a[0],a[1]];
const binary=(x,op)=>x?.kind==='binary'&&x.op===op&&!(op==='*'&&x.multiplicationStyle==='implicit'),implicit=x=>x?.kind==='binary'&&x.op==='*'&&x.multiplicationStyle==='implicit',variable=(x,v)=>x?.kind==='variable'&&x.name===v;
function peel(x,{group=true}={}){let sign=1n,plus=false,minus=false,wrapped=false;let count=0;
 while(x&&(x.kind==='unary'||group&&x.kind==='group')){if(++count>4)return null;if(x.kind==='group'){if(wrapped)return null;wrapped=true;}else if(x.op==='-'){if(minus||plus)return null;minus=true;sign=-sign}else if(x.op==='+'){if(minus||plus)return null;plus=true}else return null;x=x.child}
 return{x,sign,plus,minus,wrapped};
}
function signedAtom(x){const p=peel(x);if(!p)return null;const a=p.x;let raw,type,value;
 if(a?.kind==='integer'&&/^(?:0|[1-9]\d*)$/.test(a.digits)){raw=[BigInt(a.digits),1n];type='I'}
 else if(a?.kind==='decimal'&&/^(?:0|[1-9]\d*)$/.test(a.whole)&&/^\d+$/.test(a.fractional)&&a.fractional.length<=9){raw=[BigInt(a.whole+a.fractional),10n**BigInt(a.fractional.length)];type='D'}
 else if(a?.kind==='fraction'){const n=signedAtom(a.numerator),d=signedAtom(a.denominator);if(!n||!d||n.type!=='I'||d.type!=='I'||!d.raw[0]||n.wrapped||d.wrapped||n.plus||d.plus)return null;raw=[n.raw[0]*n.sign,d.raw[0]*d.sign];type='F'}
 else return null;
 if(raw[1]===0n)return null;value=rat(raw[0]*p.sign,raw[1]);return{...p,type,raw,value,node:a,internalNeg:raw[0]<0n||raw[1]<0n}
}
function readMono(x,v,origin=false){const p=peel(x);if(!p)return null;if(variable(p.x,v))return{type:'I',raw:[1n,1n],value:rat(p.sign),sign:p.sign,plus:p.plus,minus:p.minus,wrapped:p.wrapped,implicitOne:true,coefficient:p.x};if(!implicit(p.x)||!variable(p.x.right,v))return null;const q=signedAtom(p.x.left);if(!q)return null;return{...q,value:rat(q.value[0]*p.sign,q.value[1]),sign:q.sign*p.sign,plus:p.plus||q.plus,minus:p.minus||q.minus,wrapped:p.wrapped||q.wrapped,coefficient:p.x.left,implicitOne:false};}
function source(q){const a=q.expression,op=a.op,l=readMono(a.left,q.variable,true),r=readMono(a.right,q.variable,true);if((!!l)===(!!r)||!l&&op==='/')throw Error('original shape');const c=l||r,o=signedAtom(l?a.right:a.left);if(!o||!c.value[0]||!o.value[0])throw Error('original scalar');return{op,c,o,left:!!l,ordered:l?[c,o]:[o,c],answer:q.answer.coefficient.map(BigInt),v:q.variable}}
function fmt(r,type,v=''){let n=abs(r[0]),d=r[1],s=r[0]<0n?'-':'';if(d===1n)return s+(v&&n===1n?'':String(n))+v;if(type==='D'){let digits=100n*n/d,whole=digits/100n,frac=String(digits%100n).padStart(2,'0').replace(/0+$/,'');return s+whole+'.'+frac+v}return s+'('+n+')/('+d+')'+v}
function finalType(a){if(a.answer[1]===1n)return'I';if(a.c.type==='F'||a.o.type==='F'||a.c.type==='I'&&a.o.type==='I')return'F';let d=a.answer[1];while(d%2n===0n)d/=2n;while(d%5n===0n)d/=5n;return d===1n?'D':'F'}
function standard(x,a){const m=readMono(x,a.v);if(!m||m.plus||m.wrapped||!eq(m.value,a.answer)||m.internalNeg)return false;const type=finalType(a);if(m.type!==type)return false;
 if(type==='I')return m.implicitOne=== (abs(a.answer[0])===1n);
 if(type==='F')return m.raw[0]>0n&&m.raw[1]>1n&&gcd(m.raw[0],m.raw[1])===1n;
 return m.node?.kind==='decimal'&&m.node.fractional.length<=2&&!m.node.fractional.endsWith('0')&&m.raw[0]%m.raw[1]!==0n;
}
const scalarReps=(s,convert=false)=>{const p=positive(s.value);const list=[{type:s.type,raw:s.raw.map(abs),value:p}];if(convert&&s.type==='D'){list.push({type:'F',raw:s.raw.map(abs),value:p});if(!eq(s.raw.map(abs),p))list.push({type:p[1]===1n?'I':'F',raw:p,value:p})}return list;};
const reprEq=(x,y)=>x&&x.type===y.type&&eq(x.raw.map(abs),y.raw)&&!x.plus&&!x.internalNeg;
function admissibleScalar(x,s,convert=false){return scalarReps(s,convert).some(y=>reprEq(x,y))}
function reciprocalReps(o){let r=positive(o.value),v=rat(r[1],r[0]),z=[{type:v[1]===1n?'I':'F',raw:v,value:v}];if(o.type==='D'){let raw=[o.raw[1],abs(o.raw[0])];if(!eq(raw,v))z.push({type:'F',raw,value:v})}return z;}
const isPos=s=>s&&s.value[0]>0n&&!s.minus&&!s.plus&&!s.internalNeg;
function normalizedRawSignature(x){if(x?.kind==='group')return normalizedRawSignature(x.child);if(x?.kind==='unary')return [x.op,normalizedRawSignature(x.child)];if(x?.kind==='binary')return[x.op,x.multiplicationStyle,normalizedRawSignature(x.left),normalizedRawSignature(x.right)];if(x?.kind==='fraction')return['f',normalizedRawSignature(x.numerator),normalizedRawSignature(x.denominator)];if(x?.kind==='integer')return['i',x.digits];if(x?.kind==='decimal')return['d',x.whole,x.fractional];return['v',x?.name]}
function coefficientExpression(x,a){const p=peel(x);if(!p||!implicit(p.x)||!variable(p.x.right,a.v))return null;let c=peel(p.x.left);if(!c||p.minus&&c.minus||p.plus&&c.plus)return null;return{node:c.x,sign:p.sign*c.sign,plus:p.plus||c.plus,wrapped:c.wrapped||p.wrapped}}
function productParts(x){let p=peel(x);if(!p||p.sign<0n||p.plus)return null;x=p.x;if(binary(x,'*')){const a=signedAtom(x.left),b=signedAtom(x.right);return isPos(a)&&isPos(b)?[a,b]:null;}return null;}
function fractionFactors(x){let p=peel(x);if(!p||p.sign<0n||p.plus||p.minus)return null;if(binary(p.x,'*')){const a=signedAtom(p.x.left),b=signedAtom(p.x.right);return isPos(a)&&isPos(b)&&a.type!=='F'&&b.type!=='F'?[a,b]:null;}const a=signedAtom(p.x);return isPos(a)&&a.type!=='F'?[a]:null}
function factorsProduct(fs){return fs.reduce((p,x)=>mul(p,x.value),[1n,1n]);}
function positiveRawFactors(reps,den=false){const ret=[];for(const r of reps) {const x=den?r.raw[1]:r.raw[0];if(!den||x!==1n)ret.push(x)}return [...new Set(ret.map(String))].map(BigInt);}
function productFractionAllowed(node,a){
 if(node?.kind!=='fraction')return false;
 const fracSrc=a.c.type==='F'||a.o.type==='F',decimalSrc=a.c.type==='D'||a.o.type==='D',bothDecimal=a.c.type==='D'&&a.o.type==='D',isMul=a.op==='*';
 if(isMul&&decimalSrc&&!fracSrc)return false;
 // Single raw signed numerator/denominator fractions are allowed for
 // integer and decimal division with original operands or both decimals shifted.
 const n=signedAtom(node.numerator),d=signedAtom(node.denominator);
 if(n&&d&&n.type!=='F'&&d.type!=='F'&&a.op==='/'&&!fracSrc){
   const orig=eq(positive(n.value),positive(a.c.value))&&eq(positive(d.value),positive(a.o.value))&&n.type===a.c.type&&d.type===a.o.type;
   const shifted=bothDecimal&&n.type==='I'&&d.type==='I'&&n.raw[0]===abs(a.c.raw[0])&&d.raw[0]===abs(a.o.raw[0]);
   if(orig||shifted)return true;
   if(decimalSrc&&n.type==='I'&&d.type==='I'&&gcd(n.raw[0],d.raw[0])>1n)return false;
 }
 const ns=fractionFactors(node.numerator),ds=fractionFactors(node.denominator);if(!ns||!ds)return false;
 if(isMul&&!fracSrc)return false;
 if(!isMul&&!fracSrc&&!decimalSrc){ // integer division: reduced or partially reduced, never products
   if(ns.length!==1||ds.length!==1||ns[0].type!=='I'||ds[0].type!=='I')return false;
   return abs(a.c.n??a.c.value[0])%ns[0].raw[0]===0n&&abs(a.o.value[0])%ds[0].raw[0]===0n;
 }
 // Source numerator/denominator factors in original order. For decimals
 // allow the exact raw tenth and the reduced equivalent, only in mixed/÷.
 const c=a.op==='*'?a.ordered[0]:a.c,o=a.op==='*'?a.ordered[1]:a.o;
 const leftReps=scalarReps(c,true),rightReps=isMul?scalarReps(o,true):reciprocalReps(o);
 for(const l of leftReps)for(const r of rightReps){
   const originN=[l.raw[0],r.raw[0]],originD=[l.raw[1],r.raw[1]].filter(x=>x!==1n);
   if(decimalSrc&&fracSrc&&ns.some(x=>x.type==='D')){ // mixed decimal retained in numerator
      const nn=[c.type==='D'?positive(c.value):[l.raw[0],1n],isMul&&o.type==='D'?positive(o.value):[r.raw[0],1n]];
      const dd=[c.type==='F'?c.raw[1]:1n,o.type==='F'?(isMul?o.raw[1]:abs(o.raw[0])):1n].filter(x=>x!==1n);
      if(ns.length===2&&eq(ns[0].value,nn[0])&&eq(ns[1].value,nn[1])&&ds.length===Math.max(1,dd.length)&&ds.every((x,i)=>x.type==='I'&&x.raw[0]===(dd[i]||1n)))return true;
   }
   if(ns.some(x=>x.type!=='I')||ds.some(x=>x.type!=='I'))continue;
   const N=ns.map(x=>x.raw[0]),D=ds.map(x=>x.raw[0]);
   // Preserve raw ordering of actual factors: each surviving factor must
   // divide its corresponding original factor; omitted units may result
   // from cancellation. A single consolidated product can divide the total.
   const match=(parts,orig)=>{const prod=orig.reduce((x,y)=>x*y,1n);if(parts.length===1)return prod%parts[0]===0n;
       if(parts.length!==orig.length)return false;return parts.every((x,i)=>orig[i]%x===0n)};
   if(!match(N,originN)||!match(D,originD.length?originD:[1n]))continue;
   // Both integer factors in denominator are prohibited unless there are
   // genuinely two denominator factors; an unearned ×1 is not introduced.
   if(ds.length>1&&originD.length!==2)continue;
   if(ns.length>1&&originN.some(x=>x===1n)&&o.type==='I'&&isMul)continue;
   return true;
 }
 // Fully reduced common fraction during decimal division, e.g. 3/20.
 if(!isMul&&decimalSrc&&n?.type==='I'&&d?.type==='I'&&gcd(n.raw[0],d.raw[0])===1n)return true;
 return false;
}
function shape(ctx){
 const a=source(ctx.question);let x;try{x=linear.parseInput(ctx.input,a.v)}catch{return{kind:'wrong',reason:'format'}}
 let ev;try{ev=linear.evaluateExact(x,a.v)}catch{return{kind:'wrong',reason:'format'}}
 if(ev.constant[0]!==0n||!eq(ev.coefficient,a.answer))return{kind:'wrong',reason:'mathMismatch'};
 if(standard(x,a))return{kind:'final',stage:3};
 const frac=a.c.type==='F'||a.o.type==='F',dec=a.c.type==='D'||a.o.type==='D',mix=frac&&dec,ex=coefficientExpression(x,a),sign=a.answer[0]<0n?-1n:1n;
 if(ex&&ex.node?.kind==='fraction'){
   const rawN=signedAtom(ex.node.numerator),rawD=signedAtom(ex.node.denominator);
   // Negative denominator/numerator only for nonfraction original division and original-typed/allowed shifted pair.
   const inside=rawN&&rawD&&(rawN.value[0]<0n||rawD.value[0]<0n);
   if((inside?a.op==='/'&&!frac&&ex.sign===1n:ex.sign===sign)&&productFractionAllowed(ex.node,a)){
    const step=rawN&&rawD&&rawN.type==='I'&&rawD.type==='I'?2:1;return{kind:'step',stage:step};
   }
 }
 if(ex&&ex.wrapped&&ex.sign===sign){
    const p=productParts(ex.node);
    if(p){
      if(a.op==='*'){const [s,t]=a.ordered;if(admissibleScalar(p[0],s,mix)&&admissibleScalar(p[1],t,mix))return{kind:'step',stage:1}}
      else if(frac||dec){if(admissibleScalar(p[0],a.c,dec)&&reciprocalReps(a.o).some(s=>reprEq(p[1],s)))return{kind:'step',stage:1}}
    }
    if(binary(ex.node,'/')&&a.op==='/'&&!frac){const u=signedAtom(ex.node.left),v=signedAtom(ex.node.right);
      if(isPos(u)&&isPos(v)&&((admissibleScalar(u,a.c,false)&&admissibleScalar(v,a.o,false))||(dec&&a.o.type==='D'&&u.type==='I'&&v.type==='I'&&eq(div(u.value,v.value),positive(a.answer))&&u.raw[0]===abs(a.c.value[0])*10n/a.c.value[1]&&v.raw[0]===abs(a.o.value[0])*10n/a.o.value[1])))return{kind:'step',stage:1};
    }
 }
 // Actual monomial operation: decimal-to-fraction conversion or reciprocal
 // multiplication. Preserve original placement and each source factor sign.
 if(x?.kind==='binary'&&['*','/'].includes(x.op)){
    const l=readMono(x.left,a.v),r=readMono(x.right,a.v);if((!!l)!=(!!r)){
      const c=l||r,o=signedAtom(l?x.right:x.left),sameOrder=!!l===a.left;
      const typesChanged=c.type!==a.c.type||o?.type!==a.o.type||c.raw[0]!==a.c.raw[0]||o?.raw[0]!==a.o.raw[0]||c.raw[1]!==a.c.raw[1]||o?.raw[1]!==a.o.raw[1];
      const signedEq=(x,y)=>x&&eq(x.value,y.value);
      if(o&&sameOrder&&signedEq(c,a.c)){
       if(a.op==='*'&&x.op==='*'&&mix&&typesChanged&&signedEq(o,a.o)&&admissibleScalar(c,a.c,true)&&admissibleScalar(o,a.o,true))return{kind:'step',stage:1};
       if(a.op==='/'&&x.op==='/'&&a.o.type==='D'&&o.type==='F'&&signedEq(o,a.o)&&admissibleScalar(c,a.c,true)&&admissibleScalar(o,a.o,true))return{kind:'step',stage:1};
       if(a.op==='/'&&x.op==='/'&&a.c.type==='D'&&a.o.type!=='F'&&c.type==='F'&&signedEq(o,a.o)&&admissibleScalar(c,a.c,true))return{kind:'step',stage:1};
       if(a.op==='/'&&x.op==='*'&&(frac||dec)&&eq(o.value,div([1n,1n],a.o.value))&&admissibleScalar(c,a.c,true)&&reciprocalReps(a.o).some(y=>reprEq(o,y)))return{kind:'step',stage:1};
      }
    }
 }
 return{kind:'wrong',reason:'format'};
}
function judgeInput(ctx){if(typeof ctx.input!=='string'||!ctx.input.trim())return{result:'ignored',stage:null,reason:'empty'};
 try{if(!linear.validateQuestion(ctx.question))return{result:'incorrect',stage:null,reason:'invalidQuestion'};const f=shape(ctx),reached=ctx.reachedStage||0,force=ctx.mode==='practice'?ctx.forceTarget:null;
 if(f.kind==='wrong')return{result:'incorrect',stage:null,reason:f.reason};if(f.kind==='final'){if(Number.isInteger(force)&&reached<force)return{result:'pending',stage:null,reason:'requiredStep'};return{result:'correct',stage:3}}
 if(force==='final'||f.stage<reached)return{result:'incorrect',stage:null,reason:'nonProgress'};
 const last=ctx.acceptedSteps?.at(-1);
 if(last){const p=linear.parseInput(last,ctx.question.variable),q=linear.parseInput(ctx.input,ctx.question.variable);if(JSON.stringify(normalizedRawSignature(p))===JSON.stringify(normalizedRawSignature(q)))return{result:'incorrect',stage:null,reason:'nonProgress'};
   if(f.stage===reached){const a=source(ctx.question);
     const rank=x=>{const ex=coefficientExpression(x,a);if(ex?.node?.kind==='fraction'){const n=fractionFactors(ex.node.numerator),d=fractionFactors(ex.node.denominator);let weight=1n;if(n&&d){for(const v of [...n,...d])weight*=abs(v.raw[0])+1n;}return{rank:3,weight};}
       if(ex?.wrapped)return{rank:2,weight:0n};
       if(x?.kind==='binary'){const l=readMono(x.left,a.v),r=readMono(x.right,a.v),c=l||r,o=signedAtom(l?x.right:x.left);const converted=Number(c?.type!==a.c.type)+Number(o?.type!==a.o.type);let weight=0n;for(const v of [c,o])if(v?.type==='F')weight+=gcd(v.raw[0],v.raw[1]);return{rank:1+(x.op!==a.op?0.4:0)+(converted*0.1),weight};}
       return{rank:0,weight:0n};};
     const before=rank(p),after=rank(q);if(after.rank<before.rank||after.rank===before.rank&&after.weight>=before.weight)return{result:'incorrect',stage:null,reason:'nonProgress'};
   }}
 if(Number.isInteger(force)&&f.stage>force)return{result:'pending',stage:null,reason:'requiredStep'};
 return{result:'intermediate',stage:f.stage};
 }catch{return{result:'incorrect',stage:null,reason:'format'}}}
function model(ctx,target){const a=source(ctx.question);if(target==='final')return fmt(a.answer,finalType(a),a.v);
 const signed=a.answer[0]<0n?'-':'',rawText=s=>s.type==='I'?String(abs(s.value[0])):s.type==='D'?String(s.node.whole)+'.'+s.node.fractional:'('+abs(s.raw[0])+')/('+abs(s.raw[1])+')';
 if(a.op==='*'){const [c,o]=a.ordered;return signed+'('+rawText(c)+'×'+rawText(o)+')'+a.v}
 if(a.c.type==='F'||a.o.type==='F'){const rec=rat(a.o.value[1],abs(a.o.value[0]));return signed+'('+rawText(a.c)+'×'+fmt(rec,rec[1]===1n?'I':'F')+')'+a.v}
 return signed+'('+rawText(a.c)+'÷'+rawText(a.o)+')'+a.v
}
function hint(a){if(a.op==='/'&&(a.c.type==='F'||a.o.type==='F'))return'除数の逆数との乗法に直し、符号と約分を考えよう。';if(a.c.type==='D'||a.o.type==='D')return'符号と小数点、計算の順序を確認しよう。';if(a.c.type==='F'||a.o.type==='F')return'符号を確認し、分子・分母を計算して約分しよう。';return a.op==='/'?'符号と係数の商を考えよう。':'符号と係数の積を考えよう。'}
return Object.freeze({judgeInput,getInitialStage(){return 0},getIncorrectStage(ctx){return ctx.forceTarget??((ctx.reachedStage||0)<1?1:'final')},getForcedStage(ctx){return ctx.mode==='exam'?'final':(ctx.reachedStage||0)<1?1:'final'},getForcedModel(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:model(ctx,ctx.forceTarget)},getNormalHint(ctx){return ctx.mode==='exam'||!ctx.materialIncorrectCount?null:hint(source(ctx.question))},getForcedHint(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:hint(source(ctx.question))},getOperationHint(ctx){return ctx.mode==='exam'?null:'途中式または答えを入力しよう。'}});
}
if(typeof module==='object'&&module.exports)module.exports=make122201Judgment;

const gen=make122201Generator(engine,linear);
const validation=make122201Validator();
const judgment=make122201Judgment(linear);
const adapter=Object.freeze({...gen,...validation,...judgment});
if(!engine.metadataValid(adapter.metadata))throw Error("122201 invalid metadata");
if(typeof module==="object"&&module.exports)module.exports=adapter;else root.MathLabMaterial=adapter;
})(globalThis);
