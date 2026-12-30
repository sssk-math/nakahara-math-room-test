#!/usr/bin/env python3
"""Independent serialized formal product audit: exact Fraction arithmetic, raw AST,
ID partitions, stage/phase allocations, normalized structure and global keys.
Does not import JavaScript or generator/validator. Per-source one-question
educational constraints are separately checked by frozen source readers.
Input JSONL {request,set}; canonical500 JSON is a distinct fixture.
"""
from fractions import Fraction as F
from collections import Counter
from functools import reduce
from pathlib import Path
import argparse,json,math,hashlib,re
MATRIX=((14,14,14,14,12,12,6,6,4,4),(8,10,10,8,12,12,11,11,9,9),(4,6,6,4,10,10,15,15,14,16),(2,3,3,2,5,5,18,18,20,24),(0,0,0,0,0,0,20,20,25,35))
STRUCT=((3,2,2),(3,2,2),(4,2,3),(5,3,3),(5,3,3))
MAX=(9,9,12,15,20); SCALAR=(5,9,9,9,9)
def check(x,s):
    if not x: raise ValueError(s)
def rawint(x):
    check(x.get('kind')=='integer' and set(x)=={'kind','digits'} and isinstance(x['digits'],str) and re.fullmatch('[1-9][0-9]?',x['digits']),'integer syntax')
    return int(x['digits'])
def isadd(x):return x.get('kind')=='binary' and x.get('op') in ('+','-')
def flat(x):
    if isadd(x):return flat(x['left'])+[(x['op'],x['right'])]
    return [('+',x)]
def value(x,v):
    k=x['kind']
    if k=='integer': return F(0),F(rawint(x))
    if k=='decimal':
        check(set(x)=={'kind','whole','fractional'} and re.fullmatch('[0-2]',x['whole']) and re.fullmatch('[1-9]',x['fractional']),'decimal')
        return F(0),F(int(x['whole'])*10+int(x['fractional']),10)
    if k=='variable':
        check(set(x)=={'kind','name'} and x['name']==v,'variable mismatch');return F(1),F(0)
    if k=='group':
        check(set(x)=={'kind','child'},'group shape');return value(x['child'],v)
    if k=='unary':
        check(set(x)=={'kind','op','child'} and x['op']=='-','unary shape');return tuple(-a for a in value(x['child'],v))
    if k=='fraction':
        check(set(x)=={'kind','numerator','denominator'},'fraction shape');d=rawint(x['denominator']);check(d>=2,'denominator');return tuple(a/d for a in value(x['numerator'],v))
    check(k=='binary','unknown AST');op=x['op'];a,b=value(x['left'],v),value(x['right'],v)
    check(set(x)=={'kind','op','left','right'} or op=='*' and set(x)=={'kind','op','left','right','multiplicationStyle'} and x['multiplicationStyle'] in ('implicit','explicit'),'binary shape')
    if op=='+':return tuple(p+q for p,q in zip(a,b))
    if op=='-':return tuple(p-q for p,q in zip(a,b))
    if op=='*':
        check(not(a[0] and b[0]),'nonlinear multiply');return tuple(p*b[1] for p in a) if not b[0] else tuple(p*a[1] for p in b)
    check(op=='/' and not b[0] and b[1],'nonlinear/zero divide');return tuple(p/b[1] for p in a)
def key(x):
    k=x['kind']
    if k=='variable':return ('V',)
    if k=='integer':return ('I',x['digits'])
    if k=='decimal':return ('C',x['whole'],x['fractional'])
    if k=='group':return ('G',innerkey(x['child'])) if isadd(x['child']) else key(x['child'])
    if k=='unary':return ('U',key(x['child']))
    if k=='fraction':return ('F',innerkey(x['numerator']) if isadd(x['numerator']) else key(x['numerator']),key(x['denominator']))
    if isadd(x):return ('A',tuple(sorted(((o,key(n)) for o,n in flat(x)),key=repr)))
    if x['op']=='*':
        a,b=key(x['left']),key(x['right'])
        if x.get('multiplicationStyle')=='implicit' and x['right']['kind']=='variable':return ('C',a,b)
        lm,rm=monofactor(x['left']),monofactor(x['right']);la,ra=scalarfactor(x['left']),scalarfactor(x['right'])
        if lm and ra:return ('SCALED',tuple(sorted((lm,ra),key=repr)))
        if rm and la:return ('SCALED',tuple(sorted((rm,la),key=repr)))
        return ('M',tuple(sorted((a,b),key=repr)))
    return ('D',key(x['left']),key(x['right']))
