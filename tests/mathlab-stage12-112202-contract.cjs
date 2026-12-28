'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm'),path=require('node:path'),{performance}=require('node:perf_hooks'),os=require('node:os');
const names=['A_PN','A_NP','A_NN','A_ZPplus','A_ZN','A_ZP','B_PN','B_NP','B_NN','RI_P','RI_N','RF_P','RF_N','D_PP','D_PN','D_NP','D_NN','E_PN','E_NP','E_NN','F_PN','F_NP','F_NN'];
const zeros=n=>Array(n).fill(0),PC=[[20,20,20,1,2,1,12,12,12,...zeros(14)],[...zeros(9),5,5,5,5,...Array(10).fill(8)],[16,16,16,1,2,1,16,16,16,...zeros(14)],[...zeros(9),5,5,5,5,...Array(10).fill(8)],[2,2,2,1,2,1,6,6,6,2,2,3,3,4,4,4,4,7,7,8,8,8,8]];
const ids={III:0,IIF:1,IIZ:2,RI:3,RF:4,IFI:5,IFF:6,FIF:7,FFI:8,FFF:9};
const num=x=>x[0],isI=x=>x[1]===1,abs=x=>[Math.abs(x[0]),x[1]],sign=x=>x[0]<0?'N':x[0]>0?'P':'Z',fk=x=>Math.abs(x[0])===1?'U':Math.abs(x[0])<x[1]?'T':'K';
const bg=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){const r=a%b;a=b;b=r;}return a;};
const gcd=(a,b)=>Number(bg(BigInt(a),BigInt(b))),sum=a=>a.reduce((s,x)=>s+x,0),count=(a,p)=>a.filter(p).length;
const hist=xs=>xs.reduce((o,x)=>(o[x]=(o[x]||0)+1,o),Object.create(null)),same=(a,b)=>Object.keys({...a,...b}).every(k=>(a[k]||0)===(b[k]||0));
const absKey=x=>abs(x).join('/'),inverse=x=>[x[1],Math.abs(x[0])],pairKey=(a,b)=>[absKey(a),absKey(b)].sort().join('|');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex'),seed=(p,i)=>sha('MathLAB-stage12-v1|base|112202|'+p+'|'+i).slice(0,32),copy=structuredClone;
function read(q,number,mode,phase,old=false){
 A.equal(q.number,number);A(Array.isArray(q.terms));A.equal(q.ops.length,1);const rec=q.ops[0]==='recip';A(rec||q.ops[0]==='/');A.equal(q.terms.length,rec?1:2);
 const ts=q.terms.map(t=>{A(Array.isArray(t)&&t.length===2&&t.every(Number.isSafeInteger)&&t[1]>0&&gcd(...t)===1);return t;});const [a,b]=ts;
 let n=rec?BigInt(a[1]):BigInt(a[0])*BigInt(b[1]),d=rec?BigInt(a[0]):BigInt(a[1])*BigInt(b[0]);A.notEqual(d,0n);
 if(d<0n){n=-n;d=-d;}const g=bg(n,d),raw=[Number(n),Number(d)],answer=[Number(n/g),Number(d/g)],red=g>1n;A([n,d,n/g,d/g].every(x=>x<=BigInt(Number.MAX_SAFE_INTEGER)&&x>=BigInt(Number.MIN_SAFE_INTEGER)));A.deepEqual(q.answer,answer);
 const form=rec?'R':(isI(a)?'I':'F')+(isI(b)?'I':'F'),id=ids[form+(rec?(isI(a)?'I':'F'):answer[0]===0?'Z':isI(answer)?'I':'F')],sg=sign(a)+(b?sign(b):''),cancel=rec||form==='II'?0:Number(gcd(a[0],b[0])>1)+Number(gcd(a[1],b[1])>1),display=q.attrs?.display;
 const numbers=ts.flatMap(t=>isI(t)?[Math.abs(t[0])]:[Math.abs(t[0]),t[1]]),n2=count(numbers,x=>x>=10),key=b?'D|'+a.join('/')+'|'+b.join('/'):'R|'+a.join('/'),keys=rec?['R|'+pairKey(a,inverse(a))]:['D|'+pairKey(a,b),'M|'+pairKey(a,inverse(b))];
 if(!old){
  A(id!==undefined);A.equal(q.id,String(id));A.deepEqual(Object.keys(q.attrs).sort(),['cancel_pairs','display','form','operand_signs','raw','reduction_required','result_kind']);A.equal(q.attrs.form,form);A.equal(q.attrs.operand_signs,sg);A.equal(q.attrs.result_kind,isI(answer)?'I':'F');A.deepEqual(q.attrs.raw,raw);A.equal(q.attrs.reduction_required,red);A.equal(q.attrs.cancel_pairs,cancel);
  A(display==='normal'||mode==='practice'&&a[0]===0&&b&&b[0]>0&&display==='explicit_plus');
 }
 let label=rec?(isI(a)?'RI':'RF')+'_'+sign(a):a[0]===0?(b[0]<0?'A_ZN':display==='explicit_plus'?'A_ZPplus':'A_ZP'):(form==='II'?(isI(answer)?'A':'B'):{IF:'D',FI:'E',FF:'F'}[form])+'_'+sg;
 return {a,b,answer,raw,red,form,sg,id,cancel,numbers,n2,key,keys,label,rec,display};
}
function makeQ(a,b,number=1){
 const form=b?(isI(a)?'I':'F')+(isI(b)?'I':'F'):'R',n=b?a[0]*b[1]*Math.sign(b[0]):a[1]*Math.sign(a[0]),d=b?a[1]*Math.abs(b[0]):Math.abs(a[0]),g=gcd(n,d),answer=[n/g,d/g],id=ids[form+(b?(n===0?'Z':answer[1]===1?'I':'F'):(isI(a)?'I':'F'))];
 return {number,id:String(id),terms:b?[a,b]:[a],ops:[b?'/':'recip'],answer,attrs:{form,operand_signs:sign(a)+(b?sign(b):''),result_kind:isI(answer)?'I':'F',display:'normal',raw:[n,d],reduction_required:g>1,cancel_pairs:b&&form!=='II'?Number(gcd(a[0],b[0])>1)+Number(gcd(a[1],b[1])>1):0}};
}
function practiceDomain(stage,priorKeys){
 // Signed Cartesian enumeration. For II enumerate possible dividends directly;
 // zero positive labels share mathematical keys. No generated candidate pools.
 const m=stage<4?9:20,groups=new Map(),owner=new Map(),vals=[];
 for(let d=2;d<=m;d++)for(let n=-m;n<=m;n++)if(n&&gcd(n,d)===1)vals.push([n,d]);
 const ints=lim=>Array.from({length:2*lim+1},(_,i)=>i-lim).filter(Boolean).map(n=>[n,1]);
 const ns=ints(m),div=ints(9),prior=new Set(priorKeys);
 names.forEach((x,i)=>{const q=PC[stage-1][i];if(!q)return;const label=x==='A_ZPplus'?'A_ZP':x;if(!groups.has(label))groups.set(label,{group:label,q:0,normal:new Set(),rare:new Set()});groups.get(label).q+=q;});
 function insert(label,a,b){
  if(!groups.has(label)||b&&b[0]===1&&b[1]===1)return;
  const k=b?'D|'+a.join('/')+'|'+b.join('/'):'R|'+a.join('/');if(prior.has(k))return;
  if(owner.has(k))A.equal(owner.get(k),label);owner.set(k,label);
  const row=groups.get(label);(b&&b[0]===-1&&b[1]===1?row.rare:row.normal).add(k);
 }
 if(stage===1||stage===3||stage===5){
  for(const b of div){insert(b[0]>0?'A_ZP':'A_ZN',[0,1],b);
   for(let a=-9*m;a<=9*m;a++)if(a){const x=a/b[0];if(a>0&&b[0]>0)continue;if(Number.isInteger(x)){if(Math.abs(x)<=m)insert('A_'+sign([a,1])+sign(b),[a,1],b);}else if(Math.abs(a)<=m&&Math.abs(b[0])>=2)insert('B_'+sign([a,1])+sign(b),[a,1],b);}
  }
 }
 if(stage!==1&&stage!==3){
  for(const a of ns)insert('RI_'+sign(a),a,null);for(const a of vals)insert('RF_'+sign(a),a,null);
  for(const [group,aa,bb] of [['D',ns,vals],['E',vals,div],['F',vals,vals]])for(const a of aa)for(const b of bb){if(group!=='D'&&a[0]>0&&b[0]>0)continue;insert(group+'_'+sign(a)+sign(b),a,b);}
 }
 const result=[...groups.values()].map(x=>({group:x.group,q:x.q,n:x.normal.size,u:x.rare.size})),gd=result.some(x=>x.q>x.n+x.u),d=sum(result.map(x=>Math.max(0,x.q-x.n)));return {groups:result,status:gd||d>1?'infeasible':'feasible',reason:gd?'group_deficit':d>1?'neg1_deficit':null,neg1Demand:d};
}
function inspectPractice(rs,s,plan,previous){
 const m=s<4?9:20;
 for(const f of rs){const {a,b,answer,form,cancel}=f;
  if(!b){A(a[0]&&Math.abs(a[0])<=m&&a[1]<=m);continue;}
  A(b[0]!==0&&!(b[1]===1&&b[0]===1));
  if(form==='II'){if(isI(answer)){A(Math.abs(b[0])<=9&&Math.abs(answer[0])<=m);}else A(Math.abs(a[0])<=m&&Math.abs(b[0])>=2&&Math.abs(b[0])<=9);}
  else{A(a[0]!==0);for(const [v,l] of [[a,m],[b,form==='FI'?9:m]])A(Math.abs(v[0])>=1&&Math.abs(v[0])<=l&&v[1]<=m);A(cancel!==2||form==='FF');}
 }
 const labels=rs.map(f=>f.label),expect=Object.fromEntries(names.map((x,i)=>[x,PC[s-1][i]])),expand=ix=>ix.flatMap(i=>Array(PC[s-1][i]).fill(names[i])),idx=n=>Array.from({length:n},(_,i)=>i);
 A(same(hist(labels),expect));A.equal(new Set(rs.map(x=>x.key)).size,100);A(count(rs,f=>f.b?.[0]===-1&&isI(f.b))<=1);A.equal(plan.stage,s);A.deepEqual(plan.slots,labels);
 if(s===1)A.deepEqual(labels,expand(idx(9)));
 if(s===2)A.deepEqual(labels,expand([9,10,17,18,19,11,12,13,14,15,16,20,21,22]));
 if(s===4)A.deepEqual(labels.slice(0,8),[9,10,11,12].flatMap(i=>[names[i],names[i]]));
 if(s===5){A(same(hist(labels.slice(0,28)),hist(expand(idx(9)))));A.deepEqual(labels.slice(28,38),expand([9,10,11,12]));A(same(hist(labels.slice(38)),hist(expand(idx(10).map(i=>i+13)))));}
 const old=new Set(previous.map(f=>f.key)),reused=count(rs,f=>old.has(f.key));let proof;
 if(reused){proof=practiceDomain(s,[...old]);A.equal(proof.status,'infeasible');A.equal(plan.reuse_fallback,true);A.equal(plan.reused,reused);A.equal(plan.proof.status,'infeasible');A.equal(plan.proof.reason,proof.reason);A.deepEqual(plan.proof.groups,proof.groups);}
 else A.deepEqual(Object.keys(plan).sort(),['slots','stage']);
 const frequency=hist(rs.flatMap(r=>r.numbers)),cumulative=hist([...previous,...rs].flatMap(r=>r.numbers));return {reused,proof,frequency,frequencySumsq:sum(Object.values(frequency).map(x=>x*x)),cumulativeSumsq:sum(Object.values(cumulative).map(x=>x*x)),minus1:count(rs,f=>f.b?.[0]===-1&&isI(f.b)),reductionPairs:hist(rs.filter(r=>!r.rec&&r.form!=='II').map(r=>r.cancel))};
}
function examFacts(rs,p,plan){
 const ds=rs.filter(f=>!f.rec),r=rs.filter(f=>f.rec),fd=ds.filter(f=>f.form!=='II'),ft={early:{II:8},middle:{R:2,IF:2,FI:2,FF:2},late:{II:2,IF:2,FI:2,FF:2}}[p],it={early:{II:4},middle:{IF:2,FF:1},late:{II:1,IF:1,FF:1}}[p];
 for(const x of rs){const {a,b,form,answer,raw,red,n2}=x,[ic,fc,rc]={early:[9,18,81],middle:[81,81,81],late:[99,99,180]}[p];A(a[0]&&(!b||b[0]));A.equal(x.display,'normal');A(Math.abs(raw[0])<=rc&&raw[1]<=rc);A(isI(answer)?Math.abs(answer[0])<=ic:Math.abs(answer[0])<=fc&&answer[1]<=fc);
  if(x.rec){A.equal(p,'middle');A(Math.abs(a[0])!==a[1]);A(isI(a)?Math.abs(a[0])>=2&&Math.abs(a[0])<=9:Math.abs(a[0])<=9&&a[1]<=9);continue;}
  A(!(a[0]>0&&b[0]>0));A(!(isI(b)&&b[0]===1));if(p==='middle')A(!(isI(b)&&b[0]===-1));
  if(form==='II'){A.notEqual(p,'middle');const range=p==='early'?(isI(answer)?[81,9,9]:[18,18,Infinity]):isI(answer)?[180,9,20]:[36,9,Infinity];A(Math.abs(a[0])<=range[0]&&Math.abs(b[0])<=range[1]&&Math.abs(answer[0])/answer[1]<=range[2]);}
  else{A.notEqual(p,'early');const [il,bl,fl]=p==='middle'?[9,9,9]:[20,9,12];for(const [t,l] of [[a,il],[b,bl]])A(isI(t)?Math.abs(t[0])<=l:Math.abs(t[0])<=fl&&t[1]<=fl);A(n2<=(p==='late'?1:0));A(!isI(answer)||red);}
 }
 A(same(hist(rs.map(f=>f.form)),ft));A(same(hist(ds.filter(f=>isI(f.answer)).map(f=>f.form)),it));
 const signs=hist(ds.map(f=>f.sg)),ips=count(ds,f=>isI(f.answer)&&f.answer[0]>0),obs={};
 if(p==='early'){A.equal(signs.NN,3);A.deepEqual([signs.PN,signs.NP].sort(),[2,3]);A([1,2].includes(ips));A.equal(count(ds,f=>!isI(f.answer)&&f.answer[0]>0),3-ips);A.equal(count(ds,f=>!isI(f.answer)&&f.red),3);obs.early_pn=String(signs.PN);obs.early_int_positive=String(ips);A.equal(plan.pn_count,signs.PN);A.equal(plan.integer_positive,ips);}
 if(p==='middle'){
  A(rs.slice(0,2).every(f=>f.rec));A.equal(r.length,2);const ri=r.find(f=>isI(f.a)),rf=r.find(f=>!isI(f.a));A(ri&&rf);A.equal(sign(ri.a)===sign(rf.a),false);
  A(same(signs,{NN:2,PN:2,NP:2}));const combos=['IF','FI','FF'].map(t=>ds.filter(f=>f.form===t).map(f=>f.sg).sort().join(','));A.deepEqual([...combos].sort(),['NN,NP','NN,PN','NP,PN']);A.deepEqual(plan.division_sign_pairs.map(x=>x.slice().sort().join(',')),combos);A.equal(plan.reciprocal_integer_sign,sign(ri.a));A.equal(plan.reciprocal_fraction_class,{U:'R0',T:'R1',K:'R2'}[fk(rf.a)]);
  const code=s=>({PN:'+-',NP:'-+',NN:'--'})[s];obs.middle_sign_assignment=['IF','FI','FF'].map(t=>ds.filter(f=>f.form===t).map(f=>code(f.sg)).sort().join(',')).join('/');obs.middle_recip_int_sign=ri.a[0]>0?'+':'-';obs.middle_recip_frac_kind=fk(rf.a);obs.middle_first_reciprocal=isI(rs[0].a)?'RI':'RF';
 }
 if(p==='late'){
  A(same(signs,{NN:4,PN:2,NP:2}));A(['II','IF','FI','FF'].every(t=>count(ds,f=>f.form===t&&f.answer[0]>0)===1));
  const ii=ds.find(f=>f.form==='II'&&isI(f.answer)),ff=ds.find(f=>f.form==='II'&&!isI(f.answer)),pn=['II','IF','FI','FF'].filter(t=>ds.some(f=>f.form===t&&f.sg==='PN')),digits=count(fd,f=>f.n2>0);
  A([2,3].includes(digits));A.deepEqual(plan.pn_types,pn);A.equal(plan.positive_integer_II,ii.answer[0]>0);A.equal(plan.II_fraction_reduced,ff.red);A.equal(plan.two_digit_fraction_divisions,digits);Object.assign(obs,{late_sign_assignment:pn.join(','),late_ii_int_sign:ii.answer[0]>0?'+':'-',late_ii_frac_red:String(Number(ff.red)),late_two_digit:String(digits)});
 }
 if(p!=='early'){
  A(same(hist(fd.flatMap(f=>[f.a,f.b]).filter(t=>!isI(t)).map(fk)),p==='middle'?{U:2,T:4,K:2}:{U:1,T:3,K:4}));
  const ff=fd.filter(f=>f.form==='FF').map(f=>[f.a,f.b].map(a=>Math.abs(a[0])<a[1]?'T':'K').join(''));
  A(p==='middle'?ff.includes('TT'):new Set(ff).size===2);
  A(same(hist(fd.map(f=>String(isI(f.answer))+','+f.red)),p==='middle'?{'true,true':3,'false,true':1,'false,false':2}:{'true,true':2,'false,true':3,'false,false':1}));
 }
 A.equal(count(rs,f=>f.answer[0]>0),p==='late'?4:3);A(count(ds,f=>f.b[0]===-1&&isI(f.b))<=Number(p!=='middle'));A.equal(new Set(rs.flatMap(f=>f.keys)).size,sum(rs.map(f=>f.keys.length)));A.equal(new Set(rs.map(f=>absKey(f.answer))).size,8);
 const slots=plan.slots;A.equal(slots.length,8);const fits=(f,s)=>f.form===s[0]&&f.sg===s[1]&&(f.rec?(isI(f.a)?'RI':{U:'R0',T:'R1',K:'R2'}[fk(f.a)]):isI(f.answer)?'I':'F')===s[2]&&(s[3]===null||f.red===s[3]);
 const match=(i,left)=>i===slots.length?!left.length:left.some(j=>fits(rs[j],slots[i])&&match(i+1,left.filter(k=>k!==j)));A(match(0,rs.map((_,i)=>i)));
 const ai=ds.filter(f=>isI(f.answer)).map(f=>Math.abs(f.answer[0])),af=ds.filter(f=>!isI(f.answer)).map(f=>abs(f.answer));
 const target={early:[[1,2,1],[1,2,1],[3,1,0]],middle:[[1,1,1],[1,1,1,0],[2,1,0]],late:[[1,1,3],[1,1,0,1],[2,2,1]]}[p],actual=[['U','T','K'].map(k=>count(af,f=>fk(f)===k)),(p==='early'?[[1,3],[4,6],[7,9]]:[[1,5],[6,10],[11,20],[21,99]]).map(([l,h])=>count(ai,x=>x>=l&&x<=h)),[[2,9],[10,20],[21,99]].map(([l,h])=>count(af,x=>Math.max(...x)>=l&&Math.max(...x)<=h))];
 const axes=actual.map((a,i)=>sum(a.map((x,j)=>Math.abs(x-target[i][j])))/2),L=sum(axes),frequency=hist(rs.flatMap(f=>f.numbers));let sl=0,sh=0,nl=0,nh=0;for(const [k,v] of Object.entries(frequency)){if(+k<10){sl+=v*v;nl+=v;}else{sh+=v*v;nh+=v;}}A.equal(nl+nh,{early:16,middle:23,late:24}[p]);
 const lo=nl?9*sl/nl**2-1:0,hi=nh?171*sh/nh**2-1:0;
 return {obs,metrics:{target_axes:axes,target_L:L,target_exact:Number(L===0),frequency,frequencyScore:p==='late'?(lo+hi)/2:sl+sh,rawLow:sl,rawHigh:sh,normalizedLow:lo,normalizedHigh:hi}};
}
function audit(req,set,m){
 A.equal(set.material,'112202');A.equal(set.material,req.material);A.equal(set.mode,req.mode);A.equal(set.phase,req.phase);A.equal(set.seed,req.seed);A.equal(set.generationVersion,m.generationVersion);A.equal(set.problemSetId,m.problemSetId);const p=req.mode==='practice',n=p?100:8;A.equal(set.questions.length,n);A.equal(req.count,n);
 const rs=set.questions.map((q,i)=>read(q,(p?(req.phase-1)*100:0)+i+1,req.mode,req.phase)),old=req.previous.map((q,i)=>read(q,i+1,req.mode,p?Math.floor(i/100)+1:req.phase,!p));
 if(p)return {metrics:inspectPractice(rs,req.phase,set.plan,old),obs:{},ids:[...new Set(rs.map(f=>f.id))]};
 const r=examFacts(rs,req.phase,set.plan),keys=new Set(old.flatMap(f=>f.keys));r.metrics.previousOverlap=count(rs,f=>f.keys.some(k=>keys.has(k)));r.ids=[...new Set(rs.map(f=>f.id))];return r;
}
module.exports={audit,read,practiceDomain,examFacts,seed};

