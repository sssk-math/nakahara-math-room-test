#!/usr/bin/env python3
"""Independent 122103 raw AST and exact Fraction oracle; formal 第1版 tables, no generator import."""
import argparse, collections, hashlib, json, math, pathlib, re, statistics, copy, random
from fractions import Fraction as F
C=collections.Counter
ID_COUNTS=[[5,5,5,15,10,10,5,15,10,10,10,0,0],[4,4,4,10,9,9,5,20,13,12,10,0,0],[3,3,3,9,6,6,5,17,12,12,10,14,0],[3,3,3,7,5,4,4,15,11,10,5,20,10],[2,2,2,6,4,4,3,17,10,10,0,20,20]]
BRACKETS=[(60,40,0),(50,50,0),(40,60,0),(30,60,10),(20,60,20)]
TERMS=[(50,50,0,0),(40,60,0,0),(30,50,20,0),(25,45,20,10),(20,40,20,20)]
TF_KEYS=[(n,f) for n in range(3,7) for f in (False,True)]
TF=[[48,2,47,3,0,0,0,0],[36,4,54,6,0,0,0,0],[26,4,43,7,16,4,0,0],[20,5,37,8,15,5,8,2],[15,5,30,10,15,5,15,5]]
LETTERS=[(100,0,0,0),(80,20,0,0),(60,20,10,10),(40,30,15,15),(30,30,20,20)]
SIGNS=[(49,21,70),(45,30,75),(32,32,96),(27,36,117),(20,40,140)]
ANSWER=[[85,4,4,6,1],[80,5,5,8,2],[75,7,7,8,3],[75,7,7,8,3],[75,7,7,8,3]]
FANSWER=[[1,2,2],[2,4,4],[3,6,6],[4,8,8],[5,10,10]]
# cap integer,final integer,converted numerator,brackets,inner terms,total terms
BOUNDS=[(9,20,99,2,2,4),(9,20,99,2,2,4),(9,25,99,2,3,5),(12,30,149,3,3,6),(15,40,149,3,3,6)]
EXAM={'early':(8,(9,20,99,2,2,4),(4,4,0),(3,5,0,0),0,(1,2,1,1,3,0,0)), 'middle':(6,(9,25,99,2,3,5),(2,4,0),(2,3,1,0),1,(0,2,0,1,2,1,0)), 'late':(6,(15,40,149,3,3,6),(1,4,1),(1,3,1,1),1,(0,1,0,0,3,1,1))}
GROUPS=[(0,1,2),(3,4,5),(10,),(6,),(7,8,9),(11,),(12,)]
PROPER=[.80,.75,.70,.65,.60]
def ck(x,s):
 if not x:raise ValueError(s)
def vector(xs,field,keys,counts):ck(C(x[field] for x in xs)==C({k:v for k,v in zip(keys,counts) if v}),field+'Distribution')
def rat(x):
 ck(isinstance(x,list) and len(x)==2 and all(type(a) is int for a in x) and x[1]>0 and math.gcd(abs(x[0]),x[1])==1,'answerPair');return F(*x)
def integer(e):
 ck(e.get('kind')=='integer' and isinstance(e.get('digits'),str) and re.fullmatch(r'0|[1-9][0-9]*',e['digits']),'integerFormat');return int(e['digits'])
def signed(e):
 if e.get('kind')=='unary':
  ck(e.get('op')=='-','positiveUnary');return -1,e['child']
 return 1,e
def scalar(e):
 s,e=signed(e)
 if e.get('kind')=='integer':return s*F(integer(e))
 ck(e.get('kind')=='fraction','scalarFormat')
 sn,n=signed(e['numerator']);a,b=integer(n),integer(e['denominator'])
 ck(b>=2 and a>=1 and math.gcd(a,b)==1,'unreducedOrInvalidInputFraction')
 ck(s*sn in (-1,1) and not(s==-1 and sn==-1),'doubleNegative')
 return F(s*sn*a,b)
