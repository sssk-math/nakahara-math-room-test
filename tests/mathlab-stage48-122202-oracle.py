"""Convert the formal typed AST and run an independent retained Fraction oracle.
No generator, ID, or identity function is imported; raw signs/order are reconstructed.
"""
import json,sys,pathlib,argparse,subprocess
def integer(x):
    assert x['kind']=='integer'
    return int(x['digits'])
def sign(x):
    if x['kind']=='group':x=x['child']
    if x['kind']=='unary':
        assert x['op']=='-'
        return x['child'],-1
    return x,1
def outer(x):
    a,s=sign(x);return s*integer(a)
def term(x,v):
    a,s=sign(x)
    if a['kind']=='variable':
        assert a['name']==v
        return 'M',s
    if a['kind']=='binary':
        assert a['op']=='*' and a['right']=={'kind':'variable','name':v}
        return 'M',s*integer(a['left'])
    return 'N',s*integer(a)
def convert(q,label):
    v=q['variable']; e=q['expression']
    if e['kind']=='unary':
        assert e['op']=='-'
        op='N';k=-1;inside=e['child']['child']
    elif e['op']=='/':
        op='D';k=outer(e['right']);inside=e['left']['child']
    elif e['op']=='*':
        assert e['multiplicationStyle'] in ('implicit','explicit')
        if e['multiplicationStyle']=='implicit':op='L';k=outer(e['left']);inside=e['right']['child']
        else:op='R';k=outer(e['right']);inside=e['left']['child']
    else:raise ValueError('unsupported expression')
    assert inside['op'] in ('+','-')
    order,f=term(inside['left'],v);s,g=term(inside['right'],v);assert order!=s
    if inside['op']=='-':g=-g
    a,b=(f,g) if order=='M' else (g,f)
    c,d=q['answer']['coefficient'],q['answer']['constant']
    def fmt(x,letter=''):
        n,den=x
        return (('-' if n<0 else '')+letter) if letter and den==1 and abs(n)==1 else str(n)+('/'+str(den) if den!=1 else '')+letter
    return {'id':int(q['id']),'op':op,'outer':k,'coef':a,'const':b,'letter':v,'order':order,'answer':[c,d],'text':label,'answer_text':fmt(c,v)+('+' if d[0]>0 else '')+fmt(d)}
def main():
    p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('compact');p.add_argument('--out',required=True);p.add_argument('--standard',action='store_true');p.add_argument('--oracle',default=str(pathlib.Path(__file__).with_name('mathlab-stage48-122202-prior-oracle.py')));args=p.parse_args()
    count=0
    with open(args.source) as lines,open(args.compact,'w',encoding='utf8') as out:
        for l in lines:
            row=json.loads(l);t=row['tag'];r=row['result'];phase=t['stage'] if t['mode']=='practice' else t['phase']
            # Preserve failures in output rather than silently dropping them.
            questions=[convert(q,label) for q,label in zip(r['set']['questions'],row['labels'])] if r['ok'] else []
            assert not r['ok'] or len(questions)==len(r['set']['questions'])
            out.write(json.dumps({'mode':t['mode'],'phase':phase,'series':t['series'],'questions':questions},ensure_ascii=False,separators=(',',':'))+'\n');count+=len(questions)
    args2=[sys.executable,args.oracle,args.compact,'--out',args.out,'--require-text']+(['--standard'] if args.standard else [])
    print('typed AST conversion',count,flush=True)
    subprocess.run(args2,check=True)
if __name__=='__main__':main()
