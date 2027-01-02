"""Independent recursive rational-expression oracle. No candidate or historical generator imports."""
from fractions import Fraction as F
from collections import Counter,defaultdict
from math import gcd
from pathlib import Path
import csv,re,itertools,json,hashlib,zipfile,sys
P=Path(__file__).parent
def read(path): return list(csv.reader((P/path).open()))
def parse(s, subst=F(1)):
    # '/' in legacy S1 represents literal fraction, not division of the ensuing expression.
    s=s.replace('−','-').replace(' ','')
    s=re.sub(r'(?<![.\d])(\d+)/(\d+)',r'[\1;\2]',s)
    ts=re.findall(r'\d+(?:\.\d+)?|[xayb+\-×÷()\[\];]',s)
    assert ''.join(ts)==s,(s,ts)
    i=0
    def atom():
        nonlocal i
        t=ts[i];i+=1
        if t in ('+','-'): return atom()*(1 if t=='+' else -1)
        if t=='(':
            v=expr()
            assert ts[i]==')';i+=1
            return v
        if t=='[':
            a=expr();assert ts[i]==';';i+=1
            b=expr();assert ts[i]==']';i+=1
            return a/b
        if t in ('x','a','y','b'): return subst
        return F(t)
    def expr():
        nonlocal i
        v=atom()
        while i<len(ts) and ts[i] not in (')',']',';'):
            op=ts[i]
            if op in ('×','÷'): i+=1
            elif op in ('x','a','y','b','(','['):op='×'
            else: raise ValueError((s,op))
            a=atom();v=v*a if op=='×' else v/a
        return v
    v=expr();assert i==len(ts)
    return v
def answer_valid(s):
    if not re.fullmatch(r'−?(?:[1-9]\d*|(?:0|[1-9]\d*)\.\d*[1-9]|\[[1-9]\d*;[1-9]\d*\])?[xayb]',s):return False
    if '[' in s:
        n,d=map(int,re.findall(r'\d+',s));return F(n,d).denominator==d and d>1
    return s.lstrip('−')[:-1]!='1'
def atoms(q):
    o=re.search('[×÷]',q).group();l,r=q.split(o)
    return o,l,r,parse(l),parse(r)
def key(q):
    o,l,r,a,b=atoms(q)
    return (o, *sorted((a,b))) if o=='×' else (o,a,b)
def cls(t):
    return 'F' if '[' in t or '/' in t else 'D' if '.' in t else 'I'
def nodes(s):
    # Literal chars are nodes; each bracket fraction has one recursive fraction node.
    return len(s)-2*s.count('[')
