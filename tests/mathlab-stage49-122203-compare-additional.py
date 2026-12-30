"""Compare distinct process exam results with only timing excluded."""
import sys,json,hashlib
from pathlib import Path
from itertools import zip_longest
root=Path(sys.argv[1]); keys=('tag','request','result','labels','identities')
m=[];sets=qs=0
with (root/'additional.jsonl').open() as a,(root/'additional-replay.jsonl').open() as b:
 for i,(x,y) in enumerate(zip_longest(a,b),1):
  if x is None or y is None:
   m.append({'line':i,'missing':True});continue
  x=json.loads(x);y=json.loads(y);sets+=1;qs+=x['request']['count']
  if any(x[k]!=y[k] for k in keys):m.append({'line':i,'tag':x['tag']})
result={'sets':sets,'questions':qs,'mismatches':m,'passed':sets==2000 and qs==11000 and not m}
(root/'additional-comparison.json').write_text(json.dumps(result,indent=2))
print(result)
if not result['passed']:raise SystemExit(1)
