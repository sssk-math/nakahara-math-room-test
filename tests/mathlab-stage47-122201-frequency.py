#!/usr/bin/env python3
"""Independent paired frequency audit; preserve all axes and worsening cases."""
import importlib.util,json,sys
from pathlib import Path
from collections import Counter,defaultdict
from itertools import zip_longest
base=Path(sys.argv[1]);p=Path(__file__).with_name('mathlab-stage47-122201-prior-oracle.py')
spec=importlib.util.spec_from_file_location('oracle',p);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
def scores(row):
 errs,recs,repeats=mod.check_set(row)
 assert not errs,(row['phase'],row['series'],errs)
 assert repeats==0
 f=defaultdict(Counter)
 for r in recs:
  for k,vals in r['freq'].items():f[k].update(vals)
 return {k:sum(n*n for n in v.values()) for k,v in f.items()}
summary=defaultdict(lambda:{'sets':0,'improved':0,'ties':0,'worse':0,'sumOptimized':0,'sumContrast':0,'axes':{}})
details=[]
with (base/'primary-compact.jsonl').open() as aa,(base/'frequency-contrast-compact.jsonl').open() as bb:
 for x,y in zip_longest(aa,bb):
  assert x and y
  a,b=json.loads(x),json.loads(y)
  assert [a[k] for k in ['mode','series','phase','seed']]==[b[k] for k in ['mode','series','phase','seed']]
  on,off=scores(a),scores(b);g='S'+str(a['phase']) if a['mode']=='practice' else a['phase'];d=summary[g];d['sets']+=1
  x,y=sum(on.values()),sum(off.values());d['sumOptimized']+=x;d['sumContrast']+=y;d['improved' if x<y else 'ties' if x==y else 'worse']+=1
  axes={}
  for k in sorted(set(on)|set(off)):
   n,q=on.get(k,0),off.get(k,0);r=d['axes'].setdefault(k,{'improved':0,'ties':0,'worse':0,'sumOptimized':0,'sumContrast':0});r['improved' if n<q else 'ties' if n==q else 'worse']+=1;r['sumOptimized']+=n;r['sumContrast']+=q;axes[k]={'on':n,'off':q}
  details.append({'mode':a['mode'],'phase':a['phase'],'series':a['series'],'seed':a['seed'],'axes':axes,'on':x,'off':y})
assert len(details)==3500
for d in summary.values():
 for s in [d,*d['axes'].values()]:
  s['relativeChangePct']=100*(s['sumOptimized']-s['sumContrast'])/s['sumContrast'] if s['sumContrast'] else None
(base/'frequency-paired-detail.json').write_text(json.dumps(details,ensure_ascii=False,indent=2)+'\n')
(base/'frequency-paired-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary,ensure_ascii=False))
