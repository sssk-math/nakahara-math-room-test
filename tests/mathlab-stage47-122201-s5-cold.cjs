'use strict';
// Separate 122201 S5 exercise cold observation (not exam deadline gate).
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),A=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE47_S5_OUTPUT||'evidence/stage47-122201-s5'),engine=process.argv[2]||'chromium',N=20;
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/122201_mathlab.js');A.ok(['chromium','webkit'].includes(engine));
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const files=['mathlab_linear.js','mathlab_engine.js','122201_mathlab.js'];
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
// Independent exact classification rebuilt from raw AST, no use of adapter
// metadata classification, attrs, plan, validator or private generation key.
function decode(q,s){
 const n=q.expression;A.equal(n.kind,'binary');A.ok(['*','/'].includes(n.op));if(n.op==='*')A.equal(n.multiplicationStyle,'explicit');
 const unwrap=x=>{let sign=1;while(x.kind==='group'||x.kind==='unary'){if(x.kind==='unary'){A.ok(['+','-'].includes(x.op));if(x.op==='-')sign=-sign;}x=x.child}return [x,sign]};
 function scalar(x){let [v,sign]=unwrap(x);if(v.kind==='integer'){A.match(v.digits,/^[1-9]\d*$/);return {r:rat(BigInt(sign)*BigInt(v.digits)),t:0,raw:BigInt(v.digits)}}
 if(v.kind==='fraction'){A.equal(v.numerator.kind,'integer');A.equal(v.denominator.kind,'integer');const a=BigInt(v.numerator.digits),b=BigInt(v.denominator.digits);A.ok(a>0n&&b>=2n&&b<=9n&&gcd(a,b)===1n);return {r:rat(BigInt(sign)*a,b),t:1,raw:a}}
 A.equal(v.kind,'decimal');A.match(v.fractional,/^[1-9]$/);A.match(v.whole,/^\d+$/);const a=BigInt(v.whole)*10n+BigInt(v.fractional);return {r:rat(BigInt(sign)*a,10n),t:2,raw:a}}
 function mono(x){const [v,sg]=unwrap(x);if(v.kind==='variable'){A.equal(v.name,q.variable);return {r:rat(BigInt(sg)),t:0,raw:1n}}
 A.equal(v.kind,'binary');A.equal(v.op,'*');A.equal(v.multiplicationStyle,'implicit');A.equal(v.right.kind,'variable');A.equal(v.right.name,q.variable);const a=scalar(v.left);A.ok(abs(a.r[0])!==a.r[1],'coefficient 1 must be omitted');a.r=mul(a.r,rat(BigInt(sg)));return a}
 const hasVar=x=>x.kind==='variable'||x.child&&hasVar(x.child)||x.left&&hasVar(x.left)||x.right&&hasVar(x.right);
 const left=!!hasVar(n.left),right=!!hasVar(n.right);A.notEqual(left,right);if(n.op==='/')A.ok(left);
 const c=mono(left?n.left:n.right),o=scalar(left?n.right:n.left),form=n.op==='/'?2:left?0:1,id=form*3+c.t;A.equal(q.id,String(id));
 A.ok(c.r[0]!==0n&&o.r[0]!==0n);A.notEqual(abs(o.r[0]),o.r[1]);if(s>1)A.notEqual(abs(c.r[0]),c.r[1]);if(s===1)A.ok(!([c.t,o.t].includes(1)&&[c.t,o.t].includes(2)));
 const int=[9,19,29,39,49][s-1],mult=[9,9,9,19,19][s-1],frac=[9,9,19,29,39][s-1],decimal=[9,14,19,24,29][s-1],ai=[29,39,49,69,99][s-1],af=[19,29,39,49,59][s-1],ad=[499,999,1499,1999,2499][s-1];
 for(const [v,k]of [[c,int],[o,form===2?9:mult]])A.ok(v.raw<=BigInt(v.t===0?k:v.t===1?frac:decimal));
 if(form!==2)A.ok(c.raw<10n||o.raw<10n);
 const fractionProblem=c.t===1||o.t===1,an=abs(c.r[0]),ad0=c.r[1],bn=abs(o.r[0]),bd=o.r[1],rn=an*(form===2?bd:bn),rd=ad0*(form===2?bn:bd);
 if(fractionProblem){A.ok(an<10n||(form===2?bd:bn)<10n);A.ok(ad0<10n||(form===2?bn:bd)<10n)}
 const answer=form===2?div(c.r,o.r):mul(c.r,o.r);A.deepEqual(q.answer,{variable:q.variable,coefficient:ser(answer),constant:[0,1]});
 A.deepEqual(evaluate(q.expression,q.variable).map(ser),[ser(answer),[0,1]]);
 if(answer[1]===1n)A.ok(abs(answer[0])<=BigInt(ai));else if(fractionProblem||c.t!==2&&o.t!==2){A.ok(abs(answer[0])<=BigInt(af)&&answer[1]<=BigInt(af))}else{let d=answer[1];for(const f of [2n,5n])while(d%f===0n)d/=f;if(d===1n){A.equal(100n%answer[1],0n);A.ok(abs(answer[0])*100n<=BigInt(ad)*answer[1])}else A.ok(abs(answer[0])<=BigInt(af)&&answer[1]<=BigInt(af))}
 const sign=(c.r[0]<0n?2:0)+(o.r[0]<0n?1:0),key=JSON.stringify([form===2?'Q':'M',...(form===2?[ser(c.r),ser(o.r)]:[ser(c.r),ser(o.r)].sort((a,b)=>a[0]-b[0]||a[1]-b[1]))]);
 return {id,form,c:c.t,o:o.t,sign,key,proper:[c,o].filter(v=>v.t===1&&abs(v.r[0])<v.r[1]).length,fr:[c,o].filter(v=>v.t===1).length,fp:fractionProblem?1:0,reduce:fractionProblem&&gcd(rn,rd)>1n?1:0,mix:[c.t,o.t].sort().join('')==='12'?1:0,positive:answer[0]>0n?1:0};
}

