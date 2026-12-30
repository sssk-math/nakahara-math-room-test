#!/usr/bin/env python3
"""Independent Python 122101 oracle, reading only raw question AST and preregistered plan."""
import argparse, collections, hashlib, json, math, pathlib, re, statistics, copy
from fractions import Fraction
C=collections.Counter
ID_COUNTS=[
 [5,10,10,10,10,10,10,10,25,0,0,0,0],
 [0,0,0,0,0,0,0,0,5,25,25,5,40],
 [0,2,2,2,2,2,2,3,10,15,15,5,40],
 [0,1,1,1,1,2,2,2,5,15,15,5,50],
 [0,0,1,0,1,1,1,1,5,12,13,5,60]]
LETTERS=[{'x':100},{'x':80,'a':20},{'x':60,'a':20,'y':10,'b':10},{'x':40,'a':30,'y':15,'b':15},{'x':30,'a':30,'y':20,'b':20}]
LIMIT=[9,9,12,16,20]
SIGNS=[(2,3,20),(10,10,80),(8,9,68),(9,9,72),(10,9,76)]
FORMS=['MNMN','MNNM','NMMN','NMNM']
FORM_COUNTS=[(0,0,0,0),(10,10,10,10),(10,10,10,10),(13,12,12,13),(15,15,15,15)]
TERM_COUNTS=[(75,25,0),(0,55,45),(15,40,45),(10,35,55),(5,30,65)]
EXAMS={'early':(10,9,(7,3,0),(0,0,3)), 'middle':(8,9,(0,4,4),(0,1,7)), 'late':(8,16,(1,2,5),(0,0,7))}
def expect(flag,code):
 if not flag:raise ValueError(code)
def canon(x):return json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False)
def norm(x):
 return re.sub(r'\s+','',str(x)).replace('−','-').replace('＋','+').replace('（','(').replace('）',')').replace('\\left','').replace('\\right','')
def eval_ast(e,v):
 k=e.get('kind')
 if k=='integer':return Fraction(0),Fraction(int(e['digits']))
 if k=='variable':
  expect(e['name']==v,'variableMismatch');return Fraction(1),Fraction(0)
 if k=='unary':
  expect(e['op'] in '-+','operator');a,b=eval_ast(e['child'],v);return (a,b) if e['op']=='+' else (-a,-b)
 if k=='group':return eval_ast(e['child'],v)
 if k=='binary':
  a,b=eval_ast(e['left'],v);c,d=eval_ast(e['right'],v);o=e['op']
  if o=='+':return a+c,b+d
  if o=='-':return a-c,b-d
  if o=='*':
   expect(not(a and c),'nonlinear');return a*d+b*c,b*d
 raise ValueError('structure')
def unsigned_int(e):
 expect(e.get('kind')=='integer','integerTerm')
 s=e.get('digits','')
 expect(isinstance(s,str) and re.fullmatch(r'0|[1-9][0-9]*',s) is not None,'integerFormat')
 return int(s)
def term(e,v):
 original=e; groups=0; neg=1
 if e.get('kind')=='group':
  groups+=1;e=e['child']
 if e.get('kind')=='unary':
  expect(e.get('op')=='-','positiveUnary');neg=-1;e=e['child']
 if e.get('kind')=='integer':k='N';raw=neg*unsigned_int(e)
 elif e.get('kind')=='variable':expect(e['name']==v,'variableMismatch');k='M';raw=neg
 elif e.get('kind')=='binary' and e.get('op')=='*':
  expect(e.get('multiplicationStyle')=='implicit','productDisplay')
  a=e['left'];b=e['right'];expect(b.get('kind')=='variable' and b.get('name')==v,'coefficientStructure')
  if a.get('kind')=='unary':
   expect(neg==1 and a.get('op')=='-','coefficientSign');neg=-1;a=a['child']
  n=unsigned_int(a);expect(n!=1,'coefficientOneDisplay');k='M';raw=n*neg
 else:raise ValueError('termStructure')
 expect(raw!=0,'inputZero');expect(not groups or raw<0,'unnecessaryGrouping')
 return k,raw
def flatten(e,v):
 if e.get('kind')=='binary' and e.get('op') in '+-':
  left=flatten(e['left'],v);k,raw=term(e['right'],v)
  return left+[(k,raw,e['op'],raw if e['op']=='+' else -raw)]
 k,raw=term(e,v);return [(k,raw,'+',raw)]
