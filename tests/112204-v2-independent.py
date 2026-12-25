"""Independent archived quota/arithmetic validators; no production imports."""
import sys,json,glob,traceback
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent/'112204-v2-reference'))
from independent import audit
from check_exam import verify,verify_layout
from collections import Counter
root=Path(sys.argv[1]);results=[];errors=[]
def unit(q,strict=True):
    ops=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD']
    i,v=q[:2]
    for j,(n,d) in enumerate(v):
        if strict: assert not(abs(n)==1 and d==1 and (j>0 or ops[i][0]=='M')),('unit',q)
for p in sorted(root.glob('*.json')):
    if not p.name.startswith(('exercise-','repeat-','unbalanced-','old-')):continue
    prior=[];checks=[]
    try:
        chain=json.loads(p.read_text())
        assert len(chain)==5
        for s,d in enumerate(chain,1):
            for q in d['questions']:unit(q,not p.name.startswith('old-'))
            result,k=audit(s,d['rows'],d['questions'],prior,d.get('meta'));prior.append(k);checks.append(result)
        results.append({'file':p.name,'stages':checks})
    except Exception as e:errors.append({'file':p.name,'error':traceback.format_exc()})
seq=[]
for p in sorted(root.glob('exam-*.jsonl')):
    for line in p.read_text().splitlines():
        try:
            d=json.loads(line);q=[[v[0],v[1],v[2],v[3],json.loads(v[4])] for v in d['questions']]
            for v in q:unit(v)
            prev=[json.loads(x) for x in d['prior']]
            check=verify(d['rows'],q,prev,reported_score=d['score']);verify_layout(d['rows'])
            seq.append({'seed':d['seed'],'check':check})
        except Exception:errors.append({'file':p.name,'seed':d.get('seed'),'error':traceback.format_exc()})
(root/'independent.json').write_text(json.dumps({'exercise':results,'exam':seq,'errors':errors},ensure_ascii=False,default=str))
print('independent',len(results),'exercise chains',len(seq),'exam sets',len(errors),'errors');sys.exit(bool(errors))