def scalarfactor(y):
    if y.get('kind')=='group':y=y['child']
    neg=y.get('kind')=='unary'
    if neg:y=y['child']
    if y.get('kind') in ('integer','decimal') or y.get('kind')=='fraction' and y['numerator']['kind']=='integer' and y['denominator']['kind']=='integer':
        a=key(y);return ('U',a) if neg else a
    return None
def monofactor(y):
    if y.get('kind')=='group':y=y['child']
    neg=y.get('kind')=='unary'
    if neg:y=y['child']
    a=('I','1') if y['kind']=='variable' else scalarfactor(y['left']) if y['kind']=='binary' and y['op']=='*' and y.get('multiplicationStyle')=='implicit' and y['right']['kind']=='variable' else None
    if a and neg:a=a[1] if a[0]=='U' else ('U',a)
    return a
def innerkey(x):
    def strip(y):
        if y['kind']=='group':return strip(y['child'])
        if y['kind']=='unary':
            sg,k=strip(y['child']);return -sg,k
        if y['kind']=='binary' and y['op']=='*' and y.get('multiplicationStyle')=='implicit' and y['right']['kind']=='variable':
            sg,k=strip(y['left']);return sg,('C',k,('V',))
        return 1,key(y)
    arr=[]
    for op,y in flat(x):
        sg,k=strip(y);arr.append((sg*(-1 if op=='-' else 1),k))
    return 'INNER',tuple(sorted(arr,key=repr))
def shape(x):
    g=0;i=0;negative=False;freq=Counter()
    def walk(n,inside=False):
        nonlocal g,i,negative
        k=n['kind']
        if k=='group':
            y=n['child']
            if isadd(y):
                check(not inside,'nested group');g+=1;i=max(i,len(flat(y)));walk(y,True)
            else:walk(y,inside)
        elif k=='fraction':
            y=n['numerator'];freq[('denominator',rawint(n['denominator']))]+=1
            if isadd(y):
                check(not inside,'nested fraction expression');g+=1;i=max(i,len(flat(y)));walk(y,True)
            else:walk(y,inside)
        elif k=='unary':
            if not(n['child']['kind']=='group' and isadd(n['child']['child'])):negative=True
            walk(n['child'],inside)
        elif k=='binary':
            if inside and n['op']=='-':negative=True
            if n['op']=='*' and n.get('multiplicationStyle')=='implicit' and n['right']['kind']=='variable':walk(n['left'],inside)
            else:walk(n['left'],inside);walk(n['right'],inside)
        elif k=='integer':freq[('number',rawint(n))]+=1
        elif k=='decimal':
            v=F(int(n['whole'])*10+int(n['fractional']),10);freq[('number',abs(v.numerator))]+=1
            if v.denominator>1:freq[('denominator',v.denominator)]+=1
        elif k=='variable':freq[('number',1)]+=1
    walk(x);return len(flat(x)),g,i,negative,freq
def mono(x,v):
    if x['kind']=='group':x=x['child']
    s=-1 if x['kind']=='unary' else 1
    if s==-1:x=x['child']
    if x['kind']=='variable':return 'M',s
    if x['kind']=='integer':return 'N',s*rawint(x)
    check(x['kind']=='binary' and x['op']=='*' and x.get('multiplicationStyle')=='implicit' and x['right']=={'kind':'variable','name':v},'compound monomial')
    a,b=value(x['left'],v);check(a==0 and b.denominator==1 and abs(b)>1,'coefficient syntax');return 'M',s*int(b)