def display(e):
 k=e['kind']
 if k=='integer':return e['digits']
 if k=='variable':return e['name']
 if k=='unary':return e['op']+display(e['child'])
 if k=='group':return '('+display(e['child'])+')'
 if k=='binary':return display(e['left'])+('' if e['op']=='*' and e.get('multiplicationStyle')=='implicit' else e['op'])+display(e['right'])
 raise ValueError('displayStructure')
def rat(x):
 expect(isinstance(x,list) and len(x)==2 and all(type(i) is int for i in x) and x[1]>0,'answerPair')
 expect(math.gcd(abs(x[0]),x[1])==1,'answerCanonical');return Fraction(*x)
def derive(q,limit,two=False,label=None):
 expect(q.get('type')=='linear' and q.get('variable') in ('x','a','y','b'),'typeOrVariable')
 v=q['variable'];ts=flatten(q['expression'],v);n=len(ts);form=''.join(t[0] for t in ts)
 expect(n in [2,3,4],'termCount')
 expect(all(abs(t[1])<=limit for t in ts),'valueRange')
 if two:expect(sum(abs(t[1])>=10 for t in ts)<=1,'twoDigitLimit')
 if n==2:
  expect(form=='MM','termPattern');i=(4 if ts[1][2]=='-' else 0)+(2 if ts[0][1]<0 else 0)+(1 if ts[1][1]<0 else 0)
 elif n==3:
  expect(form in ['MMM','MNM','NMN'],'termPattern');i={'MMM':8,'MNM':9,'NMN':10}[form]
 else:
  expect(form=='MMMM' or form in FORMS,'termPattern');i=11 if form=='MMMM' else 12
 expect(q.get('id')==str(i),'idMismatch')
 m=sum(t[3] for t in ts if t[0]=='M');b=sum(t[3] for t in ts if t[0]=='N')
 expect(eval_ast(q['expression'],v)==(Fraction(m),Fraction(b)),'independentArithmetic')
 expect(q.get('answer',{}).get('variable')==v and rat(q['answer']['coefficient'])==m and rat(q['answer']['constant'])==b,'wrongAnswer')
 expect(abs(m)<=99 and abs(b)<=99,'answerRange')
 sign='positive' if all(t[3]>0 for t in ts) else 'negative' if all(t[3]<0 for t in ts) else 'mixed'
 key=tuple(sorted((k,raw,eff) for k,raw,op,eff in ts))
 oldkey=(ts[1][2] if n==2 else '*',tuple(sorted((k,eff) for k,raw,op,eff in ts)))
 if label is not None:expect(norm(label)==norm(display(q['expression'])),'labelMismatch')
 return {'id':i,'terms':ts,'length':n,'form':form,'variable':v,'sign':sign,'m':m,'b':b,'key':key,'oldkey':oldkey,'zero':m==b==0,'mcancel':'N' in form and m==0 and b!=0,'ncancel':'N' in form and b==0 and m!=0}
def cnt(rows,field):return C(x[field] for x in rows)
def fixed(c,values,keys):return c==C({k:v for k,v in zip(keys,values) if v})
def blocks(rows,pairs):
 for lo,hi,ids in pairs:
  expect(cnt(rows[lo-1:hi],'id')==C(ids),'fixedBlock')
