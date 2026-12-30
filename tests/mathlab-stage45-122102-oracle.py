#!/usr/bin/env python3
"""122102 independent exact Fraction oracle. Source of fixed tables: formal v1 §§2–5."""
import argparse, collections, hashlib, json, math, pathlib, re, statistics, copy, random, bisect
from fractions import Fraction as F
C=collections.Counter
ID_COUNTS=[[5,10,10,10,10,10,10,15,20,0,0,0,0],[0,0,0,0,0,0,0,0,10,25,25,5,35],[1,2,2,2,3,3,3,4,10,15,15,5,35],[0,1,1,1,2,3,3,4,5,15,15,5,45],[0,0,1,1,1,2,2,3,4,13,13,5,55]]
TF_KEYS=[(2,1),(2,2),(3,1),(3,2),(3,3),(4,1),(4,2),(4,3),(4,4)]
TF=[[15,65,5,10,5,0,0,0,0],[0,0,5,30,25,5,15,15,5],[4,16,3,17,20,3,12,15,10],[3,12,2,13,20,2,13,20,15],[2,8,1,9,20,2,13,25,20]]
MAIN=[[20,20,25,25,10],[15,15,25,25,20],[10,15,25,25,25],[10,10,25,25,30],[5,10,25,25,35]]
LETTERS=[(100,0,0,0),(80,20,0,0),(60,20,10,10),(40,30,15,15),(30,30,20,20)]
SIGNS=[(2,2,16),(10,10,80),(8,8,64),(6,9,70),(5,10,75)]
FORMS=['MNMN','MNNM','NMMN','NMNM']
FORM_COUNTS=[[0]*4,[12,6,5,12],[12,6,5,12],[15,8,7,15],[19,9,8,19]]
MN_KEYS=[(1,0),(0,1),(2,0),(0,2),(1,1),(2,1),(1,2),(2,2)]
MN=[[0]*8,[2,2,5,4,5,6,7,4],[1,1,3,3,5,6,7,9],[1,1,5,4,3,9,8,14],[1,1,4,3,5,11,11,19]]
ID11=[[0]*4,[1,1,2,1],[1,1,2,1],[0,1,3,1],[0,1,3,1]]
BOUNDS=[(9,9,9,36,99),(9,9,9,48,99),(12,12,12,60,149),(16,15,12,60,199),(20,18,12,72,249)]
EXAM={'early':(8,(9,9,9,36,99),[2,4,0,1,1,0,0,0,0],[1,2,2,2,1],(10,5),(0,0,2)), 'middle':(6,(9,9,9,36,99),[0,0,0,2,1,0,1,1,1],[1,1,1,2,1],(9,7),(0,1,5)), 'late':(6,(16,15,12,48,99),[0,0,0,1,1,0,1,1,2],[0,1,1,2,2],(9,9),(0,0,6))}
P_TARGET=[[.25,.40,.30],[.25,.35,.40],[.25,.35,.40],[.20,.35,.45],[.20,.30,.50]]
E_TARGET={'early':[2,3,3],'middle':[2,3,3],'late':[2,2,4]}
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
def classify(group):
 fr=[x.denominator for x in group if x.denominator>1];out=set()
 if len(group)<2 or not fr:return out
 if len(fr)<len(group):out.add(2)
 if len(fr)>=2:
  ds=sorted(set(fr))
  if len(ds)==1:out.add(1)
  elif all(ds[-1]%d==0 for d in ds):out.add(3)
  elif all(math.gcd(a,b)==1 for i,a in enumerate(ds) for b in ds[i+1:]):out.add(4)
  else:out.add(5)
 return out
