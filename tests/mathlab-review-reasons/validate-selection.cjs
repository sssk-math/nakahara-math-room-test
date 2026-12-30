'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const file=path.resolve(process.argv[2]||''),reasonFile=path.resolve(process.argv[3]||''),html=fs.readFileSync(file,'utf8'),api=require(reasonFile);
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert.ok(i>=0&&j>i);return html.slice(i,j);};
let activeFocus=null;
class Element{
 constructor(tag){this.tagName=tag;this.classes=new Set();this.attrs={};this.dataset={};this.children=[];this.text='';this.events={};this.parent=null;this.tabIndex=-1;}
 get className(){return [...this.classes].join(' ')} set className(v){this.classes=new Set(String(v).split(/\s+/).filter(Boolean))}
 get classList(){return {add:(...x)=>x.forEach(y=>this.classes.add(y)),remove:(...x)=>x.forEach(y=>this.classes.delete(y)),contains:x=>this.classes.has(x),toggle:(x,on)=>{if(on===undefined)on=!this.classes.has(x);if(on)this.classes.add(x);else this.classes.delete(x);return on}}}
 get textContent(){return this.text+this.children.map(x=>x.textContent).join('')} set textContent(v){this.replaceChildren();this.text=String(v)}
 get isConnected(){return this._connected||this.parent?.isConnected||false;}
 setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]??null}
 append(...xs){for(const x of xs){x.parent=this;this.children.push(x)}}
 replaceChildren(...xs){for(const x of this.children)x.parent=null;this.children=[];this.text='';this.append(...xs)}
 contains(x){return this===x||this.children.some(c=>c.contains(x))}
 querySelectorAll(s){const cls=s.startsWith('.')?s.slice(1):null,out=[];function scan(e){for(const c of e.children){if(cls&&c.classes.has(cls))out.push(c);scan(c)}}scan(this);return out}
 addEventListener(k,fn){this.events[k]=fn} dispatch(k,event={}){this.events[k]?.(event)}
 focus(){activeFocus=this;}
}
const elements=Object.fromEntries(['practiceScreen','derivationNotebook','derivationHintHeading','derivationHintBody','derivationHintFormula'].map(id=>[id,new Element('div')]));
elements.practiceScreen._connected=true;elements.practiceScreen.classList.add('review-mode');elements.practiceScreen.append(elements.derivationNotebook);for(const e of [elements.derivationHintHeading,elements.derivationHintBody,elements.derivationHintFormula])elements.practiceScreen.append(e);
const box={window:{MathLabReviewReasons:api},console,structuredClone,Map,Set,Object,Array,JSON,document:{createElement:t=>new Element(t)},$:id=>elements[id],examReviewState:null,linearMaterial:true,setNotebookMath:(x,t)=>x.textContent='\\('+t+'\\)',notebookHasFraction:xs=>xs.some(x=>x.type==='frac')};box.globalThis=box;
vm.createContext(box);
const code=between('function escapeMathText(','function mathCursorTex(')+'\n'+between('function reviewExpressionMathList(','function reviewAnswerMathList(')+'\n'+between('const reviewNeutralLabels=','function notebookClippedAssistive(')+'\nthis.__api={project:uniqueReviewNotebookEntries,append:appendNotebookReviewRow,select:selectReviewRow,show:showReviewReason,key:handleReviewRowKey};';
vm.runInContext(code,box,{filename:'exact-product-selection-functions.js'});
const m=box.__api,notebook=elements.derivationNotebook,body=elements.derivationHintBody,formula=elements.derivationHintFormula;
const input=[{kind:'judge',value:'3/0',result:'incorrect',stage:null},{kind:'judge',value:'-6-',result:'incorrect',stage:null},{kind:'judge',value:'4',result:'incorrect',stage:null},{kind:'judge',value:'99999991',result:'pending',stage:null},{kind:'judge',value:'99999992',result:'correct',stage:3}];
const frozen=Object.freeze(input.map(x=>Object.freeze({...x}))),before=JSON.stringify(frozen);
const p=m.project(frozen,Object.freeze({materialId:'122301',questionType:'linear',variable:'x'}));
const actual=p.map(x=>m.append(x));notebook.append(...actual);
const [a,b,c,neutral]=actual;const rs=[];
function test(name,f){try{f();rs.push({name,ok:true})}catch(e){rs.push({name,ok:false,error:e.message});}}
const selected=x=>assert.ok(x.classList.contains('is-review-selected')&&x.getAttribute('aria-pressed')==='true');
const unselected=x=>assert.ok(!x.classList.contains('is-review-selected')&&x.getAttribute('aria-pressed')==='false');
const contains=(s,t)=>assert.ok(s.includes(t),t+' not present'),absent=(s,t)=>assert.ok(!s.includes(t),t+' unexpectedly present');
const makeKey=key=>({key,prevent:0,stop:0,preventDefault(){this.prevent++},stopImmediatePropagation(){this.stop++}});
test('V04 wrong row accessibility only',()=>{for(const x of [a,b,c]){assert.eq??null;assert.equal(x.getAttribute('role'),'button');assert.equal(x.tabIndex,0);assert.equal(x.getAttribute('aria-pressed'),'false');}assert.equal(neutral.getAttribute('role'),null);assert.equal(neutral.tabIndex,-1);absent(neutral.textContent,'99999991');assert.equal(JSON.stringify(frozen),before);});
test('V04 first wrong selection',()=>{formula.textContent='OLD MODEL';assert.equal(m.select(a),true);selected(a);unselected(b);unselected(c);contains(body.textContent,'分母が0');absent(body.textContent,'式未完成');assert.equal(formula.textContent,'');});
test('V04 click switches fully, previous detail removed',()=>{b.dispatch('click');selected(b);unselected(a);unselected(c);contains(body.textContent,'式未完成');absent(body.textContent,'分母が0');assert.equal(formula.textContent,'');});
test('V04 generic row replaces both prior specific details',()=>{c.dispatch('click');selected(c);contains(body.textContent,'不正解');absent(body.textContent,'分母が0');absent(body.textContent,'式未完成');});
test('V04 keyboard Enter selects and prevents global default',()=>{const e=makeKey('Enter');a.dispatch('keydown',e);selected(a);assert.equal(e.prevent,1);assert.equal(e.stop,1);});
test('V04 keyboard Space selects and suppresses default',()=>{const e=makeKey(' ');b.dispatch('keydown',e);selected(b);assert.equal(e.prevent,1);assert.equal(e.stop,1);});
test('V04 ArrowDown moves selection and focus',()=>{const e=makeKey('ArrowDown');b.dispatch('keydown',e);selected(c);assert.equal(activeFocus,c);assert.equal(e.prevent,1);assert.equal(e.stop,1);});
test('V04 ArrowUp moves selection and focus',()=>{const e=makeKey('ArrowUp');c.dispatch('keydown',e);selected(b);assert.equal(activeFocus,b);});
test('V04 ArrowLeft not consumed, leaves existing question navigation',()=>{const e=makeKey('ArrowLeft');b.dispatch('keydown',e);selected(b);assert.equal(e.prevent,0);assert.equal(e.stop,0);});
test('V04 neutral cannot select',()=>{const text=body.textContent;assert.equal(m.select(neutral),false);assert.equal(body.textContent,text);selected(b);});
test('V04 prior row detached cannot select',()=>{notebook.replaceChildren();assert.equal(m.select(b),false);assert.equal(b.isConnected,false);});
test('V04 empty question clears all old detail/formula',()=>{formula.textContent='OLD MODEL';m.show();assert.equal(body.textContent,'不正解の入力はありません。');assert.equal(formula.textContent,'');});
test('V04 review not active prevents selection',()=>{elements.practiceScreen.classList.remove('review-mode');notebook.append(a);assert.equal(m.select(a),false);});
const failures=rs.filter(x=>!x.ok);const report={productSHA:crypto.createHash('sha256').update(html).digest('hex'),scope:'exact HTML functions in mock DOM; not real browser',total:rs.length,pass:rs.length-failures.length,fail:failures.length,rs};
fs.writeFileSync(process.argv[4]||path.join(__dirname,'selection-test-results.json'),JSON.stringify(report,null,2));console.log(report);if(failures.length)process.exitCode=1;
