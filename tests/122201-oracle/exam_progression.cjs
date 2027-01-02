'use strict';
const fs=require('fs'),path=require('path'),P=path.resolve(process.argv[2]||path.join(__dirname,'../code/repo/mathlab')),E=require(P+'/mathlab_engine.js'),M=require(P+'/122201_mathlab.js'),J=require(P+'/mathlab_judgment.js');
const arr=JSON.parse(fs.readFileSync(path.join(__dirname,'exam-progression-vectors.json')));
let report={counts:{},bad:{},failures:[]};
for(const s of arr){
 const a=J.create({adapter:M,question:s.q,mode:'exam',phase:s.phase,token:'examstate'});
 const submit=input=>{let t=a.begin(input,'examstate');return t.ok?a.finish(t,{saved:true,token:'examstate'}):t};
 for(const t of s.prefix){const x=submit(t);if(x.result!=='intermediate'){report.bad.prefix=(report.bad.prefix||0)+1;if(report.failures.length<100)report.failures.push({prefix:s.prefix,x,s});}}
 const x=submit(s.input);report.counts[s.name]=(report.counts[s.name]||0)+1;
 if(x.result!==s.expected){report.bad[s.name]=(report.bad[s.name]||0)+1;if(report.failures.length<100)report.failures.push({source:s.source,input:s.input,prefix:s.prefix,expected:s.expected,got:x.result,name:s.name});}
}
fs.writeFileSync(path.join(__dirname,'exam-progression.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(Object.keys(report.bad).length)process.exitCode=1;
