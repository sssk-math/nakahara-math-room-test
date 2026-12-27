/* MathLAB platform collection: read-only projection of independently stored material records. */
(function install(root){
"use strict";
const PRACTICE=["learning","proficiency","mastery"],EXAM=["attempt","clear","perfect"],EXAM_LABELS={attempt:"受検",clear:"クリア",perfect:"ノーミス"};
const NS="http://www.w3.org/2000/svg", object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const make=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
const add=(p,tag,cls,t)=>{const x=make(tag,cls,t);p.append(x);return x;};
function hex(earned,color){
 const svg=document.createElementNS(NS,"svg"),shape=document.createElementNS(NS,"polygon");
 svg.setAttribute("viewBox","0 0 40 40");svg.setAttribute("class","collection-badge-image");svg.setAttribute("aria-hidden","true");
 shape.setAttribute("points","20,2 35.6,11 35.6,29 20,38 4.4,29 4.4,11");shape.setAttribute("fill",earned?color:"none");shape.setAttribute("stroke",earned?"white":"#99a5ae");shape.setAttribute("stroke-width","1.6");svg.append(shape);return svg;
}
function badgeImage(host,image,name,earned,practice,color="#7a8791"){
 if(!earned&&practice){host.append(hex(false,color));return;}
 const img=make("img","collection-badge-image");img.alt=name;img.draggable=false;img.addEventListener("error",()=>{
  if(!host.contains(img))return;
  if(practice)img.replaceWith(hex(earned,color));
  else{const svg=document.createElementNS(NS,"svg"),shape=document.createElementNS(NS,"path");svg.classList.add("collection-badge-image");svg.setAttribute("viewBox","0 0 40 40");svg.setAttribute("role","img");svg.setAttribute("aria-label",name);shape.setAttribute("d","M5 3H35V19Q35 31 20 38Q5 31 5 19Z");shape.setAttribute("fill",earned?color:"none");shape.setAttribute("stroke","#98a2ab");shape.setAttribute("stroke-width","1.5");svg.append(shape);img.replaceWith(svg);}
 },{once:true});host.append(img);img.src=image;
}
function dateLabel(value){
 if(typeof value!=="string"||!value)return "不明";
 if(/^\d{4}-\d{2}-\d{2}$/.test(value))return value.replace(/-/g,"/");
 const d=new Date(value);if(!Number.isFinite(d.getTime()))return "不明";
 return new Intl.DateTimeFormat("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Asia/Tokyo"}).format(d);
}
function initialGrade(id){return typeof id==="string"&&/^[1-3][1-5](?:0[1-9]|[12][0-9]|3[0-5])$/.test(id)?Number(id[0]):1;}
function create({materials,getMember,show,back,isActive,interactionAllowed}){
 const view=document.getElementById("collectionView"),list=document.getElementById("collectionList"),label=document.getElementById("collectionGradeLabel"),empty=document.getElementById("collectionEmpty"),prev=document.getElementById("collectionGradePrev"),next=document.getElementById("collectionGradeNext");
 const dialog=document.getElementById("collectionDialog"),title=document.getElementById("collectionDialogTitle"),detail=document.getElementById("collectionDialogDetail"),dismiss=document.getElementById("collectionDialogClose");
 let grade=1,selected=-1,opened=null,rows=[],epoch=0,previousScroll=0;
 const names=Object.freeze({learning:"修了バッジ",proficiency:"習熟バッジ",mastery:"制覇バッジ"});
 const colors=["#2474d2","#c43c3c","#7b42ba"];
 const labels=Object.freeze({"112":"正の数・負の数","122":"文字の式","132":"方程式","142":"比例と反比例","152":"平面図形","162":"空間図形","172":"データの活用"});
 const models=materials.filter(m=>/^\d{6}$/.test(m.id)).sort((a,b)=>a.id.localeCompare(b.id));
 function ensureVisible(row){
  if(!row)return;
  const a=list.getBoundingClientRect(),b=row.getBoundingClientRect(),scale=a.height/list.offsetHeight;
  if(!(scale>0))return;
  const t=a.top+(list.clientTop+3)*scale,bot=t+(list.clientHeight-6)*scale;
  if(b.top<t)list.scrollTop+=(b.top-t)/scale;
  else if(b.bottom>bot)list.scrollTop+=(b.bottom-bot)/scale;
 }
 function select(i,focus=true,scroll=true){
  if(i<0||i>=rows.length)return;
  selected=i;for(let k=0;k<rows.length;k++){const row=rows[k].row;row.dataset.selected=String(k===i);row.tabIndex=k===i?0:-1;}
  const row=rows[i].row;if(focus)row.focus({preventScroll:true});if(scroll)ensureVisible(row);
 }
 function detailCard(parent,{series,id,earned,name,condition,date,image,practice,color,known=true}){
  const card=add(parent,"div","collection-badge");card.dataset.series=series;card.dataset.badgeId=id;card.dataset.earned=String(earned);card.dataset.known=String(known);
  badgeImage(add(card,"div","collection-badge-image-box"),image,name,earned,practice,color);
  add(card,"div","collection-badge-name",name);add(card,"div","collection-badge-condition",condition);
  add(card,"div","collection-badge-date",earned?"獲得日："+dateLabel(date):known?"未獲得":"状態不明");
 }
 function makeDetails(item){
  const before=detail.scrollTop;detail.replaceChildren();
  title.textContent=item.id+"　"+item.name.textContent;
  if(item.error)add(detail,"div","collection-warning","一部の記録を確認できません。");
  const api=root.MathLabBadges,practice=item.practice;
  const sec=add(detail,"div","collection-series");add(sec,"h3","collection-series-title","演習");
  const grid=add(sec,"div","collection-badges");
  for(const [i,k] of PRACTICE.entries()){
   const rec=practice?.badges?.[k],info=api?.info?.[k],threshold=practice?.thresholds?.[k];
   detailCard(grid,{series:"practice",id:k,earned:rec!=null,name:info?.name||names[k],condition:Number.isInteger(threshold)?"★ "+threshold+"問":"条件：不明",date:rec?.earnedAt,known:rec!=null||practice?.known?.[k]===true,image:info?.image,practice:true,color:info?.color||colors[i]});
  }
  if(practice?.valid&&Number.isInteger(practice.starCount)&&practice.thresholds){
   add(sec,"div","collection-next","累積★ "+practice.starCount+"／500問");
   const track=add(sec,"div","collection-progress");track.setAttribute("role","progressbar");track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","500");track.setAttribute("aria-valuenow",String(practice.starCount));track.setAttribute("aria-label","演習累積★");
   add(track,"div","collection-progress-fill").style.width=(practice.starCount/500*100)+"%";
   for(const n of new Set(Object.values(practice.thresholds))){const mark=add(track,"div","collection-progress-mark");mark.style.left=(n/500*100)+"%";add(mark,"span","",String(n));}
   add(sec,"div","collection-next",practice.nextGoal?((api.info[practice.nextGoal.key]?.shortName||"次の目標")+"まで 残り★ "+practice.nextGoal.remaining+"問"):practice.badges.mastery?"制覇達成！":"次の目標：不明");
  }else add(sec,"div","collection-next","累積★・残数：不明");
  for(const series of EXAM){
   const group=add(detail,"div","collection-series");add(group,"h3","collection-series-title",EXAM_LABELS[series]);
   const table=add(group,"div","collection-badges"),part=item.exam?.series?.[series];
   const levels=part?.levels||[10,50,100].map((threshold,i)=>({id:"sigma"+(i+1),rank:["ΣⅠ","ΣⅡ","ΣⅢ"][i],threshold,earned:false,known:false,image:"images/badges/exam/unearned.svg"}));
   for(const [i,lv] of levels.entries())detailCard(table,{series,id:lv.id,earned:lv.earned===true,name:EXAM_LABELS[series]+" "+lv.rank,condition:lv.threshold+"回",date:lv.earnedDate,known:lv.known!==false,image:lv.earned?lv.image:"images/badges/exam/unearned.svg",practice:false,color:colors[i]});
   const count=part?.valid===true&&Number.isInteger(part.count)?part.count:null;
   const n=part?.next,unknown=part?.levels?.some(lv=>lv.known===false);
   add(group,"div","collection-next",count===null?"回数・残数：不明":("累積 "+count+"回"+(unknown?"　次の目標：不明":n?"　次の目標 "+n.rank+"まで 残り "+n.remaining+"回":"　全等級達成！")));
  }
  detail.scrollTop=before;
 }
 function paint(item){
  for(const slot of item.slots)slot.replaceChildren();
  const practice=item.practice,info=root.MathLabBadges?.info?.[practice?.highest];if(info)badgeImage(item.slots[0],info.image,info.name,true,true,info.color);
  EXAM.forEach((series,i)=>{const highest=item.exam?.series?.[series]?.highest;if(highest?.earned)badgeImage(item.slots[i+1],highest.image,EXAM_LABELS[series]+" "+highest.rank,true,false,colors[["sigma1","sigma2","sigma3"].indexOf(highest.id)]);});
  item.warning.hidden=!item.error;
  if(opened!==null&&rows[opened]===item)makeDetails(item);
 }
 async function read(item,ticket){
  // Read each exact environment/material key once. No write API or award evaluator.
  let data=null,rawOkay=true,metadata=null;
  try{const raw=root.localStorage.getItem("mathlab_test_"+item.id);if(raw!==null){data=JSON.parse(raw);if(!object(data))throw Error("not a record");}}catch(_){rawOkay=false;item.error=true;}
  try{metadata=await root.MathLabAccess.loadMaterial(item.id);}catch(_){item.error=true;}
  if(ticket!==epoch||!isActive())return;
  if(metadata?.materialName)item.name.textContent=metadata.materialName;
  if(rawOkay){
   try{if(!root.MathLabBadges?.inspect)throw Error();item.practice=root.MathLabBadges.inspect(data,metadata?.learningStageEnd);if(!item.practice.valid||!item.practice.thresholds||PRACTICE.some(k=>item.practice.known?.[k]===false))item.error=true;}catch(_){item.error=true;}
   try{if(!root.MathLabExamBadges?.inspect)throw Error();item.exam=root.MathLabExamBadges.inspect(data,{materialId:item.id});if(!item.exam?.valid||EXAM.some(s=>item.exam.series?.[s]?.valid!==true||item.exam.series?.[s]?.levels?.some(lv=>lv.known===false)))item.error=true;}catch(_){item.error=true;}
  }
  paint(item);
 }
 function openDetail(i){
  if(opened!==null||!isActive()||!interactionAllowed()||i<0||i>=rows.length)return;
  previousScroll=list.scrollTop;select(i,false,false);
  opened=i;const item=rows[i];detail.dataset.materialId=item.id;detail.scrollTop=0;makeDetails(item);
  view.inert=true;dialog.hidden=false;detail.scrollTop=0;dismiss.focus({preventScroll:true});
 }
 function closeDetail(restore=true){
  if(opened===null)return;
  const i=opened;opened=null;dialog.hidden=true;view.inert=false;
  detail.replaceChildren();delete detail.dataset.materialId;title.textContent="";
  if(restore){list.scrollTop=previousScroll;select(i,true,false);list.scrollTop=previousScroll;}
 }
 function render(){
  closeDetail(false);const ticket=++epoch;selected=-1;rows=[];list.replaceChildren();
  label.textContent="コレクション\n第"+grade+"学年";prev.disabled=grade===1;next.disabled=grade===3;
  const visible=models.filter(m=>Number(m.id[0])===grade);empty.hidden=visible.length!==0;
  if(!visible.length){list.append(empty);list.scrollTop=0;view.focus({preventScroll:true});return;}
  const headings=add(list,"div","collection-columns");for(const t of ["教材","演習","受検","クリア","ノーミス"])add(headings,"span","",t);
  let unit="";
  for(const material of visible){
   const u=material.id.slice(0,3);if(u!==unit){unit=u;add(list,"h3","collection-unit","第"+u[1]+"単元"+(labels[u]?"　"+labels[u]:""));}
   const row=add(list,"button","collection-row");row.type="button";row.dataset.materialId=material.id;row.setAttribute("aria-haspopup","dialog");row.setAttribute("aria-controls","collectionDialog");
   add(row,"span","collection-material-number",material.id);
   const nameBox=add(row,"span","collection-material-name"),name=add(nameBox,"span","",material.name),warning=add(nameBox,"small","collection-warning collection-row-warning","記録確認不可");warning.hidden=true;
   const slots=["practice",...EXAM].map(series=>{const slot=add(row,"span","collection-summary-slot");slot.dataset.series=series;return slot;});
   const item={id:material.id,row,name,warning,slots,practice:null,exam:null,error:false};const index=rows.push(item)-1;
   row.addEventListener("click",()=>openDetail(index));row.addEventListener("focus",()=>{if(opened===null&&selected!==index)select(index,false,false);});
   void read(item,ticket);
  }
  list.scrollTop=0;select(0);
 }
 function switchGrade(delta){if(opened!==null)return;const change=grade+delta;if(change<1||change>3)return;grade=change;render();}
 function close(){closeDetail(false);epoch++;rows=[];selected=-1;list.replaceChildren();list.scrollTop=0;back();}
 function open(){grade=initialGrade(getMember());show();render();}
 prev.addEventListener("click",()=>switchGrade(-1));next.addEventListener("click",()=>switchGrade(1));document.getElementById("collectionBack").addEventListener("click",()=>{if(opened===null)close();});dismiss.addEventListener("click",()=>closeDetail());
 document.addEventListener("keydown",e=>{
  if(!isActive())return;
  if(opened!==null){
   // The collection below the shade is inert. Keep keyboard navigation inside the dialog.
   if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
   if(["Enter","Backspace","Escape","Tab","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(e.key)){
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat&&(e.key==="Enter"||e.key==="Backspace"))return;
    if(["Enter","Backspace","Escape"].includes(e.key)){closeDetail();return;}
    if(e.key==="Tab"){(document.activeElement===dismiss?detail:dismiss).focus({preventScroll:true});return;}
    if(e.key==="ArrowUp"||e.key==="ArrowDown")detail.scrollTop+=e.key==="ArrowUp"?-40:40;
    else if(e.key==="PageUp"||e.key==="PageDown")detail.scrollTop+=(e.key==="PageUp"?-1:1)*detail.clientHeight;
    else if(e.key==="Home"||e.key==="End")detail.scrollTop=e.key==="Home"?0:detail.scrollHeight;
   }
   return;
  }
  if(!interactionAllowed()||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter","Backspace"].includes(e.key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.key==="Backspace"){if(!e.repeat)close();return;}
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){switchGrade(e.key==="ArrowLeft"?-1:1);return;}
  if(e.key==="Enter"){if(!e.repeat&&selected>=0)openDetail(selected);return;}
  if(e.key==="ArrowUp"&&selected>0)select(selected-1);else if(e.key==="ArrowDown"&&selected>=0&&selected<rows.length-1)select(selected+1);
 },true);
 return Object.freeze({open,close});
}
root.MathLabCollection=Object.freeze({create,initialGrade});
})(window);
