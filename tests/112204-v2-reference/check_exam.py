"""Independent arithmetic, quota, duplicate and frequency checker of provisional 112204 exam data."""
from collections import Counter
from fractions import Fraction
from math import gcd, prod, isclose
from pathlib import Path
import json,sys,statistics
OPS=("*","/","**","*/","/*","//","***","**/","*/*","/**","*//","/*/","//*","///")
# Provisional TTTK -> TTKK is not formally approved.
MIX=Counter({(1,0):1,(2,0):1,(1,1):3,(0,2):1,(3,0):1,(1,2):1,(0,3):1,(2,2):1})
MIX_FLIP=Counter({(k,t):n for (t,k),n in MIX.items()})
ROOT=Path(__file__).parent
def freeze(x):
    return tuple(freeze(v) for v in x) if isinstance(x,(list,tuple)) else x
def arithmetic(id,vals):
    vals=freeze(vals)
    assert type(id)==int and 0<=id<len(OPS) and len(vals)==len(OPS[id])+1
    assert all(type(n)==type(d)==int and 1<=abs(n)<=20 and 1<=d<=20 and gcd(abs(n),d)==1 for n,d in vals),("domain",vals)
    a=Fraction(*vals[0]);mul=[vals[0]];div=[]
    for op,v in zip(OPS[id],vals[1:]):
        if op=="*":a*=Fraction(*v);mul.append(v)
        else:a/=Fraction(*v);div.append(v)
    n=prod(abs(v) for v,d in mul)*prod(d for v,d in div)
    d=prod(d for v,d in mul)*prod(abs(v) for v,d in div)
    r=int(gcd(n,d)>1);k=0 if a.denominator==1 else 1 if abs(a)<1 else 2
    assert max(abs(a.numerator),a.denominator)<=99,("answer cap",vals,a)
    key=tuple(sorted(mul)),tuple(sorted(div))
    types=''.join('I' if d==1 else 'T' if abs(n)<d else 'K' for n,d in vals)
    signs=''.join('+' if n>0 else '-' for n,d in vals)
    assert any(t!='I' for t in types),("integer-only",vals)
    return a,r,k,key,types,signs

def score(freq,lo,hi):
    out=[]
    for i,c in enumerate(freq):
        v=[c[n] for n in range(max(lo,2 if i==2 else 1),hi+1)]
        if sum(v):
            mean=Fraction(sum(v),len(v));out.append(sum((x-mean)**2 for x in v)/(len(v)*mean**2))
        else:out.append(Fraction(0))
    return float(sum(out)/3)

def placement_metrics(rows):
    out={}
    for mode,pattern in [('sign',lambda r:r['signs']),('if',lambda r:r['types'].replace('T','F').replace('K','F')),('tk',lambda r:r['types'])]:
        repeats=Counter((r['id'],pattern(r)) for r in rows)
        values={"duplicate_excess":sum(n-1 for n in repeats.values()),"unique":len(repeats)}
        if mode!='tk':
            char='-' if mode=='sign' else 'F'
            positions={}
            for a in (2,3,4):
                rr=[r for r in rows if len(r['types'])==a]
                pos=[sum(pattern(r)[i]==char for r in rr) for i in range(a)]
                positions[str(a)]={"counts":pos,"pairwise_abs":sum(abs(v-w) for i,v in enumerate(pos) for w in pos[i+1:])}
            values['positions']=positions
            values['position_imbalance']=sum(p['pairwise_abs'] for p in positions.values())
            if mode=='if':
                all_div=sum(op=='/' for r in rows for op in OPS[r['id']])
                fdiv=sum(t=='F' for r in rows for t,op in zip(pattern(r)[1:],OPS[r['id']]) if op=='/')
                values.update(fractional_divisors=fdiv,total_divisors=all_div)
        else:
            byid=Counter();div=Counter();pos=Counter()
            for r in rows:
                t=r['types'];a=len(t)
                byid[r['id']]+=t.count('T')-t.count('K')
                for i,v in enumerate(t):
                    if v not in 'TK':continue
                    pos[a,i]+=1 if v=='T' else -1
                    if i and OPS[r['id']][i-1]=='/':div[v]+=1
            values.update(id_imbalance=sum(abs(x) for x in byid.values()),divisor_imbalance=abs(div['T']-div['K']),position_imbalance=sum(abs(x) for x in pos.values()))
        out[mode]=values
    return out

