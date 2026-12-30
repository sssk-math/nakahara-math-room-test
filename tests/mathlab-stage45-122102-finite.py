#!/usr/bin/env python3
"""T09: independent denominator and bounded numeric enumeration; no generator import."""
import pathlib,runpy,itertools,json,hashlib,zipfile,math,sys
from collections import Counter,defaultdict
from fractions import Fraction as F
T=runpy.run_path(str(pathlib.Path(__file__).with_name('mathlab-stage45-122102-oracle.py')))
D=pathlib.Path(sys.argv[1]);D.mkdir(parents=True,exist_ok=True)
FORMS=T['FORMS'];TF=T['TF'];TF_KEYS=T['TF_KEYS'];BOUNDS=T['BOUNDS'];EXAM=T['EXAM'];IDS=T['ID_COUNTS'];MN=T['MN'];MN_KEYS=T['MN_KEYS'];ID11=T['ID11'];classify=T['classify'];derive=T['derive'];stream=T['stream']
def shapes(i):return ['MM'] if i<8 else ['MMM'] if i==8 else ['MNM'] if i==9 else ['NMN'] if i==10 else ['MMMM'] if i==11 else FORMS
def denominator_domain():
 out={}
 for mode,phs,bs in [('practice',range(1,6),BOUNDS),('exam',list(EXAM),[EXAM[x][1] for x in EXAM])]:
  for j,(phase,cap) in enumerate(zip(phs,bs)):
   ids=[i for i,n in enumerate(IDS[j]) if n] if mode=='practice' else list(range(1,9)) if phase=='early' else [8,9,10,12] if phase=='middle' else [9,10,11,12]
   tf=TF[j] if mode=='practice' else EXAM[phase][2]
   slots=set(k for k,n in zip(TF_KEYS,tf) if n);n=0;tight=0;classes=Counter();layouts=Counter()
   for i in ids:
    for form in shapes(i):
     for ds in itertools.product(range(1,cap[2]+1),repeat=len(form)):
      if (len(form),sum(x>1 for x in ds)) not in slots:continue
      groups={k:[d for t,d in zip(form,ds) if k==t] for k in 'MN'}
      if any(math.lcm(*g)>cap[3] for g in groups.values()):continue
      flags=set().union(*(classify([F(1,d) for d in g]) for g in groups.values()));
      if not flags:continue
      if mode=='practice' and i==12 and not MN[j][MN_KEYS.index(tuple(sum(d>1 for d in groups[k]) for k in 'MN'))]:continue
      n+=1;classes[max(flags)]+=1;layouts[form]+=1
      if mode=='practice' and i==11 and not ID11[j][sum(x>1 for x in ds)-1]:continue
      tight+=1
   out[f'{mode}/{phase}']={'priorComparableDenominatorTemplates':n,'restrictedID11Templates':tight,'classes':dict(classes),'forms':dict(layouts)}
 return out
def two_domain(cap):
 ic,nc,dc,lc,tc=cap;values=[F(n) for n in range(1,ic+1)]+[F(n,d) for d in range(2,dc+1) for n in range(1,nc+1) if math.gcd(n,d)==1]
 signed=values+[-v for v in values];groups=defaultdict(set);raws=0;allkeys=set()
 for a,b,op in itertools.product(signed,signed,[1,-1]):
  fr=[v for v in (a,b) if v.denominator>1]
  if not fr:continue
  L=math.lcm(a.denominator,b.denominator);m=a+b*op
  if L>lc or max(abs(a*L),abs(b*L),abs(m*L))>tc:continue
  if abs(m.numerator)>99 or m.denominator>99 or m.denominator!=1 and abs(m)>20:continue
  cl=max(classify([a,b]));i=(4 if op==-1 else 0)+(2 if a<0 else 0)+(1 if b<0 else 0)
  category='zero' if m==0 else 'plus' if m==1 else 'minus' if m==-1 else 'ordinary'
  k=tuple(sorted([('M',a.numerator,a.denominator,a.numerator),('M',b.numerator,b.denominator,op*b.numerator)]));groups[(i,len(fr),sum(abs(x)<1 for x in fr),cl,category)].add(k);raws+=1;allkeys.add(k)
 return groups,{'rawForms':raws,'canonicalKeys':len(allkeys),'cells':{str(k):len(v) for k,v in groups.items()}}
def match(slots):
 assigned={}
 def dfs(i,seen):
  for k in sorted(slots[i]):
   if k in seen:continue
   seen.add(k)
   if k not in assigned or dfs(assigned[k],seen):assigned[k]=i;return True
  return False
 return sum(dfs(i,set()) for i in sorted(range(len(slots)),key=lambda i:len(slots[i])))
groups=denominator_domain();prior=[990,27624,72326,72205,81716,898,20526,60637]
assert list(x['priorComparableDenominatorTemplates'] for x in groups.values())==prior
tiny,_=two_domain((2,2,3,6,99));eligible=max(tiny.values(),key=len);assert len(eligible)>=2;toy=[]
for name,pool in [('sufficient',eligible),('residual1',set(sorted(eligible)[:1])),('excludeAll',set())]:
 for n in (1,2):
  m=match([pool]*n);assert m==min(n,len(pool));toy.append({'case':name,'slots':n,'available':len(pool),'matched':m})
out={'denominatorTemplates':groups,'priorComparableTotal':sum(prior),'toyMatching':toy,'qualification':'denominator templates do not prove full numeric domain; bounded numeric 2-term complete within cap; multi-term arbitrary-history full allocation unproved','fullArbitraryHistoryProven':False}
if len(sys.argv)>2:
 cache={};results=[];total=0;multi=0;count=0
 for r in stream(pathlib.Path(sys.argv[2])):
  if not r['result']['ok']:continue
  t=r['tag'];s=t.get('stage');ph=t.get('phase');cap=BOUNDS[s-1] if s else EXAM[ph][1]
  if cap not in cache:cache[cap]=two_domain(cap)
  allkeys=cache[cap][0];rs=[derive(q,cap) for q in r['result']['set']['questions']]
  priorKeys={derive(q,BOUNDS[-1] if s else cap)['key'] for q in r['request']['previous']}
  slots=[]
  for x in rs:
   if x['length']!=2:multi+=1;continue
   m=x['m'];category='zero' if m==0 else 'plus' if m==1 else 'minus' if m==-1 else 'ordinary'
   k=(x['id'],x['frac'],x['proper'],x['class'],category);pool=allkeys[k]-priorKeys
   # Recent exam repetition is an effort target. If observed overlap exists,
   # retain and report, rather than treating its absence as a hard proof.
   if not s and x['key'] in priorKeys:pool=allkeys[k]
   assert x['key'] in pool;slots.append(pool)
  num=match(slots);assert num==len(slots);total+=num;count+=1
  results.append({'tag':t,'twoTermSlots':len(slots),'matched':num})
 out.update({'observedSets':count,'twoTermMatchedSlots':total,'multiTermObservedWitnessSlots':multi,'numericDomains':{str(k):v[1] for k,v in cache.items()},'observedMatching':results})
(D/'finite-domain.json').write_text(json.dumps(out,indent=2)+'\n');print('denominator templates',sum(prior),'toy matching',len(toy),'observed matched',out.get('twoTermMatchedSlots'))
