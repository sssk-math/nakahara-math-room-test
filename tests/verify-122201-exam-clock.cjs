const assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(process.argv[2]||'mathlab'),R=require(root+'/mathlab_exam_runtime.js'),M=require(root+'/122201_mathlab.js');
let count=0;for(const [phase,n,row] of [['early',8,30],['middle',8,45],['late',6,60]]){
 function h(){
  let now=1000;const r=R.create({now:()=>now});let t=r.begin({phase,examConfig:M.metadata.examConfig});assert.equal(t.event,'begun');const token=r.snapshot().token;
  assert.equal(r.generationSucceeded(token).event,'generated');assert.equal(r.firstRendered(token).event,'activated');
  const s=()=>r.snapshot(),judge=(at,verdict)=>{now=at;return r.judge({token,rowEpoch:s().rowEpoch,verdict,input:'123'})},tick=at=>{now=at;return r.tick({token,rowEpoch:s().rowEpoch,pendingInput:'123'})};
  assert.equal(s().questions.length,n);assert.equal(s().rowDeadline,1000+row*1000);assert.equal(s().deadline,301000);assert.equal(s().lp,5);assert.equal(s().tp,3);
  return {s,judge,tick};
 }
 let x=h();assert.equal(x.judge(2000,'incorrect').event,'incorrect');assert.equal(x.s().lp,4);assert.equal(x.s().tp,3);assert.equal(x.s().rowDeadline,1000+row*1000);
 assert.equal(x.judge(3000,{result:'intermediate',stage:1}).event,'intermediate');assert.equal(x.s().rowDeadline,3000+row*1000);assert.equal(x.s().deadline,301000);count++;
 x=h();for(let i=1;i<=3;i++){const r=x.tick(1000+row*1000*i);assert.equal(r.event,i===3?'finished':'rowTimeout');assert.equal(x.s().tp,3-i);assert.equal(x.s().lp,5)}assert.equal(x.s().terminal.result||x.s().terminal.reason,'rowTimeoutLimit');count++;
 x=h();for(let i=1;i<=5;i++)assert.equal(x.judge(1000+i,'incorrect').event,i===5?'finished':'incorrect');assert.equal(x.s().lp,0);assert.equal(x.s().tp,3);count++;
 x=h();for(let at=1000+(row-1)*1000;at<301000;at+=(row-1)*1000)assert.equal(x.judge(at,{result:'intermediate',stage:1}).event,'intermediate');assert.equal(x.tick(301000).event,'finished');assert.equal(x.s().terminal.elapsedMs,300000);assert.equal(x.s().lp,5);assert.equal(x.s().tp,3);count++;
 x=h();for(let i=1;i<=n;i++)assert.equal(x.judge(1000+i,'correct').event,i===n?'finished':'correct');assert.equal(x.s().terminal.correctCount,n);assert.equal(x.s().terminal.incorrectCount,0);count++;
 console.log(phase,'clock/LP/TP 5/5',n,row)
}
console.log('new exam runtime',count+'/15');
