/* MathLAB: post-examination review projection only.
 * Read-only structural facts from a recorded incorrect input.
 * No answer value, expected expression, grading adapter, or storage API. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MathLabReviewReasons=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';

 const RULES=Object.freeze([
  Object.freeze(['incompleteExpression','式未完成','式が途中で終わっています。']),
  Object.freeze(['unbalancedParenthesis','かっこ不整合','かっこの対応が合っていません。']),
  Object.freeze(['illegalInputSymbol','入力形式','使用できない文字や記号が入力されています。']),
  Object.freeze(['variableMismatch','文字の表記','問題で指定された文字と異なる文字が入力されています。']),
  Object.freeze(['zeroDenominator','分母が0','分母が0になっています。']),
  Object.freeze(['zeroDivisor','0で除算','0で割る式になっています。']),
  Object.freeze(['unsupportedExpression','式の構造','この教材で扱う式の構造ではありません。'])
 ]);
 const MAX_TEXT=4096,MAX_TOKENS=256,MAX_DEPTH=64,MAX_DIGITS=128,MAX_BITS=8192;
 const genericAdvice='入力した式を見直そう。';
 function fromCodes(codes){
  const selected=RULES.filter(([code])=>codes.has(code));
  return {
   shortLabel:selected.length?selected[0][1]+(selected.length>1?' 他':''):'不正解',
   facts:selected.length?selected.map(x=>x[2]):['不正解'],
   advice:selected[0]?.[0]==='incompleteExpression'?'入力内容を確認しよう。':genericAdvice,
   codes:selected.map(x=>x[0])
  };
 }
 const fallback=()=>fromCodes(new Set());
 // Preserve the learner's input untouched. Normalization applies only to
 // recognizing the historically supported serialized mathematical symbols,
 // not to constructing a corrected expression.
 function recognizable(text){
  return text.replace(/[０-９Ａ-Ｚａ-ｚ＋－＊／（）．]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0))
   .replace(/−/g,'-').replace(/[×✕]/g,'*');
 }
 function parentheses(text){
  let depth=0,invalid=false;
  for(const c of text){
   if(c==='(')depth++;
   else if(c===')'){depth--;if(depth<0)invalid=true;}
  }
  return invalid||depth!==0;
 }
 function incomplete(text){
  // A terminal operator or a wholly missing parenthesized operand is an
  // observable incomplete input, not a guess about the correct next step.
  return /[+\-*/÷]$/.test(text)||/\d\.$/.test(text)||/\(\s*\)/.test(text)||/\($/.test(text);
 }
 // Narrow independent parser for structural facts only. It does not
 // implement educational grading or expected-answer matching. A parse
 // failure cannot prove any denominator or linear-structure diagnosis.
 function parse(text){
  const tokens=[];let offset=0;
  while(offset<text.length){
   const c=text[offset];
   if(/\s/.test(c)){offset++;continue;}
   const num=text.slice(offset).match(/^\d+(?:\.\d+)?/);
   if(num){
    if(num[0].replace('.','').length>MAX_DIGITS)throw Error('bound');
    tokens.push({k:'number',v:num[0]});offset+=num[0].length;
   }else if(/[A-Za-z]/.test(c)){tokens.push({k:'letter',v:c});offset++;}
   else if('+-*/÷()'.includes(c)){tokens.push({k:'symbol',v:c});offset++;}
   else throw Error('syntax');
   if(tokens.length>MAX_TOKENS)throw Error('bound');
  }
  let i=0,depth=0;
  const peek=()=>tokens[i],is=s=>peek()?.k==='symbol'&&peek().v===s,eat=s=>is(s)?(++i,true):false;
  const node=(o,a,b)=>({k:'binary',o,a,b});
  const unwrap=n=>n.k==='group'?n.a:n;
  function nested(fn){if(++depth>MAX_DEPTH)throw Error('bound');try{return fn();}finally{depth--;}}
  function atom(){
   const t=peek();
   if(!t)throw Error('operand');
   if(eat('(')){const a=nested(sum);if(!eat(')'))throw Error('parenthesis');return{k:'group',a};}
   ++i;
   if(t.k==='number'||t.k==='letter')return t;
   throw Error('operand');
  }
  function signedAtom(){
   if(is('+')||is('-')){const o=tokens[i++].v;return{k:'unary',o,a:nested(signedAtom)};}
   return atom();
  }
  function fraction(){
   let a=atom();
   // '/' is the historical fraction serializer; '÷' remains explicit
   // division. Strip exactly the outer serializer group, not its contents.
   while(eat('/'))a=node('/',unwrap(a),unwrap(signedAtom()));
   return a;
  }
  function factor(){
   if(is('+')||is('-')){const o=tokens[i++].v;return{k:'unary',o,a:nested(factor)};}
   return fraction();
  }
  function term(){
   let a=factor();
   while(i<tokens.length){
    if(is('*')||is('÷')){const o=tokens[i++].v;a=node(o,a,factor());continue;}
    const t=peek();
    if(t.k==='letter'||t.k==='number'||is('(')){
     if(t.k==='number'&&a.k==='number')throw Error('adjacent numbers');
     a=node('*',a,factor());continue;
    }
    break;
   }
   return a;
  }
  function sum(){
   let a=term();
   while(is('+')||is('-')){const o=tokens[i++].v;a=node(o,a,term());}
   return a;
  }
  const tree=sum();
  if(i!==tokens.length)throw Error('unconsumed input');
  return tree;
 }
 const abs=n=>n<0n?-n:n;
 function gcd(a,b){a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;}
 function rational(n,d=1n){
  if(d===0n)return null;
  if(d<0n){n=-n;d=-d;}
  if(abs(n).toString(2).length>MAX_BITS||d.toString(2).length>MAX_BITS)throw Error('bound');
  const g=gcd(n,d);return[n/g,d/g];
 }
 function exactLiteral(s){
  const [a,b]=s.split('.');
  return b===undefined?rational(BigInt(a)):rational(BigInt(a+b),10n**BigInt(b.length));
 }
 function exactConstant(o,a,b){
  if(a===null||b===null)return null;
  if(o==='+')return rational(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
  if(o==='-')return rational(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
  if(o==='*')return rational(a[0]*b[0],a[1]*b[1]);
  return rational(a[0]*b[1],a[1]*b[0]);
 }
 function structural(tree,linear,found){
  // Evaluate only a divisor subtree when needed to prove division by zero.
  // Never calculate or compare the full submitted answer, and never evaluate
  // a variable-bearing divisor. x-x still structurally contains a letter.
  function constantValue(n,depth=0){
   if(depth>MAX_TOKENS)throw Error('bound');
   if(n.k==='number')return exactLiteral(n.v);
   if(n.k==='letter')return null;
   if(n.k==='group'||n.k==='unary'){
    const a=constantValue(n.a,depth+1);
    return n.k==='unary'&&n.o==='-'&&a!==null?[-a[0],a[1]]:a;
   }
   return exactConstant(n.o,constantValue(n.a,depth+1),constantValue(n.b,depth+1));
  }
  function visit(n,depth=0){
   if(depth>MAX_TOKENS)throw Error('bound');
   if(n.k==='number')return false;
   if(n.k==='letter')return true;
   if(n.k==='group'||n.k==='unary')return visit(n.a,depth+1);
   const a=visit(n.a,depth+1),b=visit(n.b,depth+1),division=n.o==='/'||n.o==='÷';
   if(division&&!b){
    try{
     const d=constantValue(n.b);
     if(d!==null&&d[0]===0n)found.add(n.o==='/'?'zeroDenominator':'zeroDivisor');
    }catch{/* no proof for an oversized or undefined divisor */}
   }
   if(linear&&(division&&b||n.o==='*'&&a&&b))found.add('unsupportedExpression');
   return a||b;
  }
  visit(tree);
 }
 // Contract: a saved review event with kind:'judge', result:'incorrect'
 // and the original value. Context contains only the validated historical
 // question's type and (for a linear question) designated variable.
 // Unknown type is deliberately a generic fallback. Neither generation
 // version nor current material judgment can supply missing old facts.
 function classify(event,context={}){
  try{
   if(!event||event.kind!=='judge'||event.result!=='incorrect')return null;
   const raw=event.value,qtype=context?.questionType;
   if(typeof raw!=='string'||!raw.trim()||raw.length>MAX_TEXT||!['numeric','linear'].includes(qtype))return fallback();
   const designated=qtype==='linear'?context?.variable:null,linear=qtype==='linear'&&typeof designated==='string'&&/^[a-z]$/.test(designated);
   const s=recognizable(raw.trim()),found=new Set();
   if(incomplete(s))found.add('incompleteExpression');
   if(parentheses(s))found.add('unbalancedParenthesis');
   const allowed=qtype==='numeric'?/^[0-9+\-*/÷.()\s]+$/:/^[0-9A-Za-z+\-*/÷.()\s]+$/;
   if(!allowed.test(s))found.add('illegalInputSymbol');
   if(linear&&[...s].some(c=>/[A-Za-z]/.test(c)&&c!==designated))found.add('variableMismatch');
   if(!found.has('illegalInputSymbol')&&!found.has('incompleteExpression')&&!found.has('unbalancedParenthesis')){
    // Parse failure is not itself a proved reason. Keep already established
    // independent facts (e.g. designated-letter mismatch) safely.
    try{
     const facts=new Set();
     structural(parse(s),linear,facts);
     for(const code of facts)found.add(code);
    }catch{/* bounded/unknown syntax: no structural facts */}
   }
   return fromCodes(found);
  }catch{
   // For a confirmed incorrect event, exceptions never surface arbitrary
   // strings or alter the historical result. Otherwise no reason exists.
   try{return event?.kind==='judge'&&event?.result==='incorrect'?fallback():null;}catch{return null;}
  }
 }
 // View-only combination of classifications already produced for the SAME
 // erroneous display row. The caller must not mix different rows/questions.
 // Only known codes are read; arbitrary text fields are never copied.
 function merge(results){
  try{
   if(!Array.isArray(results))return null;
   if(results.length>128)return fallback();
   const known=new Set();let any=false;
   for(const result of results){
    if(!result||typeof result!=='object')continue;
    any=true;
    if(!Array.isArray(result.codes)||result.codes.length>RULES.length)continue;
    for(const code of result.codes){if(typeof code==='string'&&RULES.some(x=>x[0]===code))known.add(code);}
   }
   return any?fromCodes(known):null;
  }catch{return fallback();}
 }
 return Object.freeze({classify,merge});
});
