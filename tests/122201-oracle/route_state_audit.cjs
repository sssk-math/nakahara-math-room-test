'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(process.argv[2]||path.join(__dirname,'../code/repo/mathlab'));
const E=require(root+'/mathlab_engine.js'),M=require(root+'/122201_mathlab.js'),J=require(root+'/mathlab_judgment.js');
const F=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures.json'))),Q=JSON.parse(fs.readFileSync(path.join(__dirname,'exercise-actual.json')));
const report={n:{},bad:{},examples:[]};
function ck(k,ok,details){report.n[k]=(report.n[k]||0)+1;if(!ok){report.bad[k]=(report.bad[k]||0)+1;if(report.examples.length<100)report.examples.push({k,details})}}
const norm=s=>s.replaceAll('−','-').replaceAll('×','*');
function ctx(q,prefix,input,forced=null){return{question:q,mode:'practice',phase:null,roundNumber:Math.ceil(q.number/100),input,acceptedSteps:prefix,acceptedStageSteps:prefix.map((x,i)=>({input:x,stage:i+1})),answerHistory:[],reachedStage:prefix.length,currentStage:prefix.length+1,stageIncorrectCount:0,materialIncorrectCount:forced===null?0:2,forceTarget:forced}}
for(const f of F){
 const q=Q[f.no-1],paths=f.paths.map(p=>({input:p.input.map(norm),status:p.status,tag:p.tag}));
 let prefixMap=new Map;
 for(const r of paths)for(let k=0;k<r.input.length;k++){
  let prefix=r.input.slice(0,k),id=JSON.stringify(prefix),a=prefixMap.get(id)||{prefix,paths:[]};
  a.paths.push(r);prefixMap.set(id,a);
 }
 const allInputs=new Set(paths.flatMap(p=>p.input));
 for(const st of prefixMap.values()){
   const k=st.prefix.length;let next=new Set(st.paths.map(p=>p.input[k])),last=new Set(st.paths.map(p=>p.input.at(-1)));
   for(const t of allInputs){
     if(next.has(t)||last.has(t))continue;
     const a=E.judgeInput(ctx(q,st.prefix,t),M);
     ck('wrong_transition',a.result==='incorrect',{no:f.no,prefix:st.prefix,input:t,a});
   }
   for(const t of last){
     const a=E.judgeInput(ctx(q,st.prefix,t),M);ck('normal_final_skip',a.result==='correct',{no:f.no,prefix:st.prefix,input:t,a});
   }
   if(st.paths.some(p=>p.input.length>k+1)){
    for(const x of last){
     const simultaneous=st.paths.some(p=>p.status==='同時'&&p.input.length===k+1&&p.input[k]===x);
     if(simultaneous){const a=E.judgeInput(ctx(q,st.prefix,x,k+1),M);
       ck('simultaneous_step_final_adapter',a.result==='correct',{no:f.no,prefix:st.prefix,input:x,a});
       // Reproduce actual common controller by replaying accepted prefix, then
       // two distinct wrong submissions to trigger force, then simultaneous.
       const attempt=J.create({adapter:M,question:q,mode:'practice',roundNumber:Math.ceil(q.number/100),token:'state'});
       const submit=input=>{let a=attempt.begin(input,'state');return a.ok?attempt.finish(a,{saved:true,token:'state'}):a};
       for(const t of st.prefix)submit(t);
       submit('999'+q.variable);let second=submit('998'+q.variable);
       if(second.state?.forceTarget===k+1){
         let b=submit(x);ck('simultaneous_step_final_controller',b.result==='correct',{no:f.no,prefix:st.prefix,input:x,b});
       }
     }
    }
   }
 }
}
fs.writeFileSync(path.join(__dirname,'route-state-audit.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(Object.keys(report.bad).length)process.exitCode=1;
