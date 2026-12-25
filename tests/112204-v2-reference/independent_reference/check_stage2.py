"""Independent 112204 Stage 2 checker (not an application module)."""
from collections import Counter
from fractions import Fraction
from math import gcd, prod, isclose
import json
from pathlib import Path

OPS = ("*","/","**","*/","/*","//","***","**/","*/*","/**","*//","/*/","//*","///")
# Each block: arity histogram; positive-only count; positive solution count;
# integer/proper/improper operand counts; unreduced/needs reduction; solution kinds.
BLOCK_SPEC = (
    ({2:30},0,15,(10,25,25),(8,22),(6,12,12)),
    ({3:30},4,15,(26,32,32),(7,23),(6,12,12)),
    ({4:10},4,5,(16,12,12),(2,8),(2,4,4)),
    ({2:10,3:10,4:10},2,15,(18,36,36),(3,27),(6,12,12))
)
BLOCK_COUNTS = (30,30,10,30)
DATA = Path(__file__).parent
def as_tuple(x):
    return tuple(as_tuple(i) for i in x) if isinstance(x,(list,tuple)) else x
def stage1_keys(seed):
    payload=json.loads((DATA/f"stage1_seed{seed}.json").read_text())
    keys={as_tuple(k) for k in payload["keys"]}
    assert len(keys)==100 and payload["seed"]==seed
    return keys
def independently_calc(q):
    id,vals,red,k,key=q
    vals=as_tuple(vals)
    assert 0<=id<len(OPS)
    assert len(vals)==len(OPS[id])+1
    arithmetic=Fraction(*vals[0])
    for op,v in zip(OPS[id],vals[1:]):
        arithmetic=arithmetic*Fraction(*v) if op=="*" else arithmetic/Fraction(*v)
    multiply=[vals[0]]+[v for op,v in zip(OPS[id],vals[1:]) if op=="*"]
    divisors=[v for op,v in zip(OPS[id],vals[1:]) if op=="/"]
    # Use absolute raw product ratio to classify reduction, independently of Fraction.
    raw_n=prod(abs(n) for n,d in multiply)*prod(d for n,d in divisors)
    raw_d=prod(d for n,d in multiply)*prod(abs(n) for n,d in divisors)
    reduction=int(gcd(raw_n,raw_d)>1)
    kind=0 if arithmetic.denominator==1 else 1 if abs(arithmetic)<1 else 2
    canon=(tuple(sorted(multiply)),tuple(sorted(divisors)))
    assert red==reduction and k==kind and as_tuple(key)==canon,(q,reduction,kind,canon)
    assert max(abs(arithmetic.numerator),arithmetic.denominator)<=99
    return arithmetic,canon
def check(rows,questions,prior=(),events=None,reported_score=None):
    assert len(rows)==len(questions)==100
    prior={as_tuple(k) for k in prior}
    keys=set();overlap=0;expanded_questions=0;expanded_components=0
    f=[Counter(),Counter(),Counter()]
    blocks=[]
    start=0
    for b,spec in enumerate(BLOCK_SPEC,1):
        arities,positive_only,positive_answer,tf,reds,kinds=spec
        n=BLOCK_COUNTS[b-1]; ar=Counter();s=Counter();types=Counter(); rr=Counter();kk=Counter()
        block_ids=Counter();signs=Counter();placements=Counter();joint=Counter()
        for i in range(start,start+n):
            row=rows[i];id,vals,red,k,reported_key=questions[i]
            assert row['block']==b and row['index']==101+i,(i,row)
            assert row['id']==id
            ans,key=independently_calc(questions[i])
            ar[len(vals)]+=1; s['positive_only']+=all(n>0 for n,d in vals);s['positive_answer']+=ans>0
            t='';sg=''
            for numerator,d in vals:
                assert isinstance(numerator,int) and isinstance(d,int)
                a=abs(numerator)
                assert 1<=a<=20 and 1<=d<=20
                assert gcd(a,d)==1
                t+=('I' if d==1 else 'T' if a<d else 'K')
                if d==1:f[0][a]+=1
                else:
                    assert d>=2
                    assert a!=d
                    f[1][a]+=1;f[2][d]+=1
                sg+=('+' if numerator>0 else '-')
            assert 'T' in t or 'K' in t
            assert row['signs']==sg and row['types']==t,(row,t,sg)
            types.update(t);rr[red]+=1;kk[k]+=1;block_ids[id]+=1;signs[sg]+=1;placements[t.replace('T','X').replace('K','X')]+=1;joint[id,sg,t]+=1
            assert key not in keys,("intra-stage duplicate",key)
            keys.add(key);overlap+=key in prior
            expanded=sum(abs(n)>9 for n,d in vals)+sum(d>9 for n,d in vals)
            expanded_questions+=bool(expanded);expanded_components+=expanded
        assert ar==arities,(b,ar,arities)
        assert s['positive_only']==positive_only,(b,s)
        assert s['positive_answer']==positive_answer,(b,s)
        assert tuple(types[x] for x in "ITK")==tf,(b,types,tf)
        assert tuple(rr[x] for x in (0,1))==reds,(b,rr,reds)
        assert tuple(kk[x] for x in (0,1,2))==kinds,(b,kk,kinds)
        blocks.append({"block":b,"ids":dict(block_ids),"signs":dict(signs),"placements":dict(placements),"joint":{str(k):v for k,v in joint.items()}})
        start+=n
    assert [sum(c.values()) for c in f]==[70,210,210]
    if events is not None:
        # An expanded question may also reuse a Stage 1 key; count by actual output.
        assert events.get("expanded",0)==expanded_questions,(events,expanded_questions)
        assert events.get("reuse",0)<=overlap,(events,overlap)
        if not expanded_questions:
            assert events.get("reuse",0)==overlap,(events,overlap)
    else:
        assert overlap==0,("stage1 overlap without declared fallback",overlap)
    components=[]
    for lo,hi in ((1,9),(10,20)):
        cat=[]
        for j,c in enumerate(f):
            low=max(lo,2 if j==2 else 1)
            values=[c[n] for n in range(low,hi+1)]
            total=sum(values)
            if not total:cat.append(0.)
            else:
                mean=total/len(values)
                cat.append(sum((v-mean)**2 for v in values)/(len(values)*mean**2))
        components.append(sum(cat)/3)
    if reported_score is not None:
        assert len(reported_score)==2 and all(isclose(a,b,rel_tol=1e-9,abs_tol=1e-12) for a,b in zip(components,reported_score)),(components,reported_score)
    return {"count":len(keys),"stage1_reuse":overlap,"expanded_questions":expanded_questions,"expanded_components":expanded_components,
            "frequencies":[dict(c) for c in f],"score":components,"blocks":blocks}
