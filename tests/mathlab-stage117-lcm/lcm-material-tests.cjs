'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');
const base=path.resolve('stage117-candidate/mathlab'),M=require(base+'/112104_mathlab.js'),E=require(base+'/mathlab_engine.js');
const q={number:1,id:'0',terms:[[1,4],[1,6]],ops:['+'],attrs:{},answer:[5,12]},qDrill={...q,number:201},qSame={number:1,id:'0',terms:[[-5,6],[1,6]],ops:['+'],attrs:{},answer:[-2,3]},
qSign={number:401,id:'0',terms:[[3,4],[-5,6],[1,8]],ops:['+','+'],attrs:{},answer:[1,24]},qOne={number:401,id:'0',terms:[[1,1],[-11,10],[-13,12]],ops:['+','+'],attrs:{},answer:[-71,60]},
qPartial={number:401,id:'0',terms:[[5,4],[-7,6],[-7,9]],ops:['-','+'],attrs:{},answer:[59,36]};
const L='(3)/(12)+(2)/(12)',D='(6)/(24)+(4)/(24)',N='(9)/(36)+(6)/(36)',big='(300)/(1200)+(200)/(1200)',rows=[];
function c(question,input,options={}){return {question,input,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,mode:'practice',phase:null,roundNumber:question.number>200?3:1,...options}}
function test(name,fn){try{let result=fn();rows.push({name,ok:true,result});}catch(e){rows.push({name,ok:false,error:e.message});}}
const judge=(question,input,opts={})=>M.judgeInput(c(question,input,opts));
function exp(name,question,input,wanted,opts={}){test(name,()=>{let got=judge(question,input,opts);assert.deepEqual(got,wanted);return got;});}
const wrong={result:'incorrect',stage:null},pending=reason=>({result:'pending',stage:null,reason}),intermediate=stage=>({result:'intermediate',stage}),correct={result:'correct',stage:5};
const non=pending('nonLeastCommonDenominator');
for(const mode of ['practice','exam']){
 const o={mode,phase:mode==='exam'?'early':null};
 exp(mode+' ordinary LCM',q,L,intermediate(2),o);
 for(const [label,input] of [['old P maximum',D],['beyond old P',N],['very large D',big],['combined direct alternate','(9+6)/(36)']])exp(mode+' '+label,q,input,non,o);
 for(const [label,input] of [['wrong value','(7)/(24)+(4)/(24)'],['wrong D multiple','(4)/(16)+(2)/(16)'],['partial','(3)/(12)+(1)/(6)'],['compound partial','(3+2)/(12)+(1)/(6)'],['extra wrapping','((6)/(24))+(4)/(24)'],['leading positive sign','+'+D],['single negative numerator','(-6)/(24)+(4)/(24)']])exp(mode+' '+label,q,input,wrong,o);
 exp(mode+' direct combined LCM',q,'(3+2)/(12)',{...intermediate(3),answerStage:2},o);
 exp(mode+' mandatory standard final hold',q,'5/12',pending('requiredStep'),o);
 exp(mode+' invalid final format',q,'+(5)/(12)',wrong,o);
 exp(mode+' standard final after LCM',q,'5/12',correct,{...o,acceptedSteps:[L]});
 exp(mode+' repeated LCM',q,L,wrong,{...o,acceptedSteps:[L]});
 exp(mode+' after accepted L re-expand D',q,D,wrong,{...o,acceptedSteps:[L]});
 exp(mode+' same-denom nonprogress scaling',qSame,'-(10)/(12)+(2)/(12)',wrong,o);
 exp(mode+' same-denom numerator signed',qSame,'(-5+1)/(6)',intermediate(3),o);
 exp(mode+' same-denom numerator outer minus',qSame,'-(5-1)/(6)',intermediate(3),o);
 exp(mode+' same-denom numerator reordered',qSame,'(1-5)/(6)',intermediate(3),o);
 exp(mode+' same-denom numerator wrapped inside',qSame,'((-5+1))/(6)',intermediate(3),o);
 exp(mode+' same-denom numerator repeated wrappers',qSame,'(((-5+1)))/(6)',wrong,o);
 exp(mode+' same-denom result unreduced',qSame,'-(4)/(6)',intermediate(4),o);
 exp(mode+' same-denom final canonical',qSame,'-(2)/(3)',correct,o);
 exp(mode+' old accepted D legacy continued',q,'(6+4)/(24)',intermediate(3),{...o,acceptedSteps:[D]});
 exp(mode+' old accepted D final retained',q,'5/12',correct,{...o,acceptedSteps:[D]});
 exp(mode+' old D new arbitrary nonLCM',q,N,wrong,{...o,acceptedSteps:[D]});
 exp(mode+' old leading plus accepted legacy replay',q,'(3+2)/(12)',intermediate(3),{...o,acceptedSteps:['+'+L]});
}
exp('new support required hold drill final',qDrill,'5/12',pending('requiredStep'),{pendingSupportRequired:true});
exp('new support required direct LCM',qDrill,L,{...intermediate(2),pendingSupportAccepted:true},{pendingSupportRequired:true});
exp('new support required direct combined LCM',qDrill,'(3+2)/(12)',{...intermediate(3),answerStage:2,pendingSupportAccepted:true},{pendingSupportRequired:true});
exp('new support required alternate D',qDrill,D,non,{pendingSupportRequired:true});
exp('drill optional final normally correct',qDrill,'5/12',correct);
exp('forced stage1 takes precedence over support',qSign,'(36)/(48)-(40)/(48)+(6)/(48)',pending('requiredStep'),{forceTarget:1});
exp('unforced sign normalization leading plus retained',qSign,'+(3)/(4)-(5)/(6)+(1)/(8)',intermediate(1));
exp('genuine earlier integerization with source parentheses',qOne,'+(1)/(1)+(-(11)/(10))+(-(13)/(12))',intermediate(1));
exp('genuine earlier integerization clean',qOne,'(1)/(1)-(11)/(10)-(13)/(12)',intermediate(1));
exp('reject positive bracket on earlier integerization',qOne,'((1)/(1))+(-(11)/(10))+(-(13)/(12))',wrong);
exp('reject leading positive after sign normalized during true common progress',qSign,'+(18)/(24)-(20)/(24)+(3)/(24)',wrong,{acceptedSteps:['(3)/(4)-(5)/(6)+(1)/(8)']});
exp('reject negative bracket after sign normalized',qSign,'(18)/(24)+(-(20)/(24))+(3)/(24)',wrong,{acceptedSteps:['(3)/(4)-(5)/(6)+(1)/(8)']});
exp('partial group before common cannot substitute',qPartial,'(174)/(72)-(56)/(72)',wrong,{mode:'exam',phase:'late'});
exp('LCM exam accepted then same-sign group',qPartial,'(87)/(36)-(28)/(36)',intermediate(2),{mode:'exam',phase:'late',acceptedSteps:['(45)/(36)+(42)/(36)-(28)/(36)']});
exp('LCM exam correctly grouped then final',qPartial,'59/36',correct,{mode:'exam',phase:'late',acceptedSteps:['(45)/(36)+(42)/(36)-(28)/(36)','(87)/(36)-(28)/(36)']});
exp('historical exam D216 legacy partial preserved',qPartial,'(522)/(216)-(168)/(216)',intermediate(2),{mode:'exam',phase:'late',acceptedSteps:['(270)/(216)+(252)/(216)-(168)/(216)']});
exp('historical exam D216 legacy reduced final preserved',qPartial,'59/36',correct,{mode:'exam',phase:'late',acceptedSteps:['(270)/(216)+(252)/(216)-(168)/(216)','(522)/(216)-(168)/(216)']});
test('support provider only correct eligible nonLCM',()=>{const r=M.getPendingSupport(c(q,D,{pendingSupportReason:'nonLeastCommonDenominator'}));assert.deepEqual(r,{reason:'nonLeastCommonDenominator',hint:'4と6の倍数を小さい順に調べ、最初の共通する数を探そう。',model:L,stage:2});assert.deepEqual(judge(q,r.model),intermediate(2));return r;});
for(const [name,input,options] of [['LCM',L,{}],['wrong','4',{}],['empty','',{}],['exam',D,{mode:'exam',phase:'early'}],['earlier forced stage',D,{forceTarget:1}],['different forced stage',D,{forceTarget:3}],['already LCM',D,{acceptedSteps:[L]}]])test('support disabled '+name,()=>{assert.equal(M.getPendingSupport(c(q,input,(['exam','earlier forced stage','different forced stage','already LCM'].includes(name)?{...options,pendingSupportReason:'nonLeastCommonDenominator'}:options))),null);return null;});
test('opt-in metadata',()=>{assert.equal(M.metadata.maxInputNodes,24);assert.equal(M.metadata.pendingSupport.reason,'nonLeastCommonDenominator');assert.equal(M.metadata.generationVersion,5);assert.equal(M.metadata.problemSetId,'112104-main');assert.equal(E.resolveMaxInputNodes(M.metadata),24);return M.metadata;});
const failures=rows.filter(r=>!r.ok);
const result={sourceSHA:crypto.createHash('sha256').update(fs.readFileSync(base+'/112104_mathlab.js')).digest('hex'),scope:'material API direct; synthetic point cases; engine support validation separately tested after state integration',total:rows.length,pass:rows.length-failures.length,fail:failures.length,rows};
fs.writeFileSync('stage117-evidence/material/lcm-material-tests.json',JSON.stringify(result,null,2));
console.log(result.total,result.pass,result.fail,failures);if(failures.length)process.exitCode=1;
