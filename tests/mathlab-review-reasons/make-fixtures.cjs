'use strict';
// Independent expectations. Neither HTML nor product classifier is loaded.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ids=['112101','112102','112103','112104','112201','112202','112203','112204','122101','122102','122103','122201','122202','122203','122301'];
const materialPhaseCount={112101:2,112102:2,112103:2,112104:2,112201:2,112202:3,112203:2,112204:2,122101:3,122102:3,122103:3,122201:3,122202:3,122203:2,122301:2};
assert.equal(Object.values(materialPhaseCount).reduce((a,b)=>a+b,0),36);
const judge=(value,result='incorrect',stage=null)=>({kind:'judge',value,result,stage});
const W=v=>judge(v),I=v=>judge(v,'intermediate',1),C=v=>judge(v,'correct',3),P=v=>judge(v,'pending'),G=v=>judge(v,'ignored');
const T=v=>({kind:'rowTimeout',value:v,result:'rowTimeout',stage:null}),U=v=>({kind:'unsubmittedAtTimeUp',value:v,result:'unsubmitted',stage:null});
const rows=(...values)=>values.map((value,i)=>({value,result:'incorrect',index:i}));
const fixtures=[];
for(const material of ids){
 const patterns=[
  ['single-wrong',[W('-6-')],['-6-'],[]],
  ['same-3-old',[W('4'),W('4'),W('4')],['4'],[]],
  ['nonconsecutive-same',[W('4'),W('3'),W('4')],['4','3'],[]],
  ['intermediate-to-wrong',[I('4'),W('3'),W('4')],['3','4'],[]],
  ['wrong-to-correct',[W('4'),W('3'),C('4')],['4','3'],[]],
  ['equivalent-different',[W('4'),W('+4'),W('(4)'),W('2+2')],['4','+4','(4)','2+2'],[]],
  ['correct-only',[C('9876543')],[],[]],
  ['intermediate-only',[I('8765432')],[],[]],
  ['mixed',[P('111111'),G(''),W('(3+2'),I('8765432'),W('-6-'),T('3'),U('7654321')],['(3+2','-6-'],['pending','ignored','rowTimeout','unsubmitted']],
  ['empty-timeout',[G(''),T(''),U('6543210')],[],['ignored','rowTimeout','unsubmitted']]
 ];
 for(const [name,events,expectedWrong,expectedNeutral]of patterns){
  fixtures.push({material,name,kind:'projection',events,expectedWrong,expectedNeutral,expectedSelected:expectedWrong[0]??null,expectNoNewAnswer:true});
 }
}
// Handwritten normalization pairs match the existing display distinctions;
// mathematical equality alone is intentionally not an identity.
fixtures.push(...[
 ['unicode-minus',[W('−6'),W('-6')],['−6']],
 ['multiplication-glyph',[W('2*2'),W('2×2')],['2*2']],
 ['fraction-serialization',[W('(1)/(2)'),W('1/2'),W('1/(2)'),W('(2)/(4)')],['(1)/(2)','(2)/(4)']],
 ['first-W-not-earliest-event',[I('4'),I('3'),W('7'),W('4'),W('3')],['7','4','3']],
 ['different-event-kind-same-expression',[I('4'),P('4'),T('4'),W('4')],['4'],['pending','rowTimeout']],
 ['repeated-neutral-events',[G(''),G(''),T('1'),T('2'),P('4'),P('4')],[],['ignored','ignored','rowTimeout','rowTimeout','pending','pending']],
 ['same-incorrect-with-known-conflict',[{...W('4'),reason:'format'},{...W('4'),reason:'mathMismatch'}],['4']]
 ].map(([name,events,expectedWrong,expectedNeutral=[]])=>({material:'122301',name,kind:'projection',events,expectedWrong,expectedNeutral,expectedSelected:expectedWrong[0]??null,expectNoNewAnswer:true})));
const phases=[];
for(const material of ids){
 const count=materialPhaseCount[material];
 for(const phase of count===3?['early','middle','late']:['early','late']){
  const q=material.startsWith('122')?{type:'linear',variable:'x',answer:{variable:'x',coefficient:[-5,1],constant:[0,1]}}:{answer:[-5,1]};
  const before=structuredClone(q);
  // Actual wrong sign or coefficient may be mathematically equivalent after
  // one edit. Reason output cannot depend on target answer.
  phases.push({material,phase,expected:'generic',event:W(material.startsWith('122')?'5x':'5'),question:q,alternateQuestion:{...before,answer:material.startsWith('122')?{variable:'x',coefficient:[19,1],constant:[11,1]}:[37,2]}});
 }
}
const boundary=[
 // At least three positives and negatives for each safe structural category.
 ...['-6-','3+','(1)/(2)+'].map(v=>({name:'incomplete',event:W(v),expected:['incompleteExpression']})),
 ...['(3+2','3+2)','((4)'].map(v=>({name:'parentheses',event:W(v),expected:['unbalancedParenthesis']})),
 ...['3/0','(3)/(0)','(2+1)/(0)'].map(v=>({name:'zeroDenominator',event:W(v),expected:['zeroDenominator']})),
 ...['3÷0','2÷(0)','(4+1)÷0'].map(v=>({name:'zeroDivisor',event:W(v),expected:['zeroDivisor']})),
 ...['5=2','2@3','2$3'].map(v=>({name:'illegalInputSymbol',event:W(v),expected:['illegalInputSymbol']})),
 ...['y','2a+1','b/2'].map(v=>({name:'wrongVariable',event:W(v),expected:['variableMismatch']})),
 ...['x×x','x/x','1/x'].map(v=>({name:'unsupportedExpression',event:W(v),expected:['unsupportedExpression']})),
 ...['4','5','-6','0','+1','-1','2/4','3/1','1x','0x+2','3+2x','-(-3x)','(2x+3)/4','(-3)/4'].map(v=>({name:'unknown',event:W(v),expected:['fallback']})),
 ...['0/3','(0)/(3)','0÷3','3÷2','(3)/(2)','3-2','3+(-2)','3×(-2)'].map(v=>({name:'notZeroOrIncomplete',event:W(v),expected:['fallback']})),
 ...['',' ','4','-6-','3/0','y'].flatMap(v=>[I(v),C(v),P(v),G(v),T(v)].map(event=>({name:'nonIncorrect',event,expected:[]}))),
 {name:'multiple',event:W('y/0'),expected:['variableMismatch','zeroDenominator']},
 {name:'illegalPlusWrongLetter',event:W('abc!'),expected:['illegalInputSymbol','variableMismatch']},
 {name:'sameMalformedAllFacts',event:W('y/0-'),expectedAtLeast:['incompleteExpression','variableMismatch']},
 {name:'unknownReason',event:{...W('4'),reason:'future: SECRET ANSWER'},expected:['fallback']},
 {name:'maliciousReason',event:{...W('4'),reason:'<img src=x onerror=alert(1)>'},expected:['fallback']},
 {name:'ambiguousWhitespace',event:W('1 2'),expected:['fallback']},
 {name:'emptyIncorrectHistorical',event:W(''),expected:['fallback']}
].map((x,i)=>({...x,index:i+1,material:'122301',variable:'x',phase:'late'}));
assert.equal(fixtures.length,157);assert.equal(phases.length,36);
const output={meta:{plan:'V01–V08',source:'独立手書き期待値・正式実装後検証用',mainPublished:ids.slice(0,8),development:ids.slice(8)},fixtures,phases,boundary};
fs.writeFileSync(path.join(__dirname,'fixtures.json'),JSON.stringify(output,null,2));console.log({histories:fixtures.length,phases:phases.length,boundaries:boundary.length});
