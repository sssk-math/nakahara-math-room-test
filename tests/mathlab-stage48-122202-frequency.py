"""Independent paired frequency analysis of retained Fraction oracle rows."""
import json,sys,pathlib
a,b=(json.load(open(p)) for p in sys.argv[1:3])
caps={'1':(4,9,9,96),'2':(8,9,12,96),'3':(8,12,16,96),'4':(8,16,20,96),'5':(8,20,24,96),'early':(4,9,9,7),'middle':(8,12,12,5),'late':(8,16,20,5)}
result={}
for phase,da in a['per_set'].items():
    db=b['per_set'][phase];assert len(da)==len(db)
    m0,m1,m2,no=caps[phase];n=len(da[0]['ids']);weights=[m0/no**2,m1/n**2,m2/n**2];detail=[]
    for x,y in zip(da,db):
        assert x['series']==y['series']
        d=[x['frequency_ssq'][j]-y['frequency_ssq'][j] for j in range(3)]
        s=sum(w*v for w,v in zip(weights,d));detail.append({'series':x['series'],'delta':d,'normalized_delta':s})
    result[phase]={'sets':len(detail),'improved':sum(x['normalized_delta']<-1e-9 for x in detail),'tie':sum(abs(x['normalized_delta'])<=1e-9 for x in detail),'worse':sum(x['normalized_delta']>1e-9 for x in detail),'axis_sums':{'optimized':a['aggregate'][phase]['frequency_ssq_sum'],'contrast':b['aggregate'][phase]['frequency_ssq_sum']},'detail':detail}
pathlib.Path(sys.argv[3]).write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({k:{x:y for x,y in v.items() if x!='detail'} for k,v in result.items()}))
