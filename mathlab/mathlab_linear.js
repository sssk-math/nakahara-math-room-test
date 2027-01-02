/* MathLAB linear expression transport and exact arithmetic.
 * Common technical layer only: no material-specific permitted forms or judgement. */
(function(root){
"use strict";
const plain=x=>x!==null&&typeof x==="object"&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const own=(x,k)=>Object.hasOwn(x,k);
const boolKeys=(x,required,optional=[])=>plain(x)&&required.every(k=>own(x,k))&&Object.keys(x).every(k=>required.includes(k)||optional.includes(k));
const positive=x=>Number.isSafeInteger(x)&&x>0;
const variableName=x=>typeof x==="string"&&/^[a-z]$/.test(x);
const digits=x=>typeof x==="string"&&/^[0-9]+$/.test(x);
// Transport hard limits are defensive only. UI input and exercise mathematical
// limits remain the existing common UI limit and the material's specification.
const MAX_NODES=1024,MAX_TEXT=4096,MAX_DEPTH=256,MAX_JSON_NODES=8192;
const chars=x=>({type:"char",value:x});
function fail(message){throw new TypeError(message)}
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a}
function rational(a,b=1n){if(b===0n)fail("zero divisor");if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]}
function plus(a,b){return rational(a[0]*b[1]+a[1]*b[0],a[1]*b[1])}
function negative(a){return[-a[0],a[1]]}
function times(a,b){return rational(a[0]*b[0],a[1]*b[1])}
function over(a,b){return rational(a[0]*b[1],a[1]*b[0])}
function same(a,b){return a[0]===b[0]&&a[1]===b[1]}
function validRational(a){return Array.isArray(a)&&a.length===2&&own(a,0)&&own(a,1)&&a.every(Number.isSafeInteger)&&a[1]>0&&gcd(BigInt(a[0]),BigInt(a[1]))===1n}
function safeRat(a){const out=a.map(Number);if(!out.every(Number.isSafeInteger))fail("unrepresentable rational");return out}
function validateJson(x){
 let n=0;const active=new Set();
 function walk(y,depth){
  if(++n>MAX_JSON_NODES||depth>MAX_DEPTH)return false;
  if(y===null||typeof y==="boolean"||typeof y==="string")return typeof y!=="string"||y.length<=MAX_TEXT;
  if(typeof y==="number")return Number.isFinite(y);
  if((!plain(y)&&!Array.isArray(y))||active.has(y))return false;
  if(Array.isArray(y)&&(y.length>MAX_JSON_NODES||!Array.from({length:y.length},(_,i)=>own(y,i)).every(Boolean)))return false;
  active.add(y);const ok=Object.values(y).every(z=>walk(z,depth+1));active.delete(y);return ok;
 }
 return walk(x,0);
}
function assertExpression(expr,variable){
 const active=new Set();let nodes=0,textLength=0;
 function walk(x,depth){
  if(depth>MAX_DEPTH||++nodes>MAX_NODES||!plain(x)||active.has(x))fail("expression structure");
  active.add(x);const next=y=>walk(y,depth+1);
  const count=s=>{textLength+=s.length;if(textLength>MAX_TEXT)fail("expression size")};
  switch(x.kind){
   case"integer":if(!boolKeys(x,["kind","digits"])||!digits(x.digits))fail("integer");count(x.digits);break;
   case"decimal":if(!boolKeys(x,["kind","whole","fractional"])||!digits(x.whole)||!digits(x.fractional))fail("decimal");count(x.whole);count(x.fractional);break;
   case"variable":if(!boolKeys(x,["kind","name"])||!variableName(x.name)||(variable!==undefined&&x.name!==variable))fail("variable");count(x.name);break;
   case"unary":if(!boolKeys(x,["kind","op","child"])||!["+","-"].includes(x.op))fail("unary");next(x.child);break;
   case"group":if(!boolKeys(x,["kind","child"]))fail("group");next(x.child);break;
   case"fraction":if(!boolKeys(x,["kind","numerator","denominator"]))fail("fraction");next(x.numerator);next(x.denominator);break;
   case"binary":if(!boolKeys(x,["kind","op","left","right"],["multiplicationStyle"])||!["+","-","*","/"].includes(x.op)||(own(x,"multiplicationStyle")&&(x.op!=="*"||!["explicit","implicit"].includes(x.multiplicationStyle))))fail("binary");next(x.left);next(x.right);break;
   default:fail("unknown expression node");
  }
  active.delete(x);
 }
 walk(expr,0);
}
function validateExpression(expr,variable){try{if(variable!==undefined&&!variableName(variable))return false;assertExpression(expr,variable);return true}catch{return false}}
// Separate raw structural representation from normalized rational value. Even a
// canceled letter still counts structurally: a variable-containing divisor and
// products of two variable-containing expressions are not linear input.
function evaluateExact(expr,variable){
 if(!variableName(variable))fail("variable");
 assertExpression(expr,variable);
 const z=rational(0n),scalar=c=>({a:z,b:c,hasVariable:false});
 function op(o,x,y){
  const hasVariable=x.hasVariable||y.hasVariable;
  if(o==="+")return{a:plus(x.a,y.a),b:plus(x.b,y.b),hasVariable};
  if(o==="-")return{a:plus(x.a,negative(y.a)),b:plus(x.b,negative(y.b)),hasVariable};
  if(o==="*"){
   if(x.hasVariable&&y.hasVariable)fail("nonlinear product");
   return{a:plus(times(x.a,y.b),times(x.b,y.a)),b:times(x.b,y.b),hasVariable};
  }
  if(o==="/"){
   if(y.hasVariable)fail("variable denominator");
   return{a:over(x.a,y.b),b:over(x.b,y.b),hasVariable};
  }
  fail("operator");
 }
 function visit(x){
  switch(x.kind){
   case"integer":return scalar(rational(BigInt(x.digits)));
   case"decimal":return scalar(rational(BigInt(x.whole+x.fractional),10n**BigInt(x.fractional.length)));
   case"variable":return{a:rational(1n),b:z,hasVariable:true};
   case"group":return visit(x.child);
   case"unary":{const y=visit(x.child);return x.op==="-"?{a:negative(y.a),b:negative(y.b),hasVariable:y.hasVariable}:y}
   case"fraction":return op("/",visit(x.numerator),visit(x.denominator));
   case"binary":return op(x.op,visit(x.left),visit(x.right));
  }
 }
 const result=visit(expr);
 return {variable,coefficient:result.a,constant:result.b};
}
function evaluate(expr,variable){
 const v=evaluateExact(expr,variable);
 return{variable,coefficient:safeRat(v.coefficient),constant:safeRat(v.constant)};
}
function validateStructure(q){
 try{
  return boolKeys(q,["type","number","id","variable","expression","answer","attrs"],["label","stepHints"])&&
  q.type==="linear"&&positive(q.number)&&typeof q.id==="string"&&/^(0|[1-9][0-9]*)$/.test(q.id)&&
  variableName(q.variable)&&validateExpression(q.expression,q.variable)&&
  boolKeys(q.answer,["variable","coefficient","constant"])&&q.answer.variable===q.variable&&
  validRational(q.answer.coefficient)&&validRational(q.answer.constant)&&plain(q.attrs)&&validateJson(q.attrs)&&
  (!own(q,"label")||typeof q.label==="string"&&q.label.length<=MAX_TEXT)&&
  (!own(q,"stepHints")||validateJson(q.stepHints));
 }catch{return false}
}
function validateQuestion(q){
 try{
  if(!validateStructure(q))return false;
  const x=evaluateExact(q.expression,q.variable);
  return same(x.coefficient,q.answer.coefficient.map(BigInt))&&same(x.constant,q.answer.constant.map(BigInt));
 }catch{return false}
}
// UI serializes actual fractions as (num)/(den); / in serialized input denotes
// a fraction node while the actual division character is ÷. Exactly one
// artificial wrapping group per operand is removed; nested groups remain raw.
function parseInput(text,variable){
 if(typeof text!=="string"||text.length>MAX_TEXT||!variableName(variable)||!text.trim())fail("input");
 const tokens=[];let offset=0;
 while(offset<text.length){
  const ch=text[offset];
  if(/\s/.test(ch)){offset++;continue}
  const rest=text.slice(offset), n=rest.match(/^\d+(?:\.\d+)?/);
  if(n){tokens.push({kind:n[0].includes(".")?"decimal":"integer",value:n[0]});offset+=n[0].length;continue}
  if(/[a-z]/.test(ch)){tokens.push({kind:"variable",value:ch});offset++;continue}
  if("+-−*×÷/()".includes(ch)){tokens.push({kind:"symbol",value:ch==="−"?"-":ch==="×"?"*":ch});offset++;continue}
  fail("unexpected input");
 }
 if(tokens.length>MAX_NODES)fail("input size");
 let p=0,depth=0;
 const peek=()=>tokens[p],is=value=>peek()?.kind==="symbol"&&peek().value===value,
 eat=value=>is(value)?(p++,true):false,
 unwrap=x=>x.kind==="group"?x.child:x;
 function nested(fn){if(++depth>MAX_DEPTH)fail("input nesting");const value=fn();depth--;return value}
 function atom(){
  const t=peek();if(!t)fail("empty expression");
  if(eat("(")){const child=nested(sum);if(!eat(")"))fail("unclosed group");return{kind:"group",child}}
  p++;
  if(t.kind==="integer")return{kind:"integer",digits:t.value};
  if(t.kind==="decimal"){const [whole,fractional]=t.value.split(".");return{kind:"decimal",whole,fractional}}
  if(t.kind==="variable"){if(t.value!==variable)fail("wrong variable");return{kind:"variable",name:t.value}}
  fail("operand");
 }
 function signedAtom(){if(is("+")||is("-")){const op=tokens[p++].value;return{kind:"unary",op,child:nested(signedAtom)}}return atom()}
 function fraction(){let value=atom();while(eat("/")){value={kind:"fraction",numerator:unwrap(value),denominator:unwrap(signedAtom())}}return value}
 function factor(){if(is("+")||is("-")){const op=tokens[p++].value;return{kind:"unary",op,child:nested(factor)}}return fraction()}
 function term(){
  let left=factor();
  while(p<tokens.length){
   if(is("*")||is("÷")){
    const op=tokens[p++].value;
    left={kind:"binary",op:op==="÷"?"/":"*",left,right:factor(),...(op==="*"?{multiplicationStyle:"explicit"}:{})};continue;
   }
   const t=peek();
   if(t.kind==="variable"||is("(")||t.kind==="integer"||t.kind==="decimal"){
    // Adjacent bare numbers separated by whitespace are not a valid implicit product.
    if((t.kind==="integer"||t.kind==="decimal")&&(left.kind==="integer"||left.kind==="decimal"))fail("adjacent numbers");
    left={kind:"binary",op:"*",left,right:factor(),multiplicationStyle:"implicit"};continue;
   }
   break;
  }
  return left;
 }
 function sum(){let left=term();while(is("+")||is("-")){const op=tokens[p++].value;left={kind:"binary",op,left,right:term()}}return left}
 const result=sum();if(p!==tokens.length)fail("unconsumed input");
 assertExpression(result,variable);return result;
}
// Renderer uses original spelling/order. Parentheses are inserted only when
// a raw generated tree needs them to preserve its mathematical grouping.
function render(expr,asList){
 assertExpression(expr);
 const ch=s=>Array.from(s,chars),paren=x=>[...ch("("),...x,...ch(")")],prec=e=>e.kind==="binary"?(e.op==="+"||e.op==="-"?1:2):e.kind==="unary"?3:4;
 function visit(e){
  switch(e.kind){
   case"integer":return ch(e.digits);
   case"decimal":return ch(e.whole+"."+e.fractional);
   case"variable":return ch(e.name);
   case"group":return paren(visit(e.child));
   case"unary":{
    const c=visit(e.child),m=e.child;
    // A signed coefficient-times-letter monomial is conventionally written
    // -9x, not -(9x). Other products and sums retain grouping parentheses.
    const simpleCoefficient=t=>t.kind==="integer"||t.kind==="decimal"||
      (t.kind==="fraction"&&t.numerator.kind==="integer"&&t.denominator.kind==="integer");
    const monomial=m.kind==="binary"&&m.op==="*"&&m.multiplicationStyle==="implicit"&&
      simpleCoefficient(m.left)&&m.right.kind==="variable";
    return[...ch(e.op),...(prec(m)<3&&!monomial?paren(c):c)];
   }
   case"fraction":return[{type:"frac",num:visit(e.numerator),den:visit(e.denominator)}];
   case"binary":{
    let left=visit(e.left),right=visit(e.right);
    if(prec(e.left)<prec(e))left=paren(left);
    // A canonical coefficient-letter monomial is the multiplication operand,
    // not an extra displayed group. The explicit product 7×8x must preserve
    // its approved spelling; actual parenthesized operands still use group.
    const monomialRight=e.op==="*"&&e.multiplicationStyle==="explicit"&&e.right.kind==="binary"&&e.right.op==="*"&&e.right.multiplicationStyle==="implicit"&&e.right.right.kind==="variable"&&["integer","decimal","fraction","group"].includes(e.right.left.kind);
    if(prec(e.right)<prec(e)||(prec(e.right)===prec(e)&&e.right.kind==="binary"&&!monomialRight))right=paren(right);
    const token=e.op==="*"?e.multiplicationStyle==="implicit"?"":"×":e.op==="/"? "÷":e.op;
    // Two adjacent number tokens would merge as one integer; preserve product.
    const a=left[left.length-1],b=right[0];
    if(!token&&a?.type==="char"&&b?.type==="char"&&/[\d.]/.test(a.value)&&/[\d.]/.test(b.value))fail("ambiguous implicit product");
    return [...left,...ch(token),...right];
   }
  }
 }
 const list=visit(expr);
 if(asList)return list;
 function text(nodes){return nodes.map(n=>n.type==="char"?n.value:"("+text(n.num)+")/("+text(n.den)+")").join("")}
 return text(list);
}
function label(expr){return render(expr,false)}
function toMathList(expr){return render(expr,true)}
const api=Object.freeze({validateExpression,validateStructure,validateQuestion,evaluateExact,evaluate,parseInput,label,toMathList});
if(typeof module==="object"&&module.exports)module.exports=api;else root.MathLABLinear=api;
})(globalThis);