def answer_kind(q):return 'integer' if q.denominator==1 else 'proper' if abs(q)<1 else 'improper'
def derive(q,bounds,label=None):
 ic,nc,dc,lc,tc=bounds
 ck(q.get('type')=='linear' and q.get('variable') in 'xayb' and len(q.get('variable',''))==1,'typeOrLetter')
 v=q['variable'];ts=flat(q['expression'],v);length=len(ts);form=''.join(x[0] for x in ts)
 if length==2:ck(form=='MM','form');i=(4 if ts[1][2]=='-' else 0)+(2 if ts[0][1]<0 else 0)+(1 if ts[1][1]<0 else 0)
 elif length==3:ck(form in ('MMM','MNM','NMN'),'form');i={'MMM':8,'MNM':9,'NMN':10}[form]
 else:ck(length==4 and form in ['MMMM']+FORMS,'form');i=11 if form=='MMMM' else 12
 ck(q.get('id')==str(i),'idMismatch')
 for _,x,_,_ in ts:
  ck(abs(x.numerator)<= (ic if x.denominator==1 else nc) and x.denominator<=dc,'inputRange')
 fr=[x for _,x,_,_ in ts if x.denominator>1];ck(fr,'noFraction')
 groups={k:[e for t,_,_,e in ts if t==k] for k in 'MN'}
 flags=set();ans={};types=[];calcs=0
 for k,g in groups.items():
  sub=classify(g);flags|=sub;L=math.lcm(*(x.denominator for x in g));ck(L<=lc,'lcm')
  nums=[int(x*L) for x in g];ck(all(abs(x)<=tc for x in nums) and abs(sum(nums))<=tc,'convertedNumerators')
  a=sum(g,F(0));ck(abs(a.numerator)<=99 and a.denominator<=99 and (a.denominator==1 or abs(a)<=20),'answerRange')
  ans[k]=a
  if sub:types.append(answer_kind(a));calcs+=1
 ck(flags,'noFractionCalculation')
 m,n=ans['M'],ans['N'];ck(eval_ast(q['expression'],v)==(m,n),'independentArithmetic')
 ck(q.get('answer',{}).get('variable')==v and rat(q['answer']['coefficient'])==m and rat(q['answer']['constant'])==n,'wrongAnswer')
 if label is not None:ck(label.replace('−','-').replace(' ','')==display(q['expression']),'labelMismatch')
 sign='pos' if all(t[3]>0 for t in ts) else 'neg' if all(t[3]<0 for t in ts) else 'mix'
 key=tuple(sorted((k,x.numerator,x.denominator,e.numerator) for k,x,_,e in ts))
 ck(not q.get('attrs'),'unexpectedAttrs')
 return {'id':i,'length':length,'form':form,'tf':(length,len(fr)),'class':max(flags),'flags':sorted(flags),'mn':tuple(sum(t==k and x.denominator>1 for t,x,_,_ in ts) for k in 'MN'),'frac':len(fr),'proper':sum(abs(x)<1 for x in fr),'letter':v,'sign':sign,'m':m,'n':n,'zero':m==n==0,'mcancel':'N' in form and m==0 and n!=0,'ncancel':'N' in form and n==0 and m!=0,'key':key,'terms':ts,'types':types,'calcs':calcs}