function check(set,previous){const rows=set.questions.map((q,i)=>{A.equal(q.number,401+i);A.equal(q.type,'linear');A.ok(['x','a','y','b'].includes(q.variable));return decode(q,5)});A.equal(rows.length,100);const counts=(k,n)=>Array.from({length:n},(_,i)=>rows.filter(q=>q[k]===i).length);A.deepEqual(counts('id',9),[4,10,6,4,10,6,12,35,13]);A.deepEqual(counts('sign',4),[10,25,25,40]);A.deepEqual(Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>rows.filter(q=>q.c===i&&q.o===j).length)),[[11,7,2],[12,38,5],[7,15,3]]);A.equal(rows.reduce((a,q)=>a+q.positive,0),50);A.equal(rows.reduce((a,q)=>a+q.mix,0),20);A.deepEqual(['x','a','y','b'].map(v=>set.questions.filter(q=>q.variable===v).length),[30,30,20,20]);const keys=rows.map(r=>r.key);A.equal(new Set(keys).size,100);const prev=new Set(previous.map(q=>decode(q,Math.ceil(q.number/100)).key));A.equal(keys.filter(k=>prev.has(k)).length,0);return {count:100,keys,proper:rows.reduce((a,x)=>a+x.proper,0),fractions:rows.reduce((a,x)=>a+x.fr,0),reducible:rows.reduce((a,x)=>a+x.reduce,0),fractionProblems:rows.reduce((a,x)=>a+x.fp,0)}}
(async()=>{let b;try{fs.mkdirSync(out,{recursive:true});const history=[];for(let stage=1;stage<=4;stage++){const r=await E.generateRound({roundNumber:stage},M);A.ok(r.ok,r.code);history.push(...r.set.questions)}A.equal(history.length,400);
 await new Promise(r=>serve.listen(0,'127.0.0.1',r));b=await(engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});report.browser=b.version();const base='http://127.0.0.1:'+serve.address().port;
 for(let i=0;i<N;i++){const c=await b.newContext();let row={i};try{const p=await c.newPage();const seed=E.practiceSeed(M.metadata,5),req={material:'122201',mode:'practice',phase:5,count:100,seed,previous:history};const start=performance.now();await p.goto(base+'/check.html');row.initialReadMs=performance.now()-start;const z=await p.evaluate(async req=>{const t=performance.now(),result=await MathLABEngine.execute(req,MathLabMaterial);return{result,generationValidationMs:performance.now()-t}},req);row.totalMs=performance.now()-start;row.seed=seed;row.generationValidationMs=z.generationValidationMs;row.result=z.result;A.ok(z.result.ok,z.result.code);const replay=await E.execute(req,M);A.deepEqual(replay,z.result);row.independent=check(z.result.set,history);row.pass=true}catch(e){row.pass=false;row.error=e.stack||String(e);process.exitCode=1}finally{await c.close();report.rows.push(row);fs.writeFileSync(path.join(out,engine+'-s5.json'),JSON.stringify(report,null,2)+'\n')}}
 const t=report.rows.map(x=>x.totalMs).filter(Number.isFinite).sort((a,b)=>a-b);const q=p=>t[Math.max(0,Math.ceil(t.length*p)-1)];report.summary={expected:N,observed:report.rows.length,passed:report.rows.filter(x=>x.pass).length,first:report.rows[0]?.totalMs,mean:t.reduce((a,b)=>a+b,0)/t.length,median:q(.5),p95:q(.95),p99:q(.99),max:t.at(-1),deadlineApplied:false};fs.writeFileSync(path.join(out,engine+'-s5.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.summary));if(report.summary.passed!==N)process.exitCode=1
}catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();serve.close()}})();
