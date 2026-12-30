'use strict';
// Independent AST mathematics, D1 and exam constraints, derived from 122203
// formal book v2 §§2–5. Does not access generator identity, attrs, plan, or validator.
const A=require('node:assert/strict');
const abs=x=>x<0n?-x:x,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a},lcm=(a,b)=>a/gcd(a,b)*b;
const rat=(a,b=1n)=>{A.notEqual(b,0n);if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]},add=(a,b)=>rat(a[0]*b[1]+a[1]*b[0],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]),one=rat(1n),zero=rat(0n),serial=a=>a.map(Number);
const binary=(n,o)=>n?.kind==='binary'&&n.op===o,isAdd=n=>binary(n,'+')||binary(n,'-');
function exact(n,v){
 if(n.kind==='integer')return[zero,rat(BigInt(n.digits))];
 if(n.kind==='variable'){A.equal(n.name,v);return[one,zero]}
 if(n.kind==='group')return exact(n.child,v);
 if(n.kind==='unary'){A.equal(n.op,'-');return exact(n.child,v).map(neg)}
 const frac=n.kind==='fraction';A.ok(frac||n.kind==='binary');
 const l=exact(frac?n.numerator:n.left,v),r=exact(frac?n.denominator:n.right,v),o=frac?'/':n.op;
 if(o==='+')return[add(l[0],r[0]),add(l[1],r[1])];if(o==='-')return[add(l[0],neg(r[0])),add(l[1],neg(r[1]))];
 if(o==='*'){A.ok(l[0][0]===0n||r[0][0]===0n);return[add(mul(l[0],r[1]),mul(l[1],r[0])),mul(l[1],r[1])]}
 A.equal(o,'/');A.equal(r[0][0],0n);return[div(l[0],r[1]),div(l[1],r[1])]
}
function uint(n){A.equal(n.kind,'integer');A.match(n.digits,/^[1-9]\d*$/);return BigInt(n.digits)}
function peel(n){let sign=1n;if(n?.kind==='group')n=n.child;if(n?.kind==='unary'){A.equal(n.op,'-');sign=-1n;n=n.child}return[n,sign]}
function scalar(n,lim){const [t,sg]=peel(n);if(t.kind==='integer'){const k=uint(t)*sg;A.ok(k!==1n&&abs(k)<=BigInt(lim));return rat(k)}
 A.equal(t.kind,'fraction');const a=uint(t.numerator),b=uint(t.denominator);A.ok(a<=9n&&b>=2n&&b<=9n&&gcd(a,b)===1n);return rat(a*sg,b)}
function rawTerm(n,v,lim){const [x,s]=peel(n);if(x.kind==='variable'){A.equal(x.name,v);return ['M',s]}
 if(binary(x,'*')){A.equal(x.multiplicationStyle,'implicit');A.equal(x.right.kind,'variable');A.equal(x.right.name,v);const c=uint(x.left);A.ok(c>=2n&&c<=BigInt(lim));return ['M',s*c]}
 const c=uint(x);A.ok(c<=BigInt(lim));return ['N',s*c]}
