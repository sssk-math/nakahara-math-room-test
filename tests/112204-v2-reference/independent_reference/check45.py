"""Independent saved-data checker for 112204 Stage 4/5; no generation imports."""
from collections import Counter
from fractions import Fraction
from math import gcd,prod,isclose
from pathlib import Path
import json,sys
RAW={"4":{"ID":[[2,1,2,1,2],[2,3,2,3,2],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,1,0],[2,1,1,1,1],[1,2,1,1,1],[1,1,1,1,2],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[0,0,1,1,1]],"F":[[[1,3],[1,2,5],[0,0,4,4]],[[1,3],[0,2,6],[0,1,5,2]],[[1,3],[0,2,6],[0,1,4,3]],[[0,4],[1,2,5],[1,0,3,4]],[[0,4],[1,2,5],[0,2,2,4]]],"S":[[[1,1,2],[0,3,3,2],[0,1,1,3,3]],[[0,2,2],[1,2,3,2],[0,1,1,3,3]],[[0,2,2],[1,2,3,2],[0,1,1,3,3]],[[0,2,2],[0,3,3,2],[1,0,1,3,3]],[[0,2,2],[0,2,2,4],[1,1,2,1,3]]],"T":[3,4,8,15,8,7,16,15,7,2,4,5,4,2]},"5":{"ID":[[1,1,0,1,1],[1,1,2,1,1],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,1,1],[2,2,1,1,1],[1,1,2,2,1],[1,1,2,1,2],[2,1,1,1,1],[1,2,1,1,1],[1,1,1,2,1],[1,1,1,1,2]],"F":[[[1,1],[0,1,7],[0,1,3,6]],[[0,2],[1,1,6],[0,0,4,6]],[[0,2],[1,1,6],[0,0,4,6]],[[0,2],[0,1,7],[1,1,1,7]],[[0,2],[0,1,7],[0,1,3,6]]],"S":[[[1,0,1],[0,3,3,2],[0,1,1,4,4]],[[0,1,1],[1,2,2,3],[0,1,2,3,4]],[[0,1,1],[1,2,2,3],[0,1,2,3,4]],[[0,1,1],[0,3,2,3],[1,0,2,3,4]],[[0,1,1],[0,2,3,3],[1,1,1,3,4]]],"T":[2,2,5,7,5,8,16,16,8,4,7,9,7,4]}}
OPS=("*","/","**","*/","/*","//","***","**/","*/*","/**","*//","/*/","//*","///")
MIXES=["T","K","TT","TK","KK","TTT","TTK","TKK","KKK","TTTT","TTTK","TTKK","TKKK","KKKK"]
ROOT=Path(__file__).parent

def freeze(x):
    return tuple(freeze(v) for v in x) if isinstance(x,(list,tuple)) else x

def prior_keys(stage,seed):
    d=ROOT/'prior3'
    one=json.loads((d/'prior'/f'stage1_seed{seed}.json').read_text())
    assert one['seed']==seed
    keys=[{freeze(k) for k in one['keys']}]
    for s,path in [(2,d/'prior'),(3,d),(4,ROOT)]:
        if s>=stage:break
        obj=json.loads((path/f'stage{s}_seed{seed}.json').read_text())
        assert obj['meta']['seed']==seed
        keys.append({freeze(q[4]) for q in obj['questions']})
    assert len(keys)==stage-1 and all(len(k)==100 for k in keys)
    return keys

def arithmetic(id,vals):
    assert 0<=id<len(OPS) and len(vals)==len(OPS[id])+1
    assert all(type(n)==type(d)==int and 1<=abs(n)<=30 and 1<=d<=30 and gcd(abs(n),d)==1 for n,d in vals),("domain",vals)
    answer=Fraction(*vals[0]);mul=[vals[0]];div=[]
    for op,v in zip(OPS[id],vals[1:]):
        if op=="*":answer*=Fraction(*v);mul.append(v)
        else:answer/=Fraction(*v);div.append(v)
    n=prod(abs(a) for a,d in mul)*prod(d for a,d in div)
    d=prod(d for a,d in mul)*prod(abs(a) for a,d in div)
    red=int(gcd(n,d)>1)
    kind=0 if answer.denominator==1 else 1 if abs(answer)<1 else 2
    assert max(abs(answer.numerator),answer.denominator)<=99
    key=tuple(sorted(mul)),tuple(sorted(div))
    types=''.join('I' if d==1 else 'T' if abs(a)<d else 'K' for a,d in vals)
    signs=''.join('+' if a>0 else '-' for a,d in vals)
    assert any(t!='I' for t in types)
    return answer,red,kind,key,types,signs

def normalized_score(freq,lo,hi):
    scores=[]
    for i,c in enumerate(freq):
        v=[c[n] for n in range(max(lo,2 if i==2 else 1),hi+1)]
        if sum(v):
            mean=Fraction(sum(v),len(v))
            scores.append(sum((x-mean)**2 for x in v)/(len(v)*mean**2))
        else:scores.append(Fraction(0))
    return float(sum(scores)/3)

