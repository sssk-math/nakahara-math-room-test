'use strict';
// Convert only raw AST/recorded result into an independent Python Fraction
// format; do not call the product generator, engine, or identity function.
const fs=require('node:fs'),readline=require('node:readline'),assert=require('node:assert/strict');
const [input,out]=process.argv.slice(2);assert.ok(input&&out);
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function scalar(node){
 let sign=1;
 if(node.kind==='group')node=node.child;
 if(node.kind==='unary'){assert.equal(node.op,'-');sign=-1;node=node.child;}
 if(node.kind==='integer'){assert.match(node.digits,/^[1-9]\d*$/);return[sign*Number(node.digits),1,'I']}
 if(node.kind==='decimal'){assert.match(node.whole,/^(0|[1-9]\d*)$/);assert.match(node.fractional,/^[1-9]$/);return[sign*(Number(node.whole)*10+Number(node.fractional)),10,'D']}
 assert.equal(node.kind,'fraction');assert.equal(node.numerator.kind,'integer');assert.equal(node.denominator.kind,'integer');return [sign*Number(node.numerator.digits),Number(node.denominator.digits),'F']
}
function mono(node,v){
 let sign=1;if(node.kind==='group')node=node.child;if(node.kind==='unary'){assert.equal(node.op,'-');sign=-1;node=node.child;}
 if(node.kind==='variable'){assert.equal(node.name,v);return[sign,1,'I']}
 assert.equal(node.kind,'binary');assert.equal(node.op,'*');assert.equal(node.multiplicationStyle,'implicit');assert.deepEqual(node.right,{kind:'variable',name:v});const [n,d,t]=scalar(node.left);return [sign*n,d,t]
}
function convert(q){
 assert.equal(q.type,'linear');assert.equal(typeof q.variable,'string');assert.deepEqual(q.answer.constant,[0,1]);assert.equal(q.answer.variable,q.variable);
 const e=q.expression;assert.equal(e.kind,'binary');assert.ok(['*','/'].includes(e.op));if(e.op==='*')assert.equal(e.multiplicationStyle,'explicit');
 let form,c,o;
 if(e.op==='/'){form='Q';c=mono(e.left,q.variable);o=scalar(e.right)}
 else{try{c=mono(e.left,q.variable);o=scalar(e.right);form='M'}catch{c=mono(e.right,q.variable);o=scalar(e.left);form='R'}}
 const [n,d]=q.answer.coefficient;assert.equal(gcd(n,d),1);assert.ok(Number.isSafeInteger(n)&&Number.isSafeInteger(d)&&d>0);
 let rest=d;while(rest%2===0)rest/=2;while(rest%5===0)rest/=5;
 const type=d===1?'I':(c[2]==='F'||o[2]==='F'||c[2]!=='D'&&o[2]!=='D'||rest!==1)?'F':'D';
 return{id:Number(q.id),form,c,o,letter:q.variable,answer:[n,d,type]}
}
(async()=>{const f=fs.openSync(out,'w');let sets=0,questions=0;
 for await(const l of readline.createInterface({input:fs.createReadStream(input),crlfDelay:Infinity})){
  const x=JSON.parse(l);assert.equal(x.result.ok,true,JSON.stringify(x.result));const r=x.request,s=x.result.set,qs=s.questions.map(convert);
  assert.equal(s.material,'122201');assert.equal(s.mode,r.mode);assert.equal(s.phase,r.phase);assert.equal(s.seed,r.seed);assert.equal(s.generationVersion,1);assert.equal(s.problemSetId,'122201-main');assert.equal(qs.length,r.count);
  for(const [i,q]of s.questions.entries())assert.equal(q.number,i+1+(r.mode==='practice'?(r.phase-1)*100:0));
  fs.writeSync(f,JSON.stringify({mode:r.mode,series:x.tag.series,phase:r.phase,seed:r.seed,questions:qs})+'\n');sets++;questions+=qs.length
 }
 fs.closeSync(f);console.log(JSON.stringify({sets,questions}))
})().catch(e=>{console.error(e);process.exitCode=1});