def term(e,v):
 grouped=e.get('kind')=='group'
 if grouped:e=e['child']
 s,e=signed(e)
 if e.get('kind')=='variable':ck(e['name']==v,'variableMismatch');k='M';raw=F(s)
 elif e.get('kind')=='binary' and e.get('op')=='*':
  ck(e.get('multiplicationStyle')=='implicit' and e.get('right',{}).get('kind')=='variable' and e['right']['name']==v,'coefficientStructure')
  k='M';val=scalar(e['left']);ck(abs(val)!=1,'coefficientOneDisplay');ck(not(s==-1 and val<0),'doubleNegative');raw=s*val
 else:k='N';val=scalar(e);ck(not(s==-1 and val<0),'doubleNegative');raw=s*val
 ck(raw!=0 and (not grouped or raw<0),'zeroOrImproperGroup')
 return k,raw
def flat(e,v):
 if e.get('kind')=='binary' and e.get('op') in ('+','-'):
  a=flat(e['left'],v);k,x=term(e['right'],v);return a+[(k,x,e['op'],x if e['op']=='+' else -x)]
 k,x=term(e,v);return [(k,x,'+',x)]
def eval_ast(e,v):
 k=e.get('kind')
 if k=='integer':return F(0),F(integer(e))
 if k=='variable':ck(e['name']==v,'variableMismatch');return F(1),F(0)
 if k=='group':return eval_ast(e['child'],v)
 if k=='unary':
  ck(e['op']=='-','unary');a,b=eval_ast(e['child'],v);return -a,-b
 if k=='fraction':
  a,b=eval_ast(e['numerator'],v);c,d=eval_ast(e['denominator'],v);ck(not c and d!=0,'division');return a/d,b/d
 if k=='binary':
  a,b=eval_ast(e['left'],v);c,d=eval_ast(e['right'],v);op=e['op']
  if op=='+':return a+c,b+d
  if op=='-':return a-c,b-d
  if op=='*':ck(not(a and c),'nonlinear');return a*d+b*c,b*d
 raise ValueError('structure')
def display(e):
 k=e['kind']
 if k=='integer':return e['digits']
 if k=='variable':return e['name']
 if k=='fraction':return '('+display(e['numerator'])+')/('+display(e['denominator'])+')'
 if k=='group':return '('+display(e['child'])+')'
 if k=='unary':
  child=e['child'];s=display(child)
  if child['kind']=='binary' and not(child['op']=='*' and child.get('multiplicationStyle')=='implicit' and child['left']['kind'] in ('integer','decimal','fraction') and child['right']['kind']=='variable'):s='('+s+')'
  return e['op']+s
 if k=='binary':return display(e['left'])+('' if e['op']=='*' and e.get('multiplicationStyle')=='implicit' else e['op'])+display(e['right'])
 raise ValueError('display')
def outer_parts(e):
 if e.get('kind')=='binary' and e.get('op') in ('+','-'):
  return outer_parts(e['left'])+[(1 if e['op']=='+' else -1,e['right'])]
 return [(1,e)]
def original_groups(e,v):
 groups=[]
 for operator,node in outer_parts(e):
  # Raw AST outer signs are separate from the inner term signs. A prefix
  # unary minus before a multi-term group is an outside sign, not inner.
  if node.get('kind')=='unary':
   ck(node.get('op')=='-' and operator==1,'outsideUnary');operator=-1;node=node['child']
  if node.get('kind')=='group':
   inner=node['child'];ck(inner.get('kind')=='binary' and inner.get('op') in ('+','-'),'bracketMustBeMultiTerm')
   def nested(n):
    if n.get('kind')=='group':return True
    return any(nested(x) for x in n.values() if isinstance(x,dict))
   ck(not nested(inner),'nestedBracket');ts=flat(inner,v)
   groups.append((True,operator,[(k,effective) for k,x,op,effective in ts]))
  else:
   k,x=term(node,v);ck(x>0,'singletonMagnitude');groups.append((False,operator,[(k,x)]))
 return groups
def group_id(g):
 b=[x[0] for x in g];ops=[x[1] for x in g];p=sum(b);t=len(b)-p
 if p==1 and t==1:
  if b==[True,False]:return {(1,1):0,(1,-1):1,(-1,1):4,(-1,-1):5}[tuple(ops)]
  return 2 if ops[1]==1 else 3
 if p==2 and t==0:return {(1,1):6,(1,-1):7,(-1,1):8,(-1,-1):9}[tuple(ops)]
 if p==1 and t>=2:return 10
 if p==2 and t>=1:return 11
 if p==3 and t==0:return 12
 raise ValueError('IDStructure')
