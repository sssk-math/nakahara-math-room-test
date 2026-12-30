'use strict';
// Independent read-only native geometry acceptance. Import in the isolated
// Chromium/WebKit harness after loading actual candidate HTML. The harness
// injects a test-only __reviewWidthTest hook in the product IIFE; no product
// source files or real learning records are modified by this module.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures.json'),'utf8'));
const tolerance=.75; // normalized CSS-pixel rounding tolerance, not font relaxation
async function stable(page){await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});}
async function snapshotStore(page){return page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort((a,b)=>a[0].localeCompare(b[0]))));}
async function geometry(page){return page.evaluate(()=>{
 const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
 const union=rs=>{rs=rs.filter(r=>r.width>0&&r.height>0);if(!rs.length)return null;const left=Math.min(...rs.map(r=>r.left)),top=Math.min(...rs.map(r=>r.top)),right=Math.max(...rs.map(r=>r.right)),bottom=Math.max(...rs.map(r=>r.bottom));return {left,top,right,bottom,width:right-left,height:bottom-top};};
 const nb=document.querySelector('#derivationNotebook'),pane=nb.closest('.notebook'),stage=document.querySelector('#stage'),s=rect(stage),scale=s.width/stage.offsetWidth;
 if(!(scale>0))throw Error('stage is not rendered');
 const rows=[...nb.querySelectorAll('.review-error-row')].map(row=>{
  const expression=row.querySelector('.review-answer-expression'),status=row.querySelector('.review-answer-status'),math=expression.querySelector('mjx-container'),r=rect(row),style=getComputedStyle(row),rx=r.width/row.offsetWidth,ry=r.height/row.offsetHeight;
  if(!math||!(rx>0&&ry>0))throw Error('missing MathJax/row geometry');
  // Assistive MathML is intentionally clipped; its layout is not rendered ink.
  const ink=union([math,...math.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-stretchy-v,mjx-mi,mjx-mn')].filter(e=>!e.closest('mjx-assistive-mml')).map(rect));
  if(!ink)throw Error('missing visible CHTML ink');
  const range=document.createRange();range.selectNodeContents(status);const rs=union([...range.getClientRects()].map(r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height})))||rect(status);
  const left=r.left+(row.clientLeft+parseFloat(style.paddingLeft||0))*rx,right=r.left+(row.clientLeft+row.clientWidth-parseFloat(style.paddingRight||0))*rx;
  const frac=row.classList.contains('fraction-row'),baseHeight=frac?54:27,below=row.classList.contains('review-reason-below'),lineBottom=r.top+baseHeight*ry;
  const assistive=[...math.querySelectorAll('mjx-assistive-mml')].map(e=>{const css=getComputedStyle(e),clip=css.clip.match(/^rect\(\s*(-?\d*\.?\d+)px[,\s]+(-?\d*\.?\d+)px[,\s]+(-?\d*\.?\d+)px[,\s]+(-?\d*\.?\d+)px\s*\)$/);return{position:css.position,clip:css.clip,clipZero:!!clip&&Number(clip[2])<=Number(clip[4])&&Number(clip[3])<=Number(clip[1]),contain:css.contain,display:css.display,visibility:css.visibility,width:css.width,maxWidth:css.maxWidth,height:css.height,maxHeight:css.maxHeight,ariaHidden:e.getAttribute('aria-hidden'),hiddenAncestor:!!e.closest('[aria-hidden="true"]'),role:e.getAttribute('role'),nativeMathCount:e.querySelectorAll('math').length,rect:rect(e)};});
  const availableWidth=(right-left)/rx,formulaWidth=ink.width/rx,labelWidth=rs.width/rx,gap=parseFloat(style.columnGap)||14;
  const overlapX=Math.max(0,ink.right-rs.left),overlapY=Math.min(ink.bottom,rs.bottom)-Math.max(ink.top,rs.top);
  return {value:null,label:status.textContent,fraction:frac,below,overflowFlag:row.dataset.reviewOverflow==='true',font:parseFloat(getComputedStyle(math).fontSize),ownerFont:parseFloat(getComputedStyle(expression).fontSize),formulaWidth,labelWidth,gap,availableWidth,formulaHeight:ink.height/ry,rowHeight:r.height/ry,baseHeight,
   formulaOverflowX:Math.max(0,left-ink.left,ink.right-right)/rx,formulaOverflowY:Math.max(0,r.top-ink.top,ink.bottom-lineBottom)/ry,
   reasonOutsideX:Math.max(0,left-rs.left,rs.right-right)/rx,reasonOutsideY:Math.max(0,r.top-rs.top,rs.bottom-r.bottom)/ry,
   inlineOverlap:overlapY>1?overlapX/rx:0,belowOverlap:Math.max(0,(ink.bottom-rs.top)/ry),reasonBeforeSecondLine:Math.max(0,(lineBottom-rs.top)/ry),
   oneMathContainer:expression.querySelectorAll('mjx-container').length===1,oneMathRoot:math.querySelectorAll('mjx-math').length===1,whiteSpace:getComputedStyle(expression).whiteSpace,
   red:getComputedStyle(expression).color,reasonColor:getComputedStyle(status).color,ariaPressed:row.getAttribute('aria-pressed'),selected:row.classList.contains('is-review-selected'),role:row.getAttribute('role'),
   assistive,mathTextSource:math.getAttribute('data-mml-node'),fractionScales:[...math.querySelectorAll('mjx-mfrac')].map(x=>({style:x.style.fontSize||null,computed:getComputedStyle(x).fontSize})),
   rects:{row:r,ink,label:rs,content:{left,right,top:r.top,bottom:r.bottom,lineBottom}},scaleX:rx,scaleY:ry};
 });
 return {rows,paneWidth:pane.clientWidth,paneScrollWidth:pane.scrollWidth,paneHeight:pane.clientHeight,paneScrollHeight:pane.scrollHeight,overflowX:getComputedStyle(pane).overflowX,overflowY:getComputedStyle(pane).overflowY,screenClass:document.querySelector('#practiceScreen').className,mathjax:window.MathJax?.version,stageScale:scale,
  leaked:{countLabels:nb.querySelectorAll('.review-answer-number').length,correctRows:nb.querySelectorAll('.is-correct').length,answerMath:document.querySelectorAll('#answerEditor mjx-container,#leftAnswerEditor mjx-container,#derivationHintFormula mjx-container').length},details:document.querySelector('#derivationHintBody').innerText};
});}
function checkGeometry(actual,expected,caseName,index,existing14Boundary=false){
 const {formulaWidth,labelWidth,gap,availableWidth}=actual,fullOver=formulaWidth>availableWidth+tolerance,inlineFit=formulaWidth+gap+labelWidth<=availableWidth-tolerance,inlineFail=formulaWidth+gap+labelWidth>availableWidth+tolerance;
 const arbitrary=/^digit-width-(56|58|64)$/.test(caseName)||existing14Boundary,over=fullOver||actual.formulaOverflowX>tolerance;
 assert.ok(actual.font>=18-0.05,`${caseName}[${index}] reduced math font ${actual.font}`);
 assert.ok(actual.oneMathContainer&&actual.oneMathRoot,`${caseName}[${index}] multiple formula rows`);
 assert.equal(actual.whiteSpace,'nowrap');assert.equal(actual.label,expected.reason,`${caseName}[${index}] incorrect reason`);
 assert.equal(actual.fraction,!!expected.fraction,`${caseName}[${index}] fraction row height classification`);
 assert.equal(actual.role,'button');
 assert.ok(actual.assistive.length>0,`${caseName}[${index}] MathJax native assistive subtree missing`);
 for(const a of actual.assistive){assert.ok((a.position==='absolute'||a.position==='fixed')&&a.clipZero,`${caseName}[${index}] assistive clip contract`);assert.ok(a.display!=='none'&&a.visibility!=='hidden'&&a.ariaHidden!=='true'&&!a.hiddenAncestor&&a.nativeMathCount===1,`${caseName}[${index}] assistive accessibility lost`);assert.ok(a.contain.split(/\s+/).includes('layout')&&a.contain.split(/\s+/).includes('paint')&&[a.width,a.maxWidth,a.height,a.maxHeight].every(n=>Math.abs(parseFloat(n)-1)<.01),`${caseName}[${index}] clip box containment missing`);}assert.equal(actual.red,'rgb(220, 38, 38)');assert.equal(actual.reasonColor,'rgb(220, 38, 38)');
 assert.ok(Math.abs(actual.rowHeight-(actual.baseHeight+(actual.below?27:0)))<=tolerance,`${caseName}[${index}] unexpected row height ${actual.rowHeight}`);
 if(inlineFit)assert.equal(actual.below,false,`${caseName}[${index}] unnecessary extra reason line`);
 if(inlineFail)assert.equal(actual.below,true,`${caseName}[${index}] missing extra reason line`);
 if(expected.layout==='inline')assert.equal(actual.below,false,`${caseName}[${index}] independent short fixture`);
 if(expected.layout==='below')assert.equal(actual.below,true,`${caseName}[${index}] independent long fixture`);
 if(!arbitrary)assert.ok(!over,`${caseName}[${index}] formula clips at 18px: ${formulaWidth}/${availableWidth}, ${actual.formulaOverflowX}`);
 if(fullOver)assert.ok(actual.overflowFlag,`${caseName}[${index}] overwide arbitrary input not identified`);
 if(!fullOver&&!over)assert.equal(actual.overflowFlag,false,`${caseName}[${index}] false width-overflow flag`);
 assert.ok(actual.formulaOverflowY<=tolerance,`${caseName}[${index}] formula exceeds existing basic ruled line height ${actual.formulaOverflowY}`);
 // The reason itself must fit and never overlap visible maths, even when a
 // synthetic overwide arbitrary input is recorded as a distinct residual.
 assert.ok(actual.reasonOutsideX<=tolerance&&actual.reasonOutsideY<=tolerance,`${caseName}[${index}] clipped reason`);
 if(actual.below){assert.ok(actual.belowOverlap<=tolerance,`${caseName}[${index}] formula/reason overlap`);assert.ok(actual.reasonBeforeSecondLine<=tolerance,`${caseName}[${index}] reason not in next rule`);}
 else assert.ok(actual.inlineOverlap<=tolerance,`${caseName}[${index}] formula/reason overlap`);
 return {residual:arbitrary&&over?{type:existing14Boundary?'existing14ArbitraryWithin35BeyondFormulaFrame':'arbitraryWrongInputBeyondFormulaFrame',case:caseName,probe:expected.probe??null,actualWidth:formulaWidth,availableWidth,overflowX:actual.formulaOverflowX,font:actual.font}:null,measuredBoundary:!inlineFit&&!inlineFail};
}
async function selectChecks(page,c,{touch=false}={}){
 const rows=page.locator('#derivationNotebook .review-error-row'),observed=[];
 if(!c.selectSequence)return observed;
 const allFacts=new Set((c.expectedDetails||[]).flat());
 for(let j=0;j<c.selectSequence.length;j++){
  const n=c.selectSequence[j],row=rows.nth(n);
  if(j>0){if(touch)await row.tap();else await row.click();}
  await stable(page);const selected=await rows.evaluateAll(rs=>rs.map(r=>({selected:r.classList.contains('is-review-selected'),pressed:r.getAttribute('aria-pressed')})));
  assert.deepEqual(selected,selected.map((_,i)=>({selected:i===n,pressed:String(i===n)})),`${c.name} selected and aria-pressed must be exclusive`);
  const label=await page.locator('#derivationHintBody .review-detail-label').textContent(),body=await page.locator('#derivationHintBody').innerText();assert.equal(label,c.expected[n].reason,`${c.name} selected explanation label`);
  if(c.expectedDetails){const facts=c.expectedDetails[j];for(const f of facts)assert.ok(body.includes(f),`${c.name} missing selected fact ${f}`);for(const f of allFacts)if(!facts.includes(f)&&f!=='不正解')assert.ok(!body.includes(f),`${c.name} previous selection fact leaked ${f}`);}
  observed.push({index:n,label,body});
 }
 return observed;
}
async function test(page,c,{touch=false,requireActualMaterial=false}={}){
 const storeBefore=await snapshotStore(page),meta=await page.evaluate(()=>({materialId:window.MathLabMaterial?.metadata?.materialId??null,maxInputNodes:window.MathLabMaterial?.metadata?.maxInputNodes??35})),loaded=meta.materialId;if(requireActualMaterial)assert.equal(loaded,c.context.materialId);
 const projected=await page.evaluate(({answers,context})=>window.__reviewWidthTest({answers,context}),{answers:c.answers,context:c.context});
 const wrong=projected.filter(r=>r.result==='incorrect').map(r=>({value:r.value,label:r.reason?.shortLabel}));assert.deepEqual(wrong,c.expected.map(r=>({value:r.value,label:r.reason})),`${c.name} incorrect-only projection/order`);
 await page.waitForFunction(n=>document.querySelectorAll('#derivationNotebook .review-error-row mjx-container').length===n,c.expected.length,{timeout:20000});await stable(page);
 const g=await geometry(page);assert.equal(g.mathjax,'3.2.2');assert.equal(g.rows.length,c.expected.length);assert.equal(g.leaked.countLabels,0);assert.equal(g.leaked.correctRows,0);assert.equal(g.leaked.answerMath,0);
 assert.ok(!['scroll','auto'].includes(g.overflowX),`horizontal scrollbar policy ${g.overflowX}`);
 assert.deepEqual(g.rows.map(r=>[r.selected,r.ariaPressed]),g.rows.map((_,i)=>[i===0,String(i===0)]));
 const residuals=[],boundaries=[];for(let i=0;i<g.rows.length;i++){g.rows[i].value=c.expected[i].value;const x=checkGeometry(g.rows[i],c.expected[i],c.name,i,!!c.existing14ArbitraryBoundary);if(x.residual)residuals.push(x.residual);if(x.measuredBoundary)boundaries.push(i);}
 if(!residuals.length)assert.ok(g.paneScrollWidth<=g.paneWidth+1,`${c.name} hidden horizontal overflow`);
 if(/^digit-width-(58|64)$/.test(c.name))assert.ok(residuals.length>0,`${c.name} expected arbitrary-input residual not observed; investigate measurement`);
 const selected=await selectChecks(page,c,{touch});assert.deepEqual(await snapshotStore(page),storeBefore,`${c.name} review write modified synthetic storage`);
 return {name:c.name,materialContext:c.context.materialId,loadedMaterial:loaded,loadedInputLimit:meta.maxInputNodes,fixtureInputNodes:c.inputNodeCount??null,fixtureWithinActualInputLimit:c.inputNodeCount==null?null:c.inputNodeCount<=meta.maxInputNodes,pass:!(c.existing14ArbitraryBoundary&&residuals.length),mandatoryViewerGeometry:residuals.length?'UNRESOLVED_ARBITRARY_INPUT':'PASS',scope:c.scope,geometry:g,selected,residuals,boundaries};
}
async function runWidthCases(page,{materialId=null,touch=false,requireActualMaterial=false,cases=fixture.cases,continueOnFailure=true}={}){
 const selected=materialId?cases.filter(c=>c.context.materialId===materialId):cases,report={scope:fixture.meta.scope,materialFilter:materialId,caseCount:selected.length,cases:[],residuals:[]};
 for(const c of selected){try{const r=await test(page,c,{touch,requireActualMaterial});report.cases.push(r);report.residuals.push(...r.residuals);}catch(e){report.cases.push({name:c.name,materialContext:c.context.materialId,pass:false,error:String(e.stack||e),...(await geometry(page).then(g=>({geometry:g})).catch(()=>({})))});if(!continueOnFailure)throw e;}}
 report.pass=report.cases.every(r=>r.pass);report.allInputDisplayGuaranteed=report.pass&&report.residuals.length===0;
 return report;
}
// Inject into the existing private product script closure only in isolated
// test HTTP response; never commit this hook into product HTML.
const HOOK=`\nwindow.__reviewWidthTest=async({answers,context})=>{const scr=document.getElementById('practiceScreen');showView('practice','practice');scr.classList.add('review-mode');scr.dataset.reviewMode='true';scr.classList.add('has-equals');scr.dataset.inputMode='calculation';const entries=uniqueReviewNotebookEntries(answers,context);renderNotebookRows(entries,{review:true});await notebookTypesetQueue;await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return structuredClone(entries);};\n`;
module.exports={fixture,HOOK,test,runWidthCases,geometry};
