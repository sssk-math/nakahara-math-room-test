// Extracted verbatim from main 7de5659b, mathlab.html blob d05d8747.

const isPlainObject=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
export function makeValidator(adapter){
 const getMaterialAdapter=()=>adapter;
function validateGeneratedQuestions(generated,count,exam=false,expectedRoundNumber=null){
 const adapter=getMaterialAdapter();
 if(!adapter||!isPlainObject(generated)||!isPlainObject(generated.questions)||!Array.isArray(generated.questionOrder)||generated.questionOrder.length!==count||Object.keys(generated.questions).length!==count||new Set(generated.questionOrder).size!==count)throw Error('問題データの構成が正しくありません。');
 if(!exam&&(!adapter.isCompatibleRound(generated)||generated.roundNumber!==expectedRoundNumber))throw Error('ステージの生成識別情報が不正です。');
 const keys=generated.questionOrder.map(id=>{
   if(typeof id!=='string'||!id||!Object.prototype.hasOwnProperty.call(generated.questions,id)||!isPlainObject(generated.questions[id]))throw Error('問題データが不足しています。');
   const q=generated.questions[id],label=adapter.getQuestionLabel(q),key=adapter.getQuestionIdentity(q);
   const validAnswer=typeof q.answer==='number'?Number.isFinite(q.answer):typeof q.answer==='string'&&q.answer.trim().length>0;
   if(adapter.validateQuestion?adapter.validateQuestion(q)!==true:!validAnswer)throw Error('問題の解答情報が不正です。');
   if(typeof label!=='string'||!label.trim()||typeof key!=='string'||!key.trim())throw Error('問題データ・識別情報が不正です。');
   return key;
 });
 if(exam&&new Set(keys).size!==count)throw Error('検定の問題が重複しています。');
 return keys;
}

 return validateGeneratedQuestions;
}
