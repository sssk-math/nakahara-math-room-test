#!/usr/bin/env python3
"""Complete 3-term integer subdomain; never claim complete 122103 universe."""
import pathlib,runpy,itertools,json,math,sys
from collections import Counter,defaultdict
from fractions import Fraction as F
O=runpy.run_path(str(pathlib.Path(__file__).with_name('mathlab-stage46-122103-oracle.py')))
D=pathlib.Path(sys.argv[1]);D.mkdir(parents=True,exist_ok=True)
BOUNDS=O['BOUNDS'];EXAM=O['EXAM'];derive=O['derive'];stream=O['stream'];canon=O['canon_key'];answer_type=O['answer_type']
# ID0,1,4,5 group-leading; ID2/3 singleton-leading whose sign can vary.
FORMS={0:(1,(1,)),1:(1,(-1,)),2:(1,(-1,1)),3:(-1,(-1,1)),4:(-1,(1,)),5:(-1,(-1,))}
def domain(cap,ac,s1=False):
 cells=defaultdict(set);raw=Counter();keys=set()
 for id,(outer,sgs) in FORMS.items():
  for m,n in itertools.product([v for v in range(-cap,cap+1) if v],repeat=2):
   sign='pos' if m>0 and n>0 else 'neg' if m<0 and n<0 else 'mix'
   for s,mag,k in itertools.product(sgs,range(1,cap+1),('M','N')):
    a=m*outer+(s*mag if k=='M' else 0);b=n*outer+(s*mag if k=='N' else 0)
    if abs(a)>ac or abs(b)>ac:continue
    typ=answer_type(a,b);g=[(True,outer,[('M',F(m)),('N',F(n))]),(False,s,[(k,F(mag))])]
    key=canon(g);cells[(id,sign,typ)].add(key);keys.add(key);raw[(id,sign,typ)]+=1 if s1 else 2
 return cells,{'rawForms':sum(raw.values()),'canonicalKeys':len(keys),'cells':{str(k):{'rawForms':raw[k],'keys':len(v)} for k,v in cells.items()}}
def match(slots):
 assigned={}
 def dfs(i,seen):
  for k in sorted(slots[i]):
   if k in seen:continue
   seen.add(k)
   if k not in assigned or dfs(assigned[k],seen):assigned[k]=i;return True
  return False
 return sum(dfs(i,set()) for i in sorted(range(len(slots)),key=lambda i:len(slots[i])))
cache={};out={}
for s,cap in enumerate(BOUNDS,1):
 c=(cap[0],cap[1],s==1)
 if c not in cache:cache[c]=domain(*c)
 out['S'+str(s)]=cache[c][1]
assert [(x['rawForms'],x['canonicalKeys']) for x in out.values()]==[(46656,5832),(93312,5832),(93312,5832),(221184,13824),(432000,27000)]
tiny0,_=domain(1,2,True);assert max(map(len,tiny0.values()))<2 # proven initial tiny domain insufficient for two same-cell slots
tiny,_=domain(2,4,True);best=max(tiny.values(),key=len);assert len(best)>=2
toy=[]
for n,pool in [('sufficient',best),('residual1',set(sorted(best)[:1])),('excludeAll',set())]:
 for slots in (1,2):
  m=match([pool]*slots);assert m==min(slots,len(pool));toy.append({'case':n,'slots':slots,'available':len(pool),'matched':m})
report={'initialToyCap1MaximumCell':max(map(len,tiny0.values())),'toyCap2MaximumCell':len(best),'stageDomains':out,'toyMatching':toy,'fullArbitraryHistoryProven':False,'qualification':'all 3-term integer raw numeric forms under cap and output bounds; 3-term fractions and 4–6-term numeric full universe not enumerated'}
if len(sys.argv)>2:
 cases=[];total=0;multi=0;sets=0;last={};recent=0
 for r in stream(pathlib.Path(sys.argv[2])):
  if not r['result']['ok']:continue
  t=r['tag'];s=t.get('stage');ph=t.get('phase');bound=BOUNDS[s-1] if s else EXAM[ph][1];key=(bound[0],bound[1],s==1);track=('p',t['series']) if s else ('e',ph)
  if key not in cache:cache[key]=domain(*key)
  pools=cache[key][0];rs=[derive(q,bound,s==1) for q in r['result']['set']['questions']]
  prior=last.get(track,set());slots=[]
  for x in rs:
   if x['length']!=3 or x['isFrac']:multi+=1;continue
   k=(x['id'],x['innerSigns'][0],x['answerType']);pool=pools[k]-prior
   if not s and x['key'] in prior:pool=pools[k];recent+=1
   assert x['key'] in pool;slots.append(pool)
  m=match(slots);assert m==len(slots);total+=m;sets+=1
  cases.append({'tag':t,'3TermIntegerSlots':len(slots),'matched':m})
  current={x['key'] for x in rs};last[track]=prior|current if s else current
 report.update({'observedSets':sets,'threeTermIntegerMatchedSlots':total,'otherObservedWitnessSlots':multi,'recentOverlap3TermInteger':recent,'observedMatching':cases})
(D/'finite-domain.json').write_text(json.dumps(report,indent=2)+'\n');print('finite domains 5/5; toy matching 6/6; observed matched',report.get('threeTermIntegerMatchedSlots'))