def stage():
    A=read('B/093.csv');B=read('B/questions.csv');C=read('C/questions.csv');q=A+B+C
    assert A==read('A/根拠/093.csv')
    assert [int(r[0]) for r in q]==list(range(1,501))
    def latex(s):
        s=s.strip('$').replace(r'\times ','×').replace(r'\div ','÷').replace('-','−')
        return re.sub(r'\\frac\{([^}]+)\}\{([^}]+)\}',r'[\1;\2]',s)
    md=[]
    for line in next((P/'source').glob('*500問統合一覧.md')).read_text().splitlines():
        m=re.match(r'\|(\d{3})\|([^|]+)\|([^|]+)\|',line)
        if m:md.append([m[1],latex(m[2]),latex(m[3])])
    assert md==[r[:3] for r in q]
    qs={r[0]:r for r in q};norm=[];keys=[];results={};rows_by=defaultdict(list)
    for n,expr,*ans in q:
        o,l,r,a,b=atoms(expr);z=parse(expr)
        v=re.findall('[xayb]',expr)
        assert len(v)==1 and len(re.findall('[xayb]',ans[0]))==1 and (o!='÷' or v[0] in l)
        for v2 in ans:
            assert parse(v2)==z and parse(v2,F(7))==z*7 and v[0] in v2
        assert parse(expr,F(7))==z*7 and z!=0
        keys.append(key(expr))
        pair=(cls(l),cls(r));group='mixed' if set(pair)=={'F','D'} else 'frac' if 'F' in pair else 'decimal' if 'D' in pair else 'int'
        norm.append(dict(i=int(n),q=expr,v=v[0],a=a,b=b,z=z,s=(a>0,b>0),op=o,pair=pair,group=group,orient=2 if o=='÷' else 0 if v[0] in l else 1))
    pairs=sum(1 for a,b in itertools.combinations(keys,2) if a==b)
    assert pairs==0
    def parts(x):
        return {u for v in (abs(x['a']),abs(x['b'])) for u in (v.as_integer_ratio() if 61<=x['i']<=80 and v.denominator>1 else [v])}
    for i,(a,b) in enumerate(zip(norm,norm[1:]),2):
        assert not parts(a)&parts(b) and abs(a['z'])!=abs(b['z']),(i,a,b)
        if i>100:
            assert a['v']+b['v']!='aa' and len({x['s'] for x in norm[i-3:i]})>1
    def distributions(rr):
        return [[sum(x['group']==g and x['orient']==k for x in rr) for k in range(3)] for g in ['int','frac','decimal','mixed']]
    for S in (3,4,5):
        rr=norm[(S-1)*100:S*100]
        assert distributions(rr)==[[5,6,11],[10,8,19],[9,10,18],[1,1,2]]
        assert rr[0]['op']=='×' and Counter(x['s'] for x in rr)=={(True,True):15,(True,False):25,(False,True):25,(False,False):35}
        assert Counter(x['v'] for x in rr)==dict(zip('xayb',[[60,20,10,10],[40,20,20,20],[25]*4][S-3]))
        assert Counter(x['z']>0 for x in rr)=={True:50,False:50}
        assert Counter((x['op'],x['z'].denominator==1) for x in rr if x['group']=='int')=={('×',True):11,('÷',True):5,('÷',False):6}
        assert sorted((x['pair'],x['op']) for x in rr if x['group']=='mixed')==sorted(itertools.product([('F','D'),('D','F')],['×','÷']))
        if S>3: assert len({(x['i']-1)%100//25 for x in rr if x['group']=='mixed'})==4
        for x in rr:
            a,b,z=map(abs,[x['a'],x['b'],x['z']]); pair=x['pair'];g=x['group'];o=x['op']
            for t,w in zip(pair,[a,b]):
                if t=='F':assert w.denominator>=2 and 1<=w.numerator<=3*S and w.denominator<=3*S
                elif t=='D':assert 0<w<10 and w.denominator>1 and (w*10).denominator==1
                else:assert w.denominator==1 and w>=2
            if g=='int' and o=='÷' and z.denominator==1: assert b<=9 and 2<=z<=9
            elif g=='int' and o=='÷': assert b<=9 and a<=9*(S-1)
            elif g=='int' and o=='×':assert max(a,b)<=9
            else:
                if g!='decimal' or o=='×':
                    for t,w in zip(pair,[a,b]):
                        if t=='I':assert w<=9
                else:assert pair[1]!='I' or b<=9
            if g=='decimal':
                assert (z*100).denominator==1
                if o=='×':assert all(w*(10 if t=='D' else 1)<=10*S for t,w in zip(pair,[a,b]))
                else:assert a*10<=50*S and (pair[1]!='D' or b*10<=10*S)
            if g=='mixed':
                assert all(w<S for t,w in zip(pair,[a,b]) if t=='D')
                assert z.denominator==1 or (z*10**12).denominator>1
        breakdown=Counter();proper=Counter();red=0
        for x in rr:
            a,b,z=map(abs,[x['a'],x['b'],x['z']]);g=x['group'];o=x['op']
            h=0 if z.denominator==1 else 1 if z<1 else 2
            if g=='decimal':h=0 if z.denominator==1 else 1 if (z*10).denominator==1 else 2
            breakdown[g,h]+=1
            for t,w in zip(x['pair'],[a,b]):
                if t=='F':proper['proper' if w<1 else 'improper']+=1
            if g in ('frac','mixed'):
                second=b if o=='×' else 1/b
                red+=int(gcd(a.numerator*second.numerator,a.denominator*second.denominator)>1)
        assert [[breakdown[g,h] for h in range(3)] for g in ('int','frac','decimal','mixed')]==[[16,3,3],[8,14,15],[3,17,17],[1,1,2]]
        assert proper['proper']==[33,30,27][S-3] and sum(proper.values())==60 and red==[31,33,35][S-3]
        results[str(S)]={'answer_types':{str(k):v for k,v in breakdown.items()},'proper_fraction':dict(proper),'reduction_count':red,'distribution':distributions(rr),'signs':{str(k):v for k,v in Counter(x['s'] for x in rr).items()},'variables':dict(Counter(x['v'] for x in rr))}
    assert distributions(norm[200:266])==[[3,3,6],[7,6,14],[7,7,13],[0,0,0]]
    assert distributions(norm[266:296])==[[2,3,5],[3,2,5],[2,3,5],[0,0,0]]
    assert distributions(norm[296:300])==[[0,0,0],[0,0,0],[0,0,0],[1,1,2]]
    previous_route_counts=[]
    for fn in ('A/根拠/paths.csv','B/paths.csv'):
        old=read(fn); equations=0
        for r in old:
            es=r[2:-1] if fn.startswith('A/') else r[4:]
            n=r[0];z=parse(qs[n][1])
            for e in es:
                assert parse(e)==z and parse(e,F(7))==7*z
                equations+=1
        previous_route_counts.append((len(old),equations))
    assert previous_route_counts==[(1070,3528),(1318,4405)]
    paths=read('C/paths.csv');path_count=Counter();step_count=0;maximum=0;unique=defaultdict(set)
    for n,j,tag,status,*es in paths:
        assert es
        row=qs[n];v=re.search('[xayb]',row[1]).group();z=parse(row[1]);i=int(n)
        assert es[-1] in row[2:] and answer_valid(es[-1])
        assert (tag=='直答')==(len(es)==1 and status=='通常')
        # Validate rational equality by independent parser and independent variable substitution.
        for s in es:
            assert s.count(v)==1 and len(re.findall('[xayb]',s))==1
            assert parse(s)==z and parse(s,F(7))==z*7,(n,tag,s,z)
            maximum=max(maximum,nodes(s));step_count+=1
        assert not any(answer_valid(e) for e in es[:-1]),(n,tag,es)
        assert j==str(len(rows_by[n]))
        rows_by[n].append(es);unique[n].add(tuple(es))
        path_count[(i-1)//100+1]+=1
    assert path_count=={3:1576,4:1928,5:1888} and step_count==18816 and maximum==16
    assert all(rows_by[r[0]][0][-1]==r[2] for r in C)
    for n in rows_by:
        assert {p[-1] for p in rows_by[n] if len(p)==1}==set(qs[n][2:])
    print(json.dumps({'exercise_math':500,'outer_MD_CSV_exact':500,'preserved_S1_S2':200,'pairs':124750,'duplicates':pairs,'adjacent':499,'distribution':results,'S1_S2_paths_expressions':previous_route_counts,'paths':sum(path_count.values()),'alternate':sum(path_count.values())-300,'path_stage':dict(path_count),'expressions':step_count,'max_nodes':maximum,'unique_per_question_routes':sum(map(len,unique.values()))},ensure_ascii=False,indent=2))
if __name__=='__main__':stage()
