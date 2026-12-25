import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
const html=fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url),'utf8');
function cut(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+1);assert(i>=0&&j>i,a);return html.slice(i,j);}
const ctx={};vm.createContext(ctx);
vm.runInContext(cut('function escapeMathText(','function mathCursorTex(')+cut('function reviewExpressionMathList(','function startMaterialQuestion('),ctx);
const cases=[
 ['-3','-3'],
 ['(2)/(3)','\\dfrac{2}{3}'],
 ['-(14)/(15)','-\\dfrac{14}{15}'],
 ['(-8)/(5)','\\dfrac{-8}{5}'],
 ['(2)/(3)×(-(8)/(5))×(7)/(8)','\\dfrac{2}{3}\\times\\left(-\\dfrac{8}{5}\\right)\\times\\dfrac{7}{8}'],
 ['-(2×8×7)/(3×5×8)','-\\dfrac{2\\times8\\times7}{3\\times5\\times8}'],
 ['(2*8*7)/(3*5*8)','\\dfrac{2\\times8\\times7}{3\\times5\\times8}'],
 ['1/2','\\dfrac{1}{2}'],
 ['1/(2)','\\dfrac{1}{2}'],
 ['(1)/2','\\dfrac{1}{2}'],
 ['((1)/(2))/(3)','\\dfrac{\\dfrac{1}{2}}{3}'],
 ['(2+3)/(4-1)','\\dfrac{2+3}{4-1}'],
 ['−(3)/(5)','-\\dfrac{3}{5}'],
 ['(1+2','(1+2'],
 ['(1)/','\\left(1\\right)/'],
];
const results=[];
for(const [input,expected] of cases){let actual=null,error=null;try{const nodes=ctx.reviewExpressionMathList(input);actual=ctx.mathListToTex(nodes);assert.equal(actual,expected);assert.equal(ctx.mathListToTex(ctx.reviewAnswerMathList(input)),expected)}catch(e){error=String(e)}results.push({input,expected,actual,pass:!error,error});console.log(error?'FAIL':'PASS',input,actual);}
const report={total:results.length,pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length,results};
const out=process.env.MATHLAB_ARTIFACT_DIR||'report';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'notebook-parser-results.json'),JSON.stringify(report,null,2));console.log('TOTAL',report.pass,'/',report.total);if(report.fail)process.exitCode=1;
