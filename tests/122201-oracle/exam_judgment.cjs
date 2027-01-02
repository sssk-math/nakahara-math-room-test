'use strict';
const fs=require('fs'),path=require('path');
const P=path.resolve(process.argv[2]||path.join(__dirname,'../code/repo/mathlab'));
const E=require(P+'/mathlab_engine.js'),M=require(P+'/122201_mathlab.js');
const vectors=JSON.parse(fs.readFileSync(path.join(__dirname,'exam-vectors.json')));
const report={counts:{},failcounts:{},fails:[]};
for(const row of vectors){
 const ctx={question:row.q,mode:'exam',phase:row.phase,roundNumber:null,input:'',acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
 for(const [input,name,expected] of [...row.good,...row.bad.map(([i,n])=>[i,n,'incorrect'])]){
  ctx.input=input;let actual;try{actual=E.judgeInput(ctx,M)}catch(e){actual={result:'exception',message:String(e)}}
  report.counts[name]=(report.counts[name]||0)+1;
  if(actual.result!==expected){report.failcounts[name]=(report.failcounts[name]||0)+1;if(report.fails.length<120)report.fails.push({phase:row.phase,source:row.source,input,name,expected,actual})}
 }
}
fs.writeFileSync(path.join(__dirname,'exam-judgment.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));if(Object.keys(report.failcounts).length)process.exitCode=1;
