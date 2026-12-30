'use strict';
const A=require('node:assert/strict'),{test}=require('node:test');
const E=require('../mathlab/mathlab_engine.js'),M=require('../mathlab/122103_mathlab.js'),meta=M.metadata,copy=x=>structuredClone(x);
const integer=n=>({kind:'integer',digits:String(Math.abs(n))}),letter=v=>({kind:'variable',name:v}),neg=child=>({kind:'unary',op:'-',child});
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a},add=([a,b],[c,d])=>{let n=a*d+c*b,m=b*d,g=gcd(n,m);return[n/g,m/g]};
function atom(k,n,d,v){let a=d===1?integer(n):{kind:'fraction',numerator:integer(n),denominator:integer(d)};return k==='M'?(Math.abs(n)===1&&d===1?letter(v):{kind:'binary',op:'*',left:a,right:letter(v),multiplicationStyle:'implicit'}):a}
function chain(a){let x;for(let i=0;i<a.length;i++){const [s,n]=a[i];x=i?{kind:'binary',op:s===1?'+':'-',left:x,right:n}:s===1?n:neg(n)}return x}
const P=(s,...terms)=>[s,true,terms],T=(s,k,n,d=1)=>[s,false,[[k,n,d]]],m=(n,d=1)=>['M',n,d],n=(a,d=1)=>['N',a,d];
function Q(number,id,bounds,v='x'){
 let M=[0,1],N=[0,1];for(const[outer,,terms]of bounds)for(const [k,a,d] of terms)if(k==='M')M=add(M,[outer*a,d]);else N=add(N,[outer*a,d]);
 let expression=chain(bounds.map(([outer,paren,terms])=>[outer,paren?{kind:'group',child:chain(terms.map(([k,a,d])=>[a>0?1:-1,atom(k,a,d,v)]))}:atom(...terms[0],v)]));
 return{type:'linear',number,id:String(id),variable:v,expression,answer:{variable:v,coefficient:M,constant:N},attrs:{}};
}
const groupId=i=>i<=2?0:i<=5?1:i===10?2:i===6?3:i<=9?4:i===11?5:6;
function fixture(phase='early'){
 // Raw groups from the retained approved prior corpus, independently
 // converted to AST. No production generator helper used in positives.
 let raw=phase==='early'?[
 [3,[T(-1,'M',8),P(-1,m(-5),n(6))]],[2,[T(-1,'N',3),P(1,n(3),m(3))]],
 [4,[P(-1,m(1),n(5)),T(1,'M',4)]],[10,[T(1,'N',2),T(-1,'N',7),P(-1,n(-2),m(-9))]],
 [6,[P(1,n(-2),m(-7)),P(1,m(-8),n(-6))]],[7,[P(1,m(8),n(3)),P(-1,n(4),m(-8))]],
 [7,[P(1,n(-3),m(9)),P(-1,m(-5),n(-6))]],[9,[P(-1,n(4),m(3)),P(-1,n(4),m(-6))]]
 ]:[
 [4,[P(-1,m(8),n(6)),T(1,'M',9)]],[3,[T(-1,'N',8),P(-1,n(-4),m(-3))]],
 [7,[P(1,n(1),m(2)),P(-1,m(7),n(5))]],[6,[P(1,n(3),m(-4)),P(1,n(8,3),m(6))]],
 [9,[P(-1,m(-7),n(5)),P(-1,n(-6),m(-6))]],[11,[P(-1,n(8),m(2)),T(1,'M',9),P(-1,m(3),n(9))]]
 ];
 const r={material:'122103',mode:'exam',phase,seed:'c'.repeat(32),count:raw.length,previous:[]};
 const s={material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:1,problemSetId:'122103-main',questions:raw.map(([id,g],i)=>Q(i+1,id,g)),plan:{drawIds:raw.map(x=>x[0]).sort((a,b)=>groupId(a)-groupId(b)),fractionCount:phase==='early'?0:1}};
 return[r,s];
}
function reject(name,code,fn,phase='early'){test(name,()=>{const[r,s]=fixture(phase);const good=M.validate(r,s);A(good.ok,JSON.stringify(good.errors));fn(r,s);const bad=M.validate(r,s);A.equal(bad.ok,false);A(bad.errors.some(e=>e.code===code),JSON.stringify(bad.errors))})}
test('positive original group fixtures, prior overlap treated as goal',()=>{
 for(const phase of ['early','middle']){let[r,s]=fixture(phase);const a=M.validate(r,s);A(a.ok,JSON.stringify(a.errors));r.previous=copy(s.questions);const b=M.validate(r,s);A(b.ok,JSON.stringify(b.errors));A.equal(b.metrics.previousOverlap,s.questions.length)}
});
reject('V01 forged original ID','ID',(r,s)=>s.questions[0].id='2');
reject('V02 forged attrs','ATTRS',(r,s)=>s.questions[0].attrs={outer:1});
reject('V03 wrong coefficient answer','ANSWER',(r,s)=>s.questions[0].answer.coefficient=[3,1]);
reject('V04 wrong constant answer','ANSWER',(r,s)=>s.questions[0].answer.constant=[6,1]);
reject('V05 unreduced exact answer','ANSWER',(r,s)=>s.questions[0].answer.coefficient=[-6,2]);
reject('V06 wrong number','QUESTION',(r,s)=>s.questions[0].number=2);
reject('V07 exam letter a','LETTER',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8),P(-1,m(-5),n(6))],'a'));
reject('V08 different raw AST letter','FORM',(r,s)=>s.questions[0].expression.left.child.right.name='a');
reject('V09 nested parenthesis inside original P','FORM',(r,s)=>{const p=s.questions[0].expression.right.child;p.left={kind:'group',child:p.left}});
reject('V10 outer scalar multiplication forbidden','FORM',(r,s)=>s.questions[0].expression={kind:'binary',op:'*',left:integer(2),right:s.questions[0].expression,multiplicationStyle:'implicit'});
reject('V11 same-kind only bracket','GROUP_TYPES',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8),P(-1,m(-5),m(6))]));
reject('V12 bracket of single item prohibited','GROUP_COUNT',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8),P(-1,m(-5))]));
reject('V13 inner 3 terms early exceeds max','FORM',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8),P(-1,m(-5),n(6),m(1))]));
reject('V14 no multitem bracket','GROUP_COUNT',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8),T(1,'M',5),T(-1,'N',6)]));
reject('V15 explicit multiply not coefficient standard','FORM',(r,s)=>s.questions[0].expression.left.child.multiplicationStyle='explicit');
reject('V16 explicit coefficient one','FORM',(r,s)=>s.questions[0].expression.left.child.left=integer(1));
reject('V17 nonzero original coefficient','OPERAND',(r,s)=>s.questions[0].expression.left.child.left.digits='0');
reject('V18 original integer cap','RANGE',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',10),P(-1,m(-5),n(6))]));
reject('V19 final integer answer cap','ANSWER-RANGE',(r,s)=>s.questions[3]=Q(4,10,[P(1,m(9),n(1)),T(1,'M',9),T(1,'M',9)]));
reject('V20 fraction prohibited early','FRACTION',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8,3),P(-1,m(-5),n(6))]));
reject('V21 denominator zero','OPERAND',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8,0),P(-1,m(-5),n(6))]));
reject('V22 denominator one in fraction literal','FRACTION',(r,s)=>{s.questions[0].expression.left.child.left={kind:'fraction',numerator:integer(8),denominator:integer(1)}});
reject('V23 unreduced original fraction','UNREDUCED',(r,s)=>s.questions[0]=Q(1,3,[T(-1,'M',8,4),P(-1,m(-5),n(6))]));
reject('V24 zero numerator','OPERAND',(r,s)=>s.questions[3].expression.right.child.left.numerator.digits='0','middle');
reject('V25 fractional numerator limit','RANGE',(r,s)=>s.questions[3]=Q(4,6,[P(1,n(3),m(-4)),P(1,n(10,3),m(6))]),'middle');
reject('V26 fractional denominator limit','RANGE',(r,s)=>s.questions[3]=Q(4,6,[P(1,n(3),m(-4)),P(1,n(1,7),m(6))]),'middle');
reject('V27 same-kind LCM exceeds 12','LCM',(r,s)=>s.questions[3]=Q(4,6,[P(1,m(1,5),n(1)),P(1,m(1,6),n(2))]),'middle');
reject('V28 scaled individual numerator cap','SCALED-NUMERATOR',(r,s)=>s.questions[5]=Q(6,11,[P(1,m(1,4),n(1)),T(1,'M',9),P(1,m(1,6),n(1))]),'middle');
reject('V29 scaled signed sum cap','SCALED-SUM',(r,s)=>s.questions[5]=Q(6,11,[P(1,m(9),n(1)),T(1,'M',8),P(1,m(1,6),n(1))]),'middle');
reject('V30 final fractional answer magnitude','ANSWER-RANGE',(r,s)=>s.questions[3]=Q(4,6,[P(1,m(9),n(1)),P(1,m(8,3),n(1))]),'middle');
reject('V31 three fractional operands prohibited','FRACTION-COUNT',(r,s)=>s.questions[3]=Q(4,6,[P(1,m(1,2),n(1,3)),P(1,m(1,6),n(1))]),'middle');
reject('V32 lonely fractional N without calculation','FRACTION-REQUIRED',(r,s)=>s.questions[0]=Q(1,4,[P(-1,m(8),n(1,3)),T(1,'M',9)]),'middle');
reject('V33 fractional question assigned wrong bracket count/term count','E-FPLACEMENT',(r,s)=>{s.questions[0]=Q(1,4,[P(-1,m(1,2),n(6)),T(1,'M',9)]);s.questions[3]=Q(4,6,[P(1,n(3),m(-4)),P(1,n(8),m(6))])},'middle');
reject('V34 wrong exam ID group quota','E-ID-GROUP',(r,s)=>s.questions[0]=Q(1,2,[T(-1,'M',8),P(1,m(-5),n(6))]));
reject('V35 wrong exam bracket order','E-ORDER',(r,s)=>{let x=s.questions[0];s.questions[0]=s.questions[7];s.questions[7]=x;s.questions[0].number=1;s.questions[7].number=8});
reject('V36 duplicated equation under full sign reversal','E-DUP',(r,s)=>s.questions[6]=Q(7,8,[P(-1,m(8),n(3)),P(1,n(4),m(-8))]));
reject('V37 duplicated previous exam rejected','E-HISTORY-DUP',(r,s)=>{r.previous=copy(s.questions);r.previous[6]=Q(7,8,[P(-1,m(8),n(3)),P(1,n(4),m(-8))])});
reject('V38 incomplete history','HISTORY',(r,s)=>r.previous=[copy(s.questions[0])]);
reject('V39 forged plan ID within its group','PLAN-DRAW',(r,s)=>s.plan.drawIds[0]=0);
reject('V40 forged plan group quota','PLAN',(r,s)=>s.plan.drawIds[0]=7);
reject('V41 forged plan fractionCount','PLAN',(r,s)=>s.plan.fractionCount=1);
reject('V42 wrong generationVersion','ENVELOPE',(r,s)=>s.generationVersion=2);
reject('V43 wrong problemSetId','ENVELOPE',(r,s)=>s.problemSetId='old');
reject('V44 omitted question','ENVELOPE',(r,s)=>s.questions.pop());
reject('V45 decimal original','OPERAND',(r,s)=>s.questions[0].expression.left.child.left={kind:'decimal',whole:'8',fractional:'0'});
test('key contract: outer effective, full negation, letter and boundary reorder; different bracket boundaries remain different',()=>{
 const a=Q(1,7,[P(1,m(3),n(2)),P(-1,m(5),n(-4))]),b=Q(1,7,[P(1,n(2),m(3)),P(-1,n(-4),m(5))],'a'),c=Q(1,8,[P(-1,m(3),n(2)),P(1,m(5),n(-4))]),d=Q(1,10,[P(1,m(3),n(2),m(-5)),T(1,'N',4)]);
 A.equal(M.getQuestionIdentity(a),M.getQuestionIdentity(b));A.equal(M.getQuestionIdentity(a),M.getQuestionIdentity(c));A.notEqual(M.getQuestionIdentity(a),M.getQuestionIdentity(d));
 const e=Q(1,1,[P(1,m(3),n(2)),T(-1,'M',5)]),f=Q(1,2,[T(-1,'M',5),P(1,m(3),n(2))]);A.equal(M.getQuestionIdentity(e),M.getQuestionIdentity(f));
});
test('formal all5 stages, canonical seed, whole history, fixed blocks and answer classes',async()=>{
 let previous=[];
 for(let phase=1;phase<=5;phase++){
  const r={material:'122103',mode:'practice',phase,count:100,seed:E.practiceSeed(meta,phase),previous:copy(previous)},g=await E.execute(r,M);A(g.ok,JSON.stringify(g));const s=g.set;A(M.validate(r,s).ok);
  const fakeR=copy(r),fake=copy(s);fakeR.seed=fake.seed='arbitrary-practice-seed';A(M.validate(fakeR,fake).errors.some(x=>x.code==='SEED'));
  if(phase===1){
   const f=copy(s);f.questions[0]=Q(1,0,[P(1,n(2),m(3)),T(1,'M',5)]);A(M.validate(r,f).errors.some(x=>x.code==='S1-LETTER-FIRST'));
   const swap=copy(s);[swap.questions[0],swap.questions[99]]=[swap.questions[99],swap.questions[0]];swap.questions[0].number=1;swap.questions[99].number=100;A(M.validate(r,swap).errors.some(x=>x.code==='P-ORDER'));
   const different=copy(s),i=different.questions.findIndex(q=>q.id==='0'&&q.answer.coefficient[0]!==0&&Math.abs(q.answer.coefficient[0])!==q.answer.coefficient[1]&&q.answer.constant[0]!==0);A(i>=0);different.questions[i]=Q(i+1,0,[P(1,m(3),n(-2)),T(1,'N',2)]);A(M.validate(r,different).errors.some(x=>x.code==='P-ANSWER'));
   const frac=copy(s),k=frac.questions.findIndex(q=>q.answer.coefficient[1]>1||q.answer.constant[1]>1);A(k>=0);frac.questions[k]=Q(k+1,6,[P(1,m(1,2),n(1)),P(1,m(1,2),n(1))]);A(M.validate(r,frac).errors.some(x=>x.code==='P-FANSWER'));
  }
  if(phase>1){const d=copy(s);d.questions[0]=copy(previous[0]);d.questions[0].number=(phase-1)*100+1;A(M.validate(r,d).errors.some(x=>x.code==='P-DUP'))}
  previous.push(...s.questions);
 }
 A.equal(previous.length,500);
});
test('formal actual all3 exam phases and late three brackets',async()=>{
 for(const phase of ['early','middle','late']){
  const r={material:'122103',mode:'exam',phase,seed:'b'.repeat(32),count:phase==='early'?8:6,previous:[]},g=await E.execute(r,M);A(g.ok,JSON.stringify(g));const v=M.validate(r,g.set);A(v.ok,JSON.stringify(v.errors));if(phase==='late')A(g.set.questions.some(q=>q.id==='12'));
 }
});
