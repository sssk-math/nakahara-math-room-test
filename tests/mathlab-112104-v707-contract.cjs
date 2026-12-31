'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),Module=require('node:module');
const root=path.resolve(__dirname,'../mathlab'),repo=path.dirname(root),base='f22b15a4adfdeb1dfb4470e287194a7e6cf6b4d0';
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/112104_mathlab.js');
const oldSource=cp.execFileSync('git',['show',base+':mathlab/112104_mathlab.js'],{cwd:repo,encoding:'utf8'}),mod=new Module(root+'/historical-112104-v4.js',module);mod.filename=root+'/historical-112104-v4.js';mod.paths=module.paths;mod._compile(oldSource,mod.filename);const O=mod.exports;
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),den=q=>q.terms.map(t=>t[1]).sort((a,b)=>a-b).join(':');
const req=(phase,previous,m)=>({material:'112104',mode:'practice',phase,seed:E.practiceSeed(m.metadata,phase),count:100,previous});
const expected=[[[7,9],[1,9],'+',[8,9]],[[4,7],[6,7],'+',[10,7]],[[3,5],[2,5],'-',[1,5]],[[9,4],[5,4],'+',[7,2]],[[7,6],[5,6],'-',[1,3]],[[3,8],[1,8],'-',[1,4]],[[1,3],[8,3],'+',[3,1]],[[9,7],[2,7],'-',[1,1]],[[2,5],[4,5],'+',[6,5]]];
(async()=>{A.equal(O.metadata.generationVersion,4);A.equal(M.metadata.generationVersion,5);// 11-7 approval adds only this input/support metadata. Keep the historic
// generation contract strict instead of ignoring all metadata differences.
A.deepEqual({...O.metadata,generationVersion:5,maxInputNodes:24,pendingSupport:{reason:'nonLeastCommonDenominator',firstMessage:'通分の分母を見直そう。',modelMessage:'次の通分式を入力しよう。'}},M.metadata);
const mode=process.argv[2]||'practice',out=process.argv[3]||'v707.json';
if(mode==='practice'){
 let old=[],now=[],sets=[],times=[];
 for(let p=1;p<=5;p++){const a=await E.execute(req(p,old.slice(),O),O),start=performance.now(),b=await E.execute(req(p,now.slice(),M),M);A.equal(a.ok,true,JSON.stringify(a));A.equal(b.ok,true,JSON.stringify(b));times.push(performance.now()-start);A.deepEqual(b,await E.execute(req(p,now.slice(),M),M));old.push(...a.set.questions);now.push(...b.set.questions);sets.push(b.set)}
 A.equal(hash(old),'ceb85e818cba449c7bf289f240391246552c76c7724972ca2d159d2cbf1c2a12');
 A.deepEqual(now.slice(0,8),old.slice(0,8));A.deepEqual(now.slice(9),old.slice(9));A.deepEqual(now.slice(0,9).map(q=>[...q.terms,q.ops[0],q.answer]),expected);A.ok(now.slice(0,100).every(q=>q.terms.every(t=>t[1]<=9)));
 A.equal(new Set(now.map(q=>M.getQuestionIdentity(q,{mode:'practice'}))).size,500);for(let i=1;i<500;i++)A.notEqual(den(now[i-1]),den(now[i]));
 for(const p of [5,1,3,2,4])A.deepEqual(await E.generateRound({roundNumber:p},M),{ok:true,set:sets[p-1]});
 const r=req(1,[],M),original=sets[0],negative=[];
 for(const [name,change] of [['old v4 Q009',[0]],['001/002 swap',[1]],['wrong answer',[2]]]){
   let s=structuredClone(original);if(change[0]===0)s.questions[8]=structuredClone(old[8]);if(change[0]===1){[s.questions[0],s.questions[1]]=[s.questions[1],s.questions[0]];s.questions[0].number=1;s.questions[1].number=2;}if(change[0]===2)s.questions[0].answer=[99,1];
   if(change[0]===0)A.notDeepEqual(s.questions[8],now[8]);const v=M.validate(r,s);A.equal(v.ok,false,name);negative.push({name,errors:v.errors});
 }
 const badDen=structuredClone(original);const badQ=badDen.questions[20];badQ.terms[0]=[1,11];const [n,d]=badQ.terms[1],num=d+(badQ.ops[0]==='+'?1:-1)*11*n,denom=11*d;const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),div=gcd(num,denom);badQ.answer=[num/div,denom/div];const dcheck=M.validate(r,badDen);A.equal(dcheck.ok,false);A.ok(dcheck.errors.some(e=>e.detail.includes('stage 1 single-digit denominator')));negative.push({name:'stage1 two-digit denominator rejected',errors:dcheck.errors});
 const prevBad=structuredClone(now.slice(0,100));prevBad[8]=structuredClone(old[8]);const later=sets[1];A.equal(M.validate(req(2,prevBad,M),later).ok,false);negative.push({name:'v4 prior prefix rejected'});
 const oldSet=await E.execute(req(1,[],O),O);A.equal(E.isCompatibleRound(oldSet.set,M.metadata),false);A.equal((await E.execute({...r,seed:E.practiceSeed(O.metadata,1)},M)).code,'INVALID_SETTINGS');
 fs.writeFileSync(out,JSON.stringify(now,null,2));fs.writeFileSync(out+'.summary.json',JSON.stringify({approved9:9,remaining499:499,s1SingleDigit:100,questions:500,replay:500,adjacency:499,boundaries:4,order:[5,1,3,2,4],oldHash:hash(old),newHash:hash(now),times,negative,oldV4Incompatible:true},null,2));console.log('v707 9/9, 499/499, 500/500, replay500, 499 adjacency, 4 boundaries, 5 negatives')
}else{
 A.ok(['early','late'].includes(mode));const N=Number(process.env.V706_EXAM_SETS||2000);let prev=[],rows=[],times=[];
 for(let i=0;i<N;i++){let r={material:'112104',mode:'exam',phase:mode,seed:crypto.createHash('sha256').update('112104-v706|'+mode+'|'+i).digest('hex').slice(0,32),count:6,previous:prev.slice()},t=performance.now(),b=await E.execute(r,M);times.push(performance.now()-t);const a=await E.execute(r,O);A.equal(a.ok,true);A.equal(b.ok,true);A.deepEqual(a.set.questions,b.set.questions);A.deepEqual(a.set.plan,b.set.plan);prev=b.set.questions;rows.push({seed:r.seed,hash:hash({questions:prev,plan:b.set.plan}),ms:times.at(-1)});if((i+1)%500===0)console.log(mode,i+1,'/',N)}
 times.sort((a,b)=>a-b);fs.writeFileSync(out,JSON.stringify({mode,sets:N,questions:N*6,maxMs:times.at(-1),p95:times[Math.ceil(N*.95)-1],rows},null,2));console.log(mode,N,'sets exact')
}})().catch(e=>{console.error(e);process.exitCode=1});
