// Independent formal 112104 audit. Expectations transcribed from formal §2–9,
// not from the current product source. Test-only alternate seed and scoring VM.
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),C=require('node:crypto'),vm=require('node:vm'),path=require('node:path');
global.window=global;const E=require('../mathlab/mathlab_engine.js');global.MathLABEngine=E;
const J=require('../mathlab/mathlab_judgment.js');
const sha=x=>C.createHash('sha256').update(x).digest('hex'),raw=JSON.stringify,clone=structuredClone,eq=(a,b)=>raw(a)===raw(b);
const sum=xs=>xs.reduce((a,b)=>a+b,0),seq=n=>Array.from({length:n},(_,i)=>i),counts=(xs,vs)=>vs.map(v=>xs.filter(x=>x===v).length),count=(xs,f)=>xs.filter(f).length,sort=xs=>[...xs].sort(),cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;};
const abs=x=>x<0n?-x:x,gcd=(a,b)=>b===0n?abs(a):gcd(b,a%b),lcm=(a,b)=>a*b/gcd(a,b);
const shapes=['FF','IF','FI','FFF','IFF','FIF','FFI','IIF','IFI','FII'],ops3=['++','+-','-+','--'],ids=new Map(shapes.flatMap((s,i)=>(i<3?['+','-']:ops3).map(o=>s+o)).map((v,i)=>[v,String(i)]));
const PI=[[80,10,10,0,0,0,0,0,0,0],[64,8,8,8,3,3,3,1,1,1],[56,7,7,12,4,4,4,2,2,2],[48,6,6,16,6,6,6,2,2,2],[40,5,5,20,7,7,7,3,3,3]];
const DC=[...'ABCDEFGHI',null],PC=[[20,20,20,20,0,0,0,0,0,20],[12,18,23,20,1,2,2,1,2,19],[8,14,24,22,1,3,3,2,3,20],[7,13,24,22,2,4,3,3,4,18],[6,11,22,22,2,4,4,5,5,19]];
const TKS=['T','K','TT','TK','KT','KK','TTT','TTK','TKT','TKK','KTT','KTK','KKT','KKK'],PT=[[12,8,48,12,12,8,0,0,0,0,0,0,0,0],[12,7,40,12,12,9,3,1,1,1,1,0,1,0],[12,8,36,11,11,10,2,2,2,1,2,1,1,1],[10,8,30,12,12,12,2,2,2,2,2,2,2,2],[9,10,25,12,12,12,2,3,3,3,3,2,2,2]];
const PR=[[84,8,6,2],[78,14,6,2],[74,20,4,2],[70,24,4,2],[66,28,4,2]],PA=[[58,34,6,2],[50,42,6,2],[48,46,4,2],[46,48,4,2],[44,50,4,2]];
const LIM=[[5,9,9,24],[5,9,9,36],[9,12,10,48],[9,15,12,60],[9,15,12,60]],Ntot=[[20,180,180],[31,189,189],[38,192,192],[42,198,198],[49,201,201]];
const middle=['M1','M2','M3','M4','M5','M6','M7'];
const B1=[['A','FF',7,6],['B','FF',6,7],['C','FF',7,6],['D','FF',6,7],[null,'IF',4,3],[null,'FI',3,4]],BM=[middle,middle,middle,middle,['M1','M5','M7'],['M2','M4','M6']];
const key=ts=>sort(ts.map(([n,d])=>n+'/'+d)).join('|');
const opposite=ts=>ts.map(([n,d])=>[-n,d]);
const exkey=ts=>[key(ts),key(opposite(ts))].sort()[0];
function denClass(ds){
 const d=ds.filter(x=>x!==1).sort((a,b)=>a-b),L=d.reduce((a,b)=>lcm(a,BigInt(b)),1n);
 if(d.length<2)return null;
 if(d.length===2)return d[0]===d[1]?'A':L===BigInt(d[1])?'B':gcd(BigInt(d[0]),BigInt(d[1]))===1n?'C':'D';
 if(d[0]===d[2])return 'E';if(L===BigInt(d[2]))return 'F';
 if(new Set(d).size===2)return 'G';
 return [[0,1],[1,2],[0,2]].every(([a,b])=>gcd(BigInt(d[a]),BigInt(d[b]))===1n)?'H':'I';
}
function row(q){
 const z=q.terms,o=q.ops.join(''),sh=z.map(t=>t[1]===1?'I':'F').join('');
 A.ok(ids.has(sh+o));A.equal(q.id,ids.get(sh+o));A.equal(q.ops.length,z.length-1);
 for(const t of z){A.ok(Array.isArray(t)&&t.length===2&&t.every(Number.isSafeInteger));A.ok(t[0]!==0&&t[1]>0&&gcd(BigInt(t[0]),BigInt(t[1]))===1n);}
 const e=z.map(([n,d],j)=>[j&&o[j-1]==='-'?-n:n,d]),L=z.reduce((a,t)=>lcm(a,BigInt(t[1])),1n);
 const ns=e.map(([n,d])=>BigInt(n)*L/BigInt(d)),N=ns.reduce((a,b)=>a+b,0n),g=gcd(N,L),a=[Number(N/g),Number(L/g)];
 A.deepEqual(q.answer,a);
 const r=N===0n?3:N%L===0n?2:g>1n?1:0,c=denClass(z.map(t=>t[1])),tk=z.filter(t=>t[1]>1).map(([n,d])=>Math.abs(n)<d?'T':'K').join(''),kind=a[0]===0?'zero':a[1]===1?'integer':Math.abs(a[0])<a[1]?'T':'K';
 const neg=count(z,t=>t[0]<0),en=count(e,t=>t[0]<0),f=z[0][0]>0,h=z[1][0]>0,p=z.length===3?o:o==='+'?(f?(h?'P1':'M1'):(h?'M2':'M3')):(f?(h?(a[0]>=0?'P2':'M4'):'M5'):(h?'M6':'M7'));
 const dk=z.filter(t=>t[1]>1).map(t=>t[1]).sort((a,b)=>a-b).join(','),dig=sum(z.map(([n,d])=>+(Math.abs(n)>=10)+ +(d>=10)));
 return {z,o,sh,e,a,L:Number(L),ns:ns.map(Number),N:Number(N),r,c,tk,kind,p,imp:count([...tk],v=>v==='K'),dig,neg,en,dk,id:q.id,key:key(e),exkey:exkey(e),difficulty:[Number(L),Math.max(...z.map(t=>t[1])),Math.max(...ns.map(x=>Number(abs(x)))),Number(abs(N))]};
}
const qcounts=(rs,p,vs,want)=>A.deepEqual(counts(rs.map(r=>r[p]),vs),want,p);
const perms=a=>a.length?a.flatMap((v,i)=>perms(a.filter((_,j)=>i!==j)).map(r=>[v,...r])):[[]];
function orderScore(rs){return [sum(seq(4).map(i=>+(rs[i].o===rs[i+1].o&&rs[i].o===rs[i+2].o)+ +(rs[i].a[0]!==0&&Math.sign(rs[i].a[0])===Math.sign(rs[i+1].a[0])&&Math.sign(rs[i].a[0])===Math.sign(rs[i+2].a[0])))),count(rs.slice(1),(r,i)=>r.r===rs[i].r)];}
const contains=(small,big)=>{const b=big.map(t=>t.join('/'));return small.every(t=>{const i=b.indexOf(t.join('/'));if(i<0)return false;b.splice(i,1);return true})};
const freq=values=>Object.fromEntries([...new Set(values)].map(v=>[v,count(values,x=>x===v)]));
const fracTargets={early:[3,[0,1,2,2,1,0],[3,1,1]],late1:[2,[0,1,1,2,1,1],[2,2,1]],late2:[2,[1,1,1,2,1,0],[2,2,1]],late3:[3,[0,1,2,1,1,1],[2,2,2]]};
function metrics(rs,mode,phase,previous){
 const gs=mode==='practice'?[[],[],[]]:[[],[],[],[]];
 for(const r of rs)for(const[n,d]of r.z){if(mode==='practice'){gs[d===1?0:1].push(Math.abs(n));if(d>1)gs[2].push(d)}else{gs[+(Math.abs(n)>=10)].push(Math.abs(n));if(d>1)gs[2+ +(d>=10)].push(d)}}
 const fs=gs.map(freq),scores=fs.map((f,i)=>{const N=gs[i].length;if(mode==='practice')return N===0?0:((phase===1?[5,35,12]:LIM[phase-1])[i]-(i===2?1:0))*sum(Object.values(f).map(v=>v*v))/Ntot[phase-1][i]**2;return N<2?0:sum(Object.values(f).map(v=>v*(v-1)))/(N*(N-1))});
 const pk=new Set(previous.map(q=>mode==='practice'?row(q).key:row(q).exkey)),overlap=count(rs,r=>pk.has(mode==='practice'?r.key:r.exkey));
 const out={frequency:sum(scores),frequencyGroups:scores,frequencies:fs,overlap,ids:freq(rs.map(r=>r.id))};
 if(mode==='practice'&&phase>=4)out.singleDenDeviation=sum(seq(11).map(j=>{const n=count(rs,r=>r.dk===String(j+2));return Math.max(0,1-n,n-2)}));
 if(mode==='exam'){
  const type=phase==='early'?'early':rs.some(r=>r.r===2)?'late1':rs.some(r=>r.r===3)?'late2':'late3',[tt,mt,kt]=fracTargets[type];
  const M=counts(rs.map(({a:[n,d]})=>!n?0:2*Math.abs(n)<d?1:Math.abs(n)<d?2:Math.abs(n)<2*d?3:Math.abs(n)<3*d?4:5),seq(6)),K=counts(rs.filter(r=>r.kind==='T'||r.kind==='K').map(({a:[n,d]})=>Math.max(Math.abs(n),d)<10?0:Math.max(Math.abs(n),d)<=20?1:2),seq(3));
  const delta=(a,b)=>sum(a.map((x,i)=>Math.abs(x-b[i])))/2;Object.assign(out,{type,T:Math.abs(count(rs,r=>r.kind==='T')-tt),M:delta(M,mt),K:delta(K,kt),MBands:M,KBands:K,order:orderScore(rs)});
 }return out;
}
function analyze(questions,mode,phase,previous=[]){
 A.equal(questions.length,mode==='practice'?100:6);
 const rs=questions.map((q,i)=>{A.equal(q.number,(mode==='practice'?100*(phase-1):0)+i+1);const r=row(q),[im,nm,dm,L]=mode==='practice'?LIM[phase-1]:phase==='early'?[5,9,9,24]:r.z.length===2?[9,15,12,60]:[5,9,9,r.c==='H'?60:36];
  A.ok(r.z.every(([n,d])=>mode==='practice'&&phase===1&&i<13?d>=2&&d<=12&&n>0&&n<3*d:d===1?Math.abs(n)<=im:Math.abs(n)<=nm&&d<=dm));A.ok(r.L<=L&&Math.max(...r.ns.map(Math.abs),Math.abs(r.N))<=99);
  if(mode==='practice'){if(r.z.length===3&&r.neg===0)A.ok(r.a[0]<0);}
  else{A.equal(new Set(r.z.map(([n,d])=>Math.abs(n)+'/'+d)).size,r.z.length);A.ok(Math.max(Math.abs(r.a[0]),r.a[1])<=99);if(r.z.length===3){A.ok(sum(r.ns.filter(n=>n>0))<=99&&sum(r.ns.filter(n=>n<0))>=-99);if(r.c==='H'){A.ok(['2,3,5','2,3,7','3,4,5'].includes(r.dk));A.equal(r.r,0);}}A.ok(r.dig<=(phase==='late'&&r.z.length===2?2:0));A.ok(r.imp<=(phase==='early'?1:2));}
  return r;});
 if(mode==='practice'){
  const denKey=q=>q.terms.map(t=>t[1]).sort((a,b)=>a-b).join(':');
  const joined=previous.length?[previous.at(-1),...questions]:questions;
  for(let j=1;j<joined.length;j++)A.notEqual(denKey(joined[j-1]),denKey(joined[j]),'adjacent denominator combination');
  if(phase===1){const first=rs.slice(0,13);
    A.ok(first.every(r=>r.sh==='FF'&&r.c==='A'&&r.z.every(t=>t[0]>0)&&r.a[0]>=0));
    A.equal(first.map(r=>r.o).join(''),'++-+--+-+-+-+');A.equal(first[0].tk,'TT');
    qcounts(first,'tk',['TT','TK','KT','KK'],[9,1,2,1]);
    for(const [lo,hi,R,C] of [[0,3,[3,0,0,0],[2,1,0,0]],[3,6,[0,3,0,0],[2,1,0,0]],[6,8,[0,0,2,0],[0,0,2,0]],[8,13,[2,1,1,1],[2,1,1,1]]]){qcounts(first.slice(lo,hi),'r',[0,1,2,3],R);qcounts(first.slice(lo,hi),'kind',['T','K','integer','zero'],C)}
    A.equal(first.filter(r=>eq(r.z[0],r.z[1])).length,1);A.ok(first.slice(8).some(r=>r.o==='-'&&eq(r.z[0],r.z[1])&&r.r===3));
    // A plan-order improvement may not violate a fixed block or introduce
    // consecutive equal denominators. Test independent finite ordering over
    // each selected block, preserving its actual following boundary.
    const key=r=>r.z.map(t=>t[1]).sort((a,b)=>a-b).join(':');
    let pos=13;
    for(const n of [13,13,13,7,7,7,7,7,7,3,3]){
      let block=rs.slice(pos,pos+n),previous=key(rs[pos-1]),next=pos+n<100?key(rs[pos+n]):null;
      const memo=new Map(),feasible=(keys,prev)=>{if(!keys.length)return next===null||prev!==next;const signature=[prev,...keys.slice().sort()].join('|');if(memo.has(signature))return memo.get(signature);for(const k of new Set(keys)){if(k===prev)continue;let rest=keys.slice();rest.splice(rest.indexOf(k),1);if(feasible(rest,k)){memo.set(signature,true);return true}}memo.set(signature,false);return false};
      for(let j=0;j<block.length;j++){const chosen=block[j],later=block.slice(j+1);
        for(const better of later.filter(r=>key(r)!==previous&&cmp(r.difficulty,chosen.difficulty)<0)){
          const rest=[chosen,...later.filter(r=>r!==better)].map(key);
          A.equal(feasible(rest,key(better)),false,'S1 easy-first subject to adjacency');
        }
        previous=key(chosen);
      }pos+=n;
    }A.equal(pos,100);
  }
  const i=phase-1;qcounts(rs,'sh',shapes,PI[i]);qcounts(rs,'c',DC,PC[i]);qcounts(rs,'tk',TKS,PT[i]);qcounts(rs,'r',seq(4),PR[i]);qcounts(rs,'kind',['T','K','integer','zero'],PA[i]);A.equal(new Set(rs.map(r=>r.key)).size,100);
  if(phase===1){let pos=0;
   for(const[c,sh,a,b]of B1){const x=rs.slice(pos,pos+a+b);A.ok(x.every(r=>r.c===c&&r.sh===sh));qcounts(x,'p',['P1','P2'],[a,b]);pos+=a+b;}
   for(let j=0;j<6;j++){const[c,sh]=B1[j],x=rs.slice(pos,pos+BM[j].length);A.ok(x.every(r=>r.c===c&&r.sh===sh));A.deepEqual(sort(x.map(r=>r.p)),sort(BM[j]));pos+=x.length;}
   const want=[];for(let a=2;a<=9;a++)for(let b=a;b<=9;b++)if(lcm(BigInt(a),BigInt(b))<=24n)want.push(a+','+b);A.equal(want.length,26);A.ok(want.every(k=>rs.some(r=>r.sh==='FF'&&r.dk===k)));for(const sh of ['IF','FI'])A.deepEqual(sort([...new Set(rs.filter(r=>r.sh===sh).map(r=>r.dk))]),seq(8).map(i=>String(i+2)));
  }else{const e=[0,20,15,10,5][i],n=i*10+10,two=rs.filter(r=>r.z.length===2),three=rs.filter(r=>r.z.length===3);qcounts(two,'p',['P1','P2',...middle],[e,e,6,6,5,6,6,5,6]);qcounts(three,'neg',seq(4),[n/10,n*.4,n*.4,n/10]);qcounts(three,'o',ops3,[[5,5,5,5],[7,8,8,7],[10,10,10,10],[12,13,13,12]][i-1]);
   if(phase===2){A.ok(rs.slice(0,80).every(r=>r.z.length===2));A.deepEqual(rs.slice(80).map(r=>r.sh),shapes.slice(3).flatMap((s,j)=>Array(PI[i][j+3]).fill(s)));}
   if(phase===3||phase===4)qcounts(rs.slice(0,phase===3?50:30),'sh',shapes,phase===3?[40,5,5,0,0,0,0,0,0,0]:[24,3,3,0,0,0,0,0,0,0]);}
 }else{
  const early=phase==='early',two=rs.filter(r=>r.z.length===2),three=rs.filter(r=>r.z.length===3),rc=counts(rs.map(r=>r.r),seq(4)),ss=counts(rs.map(r=>Math.sign(r.a[0])),[1,-1,0]),type=early?'early':rc[2]?'late1':rc[3]?'late2':'late3';
  A.deepEqual(rc,{early:[4,1,1,0],late1:[3,2,1,0],late2:[3,2,0,1],late3:[4,2,0,0]}[type]);A.ok(early?eq(ss,[4,2,0]):type==='late2'?eq(ss,[2,3,1])||eq(ss,[3,2,1]):eq(ss,[3,3,0]));
  const p=two.map(r=>r.p);A.equal(new Set(p).size,two.length);A.equal(count(two,r=>r.sh==='FF'),early?5:2);A.equal(count(two,r=>r.sh==='IF'||r.sh==='FI'),1);A.ok(p.every(v=>['P1','P2',...middle].includes(v)));
  const B=count(rs,r=>r.c==='B'),C=count(rs,r=>r.c==='C'),D=count(rs,r=>r.c==='D');A.equal(B,1);A.ok([1,2].includes(C)&&[1,2].includes(D));
  if(early){
   A.equal(two.length,6);A.deepEqual(sort(rs.slice(0,2).map(r=>r.p)),['P1','P2']);A.ok(p.includes('M3')&&count(p,x=>x==='M1'||x==='M2')===1&&count(p,x=>['M4','M5','M6','M7'].includes(x))===2&&p.some(x=>x==='M5'||x==='M7'));A.equal(sum(rs.map(r=>r.imp)),3);A.equal(sum(rs.map(r=>r.tk.length)),11);A.equal(count(rs,r=>r.c==='A'),1);A.equal(C+D,3);A.ok(rs.every(r=>r.r===({A:2,B:1,C:0,D:0,null:0}[r.c])));
  }else{
   A.equal(two.length,3);A.equal(three.length,3);A.ok(rs.slice(0,3).every(r=>r.z.length===2));A.ok(count(p,v=>['M1','M2','M3'].includes(v))===1&&count(p,v=>['M4','M5','M6','M7'].includes(v))===2&&p.some(v=>v==='M5'||v==='M7'));
   A.equal(new Set(three.map(r=>r.sh)).size,3);A.equal(count(three,r=>r.sh==='FFF'),1);A.ok(three.some(r=>['IFF','FIF','FFI'].includes(r.sh)));A.deepEqual(sort(three.map(r=>r.o)),sort(['+-','-+','--']));A.deepEqual(sort(three.map(r=>r.neg)),[1,2,3]);A.deepEqual(sort(three.map(r=>r.en)),[1,1,2]);
   A.ok([1,2].includes(count(two,r=>r.dig>0)));A.equal(sum(rs.map(r=>r.imp)),5);A.ok([11,12].includes(sum(rs.map(r=>r.tk.length))));A.ok(rs.every(r=>r.c!=='A'&&r.c!=='E'&&(r.r>=2)===(r.sh==='FFF'&&r.c==='F')));A.equal(C+D,count(rs,r=>r.tk.length===2)-1);
  }
  A.equal(new Set(rs.map(r=>r.exkey)).size,6);A.equal(new Set(rs.map(r=>Math.abs(r.a[0])+'/'+r.a[1])).size,6);
  for(const x of two)for(const y of three)A.ok(!contains(x.e,y.e)&&!contains(opposite(x.e),y.e),'containment');
  const b=early?2:3,best=perms(rs.slice(0,b)).flatMap(x=>perms(rs.slice(b)).map(y=>orderScore(x.concat(y)))).sort(cmp)[0];A.deepEqual(orderScore(rs),best,'block order');
 }
 return {rs,metrics:metrics(rs,mode,phase,previous)};
}
function drawOracle(seed,phase){
 let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 const r=()=>{h=(h+0x6D2B79F5)|0;let y=Math.imul(h^(h>>>15),h|1);y^=y+Math.imul(y^(y>>>7),y|61);return ((y^(y>>>14))>>>0)/2**32};
 const pick=a=>a[Math.floor(r()*a.length)],sub=pick(['M5','M7']);
 const plan={integer_id:pick(['IF','FI']),integer_slot:Math.floor(r()*6),addition:pick(['M1','M2']),subtraction:sub,other_subtraction:pick(['M4','M5','M6','M7'].filter(x=>x!==sub)),extra_class:pick(['C','D'])};
 if(phase==='late'){
  plan.integer_slot=Math.floor(r()*3);plan.addition=pick(['M1','M2','M3']);plan.second_id=pick(shapes.slice(4,7));plan.third_id=pick(r()<.5?shapes.slice(4,7).filter(x=>x!==plan.second_id):shapes.slice(7));plan.extra_class=shapes.indexOf(plan.third_id)<7?pick(['C','D']):null;
  plan.ops3=['+-','-+','--'];for(let i=2;i>0;i--){let j=Math.floor(r()*(i+1));[plan.ops3[i],plan.ops3[j]]=[plan.ops3[j],plan.ops3[i]];}
  const x=r();plan.id3_class=x<.3?'F':x<.5?'G':x<.75?'H':'I';plan.id3_r=plan.id3_class==='F'?pick([2,3]):null;plan.positive_count=plan.id3_r===3?pick([2,3]):3;plan.two_digit_questions=pick([1,2]);plan.normalized_structure='I';
 }return plan;
}
function planObs(rs,mode,phase,plan){
 if(mode!=='exam')return {};
 const early=phase==='early',ps=early?['P1','P2','M3',plan.addition,plan.subtraction,plan.other_subtraction]:[plan.addition,plan.subtraction,plan.other_subtraction],two=rs.filter(r=>r.z.length===2);
 A.ok((early?['M1','M2']:['M1','M2','M3']).includes(plan.addition));A.ok(['M5','M7'].includes(plan.subtraction));A.ok(['M4','M5','M6','M7'].filter(v=>v!==plan.subtraction).includes(plan.other_subtraction));A.deepEqual(sort(two.map(r=>r.p)),sort(ps));
 A.ok(['IF','FI'].includes(plan.integer_id));A.ok(Number.isInteger(plan.integer_slot)&&plan.integer_slot>=0&&plan.integer_slot<ps.length);A.ok(two.some(r=>r.sh===plan.integer_id&&r.p===ps[plan.integer_slot]));
 const C=count(rs,r=>r.c==='C'),D=count(rs,r=>r.c==='D');
 A.equal(C,1+ +(plan.extra_class==='C'));A.equal(D,1+ +(plan.extra_class==='D'));
 A.ok(plan.extra_class===null?C+D===2:['C','D'].includes(plan.extra_class)&&C+D===3);
 const ob={integer_shape:plan.integer_id,integer_slot:String(plan.integer_slot),addition:plan.addition,subtraction:plan.subtraction,['other_if_'+plan.subtraction]:plan.other_subtraction};
 if(plan.extra_class!==null)ob.extra_class=plan.extra_class;
 if(!early){const three=rs.filter(r=>r.z.length===3),f=three.find(r=>r.sh==='FFF');
  A.ok(['IFF','FIF','FFI'].includes(plan.second_id));A.ok(['IFF','FIF','FFI','IIF','IFI','FII'].includes(plan.third_id)&&plan.third_id!==plan.second_id);
  A.deepEqual(sort(three.map(r=>r.sh)),sort(['FFF',plan.second_id,plan.third_id]));A.deepEqual(['FFF',plan.second_id,plan.third_id].map(s=>three.find(r=>r.sh===s).o),plan.ops3);
  A.equal(f.c,plan.id3_class);A.equal(plan.id3_r,f.c==='F'?f.r:null);A.equal(plan.positive_count,count(rs,r=>r.a[0]>0));A.equal(plan.two_digit_questions,count(two,r=>r.dig>0));A.equal(plan.normalized_structure,'I');
  Object.assign(ob,{second_shape:plan.second_id,third_type:count([...plan.third_id],c=>c==='F')===2?'two_fraction':'one_fraction',['third_if_'+plan.second_id]:plan.third_id,ops3:plan.ops3.join('/'),fff_den_class:plan.id3_class,r_configuration:f.r===2?'late1':f.r===3?'late2':'late3',two_digit_questions:String(plan.two_digit_questions)});if(f.r===3)ob.zero_positive_count=String(plan.positive_count);
 }return ob;
}
const uniform=xs=>Object.fromEntries(xs.map(x=>[String(x),1/xs.length]));
const earlyP={integer_shape:uniform(['IF','FI']),integer_slot:uniform(seq(6)),addition:uniform(['M1','M2']),subtraction:uniform(['M5','M7']),other_if_M5:uniform(['M4','M6','M7']),other_if_M7:uniform(['M4','M5','M6']),extra_class:uniform(['C','D'])};
const lateP={...earlyP,integer_slot:uniform(seq(3)),addition:uniform(['M1','M2','M3']),second_shape:uniform(shapes.slice(4,7)),third_type:uniform(['two_fraction','one_fraction']),...Object.fromEntries(shapes.slice(4,7).map(s=>['third_if_'+s,Object.fromEntries([...shapes.slice(4,7).filter(x=>x!==s).map(x=>[x,.25]),...shapes.slice(7).map(x=>[x,1/6])])])),ops3:uniform(perms(['+-','-+','--']).map(x=>x.join('/'))),fff_den_class:{F:.30,G:.20,H:.25,I:.25},r_configuration:{late1:.15,late2:.15,late3:.70},zero_positive_count:uniform([2,3]),two_digit_questions:uniform([1,2])};
function statistics(ob,phase){return Object.entries(phase==='early'?earlyP:lateP).flatMap(([axis,wants])=>{const got=ob.flatMap(o=>Object.hasOwn(o,axis)?[o[axis]]:[]),n=got.length;return Object.entries(wants).map(([option,p])=>{const actual=count(got,x=>x===option),expected=n*p,sd=Math.sqrt(n*p*(1-p)),z=sd?(actual-expected)/sd:actual===expected?0:Infinity;return{axis,option,p,n,actual,expected,z,pass:Math.abs(z)<=5}})})}
function exactAttrs(q,r,mode=null){const want={denominator_class:r.c,r:r.r,tk:r.tk,pattern:r.p,negative_count:r.neg,answer_type:r.kind};for(const [k,v]of Object.entries(want))A.equal(q.attrs[k],v,'attr '+k);if(mode)A.equal(q.attrs.learning,mode==='practice'&&learning(q),'attr learning');}
function timeStat(a){if(!a.length)return null;const s=[...a].sort((a,b)=>a-b),q=p=>s[Math.ceil(p*s.length)-1];return {mean:sum(a)/a.length,median:q(.5),p95:q(.95),p99:q(.99),max:s.at(-1)}}
const stage12Seed=(phase,i)=>require('node:crypto').createHash('sha256').update('MathLAB-stage12-v1|'+(process.env.STAGE12_SERIES||'base')+'|112104|'+phase+'|'+i).digest('hex').slice(0,32);
const seed=stage12Seed;
const opt=(x,d=null)=>{const i=process.argv.indexOf(x);return i>=0?process.argv[i+1]:d;};
function pilotCheck(){
 const z=require('node:zlib'),root=opt('--pilot');const out={};
 for(const p of ['practice','early','late']){let prev=[],rows=[],errs=[],hist=[];for(const [i,line]of z.gunzipSync(fs.readFileSync(path.join(root,p+'.jsonl.gz'))).toString().trim().split('\n').entries()){const x=JSON.parse(line).primary;try{A.equal(x.passed,true);const v=analyze(x.questions,x.mode,x.phase,prev);x.questions.forEach((q,j)=>exactAttrs(q,v.rs[j]));if(p!=='practice')hist.push(planObs(v.rs,x.mode,x.phase,x.plan));rows.push(v.metrics);prev=p==='practice'?[...prev,...x.questions]:x.questions;}catch(e){errs.push({i,error:e.message})}}
 out[p]={pass:rows.length,errors:errs,metrics:rows.length?Object.fromEntries(['frequency','overlap','T','M','K'].map(k=>[k,{mean:sum(rows.map(r=>r[k]??0))/rows.length,max:Math.max(...rows.map(r=>r[k]??0)),exact:count(rows,r=>r[k]===0)}])):null,statistics:p==='practice'?null:statistics(hist,p)};
 }
 console.log(JSON.stringify(out,null,2));if(Object.values(out).some(v=>v.errors.length))process.exitCode=1;
}
if(process.argv.includes('--pilot'))pilotCheck();
const result={cases:[],practice:[],exam:{},probes:[],bounds:{}};
const t=async(name,f)=>{try{await f();result.cases.push({name,pass:true})}catch(e){result.cases.push({name,pass:false,error:e.stack??String(e)});console.error('FAIL',name,e.message);process.exitCode=1}};
function loadCopy(src,label){const previous=global.MathLabMaterial;vm.runInThisContext(src,{filename:'isolated-'+label+'.js'});const M=global.MathLabMaterial;global.MathLabMaterial=previous;return M}
function ctx(q,input,mode,phase,extra={}){return {question:q,input,mode,phase:mode==='exam'?phase:null,roundNumber:mode==='practice'?phase:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra}}
const judge=(M,q,input,mode,phase,extra={})=>E.judgeInput(ctx(q,input,mode,phase,extra),M);
const fmt=([n,d])=>d===1?String(n):n<0?'-'+(-n)+'/'+d:n+'/'+d;
const learning=q=>q.number<=100||q.number>=181&&q.number<=200;
function steps(r){return r.ns.map((n,i)=>(i&&n>=0?'+':'')+n+'/'+r.L).join('')}
function mk(terms,ops,number=1){const e=terms.map(([n,d],i)=>[i&&ops[i-1]==='-'?-n:n,d]),L=terms.reduce((a,t)=>lcm(a,BigInt(t[1])),1n),N=e.reduce((a,[n,d])=>a+BigInt(n)*L/BigInt(d),0n),g=gcd(N,L),q={terms,ops,id:ids.get(terms.map(t=>t[1]===1?'I':'F').join('')+ops.join('')),attrs:{},answer:[Number(N/g),Number(L/g)],number};const r=row(q);q.attrs={denominator_class:r.c,r:r.r,tk:r.tk,pattern:r.p,negative_count:r.neg,answer_type:r.kind};return q}
let actualStepFormat=r=>r.ns.map((n,i)=>(n<0?'-':i?'+':'')+'('+Math.abs(n)+')/('+r.L+')').join('');
function auditQuestion(M,q,r,mode,phase){
 exactAttrs(q,r,mode);A.ok(E.exact(q));
 const input=fmt(r.a),need=(mode==='practice'?learning(q):phase==='early')&&new Set(r.z.map(t=>t[1])).size>1;
 const j=judge(M,q,input,mode,phase);
 A.equal(j.result,need?'pending':'correct','final direct '+q.number+' '+input);
 if(need){const mid=actualStepFormat(r),k=judge(M,q,mid,mode,phase);A.equal(k.result,'intermediate','required conversion '+mid);const end=judge(M,q,input,mode,phase,{acceptedSteps:[mid],acceptedStageSteps:[{input:mid,stage:k.stage}],reachedStage:k.stage,currentStage:k.stage+1});A.equal(end.result,'correct','after conversion');}
}
async function timed(M,req){
 const times={generation:null,validation:null},adapter={...M,generate:async r=>{const a=performance.now();try{return await M.generate(r)}finally{times.generation=performance.now()-a}},validate:async(r,s)=>{const a=performance.now();try{return await M.validate(r,s)}finally{times.validation=performance.now()-a}}};
 const a=performance.now(),got=await E.execute(req,adapter);return {got,times:{...times,integrated:performance.now()-a}};
}
function identityAudit(M,qs,rs,mode,phase){const map=new Map(),rev=new Map();for(let i=0;i<qs.length;i++){const k=E.getQuestionIdentity(M,qs[i],{mode,phase}),v=mode==='exam'?rs[i].exkey:rs[i].key;A.equal(typeof k,'string');if(map.has(k))A.equal(map.get(k),v);if(rev.has(v))A.equal(rev.get(v),k);map.set(k,v);rev.set(v,k);}}
function reportStats(attempts,phase){
 const valid=attempts.filter(a=>a.ok&&a.metrics),groups=['integrated','generation','validation','external'];
 return {planned:attempts.length,successful:valid.length,failed:count(attempts,a=>!a.ok),invalid:count(attempts,a=>a.ok&&!a.metrics),deadline:count(attempts,a=>a.times.integrated>=3000),judgeFailures:sum(attempts.map(a=>a.judgeFailures?.length??0)),timing:Object.fromEntries(groups.map(k=>[k,timeStat(attempts.flatMap(a=>Number.isFinite(a.times[k])?[a.times[k]]:[]))])),probabilities:statistics(valid.map(a=>a.observations),phase),metrics:Object.fromEntries(['T','M','K','overlap','frequency'].map(k=>[k,{exact:count(valid,a=>a.metrics[k]===0),mean:sum(valid.map(a=>a.metrics[k]))/valid.length,max:valid.length?Math.max(...valid.map(a=>a.metrics[k])):null}]))};
}
async function runExam(M,off,phase,N){
 let prev=[],attempts=[],comparison=[];const outfile=opt('--stream');const stream=outfile?fs.openSync(outfile+'.'+phase+'.jsonl','w'):null;
 for(let i=0;i<N;i++){
  const req={material:'112104',mode:'exam',phase,seed:seed(phase,i),count:6,previous:clone(prev)},score=await timed(M,req),{got,times}=score;
  const item={seed:req.seed,ok:got.ok===true,code:got.code??null,times};try{if(got.ok){const qs=got.set.questions,a=performance.now(),v=analyze(qs,'exam',phase,prev);identityAudit(M,qs,v.rs,'exam',phase);qs.forEach((q,j)=>exactAttrs(q,v.rs[j],'exam'));item.observations=planObs(v.rs,'exam',phase,got.set.plan);A.deepEqual(got.set.plan,drawOracle(req.seed,phase),'independent draw seed');item.metrics=v.metrics;times.external=performance.now()-a;item.questions=qs;item.plan=got.set.plan;item.judgeFailures=[];
   for(let j=0;j<qs.length;j++){try{auditQuestion(M,qs[j],v.rs[j],'exam',phase)}catch(e){item.judgeFailures.push({index:j,error:e.message});}}
   if(off&&i<Math.min(200,N)){
    const code=await timed(off,req),c={seed:req.seed,ok:code.got.ok===true,code:code.got.code??null,times:code.times};try{if(c.ok){const a=analyze(code.got.set.questions,'exam',phase,prev);A.deepEqual(code.got.set.plan,item.plan);c.off=a.metrics;c.on=item.metrics;c.offQuestions=code.got.set.questions;} }catch(e){c.error=e.message;}comparison.push(c);
   }
   {const replay=await timed(M,req);item.reproduced=eq(replay.got,got);A.equal(item.reproduced,true);}
  }}catch(e){item.error=e.stack??String(e);}
  if(got.ok)prev=got.set.questions;attempts.push(item);if(stream!==null)fs.writeSync(stream,JSON.stringify(item)+'\n');
  if(i===0||(i+1)%100===0)console.error(phase,i+1,'/',N,'success',count(attempts,a=>a.metrics),'failed',count(attempts,a=>!a.metrics),'max',Math.max(...attempts.map(a=>a.times.integrated)).toFixed(1));
 }
 if(stream!==null)fs.closeSync(stream);
 const stats=reportStats(attempts,phase);result.exam[phase]={...stats,attempts,comparison};
 await t(phase+' all fixed math/plan/attributes/order and actual judge',()=>{A.equal(stats.successful,N);A.equal(stats.judgeFailures,0);A.equal(stats.deadline,0);A.ok(attempts.slice(0,Math.min(5,N)).every(a=>a.reproduced===true));if(N>=2000)A.ok(stats.probabilities.every(p=>p.pass));});
 await t(phase+' paired frequency counterfactual integrity',()=>{A.ok(off,'isolated frequency-off not available');A.equal(comparison.length,Math.min(200,N));A.ok(comparison.every(c=>!c.error));});
}
function output(){
 const out={...result,total:result.cases.length,pass:count(result.cases,c=>c.pass),fail:count(result.cases,c=>!c.pass)};const destination=opt('--json');if(destination)fs.writeFileSync(destination,JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({...out,practice:out.practice.map(({questions,...p})=>p),exam:Object.fromEntries(Object.entries(out.exam).map(([k,{attempts,comparison,...s}])=>[k,{...s,comparison:comparison.length}]))}));
}
async function main(){
 const src=path.join(__dirname,'../mathlab/112104_mathlab.js'),source=fs.readFileSync(src,'utf8'),M=loadCopy(source,'PRIMARY');result.sourceSHA=sha(source);
 const offBefore='f+=BigInt(2*(freq[g].get(n)||0)*c+c*c)*weights[g]',offExam='freqCmp(f,fs)<0';
 A.ok(source.includes(offBefore)&&source.includes(offExam));const off=loadCopy(source.replace(offBefore,'f+=0n').replace(offExam,'false'),'OFF');
 const N=process.argv.includes('--smoke')?5:2000,phase=opt('--phase');
 if(phase==='early'||phase==='late'){await runExam(M,off,phase,N);output();return;}
 await runPractice(M,off,source);
 if(phase!=='practice'){for(const p of ['early','late'])await runExam(M,off,p,N);}
 output();
}
if(!process.argv.includes('--pilot'))main().catch(e=>{console.error(e);process.exitCode=1});
async function runPractice(M,off,source){
 await t('M04 metadata and 12 connection methods',()=>{
 const m=M.metadata,want={materialId:'112104',learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:['112103'],supportsExam:true,examConfig:{phases:['early','late'],questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
 A.ok(E.metadataMatchesExpected(m,want));A.equal(m.generationVersion,5);A.equal(m.problemSetId,'112104-main');A.equal(m.supportsStageNavigation,true);A.deepEqual(new Set(m.allowedInputKeys),new Set([...'0123456789+-()','frac','left','right']));for(const f of ['generate','validate','getQuestionLabel','getQuestionIdentity','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof M[f],'function');
 });
 await t('R02 34 IDs raw terms+ops and mathematical identity equivalence',()=>{
  A.equal(ids.size,34);const vals=[[1,2],[-2,3],[1,5]];for(const [shOp,id] of ids){const sh=shOp.match(/^[IF]+/)[0],ops=[...shOp.slice(sh.length)],q=mk([...sh].map((v,i)=>v==='I'?[i+1,1]:vals[i]),ops);A.equal(q.id,id);A.ok(E.exact(q));A.throws(()=>E.getQuestionIdentity(M,q));}
  const q=mk([[1,2],[1,3]],['-']),rewrite=mk([[-1,3],[1,2]],['+']),neg=mk([[-1,2],[1,3]],['+']);for(const p of ['practice','exam']){const get=x=>E.getQuestionIdentity(M,x,{mode:p,phase:p==='practice'?1:'early'});A.equal(get(q),get(rewrite));if(p==='exam')A.equal(get(q),get(neg));else A.notEqual(get(q),get(neg));}
 });
 const marker="if(r.mode==='practice'&&r.seed!==e.practiceSeed(metadata,r.phase))return {ok:false,code:'INVALID_SETTINGS'};";
 A.ok(source.includes(marker));const oldSource=require('node:child_process').execFileSync('git',['show','940e3b0e5e28fcc1e42e505ea898a93b55e5e75d:mathlab/112104_mathlab.js'],{cwd:path.resolve(__dirname,'..'),encoding:'utf8'});A.ok(oldSource.includes(marker));const alt=loadCopy(oldSource.replace(marker,''),'ARCHIVED_V3_ALT_SEED'),altOff=loadCopy(oldSource.replace(marker,'').replace('f+=BigInt(2*(freq[g].get(n)||0)*c+c*c)*weights[g]','f+=0n').replace('freqCmp(f,fs)<0','false'),'ALT_SEED_OFF');
 await t('formal arbitrary practice seed rejected',async()=>{const bad=await M.generate({material:'112104',mode:'practice',phase:1,seed:seed('practice-2',1),count:100,previous:[]});A.deepEqual(bad,{ok:false,code:'INVALID_SETTINGS'});});
 for(const series of [1,2]){let previous=[];
  for(let s=1;s<=5;s++){let status={series,stage:s,seed:series===1?'mathlab:112104:5:'+s+':practice':sha('MathLAB-stage12-v1|focus|112104|practice|'+s).slice(0,32)};result.practice.push(status);
   const active=series===1?M:alt,contra=series===1?off:altOff,req={material:'112104',mode:'practice',phase:s,seed:status.seed,count:100,previous:clone(previous)};
   await t('series '+series+' S'+s+' mathematical fixed quotas, independent attributes, replay & actual judge',async()=>{
    const {got,times}=await timed(active,req);status.times=times;status.ok=got.ok;status.code=got.code??null;A.ok(got.ok,got.code);
    status.questions=got.set.questions;status.plan=got.set.plan;
    const v=analyze(got.set.questions,'practice',s,previous);if(series===1&&s===1){const adopted=[[[7,9],[1,9],'+'],[[4,7],[6,7],'+'],[[3,5],[2,5],'-'],[[9,4],[5,4],'+'],[[7,6],[5,6],'-'],[[3,8],[1,8],'-'],[[1,3],[8,3],'+'],[[9,7],[2,7],'-'],[[2,5],[4,5],'+']];A.deepEqual(got.set.questions.slice(0,9).map(q=>[...q.terms,q.ops[0]]),adopted);A.ok(got.set.questions.every(q=>q.terms.every(t=>t[1]<=9)));}status.metrics=v.metrics;identityAudit(active,got.set.questions,v.rs,'practice',s);
    for(let j=0;j<v.rs.length;j++)auditQuestion(active,got.set.questions[j],v.rs[j],'practice',s);
    status.replay=eq((await timed(active,req)).got,got);A.equal(status.replay,true);
    if(v.metrics.overlap){A.equal(got.set.plan.reuse_fallback,true);A.equal(got.set.plan.reused,v.metrics.overlap);A.equal(got.set.plan.exactProof.status,'infeasible');}else A.ok(!got.set.plan.reuse_fallback);
    if(series===1&&s===1)A.deepEqual(await E.generateRound({roundNumber:1},M),got);
    console.error('practice',series,s,'gen',times.generation.toFixed(1),'reuse',v.metrics.overlap);
   });
   if(status.questions){
    await t('series '+series+' S'+s+' paired OFF comparison (same previous)',async()=>{
     const {got,times}=await timed(contra,req);status.off={ok:got.ok,code:got.code??null,times};if(got.ok){const v=analyze(got.set.questions,'practice',s,previous);status.off.metrics=v.metrics;status.off.questions=got.set.questions;}
    });
    previous.push(...status.questions);
   }else break;
  }
 }
 await t('500 current v5 + 500 archived v3 alternate-seed, both independently regenerated',()=>{A.equal(result.practice.filter(r=>r.ok&&r.replay).length,10);A.equal(sum(result.practice.map(r=>r.questions?.length??0)),1000);});
 await runBounds(M,source);
 await runJudgment(M);
}
function brute(groups,bounds){
 const slots=groups.flatMap((g,i)=>Array.from({length:g.need},()=>g.cats.flatMap((cat,j)=>cat.keys.map(k=>({key:k,rows:[...new Set(cat.rows)],group:i,cat:j})))));
 if(slots.some(s=>!s.length))return {status:'infeasible',visited:0};let visited=0,feasible=false;
 const walk=items=>{if(items.length===slots.length){visited++;const vals=bounds.map((_,j)=>count(items,x=>x.rows.includes(j)));if(new Set(items.map(x=>x.key)).size===items.length&&bounds.every(([a,b],j)=>vals[j]>=a&&vals[j]<=b))feasible=true;return;}for(const item of slots[items.length])walk([...items,item]);};walk([]);return {status:feasible?'feasible':'infeasible',visited};
}
async function runBounds(M,source){
 await t('finite exact allocation independent Cartesian exhaustive oracle 1512',()=>{
  const marker='return {generate,getQuestionLabel,getQuestionIdentity};';A.ok(source.includes(marker));const x=loadCopy(source.replace(marker,'return {generate,getQuestionLabel,getQuestionIdentity,exactAllocation,practiceWithProof,practice,inventory};'),'FINITE');
  const g=(need,cats)=>({need,cats:cats.map(([rows,keys])=>({rows,keys}))});
  const all=[
 ['sufficient',[g(2,[[[0],['a','b','c']]])],[[2,2]]],
 ['one-left',[g(1,[[[0],['a']]])],[[1,1]]],
 ['empty',[g(1,[[[0],[]]])],[[1,1]]],
 ['global-distinct-impossible',[g(1,[[[0],['a']]]),g(1,[[[0],['a']]])],[[2,2]]],
 ['hall-subset',[g(1,[[[0],['a']]]),g(1,[[[0],['a']]]),g(1,[[[0],['b','c','d']]])],[[3,3]]],
 ['quota-impossible',[g(2,[[[0],['a','b','c']]])],[[0,1]]],
 ['cross-category-key',[g(2,[[[0],['a','b']],[[1],['a','c']]])],[[1,1],[1,1]]],
 ['category-truncation',[g(2,[[[0],['a','b','c','d','e']]]),g(1,[[[1],['a']]])],[[2,2],[1,1]]],
 ['variable-bounds',[g(2,[[[0],['a','b']],[[1],['a','c']]])],[[0,2],[1,1]]],
 ['multiple-categories',[g(1,[[[0,1],['a']],[[0],['b']]]),g(1,[[[1],['a','c']],[[0,1],['b']]])],[[1,2],[1,1]]]];
  let state=0x185d1234;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
  for(let i=0;i<1500;i++){const n=1+rnd(3),ng=1+rnd(3),groups=[];for(let j=0;j<ng;j++){const cats=[];for(let k=0,kc=1+rnd(3);k<kc;k++){const rows=seq(n).filter(()=>rnd(3)!==0),keys=seq(rnd(4)).map(()=>String(rnd(6)));cats.push([rows,keys]);}groups.push(g(1+rnd(2),cats));}const size=sum(groups.map(g=>g.need));if(size>5){i--;continue}const bounds=seq(n).map(()=>{const a=rnd(size+1),b=rnd(size+1);return [Math.min(a,b),Math.max(a,b)]});all.push(['generated-'+i,groups,bounds]);}
  const obs=[];for(const[name,groups,bounds]of all){groups.forEach((g,i)=>g.cats.forEach((c,j)=>c.value={group:i,cat:j,rows:c.rows}));const oracle=brute(groups,bounds),actual=x.exactAllocation(groups,bounds),w=actual.witness;let witness=true;if(actual.status==='feasible'){witness=new Set(w.map(v=>v.key)).size===w.length&&groups.every((g,i)=>count(w,v=>v.value.group===i)===g.need)&&w.every(v=>groups[v.value.group].cats[v.value.cat].keys.includes(v.key))&&bounds.every(([a,b],i)=>{const n=count(w,v=>v.value.rows.includes(i));return n>=a&&n<=b;});}obs.push({name,oracle:oracle.status,actual:actual.status,n:oracle.visited,witness});}
  for(const [name,options]of [['node-budget',{maxNodes:0}],['deadline',{deadline:performance.now()-1}]]){const actual=x.exactAllocation([g(2,[[[0],['a','b','c']]])],[[2,2]],options);obs.push({name,oracle:'unknown',actual:actual.status,n:0,witness:true});}
  result.bounds.oracle=obs;A.equal(obs.length,1512);A.ok(obs.every(r=>r.oracle===r.actual&&r.witness));
 });
 await t('real generator safe stop injected empty sample and full enumeration cap',async()=>{
  const before='exactMaxChecks=18000000',target='try{return practice(phase,seed,previous)}catch(e){';A.ok(source.includes(before)&&source.includes(target));
  const injected=loadCopy(source.replace(before,'exactMaxChecks=0').replace(target,"try{throw Error('practice candidate pool exhausted')}catch(e){"),'UNPROVEN');
  const req={material:'112104',mode:'practice',phase:1,seed:'mathlab:112104:5:1:practice',count:100,previous:[]};A.deepEqual(await injected.generate(req),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
 });
 await t('formal validator negative test mutation against valid practice/exam',async()=>{
 const pr=result.practice.find(x=>x.series===1&&x.stage===1&&x.ok);A.ok(pr);
 for(const p of ['practice','early','late']){const req=p==='practice'?{material:'112104',mode:'practice',phase:1,seed:pr.seed,count:100,previous:[]}:{material:'112104',mode:'exam',phase:p,seed:seed(p,0),count:6,previous:[]};const orig=await M.generate(req);A.equal((await M.validate(req,orig)).ok,true);
 const mutations=[['answer',s=>s.questions[0].answer=[99,1]],['invalid id',s=>s.questions[0].id='34'],['leading zero ID',s=>s.questions[0].id='00'],['unreduced',s=>{s.questions[0].terms[0][0]*=2;s.questions[0].terms[0][1]*=2}],['out of range',s=>s.questions[0].terms[0]=[99,2]],['zero',s=>s.questions[0].terms[0]=[0,1]],['count',s=>s.questions.pop()],['duplicate',s=>{s.questions[1]=clone(s.questions[0]);s.questions[1].number=s.questions[0].number+1}],['attr r',s=>s.questions[0].attrs.r=(s.questions[0].attrs.r+1)%4],['attr learning',s=>s.questions[0].attrs.learning=!s.questions[0].attrs.learning],['attr c',s=>s.questions[0].attrs.denominator_class='I'],['attr tk',s=>s.questions[0].attrs.tk='IIII'],['plan',s=>{if(p==='practice')s.plan.stage=5;else s.plan.integer_slot=-1}],['version',s=>s.generationVersion++],['problemSet',s=>s.problemSetId='bad'],['seed',s=>s.seed+='x'],['number',s=>s.questions[0].number+=10]];
 for(const [name,mut]of mutations){const c=clone(orig);mut(c);const valid=await M.validate(req,c);result.probes.push({p,name,passed:!valid.ok,errors:valid.errors});A.equal(valid.ok,false,p+' '+name);}
 }
 });
}
async function runJudgment(M){
 await t('§7 required conversion, equivalent syntax, bounds, optional, sign and format',()=>{
  const q=mk([[1,2],[1,3]],['-']),bad=['+1/6','(1/6)','01/6','1/6.0','0.166666','-1/6','2/12=1/6','1/0','1/6+0'];
  A.equal(judge(M,q,'1/6','practice',1).result,'pending');A.equal(judge(M,q,'1/6','exam','early').result,'pending');A.equal(judge(M,q,'1/6','exam','late').result,'correct');
  // New LCM-only approval: exact non-minimal common multiples are pending, not admitted.
  for(const [mode,phase] of [['practice',1],['exam','early'],['exam','late']]){
    const nonLCM=judge(M,q,'(6)/(12)-(4)/(12)',mode,phase);
    A.equal(nonLCM.result,'pending');A.equal(nonLCM.reason,'nonLeastCommonDenominator');
    const valid=judge(M,q,'(3)/(6)-(2)/(6)',mode,phase);A.equal(valid.result,'intermediate');A.equal(valid.stage,2);
  }
  for(const input of bad)A.equal(judge(M,q,input,'practice',1).result,'incorrect',input);
  const mid='(3)/(6)-(2)/(6)',j=judge(M,q,mid,'practice',1);A.equal(j.result,'intermediate');A.equal(j.stage,2);const c={acceptedSteps:[mid],acceptedStageSteps:[{input:mid,stage:2}],reachedStage:2,currentStage:3};
  A.equal(judge(M,q,'1/6','practice',1,c).result,'correct');A.equal(judge(M,q,mid,'practice',1,c).result,'incorrect');A.equal(judge(M,q,'-(2)/(6)+(3)/(6)','practice',1,c).result,'incorrect');
  const qi=mk([[2,1],[-1,3]],['+']);A.equal(judge(M,qi,'5/3','practice',1).result,'pending');A.equal(judge(M,qi,'(6)/(3)-(1)/(3)','practice',1).result,'intermediate');
  const qz=mk([[1,3],[1,3]],['-']);A.equal(judge(M,qz,'0','practice',1).result,'correct');for(const f of ['+0','-0','00','(0)','0/3']){const j=judge(M,qz,f,'exam','late');A.equal(j.result,'incorrect',f);}
  const integer=mk([[2,3],[4,3]],['+']);A.equal(judge(M,integer,'2','practice',1).result,'correct');A.equal(judge(M,integer,'2/1','practice',1).result,'incorrect');
  const h=E.getNormalHint(M,ctx(q,'','practice',1));A.ok(['分母の最小公倍数を求めて通分しよう。','減法を加法になおそう。'].includes(h));A.equal(M.getForcedModel({...ctx(q,'','practice',1),forceTarget:2}),mid);A.throws(()=>E.getForcedModel(M,ctx(q,'','exam','early')));
 });
 await t('J2 actual common controller: 2 errors then forced target starts 0, manual model once, exam never',()=>{
  const q=mk([[1,2],[1,3]],['+']),a=J.create({adapter:M,question:q,mode:'practice',roundNumber:1,token:'j2'}),fire=input=>{const p=a.begin(input,'j2');A.equal(p.ok,true);return a.finish(p,{saved:true,token:'j2'})};
  A.equal(fire('bad').model,null);const duplicate=fire('bad');A.equal(duplicate.result,'ignored');A.equal(duplicate.state.materialIncorrectCount,1);A.equal(duplicate.state.forcedModel,null);const x=fire('bad2');A.equal(x.state.forceTarget,2);A.equal(x.state.stageIncorrectCount,0);A.ok(x.model);A.deepEqual(x.state.forcedModel,x.model);const third=fire('bad3'),fourth=fire('bad4');A.equal(third.model,null);A.equal(fourth.model,null);A.deepEqual(third.state.forcedModel,x.model);A.deepEqual(fourth.state.forcedModel,x.model);A.equal(fourth.state.acceptedSteps.length,0);const fifth=fire('bad4');A.equal(fifth.result,'ignored');A.equal(fifth.state.materialIncorrectCount,4);A.equal(fifth.model,null);A.deepEqual(fifth.state.forcedModel,x.model);const accepted=fire('(3)/(6)+(2)/(6)');A.equal(accepted.result,'intermediate');A.equal(accepted.state.forcedModel,null);A.equal(fire('5/6').result,'correct');
  const ex=J.create({adapter:M,question:q,mode:'exam',phase:'early',token:'ex'});for(let i=0;i<4;i++){const p=ex.begin('bad','ex'),x=ex.finish(p,{saved:true,token:'ex'});A.equal(x.state.materialIncorrectCount,1);A.equal(x.result,i===0?'incorrect':'ignored');A.equal(x.model,null);A.equal(x.state.forceTarget,null);A.equal(x.state.forcedModel,null);}
 });
}
