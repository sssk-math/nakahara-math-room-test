import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const engine=process.env.MATHLAB_ENGINE||'chromium';
const browser=await ({chromium,webkit}[engine]).launch();
const out=process.env.MATHLAB_ARTIFACT_DIR||'report';
fs.mkdirSync(out,{recursive:true});
try{
 const page=await browser.newPage({viewport:{width:1080,height:720}});
 await page.addInitScript(()=>localStorage.setItem('mathlab_number','9999'));
 await page.goto('http://127.0.0.1:4173/mathlab/mathlab.html?material=112204');
 await page.waitForFunction(()=>typeof renderDerivationNotebook==='function'&&typeof reviewExpressionMathList==='function'&&window.MathJax?.startup?.promise);
 await page.evaluate(async()=>{
  await MathJax.startup.promise;
  showView('practice','practice');
  const samples=['(2)/(3)×(-(8)/(5))×(7)/(8)','-(2×8×7)/(3×5×8)','-3','-(14)/(15)'];
  derivationNotebookEntries=samples.map((v,i)=>{const nodes=reviewExpressionMathList(v);return {leftTex:'',rightTex:mathListToTex(nodes),hasEquals:false,hasFraction:notebookHasFraction(nodes),correct:i!==2,stageIndex:0,mode:'calculation'};});
  renderDerivationNotebook();
 });
 await page.waitForFunction(()=>document.querySelectorAll('#derivationNotebook mjx-container').length>=8);
 const rows=await page.locator('#derivationNotebook .note-row').evaluateAll(rows=>rows.map(r=>{const b=r.getBoundingClientRect();const m=[...r.querySelectorAll('mjx-container')].map(x=>x.getBoundingClientRect());return {top:b.top,bottom:b.bottom,mathTop:Math.min(...m.map(x=>x.top)),mathBottom:Math.max(...m.map(x=>x.bottom))};}));
 assert.equal(rows.length,4);
 for(let i=0;i<rows.length;i++){const r=rows[i];assert.ok(r.mathTop>=r.top-1&&r.mathBottom<=r.bottom+1,JSON.stringify(r));if(i)assert.ok(rows[i-1].mathBottom<=r.mathTop,JSON.stringify(rows));}
 await page.screenshot({path:out+'/notebook.png'});
 await page.evaluate(async()=>{
  const q=window.MathLabMaterial.generateExam({roundNumber:1});const question=q.questions[q.questionOrder[0]];
  examReviewState={index:0,result:{questions:[{question,answers:[{value:'(2)/(3)×(-(8)/(5))×(7)/(8)',isCorrect:true},{value:'-3',isCorrect:false},{value:'-(2×8×7)/(3×5×8)',isCorrect:true},{value:'時間切れ',isCorrect:false,result:'rowTimeout'}]}]}};
  document.getElementById('practiceScreen').classList.add('review-mode');
  renderExamReviewQuestion();
 });
 await page.waitForFunction(()=>document.querySelectorAll('#derivationNotebook .review-answer-item mjx-container').length===3);
 assert.equal(await page.locator('#derivationNotebook .review-answer-item').count(),4);
 assert.equal(await page.locator('#derivationNotebook .review-answer-item.is-incorrect').count(),2);
 assert.match(await page.locator('#derivationNotebook').innerText(),/時間切れ/);
 const review=await page.locator('#derivationNotebook .review-answer-item').evaluateAll(rows=>rows.map(r=>{const b=r.getBoundingClientRect();const m=r.querySelector('mjx-container')?.getBoundingClientRect();return {top:b.top,bottom:b.bottom,mathTop:m?.top??b.top,mathBottom:m?.bottom??b.bottom};}));
 for(let i=0;i<review.length;i++){const r=review[i];assert.ok(r.mathTop>=r.top-1&&r.mathBottom<=r.bottom+1,JSON.stringify(r));if(i)assert.ok(review[i-1].mathBottom<=r.mathTop,JSON.stringify(review));}
 await page.screenshot({path:out+'/review.png'});
 console.log('PASS notebook and review geometry',JSON.stringify({rows,review}));
}finally{await browser.close();}
