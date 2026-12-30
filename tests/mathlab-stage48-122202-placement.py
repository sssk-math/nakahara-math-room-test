"""Exhaustive no-history structural/numeric compatibility from independent domain counts.
Checks all authorized ID layouts and proper/form/minimum reduction targets.
"""
import json,sys,itertools,pathlib
source=json.load(open(sys.argv[1]));audit=json.load(open(sys.argv[2]));assert not audit['errors']
result={}
for phase in ['early','middle','late']:
    groupsets=[(0,1,2,3,j,6,4,5) for j in (1,3)] if phase=='early' else [(*g,6,4,5) for g in itertools.combinations(range(4),3)] if phase=='middle' else [(0,3,6,4,5,5),(1,2,6,4,5,5)]
    dforms=[(0,1),(0,2)] if phase=='early' else [(1,3),(2,3)] if phase=='middle' else [(1,2,3)]
    forms=sorted({f for a in dforms for f in itertools.permutations(a)})
    cells={}
    for k,c in source[phase]['cells'].items():
        i,f,p,r=map(int,k.split(','));cells.setdefault((i,f),[]).append((p,r,c))
    cases=0;layouts=0;checked=set()
    for gs in groupsets:
        for ids in itertools.product(*(range(g*4,g*4+4) for g in gs)):
            s=[i%4 for i in ids]
            if len(set(ids))!=len(ids) or set(s)!=set(range(4)) or sum(x>=2 for x in s)<len(ids)//2 or sum(x%2 for x in s)<len(ids)//2:continue
            layouts+=1
            d=tuple(i for i in ids if 16<=i<24)
            # Distinct division IDs imply disjoint signed math keys.
            # Opposite multiplication positions can share math keys but
            # each nondivision ID's finite domain exceeds the complete set size.
            assert min(source[phase]['ids'][str(i)] for i in ids if i<16 or i>=24)>len(ids)
            for f in forms:
                for p in ([0,1] if phase=='early' else [1]):
                    cases+=1;k=(d,f,p)
                    if k in checked:continue
                    checked.add(k)
                    assert any(sum(x[0] for x in a)==p and sum(x[1] for x in a)>={'early':0,'middle':2,'late':3}[phase] for a in itertools.product(*(cells[i,t] for i,t in zip(d,f)))),(phase,k)
    result[phase]={'layouts':layouts,'conditions':cases,'distinctAttributeChecks':len(checked),'mathFeasible':True}
pathlib.Path(sys.argv[3]).write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result))
