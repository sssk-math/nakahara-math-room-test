/* MathLAB 122102 分数を含む加法・減法 — 正式問題生成書第1版
 * Stage4-5. Material-specific policies; common engine and linear representation.
 */
(function(root){
"use strict";
const engine=typeof module==="object"&&module.exports?require("./mathlab_engine.js"):root.MathLABEngine;
const linear=typeof module==="object"&&module.exports?require("./mathlab_linear.js"):root.MathLABLinear;
if(!engine||!linear)throw new Error("122102 common contract unavailable");
/* 122102 — formal specification first edition. No pre-generated problems or
 * persistent candidate cache. Only a re-audited structural allocation witness
 * from the proof phase (no values, denominators, answers, or seeds) is static. */
function make122102Generator(engine,linear){
"use strict";
const MATERIAL='122102',VERSION=1,SET='122102-main';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
const metadata=freeze({materialId:MATERIAL,materialName:'分数を含む加法・減法',questionType:'linear',idCount:13,maxInputNodes:35,generationVersion:VERSION,problemSetId:SET,learningStageEnd:2,learningClearRate:0.8,
 prerequisiteMaterials:['122101','112104'],prerequisiteStages:{'122101':[1,2],'112104':[1,2]},
 allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','x','a','y','b','frac','left','right'],
 pendingSupport:{reason:'nonLeastCommonDenominator',firstMessage:'通分の分母を見直そう。',modelMessage:'次の通分式を入力しよう。',grouped:true},
 supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],
 phaseSettings:{early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:6,rowTimeSeconds:60}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',
 transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:2,cumulativeStars:200}]}});