def easy(rows):return [x['class']>2 for x in rows]==sorted(x['class']>2 for x in rows)
def practice(rs,s):
 k=s-1;vector(rs,'id',range(13),ID_COUNTS[k]);vector(rs,'tf',TF_KEYS,TF[k]);vector(rs,'class',range(1,6),MAIN[k]);vector(rs,'letter','xayb',LETTERS[k]);vector([x for x in rs if x['length']>=3],'sign',['pos','neg','mix'],SIGNS[k])
 vector([x for x in rs if x['id']==12],'form',FORMS,FORM_COUNTS[k]);vector([x for x in rs if x['id']==12],'mn',MN_KEYS,MN[k]);vector([x for x in rs if x['id']==11],'frac',range(1,5),ID11[k])
 if s<=2:ck(sum(x['proper'] for x in rs)==[130,144][k],'trueFractionFixed')
 ck(sum(x['m']==1 for x in rs)==5 and sum(x['m']==-1 for x in rs)==5 and sum(x['zero'] for x in rs)==3,'specialAnswer')
 vanish=[0,5,4,4,4][k];ck(sum(x['mcancel'] for x in rs)==sum(x['ncancel'] for x in rs)==vanish,'vanish')
 def block(a,b,i):ck(all(x['id']==i for x in rs[a:b]) and easy(rs[a:b]),'basicBlock')
 if s==1:
  for i,a in enumerate([0,5,10,15]):block(a,a+5,i)
  vector(rs[20:35],'id',[1,2,3],[5,5,5])
  for i,a in enumerate([35,40,45,50],4):block(a,a+5,i)
  vector(rs[55:80],'id',[4,5,6,7],[5,5,5,10])
  ck(all(x['id']==8 for x in rs[80:]) and [x['sign'] for x in rs[80:]]==['pos']*2+['neg']*2+['mix']*16 and easy(rs[80:82]) and easy(rs[82:84]),'S1ThreeOrder')
 if s==2:
  for a,b,i in [(0,10,8),(10,35,9),(35,60,10),(60,65,11)]:block(a,b,i)
  ck(all(x['id']==12 for x in rs[65:]),'S2ID12Order')
  for i,f in enumerate(FORMS):ck(all(x['form']==f for x in rs[65+5*i:70+5*i]) and easy(rs[65+5*i:70+5*i]),'S2ID12Block')
  vector(rs[85:],'form',FORMS,[7,1,0,7])
  for i,sig in zip([8,9,10,11,12],[(1,1,8),(3,2,20),(2,3,20),(1,1,3),(3,3,29)]):
   sub=[x for x in rs if x['id']==i];vector(sub,'sign',['pos','neg','mix'],sig);vector(sub,'letter','xa',[len(sub)*4//5,len(sub)//5])
 if s==3:ck([x['length'] for x in rs]==[2]*20+[3]*40+[4]*40,'S3Order')
 if s==4:vector(rs[:30],'length',[2,3,4],[15,15,0]);vector(rs[30:],'length',[2,3,4],[0,20,50])
def exam(rs,ph):
 _,_,tf,mc,proper,sign=EXAM[ph];vector(rs,'tf',TF_KEYS,tf);vector(rs,'class',range(1,6),mc);vector([x for x in rs if x['length']>=3],'sign',['pos','neg','mix'],sign)
 ck(sum(x['proper'] for x in rs)==proper[0] and sum(x['frac']-x['proper'] for x in rs)==proper[1],'examTrueFraction')
 ck(all(x['letter']=='x' for x in rs) and [x['length'] for x in rs]==sorted(x['length'] for x in rs),'examOrderLetter')
 ids=C(x['id'] for x in rs)
 if ph=='early':
  omitted=set([1,2,3])-{x['id'] for x in rs};ck(len(omitted)==1,'earlyOmitted');draw=omitted.pop();ck(ids==C({**{x:1 for x in range(1,8) if x!=draw},8:2}),'examID')
 else:
  ck(ids==C({8 if ph=='middle' else 11:1,9:1,10:1,12:3}),'examID')
  sub=[x for x in rs if x['id']==12];forms=C(x['form'] for x in sub);ck(forms['MNMN']==forms['NMNM']==1 and forms['MNNM']+forms['NMMN']==1,'examForms')
  draw='MNNM' if forms['MNNM'] else 'NMMN';ck(C(x['calcs'] for x in sub)==C({1:1,2:2}),'examGroupCount')
 ck(sum(abs(x['m'])==1 for x in rs)==1 and sum(x['zero'] for x in rs)<=1,'examSpecial')
 ck(sum(x['mcancel'] for x in rs)==sum(x['ncancel'] for x in rs)==(0 if ph=='early' else 1),'examVanish')
 return draw
def metrics(rs,bounds):
 data=[C(),C(),C()]
 for x in rs:
  for _,v,_,_ in x['terms']:
   if v.denominator==1:data[0][abs(v.numerator)]+=1
   else:data[1][abs(v.numerator)]+=1;data[2][v.denominator]+=1
 axis=[];scores=[]
 for count,m in zip(data,[bounds[0],bounds[1],bounds[2]-1]):
  N=sum(count.values());sq=sum(x*x for x in count.values());score=F(m*sq,N*N)-1 if N else None
  axis.append({'m':m,'N':N,'squareSum':sq,'normalized':str(score) if score is not None else None,'counts':dict(sorted(count.items()))});scores.append(score)
 value=sum((x*w for x,w in zip(scores,[1,1,2]) if x is not None),F(0))
 return {'frequencyAxes':axis,'weightedScore':str(value),'answerTypes':dict(C(t for x in rs for t in x['types'])),'fractionCount':sum(x['frac'] for x in rs),'properCount':sum(x['proper'] for x in rs)}
def checkrow(r):
 t=r['tag'];req=r['request'];z=r['result'];p=t['mode']=='practice';s=t.get('stage');ph=t.get('phase');bounds=BOUNDS[s-1] if p else EXAM[ph][1];n=100 if p else EXAM[ph][0]
 ck(z.get('ok') is True,'generationFailure');S=z['set'];ck(req['material']=='122102' and req['count']==len(S['questions'])==len(r['labels'])==len(r['identities'])==n,'questionCount')
 ck(all(S[k]==req[k] for k in ('material','mode','phase','seed')) and S['generationVersion']==1 and S['problemSetId']=='122102-main','requestCorrelation')
 rs=[]
 for i,(q,l,k) in enumerate(zip(S['questions'],r['labels'],r['identities'])):
  ck(q.get('number')==i+1+(100*(s-1) if p else 0),'number')
  x=derive(q,bounds,l);ck(tuple(tuple(v) for v in json.loads(k))==x['key'],'identityMismatch');rs.append(x)
 keys=[x['key'] for x in rs];ck(len(set(keys))==n,'duplicateInside')
 prior=[derive(q,BOUNDS[-1] if p else bounds)['key'] for q in req['previous']];ck(len(prior)==len(set(prior)),'duplicateHistory')
 overlap=len(set(keys)&set(prior))
 if p:ck(len(prior)==100*(s-1) and not overlap,'practiceHistory');practice(rs,s);draw=None
 else:ck(len(prior) in (0,n),'examHistory');draw=exam(rs,ph)
 if not p:
  plan=S.get('plan',{});ck(plan.get('drawId')==(draw if ph=='early' else None) and plan.get('drawForm')==(draw if ph!='early' else None),'drawPlan')
 return rs,{'tag':t,'seed':req['seed'],'overlap':overlap,'draw':draw,'timingMs':r['elapsedMs'],**metrics(rs,bounds)}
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
 details={};errors=[];ids=set();n=0;seen=set();group=collections.defaultdict(list);last={};count=0;negativeSource=None
 seeds={} if additional else {('p:%d:%d'%(x['series'],x['stage'])):x['seed'] for x in plan['seedPlan']['practice']}
 seeds.update({'e:%s:%d'%(x['phase'],x['series']):x['seed'] for x in plan['seedPlan']['additionalExam' if additional else 'exam']})
 for r in stream(path):
  count+=1;t=r['tag'];k=key(t)
  try:
   ck(k not in seen and seeds.get(k)==r['request']['seed'],'seedOrDuplicateRequest');seen.add(k)
   track=('p',t['series']) if t['mode']=='practice' else ('e',t['phase'])
   ck(r['request']['previous']==last.get(track,[]),'historyChain')
   rs,d=checkrow(r);q=r['result']['set']['questions'];last[track]=(last.get(track,[])+q) if t['mode']=='practice' else q
   n+=len(rs);ids.update(x['id'] for x in rs);details[k]=d;group[t.get('phase','S'+str(t.get('stage')))].append(d)
   if k=='p:0:1':negativeSource=r
  except Exception as e:errors.append({'tag':t,'code':str(e),'productCode':(r.get('result') or {}).get('code')})
 ckcount=count==(3000 if additional else 3500) and n==(20000 if additional else 70000) and seen==set(seeds)
 if not ckcount:errors.append({'code':'suiteCount','sets':count,'questions':n})
 summary={}
 for name,ds in group.items():
  f=sum(x['fractionCount'] for x in ds);pr=sum(x['properCount'] for x in ds);a=C()
  for d in ds:a.update(d['answerTypes'])
  timings=sorted(x['timingMs'] for x in ds)
  summary[name]={'sets':len(ds),'fractionCount':f,'properRate':pr/f,'answerTypes':dict(a),'answerTypeRates':{k:a[k]/sum(a.values()) for k in ('integer','proper','improper')},'timingMs':{'mean':statistics.mean(timings),'median':statistics.median(timings),'p95':timings[math.ceil(.95*len(timings))-1],'p99':timings[math.ceil(.99*len(timings))-1],'max':max(timings)},'recentOverlap':sum(x['overlap'] for x in ds),'overlapSets':sum(x['overlap']>0 for x in ds),'drawCounts':dict(C(str(x['draw']) for x in ds)),
   'effort':{'answerTargets':P_TARGET[int(name[1:])-1] if name.startswith('S') else E_TARGET[name], 'answerMeanDeviation':[statistics.mean((d['answerTypes'].get(k,0)/sum(d['answerTypes'].values())-P_TARGET[int(name[1:])-1][i]) if name.startswith('S') else d['answerTypes'].get(k,0)-E_TARGET[name][i] for d in ds) for i,k in enumerate(('integer','proper','improper'))], 'properGoal':([None,None,.55,.50,.45][int(name[1:])-1] if name.startswith('S') else None), 'properNearestGoalSets':(sum(d['properCount']==math.floor(d['fractionCount']*[None,None,.55,.50,.45][int(name[1:])-1]+.5) for d in ds) if name in ('S3','S4','S5') else None)}}
 return {'sha256':sha(path),'sets':count,'questions':n,'observedIDs':sorted(ids),'errors':errors,'groups':summary,'details':details},negativeSource
def binomial_distribution(n,p):
 w=[math.exp(math.lgamma(n+1)-math.lgamma(i+1)-math.lgamma(n-i+1)+i*math.log(p)+(n-i)*math.log1p(-p)) for i in range(n+1)];s=sum(w);return [x/s for x in w]
def wilson(x,n):
 p=x/n;z=1.95996398454;c=(p+z*z/(2*n))/(1+z*z/n);d=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+z*z/n);return [c-d,c+d]
def probability(groups):
 rng=random.Random(122102);counts=[groups['early']['drawCounts'].get(str(i),0) for i in (1,2,3)];n=sum(counts);obs=sum(x*x for x in counts);p0=binomial_distribution(n,1/3)
 def cdf(xs):
  a=0;out=[]
  for x in xs:a+=x;out.append(a)
  out[-1]=1;return out
 a_cdf=cdf(p0);cached={};hits=0
 for _ in range(100000):
  a=bisect.bisect_left(a_cdf,rng.random());rem=n-a
  if rem not in cached:cached[rem]=cdf(binomial_distribution(rem,.5))
  b=bisect.bisect_left(cached[rem],rng.random());c=rem-b;hits+=a*a+b*b+c*c>=obs
 result=[{'axis':'earlyOmittedID','counts':counts,'p':(hits+1)/100001,'95%Wilson':[wilson(c,n) for c in counts],'mcTrials':100000}]
 for ph in ('middle','late'):
  a=groups[ph]['drawCounts'].get('MNNM',0);b=groups[ph]['drawCounts'].get('NMMN',0);n=a+b;dist=binomial_distribution(n,.5);p=min(1,2*sum(dist[:min(a,b)+1]));result.append({'axis':ph+'Form','counts':[a,b],'p':p,'95%Wilson':[wilson(a,n),wilson(b,n)]})
 old=0
 for i,r in enumerate(sorted(result,key=lambda x:x['p'])):old=max(old,min(1,(3-i)*r['p']));r['holmP']=old
 return result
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
 neg('wrongID',lambda r:q(r).__setitem__('id','12'),'idMismatch')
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
 prob=probability(primary['groups']) if not primary['errors'] else []
 # S1/S2 baseline equality independently read actual raw rows; optimizer must not perturb these.
 s12=0;s12bad=0
 for a,b in zip(stream(d/'primary.jsonl'),stream(d/'frequency-contrast.jsonl')):
  if a['tag']['mode']=='practice' and a['tag']['stage']<=2:
   a.pop('elapsedMs');b.pop('elapsedMs');s12+=1;s12bad+=a!=b
 mandatory=all(not r['errors'] for r in results.values()) and all(x['passed'] for x in neg) and len(neg)==11 and all(x['passed'] for x in replay) and s12==200 and s12bad==0
 summary={'mandatoryPass':mandatory,'series':{k:{i:v for i,v in x.items() if i!='details'} for k,x in results.items()},'frequency':groups,'probability':prob,'negative':neg,'replay':replay,'S1S2NoOptimization':{'sets':s12,'mismatchedSets':s12bad},'effortTargets':{'practiceAnswerTypes':P_TARGET,'examAnswerCounts':E_TARGET,'properRate':[None,None,.55,.50,.45]}}
 (d/'independent-oracle-summary.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n');(d/'independent-oracle-data.json').write_text(json.dumps({'series':results,'frequencyPairs':pairs},indent=2,ensure_ascii=False)+'\n');print('mandatoryPass',mandatory,flush=True);raise SystemExit(not mandatory)
if __name__=='__main__':main()