// Independent bit-level PRNG from the approved FNV-1a32 / Mulberry32.
function R(seed,salt){
 let h=2166136261,s=seed+'|'+salt;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
 return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
function permute(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function expectedPlan(phase,seed){
 const r=R(seed,'plan'),pick=a=>a[Math.floor(r()*a.length)],slots=[],push=(t,s,k,red=null)=>slots.push([t,s,k,red]);let log;
 if(phase==='early'){
  const ip=pick([1,2]),pn=pick([2,3]);log={integer_positive:ip,pn_count:pn};
  const i=permute([...Array(ip).fill('NN'),...Array(4-ip).fill('?')],r),f=permute([...Array(3-ip).fill('NN'),...Array(1+ip).fill('?')],r),ss=permute([...Array(pn).fill('PN'),...Array(5-pn).fill('NP')],r),red=permute([false,true,true,true],r);
  i.forEach(s=>push('II',s==='?'?ss.pop():s,'I'));f.forEach((s,j)=>push('II',s==='?'?ss.pop():s,'F',red[j]));
 }else if(phase==='middle'){
  const ris=pick(['P','N']),rf=pick(['R0','R1','R2','R2']),combos=permute([['PN','NP'],['PN','NN'],['NP','NN']],r);log={reciprocal_integer_sign:ris,reciprocal_fraction_class:rf,division_sign_pairs:combos};push('R',ris,'RI',false);push('R',ris==='N'?'P':'N',rf,false);
  for(const [i,t] of ['IF','FI','FF'].entries())for(const [j,s] of permute(combos[i],r).entries()){const k=[['I','I'],['F','F'],['I','F']][i][j];push(t,s,k,k==='I'?true:null);}
 }else{
  const ix=permute([0,1,2,3],r).slice(0,2),ip=r()<.5,red=r()<.75,d=pick([2,3]),ts=['II','IF','FI','FF'];log={positive_integer_II:ip,II_fraction_reduced:red,pn_types:ts.filter((_,i)=>ix.includes(i)),two_digit_fraction_divisions:d};
  for(const [i,t] of ts.entries()){let ss=['NN',ix.includes(i)?'PN':'NP'];ss=t==='II'?(ip?ss:ss.slice().reverse()):permute(ss,r);
   ss.forEach((s,j)=>{const k=[['I','F'],['I','F'],['F','F'],['I','F']][i][j];push(t,s,k,t==='II'&&k==='F'?red:t!=='II'&&k==='I'?true:null);});}
 }
 return {...log,slots};
}
function expectedOrder(stage,seed){
 const r=R(seed,'practice-order'+stage),cts=PC[stage-1].slice(),ab=[0,1,2,3,4,5,6,7,8],c=[9,10,11,12],fd=[13,14,15,16,17,18,19,20,21,22],expand=ix=>ix.flatMap(i=>Array(cts[i]).fill(names[i]));
 if(stage===1)return expand(ab);
 if(stage===2)return expand([9,10,17,18,19,11,12,13,14,15,16,20,21,22]);
 if(stage===3)return permute(expand(ab),r);
 if(stage===4){const h=c.flatMap(i=>[names[i],names[i]]);c.forEach(i=>cts[i]-=2);return [...h,...permute(expand([...c,...fd]),r)];}
 return [...permute(expand(ab),r),...expand(c),...permute(expand(fd),r)];
}
const probability={
 early:{early_pn:{2:.5,3:.5},early_int_positive:{1:.5,2:.5}},
 middle:{middle_sign_assignment:Object.fromEntries((()=>{const a=['+-,-+','+-,--','-+,--'];return a.flatMap((x,i)=>a.filter((_,j)=>j!==i).map(y=>[x,y,a.find(z=>z!==x&&z!==y)].join('/')));})().map(x=>[x,1/6])),middle_recip_int_sign:{'+':.5,'-':.5},middle_recip_frac_kind:{U:.25,T:.25,K:.5},middle_first_reciprocal:{RI:.5,RF:.5}},
 late:{late_sign_assignment:Object.fromEntries(['II,IF','II,FI','II,FF','IF,FI','IF,FF','FI,FF'].map(k=>[k,1/6])),late_ii_int_sign:{'+':.5,'-':.5},late_ii_frac_red:{1:.75,0:.25},late_two_digit:{2:.5,3:.5}}
};
function stat(a){if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),p=q=>s[Math.max(0,Math.ceil(s.length*q)-1)];return {first:a[0],mean:sum(a)/a.length,median:s.length%2?p(.5):(s[s.length/2-1]+s[s.length/2])/2,p95:p(.95),p99:p(.99),max:s.at(-1)};}
module.exports={...module.exports,expectedPlan,expectedOrder,probability,stat};
if(require.main===module)(async()=>{
 const base=fs.existsSync(path.join(__dirname,'../mathlab/112202_mathlab.js'))?path.join(__dirname,'../mathlab'):path.join(__dirname,'../../source/mathlab');
 const E=require(path.join(base,'mathlab_engine.js')),M=require(path.join(base,'112202_mathlab.js')),meta=M.metadata,source=fs.readFileSync(path.join(base,'112202_mathlab.js'),'utf8'),phaseArg=process.argv.indexOf('--phase'),selected=phaseArg>=0?process.argv[phaseArg+1]:'all';
 A(['all','practice','early','middle','late'].includes(selected));const result={sourceSHA:sha(source),cases:[],practice:[],exam:{},contrast:{},bounds:{},environment:{node:process.version,os:os.platform(),cpu:os.cpus()[0]?.model,arch:os.arch(),parallelism:'serial per phase process'},preregister:{N:2000,seed:'MathLAB-stage12-v1|base|112202|phase|i SHA256 first128bit',statistical:'5 sigma each category',contrastFirst:200},splitTiming:{}};
 const test=async(name,fn)=>{try{await fn();result.cases.push({name,pass:true});}catch(e){result.cases.push({name,pass:false,error:String(e.stack||e)});console.error('FAIL',name,e.message);process.exitCode=1;}};
 const fixtures={};
 await test('formal metadata and fixed phase transitions',()=>{
  A.equal(meta.materialId,'112202');A.equal(meta.materialName,'除法');A.equal(meta.generationVersion,4);A.equal(meta.problemSetId,'112202-main');A.equal(meta.learningStageEnd,2);A.deepEqual(meta.prerequisiteMaterials,['112201']);A.deepEqual(meta.examConfig.phases,['early','middle','late']);A.equal(meta.examConfig.questionCount,8);A.equal(meta.examConfig.rowTimeSeconds,30);A.equal(meta.examConfig.totalTimeSeconds,300);A.equal(meta.examConfig.lpLimit,5);A.equal(meta.examConfig.tpLimit,3);A.equal(meta.examConfig.rowTimeoutMode,'cumulative');A.deepEqual(meta.examConfig.transitions,[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:3,cumulativeStars:300}]);
 });
 // Test-only OFF variant: stop the frequency coordinate pass, leaving history
 // pass and every upper-priority search intact. Marker verified against freeze.
 const examNeedle=/rows=improve\(([^;]*?)[,]true\)/g,offNeedle='const sc=sum([...cc].map(([v,n])=>2*(freqs.get(v)||0)*n+n*n));';
 const offSource=source.replace(examNeedle,'rows=improve($1,false)').replace(offNeedle,'const sc=0;');
 let OFF=null;
 await test('test-only isolated OFF variant construction',()=>{A.notEqual(offSource,source);A.equal([...source.matchAll(examNeedle)].length,1);A.equal(source.split(offNeedle).length,2);const c=vm.createContext({MathLABEngine:E,performance});vm.runInContext(offSource,c);OFF=c.MathLabMaterial;result.contrast.offSHA=sha(offSource);});
 if(selected==='all'||selected==='practice'){
  let previous=[],all=0,replay=0;
  await test('actual 500 practice and 500 same-seed replay',async()=>{
   for(let s=1;s<=5;s++){
    const req={material:'112202',mode:'practice',phase:s,seed:E.practiceSeed(meta,s),count:100,previous:copy(previous)},t=performance.now(),g=await E.execute(copy(req),M),ms=performance.now()-t;
    A(g.ok,JSON.stringify(g));const r=audit(req,g.set,meta);A.deepEqual(g.set.plan.slots,expectedOrder(s,req.seed));const rep=await E.execute(copy(req),M);A(rep.ok,JSON.stringify(rep));A.deepEqual(rep.set,g.set);all+=100;replay+=100;fixtures['S'+s]={req,set:g.set};previous.push(...g.set.questions);
    result.practice.push({stage:s,seed:req.seed,questions:g.set.questions,plan:g.set.plan,previous:req.previous,metrics:r.metrics,ids:r.ids,ms,replayEqual:true});
    if(OFF){const off=JSON.parse(JSON.stringify(OFF.generate(copy(req))));const auditOff=audit(req,off,meta);A.equal(OFF.validate(req,off).ok,true);A.deepEqual(off.plan.slots,g.set.plan.slots);result.practice.at(-1).comparison={offQuestions:off.questions,offPlan:off.plan,offMetrics:auditOff.metrics,upperEqual:r.metrics.reused===auditOff.metrics.reused};}
   }A.equal(all,500);A.equal(replay,500);
  });
  result.practiceCount={all,replay};
  await test('independent full-domain normal/rare proof and observed prior layers',()=>{for(const row of result.practice){const prior=row.previous.map(q=>read(q,q.number,'practice',Math.ceil(q.number/100)).key),d=practiceDomain(row.stage,prior);result.bounds['practiceS'+row.stage]=d;if(!row.metrics.reused)A.equal(d.status,'feasible');else A.equal(d.status,'infeasible');}});
  await test('math ID boundary all10 independent classification',()=>{const rows=[[[2,1],[-2,1]],[[3,1],[-2,1]],[[0,1],[-2,1]],[[2,1]],[[2,3]],[[2,1],[-1,2]],[[2,1],[-3,4]],[[2,3],[-2,1]],[[2,3],[-1,3]],[[2,3],[-3,4]]];for(let i=0;i<rows.length;i++){const a=rows[i][0],b=rows[i][1],f=b?(isI(a)?'I':'F')+(isI(b)?'I':'F'):'R',n=b?BigInt(a[0])*BigInt(b[1]):BigInt(a[1]),d=b?BigInt(a[1])*BigInt(b[0]):BigInt(a[0]),g=bg(n,d);A.equal(ids[f+(b?(n===0n?'Z':d/g===1n||d/g===-1n?'I':'F'):isI(a)?'I':'F')],i);}});
 }
 for(const phase of ['early','middle','late'])if(selected==='all'||selected===phase){
  let previous=[],attempts=[],times=[],exTime=[],comparison=[],observed={},failed=0,invalid=0,deadline=0,success=0,axes=[0,0,0],allL=0,exact=0,overlap=0,fscore=0,rawlo=0,rawhi=0,splitGen=[],splitVal=[],splitMatched=0,splitFailed=0;
  for(let i=0;i<2000;i++){
   const req={material:'112202',mode:'exam',phase,seed:seed(phase,i),count:8,previous:copy(previous)},t=performance.now();let g,error=null,ind=null;
   try{g=await E.execute(copy(req),M);if(!g.ok)throw Error(JSON.stringify(g));}catch(e){error=String(e.message||e);failed++;}
   const ms=performance.now()-t;times.push(ms);if(ms>=3000){deadline++;error=error||'deadline>=3000';}
   if(!error){const et=performance.now();try{ind=audit(req,g.set,meta);A.deepEqual(g.set.plan,expectedPlan(phase,req.seed));if(phase==='middle')A.equal(ind.obs.middle_first_reciprocal,R(req.seed,'order')()<.5?'RF':'RI');}catch(e){invalid++;error=String(e.stack||e);}exTime.push(performance.now()-et);}
   attempts.push({i,seed:req.seed,previous:req.previous,questions:g?.set?.questions,plan:g?.set?.plan,ms,ok:!error,error,independent:ind});
   if(error)continue;
   if(i===0)fixtures[phase]={req,set:g.set};success++;let z=ind.metrics;axes=axes.map((x,j)=>x+z.target_axes[j]);allL+=z.target_L;exact+=z.target_exact;overlap+=z.previousOverlap;fscore+=z.frequencyScore;rawlo+=z.rawLow;rawhi+=z.rawHigh;for(const [k,v] of Object.entries(ind.obs)){observed[k]??={};observed[k][v]=(observed[k][v]||0)+1;}
   // Same-request extra generation and validator split measurements.
   const a=performance.now(),again=M.generate(copy(req)),b=performance.now(),vr=M.validate(copy(req),again),c=performance.now();splitGen.push(b-a);splitVal.push(c-b);if(vr.ok&&JSON.stringify(again.questions)===JSON.stringify(g.set.questions)&&JSON.stringify(again.plan)===JSON.stringify(g.set.plan))splitMatched++;else splitFailed++;
   if(i<200&&OFF){try{const off=JSON.parse(JSON.stringify(OFF.generate(copy(req)))),u=audit(req,off,meta);A.deepEqual(g.set.plan,off.plan);A(OFF.validate(req,off).ok);comparison.push({seed:req.seed,previous:req.previous,on:z,off:u.metrics,offQuestions:off.questions,plan:off.plan,upperEqual:z.target_L===u.metrics.target_L&&z.previousOverlap===u.metrics.previousOverlap});}catch(e){comparison.push({seed:req.seed,error:String(e.stack||e)});}}
   previous=copy(g.set.questions);if((i+1)%500===0)console.log(phase,i+1,success,failed,invalid,deadline);
  }
  const probs={};for(const [k,dist] of Object.entries(probability[phase]))for(const [v,p] of Object.entries(dist)){const actual=observed[k]?.[v]||0,tol=5*Math.sqrt(2000*p*(1-p));probs[k+'='+v]={actual,n:2000,p,low:Math.ceil(2000*p-tol),high:Math.floor(2000*p+tol),pass:Math.abs(actual-2000*p)<=tol};}
  result.exam[phase]={planned:2000,successful:success,failed,invalid,deadline,judgeFails:null,attempts,timing:stat(times),externalTiming:stat(exTime),probabilities:probs,bandExact:exact,bandL1:allL,targetAxes:axes,previousOverlap:overlap,frequency:fscore/Math.max(1,success),rawFrequency:[rawlo/Math.max(1,success),rawhi/Math.max(1,success)],comparison};
  result.splitTiming[phase]={generation:stat(splitGen),validation:stat(splitVal),matched:splitMatched,failed:splitFailed};
  await test(phase+' full2000 fixed+raw+seed+deadline',()=>{A.equal(success,2000);A.equal(failed+invalid+deadline,0);A.equal(new Set(attempts.map(x=>JSON.stringify(x.questions))).size,2000);});
  await test(phase+' probability all categories',()=>{A(Object.values(probs).every(x=>x.pass),JSON.stringify(Object.entries(probs).filter(([,x])=>!x.pass)));});
  await test(phase+' split replay all same',()=>{A.equal(splitMatched,2000);A.equal(splitFailed,0);});
  await test(phase+' frequency OFF controlled',()=>{A.equal(comparison.length,200);A(comparison.every(x=>!x.error),JSON.stringify(comparison.filter(x=>x.error).slice(0,1)));});
  const eq=comparison.filter(x=>x.upperEqual);result.contrast[phase]={total:comparison.length,successful:comparison.filter(x=>!x.error).length,upperEqual:eq.length,meanOn:eq.length?sum(eq.map(x=>x.on.frequencyScore))/eq.length:null,meanOff:eq.length?sum(eq.map(x=>x.off.frequencyScore))/eq.length:null,improved:count(eq,x=>x.on.frequencyScore<x.off.frequencyScore),equal:count(eq,x=>x.on.frequencyScore===x.off.frequencyScore),worse:count(eq,x=>x.on.frequencyScore>x.off.frequencyScore)};
  if(phase==='early'||phase==='middle')await test(phase==='early'?'D-only collision rejected independent of M':'M-only collision rejected independently of D',()=>{
   const d=copy(fixtures[phase]),pos=phase==='early'?0:2,a=phase==='early'?makeQ([2,1],[-3,1],pos+1):makeQ([2,1],[-2,3],pos+1),b=phase==='early'?makeQ([3,1],[-2,1],pos+2):makeQ([-3,2],[1,2],pos+2);
   const ar=read(a,pos+1,'exam',phase),br=read(b,pos+2,'exam',phase);if(phase==='early'){A.equal(ar.keys[0],br.keys[0]);A.notEqual(ar.keys[1],br.keys[1]);}else{A.notEqual(ar.keys[0],br.keys[0]);A.equal(ar.keys[1],br.keys[1]);}
   d.set.questions[pos]=a;d.set.questions[pos+1]=b;A.throws(()=>audit(d.req,d.set,meta));const v=M.validate(d.req,d.set);A.equal(v.ok,false);A(v.errors.some(e=>e.detail.includes('V10 structural duplicate')),JSON.stringify(v.errors));result.bounds[phase+'Collision']={keys:[ar.keys,br.keys],errors:v.errors};
  });
  if(fixtures[phase])await test(phase+' raw malformed/attrs/plan/version/duplicate mutations',()=>{
   for(const change of [d=>d.set.questions[0].answer=[999,1],d=>d.set.questions[0].id='99',d=>d.set.questions[0].attrs.raw=[99,1],d=>d.set.questions[0].number=99,d=>d.set.generationVersion++,d=>d.set.problemSetId='wrong',d=>d.set.questions[1]={...copy(d.set.questions[0]),number:2},d=>d.set.plan.slots.pop()]){const d=copy(fixtures[phase]);change(d);A.throws(()=>audit(d.req,d.set,meta));A.equal(M.validate(d.req,d.set).ok,false);}
  });
 }
 const out={...result,total:result.cases.length,pass:count(result.cases,x=>x.pass),fail:count(result.cases,x=>!x.pass)};if(out.fail>0)process.exitCode=1;const j=process.argv.indexOf('--json');if(j>=0)fs.writeFileSync(process.argv[j+1],JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({sourceSHA:out.sourceSHA,total:out.total,pass:out.pass,fail:out.fail,practice:out.practiceCount,exam:Object.fromEntries(Object.entries(out.exam).map(([k,v])=>[k,{planned:v.planned,successful:v.successful,failed:v.failed,invalid:v.invalid,deadline:v.deadline,timing:v.timing,probabilities:v.probabilities,targetAxes:v.targetAxes,comparison:v.comparison.length}])),contrast:out.contrast}));
})().catch(e=>{console.error(e);process.exitCode=1});
