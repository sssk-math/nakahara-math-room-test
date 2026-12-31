const path=require('path'),fs=require('fs'),Module=require('module');const dir=path.resolve(process.argv[2]),file=dir+'/122301_mathlab.js',L=require(dir+'/mathlab_linear.js');
const raw=fs.readFileSync(file,'utf8');
const source=raw.replace('return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel,canonicalPracticeQuestions','return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel,_displayCandidate:displayCandidate,canonicalPracticeQuestions').replace('return Object.freeze({metadata:gen.metadata,getQuestionIdentity:gen.getQuestionIdentity','return Object.freeze({_readOne:initialValidator.readOne,_displayCandidate:gen._displayCandidate,metadata:gen.metadata,getQuestionIdentity:gen.getQuestionIdentity');
const mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;mod._compile(source,file);const a=mod.exports;
function check(t,id,den,nm){
 const expr=L.parseInput(t,'x'),z=L.evaluateExact(expr,'x'),q={type:'linear',number:401,id,variable:'x',expression:expr,answer:{variable:'x',coefficient:z.coefficient.map(Number),constant:z.constant.map(Number)},attrs:{rangeStage:5}};
 let validator={};try{validator={accepted:true,value:a._readOne(q,401,5,null)}}catch(e){validator={accepted:false,reason:String(e.message)}}
 const row={id:Number(id),terms:den.map((d,i)=>({den:d,atoms:nm[i].map((n,j)=>({value:[n,1],kind:j===0?'M':'N'}))}))};
 return{q,text:t,denominatorProduct:den[0]*den[1],displayCandidate:a._displayCandidate(row),validator,qFormat:L.validateQuestion(q)};
}
const rows=[check('(x+1)/(5)+(x+2)/(6)','9',[5,6],[[1,1],[1,2]]),check('(x+1)/(9)-(x+2)/(9)','8',[9,9],[[1,1],[1,2]]),check('(5x+1)/(2)+(x+2)/(3)','9',[2,3],[[5,1],[1,2]])];
console.log(JSON.stringify(rows,null,2));if(rows.some(x=>x.displayCandidate||x.validator.accepted))process.exitCode=1;
