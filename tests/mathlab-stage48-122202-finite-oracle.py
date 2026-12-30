"""Independent signed-domain enumeration; compares every ID/attribute cell."""
from itertools import product
from collections import Counter
from fractions import Fraction
from math import gcd
import json,sys,pathlib
caps=[[5,9,9,45,9,5],[9,9,12,81,12,9],[9,12,16,99,16,9],[9,16,20,99,20,9],[9,20,24,99,24,9],[5,9,9,45,9,5],[9,12,12,81,12,9],[9,16,20,99,20,9]]
names=['S1','S2','S3','S4','S5','early','middle','late']
source=json.load(open(sys.argv[1])); errors=[];rows=[]
for name,(K,A,B,I,N,D) in zip(names,caps):
    id_counts=Counter();cells=Counter();keys=set()
    for g in range(7):
        ops='M' if g<4 else 'D' if g<6 else 'N'
        os=[-1] if g==6 else range(2,K+1) if g in (0,2,4) else range(-K,-1)
        for k,a,b in product(os,range(-A,A+1),range(-B,B+1)):
            if not a or not b:continue
            id=g*4+2*(a<0)+(b<0)
            vals=[Fraction(n,k) if ops=='D' else Fraction(n*k) for n in (a,b)]
            if any(abs(v.numerator)>I if v.denominator==1 else abs(v.numerator)>N or v.denominator>D for v in vals):continue
            id_counts[str(id)]+=1;keys.add((ops,k,a,b))
            if ops=='D':
                f=int(vals[0].denominator>1)+2*int(vals[1].denominator>1)
                p=sum(v.denominator>1 and abs(v.numerator)<v.denominator for v in vals)
                r=sum(v.denominator>1 and gcd(abs(k),abs(n))>1 for v,n in zip(vals,(a,b)))
                cells[','.join(map(str,[id,f,p,r]))]+=1
    expected=source[name];ok=expected['ids']==dict(id_counts) and expected['cells']==dict(cells) and expected['keys']==len(keys)
    if not ok:errors.append(name)
    rows.append({'name':name,'idCells':len(id_counts),'divisionCells':len(cells),'keys':len(keys),'rawCandidates':sum(id_counts.values()),'passed':ok})
summary={'regions':len(rows),'idCells':sum(x['idCells'] for x in rows),'divisionCells':sum(x['divisionCells'] for x in rows),'rows':rows,'errors':errors}
pathlib.Path(sys.argv[2]).write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps(summary));sys.exit(bool(errors))
