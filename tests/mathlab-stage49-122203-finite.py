#!/usr/bin/env python3
"""Independent finite-domain counts, exact rational arithmetic.
S1 complete basic mathematical domain, including optional -1 for the
raw cell; stage -1 cap evaluated separately. Not a proof for all
multigroup S2–5/late domains or arbitrary history."""
from fractions import Fraction
from itertools import product
from collections import Counter, defaultdict
from math import gcd
from pathlib import Path
import json, argparse, hashlib
p=argparse.ArgumentParser()
p.add_argument('--out',required=True); p.add_argument('--raw')
a=p.parse_args()
cells={}
for op,sign in product('*/',(1,-1)):
 ids=([0,2] if sign==1 else [1,3]) if op=='*' else ([4] if sign==1 else [5])
 keys=set(); signatures=Counter(); minusone=0;raw=0
 for m,c,d,k in product(range(1,10),[*range(-9,0),*range(1,10)],range(2,10),range(1 if sign<0 else 2,10)):
  if gcd(gcd(m,abs(c)),d)!=1:continue
  n=k*sign
  den=d if op=='*' else d*abs(n)
  factor=n if op=='*' else sign
  v1,v2=Fraction(m*factor,den),Fraction(c*factor,den)
  if any(abs(x.numerator)>49 or x.denominator>9 for x in (v1,v2)):continue
  raw+=1
  key=(m,c,d,n,op)
  keys.add(key)
  if k==1:minusone+=1;continue
  red=any(gcd(abs(x*factor),den)>1 for x in (m,c))
  typ=(v1.denominator>1)+(v2.denominator>1)
  signatures[(int(c<0),int(red),int(typ))]+=1
 cells[f'{op}:{sign}']={'ids':ids,'canonicalKeys':len(keys),'raw':raw,'negativeOneCells':minusone,'allowedWithoutMinusOne':raw-minusone,'sign_D1_type':{str(k):v for k,v in sorted(signatures.items())}}
# Constructively search all finite signature allocations for early six slots.
# Every chosen signature must independently contain enough unique keys
# for all repeated same-op+sign slots; -1 excluded in this witness.
ids=[0,1,2,3,4,5]; kind=lambda i:('*/'[i>=4],-1 if i%2 else 1)
opts=[]
for i in ids:
 op,sign=kind(i); opts.append([tuple(map(int,k.strip('()').split(', '))) for k,n in cells[f'{op}:{sign}']['sign_D1_type'].items() if n>=2])
assigns=0;witness=None
for xs in product(*opts):
 if sum(x[0] for x in xs)!=3 or sum(x[1] for x in xs)!=5 or Counter(x[2] for x in xs)!={0:3,1:2,2:1}:continue
 assigns+=1
 if witness is None:witness=list(zip(ids,xs))
assert assigns>0
# Exact numeric domain size of S1 raw one-group source, ignoring duplicate
# IDs for commutative placement, can also be used to prove small-history
# exclusion for this early witness: every used signature includes >6 keys
# (if not, report rather than claiming stronger result).
min_witness_cap=min(cells[f'{kind(i)[0]}:{kind(i)[1]}']['sign_D1_type'][str(tuple(x))] for i,x in witness)
result={'stage1CompleteBasicMathematicalDomain':cells,'earlyExactSignatureAssignmentsWithoutMinusOne':assigns,'earlyWitness':witness,'minimumSelectedSignatureCapacity':min_witness_cap,'historySafeForWitness':min_witness_cap>8,'scope':'S1 complete basic values, valid raw pair and D1 signatures; commutative placement canonical normalization. Early signature witness + minimum capacity proof applies to one canonical signature allocation, not all later domains/placements. All S2-5 and late arbitrarily large allowed candidate/all-history proof unverified. No sampling insufficiency declared proven.'}
if a.raw:
 import sys
 sys.path.insert(0,str(Path(__file__).resolve().parent))
 draws=Counter();samples=0;bad=[]
 h=hashlib.sha256()
 with open(a.raw,'rb') as f:
  for raw in f:
   h.update(raw);x=json.loads(raw);r=x['request']
   if not x['result']['ok']:bad.append({'seed':r['seed'],'result':x['result']});continue
   if r['phase']=='late' and r['mode']=='exam':
    js=tuple(sorted(int(q['id']) for q in x['result']['set']['questions']));draws[js]+=1;samples+=1
 result['naturalLateDraws']={'rawSHA':h.hexdigest(),'count':samples,'cells':len(draws),'perCell':{str(k):n for k,n in sorted(draws.items())},'failedRequests':bad,'coverageComplete':len(draws)==72}
Path(a.out).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k!='stage1CompleteBasicMathematicalDomain' and k!='naturalLateDraws'},ensure_ascii=False))