def canon_key(g):
 # compare exact JSON lexical representation to JS; brackets retained as
 # groups of length>=2 while singleton boundaries stay length1.
 def orient(s):
  a=[sorted([(k,(x*op*s).numerator,x.denominator) for k,x in ts]) for _,op,ts in g]
  a.sort(key=lambda z:json.dumps(z,separators=(',',':')))
  return json.dumps(a,separators=(',',':'))
 return min(orient(1),orient(-1))
def answer_type(a,b):
 if a==b==0:return 4
 if b==0:return 1
 if a==0:return 2
 return 3 if abs(a)==1 else 0
def fraction_answer(a,b):
 z=[abs(x) for x in (a,b) if x.denominator>1]
 return 0 if not z else 2 if max(z)>1 else 1
def maxrun(x):
 if not x:return 0
 m=c=1
 for a,b in zip(x,x[1:]):
  c=c+1 if a==b else 1;m=max(m,c)
 return m
def derive(q,bounds,s1=False,label=None):
 ic,ac,tc,pc,inner,nt=bounds
 v=q.get('variable');ck(q.get('type')=='linear' and v in ('x','a','y','b'),'typeOrLetter')
 g=original_groups(q['expression'],v);id=group_id(g);ck(q.get('id')==str(id),'idMismatch')
 brackets=sum(x[0] for x in g);length=sum(len(ts) for _,_,ts in g);ck(1<=brackets<=pc and 3<=length<=nt,'bracketTermCounts')
 inners=[];mixed=[];outside=[];allterms=[]
 for par,outer,ts in g:
  if par:
   ck(2<=len(ts)<=inner and {k for k,x in ts}=={'M','N'},'innerTermTypes')
   if s1:ck(ts[0][0]=='M','S1LetterFirst')
   sign='pos' if all(x>0 for k,x in ts) else 'neg' if all(x<0 for k,x in ts) else 'mix';inners.append(sign)
   if sign=='mix':mixed.append(ts[0][1]>0)
  else:outside.append(outer>0)
  for k,x in ts:
   ck(x and abs(x.numerator)<=(ic if x.denominator==1 else 9) and x.denominator<=6,'inputRange')
   allterms.append((k,x*outer))
 frac=[(k,x) for k,x in allterms if x.denominator>1];ck(len(frac)<=2,'fractionCount')
 if frac:ck(any(sum(j==k for j,y in allterms)>=2 for k,x in frac),'noFractionCalculation')
 ans={}
 for k in 'MN':
  xs=[x for j,x in allterms if j==k];L=math.lcm(*(x.denominator for x in xs));ck(L<=12,'lcm')
  ns=[int(x*L) for x in xs];ck(all(abs(n)<=tc for n in ns) and abs(sum(ns))<=tc,'convertedNumerators')
  a=sum(xs,F(0));ck(abs(a)<=ac if a.denominator==1 else abs(a.numerator)<=60 and a.denominator<=12 and abs(a)<=10,'answerRange');ans[k]=a
 a,b=ans['M'],ans['N'];ck(eval_ast(q['expression'],v)==(a,b),'independentArithmetic')
 ck(q.get('answer',{}).get('variable')==v and rat(q['answer']['coefficient'])==a and rat(q['answer']['constant'])==b,'wrongAnswer')
 fa=fraction_answer(a,b)
 if frac and fa==0:ck(len(frac)==2 and frac[0][0]==frac[1][0] and (frac[0][1]+frac[1][1]).denominator==1,'integerFractionAnswer')
 if label is not None:ck(label.replace('−','-').replace(' ','')==display(q['expression']),'labelMismatch')
 ck(not q.get('attrs'),'unexpectedAttrs')
 return {'id':id,'groups':g,'key':canon_key(g),'brackets':brackets,'length':length,'tf':(length,bool(frac)),'isFrac':bool(frac),'fracCount':len(frac),'proper':sum(abs(x)<1 for k,x in frac),'letter':v,'innerSigns':inners,'mixedFirst':mixed,'outside':outside,'a':a,'b':b,'answerType':answer_type(a,b),'fractionAnswer':fa,'terms':allterms}
