#!/usr/bin/env python3
"""Independent typed AST, exact evaluation at x=0,1,2; distinct raw reader
and D1 arithmetic from the JavaScript product validator."""
from fractions import Fraction as F
from math import gcd,lcm
from collections import Counter
from pathlib import Path
import argparse, json,hashlib,re
MAT=[[20,20,15,15,15,15,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,15,15,15,15,15,10,5,10],[9,9,8,8,8,8,8,8,7,6,6,6,4,5],[7,7,6,7,9,9,8,7,7,7,7,7,6,6],[6,6,4,6,8,10,6,6,6,6,9,9,9,9]]
def ck(x,m):
    if not x:raise ValueError(m)
def isadd(x):return x.get('kind')=='binary' and x['op'] in ('+','-')
def rawint(x):
    ck(x.get('kind')=='integer' and isinstance(x['digits'],str) and re.fullmatch('[1-9][0-9]?',x['digits']),'raw integer')
    return int(x['digits'])
def evalu(x,v,a):
    k=x['kind']
    if k=='integer':return F(rawint(x))
    if k=='variable':ck(x['name']==v,'wrong letter');return F(a)
    if k=='unary':ck(x['op']=='-','unary');return -evalu(x['child'],v,a)
    if k=='group':return evalu(x['child'],v,a)
    if k=='fraction':return evalu(x['numerator'],v,a)/evalu(x['denominator'],v,a)
    ck(k=='binary','binary kind');l,r=evalu(x['left'],v,a),evalu(x['right'],v,a);o=x['op']
    if o=='+':return l+r
    if o=='-':return l-r
    if o=='*':return l*r
    ck(o=='/','invalid op');return l/r
def flatten(x):
    if isadd(x):return flatten(x['left'])+[(1 if x['op']=='+' else -1,x['right'])]
    return [(1,x)]
def un(x):
    if x['kind']=='group':x=x['child'];ck(x['kind']=='unary','unneeded group')
    return (-1,x['child']) if x['kind']=='unary' and x['op']=='-' else (1,x)
def scalar(x,s):
    sg,y=un(x)
    if y['kind']=='fraction':
        n,d=rawint(y['numerator']),rawint(y['denominator']);ck(s>=3 and n<=9 and 2<=d<=9 and gcd(n,d)==1,'fraction scalar')
    else:
        n,d=rawint(y),1;ck(n<=(9 if s<=3 else 12) and (n>1 or sg==-1),'integer scalar')
    return sg*n,d
def mono(x,v,limit):
    sg,y=un(x)
    if y['kind']=='variable':ck(y['name']==v,'wrong mono letter');n=sg;k='M'
    elif y['kind']=='binary':
        ck(y['op']=='*' and y.get('multiplicationStyle')=='implicit' and y['right']=={'kind':'variable','name':v},'mono form')
        ss,z=un(y['left']);ck(ss*sg!=1 or not(ss<0 and sg<0),'double sign');n=sg*ss*rawint(z);ck(abs(n)>1,'coefficient one');k='M'
    else:n=sg*rawint(y);k='N'
    ck(abs(n)<=limit,'original range');return k,n
