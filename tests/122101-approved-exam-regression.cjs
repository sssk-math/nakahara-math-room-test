'use strict';
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../mathlab'),old=path.resolve(process.argv[2]||'');const E=require(root+'/mathlab_engine.js'),B=require(old+'/mathlab_engine.js'),M=require(root+'/122101_mathlab.js'),O=require(old+'/122101_mathlab.js');
const phase=process.argv[3],n=Number(process.argv[4]||2000),out=process.argv[5]||'evidence/exam-regression-'+phase+'.json';A.ok(['early','middle','late'].includes(phase));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const proj=res=>{const x=structuredClone(res);delete x.set.generationVersion;return x};
const modelConfig=structuredClone(M.metadata);modelConfig.generationVersion=O.metadata.generationVersion;A.deepEqual(modelConfig,O.metadata);
const report={phase,sets:0,questions:0,identities:0,verdicts:0,stagePolicies:0,versionEnvelopeOnly:true,failures:[],checksums:[]};
(async()=>{let prior=[];const count=E.resolveExamConfig(M.metadata,phase).questionCount;for(let i=0;i<n;i++){
const req={material:'122101',mode:'exam',phase,count,seed:hash('122101-stage12-final|'+phase+'|'+i).slice(0,32),previous:prior};
const a=await E.execute(req,M),b=await B.execute(req,O);A.ok(a.ok&&b.ok,JSON.stringify({req,a,b}));A.deepEqual(proj(a),proj(b));prior=b.set.questions;report.sets++;report.questions+=count;report.checksums.push(hash(JSON.stringify(proj(a))));
for(const q of a.set.questions){const c={question:q,mode:'exam',phase,roundNumber:null,input:'',acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
A.equal(E.getQuestionIdentity(M,q,{mode:'exam',phase}),B.getQuestionIdentity(O,q,{mode:'exam',phase}));report.identities++;
if(i%10===0){const initial=E.getInitialStage(M,c);A.equal(initial,B.getInitialStage(O,c));c.reachedStage=initial;c.currentStage=initial+1;
const m=q.answer.coefficient[0],k=q.answer.constant[0],v=q.variable,final=(m?(m===1?'':m===-1?'-':m)+v:'')+(k?(m&&k>0?'+':'')+k:'')||'0';
for(const input of ['',final,'999x','(1+2)x','+0','+x',M.getQuestionLabel(q)]){c.input=input;A.deepEqual(E.judgeInput(c,M),B.judgeInput(c,O));report.verdicts++;}
for(const name of ['getNormalHint','getForcedHint','getOperationHint','getForcedStage','getIncorrectStage']){A.equal(E[name](M,c),B[name](O,c));report.stagePolicies++;}
}}
if(i%200===0)console.log(phase,i,'verified');
}})().catch(e=>{report.failures.push(String(e.stack));console.error(e);process.exitCode=1}).finally(()=>{fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify({...report,checksums:report.checksums.length}));if(report.sets!==n)process.exitCode=1});