def practice(rs,s):
 k=s-1
 vector(rs,'id',range(13),ID_COUNTS[k]);vector(rs,'brackets',[1,2,3],BRACKETS[k]);vector(rs,'length',range(3,7),TERMS[k]);vector(rs,'tf',TF_KEYS,TF[k]);vector(rs,'letter','xayb',LETTERS[k])
 ck(C(t for x in rs for t in x['innerSigns'])==C(dict(zip(['pos','neg','mix'],SIGNS[k]))),'innerSignDistribution')
 vector(rs,'answerType',range(5),ANSWER[k]);vector([x for x in rs if x['isFrac']],'fractionAnswer',[0,1,2],FANSWER[k])
 if s in (1,2):
  limits=[(0,15),(15,50),(50,60),(60,65),(65,100)] if s==1 else [(0,12),(12,40),(40,50),(50,55),(55,100)]
  for (a,b),ids in zip(limits,[(0,1,2),(3,4,5),(10,),(6,),(7,8,9)]):
   sub=rs[a:b];ck(all(x['id'] in ids for x in sub),'fixedBlock');ck([x['isFrac'] for x in sub]==sorted(x['isFrac'] for x in sub),'integerBeforeFraction')
def exam(rs,ph):
 _,_,br,terms,fc,groups=EXAM[ph];vector(rs,'brackets',[1,2,3],br);vector(rs,'length',range(3,7),terms)
 ck([x['brackets'] for x in rs]==sorted(x['brackets'] for x in rs) and all(x['letter']=='x' for x in rs),'examOrderLetter')
 ck(sum(x['isFrac'] for x in rs)==fc,'examFractionCount');ck(all(x['brackets']==2 and x['length']==4 for x in rs if x['isFrac']),'examFractionStructure')
 ck([sum(x['id'] in ids for x in rs) for ids in GROUPS]==list(groups),'examGroupQuota')
 return [[x['id'] for x in rs if x['id'] in ids] for ids in GROUPS]
def metrics(rs,bounds,prior=None):
 data=[C(),C(),C()]
 for x in (prior or [])+rs:
  for _,v in x['terms']:
   if v.denominator==1:data[0][abs(v.numerator)]+=1
   else:data[1][abs(v.numerator)]+=1;data[2][v.denominator]+=1
 axis=[];scores=[]
 for count,m in zip(data,[bounds[0],9,5]):
  N=sum(count.values());sq=sum(x*x for x in count.values());score=F(m*sq,N*N)-1 if N else None
  axis.append({'m':m,'N':N,'squareSum':sq,'normalized':str(score) if score is not None else None,'counts':dict(sorted(count.items()))});scores.append(score)
 value=sum((x*w for x,w in zip(scores,[1,1,2]) if x is not None),F(0))
 mixed=[v for x in rs for v in x['mixedFirst']];outside=[v for x in rs for v in x['outside']];answers=[v>0 for x in rs for v in (x['a'],x['b']) if v]
 return {'frequencyAxes':axis,'weightedScore':str(value),'fractCount':sum(x['fracCount'] for x in rs),'properCount':sum(x['proper'] for x in rs),'mixedFirstPositive':sum(mixed),'mixedFirstTotal':len(mixed),'outsidePositive':sum(outside),'outsideTotal':len(outside),'answerComponentPositive':sum(answers),'answerComponentTotal':len(answers),'sameIDMaxRun':maxrun([x['id'] for x in rs]),'sameAnswerMaxRun':maxrun([(x['a'],x['b']) for x in rs])}