def row(q,num,s,phase=None):
    check(set(q)=={'type','number','id','variable','expression','answer','attrs'} and q['type']=='linear' and q['number']==num and q['id'] in list(map(str,range(10))) and q['variable'] in ['x','a','y','b'],'question envelope')
    j=int(q['id']);x=q['expression'];v=q['variable'];a,b=value(x,v);an=q['answer'];check(an=={'variable':v,'coefficient':[a.numerator,a.denominator],'constant':[b.numerator,b.denominator]},'wrong exact answer')
    check(all(abs(t.numerator)<=30 and t.denominator<=36 for t in (a,b)),'answer bound')
    n,g,i,neg,freq=shape(x);check(all(y<=z for y,z in zip((n,g,i),STRUCT[s-1])),'structure bound')
    attrs=q['attrs'];
    if j==4 and x['kind']=='unary' and x['op']=='-' and x['child']['kind']=='group' and isadd(x['child']['child']):neg=True
    stages=[1,2] if phase=='early' else [3,4,5] if phase=='late' else [s,s+1] if j<6 else [s]
    add=all(op=='+' for op,_ in flat(x))
    if j<6:
        check(set(attrs)=={'sourceStage','sourceId'} and attrs['sourceStage'] in stages and re.fullmatch('(?:0|[1-9][0-9]?)',attrs['sourceId']),'source attrs')
    else:
        check(set(attrs)=={'rangeStage'} and attrs['rangeStage'] in stages,'range attrs');h=attrs['rangeStage']-1
        check(n>=2,'compound direct count')
        if j in (6,7):
            scale=0;variables=0
            for _,y in flat(x):
                correct=y['kind']=='binary' and y['op']==('*' if j==6 else '/') and y.get('multiplicationStyle')!='implicit'
                if correct:
                    l,r=mono(y['left'],v),mono(y['right'],v);scale+=1
                    options=[(l,r)]+([(r,l)] if j==6 else [])
                    valid=[(p,k) for p,k in options if k[0]=='N' and 2<=abs(k[1])<=SCALAR[h] and 1<=abs(p[1])<=(50 if j==7 and p[0]=='M' else MAX[h]) and (j==6 or p[1]%k[1]==0)]
                    check(valid,'compound scale operands/bounds');variables+=valid[0][0][0]=='M'
                else:
                    k,t=mono(y,v);check(abs(t)<=MAX[h],'compound addend cap');variables+=k=='M'
            check(scale and variables,'compound missing operation/variable')
        else:
            ds=[];check(n<=2 if s<=3 else n<=3,'compound fraction count')
            for _,y in flat(x):
                check(y['kind']=='fraction' and isadd(y['numerator']),'compound fraction structure');d=rawint(y['denominator']);ds.append(d);t=flat(y['numerator']);check(len(t)==2,'numerator two terms')
                aa,bb=[mono(z,v) for _,z in t];check(aa[0]!=bb[0] and abs(aa[1])<=9 and abs(bb[1])<=9 and 2<=d<=9 and math.gcd(aa[1],bb[1],d)==1,'fraction source limits')
            check(math.lcm(*ds)<=36 and (len(set(ds))==1)==(j==8),'denominator ID/LCM')
    freq[('letter',v)]+=1;freq[('answer',str(abs(a)))]+=1;freq[('answer',str(abs(b)))]+=1
    return dict(id=j,key=key(x),negative=neg,cat='B' if a and b else 'M' if a else 'N' if b else 'Z',n=n,add=add,source=attrs.get('sourceStage'),freq=freq)
def unique(rows):check(len({r['key'] for r in rows})==len(rows),'forbidden duplicate')
def stage(rows,s):
    check(tuple(Counter(x['id'] for x in rows)[j] for j in range(10))==MATRIX[s-1],'stage quotas')
    if s<3:
        n=80 if s==1 else 60;check(all(x['id']<6 for x in rows[:n]) and all(x['id']>=6 for x in rows[n:]),'stage order')
    for j in range(6):
        t=[x['source'] for x in rows if x['id']==j];check(abs(t.count(s)-t.count(s+1))<=1,'adjacent source balancing')
    for j in (8,9):check({x['add'] for x in rows if x['id']==j}=={True,False},'required additive and subtractive')
    unique(rows)
def verify(req,bundle,canon):
    mode=req['mode'];p=req['phase'];practice=mode=='practice';s=p if practice else 1 if p=='early' else 4
    qs=bundle['questions'];check(len(qs)==(100 if practice else 8),'count')
    rows=[row(q,num+1+(s-1)*100 if practice else num+1,s,None if practice else p) for num,q in enumerate(qs)]
    if practice:
        stage(rows,s);old=[]
        for k in range(1,s):
            r=[row(q,(k-1)*100+i+1,k) for i,q in enumerate(req['previous'][(k-1)*100:k*100])];stage(r,k);old+=r
        unique(old+rows)
    else:
        plan=bundle['plan'];ids=[x['id'] for x in rows];check(sorted(ids[:4])==plan['reviewIds'] and len(set(ids[:4])&{0,1,2})==2 and len(set(ids[:4])&{3,4,5})==2 and set(ids[4:6])=={6,7} and set(ids[6:])=={8,9},'exam blocks')
        check(sorted(plan['termCounts'])==([2,3] if p=='early' else [3,4]) and sorted(plan['fractionCounts'])==([2,2] if p=='early' else [2,3]),'draw counts')
        by={x['id']:x for x in rows};check([by[j]['n'] for j in (6,7)]==plan['termCounts'] and [by[j]['n'] for j in (8,9)]==plan['fractionCounts'] and [by[j]['add'] for j in (8,9)]==plan['addOnly'],'draw assignment')
        check(sum(plan['addOnly'])==1 if p=='early' else sum(plan['addOnly'])<=1,'exam add/sub')
        check(Counter(x['cat'] for x in rows)==Counter({'B':5,'M':2,('Z' if plan['zero'] else 'N'):1}),'exam answer type')
        check(sum(x['negative'] for x in rows)>=(6 if p=='early' else 7),'exam negatives');unique(rows)
        check(all(x['key'] not in canon for x in rows),'official500 exam overlap')
    return rows
