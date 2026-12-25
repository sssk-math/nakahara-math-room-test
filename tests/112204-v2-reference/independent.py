"""112204 independent arithmetic and full stage quota audit. No product imports."""
from collections import Counter
from fractions import Fraction
from math import gcd, prod
from pathlib import Path
import sys,json,ast,importlib.util
ROOT=Path(__file__).resolve().parents[1]
REF=Path(__file__).parent/'independent_reference'
def load_module(name,file):
    spec=importlib.util.spec_from_file_location(name,file)
    mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod
s2=load_module('independent_s2',REF/'check_stage2.py')
s3=load_module('independent_s3',REF/'check_stage3_final.py')
s45=load_module('independent_s45',REF/'check45.py')
OPS=s45.OPS
def freeze(x):return tuple(freeze(v) for v in x) if isinstance(x,(tuple,list)) else x
def arith(q):
    id,vals,red,kind,key=q
    a=Fraction(*vals[0]); m=[vals[0]];d=[]
    for op,v in zip(OPS[id],vals[1:]):
        if op=='*':a*=Fraction(*v);m.append(v)
        else:a/=Fraction(*v);d.append(v)
    n=prod(abs(n) for n,d in m)*prod(d for n,d in d)
    b=prod(d for n,d in m)*prod(abs(n) for n,d in d)
    assert len(vals)==len(OPS[id])+1
    assert all(type(n)==type(d)==int and n and d>0 and gcd(n,d)==1 for n,d in vals)
    assert max(abs(a.numerator),a.denominator)<=99
    assert red==int(gcd(n,b)>1)
    assert kind==(0 if a.denominator==1 else 1 if abs(a)<1 else 2)
    assert freeze(key)==(tuple(sorted(freeze(m))),tuple(sorted(freeze(d))))
    return a