def verify(stage,rows,questions,prior=None,events=None,reported_score=None):
    assert stage in (4,5)
    raw=RAW[str(stage)]
    assert len(rows)==len(questions)==100
    hs=[{freeze(k) for k in s} for s in (prior or [])];union=set().union(*hs)
    assert len(hs)==stage-1 or not hs
    keys=set();freq=[Counter(),Counter(),Counter()];all_ids=Counter();all_types=Counter();all_mix=Counter();all_sign_kind=Counter()
    id_sets=[];neg_sets=[];fsets=[];tk_sets=[];blocks=[];overlaps=[0]*len(hs);union_overlap=0;expq=expc=0
    for block in range(1,6):
        ids=Counter();ar=Counter();neg=Counter();fr=Counter();types=Counter();mix=Counter();reds=Counter();kinds=Counter();signs=Counter()
        for j in range(20):
            i=(block-1)*20+j
            row=rows[i];id,vals,red,kind,key0=questions[i];vals=freeze(vals)
            assert row["block"]==block and row["index"]==(stage-1)*100+1+i,(i,row)
            ans,r,k,key,t,sg=arithmetic(id,vals)
            assert row["id"]==id and red==r and kind==k and freeze(key0)==key
            assert row["signs"]==sg and row["types"]==t
            assert key not in keys,("intra-stage duplicate",key)
            keys.add(key)
            for n,h in enumerate(hs):overlaps[n]+=key in h
            union_overlap+=key in union
            components=sum(abs(n)>20 for n,d in vals)+sum(d>20 for n,d in vals)
            expq+=bool(components);expc+=components
            for n,d in vals:
                if d==1:freq[0][abs(n)]+=1
                else:freq[1][abs(n)]+=1;freq[2][d]+=1
            a=len(vals);ng=sg.count('-');f=t.count('T')+t.count('K')
            ids[id]+=1;ar[a]+=1;neg[a,ng]+=1;fr[a,f]+=1;types.update(t);mix[t.count('T'),t.count('K')]+=1
            reds[r]+=1;kinds[k]+=1;signs[ans>0]+=1;all_sign_kind[ans>0,k]+=1
        assert ar==({2:4,3:8,4:8} if stage==4 else {2:2,3:8,4:10})
        assert signs=={True:10,False:10}
        assert tuple(reds[k] for k in (0,1))==((1,19) if stage==4 else (0,20))
        assert tuple(kinds[k] for k in (0,1,2))==(4,8,8)
        assert abs(types['T']-types['K'])<=1
        idsig=tuple(ids[i] for i in range(14));nsig=tuple(tuple(neg[a,n] for n in range(a+1)) for a in (2,3,4));fsig=tuple(tuple(fr[a,n] for n in range(1,a+1)) for a in (2,3,4))
        id_sets.append(idsig);neg_sets.append(nsig);fsets.append(fsig);tk_sets.append((types['T'],types['K']))
        all_ids.update(ids);all_types.update(types);all_mix.update(mix)
        blocks.append(dict(block=block,id=list(idsig),negative=[list(x) for x in nsig],fraction=[list(x) for x in fsig],types=dict(types),mix={f'{t},{k}':v for (t,k),v in mix.items()},reds=dict(reds),kinds=dict(kinds)))
    assert tuple(all_ids[i] for i in range(14))==tuple(map(sum,raw['ID']))
    assert Counter(id_sets)==Counter(zip(*raw['ID'])),("fixed ID block sets",id_sets)
    assert Counter(neg_sets)==Counter(freeze(raw['S'])),("fixed negative sets",neg_sets)
    assert Counter(fsets)==Counter(freeze(raw['F'])),("fixed fraction sets",fsets)
    assert all_mix=={(s.count('T'),s.count('K')):n for s,n in zip(MIXES,raw['T'])},all_mix
    assert all_types==({'I':48,'T':136,'K':136} if stage==4 else {'I':34,'T':153,'K':153})
    assert all(all_sign_kind[p,k]==v for p in (True,False) for k,v in enumerate((10,20,20)))
    assert tuple(sum(c.values()) for c in freq)==((48,272,272) if stage==4 else (34,306,306))
    if events is not None:
        assert events.get('expanded',0)==expq,(events,expq)
        assert events.get('reuse',0)<=union_overlap
        if expq==0:assert events.get('reuse',0)==union_overlap
    score=[normalized_score(freq,1,20),normalized_score(freq,21,30)]
    if reported_score is not None:
        assert len(reported_score)==2 and all(isclose(a,b,rel_tol=1e-9,abs_tol=1e-12) for a,b in zip(score,reported_score)),(score,reported_score)
    spread_base=[max(c[n] for n in range(2 if i==2 else 1,21))-min(c[n] for n in range(2 if i==2 else 1,21)) for i,c in enumerate(freq)]
    return dict(stage=stage,count=len(keys),overlaps_by_stage=overlaps,overlap_union=union_overlap,expanded_questions=expq,expanded_components=expc,frequency=[dict(c) for c in freq],score=score,spread_base=spread_base,blocks=blocks)

