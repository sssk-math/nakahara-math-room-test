"""Independent 112204 Stage 3 verification; no imports from production or generator."""
from collections import Counter
from fractions import Fraction
from math import gcd, prod, isclose
from pathlib import Path
import json, sys

OPS = ("*","/","**","*/","/*","//","***","**/","*/*","/**","*//","/*/","//*","///")
ID_COUNTS=(12,18,8,12,12,8,3,5,5,5,3,3,3,3)
# Fixed block sets independently transcribed from approved transcript 465fa60f.
ID_SETS=((3,3,2,2,2,2,1,1,1,1,1,1,0,0),
         (2,4,1,3,2,2,1,1,1,1,0,0,1,1),
         (2,4,2,2,3,1,1,1,1,1,0,1,1,0),
         (3,3,1,3,2,2,0,1,1,1,1,0,1,1),
         (2,4,2,2,3,1,0,1,1,1,1,1,0,1))
# Fixed fraction-count sets corrected by assistant after B choice (884fb033).
FRACTION_SETS=(((2,4),(1,3,4),(1,1,1,3)),
               ((1,5),(2,2,4),(1,1,1,3)),
               ((1,5),(1,3,4),(1,1,2,2)),
               ((1,5),(1,3,4),(0,2,3,1)),
               ((1,5),(1,3,4),(0,1,5,0)))
# T/K mix is unordered within each expression; key is (T count, K count).
TK_TOTAL={(1,0):7,(0,1):8,(2,0):11,(1,1):22,(0,2):11,
          (3,0):5,(2,1):11,(1,2):11,(0,3):5,
          (4,0):1,(3,1):2,(2,2):3,(1,3):2,(0,4):1}
NEGATIVE_TOTAL=((2,14,14),(2,12,16,10),(1,4,5,10,10))
FRACTION_TOTAL=((6,24),(6,14,20),(3,6,12,9))
# Exact fixed negative sets supplied by the user for final validation; sets 2 and 5 both count.
NEGATIVE_SETS=(((1,2,3),(0,3,3,2),(0,1,1,2,2)),((0,3,3),(1,2,3,2),(0,1,1,2,2)),((0,3,3),(0,3,3,2),(1,0,1,2,2)),((1,3,2),(0,2,4,2),(0,1,1,2,2)),((0,3,3),(1,2,3,2),(0,1,1,2,2)))
ROOT=Path(__file__).parent

def freeze(x):
    return tuple(freeze(i) for i in x) if isinstance(x,(list,tuple)) else x

def classify(id,vals):
    assert 0<=id<len(OPS) and len(vals)==len(OPS[id])+1,(id,vals)
    assert all(type(n)==int and type(d)==int and 1<=abs(n)<=20 and 1<=d<=20 and gcd(abs(n),d)==1 for n,d in vals),("domain",vals)
    ans=Fraction(*vals[0])
    for op,v in zip(OPS[id],vals[1:]):
        ans=ans*Fraction(*v) if op=="*" else ans/Fraction(*v)
    multiply=[vals[0]]+[v for op,v in zip(OPS[id],vals[1:]) if op=="*"]
    divisors=[v for op,v in zip(OPS[id],vals[1:]) if op=="/"]
    raw_num=prod(abs(n) for n,d in multiply)*prod(d for n,d in divisors)
    raw_den=prod(d for n,d in multiply)*prod(abs(n) for n,d in divisors)
    red=int(gcd(raw_num,raw_den)>1)
    kind=0 if ans.denominator==1 else 1 if abs(ans)<1 else 2
    canon=(tuple(sorted(multiply)),tuple(sorted(divisors)))
    assert max(abs(ans.numerator),ans.denominator)<=99,("answer cap",vals,ans)
    t=''.join("I" if d==1 else "T" if abs(n)<d else "K" for n,d in vals)
    assert any(x!="I" for x in t),("integer-only",vals)
    sg=''.join('+' if n>0 else '-' for n,d in vals)
    return ans,red,kind,canon,t,sg

def read_prior(seed,locations=(ROOT,ROOT/'stage2',ROOT/'previous',ROOT/'stage2-reuse')):
    def locate(name):
        found=[p/name for p in locations if (p/name).is_file()]
        if not found:
            found=list(ROOT.rglob(name))
        assert len(found)>0,("missing prior fixture",name)
        return json.loads(found[0].read_text())
    s1=locate(f"stage1_seed{seed}.json")
    s2=locate(f"stage2_seed{seed}.json")
    assert s1.get("seed",seed)==seed and s2.get("meta",{}).get("seed",seed)==seed
    keys1={freeze(k) for k in s1["keys"]}
    keys2={freeze(q[4]) for q in s2["questions"]}
    assert len(keys1)==len(keys2)==100
    return keys1,keys2