function polynomial(n,v,lim){A.ok(isAdd(n));let l=rawTerm(n.left,v,lim),r=rawTerm(n.right,v,lim);A.notEqual(l[0],r[0]);A.ok(r[1]>0n);if(n.op==='-')r[1]=-r[1];return {a:l[0]==='M'?l[1]:r[1],b:l[0]==='N'?l[1]:r[1],first:l[0]}}
function isBody(n){return n?.kind==='group'&&isAdd(n.child)||n?.kind==='fraction'&&isAdd(n.numerator)}
function scaled(n,v,lim,outer,fracLim,sign){
 if(!(binary(n,'*')||binary(n,'/')))return null;
 const left=isBody(n.left),right=isBody(n.right);if(!left&&!right)return null;A.notEqual(left,right);
 const b=left?n.left:n.right,k=scalar(left?n.right:n.left,outer);if(n.op==='/')A.ok(left);
 if(n.op==='*')A.equal(n.multiplicationStyle,left?'explicit':b.kind==='fraction'?'explicit':'implicit');
 const frac=b.kind==='fraction',d=frac?uint(b.denominator):1n;
 const p=polynomial(frac?b.numerator:b.child,v,lim);if(frac){A.ok(d>=2n&&d<=BigInt(fracLim));A.equal(gcd(gcd(p.a,p.b),d),1n)}
 return {op:n.op,k,frac,d,...p,sign,side:left?'R':'L'}
}
function top(n,s=1n){if(!isAdd(n))return[{n,sign:s}];return [...top(n.left,s),...top(n.right,n.op==='-'?-s:s)]}
function classify(q,stage,exam=false){
 const id=Number(q.id);A.ok(Number.isInteger(id)&&id>=0&&id<14&&q.id===String(id));A.equal(q.type,'linear');A.ok(['x','a','y','b'].includes(q.variable));
 const [lim,ol,dl,an,ad]=stage<=2?[9,9,9,49,9]:stage===3?[12,9,9,69,12]:[15,12,12,99,20];const parts=top(q.expression),groups=[],singles=[];
 for(let i=0;i<parts.length;i++){const {n,sign}=parts[i],g=scaled(n,q.variable,lim,ol,dl,sign);if(g)groups.push({...g,index:i});else{const [kind,value]=rawTerm(n,q.variable,lim);singles.push({kind,value:value*sign,index:i})}}
 A.ok(groups.length>=1&&groups.length<=2&&parts.length<=3);
 let derived;
 if(groups.length===1&&groups[0].frac){A.equal(singles.length,0);const g=groups[0];derived=(g.op==='/'?4:g.side==='R'?0:2)+Number(g.k[0]<0n)}
 else {A.ok(groups.every(g=>!g.frac));if(groups.length===1){const g=groups[0];A.ok(singles.length===1||singles.length===2);
  derived=g.op==='/'?11:singles.length===2?8:singles[0].kind==='M'?6:7;
  if(derived===8)A.notEqual(singles[0].kind,singles[1].kind);if(derived===11)A.equal(singles.length,1)
 }else{A.equal(singles.length,0);const divs=groups.filter(x=>x.op==='/').length;derived=divs===2?12:divs===1?13:parts[1].sign===1n?9:10}}
 A.equal(id,derived);
 // Count raw multiplication/division gcd including integerization (D1), then
 // each coefficient's sum at the LCM of already reduced components.
 const by={M:[],N:[]};let reduced=false;
 for(const g of groups){let [num,den]=g.k;if(g.op==='/')[num,den]=[den,num];for(const [kind,v]of [['M',g.a],['N',g.b]]){const rn=g.sign*v*num,rd=g.d*den;if(gcd(rn,rd)>1n)reduced=true;by[kind].push(rat(rn,rd))}}
 for(const s of singles)by[s.kind].push(rat(s.value));
 const results=['M','N'].map(k=>{const L=by[k].reduce((a,r)=>lcm(a,r[1]),1n),n=by[k].reduce((s,r)=>s+r[0]*(L/r[1]),0n);if(L>1n&&gcd(n,L)>1n)reduced=true;let a=rat(n,L);A.ok(abs(a[0])<=BigInt(an)&&a[1]<=BigInt(ad));return a});
 A.deepEqual(results.map(serial),exact(q.expression,q.variable).map(serial));A.deepEqual(q.answer,{variable:q.variable,coefficient:serial(results[0]),constant:serial(results[1])});
 const fractionScalars=groups.filter(g=>g.k[1]>1n).length,nonstandard=groups.some(g=>g.first==='N'||!g.frac&&g.op==='*'&&g.side==='R')||singles.some(s=>groups.some(g=>g.index>s.index))||id===8&&singles[0]?.kind==='N'||id===13&&groups[0].op==='/';
 if(stage<=2){A.equal(fractionScalars,0);A.equal(nonstandard,false)}if(stage===1)A.ok(groups.every(g=>g.a>0n)&&results.every(r=>r[0]!==0n));
 const D1=(groups.some(g=>g.frac||g.op==='/'||g.k[1]>1n))&&reduced;
 const signs=parts.slice(1).map(p=>p.sign===1n?'+':'-').join(''),relation=signs.includes('+')&&signs.includes('-')?'mixed':signs.includes('-')?'minus':'plus';
 if(exam){A.ok(results.every(r=>r[0]!==0n));if(id===8)A.notEqual(relation,'mixed')}
 const normalized=[...groups.map(g=>['block',g.op,Number(g.d),serial(g.k),Number(g.a*g.sign),Number(g.b*g.sign)]),...singles.map(s=>['single',s.kind,Number(s.value)])].map(x=>JSON.stringify(x)).sort();
 return {id,key:JSON.stringify(normalized),answerKey:JSON.stringify(results.map(serial)),groups,singles,D1,fractionScalars,negative:groups.some(g=>g.k[0]<0n),negOne:groups.filter(g=>g.k[0]===-1n&&g.k[1]===1n).length,relation,nonstandard,answerClass:results.filter(x=>x[1]>1n).length,results,signs,variable:q.variable}
}
function checkExam(set,phase,count){
 const early=phase==='early';A.ok(early||phase==='late');A.equal(count,early?6:5);
 const rows=set.questions.map((q,i)=>{A.equal(q.number,i+1);return classify(q,early?1:3,true)});A.equal(rows.length,count);const keys=rows.map(x=>x.key);A.equal(new Set(keys).size,count);
 if(early){A.deepEqual(rows.slice(0,4).map(r=>r.id).sort((a,b)=>a-b),[0,1,2,3]);A.deepEqual(rows.slice(4).map(r=>r.id).sort((a,b)=>a-b),[4,5]);A.equal(rows.filter(r=>r.groups[0].b>0n).length,3)}
 else {A.ok(rows[0].id<6);A.equal(rows.slice(1,3).filter(r=>r.id>=6&&r.id<=8).length,1);A.equal(rows.slice(1,3).filter(r=>r.id>=9&&r.id<=10).length,1);A.equal(rows.slice(3).filter(r=>r.id===11).length,1);A.equal(rows.slice(3).filter(r=>r.id>=12&&r.id<=13).length,1);A.equal(rows.slice(1).filter(r=>r.relation==='plus').length,2);A.equal(rows.slice(1).filter(r=>r.relation==='minus').length,2);A.equal(rows.slice(1).filter(r=>r.nonstandard).length,1)}
 A.equal(rows.reduce((a,r)=>a+r.fractionScalars,0),early?0:1);A.equal(rows.filter(r=>r.negative).length,early?3:2);A.equal(rows.filter(r=>r.D1).length,early?5:2);
 A.deepEqual([0,1,2].map(c=>rows.filter(r=>r.answerClass===c).length),early?[3,2,1]:[3,1,1]);
 const draw=early?null:[rows[0].id,rows.slice(1,3).find(r=>r.id<=8).id,rows.slice(1,3).find(r=>r.id>=9).id,rows.slice(3).find(r=>r.id>=12).id].join(':');
 return {questions:count,keys,ids:rows.map(r=>r.id),D1:rows.filter(r=>r.D1).length,negative:rows.filter(r=>r.negative).length,answerClasses:[0,1,2].map(c=>rows.filter(r=>r.answerClass===c).length),draw}
}
function checkS5(set,previous){
 const rows=set.questions.map((q,i)=>{A.equal(q.number,401+i);return classify(q,5)}),prev=previous.map(q=>classify(q,Math.ceil(q.number/100))),all=[...prev,...rows];A.equal(rows.length,100);A.equal(prev.length,400);
 A.deepEqual(Array.from({length:14},(_,i)=>rows.filter(r=>r.id===i).length),[6,6,4,6,8,10,6,6,6,6,9,9,9,9]);
 A.deepEqual(['x','a','y','b'].map(v=>rows.filter(r=>r.variable===v).length),[25,25,25,25]);for(let i=0;i<5;i++)A.equal(rows.slice(i*20,i*20+20).filter(r=>r.id<6).length,8);
 A.equal(new Set(all.map(r=>r.key)).size,500);
 for(const scope of [rows,all]){const seen=new Map;for(const r of scope){seen.set(r.answerKey,(seen.get(r.answerKey)||0)+1);A.ok(seen.get(r.answerKey)<=(scope===rows?2:5))}}
 for(let i=1;i<all.length;i++)A.notEqual(all[i].answerKey,all[i-1].answerKey);
 let run=1;for(let j=398;j>=0&&all[j].id===all[399].id;j--)run++;for(let i=400;i<500;i++){run=all[i].id===all[i-1].id?run+1:1;A.ok(run<=2)}
 A.ok(rows.reduce((n,r)=>n+r.negOne,0)*20<=rows.reduce((n,r)=>n+r.groups.length-r.fractionScalars,0));
 return {count:100,keys:rows.map(r=>r.key),D1:rows.filter(r=>r.D1).length,D1Target:rows.filter(r=>r.groups.some(g=>g.frac||g.op==='/'||g.k[1]>1n)).length,mixedID8:rows.filter(r=>r.id===8&&r.relation==='mixed').length,answerClasses:[0,1,2].map(c=>rows.filter(r=>r.answerClass===c).length),globalUnique:500}
}
module.exports={exact,checkExam,checkS5,classify,rat,abs,lcm,gcd,serial};