def verify_layout(rows,trace=None):
    assert len(rows)==10
    assert [r['index'] for r in rows]==list(range(1,11))
    assert all(r.get('block',1)==1 and len(r['signs'])==len(r['types'])==len(OPS[r['id']])+1 and set(r['signs'])<={'+','-'} and set(r['types'])<=set('ITK') and any(t!='I' for t in r['types']) for r in rows)
    ids=Counter(r['id'] for r in rows)
    assert tuple(ids[i] for i in range(6))==(1,2,1,1,1,1)
    assert ids[6]+ids[13]==1 and sum(ids[i] for i in (7,8,9))==1 and sum(ids[i] for i in (10,11,12))==1
    assert Counter(r['signs'].count('-') for r in rows)=={0:1,1:3,2:3,3:2,4:1}
    assert Counter(sum(t!='I' for t in r['types']) for r in rows)=={1:1,2:5,3:3,4:1}
    assert Counter(t for r in rows for t in r['types'])=={'I':6,'T':12,'K':12}
    mix=Counter((r['types'].count('T'),r['types'].count('K')) for r in rows)
    assert mix in (MIX,MIX_FLIP)
    m=placement_metrics(rows)
    frac=Counter();delta=Counter()
    for r in rows:
        t=r['types'];frac[r['id']]+=t.count('T')+t.count('K');delta[r['id']]+=t.count('T')-t.count('K')
    weighted=sum(abs(delta[i])*round(10000/n) for i,n in frac.items())
    m['tk']['id_imbalance_weighted']=weighted
    if trace:
        assert mix==(MIX_FLIP if trace['mirror'] else MIX)
        assert trace.get('provisional_TTKK') is True
        if trace.get('optimize',False):
            objs={'sign':[m['sign']['duplicate_excess'],m['sign']['position_imbalance']],
                  'if_':[m['if']['duplicate_excess'],-m['if']['fractional_divisors'],m['if']['position_imbalance']],
                  'tk':[m['tk']['duplicate_excess'],weighted,m['tk']['divisor_imbalance'],m['tk']['position_imbalance']]}
            for k,v in objs.items():
                assert trace[k]['objectives'][:-1]==v,('objective mismatch',k,v,trace[k]['objectives'])
    return m

def verify(rows,questions,previous=None,events=None,reported_score=None):
    assert len(rows)==len(questions)==10
    previous={freeze(k) for k in (previous or [])};seen=set()
    ids=Counter();arity=Counter();negative=Counter();fractions=Counter();types=Counter();mix=Counter();red=Counter();kinds=Counter();sign_kind=Counter()
    freq=[Counter(),Counter(),Counter()]
    overlapping=expanded_questions=expanded_components=expanded_overlap=0
    for i,(row,q) in enumerate(zip(rows,questions)):
        id,vals,r,k,key0=q;vals=freeze(vals)
        a,rr,kk,key,t,s=arithmetic(id,vals)
        assert row['id']==id and row['types']==t and row['signs']==s
        assert rr==r and kk==k and key==freeze(key0),(i,q,rr,kk,key)
        assert key not in seen,("intra-exam duplicate",i,key);seen.add(key)
        ids[id]+=1;arity[len(vals)]+=1;negative[s.count('-')]+=1;types.update(t)
        f=t.count('T')+t.count('K');fractions[f]+=1;mix[t.count('T'),t.count('K')]+=1
        red[r]+=1;kinds[k]+=1;sign_kind[a>0,k]+=1
        components=sum(abs(n)>9 for n,d in vals)+sum(d>9 for n,d in vals)
        overlapping+=key in previous;expanded_questions+=bool(components);expanded_components+=components
        expanded_overlap+=bool(components) and key in previous
        for n,d in vals:
            if d==1:freq[0][abs(n)]+=1
            else:freq[1][abs(n)]+=1;freq[2][d]+=1
    assert tuple(ids[i] for i in range(6))==(1,2,1,1,1,1)
    assert ids[6]+ids[13]==1 and sum(ids[i] for i in (7,8,9))==1 and sum(ids[i] for i in (10,11,12))==1
    assert arity=={2:3,3:4,4:3}
    assert negative=={0:1,1:3,2:3,3:2,4:1}
    assert sum(k*n for k,n in negative.items())==19
    assert fractions=={1:1,2:5,3:3,4:1}
    assert types=={'I':6,'T':12,'K':12}
    assert mix in (MIX,MIX_FLIP),("provisional mix",mix)
    assert red=={0:2,1:8} and kinds=={0:2,1:4,2:4}
    assert all(sign_kind[p,k]==n for p in (False,True) for k,n in enumerate((1,2,2)))
    assert tuple(sum(c.values()) for c in freq)==(6,24,24)
    scores=[score(freq,1,9),score(freq,10,20)]
    if reported_score is not None:
        assert len(reported_score)==2 and all(isclose(a,b,rel_tol=1e-9,abs_tol=1e-12) for a,b in zip(scores,reported_score)),(scores,reported_score)
    if events:
        if 'expanded' in events:assert events['expanded']==expanded_questions
        if 'reuse' in events:assert events['reuse']==overlapping-expanded_overlap
    ops=Counter(op for i,n in ids.items() for _ in range(n) for op in OPS[i])
    return {"count":len(seen),"keys":sorted(seen),"ids":dict(ids),"operators":dict(ops),"flipped":mix==MIX_FLIP,
            "overlap":overlapping,"expanded_questions":expanded_questions,"expanded_components":expanded_components,"expanded_overlap":expanded_overlap,
            "score":scores,"freq":[dict(x) for x in freq],"mix":{f"{t},{k}":v for (t,k),v in mix.items()},
            "spread_base":[max(c[n] for n in range(2 if i==2 else 1,10))-min(c[n] for n in range(2 if i==2 else 1,10)) for i,c in enumerate(freq)],
            "placement_metrics":placement_metrics(rows)}

def check_payload(data,previous=None):
    meta=data.get('meta',{})
    result=verify(data['rows'],data['questions'],previous,meta.get('events'),meta.get('score'))
    result["placement_metrics"]=verify_layout(data["rows"],meta.get("placement_trace"))
    return result
if __name__=='__main__':
    for p in sys.argv[1:]:
        print(json.dumps({"file":p,"result":check_payload(json.loads(Path(p).read_text()))},ensure_ascii=False),flush=True)