def groupish(x):return x['kind']=='group' and isadd(x['child']) or x['kind']=='fraction' and isadd(x['numerator'])
def row(q,num,s,exam=False):
    ck(q['type']=='linear' and q['number']==num and q['variable'] in 'xayb' and q['id'] in tuple(map(str,range(14))) and q['attrs']=={},'question')
    x=q['expression'];v=q['variable'];b=evalu(x,v,0);a=evalu(x,v,1)-b;ck(evalu(x,v,2)==2*a+b,'nonlinear')
    ck(q['answer']==dict(variable=v,coefficient=[a.numerator,a.denominator],constant=[b.numerator,b.denominator]),'wrong answer')
    cap=9 if s<=2 else 12 if s==3 else 15;g=[];ss=[];parts=flatten(x);pairs={'M':[],'N':[]};red=False;freq=Counter()
    for j,(sig,y) in enumerate(parts):
        if y['kind']=='binary' and y['op'] in ('*','/') and (groupish(y['left']) or groupish(y['right'])):
            l=groupish(y['left']);r=groupish(y['right']);ck(l!=r and (y['op']=='*' or l),'group operation')
            body=y['left'] if l else y['right'];n,m=scalar(y['right'] if l else y['left'],s);side='R' if l else 'L'
            f=body['kind']=='fraction';d=rawint(body['denominator']) if f else 1
            ck(not f or 2<=d<=(9 if s<=3 else 12),'denominator')
            terms=flatten(body['numerator'] if f else body['child']);ck(len(terms)==2,'inner terms')
            p,k=mono(terms[0][1],v,cap);z,h=mono(terms[1][1],v,cap);h*=terms[1][0]
            ck(p!=z and (s>=3 or p=='M') and (s!=1 or k>0),'inner placement/sign')
            aa,bb=(k,h) if p=='M' else (h,k)
            ck(gcd(aa,bb,d)==1,'whole reduced')
            ck(s!=2 or f or y['op']!='*' or side=='L','S2 multiply left')
            un,ud=(m*(1 if n>0 else -1),d*abs(n)) if y['op']=='/' else (n,d*m)
            for k,w in [('M',aa),('N',bb)]:
                num_=w*sig*un;red|=ud>1 and gcd(num_,ud)>1;pairs[k].append(F(num_,ud))
            g.append(dict(f=f,d=d,m=aa,c=bb,op=y['op'],scalar=(n,m),side=side,first=p,sg=sig,j=j))
            for k,vv in [('coefficient',abs(aa)),('constant',abs(bb)),('outer',abs(n))]:freq[k,vv]+=1
            if d>1:freq['denominator',d]+=1
            if m>1:freq['denominator',m]+=1
        else:
            k,n=mono(y,v,cap);pairs[k].append(F(sig*n));ss.append((k,n,sig,j));freq['coefficient' if k=='M' else 'constant',abs(n)]+=1
    if len(g)==1 and g[0]['f'] and not ss:
        u=g[0];i=(4 if u['op']=='/' else 2 if u['side']=='L' else 0)+(u['scalar'][0]<0)
    elif all(not u['f'] for u in g):
        i=-1
        if len(g)==1 and len(ss)==1:i=11 if g[0]['op']=='/' else 6 if ss[0][0]=='M' else 7
        if len(g)==1 and len(ss)==2 and g[0]['op']=='*' and ss[0][0]!=ss[1][0]:i=8
        if len(g)==2 and not ss:
            ops=[u['op'] for u in g];i=9+(g[1]['sg']<0) if ops==['*','*'] else 12 if ops==['/','/'] else 13
    else:i=-1
    ck(str(i)==q['id'],'ID mismatch')
    ck(s!=1 or i<6,'S1 basic');ck(s!=2 or i>=6,'S2 application')
    if s==2:
        ck([u['j'] for u in g]==list(range(len(g))) and (i!=8 or ss[0][0]=='M') and (i!=13 or g[0]['op']=='*'),'S2 fixed layout')
    for k,vals in pairs.items():
        d=lcm(*(t.denominator for t in vals));n=sum(t.numerator*(d//t.denominator) for t in vals);red|=d>1 and gcd(n,d)>1
    ck(tuple(sum(pairs[k],F(0)) for k in ('M','N'))==(a,b),'independent distribution mismatch')
    ck(all(abs(t.numerator)<=(49 if s<=2 else 69 if s==3 else 99) and t.denominator<=(9 if s<=2 else 12 if s==3 else 20) for t in (a,b)),'answer bounds')
    ck(s!=1 and not exam or a and b,'vanish prohibited')
    nz=[t for t in (a,b) if t];typ=0 if all(t.denominator==1 for t in nz) else 2 if all(t.denominator>1 for t in nz) else 1
    key=tuple(sorted((u['f'],u['d'],u['op'],u['scalar'],u['m']*u['sg'],u['c']*u['sg']) for u in g)),tuple(sorted((k,n*sg) for k,n,sg,j in ss))
    placement=sum(u['first']=='N' for u in g)+sum(not u['f'] and u['op']=='*' and u['side']=='R' for u in g)+int(ss and any(u['j']>0 for u in g) or False)+int(i==8 and ss[0][0]=='N')+int(i==13 and g[0]['op']=='/')
    place_slots=len(g)+sum(not u['f'] and u['op']=='*' for u in g)+int(bool(ss))+int(i==8)+int(i==13)
    ext=''.join('+' if sg>0 else '-' for sg,_ in parts[1:]);target=any(u['f'] or u['op']=='/' or u['scalar'][1]>1 for u in g)
    return dict(id=i,key=key,answer=(a,b),letter=v,red=bool(red and target),target=target,typ=typ,signs=[(2 if u['m']<0 else 0)+(1 if u['c']<0 else 0) for u in g],frac=sum(u['scalar'][1]>1 for u in g),neg=sum(u['scalar'][0]<0 for u in g),neg1=sum(u['scalar']==(-1,1) for u in g),intsc=sum(u['scalar'][1]==1 for u in g),placement=placement,place_slots=place_slots,cancel=3 if not a and not b else 1 if not a else 2 if not b else 0,single=ss[0][0] if i==11 else None,ext=ext,freq=freq)
def stage(rows,s):
    ck(len(rows)==100 and [sum(r['id']==i for r in rows) for i in range(14)]==MAT[s-1],'stage quotas')
    ck(Counter(r['letter'] for r in rows)==dict.fromkeys('xayb',25),'letter quotas')
    ck(sum(r['neg1'] for r in rows)*20<=sum(r['intsc'] for r in rows),'-1 cap')
    ck(max(Counter(r['answer'] for r in rows).values())<=2,'answer stage duplicates')
    if s>=3:
        ck(all(sum(r['id']<6 for r in rows[j:j+20])==13-s for j in range(0,100,20)),'20 question blocks')
    else:
        ranges=([(0,5,{0:5}),(5,10,{1:5}),(10,30,{0:10,1:10}),(30,35,{2:5}),(35,40,{3:5}),(40,50,{2:5,3:5}),(50,55,{4:5}),(55,60,{5:5}),(60,70,{4:5,5:5}),(70,100,dict.fromkeys(range(6),5))] if s==1 else [(0,5,{6:5}),(5,10,{7:5}),(10,15,{8:5}),(15,30,{6:5,7:5,8:5}),(30,35,{9:5}),(35,40,{10:5}),(40,50,{9:5,10:5}),(50,54,{11:4}),(54,56,{12:2}),(56,60,{13:4}),(60,70,{11:4,12:2,13:4}),(70,100,dict(zip(range(6,14),[5,5,5,5,5,2,1,2])))])
        for lo,hi,q in ranges:ck(Counter(x['id'] for x in rows[lo:hi])==q,'fixed block')
def unique(rows):ck(len(rows)==len({x['key'] for x in rows}),'forbidden math duplicate')
def draw_ids(seed):
    mask=0xffffffff;h=2166136261
    # Javascript UTF-16 code units, common FNV/Mulberry32 contract.
    data=seed.encode('utf-16-le','surrogatepass')
    for j in range(0,len(data),2):h=((h^int.from_bytes(data[j:j+2],'little'))*16777619)&mask
    def f():
        nonlocal h
        h=(h+0x6D2B79F5)&mask;t=((h^(h>>15))*(1|h))&mask
        t^=(t+(((t^(t>>7))*(61|t))&mask))&mask
        return ((t^(t>>14))&mask)/2**32
    return [int(f()*6),int(f()*3)+6,int(f()*2)+9,11,int(f()*2)+12]
def exam(rows,phase,seed=None):
    i=[r['id'] for r in rows];early=phase=='early'
    ck((len(i)==6 and set(i[:4])=={0,1,2,3} and set(i[4:])=={4,5}) if early else (len(i)==5 and i[0]<6 and len(set(i[1:3])&{6,7,8})==1 and len(set(i[1:3])&{9,10})==1 and 11 in i[3:] and len(set(i[3:])&{12,13})==1),'exam ID')
    ck(sum(x['frac'] for x in rows)==(0 if early else 1),'exam scalar fraction')
    ck(sum(x['neg']>0 for x in rows)==(3 if early else 2),'exam negative')
    ck(sum(x['red'] for x in rows)==(5 if early else 2),'exam D1')
    ck(Counter(x['typ'] for x in rows)==({0:3,1:2,2:1} if early else {0:3,1:1,2:1}),'exam type')
    if early:ck(Counter(x['signs'][0] for x in rows)=={0:3,1:3},'early signs')
    else:
        if seed is not None:ck(sorted(i)==draw_ids(seed),'late seed draw')
        ck(sum(set(x['ext'])=={'-'} for x in rows[1:])==2 and sum(set(x['ext'])=={'+'} for x in rows[1:])==2 and sum(x['placement']>0 for x in rows[1:])==1,'late relation and placement')
    unique(rows)
def verify(req,qs):
    p=req['phase'];m=req['mode'];practice=m=='practice';s=p if practice else 1 if p=='early' else 3
    rows=[row(q,i+1+(s-1)*100 if practice else i+1,s,not practice) for i,q in enumerate(qs)];old=[]
    if practice:
        stage(rows,s)
        for k in range(1,s):
            r=[row(q,(k-1)*100+i+1,k) for i,q in enumerate(req['previous'][(k-1)*100:k*100])];stage(r,k);old+=r
        all_=old+rows;unique(all_);ck(max(Counter(x['answer'] for x in all_).values())<=5,'all500 answer multiplicity')
        prev=None;run=0
        for j,x in enumerate(all_):
            st=j//100+1;pos=j%100+1;run=run+1 if prev and prev['id']==x['id'] else 1
            if prev:ck(prev['answer']!=x['answer'],'adjacent same answer')
            fixed=(st==1 and (1<=pos<=10 or 31<=pos<=40 or 51<=pos<=60)) or (st==2 and (1<=pos<=15 or 31<=pos<=40 or 51<=pos<=60))
            ck(fixed or run<=(3 if st<=2 else 2),'ID run cap');prev=x
    else:
        exam(rows,p,req['seed'])
        if req['previous']:old=[row(q,i+1,s,True) for i,q in enumerate(req['previous'])];exam(old,p)
    return rows
def main():
    ap=argparse.ArgumentParser();ap.add_argument('data');ap.add_argument('--out',required=True);ap.add_argument('--expected-questions',type=int,required=True);ap.add_argument('--expected-sets',type=int,required=True);a=ap.parse_args();c=Counter();idc=Counter();errors=[];h=hashlib.sha256();freq=Counter()
    sets=0;diagnostics=[]
    for i,line in enumerate(Path(a.data).open('rb'),1):
        sets+=1
        h.update(line);x=json.loads(line);r=x['request']
        try:
            bundle=x.get('set')
            if bundle is None:ck(x.get('result',{}).get('ok') is True,'generation failed');bundle=x['result']['set']
            rs=verify(r,bundle['questions']);c[str(r['phase'])]+=len(rs);idc.update(x['id'] for x in rs);[freq.update(x['freq']) for x in rs]
            s=r['phase'] if r['mode']=='practice' else 1 if r['phase']=='early' else 3
            fs=Counter()
            for q in rs:fs.update(q['freq'])
            axis={}
            for k,cap in [('outer',9 if s<=3 else 12),('coefficient',9 if s<=2 else 12 if s==3 else 15),('constant',9 if s<=2 else 12 if s==3 else 15),('denominator',8 if s<=3 else 11)]:
                counts={str(v):n for (l,v),n in fs.items() if l==k};N=sum(counts.values());S=sum(n*n for n in counts.values());axis[k]={'counts':counts,'N':N,'S':S,'m':cap,'normalized':cap*S/(N*N)-1 if N else 0}
            priorrows=[row(q,i+1,s,True) for i,q in enumerate(r['previous'])] if r['mode']=='exam' and r['previous'] else []
            prior_keys={q['key'] for q in priorrows}
            diagnostics.append(dict(seed=r['seed'],phase=r['phase'],tag=x.get('tag'),questions=len(rs),D1=sum(q['red'] for q in rs),D1Target=sum(q['target'] for q in rs),answerTypes=[sum(q['typ']==k for q in rs) for k in range(3)],cancellation=[sum(q['cancel']==k for q in rs) for k in range(4)],signs=[sum(q['signs'].count(k) for q in rs) for k in range(4)],scalarCount=sum(len(q['signs']) for q in rs),fracScalars=sum(q['frac'] for q in rs),negativeScalars=sum(q['neg'] for q in rs),placementChanges=sum(q['placement'] for q in rs),placementSlots=sum(q['place_slots'] for q in rs),id8Relations={k:sum(q['id']==8 and q['ext']==k for q in rs) for k in ('++','--','+-','-+')},id11Kinds={k:sum(q['id']==11 and q['single']==k for q in rs) for k in ('M','N')},previousOverlap=sum(q['key'] in prior_keys for q in rs),frequency=axis,weighted=sum(v['normalized'] for v in axis.values())))

        except Exception as e:errors.append(dict(line=i,seed=r.get('seed'),phase=r.get('phase'),error=str(e)))
    if sets!=a.expected_sets or sum(c.values())!=a.expected_questions:errors.append(dict(error='mandatory accepted set/question count mismatch',expectedSets=a.expected_sets,actualSets=sets,expectedQuestions=a.expected_questions,acceptedQuestions=sum(c.values())))
    result=dict(dataSHA=h.hexdigest(),sets=sets,expectedSets=a.expected_sets,expectedQuestions=a.expected_questions,valid=dict(c),ids=dict(idc),errors=errors,freq=[(str(k),v) for k,v in sorted(freq.items(),key=lambda i:str(i[0]))],diagnostics=diagnostics);Path(a.out).write_text(json.dumps(result,indent=2));print({k:v for k,v in result.items() if k not in ('freq','diagnostics')})
    if errors:raise SystemExit(1)
if __name__=='__main__':main()
