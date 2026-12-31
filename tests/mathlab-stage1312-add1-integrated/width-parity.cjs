const fs=require('fs'),path=require('path'),Module=require('module');
const dir=path.resolve(process.argv[2]),orig=path.resolve(process.argv[3],'122301_mathlab.js'),file=dir+'/122301_mathlab.js',engine=require(dir+'/mathlab_engine.js');
function load(f){
const source=fs.readFileSync(f,'utf8').replace('if(!adjustTarget(r,row,target)||!displayCandidate(row))return null;','if(!adjustTarget(r,row,target))return null;').replace('return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel,canonicalPracticeQuestions','return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel,_displayCandidate:displayCandidate,_rawCandidate:rawCandidate,_question:question,canonicalPracticeQuestions').replace('return Object.freeze({metadata:gen.metadata,getQuestionIdentity:gen.getQuestionIdentity','return Object.freeze({_readOne:initialValidator.readOne,_displayCandidate:gen._displayCandidate,_rawCandidate:gen._rawCandidate,_question:gen._question,metadata:gen.metadata,getQuestionIdentity:gen.getQuestionIdentity');
const mod=new Module(f,module);mod.filename=f;mod.paths=module.paths;mod._compile(source,f);return mod.exports;
}
const A=load(orig),V=load(file);
let report={sample:{},counterexamples:[],mismatches:[]};
for(const id of [1,2,5,6,7]){
 let r=engine.rngFor('T1-C-parity-'+id),s={attempted:0,eligible:0,accepted:0,excluded:0,parity:0,mis:0};
 for(let j=0;j<12000;j++){
   const stage=id<6?1+j%4:1+j%5,slot=id<6?{id,stage,sourceStage:stage+Math.floor(j/4)%2}:{id,stage,n:2+Math.floor(j/5)%([3,3,4,5,5][stage-1]-1)};
   s.attempted++;
   let row;try{row=A._rawCandidate(r,slot,null,false)}catch(e){continue}
   if(!row)continue;
   const q=A._question(row,(stage-1)*100+1);
   let v;try{v=A._readOne(q,q.number,stage,null)}catch(e){continue}
   const gate=A._displayCandidate(row);s.eligible++;
   if(gate)s.accepted++;else s.excluded++;
   let pass=true,reason;try{V._readOne(q,q.number,stage,null)}catch(e){pass=false;reason=String(e.message)}
   if(pass===gate)s.parity++;else{s.mis++;if(report.mismatches.length<20)report.mismatches.push({q,label:A.getQuestionLabel(q),row,gate,pass,reason})}
 }
 report.sample[id]=s;
}
for(const [id,s] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname,'other-c-envelope.json'),'utf8'))))for(const e of s.examples){
 let pass=true,reason;try{V._readOne(e.q,e.q.number,Math.ceil(e.q.number/100),null)}catch(err){pass=false;reason=String(err.message)}
 report.counterexamples.push({id,label:e.label,pass,reason});
}
console.log(JSON.stringify(report,null,2));if(report.mismatches.length||report.counterexamples.some(x=>x.pass))process.exitCode=1;
