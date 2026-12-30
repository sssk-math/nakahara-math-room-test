'use strict';
// Separate 122202 S5 exercise cold observation (not exam deadline gate).
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),A=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE48_S5_OUTPUT||'evidence/stage48-122202-s5'),engine=process.argv[2]||'chromium',N=20;
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/122202_mathlab.js');A.ok(['chromium','webkit'].includes(engine));
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const files=['mathlab_linear.js','mathlab_engine.js','122202_mathlab.js'];
const report={scope:'S5 practice separate cold observation. Fresh context and actual adapter initial reading every time, same official deterministic S5 seed (timing repetitions, not extra generated-question corpus). No exam deadline applied. Stage 1-4 history prepared independently before stopwatch.',engine,artifacts:Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(path.join(root,f)))])),rows:[]};
const serve=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname.slice(1);res.setHeader('Cache-Control','no-store');if(n==='check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="UTF-8">'+files.map(f=>'<script src="'+f+'"></script>').join(''))}if(!files.includes(n))return res.writeHead(404).end();res.setHeader('Content-Type','application/javascript');res.end(fs.readFileSync(path.join(root,n)))});
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a};
const rat=(a,b=1n)=>{A.notEqual(b,0n);if(b<0n){a=-a;b=-b}const g=gcd(a,b);return [a/g,b/g]};
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
const zero=[0n,1n],one=[1n,1n],abs=n=>n<0n?-n:n,ser=a=>a.map(Number);
function evaluate(n,v){
 if(n.kind==='decimal')return [zero,rat(BigInt(n.whole+n.fractional),10n**BigInt(n.fractional.length))];if(n.kind==='integer')return [zero,rat(BigInt(n.digits))];if(n.kind==='variable'){A.equal(n.name,v);return [one,zero]}
 if(n.kind==='group')return evaluate(n.child,v);
 if(n.kind==='unary'){const a=evaluate(n.child,v);return n.op==='-'?a.map(neg):a}
 const l=evaluate(n.kind==='fraction'?n.numerator:n.left,v),r=evaluate(n.kind==='fraction'?n.denominator:n.right,v),o=n.kind==='fraction'?'/':n.op;
 if(o==='+')return [add(l[0],r[0]),add(l[1],r[1])];if(o==='-')return [add(l[0],neg(r[0])),add(l[1],neg(r[1]))];
 if(o==='*'){A.ok(l[0][0]===0n||r[0][0]===0n);return [add(mul(l[0],r[1]),mul(l[1],r[0])),mul(l[1],r[1])]}
 A.equal(o,'/');A.equal(r[0][0],0n);return [div(l[0],r[1]),div(l[1],r[1])]
}
function decode(q,stage){
 const cap=[[5,9,9,45,9,5],[9,9,12,81,12,9],[9,12,16,99,16,9],[9,16,20,99,20,9],[9,20,24,99,24,9]][stage-1];
 A.equal(q.type,'linear');A.ok(['x','a','y','b'].includes(q.variable));const n=q.expression;
 function signed(z){if(z.kind==='group')z=z.child;let sign=1n;if(z.kind==='unary'){A.equal(z.op,'-');z=z.child;sign=-1n;}return [z,sign]}
 function integer(z){let [x,k]=signed(z);A.equal(x.kind,'integer');A.match(x.digits,/^[1-9]\d*$/);return k*BigInt(x.digits)}
 function term(z){const [x,k]=signed(z);if(x.kind==='variable'){A.equal(x.name,q.variable);return {kind:'a',value:k}}if(x.kind==='binary'){A.equal(x.op,'*');A.equal(x.multiplicationStyle,'implicit');A.equal(x.right.kind,'variable');A.equal(x.right.name,q.variable);const v=integer(x.left);A.ok(v>1n);return {kind:'a',value:k*v}}return {kind:'b',value:integer(x)*k}}
 let k,g,grp,kind;
 if(n.kind==='unary'){A.equal(n.op,'-');k=-1n;grp=n.child;g=6;kind='N'}
 else{A.equal(n.kind,'binary');if(n.op==='/'){grp=n.left;k=integer(n.right);g=k>0n?4:5;kind='D'}else{A.equal(n.op,'*');kind='M';if(n.left.kind==='group'&&n.left.child.kind==='binary'&&['+','-'].includes(n.left.child.op)){grp=n.left;k=integer(n.right);g=k>0n?2:3;A.equal(n.multiplicationStyle,'explicit')}else{grp=n.right;k=integer(n.left);g=k>0n?0:1;A.equal(n.multiplicationStyle,'implicit')}}}
 A.equal(grp.kind,'group');A.equal(grp.child.kind,'binary');A.ok(['+','-'].includes(grp.child.op));const left=term(grp.child.left),right=term(grp.child.right);A.notEqual(left.kind,right.kind);A.ok(right.value>0n);
 if(grp.child.op==='-')right.value=-right.value;
 const a=left.kind==='a'?left.value:right.value,b=left.kind==='b'?left.value:right.value,cf=left.kind==='b',id=g*4+Number(a<0n)*2+Number(b<0n);
 A.equal(q.id,String(id));A.ok(abs(a)>0n&&abs(a)<=BigInt(cap[1]));A.ok(abs(b)>0n&&abs(b)<=BigInt(cap[2]));A.ok(g===6?k===-1n:abs(k)>=2n&&abs(k)<=BigInt(cap[0]));
 const aa=kind==='D'?rat(a,k):rat(a*k),bb=kind==='D'?rat(b,k):rat(b*k);
 A.deepEqual(q.answer,{variable:q.variable,coefficient:ser(aa),constant:ser(bb)});A.deepEqual(evaluate(n,q.variable).map(ser),[ser(aa),ser(bb)]);
 for(const r of [aa,bb])A.ok(r[1]===1n?abs(r[0])<=BigInt(cap[3]):abs(r[0])<=BigInt(cap[4])&&r[1]<=BigInt(cap[5]));
 const proper=[aa,bb].filter(r=>r[1]>1n&&abs(r[0])<r[1]).length,fr=[aa,bb].filter(r=>r[1]>1n).length,form=Number(aa[1]>1n)+2*Number(bb[1]>1n),reduce=kind==='D'?(Number(aa[1]>1n&&gcd(a,k)>1n)+Number(bb[1]>1n&&gcd(b,k)>1n)):0;
 return {id,g,kind,cf,proper,fr,form,reduce,negA:a<0n,negB:b<0n,key:JSON.stringify([kind,Number(k),Number(a),Number(b)])}
}