def checkrow(r,priorFacts=None):
 t=r['tag'];req=r['request'];z=r['result'];p=t['mode']=='practice';s=t.get('stage');ph=t.get('phase');bounds=BOUNDS[s-1] if p else EXAM[ph][1];n=100 if p else EXAM[ph][0]
 ck(z.get('ok') is True,'generationFailure');S=z['set'];ck(req['material']=='122103' and req['count']==len(S['questions'])==len(r['labels'])==len(r['identities'])==n,'questionCount')
 ck(all(S[k]==req[k] for k in ('material','mode','phase','seed')) and S['generationVersion']==1 and S['problemSetId']=='122103-main','requestCorrelation')
 rs=[]
 for i,(q,l,k) in enumerate(zip(S['questions'],r['labels'],r['identities'])):
  ck(q.get('number')==i+1+(100*(s-1) if p else 0),'number');x=derive(q,bounds,s==1,l);ck(k==x['key'],'identityMismatch');rs.append(x)
 keys=[x['key'] for x in rs];ck(len(set(keys))==n,'duplicateInside')
 prior=priorFacts if priorFacts is not None else [derive(q,BOUNDS[-1] if p else bounds) for q in req['previous']]
 pk=[x['key'] for x in prior];ck(len(pk)==len(set(pk)),'duplicateHistory');overlap=len(set(keys)&set(pk))
 if p:ck(len(pk)==100*(s-1) and not overlap,'practiceHistory');practice(rs,s);draw=None
 else:ck(len(pk) in (0,n),'examHistory');draw=exam(rs,ph)
 plan=S.get('plan',{});ck(plan.get('fractionCount')==sum(x['isFrac'] for x in rs),'planFractionCount')
 # plan drawIds may include all group slots or random groups only; compare
 # randomized draw groups independently and record actual raw ID counts.
 if p:ck(plan.get('drawIds')==[],'practiceDrawPlan')
 else:
  ids=plan.get('drawIds')
  ck(isinstance(ids,list),'examDrawPlan')
  ck(C(ids)==C(x['id'] for x in rs),'examDrawPlan');order=[next(i for i,g in enumerate(GROUPS) if x in g) for x in ids];ck(order==sorted(order),'examDrawGroupOrder')
 return rs,{'tag':t,'seed':req['seed'],'overlap':overlap,'draw':draw,'timingMs':r['elapsedMs'],**metrics(rs,bounds,prior if p and s>=3 else None)}
def key(t):return 'p:%d:%d'%(t['series'],t['stage']) if t['mode']=='practice' else 'e:%s:%d'%(t['phase'],t['series'])
def stream(path):
 with path.open() as f:
  for l in f:yield json.loads(l)