const PLANS=freeze(/* static structural allocation: no numbers */{"practice":[[[[[0,"MM",1,0,2,-1,0,0,0,0,0,0,0,0,1],1],[[0,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],4],[[1,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],8],[[1,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],2],[[2,"MM",2,0,4,-1,1,0,0,0,0,0,0,1,0],2],[[2,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],8],[[3,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],2],[[3,"MM",2,0,3,-1,1,0,0,0,0,0,0,0,1],8],[[4,"MM",2,0,3,-1,2,0,0,0,0,0,0,1,0],8],[[4,"MM",2,0,4,-1,1,0,0,0,0,0,0,1,0],2],[[5,"MM",2,0,1,-1,1,0,0,0,0,0,1,0,0],5],[[5,"MM",2,0,1,-1,2,1,0,0,0,0,1,0,0],5],[[6,"MM",2,0,1,-1,1,0,0,0,0,0,1,0,0],5],[[6,"MM",2,0,1,-1,2,0,1,0,0,0,1,0,0],5],[[7,"MM",2,0,3,-1,2,0,0,0,0,0,0,1,0],2],[[7,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],5],[[7,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],6],[[7,"MM",2,0,5,-1,2,0,0,0,0,0,0,1,0],2],[[8,"MMM",1,0,2,1,0,0,0,0,0,0,0,0,1],2],[[8,"MMM",1,0,2,2,1,0,0,0,0,0,0,1,0],3],[[8,"MMM",2,0,3,0,1,0,0,0,0,0,0,0,1],2],[[8,"MMM",2,0,5,2,1,0,0,0,0,0,0,0,1],8],[[8,"MMM",3,0,3,2,1,0,0,0,0,0,1,0,0],2],[[8,"MMM",3,0,3,2,1,0,0,1,0,0,1,0,0],3]]],[[[[8,"MMM",2,0,3,0,1,0,0,0,0,0,0,0,1],1],[[8,"MMM",3,0,3,1,1,0,0,0,0,0,1,0,0],1],[[8,"MMM",3,0,3,2,2,0,0,0,0,0,1,0,0],8],[[9,"MNM",2,0,1,2,0,0,0,0,1,0,1,0,0],5],[[9,"MNM",2,0,3,0,1,0,0,0,0,0,0,0,1],3],[[9,"MNM",2,0,3,1,1,0,0,0,0,0,0,0,1],2],[[9,"MNM",2,0,5,2,2,0,0,0,0,0,0,1,0],7],[[9,"MNM",2,1,4,2,2,0,0,0,0,0,0,1,0],8],[[10,"NMN",0,1,2,1,1,0,0,0,0,0,0,0,1],1],[[10,"NMN",0,1,2,2,0,0,0,0,0,0,0,0,1],3],[[10,"NMN",0,1,2,2,1,0,0,0,0,0,0,0,1],1],[[10,"NMN",0,2,3,0,1,1,0,0,0,0,0,0,1],2],[[10,"NMN",0,2,3,1,1,0,1,0,0,0,0,0,1],1],[[10,"NMN",0,2,4,1,1,0,0,0,0,0,0,0,1],1],[[10,"NMN",0,2,4,2,2,0,0,0,0,0,0,1,0],3],[[10,"NMN",0,2,5,2,2,0,0,0,0,0,0,1,0],5],[[10,"NMN",1,2,5,2,2,0,0,0,0,0,0,1,0],8],[[11,"MMMM",1,0,2,2,0,0,0,0,0,0,0,0,1],1],[[11,"MMMM",2,0,3,0,1,0,0,0,0,0,0,0,1],1],[[11,"MMMM",3,0,3,2,2,0,0,0,0,0,1,0,0],2],[[11,"MMMM",4,0,3,1,2,0,0,0,0,0,0,0,1],1],[[12,"MNMN",1,2,4,2,2,0,0,0,0,0,0,1,1],7],[[12,"MNMN",2,0,1,0,2,1,0,0,0,0,1,0,0],2],[[12,"MNMN",2,2,1,2,2,0,0,1,0,0,2,0,0],3],[[12,"MNNM",0,2,3,2,1,1,0,0,0,0,0,0,1],1],[[12,"MNNM",0,2,4,2,1,0,1,0,0,0,0,0,1],1],[[12,"MNNM",2,1,4,2,1,0,0,0,0,0,0,1,1],3],[[12,"MNNM",2,2,3,2,1,0,0,0,0,1,1,0,1],1],[[12,"NMMN",2,0,1,1,2,0,1,0,0,0,1,0,0],3],[[12,"NMMN",2,1,4,2,2,0,0,0,0,0,0,1,1],2],[[12,"NMNM",0,1,2,2,0,0,0,0,0,0,0,0,1],2],[[12,"NMNM",0,2,1,2,0,0,0,0,0,1,1,0,0],2],[[12,"NMNM",1,0,2,2,1,0,0,0,0,1,0,0,1],2],[[12,"NMNM",1,1,2,2,0,0,0,0,0,0,0,0,2],1],[[12,"NMNM",1,1,2,2,1,0,0,0,0,0,0,0,2],4],[[12,"NMNM",2,1,3,0,0,0,0,0,0,0,0,0,2],1]]],[[[[0,"MM",2,0,4,-1,1,0,0,0,0,0,0,0,1],1],[[1,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],2],[[2,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],2],[[3,"MM",2,0,4,-1,1,0,0,0,0,0,0,0,1],2],[[4,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],3],[[5,"MM",1,0,2,-1,0,0,0,0,0,0,0,0,1],2],[[5,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[6,"MM",1,0,2,-1,0,0,0,0,0,0,0,0,1],1],[[6,"MM",2,0,1,-1,2,0,1,0,0,0,1,0,0],1],[[6,"MM",2,0,4,-1,1,0,0,0,0,0,0,0,1],1],[[7,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],4],[[8,"MMM",3,0,3,2,1,0,0,0,0,0,1,0,0],5],[[8,"MMM",3,0,3,2,1,1,0,0,0,0,1,0,0],5],[[9,"MNM",1,0,2,0,1,0,0,0,0,0,0,0,1],3],[[9,"MNM",2,0,1,2,0,0,0,0,1,0,1,0,0],4],[[9,"MNM",2,0,5,2,2,0,0,0,0,0,0,1,0],6],[[9,"MNM",2,1,5,2,2,0,0,0,0,0,0,1,0],2],[[10,"NMN",0,2,3,1,1,0,1,0,0,0,0,0,1],2],[[10,"NMN",0,2,4,2,2,0,0,0,0,0,0,1,0],5],[[10,"NMN",1,2,5,2,2,0,0,0,0,0,0,1,0],8],[[11,"MMMM",1,0,2,2,0,0,0,0,0,0,0,0,1],1],[[11,"MMMM",2,0,3,2,1,0,0,0,0,0,0,0,1],1],[[11,"MMMM",3,0,3,2,2,0,0,0,0,0,1,0,0],2],[[11,"MMMM",4,0,3,2,2,0,0,0,0,0,1,0,0],1],[[12,"MNMN",0,1,2,2,1,0,0,0,0,0,0,0,1],1],[[12,"MNMN",1,1,2,1,1,0,0,0,0,0,0,0,2],5],[[12,"MNMN",1,2,5,2,2,0,0,0,0,0,0,1,1],2],[[12,"MNMN",2,0,5,2,2,0,0,0,0,0,0,1,0],1],[[12,"MNMN",2,1,5,2,2,0,0,0,0,0,0,1,1],1],[[12,"MNMN",2,2,1,2,2,0,0,1,0,0,2,0,0],2],[[12,"MNNM",1,0,2,1,0,0,0,0,0,0,0,0,1],1],[[12,"MNNM",1,2,4,2,1,0,0,0,0,0,0,0,2],1],[[12,"MNNM",2,0,3,0,1,0,0,0,0,0,0,0,1],2],[[12,"MNNM",2,2,1,2,2,0,1,0,0,0,2,0,0],2],[[12,"NMMN",2,1,5,2,2,0,0,0,0,0,0,1,1],5],[[12,"NMNM",0,2,3,0,1,0,0,0,0,0,0,0,1],3],[[12,"NMNM",1,2,4,2,1,0,0,0,0,0,0,1,1],4],[[12,"NMNM",2,2,1,2,2,0,0,1,0,0,2,0,0],1],[[12,"NMNM",2,2,3,2,3,0,0,0,0,1,1,0,1],4]]],[[[[1,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[2,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[3,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[4,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],2],[[5,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],3],[[6,"MM",1,0,2,-1,0,0,0,0,0,0,0,0,1],2],[[6,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[7,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],1],[[7,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],3],[[8,"MMM",3,0,4,2,1,0,0,0,0,0,0,1,0],5],[[9,"MNM",2,0,1,2,0,0,0,0,1,0,1,0,0],4],[[9,"MNM",2,0,4,0,1,0,0,0,0,0,0,0,1],3],[[9,"MNM",2,1,5,2,2,0,0,0,0,0,0,1,0],8],[[10,"NMN",0,1,2,0,0,1,0,0,0,0,0,0,1],2],[[10,"NMN",0,2,3,1,1,0,0,0,0,0,0,0,1],3],[[10,"NMN",0,2,3,2,1,1,0,0,0,0,0,0,1],3],[[10,"NMN",1,2,3,0,1,0,0,0,0,0,0,0,1],1],[[10,"NMN",1,2,3,1,1,0,0,0,0,0,0,0,1],6],[[11,"MMMM",2,0,3,2,1,0,0,0,0,0,0,0,1],1],[[11,"MMMM",3,0,3,2,1,0,0,0,0,0,1,0,0],3],[[11,"MMMM",4,0,3,2,2,0,0,0,0,0,1,0,0],1],[[12,"MNMN",0,1,2,2,0,0,1,0,0,0,0,0,1],1],[[12,"MNMN",1,1,2,2,1,0,0,0,0,0,0,0,2],3],[[12,"MNMN",1,2,5,2,2,0,0,0,0,0,0,1,1],8],[[12,"MNMN",2,1,5,2,2,0,0,0,0,0,0,1,1],3],[[12,"MNNM",0,2,4,2,1,0,1,0,0,0,0,0,1],4],[[12,"MNNM",2,2,1,2,2,0,0,1,0,0,2,0,0],3],[[12,"MNNM",2,2,5,2,3,0,0,0,0,0,0,1,1],1],[[12,"NMMN",2,2,3,2,1,0,0,0,0,0,1,0,1],7],[[12,"NMNM",1,0,2,2,0,0,0,0,0,1,0,0,1],1],[[12,"NMNM",2,0,5,2,2,0,0,0,0,0,0,1,0],5],[[12,"NMNM",2,1,4,2,1,0,0,0,0,0,0,0,2],1],[[12,"NMNM",2,1,5,2,2,0,0,0,0,0,0,1,1],5],[[12,"NMNM",2,2,1,2,0,0,0,0,0,1,2,0,0],3]]],[[[[2,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],1],[[3,"MM",1,0,2,-1,0,0,0,0,0,0,0,0,1],1],[[4,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],1],[[5,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[5,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[6,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],2],[[7,"MM",2,0,4,-1,0,0,0,0,0,0,0,1,0],2],[[7,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[8,"MMM",3,0,3,2,1,0,1,0,0,0,1,0,0],4],[[9,"MNM",2,0,5,2,2,0,0,0,0,0,0,1,0],5],[[9,"MNM",2,1,5,2,2,0,0,0,0,0,0,1,0],8],[[10,"NMN",0,1,2,1,0,0,1,0,0,0,0,0,1],1],[[10,"NMN",0,2,5,2,1,1,0,0,0,0,0,0,1],4],[[10,"NMN",1,2,5,2,2,0,0,0,0,0,0,1,0],8],[[11,"MMMM",2,0,3,2,1,0,0,0,0,0,0,0,1],1],[[11,"MMMM",3,0,3,1,1,0,0,0,0,0,1,0,0],3],[[11,"MMMM",4,0,3,2,2,0,0,0,0,0,1,0,0],1],[[12,"MNMN",0,1,2,2,0,0,0,0,1,0,0,0,1],1],[[12,"MNMN",0,2,5,2,1,0,0,0,1,0,0,0,1],2],[[12,"MNMN",0,2,5,2,1,1,0,0,0,0,0,0,1],1],[[12,"MNMN",1,1,2,2,1,0,0,0,0,0,0,0,2],3],[[12,"MNMN",2,0,4,2,1,0,0,0,0,1,0,0,1],3],[[12,"MNMN",2,1,3,0,1,0,0,0,0,0,0,0,2],4],[[12,"MNMN",2,1,5,2,2,0,0,0,0,0,0,1,1],2],[[12,"MNMN",2,2,4,2,1,0,0,0,0,0,0,1,1],3],[[12,"MNNM",1,0,2,0,0,0,0,0,0,0,0,0,1],1],[[12,"MNNM",1,1,2,1,1,0,0,0,0,0,0,0,2],2],[[12,"MNNM",1,2,5,2,2,0,0,0,0,0,0,1,1],5],[[12,"MNNM",2,2,1,2,0,0,0,0,0,1,2,0,0],1],[[12,"NMMN",2,2,3,2,1,0,0,0,0,0,1,0,1],8],[[12,"NMNM",1,2,4,2,1,0,0,0,0,0,0,0,2],6],[[12,"NMNM",2,0,1,2,0,0,0,0,1,0,1,0,0],1],[[12,"NMNM",2,1,4,2,1,0,0,0,0,0,0,1,1],5],[[12,"NMNM",2,2,1,2,2,0,0,1,0,0,2,0,0],3],[[12,"NMNM",2,2,3,1,1,0,0,0,0,0,1,0,1],4]]]],"exam":[[[[[2,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[3,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[4,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[5,"MM",2,0,3,-1,1,0,0,0,0,0,0,0,1],1],[[6,"MM",2,0,1,-1,2,0,1,0,0,0,1,0,0],1],[[7,"MM",2,0,4,-1,1,0,0,0,0,0,0,1,0],1],[[8,"MMM",2,0,5,2,1,0,0,0,0,0,0,1,0],1],[[8,"MMM",3,0,3,2,1,0,0,0,0,0,1,0,0],1]],[[[1,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[3,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[4,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[5,"MM",2,0,1,-1,2,1,0,0,0,0,1,0,0],1],[[6,"MM",2,0,3,-1,1,0,0,0,0,0,0,0,1],1],[[7,"MM",2,0,4,-1,1,0,0,0,0,0,0,1,0],1],[[8,"MMM",2,0,5,2,1,0,0,0,0,0,0,1,0],1],[[8,"MMM",3,0,3,2,1,0,0,0,0,0,1,0,0],1]],[[[1,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[2,"MM",1,0,2,-1,1,0,0,0,0,0,0,0,1],1],[[4,"MM",2,0,4,-1,2,0,0,0,0,0,0,1,0],1],[[5,"MM",2,0,1,-1,2,1,0,0,0,0,1,0,0],1],[[6,"MM",2,0,3,-1,1,0,0,0,0,0,0,0,1],1],[[7,"MM",2,0,4,-1,1,0,0,0,0,0,0,1,0],1],[[8,"MMM",2,0,5,2,1,0,0,0,0,0,0,1,0],1],[[8,"MMM",3,0,3,2,1,0,0,0,0,0,1,0,0],1]]],[[[[8,"MMM",3,0,4,2,1,0,0,0,0,0,0,1,0],1],[[9,"MNM",2,0,3,1,1,0,0,0,0,0,0,0,1],1],[[10,"NMN",0,2,1,2,0,0,0,0,0,1,1,0,0],1],[[12,"MNMN",2,2,4,2,3,0,0,0,0,0,0,1,1],1],[[12,"MNNM",0,2,5,2,2,0,0,0,1,0,0,1,0],1],[[12,"NMNM",2,1,2,2,2,1,0,0,0,0,1,0,1],1]],[[[8,"MMM",3,0,4,2,1,0,0,0,0,0,0,1,0],1],[[9,"MNM",2,0,1,2,0,0,0,0,1,0,1,0,0],1],[[10,"NMN",0,2,5,2,2,0,0,0,0,0,0,1,0],1],[[12,"MNMN",2,1,2,1,3,0,1,0,0,0,1,0,1],1],[[12,"NMMN",2,2,4,2,2,0,0,0,0,0,0,1,1],1],[[12,"NMNM",2,0,3,2,1,0,0,0,0,1,0,0,1],1]]],[[[[9,"MNM",2,1,4,2,1,0,0,0,0,0,0,0,1],1],[[10,"NMN",0,2,5,2,2,0,1,0,0,0,0,1,0],1],[[11,"MMMM",4,0,3,2,2,0,0,0,0,0,1,0,0],1],[[12,"MNMN",2,0,4,2,1,0,0,0,0,1,0,0,1],1],[[12,"MNNM",2,2,5,2,3,0,0,0,0,0,0,1,1],1],[[12,"NMNM",2,1,2,2,0,0,0,0,1,0,1,0,1],1]],[[[9,"MNM",2,1,4,2,1,0,0,0,0,0,0,0,1],1],[[10,"NMN",0,2,5,2,2,0,1,0,0,0,0,1,0],1],[[11,"MMMM",4,0,3,2,2,0,0,0,0,0,1,0,0],1],[[12,"MNMN",2,0,4,2,1,0,0,0,0,1,0,0,1],1],[[12,"NMMN",2,2,5,2,3,0,0,0,0,0,0,1,1],1],[[12,"NMNM",2,1,2,2,0,0,0,0,1,0,1,0,1],1]]]]});
const CAPS=[[9,9,9,36,99],[9,9,9,48,99],[12,12,12,60,99],[16,15,12,60,99],[20,18,12,72,99]], EXCAPS=[[9,9,9,36,99],[9,9,9,36,99],[16,15,12,48,99]];
const LETTERS=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
const FORMS=['MNMN','MNNM','NMMN','NMNM'];
// first raw sign, second raw sign, original binary sign
const TWO=[[1,1,1],[1,-1,1],[-1,1,1],[-1,-1,1],[1,1,-1],[1,-1,-1],[-1,1,-1],[-1,-1,-1]];
const randomInt=(rng,n)=>Math.floor(rng()*n), choose=(rng,a)=>a[randomInt(rng,a.length)];
function shuffle(rng,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=randomInt(rng,i+1);[a[i],a[j]]=[a[j],a[i]];}return a}
function gcd(a,b){a=Math.abs(a);while(b){[a,b]=[b,a%b]}return a}
const lcm=(a,b)=>a/gcd(a,b)*b, reduce=(a,d)=>{const g=gcd(a,d);return[a/g,d/g]};
function mainClass(ds){
 if(ds.length<2)return 0;
 const distinct=[...new Set(ds.filter(d=>d>1))].sort((a,b)=>a-b);
 if(!distinct.length)return 0;
 if(distinct.length===1)return ds.includes(1)?2:1;
 if(distinct.every(d=>distinct[distinct.length-1]%d===0))return 3;
 for(let i=0;i<distinct.length;i++)for(let j=i+1;j<distinct.length;j++)if(gcd(distinct[i],distinct[j])!==1)return 5;
 return 4;
}
function canWhole(ds,L){for(let i=0;i<ds.length;i++){let other=1;for(let j=0;j<ds.length;j++)if(i!==j)other=lcm(other,ds[j]);if(other!==L)return false;}return true}
function createSampler(rng,caps){
 const [intCap,numCap,denCap,lcap,interCap]=caps;
 // Small integer numerator lists only. Their contents depend on d and a
 // rational category, never on any exam question or random seed.
 const nums=Array.from({length:denCap+1},(_,d)=>{
  const a=[],b=[];for(let n=1;n<=(d===1?intCap:numCap);n++)if(gcd(n,d)===1)(n<d?a:b).push(n);return[a,b];
 });
 const skeletons=new Map(),profileCache=new Map();
 function skeleton(size,k){
  const key=size+':'+k;if(skeletons.has(key))return skeletons.get(key);
  const by=Array.from({length:6},()=>({all:[],whole:[]}));
  const tuple=[];
  // On demand: no global denominator tuple product or candidate pool.
  // Branch on required fraction count and prune immediately on LCM.
  function visit(at,left,L){
   if(left<0||left>size-at)return;
   if(at===size){if(left!==0)return;const ds=tuple.slice(),cl=mainClass(ds),entry={ds,L};by[cl].all.push(entry);if(canWhole(ds,L))by[cl].whole.push(entry);return;}
   if(left<size-at){tuple.push(1);visit(at+1,left,L);tuple.pop();}
   if(left>0)for(let d=2;d<=denCap;d++){const ll=lcm(L,d);if(ll>lcap)continue;tuple.push(d);visit(at+1,left-1,ll);tuple.pop();}
  }
  visit(0,k,1);skeletons.set(key,by);return by;
 }
 function profiles(shape,mf,nf,cl,mwhole,nwhole){
  const key=[shape,mf,nf,cl,+mwhole,+nwhole].join(':');if(profileCache.has(key))return profileCache.get(key);
  const m=[...shape].filter(k=>k==='M').length,n=shape.length-m,ma=skeleton(m,mf),na=skeleton(n,nf),out=[];
  for(let a=0;a<=cl;a++)for(let b=0;b<=cl;b++){
   if(Math.max(a,b)!==cl)continue;
   const A=ma[a][mwhole?'whole':'all'],B=na[b][nwhole?'whole':'all'];if(A.length&&B.length)out.push([A,B]);
  }
  profileCache.set(key,out);return out;
 }
 const fits=(a,d)=>Math.abs(a)<=99&&d<=99&&(d===1||Math.abs(a)<=20*d);
 const category=(n,d)=>d===1?0:Math.abs(n)<d?1:2;
 function group(template,signs,proper,rule){
  const {ds,L}=template,len=ds.length;
  if(!len)return{num:[],answer:[0,1]};
  const options=ds.map((d,i)=>nums[d][proper[i]?0:1]);
  if(options.some(x=>!x.length))return null;
  // Pick the dependent term at random. For an exact sum, solve algebraically;
  // otherwise enumerate only its tiny numerator list, not the Cartesian
  // product of all numerator tuples. Extra attempts resample free terms.
  const last=randomInt(rng,len),a=Array(len);
  let total=0;
  for(let j=0;j<len;j++)if(j!==last){
   const v=signs[j]*choose(rng,options[j]),scaled=v*(L/ds[j]);if(Math.abs(scaled)>interCap)return null;a[j]=v;total+=scaled;
  }
  const unit=L/ds[last],list=[];
  function valid(v){
   if(Math.abs(v*unit)>interCap)return null;
   const sum=total+v*unit;if(Math.abs(sum)>interCap)return null;
   const [n,d]=reduce(sum,L);if(!fits(n,d)||rule.zero===true&&n!==0||rule.zero===false&&n===0||rule.excludeUnit&&Math.abs(n)===d||
    rule.exact!==null&&(d!==1||n!==rule.exact)||rule.cat!==null&&category(n,d)!==rule.cat)return null;
   return[n,d];
  }
  if(rule.exact!==null){
   const v=(rule.exact*L-total)/unit;
   if(!Number.isInteger(v)||Math.sign(v)!==signs[last]||!options[last].includes(Math.abs(v)))return null;
   const answer=valid(v);if(answer){a[last]=v;return {num:a,answer}}return null;
  }
  // Enumerating a single dependent term also makes integer-output cells
  // efficient without rebuilding the previous 44 MB sampled pool.
  for(const mag of options[last]){const v=signs[last]*mag,answer=valid(v);if(answer)list.push([v,answer]);}
  if(!list.length)return null;
  const [v,answer]=choose(rng,list);a[last]=v;return{num:a,answer};
 }
 function sample(cell){
  const [id,shape,mf,nf,cl,sg,properCount,plus,minus,zero,m0,n0,oI,oT,oF]=cell;
  const mi=[],ni=[];[...shape].forEach((k,i)=>(k==='M'?mi:ni).push(i));
  let mcat=null,ncat=null;
  const output=[];for(let i=0;i<oI;i++)output.push(0);for(let i=0;i<oT;i++)output.push(1);for(let i=0;i<oF;i++)output.push(2);
  const shuffled=shuffle(rng,output);
  if(mi.length>=2&&mf>0)mcat=shuffled.shift();if(ni.length>=2&&nf>0)ncat=shuffled.shift();
  const mExact=plus?1:minus?-1:zero||m0?0:null,nExact=zero||n0?0:null;
  const mRule={exact:mExact,zero:!!(zero||m0),excludeUnit:!plus&&!minus,cat:mcat};
  const nRule={exact:nExact,zero:ni.length?!!(zero||n0):true,excludeUnit:false,cat:ncat};
  const options=profiles(shape,mf,nf,cl,mExact!==null||mcat===0,nExact!==null||ncat===0);
  if(!options.length)return null;
  const [A,B]=choose(rng,options),md=choose(rng,A),nd=choose(rng,B),ds=Array(shape.length);
  mi.forEach((j,i)=>ds[j]=md.ds[i]);ni.forEach((j,i)=>ds[j]=nd.ds[i]);
  const frac=shuffle(rng,ds.flatMap((d,i)=>d>1?[i]:[])),trueSet=new Set(frac.slice(0,properCount));
  const proper=ds.map((_,i)=>trueSet.has(i));
  let signs,ops;
  if(id<8){const[x,y,o]=TWO[id];signs=[x,y*o];ops=[1,o];}
  else{
   signs=sg===0?Array(shape.length).fill(1):sg===1?Array(shape.length).fill(-1):Array(shape.length).fill(1);
   if(sg===2){const mask=1+randomInt(rng,(1<<shape.length)-2);signs=signs.map((_,j)=>(mask>>j)&1?1:-1);}
   ops=[1,...signs.slice(1).map(()=>randomInt(rng,2)?1:-1)];
  }
  const m=group(md,mi.map(i=>signs[i]),mi.map(i=>proper[i]),mRule);if(!m)return null;
  const n=group(nd,ni.map(i=>signs[i]),ni.map(i=>proper[i]),nRule);if(!n)return null;
  const vals=Array(shape.length);mi.forEach((j,i)=>vals[j]=m.num[i]);ni.forEach((j,i)=>vals[j]=n.num[i]);
  const raw=vals.map((v,i)=>v*ops[i]);
  return{cell,shape,raw,ds,ops,answer:[m.answer,n.answer]};
 }
 return{sample};
}
function keyRaw(shape,raw,ds,ops){
 const a=[...shape].map((k,i)=>[k,raw[i],ds[i],raw[i]*ops[i]]);
 a.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]||a[2]-b[2]||a[3]-b[3]);return JSON.stringify(a);
}
function decode(q){
 if(q?.type!=='linear'||typeof q.variable!=='string')throw Error('question');
 let terms=[],ops=[];
 function number(e){if(e?.kind==='integer'&&/^[1-9][0-9]*$/.test(e.digits)&&Number.isSafeInteger(+e.digits))return +e.digits;throw Error('integer')}
 function magnitude(e){if(e?.kind==='fraction'){const n=number(e.numerator),d=number(e.denominator);if(d<2||gcd(n,d)!==1)throw Error('fraction');return[n,d]}return[number(e),1]}
 function term(e){
  if(e?.kind==='group')e=e.child;
  let sign=1;if(e?.kind==='unary'&&e.op==='-'){sign=-1;e=e.child}
  if(e?.kind==='variable'&&e.name===q.variable)return['M',sign,1];
  if(e?.kind==='binary'&&e.op==='*'&&e.multiplicationStyle==='implicit'&&e.right?.kind==='variable'&&e.right.name===q.variable){
   const[n,d]=magnitude(e.left);return['M',sign*n,d];
  }
  const[n,d]=magnitude(e);return['N',sign*n,d];
 }
 function walk(e){if(e?.kind==='binary'&&['+','-'].includes(e.op)){walk(e.left);ops.push(e.op==='+'?1:-1);terms.push(term(e.right));}else terms.push(term(e));}
 walk(q.expression);ops.unshift(1);if(terms.length<2||terms.length>4||ops.length!==terms.length)throw Error('structure');
 return{shape:terms.map(t=>t[0]).join(''),raw:terms.map(t=>t[1]),ds:terms.map(t=>t[2]),ops};
}
function getQuestionIdentity(q,_ctx){const p=decode(q);return keyRaw(p.shape,p.raw,p.ds,p.ops)}
function getQuestionLabel(q){return linear.label(q.expression)}
function axes(c){
 const a=[new Map,new Map,new Map];
 for(let i=0;i<c.raw.length;i++){
  const n=Math.abs(c.raw[i]),d=c.ds[i],j=d===1?0:1;
  a[j].set(n,(a[j].get(n)||0)+1);if(d>1)a[2].set(d,(a[2].get(d)||0)+1);
 }
 return a;
}
function frequencyCost(c,counts){
 /* frequency-cost */
 let cost=0;
 for(const [i,axis] of axes(c).entries()){
  let delta=0,n=0;for(const [v,k] of axis){const old=counts[i].get(v)||0;delta+=2*old*k+k*k;n+=k;}
  if(n)cost+=(i===2?2:1)*delta/n;
 }
 return cost;
}
function add(c,counts){for(const [i,axis] of axes(c).entries())for(const [n,k] of axis)counts[i].set(n,(counts[i].get(n)||0)+k);}
function select(rng,sampler,plan,used,recent,opt,strictRecent){
 const seen=new Set(used),counts=[new Map,new Map,new Map],out=[];
 const slots=shuffle(rng,plan.flatMap(([cell,n])=>Array(n).fill(cell)));
 // Scarce special answers before ordinary and scarce exact sign/shape cells.
 slots.sort((a,b)=>b.slice(7,12).reduce((s,v)=>s+v,0)-a.slice(7,12).reduce((s,v)=>s+v,0));
 for(const cell of slots){
  let best=null,score=Infinity,bestOverlap=1;const local=new Set;
  const pick=opt?8:1;
  for(let attempt=0;attempt<1800;attempt++){
   const c=sampler.sample(cell);if(!c)continue;
   const key=keyRaw(c.shape,c.raw,c.ds,c.ops),overlap=recent.has(key)?1:0;
   if(seen.has(key)||local.has(key)||strictRecent&&overlap)continue;
   local.add(key);const cost=opt?frequencyCost(c,counts):0;
   if(best===null||overlap<bestOverlap||overlap===bestOverlap&&cost<score){best={c,key};score=cost;bestOverlap=overlap;}
   if(local.size>=pick&&bestOverlap===0)break;
   if(local.size>=Math.max(12,pick))break;
  }
  if(!best)return null;
  seen.add(best.key);add(best.c,counts);out.push(best.c);
 }
 return out;
}
function layout(rng,arr,mode,p){
 let qrows=shuffle(rng,arr),cur=[];
 const take=(f,n=Infinity,sorted=false)=>{
  let a=qrows.filter(f).slice(0,n);const ids=new Set(a);qrows=qrows.filter(q=>!ids.has(q));
  if(sorted)a.sort((a,b)=>a.cell[4]-b.cell[4]);cur.push(...a);
 };
 if(mode==='practice'){
  if(p===0){
   for(let id=0;id<4;id++)take(q=>q.cell[0]===id,5,true);take(q=>q.cell[0]<4);
   for(let id=4;id<8;id++)take(q=>q.cell[0]===id,5,true);take(q=>q.cell[0]<8);
   for(let sg=0;sg<3;sg++)take(q=>q.cell[5]===sg,Infinity,sg<2);
   qrows=cur;
  }else if(p===1){
   for(let id=8;id<12;id++)take(q=>q.cell[0]===id,Infinity,true);
   for(const f of FORMS)take(q=>q.shape===f,5,true);qrows=cur.concat(qrows);
  }else if(p===2)qrows.sort((a,b)=>a.shape.length-b.shape.length);
  else if(p===3){const two=qrows.filter(q=>q.shape.length===2),three=qrows.filter(q=>q.shape.length===3),four=qrows.filter(q=>q.shape.length===4);qrows=[...shuffle(rng,[...two,...three.slice(0,15)]),...shuffle(rng,[...three.slice(15),...four])];}
  if(p===1)for(let id=8;id<=12;id++){const sub=qrows.filter(q=>q.cell[0]===id),ls=shuffle(rng,[...Array(sub.length*4/5).fill('x'),...Array(sub.length/5).fill('a')]);sub.forEach((q,i)=>q.letter=ls[i]);}
  else{const ls=shuffle(rng,[...'xayb'].flatMap((l,i)=>Array(LETTERS[p][i]).fill(l)));qrows.forEach((q,i)=>q.letter=ls[i]);}
 }else{qrows.sort((a,b)=>a.shape.length-b.shape.length);qrows.forEach(q=>q.letter='x');}
 return qrows;
}
function question(c,number){
 const integer=n=>({kind:'integer',digits:String(n)});const v=()=>({kind:'variable',name:c.letter});
 function term(kind,n,d){
  const a=Math.abs(n),mag=d===1?integer(a):{kind:'fraction',numerator:integer(a),denominator:integer(d)};
  const positive=kind==='N'?mag:d===1&&a===1?v():{kind:'binary',op:'*',left:mag,right:v(),multiplicationStyle:'implicit'};
  return n<0?{kind:'group',child:{kind:'unary',op:'-',child:positive}}:positive;
 }
 let expr=term(c.shape[0],c.raw[0],c.ds[0]);
 for(let i=1;i<c.raw.length;i++)expr={kind:'binary',op:c.ops[i]===1?'+':'-',left:expr,right:term(c.shape[i],c.raw[i],c.ds[i])};
 return{type:'linear',number,id:String(c.cell[0]),variable:c.letter,expression:expr,answer:{variable:c.letter,coefficient:c.answer[0],constant:c.answer[1]},attrs:{}};
}
function generate(r){
 const error=engine.requestError(r,metadata);if(error)return{ok:false,code:error};
 const rng=engine.rngFor(r.seed),practice=r.mode==='practice',p=practice?r.phase-1:metadata.examConfig.phases.indexOf(r.phase);
 // Draw only once; retry candidate assignment without ever redrawing.
 const draw=practice?0:randomInt(rng,p===0?3:2),plan=PLANS[r.mode][p][draw],
 resultPlan={drawId:!practice&&p===0?draw+1:null,drawForm:!practice&&p>0?draw===0?'MNNM':'NMMN':null};
 const used=new Set,recent=new Set;
 try{for(const q of r.previous){const key=getQuestionIdentity(q,{mode:r.mode,phase:r.phase});if(practice){if(used.has(key))return{ok:false,code:'INVALID_REQUEST'};used.add(key);}else recent.add(key);}}
 catch{return{ok:false,code:'INVALID_REQUEST'}}
 const sampler=createSampler(rng,practice?CAPS[p]:EXCAPS[p]),opt=!practice||p>=2;
 let rows=null;
 // All numerical preparation is request-local. An unsuccessful sampling
 // attempt is not a finite-domain exhaustion certificate. No previously
 // used exercise questions are adopted and all exam quotas stay fixed.
 for(let attempt=0;attempt<12;attempt++){rows=select(rng,sampler,plan,used,recent,opt,true);if(rows)break;}
 if(!rows&&!practice&&recent.size)for(let attempt=0;attempt<5;attempt++){rows=select(rng,sampler,plan,used,recent,opt,false);if(rows)break;}
 if(!rows)return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 const ordered=layout(rng,rows,r.mode,p),start=practice?p*100:0;
 return{material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:VERSION,problemSetId:SET,questions:ordered.map((c,i)=>question(c,start+i+1)),plan:resultPlan};
}
return{metadata,generate,getQuestionIdentity,getQuestionLabel};
}

/* 122102 independent product-validator: formal 122102 v1 §§2–6,9.
 * Raw AST, exact BigInt arithmetic, independent table transcription. No
 * material generator classifiers, key helpers, evaluator or pool is imported.
 */
function make122102Validator(){
"use strict";
const I=[[5,10,10,10,10,10,10,15,20,0,0,0,0],[0,0,0,0,0,0,0,0,10,25,25,5,35],[1,2,2,2,3,3,3,4,10,15,15,5,35],[0,1,1,1,2,3,3,4,5,15,15,5,45],[0,0,1,1,1,2,2,3,4,13,13,5,55]];
const T=[[80,20,0],[0,60,40],[20,40,40],[15,35,50],[10,30,60]],C=[[20,20,25,25,10],[15,15,25,25,20],[10,15,25,25,25],[10,10,25,25,30],[5,10,25,25,35]];
const TF=[[15,65,5,10,5,0,0,0,0],[0,0,5,30,25,5,15,15,5],[4,16,3,17,20,3,12,15,10],[3,12,2,13,20,2,13,20,15],[2,8,1,9,20,2,13,25,20]];
const TOTAL=[185,240,245,263,280],PROPER=[130,144],PROPER_GOAL=[null,null,55,50,45];
const F12=[[0,0,0,0,0,0,0,0],[2,2,5,4,5,6,7,4],[1,1,3,3,5,6,7,9],[1,1,5,4,3,9,8,14],[1,1,4,3,5,11,11,19]];
const LAYOUT=[[0,0,0,0],[12,6,5,12],[12,6,5,12],[15,8,7,15],[19,9,8,19]],F11=[[0,0,0,0],[1,1,2,1],[1,1,2,1],[0,1,3,1],[0,1,3,1]];
const SIG=[[2,2,16],[10,10,80],[8,8,64],[6,9,70],[5,10,75]],S2={8:[1,1,8],9:[3,2,20],10:[2,3,20],11:[1,1,3],12:[3,3,29]};
const LETTER=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
const SPECIAL=[[5,5,3,0,0],[5,5,3,5,5],[5,5,3,4,4],[5,5,3,4,4],[5,5,3,4,4]];
const BOUNDS=[[9,9,9,36,99],[9,9,9,48,99],[12,12,12,60,99],[16,15,12,60,99],[20,18,12,72,99]];
// E03: independent effort objectives, the S1 5 percentage point residual is
// not allocated by fiat, and no goal is an adoption condition.
const GOAL=[[25,40,30],[25,35,40],[25,35,40],[20,35,45],[20,30,50]];
const ET=[[6,2,0],[0,3,3],[0,2,4]],EC=[[1,2,2,2,1],[1,1,1,2,1],[0,1,1,2,2]];
const ETF=[[2,4,0,1,1,0,0,0,0],[0,0,0,2,1,0,1,1,1],[0,0,0,1,1,0,1,1,2]],EP=[10,9,9],EF=[15,16,18],ES=[[0,0,2],[0,1,5],[0,0,6]],EB=[[9,9,9,36,99],[9,9,9,36,99],[16,15,12,48,99]],EG=[[2,3,3],[2,3,3],[2,2,4]];
const phases=['early','middle','late'],letters=['x','a','y','b'],layouts=['MNMN','MNNM','NMMN','NMNM'],signs=['positive','negative','mixed'],tfKeys=['2,1','2,2','3,1','3,2','3,3','4,1','4,2','4,3','4,4'],f12keys=['1,0','0,1','2,0','0,2','1,1','2,1','1,2','2,2'],kinds=['integer','proper','improper'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),shape=(o,ks)=>record(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]),count=(a,f)=>a.reduce((n,x)=>n+Number(f(x)),0),tally=(a,f,ks)=>ks.map(k=>count(a,q=>f(q)===k)),sum=a=>a.reduce((s,x)=>s+x,0);
const abs=x=>x<0n?-x:x,gcd=(x,y)=>{x=abs(x);y=abs(y);while(y!==0n){const r=x%y;x=y;y=r}return x};
const lcm=(x,y)=>x/gcd(x,y)*y;
function require_(ok,code,detail){if(!ok)throw Object.assign(Error(detail),{code})}
const rreduce=(n,d)=>{const g=gcd(n,d);return[n/g,d/g]};
const plus=(a,b)=>rreduce(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const isLetter=(x,v)=>shape(x,['kind','name'])&&x.kind==='variable'&&x.name===v;
const isSum=x=>record(x)&&x.kind==='binary'&&(x.op==='+'||x.op==='-');
function integer(x){
 require_(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'OPERAND','nonzero canonical positive integer literal expected');
 return BigInt(x.digits);
}
function magnitude(x){
 if(record(x)&&x.kind==='fraction'){
  require_(shape(x,['kind','numerator','denominator']),'FRACTION','malformed fraction');
  const n=integer(x.numerator),d=integer(x.denominator);
  require_(d>=2n,'FRACTION','fraction denominator ≥2');
  require_(gcd(n,d)===1n,'UNREDUCED','original fraction is not reduced');
  return[n,d];
 }
 return[integer(x),1n];
}
function readTerm(node,v){
 let x=node,s=1n,grouped=false,type='N',pair;
 if(record(x)&&x.kind==='group'){require_(shape(x,['kind','child']),'FORM','malformed group');x=x.child;grouped=true}
 if(record(x)&&x.kind==='unary'){require_(shape(x,['kind','op','child'])&&x.op==='-','FORM','only one negative sign allowed');s=-1n;x=x.child}
 if(isLetter(x,v)){type='M';pair=[1n,1n]}
 else if(record(x)&&x.kind==='binary'){
  require_(shape(x,['kind','op','left','right','multiplicationStyle'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&isLetter(x.right,v),'FORM','coefficient must precede the same letter as implicit monomial');
  type='M';let coeff=x.left;
  if(record(coeff)&&coeff.kind==='unary'){
   require_(s===1n&&shape(coeff,['kind','op','child'])&&coeff.op==='-','FORM','invalid nested sign');
   s=-1n;coeff=coeff.child;
  }
  pair=magnitude(coeff);require_(pair[0]!==1n||pair[1]!==1n,'FORM','coefficient one must omit 1');
 }else pair=magnitude(x);
 require_(!grouped||s===-1n,'FORM','parentheses only around negative single term');
 return{kind:type,n:s*pair[0],d:pair[1]};
}
function readAST(ast,v){
 const terms=[],ops=[];let x=ast;
 while(isSum(x)){
  require_(shape(x,['kind','op','left','right'])&&ops.length<3,'FORM','malformed or overlong top-level sum');terms.unshift(readTerm(x.right,v));ops.unshift(x.op);x=x.left;
 }
 terms.unshift(readTerm(x,v));require_(terms.length>=2&&terms.length<=4,'FORM','2 to 4 terms required');
 return{terms,ops};
}
const answerType=([n,d])=>d===1n?'integer':abs(n)<d?'proper':'improper';
function readQ(q,num,mode,phase){
 require_(record(q)&&q.type==='linear'&&q.number===num&&letters.includes(q.variable),'QUESTION','type, number, variable');
 require_(shape(q.attrs,[]),'ATTRS','unexpected or forged attrs');
 const {terms,ops}=readAST(q.expression,q.variable),form=terms.map(t=>t.kind).join('');
 let id;if(form==='MM')id=(ops[0]==='-'?4:0)+(terms[0].n<0n?2:0)+(terms[1].n<0n?1:0);
 else if(form==='MMM')id=8;else if(form==='MNM')id=9;else if(form==='NMN')id=10;else if(form==='MMMM')id=11;else if(layouts.includes(form))id=12;else require_(false,'ID','unapproved term layout');
 require_(q.id===String(id),'ID','forged id');
 require_(mode!=='exam'||q.variable==='x','LETTER','exam variable must be x');
 const bounds=(mode==='practice'?BOUNDS[phase-1]:EB[phases.indexOf(phase)]).map(BigInt);
 const effective=terms.map((t,i)=>i>0&&ops[i-1]==='-'?-t.n:t.n);
 const sign=effective.every(n=>n>0n)?'positive':effective.every(n=>n<0n)?'negative':'mixed';
 const flags=new Set(),types=[],fractionGroups=[],answer=[],numFractions=[],freq={integer:[],numerator:[],denominator:[]};let proper=0,total=0;
 for(const t of terms){
  require_(t.d===1n?abs(t.n)<=bounds[0]:abs(t.n)<=bounds[1]&&t.d<=bounds[2],'RANGE','original integer, numerator or denominator exceeds limit');
  if(t.d===1n)freq.integer.push(Number(abs(t.n)));
  else{total++;proper+=Number(abs(t.n)<t.d);freq.numerator.push(Number(abs(t.n)));freq.denominator.push(Number(t.d))}
 }
 for(const k of ['M','N']){
  const group=terms.map((t,i)=>({...t,e:effective[i]})).filter(t=>t.kind===k),f=group.filter(t=>t.d>1n),frac=f.length;numFractions.push(frac);
  const a=group.reduce((r,t)=>plus(r,[t.e,t.d]),[0n,1n]);answer.push(a);
  if(group.length>=2){
   const common=group.reduce((d,t)=>lcm(d,t.d),1n);
   require_(common<=bounds[3],'LCM','same-kind group LCM exceeds limit');
   const scaled=group.map(t=>t.e*(common/t.d));
   require_(scaled.every(n=>abs(n)<=bounds[4]),'SCALED_NUMERATOR','common denominator numerator exceeds limit');
   require_(abs(scaled.reduce((s,n)=>s+n,0n))<=bounds[4],'SCALED_SUM','signed numerator sum exceeds limit');
   if(frac){
    fractionGroups.push(k);types.push(answerType(a));
    if(frac<group.length)flags.add(2);
    if(frac>=2){
     const ds=[...new Set(f.map(t=>Number(t.d)))].map(BigInt),largest=ds.reduce((a,b)=>a>b?a:b);
     if(ds.length===1)flags.add(1);
     else if(ds.every(d=>largest%d===0n))flags.add(3);
     else{
      let pairwise=true;for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++)if(gcd(ds[i],ds[j])!==1n)pairwise=false;
      flags.add(pairwise?4:5);
     }
    }
   }
  }
  require_(abs(a[0])<=99n&&a[1]<=99n&&(a[1]===1n||abs(a[0])<=20n*a[1]),'ANSWER_RANGE','final exact answer outside bounds');
 }
 require_(fractionGroups.length>0&&flags.size>0,'FRACTION_REQUIRED','fraction calculation in a repeated same-kind group required');
 const exact=(r,a)=>dense(r)&&r.length===2&&r.every(Number.isSafeInteger)&&BigInt(r[0])===a[0]&&BigInt(r[1])===a[1];
 require_(shape(q.answer,['variable','coefficient','constant'])&&q.answer.variable===q.variable&&exact(q.answer.coefficient,answer[0])&&exact(q.answer.constant,answer[1]),'ANSWER','incorrect or unreduced exact answer');
 const [m,n]=answer;const both=form.includes('M')&&form.includes('N'),special=[Number(m[0]===m[1]),Number(m[0]===-m[1]),Number(m[0]===0n&&n[0]===0n),Number(both&&m[0]===0n&&n[0]!==0n),Number(both&&n[0]===0n&&m[0]!==0n)];
 const des=terms.map((t,i)=>[t.kind,Number(t.n),Number(t.d),Number(effective[i])]);
 des.sort((a,b)=>a[0]!==b[0]?(a[0]==='M'?-1:1):a[1]!==b[1]?a[1]-b[1]:a[2]!==b[2]?a[2]-b[2]:a[3]-b[3]);
 return {id,form,letter:q.variable,amount:terms.length,total,proper,main:Math.max(...flags),flags:[...flags].sort((a,b)=>a-b),sign,tf:terms.length+','+total,f12:numFractions.join(','),fractionGroups:fractionGroups.length,types,special,key:JSON.stringify(des),freq};
}
function practice(rows,p,check){
 const s=p-1,y12=rows.filter(r=>r.id===12),y11=rows.filter(r=>r.id===11),sg=rows.filter(r=>r.amount>=3);
 check(same(tally(rows,r=>r.id,Array.from({length:13},(_,i)=>i)),I[s]),'P-ID','ID quotas');
 check(same(tally(rows,r=>r.amount,[2,3,4]),T[s]),'P-LENGTH','term quotas');
 check(same(tally(rows,r=>r.tf,tfKeys),TF[s]),'P-TF','term/fraction cross quotas');
 check(sum(rows.map(r=>r.total))===TOTAL[s],'P-FTOTAL','total fraction quota');
 if(p<=2)check(sum(rows.map(r=>r.proper))===PROPER[s],'P-PROPER','fixed proper fraction quota');
 check(same(tally(rows,r=>r.main,[1,2,3,4,5]),C[s]),'P-CLASS','main denominator quotas');
 check(same(tally(y12,r=>r.form,layouts),LAYOUT[s]),'P-ID12-FORM','ID12 four forms');
 check(same(tally(y12,r=>r.f12,f12keys),F12[s]),'P-ID12-FRAC','ID12 M,N fraction counts');
 check(same(tally(y11,r=>r.total,[1,2,3,4]),F11[s]),'P-ID11-FRAC','ID11 fraction counts');
 check(same(tally(sg,r=>r.sign,signs),SIG[s]),'P-SIGN','effective sign quotas');
 check(same(tally(rows,r=>r.letter,letters),LETTER[s]),'P-LETTER','variable quotas');
 check(same(SPECIAL[s].map((_,i)=>sum(rows.map(r=>r.special[i]))),SPECIAL[s]),'P-SPECIAL','special answer quotas');
 const block=(a,b)=>rows.slice(a-1,b),all=(a,b,fn,msg)=>check(block(a,b).every(fn),'P-ORDER',msg);
 const difficulty=(a,b)=>{const q=block(a,b);check(q.every((r,i)=>!i||q[i-1].main<=2||r.main>2),'P-DIFFICULTY','base block '+a+'-'+b)};
 if(p===1){
  [[1,5,0],[6,10,1],[11,15,2],[16,20,3],[36,40,4],[41,45,5],[46,50,6],[51,55,7]].forEach(([a,b,id])=>{all(a,b,r=>r.id===id,'S1 fixed ID'+id);difficulty(a,b)});
  check(same(tally(block(21,35),r=>r.id,[1,2,3]),[5,5,5]),'P-ORDER','S1 021–035');
  check(same(tally(block(56,80),r=>r.id,[4,5,6,7]),[5,5,5,10]),'P-ORDER','S1 056–080');
  [[81,82,'positive'],[83,84,'negative'],[85,100,'mixed']].forEach(([a,b,sign])=>all(a,b,r=>r.id===8&&r.sign===sign,'S1 ID8 '+sign));difficulty(81,82);difficulty(83,84);
 }else if(p===2){
  [[1,10,8],[11,35,9],[36,60,10],[61,65,11],[66,100,12]].forEach(([a,b,id])=>all(a,b,r=>r.id===id,'S2 ID'+id));
  [[1,10],[11,35],[36,60],[61,65],[66,70],[71,75],[76,80],[81,85]].forEach(([a,b])=>difficulty(a,b));
  layouts.forEach((l,i)=>all(66+5*i,70+5*i,r=>r.form===l,'S2 ID12 form '+l));
  check(same(tally(block(86,100),r=>r.form,layouts),[7,1,0,7]),'P-ORDER','S2 186–200');
  for(const id of [8,9,10,11,12]){const a=rows.filter(r=>r.id===id),n=I[s][id];check(same(tally(a,r=>r.letter,['x','a']),[4*n/5,n/5]),'P-IDLETTER','S2 ID '+id+' letter');check(same(tally(a,r=>r.sign,signs),S2[id]),'P-IDSIGN','S2 ID '+id+' sign')}
 }else if(p===3)[[1,20,2],[21,60,3],[61,100,4]].forEach(([a,b,n])=>all(a,b,r=>r.amount===n,'S3 term-count order'));
 else if(p===4){check(same(tally(block(1,30),r=>r.amount,[2,3,4]),[15,15,0]),'P-ORDER','S4 301–330');check(same(tally(block(31,100),r=>r.amount,[2,3,4]),[0,20,50]),'P-ORDER','S4 331–400')}
}
function exam(rows,p,check){
 const s=phases.indexOf(p),a=tally(rows,r=>r.id,Array.from({length:13},(_,i)=>i)),y12=rows.filter(r=>r.id===12);
 if(s===0)check(a[0]===0&&a[1]+a[2]+a[3]===2&&a.slice(1,4).every(n=>n<=1)&&a.slice(4,8).every(n=>n===1)&&a[8]===2&&a.slice(9).every(n=>n===0),'E-ID','early ID quota');
 else{
  const expected=s===1?[0,0,0,0,0,0,0,0,1,1,1,0,3]:[0,0,0,0,0,0,0,0,0,1,1,1,3];
  check(same(a,expected),'E-ID','middle/late ID quota');
  const f=tally(y12,r=>r.form,layouts);check(f[0]===1&&f[3]===1&&f[1]+f[2]===1,'E-ID12-FORM','ID12 layouts');
  check(same(tally(y12,r=>r.fractionGroups,[1,2]),[1,2]),'E-ID12-GROUP','ID12 one/two actual fraction-calculation groups');
 }
 check(same(rows.map(r=>r.amount),ET[s].flatMap((n,i)=>Array(n).fill(i+2))),'E-ORDER','fixed term count/order');
 check(same(tally(rows,r=>r.tf,tfKeys),ETF[s]),'E-TF','term/fraction cross quota');
 check(same(tally(rows,r=>r.main,[1,2,3,4,5]),EC[s]),'E-CLASS','main denominator quota');
 check(sum(rows.map(r=>r.total))===EF[s]&&sum(rows.map(r=>r.proper))===EP[s],'E-FRACTION-KIND','fixed proper/improper and total');
 check(same(tally(rows.filter(r=>r.amount>=3),r=>r.sign,signs),ES[s]),'E-SIGN','effective signs');
 check(rows.every(r=>r.letter==='x'),'E-LETTER','x only');
 const special=Array.from({length:5},(_,i)=>sum(rows.map(r=>r.special[i])));check(special[0]+special[1]===1&&special[2]<=1&&special[3]===(s===0?0:1)&&special[4]===(s===0?0:1),'E-SPECIAL','special answer quotas');
}
function metrics(rows,mode,p,old){
 const answerTypes=tally(rows.flatMap(r=>r.types),r=>r,kinds),answerCount=sum(answerTypes),fractionCount=sum(rows.map(r=>r.total)),properCount=sum(rows.map(r=>r.proper)),frequency={};
 let weighted=0;
 for(const [key,w] of [['integer',1],['numerator',1],['denominator',2]]){
  const nums=rows.flatMap(r=>r.freq[key]),counts={};for(const n of nums)counts[n]=(counts[n]||0)+1;const square=sum(Object.values(counts).map(n=>n*n)),normal=nums.length?square/nums.length:0;frequency[key]={counts,squaredSum:square,count:nums.length,normalized:normal};weighted+=w*normal;
 }
 const goal=mode==='practice'?GOAL[p-1]:EG[phases.indexOf(p)],goalDeviation=answerTypes.map((n,i)=>(mode==='practice'?(answerCount?100*n/answerCount:0):n)-goal[i]);
 const hist=new Set(old.map(r=>r.key));
 return{answerTypes,answerCount,goal,goalDeviation,fractionCount,properCount,properPercent:fractionCount?100*properCount/fractionCount:null,properGoal:mode==='practice'?PROPER_GOAL[p-1]:null,frequency,weightedNormalized:weighted,previousOverlap:count(rows,r=>hist.has(r.key))};
}
function validate(r,set){
 const errors=[],check=(ok,code,detail)=>{if(!ok)errors.push({code,detail})};
 try{
  const mode=r?.mode,p=r?.phase;require_(record(r)&&r.material==='122102'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request identity or seed');
  require_(mode==='practice'?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&phases.includes(p),'ENVELOPE','mode or phase');
  const n=mode==='practice'?100:p==='early'?8:6;
  require_(r.count===n&&dense(r.previous)&&(mode==='practice'?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','request history count');
  require_(mode!=='practice'||r.seed===['mathlab','122102',1,p,'practice'].join(':'),'SEED','canonical product practice seed required');
  require_(record(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122102-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate envelope');
  require_(shape(set.plan,['drawId','drawForm']),'PLAN','plan keys');
  if(mode==='practice')require_(set.plan.drawId===null&&set.plan.drawForm===null,'PLAN','practice plan');
  else if(p==='early')require_([1,2,3].includes(set.plan.drawId)&&set.plan.drawForm===null,'PLAN','early omitted ID');
  else require_(set.plan.drawId===null&&['MNNM','NMMN'].includes(set.plan.drawForm),'PLAN','middle/late selected ID12 form');
  const parse=(q,offset,ph)=>{const a=q.map((x,i)=>{try{return readQ(x,offset+i+1,mode,ph)}catch(e){check(false,e.code||'QUESTION',String(offset+i+1)+': '+e.message);return null}});return a.includes(null)?null:a};
  const keys=new Set(),old=[],curr=parse(set.questions,mode==='practice'?(p-1)*100:0,p);
  const dedup=(rows,h,code)=>{for(const x of rows){check(!h.has(x.key),code,'duplicate original mathematical identity; no unproved reuse');h.add(x.key)}};
  if(mode==='practice'){
   for(let s=1;s<p;s++){const a=parse(r.previous.slice((s-1)*100,s*100),(s-1)*100,s);if(a){practice(a,s,check);dedup(a,keys,'P-DUP');old.push(...a)}}
   if(curr){practice(curr,p,check);dedup(curr,keys,'P-DUP')}
  }else{
   if(r.previous.length){const a=parse(r.previous,0,p);if(a){exam(a,p,check);dedup(a,keys,'E-HISTORY-DUP');old.push(...a)}}
   if(curr){
    exam(curr,p,check);dedup(curr,new Set(),'E-DUP');
    if(p==='early')check(!curr.some(x=>x.id===set.plan.drawId),'PLAN-DRAW','omitted ID actually appears');
    else check(count(curr,x=>x.id===12&&x.form===set.plan.drawForm)===1,'PLAN-DRAW','selected ID12 form differs');
   }
  }
  return {ok:errors.length===0,errors,metrics:curr?metrics(curr,mode,p,old):{}};
 }catch(e){check(false,e.code||'ENVELOPE',e.message);return{ok:false,errors}}
}
return {validate,auditAdditional2Allocation(set){
 const p=set?.phase;if(set?.mode!=='practice'||!Number.isInteger(p)||p<1||p>5||!Array.isArray(set.questions))return {ok:false,code:'INVALID_REQUEST'};
 const rows=set.questions.map((q,i)=>readQ(q,(p-1)*100+i+1,'practice',p));
 const total=sum(rows.map(r=>r.total)),proper=sum(rows.map(r=>r.proper)),improper=total-proper;
 const targetTotal=[185,233,230,241,250][p-1],targetProper=[130,144,135,132,126][p-1];
 const overThree=rows.filter(r=>r.total>3).length;
 return {ok:rows.length===100&&total===targetTotal&&(p>2||proper===targetProper)&&overThree===0,total,proper,improper,targetTotal,targetProper,targetImproper:targetTotal-targetProper,overThree};
}};
}

/* 122102 material-local judgment, formal problem generation book §§7.1–7.4,8.
 * Uses the common raw AST and exact arithmetic. No storage/DOM or grading side effects. */
function make122102Judgment(linear){
 'use strict';
 const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;};
 const rat=(n,d=1n)=>{if(!d)throw Error('zero divisor');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return[n/g,d/g];};
 const plus=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
 const sum=xs=>xs.reduce(plus,[0n,1n]);
 const timesSign=(r,s)=>[r[0]*s,r[1]],same=(a,b)=>a[0]===b[0]&&a[1]===b[1],rkey=r=>r.join('/');
 const multiset=(a,b)=>a.length===b.length&&a.map(rkey).sort().join(',')===b.map(rkey).sort().join(',');
 const digits=x=>x?.kind==='integer'&&/^(?:0|[1-9][0-9]*)$/.test(x.digits),num=x=>digits(x)?BigInt(x.digits):null;
 const unary=x=>x?.kind==='unary'&&['+','-'].includes(x.op);
 const implicit=x=>x?.kind==='binary'&&x.op==='*'&&x.multiplicationStyle==='implicit';
 const variable=(x,v)=>x?.kind==='variable'&&x.name===v;
 const top=x=>x?.kind==='binary'&&['+','-'].includes(x.op)?[...top(x.left),{raw:x.right,op:x.op}]:[{raw:x,op:null}];
 const signed=(x,allowPlus=false)=>{
  if(digits(x))return num(x);
  if(unary(x)&&(x.op==='-'||allowPlus)&&digits(x.child))return num(x.child)*(x.op==='-'?-1n:1n);
  return null;
 };
 const distinct=xs=>new Set(xs.map(x=>String(x[1]))).size>1;
 const lcm=xs=>xs.reduce((a,x)=>a*x[1]/gcd(a,x[1]),1n);
 const vals=(parts,k)=>parts.filter(t=>t.kind===k).map(t=>t.value);
 const separated=parts=>parts.reduce((a,t,i)=>a+(i>0&&parts[i-1].kind!==t.kind?1:0),0)<=1;
 const charRat=(r,v='')=>r[0]===0n?'0':(r[0]<0n?'-':'')+(r[1]===1n?(v&&abs(r[0])===1n?'':String(abs(r[0]))):'('+abs(r[0])+')/('+r[1]+')')+v;
 const combine=items=>items.map((s,i)=>i&&!s.startsWith('-')?'+'+s:s).join('');
 // Parse one scalar atom while retaining the *spelled* numerator and denominator,
 // zero/one, wrapping and sign location. Nothing is inferred from display labels.
 function scalarAtom(x,{origin=false,allowNegative=true}={}){
  let sign=1n,outerNegative=false,wrapped=false,plusSign=false;
  while(x?.kind==='group'||unary(x)){
   if(x.kind==='group'){if(!origin)return null;wrapped=true;}
   else{
    if(x.op==='+'&&!origin)return null;
    if(!allowNegative&&!origin)return null;
    if(outerNegative&&!origin)return null;
    if(x.op==='-'){sign=-sign;outerNegative=true;}else plusSign=true;
   }
   x=x.child;
  }
  if(digits(x))return{value:rat(sign*num(x)),raw:[sign*num(x),1n],fraction:false,external:outerNegative,wrapped,plusSign,internalSign:false};
  if(x?.kind!=='fraction')return null;
  const n=signed(x.numerator,origin),d=signed(x.denominator,origin);
  if(n===null||d===null||d<=0n&&!origin||d===0n)return null;
  return{value:rat(sign*n,d),raw:[sign*n,d],fraction:true,external:outerNegative,wrapped,plusSign,internalSign:n<0n||d<0n||x.numerator.kind==='unary'||x.denominator.kind==='unary',numeratorNegative:n<0n};
 }
 function rawOriginAtom(x,v){
  let sign=1n,irregular=false;
  while(x?.kind==='group'||unary(x)){
   if(x.kind==='group'||x.op==='+')irregular=true;
   if(x.kind==='unary'&&x.op==='-')sign=-sign;
   x=x.child;
  }
  let kind='N',scalar;
  if(variable(x,v)){kind='M';scalar={value:[1n,1n],wrapped:false,internalSign:false,plusSign:false};}
  else if(implicit(x)&&variable(x.right,v)){kind='M';scalar=scalarAtom(x.left,{origin:true});}
  else scalar=scalarAtom(x,{origin:true});
  if(!scalar)return null;
  return{kind,value:timesSign(scalar.value,sign),irregular:irregular||scalar.wrapped||scalar.internalSign||scalar.plusSign};
 }
 function original(q){
  return top(q.expression).map(({raw,op},i)=>{
   const t=rawOriginAtom(raw,q.variable);if(!t||!t.value[0])throw Error('non-122102 original term');
   return{kind:t.kind,value:timesSign(t.value,op==='-'?-1n:1n),signWork:t.irregular||i>0&&t.value[0]<0n};
  });
 }
 // Reordering may keep an original negative single-term parenthesis;
 // it is not a redundant final-answer parenthesis. Only same effective
 // original terms in reduced form are admitted by this alternate path.
 function retainedSignForms(expr,q,orig){
  function good(n){
   if(n?.kind==='group'){const a=rawOriginAtom(n.child,q.variable);return !!a&&a.value[0]<0n&&good(n.child);}
   if(unary(n))return n.op==='-'&&good(n.child);
   if(n?.kind==='fraction'){const a=signed(n.numerator),b=signed(n.denominator);return a!==null&&b!==null&&b>1n&&a!==0n&&gcd(a,b)===1n;}
   if(implicit(n))return good(n.left)&&variable(n.right,q.variable);
   return digits(n)||variable(n,q.variable);
  }
  const raw=top(expr);if(raw.length!==orig.length||!raw.every(x=>good(x.raw)))return false;
  const out=raw.map(({raw,op},i)=>{const t=rawOriginAtom(raw,q.variable);return t&&{kind:t.kind,value:timesSign(t.value,op==='-'?-1n:1n),signWork:t.irregular||i>0&&t.value[0]<0n};});
  return out.every(Boolean)&&separated(out)&&['M','N'].every(k=>multiset(vals(out,k),vals(orig,k)))&&
       (!separated(orig)||out.filter(t=>t.signWork).length<orig.filter(t=>t.signWork).length)&&
       out.filter(t=>t.signWork).length<=orig.filter(t=>t.signWork).length;
 }
 const need1=parts=>parts.some(t=>t.signWork)||!separated(parts);
 const need3=parts=>['M','N'].some(k=>{const a=vals(parts,k);return a.length>1&&distinct(a);});
 // Split a signed integer or fraction into actual scalar sum operands.
 function additiveScalars(x){
  const pieces=top(x);if(pieces.length<2)return null;
  const out=[];
  for(let i=0;i<pieces.length;i++){
   const {raw,op}=pieces[i],t=scalarAtom(raw,{allowNegative:i===0});
   if(!t||t.value[0]===0n)return null;
   out.push({...t,value:timesSign(t.value,op==='-'?-1n:1n),raw:timesSign(t.raw,op==='-'?-1n:1n)});
  }
  return out;
 }
 function numeratorTerms(x){
  const pieces=top(x);if(pieces.length<2)return null;
  const out=[];
  for(let i=0;i<pieces.length;i++){
   const n=signed(pieces[i].raw);if(n===null||n===0n||i>0&&pieces[i].raw.kind==='unary')return null;
   out.push(n*(pieces[i].op==='-'?-1n:1n));
  }
  return out;
 }
 function scalarComponent(x,allowNegative){
  let sign=1n,negative=false;
  if(x?.kind==='unary'&&x.op==='-'){
   if(!allowNegative)return null;sign=-1n;negative=true;x=x.child;
  }
  // A group of original/converted scalar coefficients, not arbitrary algebra.
  if(x?.kind==='group'){
   const items=additiveScalars(x.child);if(!items)return null;
   const scalars=items.map(t=>({...t,value:timesSign(t.value,sign),raw:timesSign(t.raw,sign)}));
   return{style:'group',atoms:scalars,value:sum(scalars.map(t=>t.value))};
  }
  if(x?.kind==='fraction'){
   const d=num(x.denominator),ns=numeratorTerms(x.numerator);
   if(ns&&d!==null&&d>0n){
    const atoms=ns.map(n=>({raw:[sign*n,d],value:rat(sign*n,d),fraction:true,internalSign:n<0n}));
    return{style:'numerator',atoms,value:sum(atoms.map(t=>t.value))};
   }
  }
  const atom=scalarAtom(x,{allowNegative:false});
  if(!atom)return null;
  return{style:'atom',atoms:[{...atom,raw:timesSign(atom.raw,sign),value:timesSign(atom.value,sign),external:negative}],value:timesSign(atom.value,sign)};
 }
 function part(raw,v,first){
  let kind='N',c;
  if(variable(raw,v))return{kind:'M',style:'atom',atoms:[{raw:[1n,1n],value:[1n,1n],fraction:false,internalSign:false,external:false}],value:[1n,1n],explicitOne:false};
  if(first&&raw?.kind==='unary'&&raw.op==='-'&&variable(raw.child,v))return{kind:'M',style:'atom',atoms:[{raw:[-1n,1n],value:[-1n,1n],fraction:false,internalSign:false,external:true}],value:[-1n,1n],explicitOne:false};
  if(implicit(raw)&&variable(raw.right,v)){kind='M';c=scalarComponent(raw.left,first);}
  else if(first&&raw?.kind==='unary'&&raw.op==='-'&&implicit(raw.child)&&variable(raw.child.right,v)){
   kind='M';c=scalarComponent({kind:'unary',op:'-',child:raw.child.left},true);
  }else c=scalarComponent(raw,first);
  if(!c)return null;
  return{kind,...c,explicitOne:kind==='M'&&c.style==='atom'&&!c.atoms[0].fraction&&abs(c.value[0])===1n};
 }
 function partsFor(e,v){
  const out=[],pieces=top(e);
  for(let i=0;i<pieces.length;i++){
   const {raw,op}=pieces[i],t=part(raw,v,i===0);if(!t)return null;
   const s=op==='-'?-1n:1n;
   out.push({...t,value:timesSign(t.value,s),atoms:t.atoms.map(a=>({...a,value:timesSign(a.value,s),raw:timesSign(a.raw,s)}))});
  }
  return out;
 }
 const sameRaw=(t,r)=>t.raw[0]===r[0]&&t.raw[1]===r[1]&&t.fraction===(r[1]!==1n);
 function validCommon(d,source){return d>0n&&d===lcm(source);}
 function unchangedOperands(atoms,source){
  if(atoms.length!==source.length)return false;
  const raw=atoms.map(x=>x.raw.join('/')+':'+x.fraction).sort();
  return raw.join(',')===source.map(x=>x.join('/')+':'+(x[1]!==1n)).sort().join(',');
 }
 // Full group must represent the exact original signed operands and a
 // single positive common denominator. Stage12: only LCM constitutes progress.
 // A genuine conversion with a larger common multiple is pending, not a miss.
 // Artificial expansion of an already-common or all-integer group is not
 // a new conversion; the normal format/nonProgress rules still apply.
 function convertedOperands(atoms,source){
  if(atoms.length!==source.length||source.length<2||!source.some(r=>r[1]>1n)||!multiset(atoms.map(x=>x.value),source))return false;
  const d=atoms[0].raw[1];return atoms.every(x=>x.fraction&&x.raw[1]===d)&&validCommon(d,source);
 }
 function nonLCMGroup(items,source){
  if(!distinct(source)||source.length<2||!source.some(r=>r[1]>1n)||!items.length)return false;
  const complete=items.length===1&&['group','numerator'].includes(items[0].style)||
   items.length===source.length&&items.every(t=>t.style==='atom');
  if(!complete)return false;
  const atoms=items.flatMap(t=>t.atoms),d=atoms[0]?.raw[1];
  return atoms.length===source.length&&d>lcm(source)&&
   atoms.every(x=>x.fraction&&x.raw[1]===d)&&
   multiset(atoms.map(x=>x.value),source)&&source.every(r=>d%r[1]===0n);
 }
 function compatibleComputed(atom,source){
  if(!same(atom.value,sum(source)))return false;
  if(source.length===1)return sameRaw(atom,source[0]);
  if(!atom.fraction)return atom.value[1]===1n;
  // Actual numerator calculation and subsequent reduction are preserved:
  // the denominator is the LCM or a divisor of it, not an arbitrary
  // expansion of a computed total or an all-integer group.
  return source.some(r=>r[1]>1n)&&atom.raw[1]>0n&&lcm(source)%atom.raw[1]===0n;
 }
 // Independently map the input to source terms and approved transformations.
 // At most four source terms, so a complete finite partition is inexpensive.
 function groupProof(items,source,priorDenominator=null){
  if(!items.length)return source.length===0?0:source.length>=2&&sum(source)[0]===0n?4:null;
  if(!source.length||items.length>source.length)return null;
  function go(i,remaining,highest){
   if(i===items.length)return remaining.length?null:highest;
   const t=items[i];let best=null;
   for(let mask=1;mask<(1<<remaining.length);mask++){
    const sub=[],rest=[];remaining.forEach((x,j)=>(mask>>j&1?sub:rest).push(x));
    let stage=null;
    if(t.style==='group'){
     if(sub.length>=2&&sub.length===source.length&&unchangedOperands(t.atoms,sub))stage=2;
     if(sub.length===source.length&&convertedOperands(t.atoms,sub)&&!unchangedOperands(t.atoms,sub))stage=3;
    }else if(t.style==='numerator'){
     if(sub.length===source.length&&convertedOperands(t.atoms,sub))stage=3;
    }else if(sub.length===1&&sameRaw(t.atoms[0],sub[0]))stage=0;
    else if(sub.length>1&&sub.length===source.length&&compatibleComputed(t.atoms[0],sub)&&
        (!priorDenominator||priorDenominator%t.atoms[0].raw[1]===0n))stage=4;
    if(stage===null)continue;
    const candidate=go(i+1,rest,Math.max(stage,highest));
    if(candidate!==null&&(best===null||candidate>best))best=candidate;
   }
   return best;
  }
  return go(0,source,0);
 }
 function allConverted(items,source){
  // Ungrouped converted fractions are a formally allowed stage3 form.
  if(items.length!==source.length||!items.every(t=>t.style==='atom'))return false;
  const atoms=items.map(t=>t.atoms[0]);
  return convertedOperands(atoms,source)&&!unchangedOperands(atoms,source);
 }
 function priorCommon(parts,k,ctx){
  const a=vals(parts,k),last=ctx.acceptedSteps?.at(-1);
  if(last)try{
   const prev=partsFor(linear.parseInput(last,ctx.question.variable),ctx.question.variable)?.filter(t=>t.kind===k);
   const atoms=prev?.flatMap(t=>t.atoms)||[];if(convertedOperands(atoms,a))return atoms[0].raw[1];
  }catch{/* canonical fallback */}
  return null;
 }
 const denominatorFor=(parts,k,ctx)=>priorCommon(parts,k,ctx)??lcm(vals(parts,k));
 function need4(parts,ctx){
  return ['M','N'].some(k=>{const a=vals(parts,k);if(a.length<2)return false;const d=denominatorFor(parts,k,ctx),v=sum(a);return d>1n&&(v[1]!==d||v[0]===0n);});
 }
 function nextNeeded(ctx,orig=original(ctx.question)){
  const reached=ctx.reachedStage||0;
  if(reached<1&&need1(orig))return 1;
  if(reached<2)return 2;
  if(reached<3&&need3(orig))return 3;
  if(reached<4&&need4(orig,ctx))return 4;
  return 'final';
 }
 function finalFormat(q,expr,p,ctx,orig){
  if(!p.length||p.some(t=>t.style!=='atom'))return false;
  const m=p.filter(t=>t.kind==='M'),n=p.filter(t=>t.kind==='N'),a=q.answer.coefficient,b=q.answer.constant;
  if(a[0]===0&&b[0]===0)return p.length===1&&p[0].kind==='N'&&expr.kind==='integer'&&expr.digits==='0';
  if(m.length!==(a[0]?1:0)||n.length!==(b[0]?1:0))return false;
  if(p.some(t=>!t.value[0]||t.explicitOne||t.atoms[0].internalSign||
      t.atoms[0].fraction&&(t.atoms[0].raw[1]===1n||!same(t.atoms[0].raw,t.value))))return false;
  let prior=orig;const last=ctx.acceptedSteps?.at(-1);
  if(last)try{prior=partsFor(linear.parseInput(last,q.variable),q.variable)||orig;}catch{/* guarded context */}
  return m.length===0||n.length===0||p[0].kind==='M'||prior[0].kind==='N';
 }
 function shape(ctx){
  const q=ctx.question,orig=original(q);let expr,value,p;
  try{expr=linear.parseInput(ctx.input,q.variable);value=linear.evaluateExact(expr,q.variable);p=partsFor(expr,q.variable);}
  catch{return{status:'format',stage:nextNeeded(ctx,orig)};}
  const equal=same(value.coefficient,q.answer.coefficient.map(BigInt))&&same(value.constant,q.answer.constant.map(BigInt));
  if(!p)return equal&&retainedSignForms(expr,q,orig)?{status:'step',stage:1}:{status:equal?'format':'math',stage:nextNeeded(ctx,orig)};
  const m=p.filter(t=>t.kind==='M'),n=p.filter(t=>t.kind==='N'),finalLike=p.every(t=>t.style==='atom')&&m.length<=1&&n.length<=1;
  const guessed=finalLike?'final':p.some(t=>t.style==='numerator')?3:p.some(t=>t.style==='group')?2:p.length<orig.length?4:1;
  if(!equal)return{status:'math',stage:guessed};
  if(finalLike&&finalFormat(q,expr,p,ctx,orig))return{status:'final',stage:5};
  // A complete but forbidden final spelling is never accepted as progress
  // except a genuine unreduced numerator result, specifically stage4.
  if(finalLike&&p.every(t=>same(t.atoms[0].raw,t.value)))return{status:'format',stage:'final'};
  if(finalLike&&p.some(t=>t.atoms[0].fraction&&t.atoms[0].raw[1]===1n&&!t.value[0]))return{status:'format',stage:'final'};
  const levels=[],pendingGroups=[],computed=[];
  for(const [k,items] of [['M',m],['N',n]]){
   const source=vals(orig,k);
   let level=groupProof(items,source,priorCommon(orig,k,ctx));
   if(allConverted(items,source))level=Math.max(level??0,3);
   if(level===null&&nonLCMGroup(items,source)){pendingGroups.push(k);level=3;}
   if(level===null)return{status:'format',stage:guessed};
   levels.push(level);
   computed.push(level===4?(items.length===0?{omitted:true}:
    items.length===1&&items[0].style==='atom'?{den:items[0].atoms[0].raw[1],fraction:items[0].atoms[0].fraction,explicitOne:items[0].explicitOne}:null):null);
  }
  const stage=Math.max(...levels);
  if(pendingGroups.length)return{status:'nonLCM',stage,levels,pendingGroups,computed};
  if(stage===0){
   if(need1(orig)&&separated(p))return{status:'step',stage:1};
   return{status:'format',stage:1};
  }
  return{status:'step',stage,levels,computed};
 }
 // Track same-stage reduction progress as well as coarse group stages:
 // a denominator already reduced, an integer already normalized, or a
 // cancelled group already omitted may not regress just because the other
 // group advances in the same submission.
 function sameStageDirection(prev,next){
  if(!prev||!next)return 0;
  if(prev.omitted)return next.omitted?0:-1;
  if(next.omitted)return 1;
  if(next.den!==prev.den)return prev.den%next.den===0n?1:-1;
  if(!prev.fraction&&next.fraction||!prev.explicitOne&&next.explicitOne)return -1;
  if(prev.fraction&&!next.fraction||prev.explicitOne&&!next.explicitOne)return 1;
  return 0;
 }
 // Build a whole-expression model of just the requested group(s); the
 // other group is copied from the last accepted input with sign intact.
 // With no prior accepted input, use its exact original signed operands.
 function pendingModel(ctx,target){
  const q=ctx.question,v=q.variable,orig=original(q),groups=String(target||'');
  let other={M:[],N:[]};
  const last=ctx.acceptedSteps?.at(-1);
  if(last)try{
   const pieces=top(linear.parseInput(last,v));
   for(let i=0;i<pieces.length;i++){
    const {raw,op}=pieces[i];
    let t=part(raw,v,i===0);
    // An accepted retained negative monomial is a valid source for the untouched group.
    if(!t){
     const retained=rawOriginAtom(raw,v);
     if(!retained)return null;
     t={kind:retained.kind};
    }
    // linear.label preserves raw operators and structure. For binary minus
    // use the sign separately rather than double-negating it.
    let txt=linear.label(raw);
    if(op==='-')txt='-'+txt;
    other[t.kind].push(txt);
   }
  }catch{return null;}
  else for(const k of ['M','N'])other[k]=vals(orig,k).map(r=>charRat(r,k==='M'?v:''));
  const out=[];
  for(const k of ['M','N']){
   const a=vals(orig,k),letter=k==='M'?v:'';
   if(!groups.includes(k)){out.push(...other[k]);continue;}
   if(a.length<2||!distinct(a))return null;
   const d=lcm(a);
   for(const r of a)out.push((r[0]<0n?'-':'')+'('+abs(r[0]*(d/r[1]))+')/('+d+')'+letter);
  }
  return combine(out)||null;
 }
 function judgeInput(ctx){
  if(typeof ctx.input!=='string'||!ctx.input.trim())return{result:'ignored',stage:null,reason:'empty'};
  const q=ctx.question;if(q.type!=='linear'||!['x','a','y','b'].includes(q.variable)||!linear.validateQuestion(q))return{result:'incorrect',stage:null,reason:'invalidQuestion'};
  const f=shape(ctx),reached=ctx.reachedStage||0,force=ctx.mode==='practice'?ctx.forceTarget:null,required=false;
  const wrong=reason=>({result:'incorrect',stage:null,reason}),pending=(reason='requiredStep')=>({result:'pending',stage:null,reason});
  if(f.status==='format')return wrong('format');if(f.status==='math')return wrong('mathMismatch');
  const groups=ctx.mode==='practice'&&ctx.pendingSupportRequired===true?String(ctx.pendingSupportTarget||''):'';
  if(f.status==='step'||f.status==='nonLCM'){
   if(required&&f.stage>1)return pending();
   if(force==='final'||f.stage<reached)return wrong('nonProgress');
   // The latest accepted whole-expression input is authoritative; a group
   // can catch up at an equal named stage but never lose prior work.
   let caughtUp=false,previousLevels=null;
   const last=ctx.acceptedSteps?.at(-1);
   if(last&&f.levels){
    const previous=shape({...ctx,input:last,acceptedSteps:ctx.acceptedSteps.slice(0,-1)});
    if(previous.levels){
     previousLevels=previous.levels.map((level,i)=>previous.pendingGroups?.includes(['M','N'][i])?3-1:level);
     if(f.levels.some((level,i)=>level<previousLevels[i]))return wrong('nonProgress');
     const sameStage=f.levels.map((level,i)=>level===previousLevels[i]?sameStageDirection(previous.computed?.[i],f.computed?.[i]):0);
     if(sameStage.includes(-1))return wrong('nonProgress');
     caughtUp=f.levels.some((level,i)=>level>previousLevels[i])||sameStage.includes(1);
     if(f.pendingGroups?.some(k=>previousLevels[['M','N'].indexOf(k)]>=3))return wrong('nonProgress');
    }
   }
   if(f.status==='nonLCM'){
    // Earlier forced/mandatory stage takes precedence over new support.
    if(Number.isInteger(force)&&force<3)return pending();
    return pending('nonLeastCommonDenominator');
   }
   if(f.stage===reached&&!caughtUp)return wrong('nonProgress');
   let result={result:'intermediate',stage:f.stage};
   // An explicit required stage in a newly progressing group remains
   // acceptable even if the other group already demonstrates a later step.
   if(Number.isInteger(force)&&f.stage>force){
    if(!f.levels?.some((level,i)=>level===force&&(!previousLevels||previousLevels[i]<level)))return pending();
    result.answerStage=force;
   }
   if(ctx.mode==='practice'&&ctx.pendingSupportRequired===true){
    if(!groups)return pending();
    const indexes=['M','N'],done=[],remaining=[];
    for(const k of groups){
     const i=indexes.indexOf(k);if(i<0)return pending();
     const level=f.levels?.[i]??0;
     if(level>3)return pending(); // do not skip the requested conversion
     if(level===3)done.push(k);else remaining.push(k);
    }
    if(done.length){
     if(!remaining.length)result.pendingSupportAccepted=true;
     else{
      const target=remaining.join('');
      const nextModel=pendingModel({...ctx,acceptedSteps:[...(ctx.acceptedSteps||[]),ctx.input]},target);
      if(!nextModel)return pending();
      result.pendingSupportRemaining=target;
      result.pendingSupportRemainingModel=nextModel;
     }
    }
   }
   return result;
  }
  if(required||Number.isInteger(force)&&reached<force||ctx.mode==='practice'&&ctx.pendingSupportRequired===true)return pending();
  return{result:'correct',stage:5};
 }
 function getPendingSupport(ctx){
  if(ctx.mode!=='practice'||ctx.pendingSupportReason!=='nonLeastCommonDenominator'||ctx.forceTarget==='final'||
   Number.isInteger(ctx.forceTarget)&&ctx.forceTarget<3)return null;
  const f=shape(ctx);
  if(f.status!=='nonLCM'||false)return null;
  // The shared attempt invokes this provider only after a nonLCM verdict.
  // Keep it a pure presentation lookup rather than recursively judging.
  const last=ctx.acceptedSteps?.at(-1);
  if(last){const prev=shape({...ctx,input:last,acceptedSteps:ctx.acceptedSteps.slice(0,-1)});
   if(prev.levels&&(f.levels.some((level,i)=>level<prev.levels[i]||
      level===prev.levels[i]&&sameStageDirection(prev.computed?.[i],f.computed?.[i])<0)||
      f.pendingGroups.some(k=>prev.levels[['M','N'].indexOf(k)]>=3)))return null;
  }
  const target=f.pendingGroups.join(''),q=ctx.question,orig=original(q),model=pendingModel(ctx,target);
  if(!model)return null;
  const labels=f.pendingGroups.map(k=>{
   const ds=[...new Set(vals(orig,k).map(r=>r[1].toString()))];
   return (k==='M'?'文字項':'定数項')+'の分母'+ds.join('・');
  });
  return {reason:'nonLeastCommonDenominator',target,stage:3,model,hint:labels.join('、')+'の最小公倍数をそれぞれ考えよう。'};
 }
 function finalLabel(q){
  const a=q.answer.coefficient.map(BigInt),b=q.answer.constant.map(BigInt);
  return combine([a[0]?charRat(a,q.variable):'',b[0]?charRat(b):''].filter(Boolean))||'0';
 }
 function signedScalars(xs){return combine(xs.map(r=>charRat(r)));}
 function model(ctx,target){
  const q=ctx.question,orig=original(q),v=q.variable;
  if(target===1)return combine(['M','N'].flatMap(k=>vals(orig,k).map(r=>charRat(r,k==='M'?v:''))));
  if(target==='final')return finalLabel(q);
  return combine(['M','N'].flatMap(k=>{
   const a=vals(orig,k),letter=k==='M'?v:'';
   if(!a.length)return[];
   if(a.length===1)return[charRat(a[0],letter)];
   if(target===2)return['('+signedScalars(a)+')'+letter];
   let d=lcm(a);
   if(target===3){
    if(d===1n)return['('+signedScalars(a)+')'+letter];
    return['('+combine(a.map(r=>String(r[0]*(d/r[1]))))+')/('+d+')'+letter];
   }
   d=denominatorFor(orig,k,ctx);
   const n=a.reduce((x,r)=>x+r[0]*(d/r[1]),0n);
   if(d===1n)return n===0n?[]:[charRat([n,1n],letter)];
   // Keep unreduced numerator and denominator as a genuine stage4 witness.
   return[(n<0n?'-':'')+'('+abs(n)+')/('+d+')'+letter];
  }));
 }
 function hint(stage){
  return ({1:'同類項を集めよう。項の符号も一緒に移動しよう。',2:'文字項の係数と定数項をそれぞれまとめよう。',3:'整数は分数に直し、分母の最小公倍数を考えて通分しよう。',4:'共通の分母はそのままにして、分子を計算しよう。',final:'分子・分母に共通する約数がないか確認し、標準の形に整理しよう。'})[stage]||'式を整理しよう。';
 }
 return Object.freeze({judgeInput,getPendingSupport,
  getInitialStage(ctx){return need1(original(ctx.question))?0:1;},
  getIncorrectStage(ctx){if(ctx.forceTarget!=null)return ctx.forceTarget;if(ctx.mode==='practice'&&ctx.pendingSupportRequired===true)return 3;const f=shape(ctx);return f.stage==='final'?'final':typeof f.stage==='number'&&f.stage>(ctx.reachedStage||0)?f.stage:nextNeeded(ctx);},
  getForcedStage(ctx){return ctx.mode==='exam'?'final':ctx.pendingSupportRequired===true?3:nextNeeded(ctx);},
  getNormalHint(ctx){return ctx.mode==='exam'||!ctx.materialIncorrectCount?null:hint(nextNeeded(ctx));},
  getForcedHint(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:hint(ctx.forceTarget);},
  getOperationHint(ctx){return ctx.mode==='exam'?null:'途中式または答えを入力しよう。';},
  getForcedModel(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:ctx.pendingSupportRequired===true&&ctx.forceTarget===3?pendingModel(ctx,ctx.pendingSupportTarget):model(ctx,ctx.forceTarget);}
 });
}
if(typeof module==='object'&&module.exports)module.exports=make122102Judgment;

const gen=make122102Generator(engine,linear);
const validation=make122102Validator();
const judgment=make122102Judgment(linear);
const adapter=Object.freeze({...gen,...validation,...judgment});
if(!engine.metadataValid(adapter.metadata))throw new Error("122102 invalid metadata");
if(typeof module==="object"&&module.exports)module.exports=adapter;else root.MathLabMaterial=adapter;
})(globalThis);
