from make_exam_vectors import *
from math import gcd
def ratio(s,t,v,sgn):return sgn+'('+str(s)+')/('+str(t)+')'+v
def raw(a,t):
    if t=='D': return abs(a)*10,10
    return (abs(a).numerator,abs(a).denominator)
def typed(a,t): return signed_coeff(abs(a),t)
def source(q):
    x=q['expression'];l,r=x['left'],x['right'];op=x['op'];div=op=='/';left=bool(find(l,'variable'));L,R=ast(l),ast(r);lt,rt=numtype(l),numtype(r);v=q['variable'];z=ast(x);sgn='-' if z<0 else ''
    out=[]
    if not div and 'D' in (lt,rt) and 'F' not in (lt,rt):
        # A/B old restrictions superseded by stage6: decimal first separately -> product fraction.
        Lr='F' if lt=='D' else lt;Rr='F' if rt=='D' else rt
        first=wrap_side(L,v if left else '',Lr)+'×'+wrap_side(R,'' if left else v,Rr)
        nums=[abs(L.numerator),abs(R.numerator)];dens=[a for a in (L.denominator,R.denominator) if a!=1]
        prod=ratio('×'.join(map(str,nums)),'×'.join(map(str,dens)) or '1',v,sgn)
        out += [(prod,[],'incorrect','decimal_combined_before_conversion'),(prod,[first],'intermediate','decimal_combined_after_conversion')]
    if div and 'D' in (lt,rt) and 'F' not in (lt,rt):
        first=ratio(typed(L,lt),typed(R,rt),v,sgn)
        if gcd((abs(L)*10).numerator,(abs(R)*10).numerator)>1:
            prod=ratio(int(abs(L)*10),int(abs(R)*10),v,sgn)
            out += [(prod,[],'incorrect','decimal_shift_before_ratio'),(prod,[first],'intermediate','decimal_shift_after_ratio')]
    return out
out=[];sample=Counter()
for line in (P/'exam-actual.ndjson').open():
 row=json.loads(line);ph=row['phase']
 if sample[ph]>=250:continue
 sample[ph]+=1
 for q in row['questions']:
  for input,prefix,expected,name in source(q):
   out.append(dict(q=q,phase=ph,source=row['labels'][q['number']-1],input=input,prefix=prefix,expected=expected,name=name))
(P/'exam-progression-vectors.json').write_text(json.dumps(out,ensure_ascii=False));print('Progression vectors',len(out))
