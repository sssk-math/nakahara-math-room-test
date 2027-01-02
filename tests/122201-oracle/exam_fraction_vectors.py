from make_exam_vectors import *
from math import gcd
def ratio(s,t,v,sgn):return sgn+'('+str(s)+')/('+str(t)+')'+v
def fr(q):
 x=q['expression'];left=bool(find(x['left'],'variable'));l,r=x['left'],x['right'];L,R=ast(l),ast(r);T,U=numtype(l),numtype(r);v=q['variable'];div=x['op']=='/';z=ast(x);sgn='-' if z<0 else ''
 if 'F' not in (T,U) or 'D' in (T,U):return []
 a,b=abs(L),abs(R)
 if div:b=1/b
 Ns=[a.numerator,b.numerator];Ds=[a.denominator,b.denominator]
 combined=ratio('×'.join(map(str,Ns)),'×'.join(map(str,[d for d in Ds if d!=1])) or '1',v,sgn)
 cases=[(combined,[],'intermediate','exact_source_fraction_product')]
 if div:
  reciprocal=wrap_side(L,v,T)+'×'+wrap_side(1/R,'','I' if (1/R).denominator==1 else 'F')
  cases.append((reciprocal,[],'intermediate','fraction_to_reciprocal'))
  cases.append((combined,[reciprocal],'intermediate','fraction_reciprocal_to_product'))
  forbidden=sgn+'('+signed_coeff(abs(L),T)+'÷'+signed_coeff(abs(R),U)+')'+v
  cases.append((forbidden,[],'incorrect','fraction_division_retained'))
 else:
  # Different factor order is forbidden when merely collecting the source
  # numerators and denominators (product equality alone is insufficient).
  reversed_n=Ns[::-1]
  reversed_d=Ds[::-1]
  if reversed_n!=Ns and reversed_n[0]!=Ns[0]:
   bad=ratio('×'.join(map(str,reversed_n)),'×'.join(map(str,[d for d in reversed_d if d!=1])) or '1',v,sgn)
   cases.append((bad,[],'incorrect','swapped_original_fraction_factors'))
 # Cross-cancel first pair where possible; preserving all original factor positions
 # and newly generated 1's. This is the accepted explicit-cancellation variant.
 N=Ns[:];D=Ds[:]
 for ni,di in ((0,1),(1,0)):
  g=gcd(N[ni],D[di]);N[ni]//=g;D[di]//=g
 if N!=Ns:
  denom=[D[i] for i,k in enumerate(Ds) if k!=1]
  alt=ratio('×'.join(map(str,N)),'×'.join(map(str,denom)) or '1',v,sgn)
  cases.append((alt,[combined],'intermediate','fraction_explicit_reduction'))
 return cases
out=[]
for row in json.loads((P/'exam-vectors.json').read_text()):
 ph=row['phase'];q=row['q']
 for input,prefix,expected,name in fr(q):
  out.append(dict(q=q,phase=ph,source=row['source'],input=input,prefix=prefix,expected=expected,name=name))
(P/'exam-fraction-vectors.json').write_text(json.dumps(out,ensure_ascii=False));print('Fraction vectors',len(out))