def practice(rows,s):
 k=s-1
 expect(fixed(cnt(rows,'id'),ID_COUNTS[k],range(13)),'practiceID')
 expect(fixed(cnt(rows,'length'),TERM_COUNTS[k],[2,3,4]),'practiceLengths')
 expect(cnt(rows,'variable')==C(LETTERS[k]),'practiceLetters')
 expect(fixed(cnt([x for x in rows if x['length']>=3],'sign'),SIGNS[k],['positive','negative','mixed']),'practiceSigns')
 expect(fixed(cnt([x for x in rows if x['id']==12],'form'),FORM_COUNTS[k],FORMS),'practiceID12Forms')
 expect(sum(x['m']==1 for x in rows)==5 and sum(x['m']==-1 for x in rows)==5,'practiceUnitAnswers')
 expect(sum(x['zero'] for x in rows)==3,'practiceZeroAnswers')
 if s>=2:
  target=5 if s==2 else 4
  expect(sum(x['mcancel'] for x in rows)==target and sum(x['ncancel'] for x in rows)==target,'practiceCancellation')
 if s==1:
  blocks(rows,[(1,5,[0]*5),(6,10,[1]*5),(11,15,[2]*5),(16,20,[3]*5),(21,35,[i for i in range(1,4) for _ in range(5)]),(36,40,[4]*5),(41,45,[5]*5),(46,50,[6]*5),(51,55,[7]*5),(56,75,[i for i in range(4,8) for _ in range(5)]),(76,100,[8]*25)])
  expect([x['sign'] for x in rows[75:]]==['positive']*2+['negative']*3+['mixed']*20,'S1SignOrder')
 if s==2:
  blocks(rows,[(1,5,[8]*5),(6,30,[9]*25),(31,55,[10]*25),(56,60,[11]*5),(61,100,[12]*40)])
  for j,form in enumerate(FORMS):expect([x['form'] for x in rows[60+j*5:65+j*5]]==[form]*5,'S2ID12Order')
  expect(cnt(rows[80:],'form')==C({x:5 for x in FORMS}),'S2ID12Mix')
  for i,n in [(8,5),(9,25),(10,25),(11,5),(12,40)]:
   sub=[x for x in rows if x['id']==i]
   expect(cnt(sub,'variable')==C({'x':n*4//5,'a':n//5}),'S2IDLetter')
   if i in (8,11):expect(cnt(sub,'sign')==C({'positive':1,'negative':1,'mixed':3}),'S2IDSigns')
  expect(cnt([x for x in rows if x['id'] in (9,10,12)],'sign')==C({'positive':8,'negative':8,'mixed':74}),'S2OtherSigns')
 if s==3:expect([x['length'] for x in rows]==[2]*15+[3]*40+[4]*45,'S3Order')
 if s==4:
  expect(cnt(rows[:30],'length')==C({2:10,3:20}) and cnt(rows[30:],'length')==C({3:15,4:55}),'S4Block')
def exam(rows,ph):
 n,lim,lengths,signs=EXAMS[ph]
 expect(len(rows)==n and cnt(rows,'variable')==C({'x':n}),'examLetterCount')
 expect([x['length'] for x in rows]==[i for i,c in zip([2,3,4],lengths) for _ in range(c)],'examLengthOrder')
 expect(fixed(cnt([x for x in rows if x['length']>=3],'sign'),signs,['positive','negative','mixed']),'examSigns')
 ids=cnt(rows,'id')
 if ph=='early':expect(ids==C({**{i:1 for i in range(1,8)},8:3}),'examID')
 if ph=='middle':expect(ids==C({9:2,10:2,12:4}),'examID')
 if ph=='late':
  expect(ids==C({rows[0]['id']:1,9:1,10:1,11:1,12:4}) and rows[0]['id'] in range(4,8),'examLateID')
 if ph!='early':
  expect(cnt([x for x in rows if x['id']==12],'form')==C({x:1 for x in FORMS}),'examID12Forms')
  expect(sum(x['mcancel'] for x in rows)==1 and sum(x['ncancel'] for x in rows)==1,'examCancellation')
 expect(sum(abs(x['m'])==1 for x in rows)==1,'examUnitAnswer')
 expect(sum(x['zero'] for x in rows)<=1,'examZeroAnswer')
def score(rows,m):
 c=C(abs(t[1]) for x in rows for t in x['terms']);n=sum(c.values());sq=sum(x*x for x in c.values())
 return {'m':m,'N':n,'squareSum':sq,'normalized':str(Fraction(m*sq,n*n)-1),'counts':dict(sorted(c.items()))}
def tagkey(tag):return 'p:'+str(tag['series'])+':'+str(tag['stage']) if tag['mode']=='practice' else 'e:'+tag['phase']+':'+str(tag['series'])
def checkrow(row):
 tag=row['tag'];r=row['request'];result=row['result'];practiceMode=tag['mode']=='practice';s=tag.get('stage');ph=tag.get('phase')
 expect(isinstance(result,dict) and result.get('ok') is True,'generationFailure')
 set_=result['set'];expectedCount=100 if practiceMode else EXAMS[ph][0]
 expect(r['count']==expectedCount and len(set_['questions'])==expectedCount,'count')
 expect(all(set_[k]==r[k] for k in ('material','mode','phase','seed')),'requestCorrelation')
 expect(len(row.get('labels',[]))==expectedCount,'labelCount')
 expect(len(row.get('identities',[]))==expectedCount,'identityCount')
 lim=LIMIT[s-1] if practiceMode else EXAMS[ph][1];two=s==3 if practiceMode else ph=='late'
 rows=[]
 for i,(q,label) in enumerate(zip(set_['questions'],row['labels'])):
  expect(q.get('number')==i+1+((s-1)*100 if practiceMode else 0),'numberOrder')
  rows.append(derive(q,lim,two,label))
 keys=[x['key'] for x in rows]
 for k,rawkey in zip(keys,row['identities']):expect(tuple(tuple(x) for x in json.loads(rawkey))==k,'productKeyMismatch')
 priorKeys=[derive(q,20,False)['key'] for q in r['previous']]
 expect(len(set(keys))==len(keys),'duplicateInside')
 if practiceMode:
  expect(len(priorKeys)==(s-1)*100 and len(set(priorKeys))==len(priorKeys),'priorCount')
  expect(not set(keys)&set(priorKeys),'duplicatePriorPractice');practice(rows,s)
 else:
  expect(len(priorKeys) in (0,expectedCount),'priorCount');exam(rows,ph)
 return rows,{'score':score(rows,lim),'priorOverlap':len(set(keys)&set(priorKeys)),'conservativeDuplicates':len(rows)-len(set(x['oldkey'] for x in rows)),'conservativePriorOverlap':len(set(x['oldkey'] for x in rows)&set(derive(q,20)['oldkey'] for q in r['previous']))}
def probability(counts):
 n=sum(counts);v=sum(x*x for x in counts);tot=4**n
 # Exact multinomial upper tail of Pearson statistic; integer numerator.
 comb=[[math.comb(i,j) for j in range(i+1)] for i in range(n+1)];tail=0
 for a in range(n+1):
  ca=comb[n][a];rem=n-a
  for b in range(rem+1):
   cab=ca*comb[rem][b];r=rem-b
   for c in range(r+1):
    d=r-c
    if a*a+b*b+c*c+d*d>=v:tail+=cab*comb[r][c]
 p=float(Fraction(tail,tot));details=[]
 den=4**n;probs=[math.comb(n,i)*3**(n-i) for i in range(n+1)]
 for i,x in enumerate(counts):
  f=x/n;z=1.95996398454;ctr=(f+z*z/(2*n))/(1+z*z/n);h=z*math.sqrt(f*(1-f)/n+z*z/(4*n*n))/(1+z*z/n)
  pv=float(Fraction(sum(a for a in probs if a<=probs[x]),den))
  details.append({'id':i+4,'count':x,'fraction':f,'wilson95':[ctr-h,ctr+h],'exactBinomialP':pv})
 running=0
 for rank,d in enumerate(sorted(details,key=lambda x:x['exactBinomialP'])):
  running=max(running,min(1,(4-rank)*d['exactBinomialP']));d['holmAdjustedP']=running
 return {'counts':counts,'n':n,'pearsonStatistic':(4*v/n)-n,'exactMultinomialP':p,'level':.05,'withinPreregisteredRange':p>=.05,'marginal':details}
def metrics(rows):
 return {k:statistics.mean(v) if v else None for k,v in rows.items()}
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def inspect(path):
 raw=[json.loads(l) for l in path.read_text().splitlines()];errors=[];details={};practice_rows=collections.defaultdict(list);observed=set();late=[];n=0;timings=collections.defaultdict(list)
 for row in raw:
  tag=row['tag'];k=tagkey(tag)
  try:
   expect(k not in details,'duplicateRequest')
   rows,d=checkrow(row);n+=len(rows);observed.update(x['id'] for x in rows)
   if tag['mode']=='practice':practice_rows[tag['series']]+=rows
   elif tag['phase']=='late':late.append(rows[0]['id'])
   details[k]={'tag':tag,'seed':row['request']['seed'],**d}
   timings[tag.get('phase','S'+str(tag.get('stage')))].append(row['elapsedMs'])
  except Exception as e:errors.append({'tag':tag,'code':str(e),'error':row.get('error'),'resultCode':(row.get('result') or {}).get('code')})
 for i,rows in practice_rows.items():
  if len(rows)!=500 or len(set(x['key'] for x in rows))!=500:errors.append({'series':i,'code':'fullSeriesDuplicateOrMissing'})
  else:
   d=score(rows,20);details['all-practice:'+str(i)]={'score':d,'conservativeDuplicates':len(rows)-len(set(x['oldkey'] for x in rows))}
 if len(raw)!=700 or n!=15200 or len(practice_rows)!=20:errors.append({'code':'suiteCount','actual':[len(raw),n,len(practice_rows)]})
 def quant(v,p):return sorted(v)[math.ceil(len(v)*p)-1]
 timing={k:{'n':len(v),'mean':statistics.mean(v),'median':statistics.median(v),'p95':quant(v,.95),'p99':quant(v,.99),'max':max(v)} for k,v in timings.items()}
 return raw,{'file':path.name,'sha256':digest(path),'questions':n,'requests':len(raw),'errors':errors,'observedIDs':sorted(observed),'details':details,'lateDraws':C(late),'timingMs':timing,'historyOverlap':sum(v.get('priorOverlap',0) for v in details.values()),'historyOverlapSets':sum(v.get('priorOverlap',0)>0 for v in details.values())}
def negative_suite(raw):
 # Each negative is deliberately injected into the real primary dataset, not used by product.
 examples=[]
 row=next(r for r in raw if r['tag']=={'mode':'practice','series':0,'stage':1})
 def neg(name,fn,expected):
  r=copy.deepcopy(row);fn(r)
  try:checkrow(r);code='UNDETECTED'
  except Exception as e:code=str(e)
  examples.append({'case':name,'expected':expected,'actual':code,'passed':code==expected})
 def q(r):return r['result']['set']['questions'][0]
 neg('ID falsified',lambda r:q(r).__setitem__('id','12'),'idMismatch')
 neg('wrong coefficient answer',lambda r:q(r)['answer'].__setitem__('coefficient',[999,1]),'wrongAnswer')
 neg('wrong variable answer',lambda r:q(r)['answer'].__setitem__('variable','y'),'wrongAnswer')
 neg('wrong number',lambda r:q(r).__setitem__('number',2),'numberOrder')
 neg('wrong phase',lambda r:r['result']['set'].__setitem__('phase',2),'requestCorrelation')
 neg('wrong label',lambda r:r['labels'].__setitem__(0,'invalid'),'labelMismatch')
 neg('question missing',lambda r:r['result']['set']['questions'].pop(),'count')
 neg('bad type',lambda r:q(r).__setitem__('type','numeric'),'typeOrVariable')
 neg('unknown variable',lambda r:q(r).__setitem__('variable','c'),'typeOrVariable')
 def duplicate(r):
  q2=copy.deepcopy(r['result']['set']['questions'][0]);q2['number']=2;r['result']['set']['questions'][1]=q2;r['labels'][1]=r['labels'][0];r['identities'][1]=r['identities'][0]
 neg('duplicate inside',duplicate,'duplicateInside')
 neg('failed generation',lambda r:r.__setitem__('result',{'ok':False,'code':'SEARCH_LIMIT_UNPROVEN'}),'generationFailure')
 return examples
def main():
 ap=argparse.ArgumentParser();ap.add_argument('directory');args=ap.parse_args();d=pathlib.Path(args.directory)
 names=['primary','same-process-replay','separate-process-replay','frequency-contrast'];results={};raws={}
 for name in names:
  p=d/(name+'.jsonl')
  if not p.exists():raise SystemExit('Missing '+str(p))
  raws[name],results[name]=inspect(p)
 primary=results['primary'];off=results['frequency-contrast'];pairs=[]
 for key,v in primary['details'].items():
  if key not in off['details']:continue
  a=v['score'];b=off['details'][key]['score'];x=Fraction(a['normalized']);y=Fraction(b['normalized'])
  pairs.append({'key':key,'optimized':a['squareSum'],'unoptimized':b['squareSum'],'normalizedDifference':str(x-y),'comparison':'improved' if x<y else 'worsened' if x>y else 'equal'})
 groups={}
 for name,predicate in [('practiceSeries',lambda k:k.startswith('all-practice:')),('practiceStage',lambda k:k.startswith('p:')),('exam',lambda k:k.startswith('e:'))]:
  items=[p for p in pairs if predicate(p['key'])];groups[name]={'counts':C(x['comparison'] for x in items),'optimizedSquareSum':sum(x['optimized'] for x in items),'unoptimizedSquareSum':sum(x['unoptimized'] for x in items)}
 late=[primary['lateDraws'].get(i,0) for i in range(4,8)]
 prob=probability(late) if sum(late)==200 else {'error':'late count mismatch','counts':late}
 neg=negative_suite(raws['primary']) if not primary['errors'] else []
 can=all(not x['errors'] for x in results.values()) and all(x['passed'] for x in neg) and len(neg)>=11
 summary={'mandatoryPass':can,'series':{k:{x:y for x,y in v.items() if x!='details'} for k,v in results.items()},'frequency':groups,'probability':prob,'negative':neg}
 (d/'independent-oracle-summary.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
 (d/'independent-oracle-data.json').write_text(json.dumps({'series':results,'frequencyPairs':pairs},indent=2,ensure_ascii=False)+'\n')
 print(json.dumps(summary,ensure_ascii=False))
 raise SystemExit(0 if can else 1)
if __name__=='__main__':main()