def sha(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def inspect(path,plan,additional=False):
 details={};errors=[];ids=set();n=0;seen=set();group=collections.defaultdict(list);last={};facts={};count=0;negativeSource=None
 seeds={} if additional else {'p:%d:%d'%(x['series'],x['stage']):x['seed'] for x in plan['seedPlan']['practice']}
 seeds.update({'e:%s:%d'%(x['phase'],x['series']):x['seed'] for x in plan['seedPlan']['additionalExam' if additional else 'exam']})
 for r in stream(path):
  count+=1;t=r['tag'];k=key(t)
  try:
   ck(k not in seen and seeds.get(k)==r['request']['seed'],'seedOrDuplicateRequest');seen.add(k)
   track=('p',t['series']) if t['mode']=='practice' else ('e',t['phase']);ck(r['request']['previous']==last.get(track,[]),'historyChain')
   rs,d=checkrow(r,facts.get(track,[]));q=r['result']['set']['questions'];last[track]=last.get(track,[])+q if t['mode']=='practice' else q;facts[track]=facts.get(track,[])+rs if t['mode']=='practice' else rs
   n+=len(rs);ids.update(x['id'] for x in rs);details[k]=d;group[t.get('phase','S'+str(t.get('stage')))].append(d)
   if k=='p:0:1':negativeSource=r
  except Exception as e:errors.append({'tag':t,'code':str(e),'productCode':(r.get('result') or {}).get('code')})
 if count!=(3000 if additional else 3500) or n!=(20000 if additional else 70000) or seen!=set(seeds):errors.append({'code':'suiteCount','sets':count,'questions':n})
 summary={}
 for name,ds in group.items():
  f=sum(x['fractCount'] for x in ds);pr=sum(x['properCount'] for x in ds);timings=sorted(x['timingMs'] for x in ds)
  goal=PROPER[int(name[1:])-1] if name.startswith('S') else None
  sign={}
  for prefix in ('mixedFirst','outside','answerComponent'):
   a=sum(d[prefix+'Positive'] for d in ds);b=sum(d[prefix+'Total'] for d in ds);sign[prefix]={'positive':a,'total':b,'rate':a/b if b else None}
  summary[name]={'sets':len(ds),'fractionCount':f,'properRate':pr/f if f else None,'properGoal':goal,'properNearestGoalSets':sum(abs(d['properCount']-goal*d['fractCount'])<=.5000001 for d in ds) if goal is not None else None,'signBias':sign,'maxSameIDRun':max(d['sameIDMaxRun'] for d in ds),'maxSameAnswerRun':max(d['sameAnswerMaxRun'] for d in ds),'timingMs':{'mean':statistics.mean(timings),'median':statistics.median(timings),'p95':timings[math.ceil(.95*len(timings))-1],'p99':timings[math.ceil(.99*len(timings))-1],'max':max(timings)},'recentOverlap':sum(x['overlap'] for x in ds),'overlapSets':sum(x['overlap']>0 for x in ds)}
 return {'sha256':sha(path),'sets':count,'questions':n,'observedIDs':sorted(ids),'errors':errors,'groups':summary,'details':details},negativeSource
def probability(details):
 rng=random.Random(122103);out=[]
 for ph in EXAM:
  sets=[d['draw'] for d in details.values() if d['tag'].get('phase')==ph]
  for g,ids in enumerate(GROUPS):
   if len(ids)==1:continue
   rows=[r[g] for r in sets];slots=sum(map(len,rows))
   if not slots:continue
   count=C(i for r in rows for i in r);N=len(rows);matrix=[[r.count(i) for i in ids] for r in rows];sample=[[] for _ in ids]
   # Bootstrap complete exam sets, not individual correlated questions.
   for _ in range(2000):
    reps=C(rng.randrange(N) for _ in range(N));sums=[sum(matrix[j][i]*mult for j,mult in reps.items()) for i in range(len(ids))]
    for i,v in enumerate(sums):sample[i].append(v/slots)
   ints=[]
   for a in sample:a.sort();ints.append([a[49],a[1949]])
   out.append({'phase':ph,'group':g+1,'ids':list(ids),'counts':[count[i] for i in ids],'sets':N,'slots':slots,'uniformBaseline':1/len(ids),'clusterBootstrap95CI':ints,'bootstrapReplicates':2000})
 return out
def compare_freq(a,b):
 pairs=[];groups=collections.defaultdict(C);scores=collections.defaultdict(lambda:[F(0),F(0)])
 for k,x in a['details'].items():
  if k not in b['details']:continue
  y=b['details'][k];ds=[]
  for i,j in zip(x['frequencyAxes'],y['frequencyAxes']):
   ds.append(str(F(i['normalized'])-F(j['normalized'])) if i['normalized'] is not None and j['normalized'] is not None else None)
  d=F(x['weightedScore'])-F(y['weightedScore']);cl='improved' if d<0 else 'worsened' if d>0 else 'equal';name=x['tag'].get('phase','S'+str(x['tag'].get('stage')));groups[name][cl]+=1;scores[name][0]+=F(x['weightedScore']);scores[name][1]+=F(y['weightedScore'])
  for i,v in enumerate(ds):
   if v is not None:groups[name]['axis%d_%s'%(i,'improved' if F(v)<0 else 'worsened' if F(v)>0 else 'equal')]+=1
  pairs.append({'key':k,'group':name,'weightedDifference':str(d),'axisDifferences':ds,'comparison':cl})
 for name,(a,b) in scores.items():groups[name]['weightedOnSum']=str(a);groups[name]['weightedOffSum']=str(b);groups[name]['relativeImprovementPercent']=float(100*(b-a)/b) if b else None
 return pairs,groups
def negatives(row):
 out=[]
 def neg(name,fn,expected):
  r=copy.deepcopy(row);fn(r)
  try:checkrow(r);code='UNDETECTED'
  except Exception as e:code=str(e)
  out.append({'case':name,'expected':expected,'actual':code,'passed':code==expected})
 def q(r):return r['result']['set']['questions'][0]
 neg('wrongID',lambda r:q(r).__setitem__('id','99'),'idMismatch')
 neg('wrongAnswer',lambda r:q(r)['answer'].__setitem__('coefficient',[999,1]),'wrongAnswer')
 neg('wrongNumber',lambda r:q(r).__setitem__('number',2),'number')
 neg('wrongPhase',lambda r:r['result']['set'].__setitem__('phase',2),'requestCorrelation')
 neg('wrongLabel',lambda r:r['labels'].__setitem__(0,'illegal'),'labelMismatch')
 neg('wrongKey',lambda r:r['identities'].__setitem__(0,'[]'),'identityMismatch')
 neg('wrongType',lambda r:q(r).__setitem__('type','numeric'),'typeOrLetter')
 neg('forgedAttrs',lambda r:q(r).__setitem__('attrs',{'class':8}),'unexpectedAttrs')
 neg('missingQuestion',lambda r:r['result']['set']['questions'].pop(),'questionCount')
 def duplicate(r):
  q2=copy.deepcopy(q(r));q2['number']=2;r['result']['set']['questions'][1]=q2;r['labels'][1]=r['labels'][0];r['identities'][1]=r['identities'][0]
 neg('duplicate',duplicate,'duplicateInside')
 neg('failedGeneration',lambda r:r.__setitem__('result',{'ok':False,'code':'SEARCH_LIMIT_UNPROVEN'}),'generationFailure')
 return out
def main():
 ap=argparse.ArgumentParser();ap.add_argument('directory');ap.add_argument('--additional',action='store_true');args=ap.parse_args();d=pathlib.Path(args.directory);plan=json.loads((d/'preregistered-plan.json').read_text());results={};sample=None
 if args.additional:
  for n in ('additional','additional-replay'):
   results[n],_=inspect(d/(n+'.jsonl'),plan,True);print(n,results[n]['questions'],len(results[n]['errors']),flush=True)
  count=0;mismatch=0
  for a,b in zip(stream(d/'additional.jsonl'),stream(d/'additional-replay.jsonl')):
   a.pop('elapsedMs');b.pop('elapsedMs');count+=1;mismatch+=a!=b
  ok=all(not r['errors'] for r in results.values()) and count==3000 and not mismatch
  summ={'mandatoryPass':ok,'sets':count,'questions':20000 if ok else results['additional']['questions'],'replayMismatchedSets':mismatch,'series':{k:{i:v for i,v in x.items() if i!='details'} for k,x in results.items()},'basicCountIncrement':0,'supplementalCount':20000}
  (d/'additional-oracle-summary.json').write_text(json.dumps(summ,indent=2)+'\n');(d/'additional-oracle-data.json').write_text(json.dumps(results,indent=2)+'\n');print('supplemental mandatoryPass',ok,flush=True);raise SystemExit(not ok)
 for n in ('primary','same-process-replay','separate-process-replay','frequency-contrast'):
  results[n],r=inspect(d/(n+'.jsonl'),plan);sample=sample or r;print(n,results[n]['questions'],len(results[n]['errors']),flush=True)
 primary=results['primary'];pairs,groups=compare_freq(primary,results['frequency-contrast']);neg=negatives(sample) if sample else []
 replay=[]
 for n in ('same-process-replay','separate-process-replay'):
  mismatch=0;count=0
  for a,b in zip(stream(d/'primary.jsonl'),stream(d/(n+'.jsonl'))):
   a.pop('elapsedMs');b.pop('elapsedMs');mismatch+=a!=b;count+=1
  replay.append({'name':n,'sets':count,'mismatched':mismatch,'passed':count==3500 and not mismatch})
 prob=probability(primary['details']) if not primary['errors'] else []
 # S1/S2 baseline equality independently read actual raw rows; optimizer must not perturb these.
 s12=0;s12bad=0
 for a,b in zip(stream(d/'primary.jsonl'),stream(d/'frequency-contrast.jsonl')):
  if a['tag']['mode']=='practice' and a['tag']['stage']<=2:
   a.pop('elapsedMs');b.pop('elapsedMs');s12+=1;s12bad+=a!=b
 mandatory=all(not r['errors'] for r in results.values()) and all(x['passed'] for x in neg) and len(neg)==11 and all(x['passed'] for x in replay) and s12==200 and s12bad==0
 summary={'mandatoryPass':mandatory,'series':{k:{i:v for i,v in x.items() if i!='details'} for k,x in results.items()},'frequency':groups,'probability':prob,'negative':neg,'replay':replay,'S1S2NoOptimization':{'sets':s12,'mismatchedSets':s12bad},'effortTargets':{'properRate':PROPER,'signBias':'descriptive','adjacency':'descriptive','frequency':'cumulative S3–5'}}
 (d/'independent-oracle-summary.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n');(d/'independent-oracle-data.json').write_text(json.dumps({'series':results,'frequencyPairs':pairs},indent=2,ensure_ascii=False)+'\n');print('mandatoryPass',mandatory,flush=True);raise SystemExit(not mandatory)
if __name__=='__main__':main()