function check(set,previous){
 const rows=set.questions.map((q,i)=>{A.equal(q.number,401+i);return decode(q,5)});A.equal(rows.length,100);
 const ids=Array.from({length:28},(_,i)=>rows.filter(r=>r.id===i).length);A.deepEqual(ids,[...Array(4).fill([2,3,3,4]).flat(),...Array(2).fill([5,6,6,7]).flat(),1,1,1,1]);
 A.equal(rows.filter(r=>r.cf).length,50);A.deepEqual(['x','a','y','b'].map(v=>set.questions.filter(q=>q.variable===v).length),[25,25,25,25]);
 for(const g of [4,5])A.deepEqual(Array.from({length:4},(_,f)=>rows.filter(r=>r.g===g&&r.form===f).length),[8,5,5,6]);
 const blocks=Array.from({length:5},(_,i)=>['M','D','N'].map(k=>rows.slice(i*20,i*20+20).filter(r=>r.kind===k).length)).map(a=>a.join(',')).sort();A.deepEqual(blocks,['10,10,0','10,9,1','10,9,1','9,10,1','9,10,1'].sort());
 const keys=rows.map(r=>r.key);A.equal(new Set(keys).size,100);const prev=new Set(previous.map(q=>decode(q,Math.ceil(q.number/100)).key)),crossStageOverlap=keys.filter(k=>prev.has(k)).length;
 const proper=rows.reduce((a,r)=>a+r.proper,0),fractions=rows.reduce((a,r)=>a+r.fr,0),reducible=rows.reduce((a,r)=>a+r.reduce,0);A.equal(proper,13);A.equal(fractions,44);return {count:100,keys,proper,fractions,reducible,reductionEffortTarget:35,crossStageOverlap};
}
(async()=>{let b;try{fs.mkdirSync(out,{recursive:true});const history=[];for(let stage=1;stage<=4;stage++){const r=await E.generateRound({roundNumber:stage},M);A.ok(r.ok,r.code);history.push(...r.set.questions)}A.equal(history.length,400);
 await new Promise(r=>serve.listen(0,'127.0.0.1',r));b=await(engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});report.browser=b.version();const base='http://127.0.0.1:'+serve.address().port;
 for(let i=0;i<N;i++){const c=await b.newContext();let row={i};try{const p=await c.newPage();const seed=E.practiceSeed(M.metadata,5),req={material:'122202',mode:'practice',phase:5,count:100,seed,previous:history};const start=performance.now();await p.goto(base+'/check.html');row.initialReadMs=performance.now()-start;const z=await p.evaluate(async req=>{const t=performance.now(),result=await MathLABEngine.execute(req,MathLabMaterial);return{result,generationValidationMs:performance.now()-t}},req);row.totalMs=performance.now()-start;row.seed=seed;row.generationValidationMs=z.generationValidationMs;row.result=z.result;A.ok(z.result.ok,z.result.code);const replay=await E.execute(req,M);A.deepEqual(replay,z.result);row.independent=check(z.result.set,history);row.pass=true}catch(e){row.pass=false;row.error=e.stack||String(e);process.exitCode=1}finally{await c.close();report.rows.push(row);fs.writeFileSync(path.join(out,engine+'-s5.json'),JSON.stringify(report,null,2)+'\n')}}
 const t=report.rows.map(x=>x.totalMs).filter(Number.isFinite).sort((a,b)=>a-b);const q=p=>t[Math.max(0,Math.ceil(t.length*p)-1)];report.summary={expected:N,observed:report.rows.length,passed:report.rows.filter(x=>x.pass).length,first:report.rows[0]?.totalMs,mean:t.reduce((a,b)=>a+b,0)/t.length,median:q(.5),p95:q(.95),p99:q(.99),max:t.at(-1),deadlineApplied:false};fs.writeFileSync(path.join(out,engine+'-s5.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.summary));if(report.summary.passed!==N)process.exitCode=1
}catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();serve.close()}})();