def variance_score(counts,lo,hi):
    scores=[]
    for i,c in enumerate(counts):
        vals=[c[n] for n in range(max(lo,2 if i==2 else 1),hi+1)]
        total=sum(vals)
        if total:
            mean=Fraction(total,len(vals))
            s=sum((Fraction(v)-mean)**2 for v in vals)/(len(vals)*mean**2)
        else:s=Fraction(0)
        scores.append(s)
    return float(sum(scores)/3)

def verify(rows,questions,prior1=(),prior2=(),events=None,reported_score=None,neg_sets=None):
    assert len(rows)==len(questions)==100
    prior1={freeze(k) for k in prior1};prior2={freeze(k) for k in prior2}
    union=prior1|prior2
    known=set();freq=[Counter(),Counter(),Counter()]
    all_ids=Counter();all_ng=Counter();all_frac=Counter();all_types=Counter();all_mix=Counter();all_sign_kind=Counter()
    all_sg=Counter();all_if=Counter();all_itk=Counter()
    id_sets=[];neg_sets_seen=[];fraction_sets_seen=[];tk_sets_seen=[];blocks=[]
    matches1=matches2=matches_union=expanded_questions=expanded_components=0
    for block in range(1,6):
        by_id=Counter();ar=Counter();ng=Counter();fr=Counter();types=Counter();mix=Counter();reds=Counter();kinds=Counter();signs=Counter()
        for j in range(20):
            i=(block-1)*20+j
            row=rows[i];id,vals,red,kind,reported_key=questions[i];vals=freeze(vals)
            assert row["block"]==block and row["index"]==201+i,(i,row)
            assert row["id"]==id,(row,id)
            ans,r,k,key,t,sg=classify(id,vals)
            assert r==red and k==kind and freeze(reported_key)==key,(row,ans,r,k,key)
            assert row["signs"]==sg and row["types"]==t,(row,sg,t)
            assert key not in known,("stage3 duplicate",key)
            known.add(key)
            matches1+=key in prior1;matches2+=key in prior2;matches_union+=key in union
            expanded=sum(abs(n)>9 for n,d in vals)+sum(d>9 for n,d in vals)
            expanded_questions+=bool(expanded);expanded_components+=expanded
            for n,d in vals:
                if d==1:freq[0][abs(n)]+=1
                else:freq[1][abs(n)]+=1;freq[2][d]+=1
            length=len(vals);negative=sg.count("-");fraction=t.count("T")+t.count("K")
            ar[length]+=1;by_id[id]+=1;ng[length,negative]+=1;fr[length,fraction]+=1
            types.update(t);mix[t.count("T"),t.count("K")]+=1;reds[r]+=1;kinds[k]+=1;signs[ans>0]+=1;all_sign_kind[ans>0,k]+=1
            all_sg[id,sg]+=1;all_if[id,t.replace('T','F').replace('K','F')]+=1;all_itk[id,t]+=1
        assert ar=={2:6,3:8,4:6},(block,"arity",ar)
        assert tuple(sum(ng[a,n] for a in (2,3,4)) for n in range(5))==(1,6,7,4,2),(block,"negative counts",ng)
        assert types["I"]==13 and (types["T"],types["K"]) in ((24,23),(23,24)),(block,"types",types)
        assert tuple(reds[i] for i in (0,1))==(3,17),(block,"red",reds)
        assert tuple(kinds[i] for i in (0,1,2))==(4,8,8),(block,"kind",kinds)
        assert signs=={True:10,False:10},(block,"sign",signs)
        id_sets.append(tuple(by_id[i] for i in range(14)))
        neg_sets_seen.append(tuple(tuple(ng[a,n] for n in range(a+1)) for a in (2,3,4)))
        fraction_sets_seen.append(tuple(tuple(fr[a,n] for n in range(1,a+1)) for a in (2,3,4)))
        tk_sets_seen.append((types["T"],types["K"]))
        all_ids.update(by_id);all_ng.update(ng);all_frac.update(fr);all_types.update(types);all_mix.update(mix)
        blocks.append({"block":block,"id":list(id_sets[-1]),"negative":[list(v) for v in neg_sets_seen[-1]],"fraction":[list(v) for v in fraction_sets_seen[-1]],"types":dict(types),"answer_kinds":dict(kinds),"reduction":dict(reds),"tk_mix":{f"{t},{k}":n for (t,k),n in mix.items()}})
    assert tuple(all_ids[i] for i in range(14))==ID_COUNTS
    assert Counter(id_sets)==Counter(ID_SETS),("id block sets",id_sets)
    assert Counter(fraction_sets_seen)==Counter(FRACTION_SETS),("fraction block sets",fraction_sets_seen)
    assert tuple(tuple(all_ng[a,n] for n in range(a+1)) for a in (2,3,4))==NEGATIVE_TOTAL
    assert tuple(tuple(all_frac[a,n] for n in range(1,a+1)) for a in (2,3,4))==FRACTION_TOTAL
    if neg_sets is None:neg_sets=NEGATIVE_SETS
    if neg_sets is not None:
        assert Counter(neg_sets_seen)==Counter(freeze(neg_sets)),("fixed negative sets",neg_sets_seen)
    assert Counter(tk_sets_seen)=={(24,23):2,(23,24):3}
    assert all_types=={"I":65,"T":117,"K":118} and all_mix==TK_TOTAL
    assert all(all_sign_kind[positive,k]==total for positive in (False,True) for k,total in enumerate((10,20,20))),all_sign_kind
    assert [sum(c.values()) for c in freq]==[65,235,235]
    if events is not None:
        assert events.get("expanded",0)==expanded_questions,(events,expanded_questions)
        assert events.get("reuse",0)<=matches_union
        if not expanded_questions:assert events.get("reuse",0)==matches_union,(events,matches_union)
    else:assert not matches_union and not expanded_questions
    score=[variance_score(freq,1,9),variance_score(freq,10,20)]
    if reported_score is not None:assert len(reported_score)==2 and all(isclose(a,b,rel_tol=1e-9,abs_tol=1e-12) for a,b in zip(score,reported_score)),(score,reported_score)
    return {"count":len(known),"overlap_s1":matches1,"overlap_s2":matches2,"overlap_union":matches_union,"expanded_questions":expanded_questions,"expanded_components":expanded_components,"frequency":[dict(c) for c in freq],"score":score,"blocks":blocks,"fixed_negative_sets_checked":neg_sets is not None,
            "type_sign_soft_metrics":{"id_sign_repeats":sum(n-1 for n in all_sg.values()),"id_if_repeats":sum(n-1 for n in all_if.values()),"id_itk_repeats":sum(n-1 for n in all_itk.values())},
            "sign_kind":{f"{int(p)},{k}":v for (p,k),v in all_sign_kind.items()}}