def historical_rows(stage,seed):
    d=ROOT/'prior3'
    old=json.loads((d/f'prior_rows_seed{seed}.json').read_text())
    old+=json.loads((d/f'stage3_seed{seed}.json').read_text())['rows']
    if stage==5:
        p=ROOT/f'stage4_seed{seed}.json'
        if p.exists():old+=json.loads(p.read_text())['rows']
        else:old+=json.loads((ROOT/f'placement45_stage4_seed{seed}.json').read_text())['rows']
    assert len(old)==(stage-1)*100
    return old

def placement_metrics(stage,seed,rows,trace=None):
    prior=historical_rows(stage,seed);out={}
    for mode,pattern in [('sign',lambda r:r['signs']),('if',lambda r:r['types'].replace('T','F').replace('K','F')),('tk',lambda r:r['types'])]:
        prev={(r['id'],pattern(r)) for r in prior}
        group={}
        for arity in (2,3,4) if mode!='tk' else (None,):
            rr=[r for r in rows if arity is None or len(r['types'])==arity]
            ct=Counter((r['id'],pattern(r)) for r in rr)
            repeated=sum(n-1 for n in ct.values())
            old_count=sum(n for key,n in ct.items() if key in prev)
            metrics=[repeated,old_count]
            cname='-' if mode=='sign' else 'F'
            if mode=='if':
                div=-sum(t=='F' for r in rr for t,op in zip(pattern(r)[1:],OPS[r['id']]) if op=='/')
                metrics.append(div)
            if mode!='tk':
                pos=[sum(pattern(r)[j]==cname for r in rr) for j in range(arity)]
                metrics.append(sum(abs(pos[j]-pos[k]) for j in range(arity) for k in range(j+1,arity)))
                name=f'{mode}{arity}'
            else:
                frac=Counter();delta=Counter()
                for r in rr:
                    t=r['types'];frac[r['id']]+=t.count('T')+t.count('K');delta[r['id']]+=t.count('T')-t.count('K')
                metrics.append(sum(abs(delta[i])*round(10000/n) for i,n in frac.items()))
                metrics.append(abs(sum((1 if t=='T' else -1 if t=='K' else 0) for r in rr for t,op in zip(r['types'][1:],OPS[r['id']]) if op=='/')))
                metrics.append(sum(abs(sum(1 if r['types'][j]=='T' else -1 if r['types'][j]=='K' else 0 for r in rr if len(r['types'])==a)) for a in (2,3,4) for j in range(a)))
                name='tk'
            if trace and name in trace:
                assert metrics==trace[name]['objectives'][:-1],("placement objective",name,metrics,trace[name])
                assert max(trace[name]['nodes'])<=100000
            out[name]={"metrics":metrics,"unique":len(ct),"novel_rows":len(rr)-old_count,"novel_unique":sum(k not in prev for k in ct),
                       "unconstrained_repeat_lower_bound":sum(max(0,n-((2**(len(OPS[i])+1)) if mode=='sign' else (2**(len(OPS[i])+1)-1) if mode=='if' else (3**(len(OPS[i])+1)-1))) for i,n in Counter(r['id'] for r in rr).items())}
    total=Counter((r['types'].count('T'),r['types'].count('K')) for r in rows)
    comb=0
    for b in range(1,6):
        cb=Counter((r['types'].count('T'),r['types'].count('K')) for r in rows if r['block']==b)
        comb+=sum(abs(5*cb[k]-v) for k,v in total.items())
    if trace and 'combo' in trace:
        assert comb==trace['combo']['objectives'][0],("combo objective",comb,trace['combo'])
        assert max(trace['combo']['nodes'])<=100000
    out['combo']={'scaled_absolute_deviation':comb}
    return out

def check_payload(stage,payload):
    meta=payload['meta'];seed=meta['seed']
    r=verify(stage,payload['rows'],payload['questions'],prior_keys(stage,seed),meta.get('events'),meta.get('score'))
    raw=RAW[str(stage)]
    trace=meta.get('placement_trace',{})
    for name,expected,actual in [('id_sets',list(zip(*raw['ID'])),'id'),('sign_sets',raw['S'],'negative'),('fraction_sets',raw['F'],'fraction')]:
        if name in trace:
            order=trace[name];assert sorted(order)==list(range(1,6))
            for i,n in enumerate(order):
                assert freeze(r['blocks'][i][actual])==freeze(expected[n-1]),(stage,name,i,n)
    r["placement_metrics"]=placement_metrics(stage,seed,payload["rows"],trace)
    return r
if __name__=='__main__':
    stage=int(sys.argv[1])
    for path in sys.argv[2:]:
        print(json.dumps({"file":path,"result":check_payload(stage,json.loads(Path(path).read_text()))},ensure_ascii=False),flush=True)