def main():
    parser=argparse.ArgumentParser();parser.add_argument('data');parser.add_argument('--canonical',required=True);parser.add_argument('--out',required=True);parser.add_argument('--expected-questions',type=int,required=True);parser.add_argument('--expected-sets',type=int,required=True);a=parser.parse_args()
    cq=json.loads(Path(a.canonical).read_text());check(len(cq)==500,'canonical count');cr=[]
    for s in range(1,6):
        rs=[row(q,(s-1)*100+i+1,s) for i,q in enumerate(cq[(s-1)*100:s*100])];stage(rs,s);cr+=rs
    unique(cr);ck={x['key'] for x in cr}
    counts=Counter();ids=Counter();errors=[];freq=Counter();hash_=hashlib.sha256();sets=0;diagnostics=[]
    with open(a.data,'rb') as f:
        for i,line in enumerate(f,1):
            sets+=1;hash_.update(line);d=json.loads(line);req=d['request']
            try:
                bundle=d.get('set')
                if bundle is None:
                    check(d.get('result',{}).get('ok') is True,'recorded generator failure: '+str(d.get('result',{}).get('code')))
                    bundle=d['result']['set']
                rs=verify(req,bundle,ck);counts[str(req['phase'])]+=len(rs)
                for r in rs:ids[str(r['id'])]+=1;freq.update(r['freq'])
                fs=Counter()
                for r in rs:fs.update(r['freq'])
                axs={}
                for k,m in [('number',50),('denominator',11),('letter',4),('answer',sum(math.gcd(n,z)==1 for n in range(0,31) for z in range(1,37)))]:
                    c={str(v):n for (axis,v),n in fs.items() if axis==k};N=sum(c.values());S=sum(n*n for n in c.values());axs[k]={'counts':c,'N':N,'S':S,'m':m,'normalized':m*S/N**2-1 if N else 0}
                compound=[r for r in rs if r['id']>=6];groups=[r for r in rs if r['id'] in (8,9)];prior= req['previous'] if req['mode']=='exam' else []
                prior_keys={key(q['expression']) for q in prior}
                diagnostics.append(dict(tag=d.get('tag'),seed=req['seed'],phase=req['phase'],questions=len(rs),negative=sum(r['negative'] for r in rs),answerTypes=dict(Counter(r['cat'] for r in compound)),compoundTerms=dict(Counter(r['n'] for r in rs if r['id'] in (6,7))),fractionCounts=dict(Counter(r['n'] for r in groups)),fractionAdd=sum(r['add'] for r in groups),fractionTotal=len(groups),sourceHistogram=dict(Counter(str(r['id'])+':'+str(r['source']) for r in rs if r['id']<6)),previousOverlap=sum(r['key'] in prior_keys for r in rs),frequency=axs,weighted=sum(v['normalized'] for v in axs.values())))
            except Exception as e: errors.append(dict(line=i,seed=req.get('seed'),phase=req.get('phase'),error=str(e)))
    if sets!=a.expected_sets or sum(counts.values())!=a.expected_questions:errors.append(dict(error='mandatory count mismatch',actualSets=sets,expectedSets=a.expected_sets,actualQuestions=sum(counts.values()),expectedQuestions=a.expected_questions))
    result=dict(dataSHA=hash_.hexdigest(),sets=sets,expectedSets=a.expected_sets,expectedQuestions=a.expected_questions,valid=dict(counts),ID=dict(ids),errors=errors,diagnostics=diagnostics,frequency=[(str(k),v) for k,v in sorted(freq.items(),key=lambda x:str(x[0]))])
    Path(a.out).write_text(json.dumps(result,ensure_ascii=False,indent=2));print({k:v for k,v in result.items() if k not in ('frequency','diagnostics')})
    if errors:raise SystemExit(1)
if __name__=='__main__':main()