def placement_metrics(rows, prior_rows):
    """Observed soft-goal values, not a proof of global optimum."""
    out={}
    for label,pattern in (("sign",lambda r:r["signs"]),("integer_fraction",lambda r:r["types"].replace('T','F').replace('K','F')),("itk",lambda r:r["types"])):
        old={(r["id"],pattern(r)) for r in prior_rows}
        now=Counter((r["id"],pattern(r)) for r in rows)
        out[label]={"unique":len(now),"duplicate_rows":sum(n-1 for n in now.values()),"novel_rows":sum(n for k,n in now.items() if k not in old),"novel_unique":sum(k not in old for k in now)}
    position=Counter();position_negative=Counter();position_fraction=Counter();position_t=Counter();position_k=Counter()
    divisor=Counter()
    for r in rows:
        arity=len(r["types"])
        for i,(s,t) in enumerate(zip(r["signs"],r["types"])):
            key=(arity,i)
            position[key]+=1;position_negative[key]+=s=="-";position_fraction[key]+=t!="I";position_t[key]+=t=="T";position_k[key]+=t=="K"
            if i and OPS[r["id"]][i-1]=="/":divisor[t]+=1
    out["divisor"]={x:divisor[x] for x in "ITK"}
    out["position"]={f"{a},{i+1}":{"total":position[a,i],"neg":position_negative[a,i],"fraction":position_fraction[a,i],"T":position_t[a,i],"K":position_k[a,i]} for a,i in position}
    return out

def check_payload(payload):
    meta=payload["meta"];seed=meta["seed"];k1,k2=read_prior(seed)
    result=verify(payload["rows"],payload["questions"],k1,k2,meta.get("events"),meta.get("score"))
    placement_trace=meta.get("placement_trace",{})
    if "sign_sets" in placement_trace:
        ordered=placement_trace["sign_sets"]
        assert sorted(ordered)==list(range(1,6)),("sign set identities",ordered)
        for b,idx in enumerate(ordered):
            assert freeze(result["blocks"][b]["negative"])==NEGATIVE_SETS[idx-1],("trace vs actual fixed sign set",b,idx)
        result["sign_set_order"]=ordered

    s1=ROOT/f"stage1_placement_seed{seed}.json"
    s2=ROOT/"prior"/f"stage2_seed{seed}.json"
    if s1.exists() and s2.exists():
        result["soft_metrics"]=placement_metrics(payload["rows"],json.loads(s1.read_text())+json.loads(s2.read_text())["rows"])
    return result

if __name__=="__main__":
    for s in sys.argv[1:] or sorted(ROOT.glob("stage3_seed*.json")):
        p=Path(s)
        if not p.exists():p=ROOT/f"stage3_seed{s}.json"
        result=check_payload(json.loads(p.read_text()))
        print(json.dumps({"file":str(p),"result":result},ensure_ascii=False),flush=True)