def s1check(rows,qs):
    sizes=[20,20,10,40,10];ids=[{0:20},{1:20},{2:3,3:3,4:2,5:2},{0:20,1:20},{2:2,3:2,4:3,5:3}]
    out=[];offset=0
    for b,(N,expected_ids) in enumerate(zip(sizes,ids),1):
        rr=rows[offset:offset+N];qq=qs[offset:offset+N];offset+=N
        assert Counter(r['id'] for r in rr)==expected_ids
        assert all(r['block']==b for r in rr)
        assert all((r['signs'].count('-')==0)==(b<=3) for r in rr)
        assert Counter(q[2] for q in qq)=={0:N*3//10,1:N*7//10}
        assert Counter(q[3] for q in qq)=={0:N//5,1:2*N//5,2:2*N//5}
        if b in (1,2,4):
            for i in expected_ids:
                group=[r for r in rr if r['id']==i]
                expected=dict(zip(('TT','TK','KT','KK','TI','KI','IT','IK'),[3,2,2,3,3-i,2+i,2+i,3-i]))
                assert Counter(r['types'] for r in group)==expected
                if b<3:
                    spans=[(10,3),(5,1 if i==0 else 2),(5,2 if i==0 else 1)]
                    order=[]
                    for pattern,(n,red0) in zip(('XX','XI','IX'),spans):order.extend([(pattern,0)]*red0+[(pattern,1)]*(n-red0))
                    assert [(r['types'].replace('T','X').replace('K','X'),q[2]) for r,q in zip(rr,qq)]==order
                else:
                    target=[[2,2,1],[3,1,1],[5,2,3]] if i==0 else [[3,1,1],[2,1,2],[5,3,2]]
                    assert Counter((r['signs'],r['types'].replace('T','X').replace('K','X')) for r in group)=={(sg,p):v for sg,line in zip(['+-','-+','--'],target) for p,v in zip(['XX','XI','IX'],line)}
        else:
            assert Counter(r['types'].replace('T','X').replace('K','X') for r in rr)==dict(zip(['XII','IXI','IIX','XXI','XIX','IXX','XXX'],[1]*6+[4]))
            assert Counter((r['types'].count('T'),r['types'].count('K')) for r in rr)==dict(zip([(1,0),(0,1),(2,0),(1,1),(0,2),(3,0),(2,1),(1,2),(0,3)],[2,1,1,1,1,1,1,1,1] if b==3 else [1,2,1,1,1,1,1,1,1]))
            if b==5:
                signs=Counter(r['signs'] for r in rr);assert [signs[x] for x in ('++-','+-+','-++','---')]==[1,1,1,2];assert sorted(signs[x] for x in ('+--','-+-','--+'))==[1,2,2]
        out.append({'block':b,'ids':dict(expected_ids),'types':dict(Counter(''.join(r['types'] for r in rr)))})
    assert Counter(''.join(r['types'] for r in rows))=={'I':58,'T':81,'K':81}
    assert sum(arith(q)>0 for q in qs)==75
    assert Counter(r['types'].count('T')+r['types'].count('K') for r in rows)=={1:46,2:46,3:8}
    return out
s2placement=load_module('independent_s2placement',REF/'stage2_placement.py')
def audit(stage,rows,questions,prior,meta=None):
    assert len(rows)==len(questions)==100
    questions=[[q[0],q[1],q[2],q[3],json.loads(q[4]) if isinstance(q[4],str) else q[4]] for q in questions]
    keys=set();freq=[Counter(),Counter(),Counter()];exp=0;expanded_components=0
    lo,hi=(9,20) if stage<=3 else (20,30)
    for i,(r,q) in enumerate(zip(rows,questions)):
        a=arith(q);id,vals,red,kind,key=q
        assert r['index']==(stage-1)*100+i+1 and r['id']==id
        assert all(1<=abs(n)<=hi and 1<=d<=hi for n,d in vals)
        signs=''.join('+' if n>0 else '-' for n,d in vals);types=''.join('I' if d==1 else 'T' if abs(n)<d else 'K' for n,d in vals)
        assert signs==r['signs'] and types==r['types'] and any(c!='I' for c in types)
        key=freeze(key);assert key not in keys;keys.add(key)
        e=sum(abs(n)>lo for n,d in vals)+sum(d>lo for n,d in vals);exp+=bool(e);expanded_components+=e
        for n,d in vals:
            if d==1:freq[0][abs(n)]+=1
            else:freq[1][abs(n)]+=1;freq[2][d]+=1
    prior=[set(map(freeze,p)) for p in prior];union=set().union(*prior)
    if stage==1:details=s1check(rows,questions)
    elif stage==2:s2placement.check(rows);details=s2.check(rows,questions,union,{'expanded':exp,'reuse':len(keys&union)})
    elif stage==3:details=s3.verify(rows,questions,*prior,events={'expanded':exp,'reuse':len(keys&union)})
    else:details=s45.verify(stage,rows,questions,prior,{'expanded':exp,'reuse':len(keys&union)})
    score=[s45.normalized_score(freq,1,lo),s45.normalized_score(freq,lo+1,hi)]
    if meta:
        if 'score' in meta: assert len(meta['score'])==2 and all(abs(a-b)<1e-9 for a,b in zip(score,meta['score'])),(score,meta['score'])
        if 'reuse' in meta: assert meta['reuse']==len(keys&union)
        if 'expanded' in meta: assert meta['expanded']==exp
    return dict(stage=stage,questions=len(keys),overlaps=[len(keys&h) for h in prior],overlap_union=len(keys&union),expanded=exp,expanded_components=expanded_components,score=score,frequencies=[dict(c) for c in freq],details=details),keys
if __name__=='__main__':
    data=json.loads(Path(sys.argv[1]).read_text());prior=[];result=[]
    for stage,p in enumerate(data,1):
        result_stage,k=audit(stage,p['rows'],p['questions'],prior,p.get('meta'));prior.append(k)
        if 'packed' in p:
            packed=p['packed'];assert packed['roundNumber']==stage and packed['questionOrder']==[f'q{i:03}' for i in range((stage-1)*100+1,stage*100+1)]
            for row,raw,key in zip(p['rows'],p['questions'],packed['questionOrder']):
                q=packed['questions'][key];v=raw[:4]+[json.loads(raw[4]) if isinstance(raw[4],str) else raw[4]];a=arith(v)
                ans=str(a.numerator) if a.denominator==1 else ('-' if a<0 else '')+f'({abs(a.numerator)})/({a.denominator})'
                assert q['answer']==ans and q['patternId']==raw[0] and q['terms']==raw[1] and q['identity']==raw[4]
                assert q['reduction']==bool(raw[2]) and q['answerType']=='ITK'[raw[3]]
                assert q['problemNumber']==row['index'] and q['block']==row['block']
        result.append(result_stage)
    print(json.dumps(result,ensure_ascii=False))
