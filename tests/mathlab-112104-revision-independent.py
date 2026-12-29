from fractions import Fraction
from collections import Counter
from math import gcd,lcm
from pathlib import Path
import json,sys
qs=json.load(open(sys.argv[1]))
shapes=['FF','IF','FI','FFF','IFF','FIF','FFI','IIF','IFI','FII']; kinds=['T','K','TT','TK','KT','KK','TTT','TTK','TKT','TKK','KTT','KTK','KKT','KKK']
cl=list('ABCDEFGHI')+[None]; idmap={(sh,op):str(i) for i,(sh,op) in enumerate((s,o) for s in shapes for o in (['+','-'] if len(s)==2 else ['++','+-','-+','--']))}
PI=[[80,10,10,0,0,0,0,0,0,0],[64,8,8,8,3,3,3,1,1,1],[56,7,7,12,4,4,4,2,2,2],[48,6,6,16,6,6,6,2,2,2],[40,5,5,20,7,7,7,3,3,3]]
PC=[[20,20,20,20,0,0,0,0,0,20],[12,18,23,20,1,2,2,1,2,19],[8,14,24,22,1,3,3,2,3,20],[7,13,24,22,2,4,3,3,4,18],[6,11,22,22,2,4,4,5,5,19]]
PT=[[12,8,48,12,12,8,0,0,0,0,0,0,0,0],[12,7,40,12,12,9,3,1,1,1,1,0,1,0],[12,8,36,11,11,10,2,2,2,1,2,1,1,1],[10,8,30,12,12,12,2,2,2,2,2,2,2,2],[9,10,25,12,12,12,2,3,3,3,3,2,2,2]]
PR=[[84,8,6,2],[78,14,6,2],[74,20,4,2],[70,24,4,2],[66,28,4,2]]
PA=[[58,34,6,2],[50,42,6,2],[48,46,4,2],[46,48,4,2],[44,50,4,2]]
limits=[(5,9,9,24),(5,9,9,36),(9,12,10,48),(9,15,12,60),(9,15,12,60)]
def dc(ds):
 ds=sorted(d for d in ds if d!=1)
 if len(ds)<2:return None
 if len(ds)==2:
  a,b=ds
  return 'A' if a==b else 'B' if b%a==0 else 'C' if gcd(a,b)==1 else 'D'
 a,b,c=ds
 return 'E' if a==c else 'F' if lcm(*ds)==c else 'G' if len(set(ds))==2 else 'H' if gcd(a,b)==gcd(a,c)==gcd(b,c)==1 else 'I'
def calc(q,i):
 ts=q['terms']; ops=''.join(q['ops']); assert q['number']==i+1
 assert all(n!=0 and d>0 and gcd(n,d)==1 for n,d in ts)
 im,nm,dm,lim=limits[i//100]
 assert all(0<n<3*d and 2<=d<=12 if i<13 else abs(n)<=im if d==1 else abs(n)<=nm and 2<=d<=dm for n,d in ts)
 den=tuple(sorted(d for n,d in ts)); sh=''.join('I' if d==1 else 'F' for n,d in ts); assert q['id']==idmap[sh,ops]
 vals=[Fraction(n,d)*(1 if j==0 or ops[j-1]=='+' else -1) for j,(n,d) in enumerate(ts)]
 ans=sum(vals); L=lcm(*den); N=int(ans*L); assert L<=lim and abs(N)<=99 and all(abs(v*L)<=99 for v in vals)
 assert q['answer']==[ans.numerator,ans.denominator]
 r=3 if ans==0 else 2 if ans.denominator==1 else int(gcd(N,L)>1); a='zero' if ans==0 else 'integer' if ans.denominator==1 else 'T' if abs(ans)<1 else 'K';tk=''.join('T' if abs(n)<d else 'K' for n,d in ts if d!=1)
 sign=[n>0 for n,d in ts]; neg=sign.count(False)
 if len(ts)==3:pat=ops;assert neg or ans<0
 elif ops=='+':pat={ (True,True):'P1',(True,False):'M1',(False,True):'M2',(False,False):'M3'}[tuple(sign)]
 else:pat=('P2' if ans>=0 else 'M4') if sign==[True,True] else {(True,False):'M5',(False,True):'M6',(False,False):'M7'}[tuple(sign)]
 c=dc(den);assert q['attrs']==dict(denominator_class=c,r=r,tk=tk,pattern=pat,negative_count=neg,answer_type=a,learning=i<100 or 180<=i<200)
 return dict(sh=sh,c=c,tk=tk,r=r,a=a,pat=pat,neg=neg,ops=ops,den=den,key=tuple(sorted(vals)),ts=ts)
assert len(qs)==500
rs=[calc(q,i) for i,q in enumerate(qs)]
assert len({r['key'] for r in rs})==500
assert all(a['den']!=b['den'] for a,b in zip(rs,rs[1:]))
def counts(xs,k,v,w): assert [sum(x[k]==c for x in xs) for c in v]==w,(k,v,w)
first=rs[:13];assert ''.join(x['ops'] for x in first)=='++-+--+-+-+-+'
assert all(x['sh']=='FF' and x['c']=='A' and x['pat'] in ['P1','P2'] for x in first)
assert first[0]['tk']=='TT'
counts(first,'tk',['TT','TK','KT','KK'],[9,1,2,1])
assert [i for i,r in enumerate(first) if r['ts'][0]==r['ts'][1]] and sum(r['ts'][0]==r['ts'][1] for r in first)==1
assert all(r['ops']=='-' and i>=8 for i,r in enumerate(first) if r['ts'][0]==r['ts'][1])
for lo,hi,r,a in [(0,3,[3,0,0,0],[2,1,0,0]),(3,6,[0,3,0,0],[2,1,0,0]),(6,8,[0,0,2,0],[0,0,2,0]),(8,13,[2,1,1,1],[2,1,1,1])]:
 counts(first[lo:hi],'r',range(4),r);counts(first[lo:hi],'a',['T','K','integer','zero'],a)
B=[('A','FF',7,6),('B','FF',6,7),('C','FF',7,6),('D','FF',6,7),(None,'IF',4,3),(None,'FI',3,4)]
M=[['M1','M2','M3','M4','M5','M6','M7']]*4+[['M1','M5','M7'],['M2','M4','M6']]
pos=0
for c,sh,a,b in B:
 x=rs[pos:pos+a+b]; assert all(z['c']==c and z['sh']==sh for z in x);counts(x,'pat',['P1','P2'],[a,b]);pos+=a+b
for (c,sh,_,_),m in zip(B,M):
 x=rs[pos:pos+len(m)];assert all(z['c']==c and z['sh']==sh for z in x);assert sorted(z['pat'] for z in x)==sorted(m);pos+=len(m)
assert pos==100
want={(a,b) for a in range(2,10) for b in range(a,10) if lcm(a,b)<=24};assert len(want)==26 and want<={r['den'] for r in rs[:100] if r['sh']=='FF'}
for sh in ['IF','FI']:assert {r['den'] for r in rs[:100] if r['sh']==sh}=={(1,d) for d in range(2,10)}
for j in range(5):
 rows=rs[j*100:(j+1)*100]
 for prop,vs,wt in [('sh',shapes,PI),('c',cl,PC),('tk',kinds,PT),('r',range(4),PR),('a',['T','K','integer','zero'],PA)]:counts(rows,prop,vs,wt[j])
 if j:
  e=[0,20,15,10,5][j]; n=[0,20,30,40,50][j]
  two=[r for r in rows if len(r['ts'])==2]; three=[r for r in rows if len(r['ts'])==3]
  counts(two,'pat',['P1','P2','M1','M2','M3','M4','M5','M6','M7'],[e,e,6,6,5,6,6,5,6]);counts(three,'neg',range(4),[n//10,4*n//10,4*n//10,n//10])
  counts(three,'ops',['++','+-','-+','--'],[[5,5,5,5],[7,8,8,7],[10,10,10,10],[12,13,13,12]][j-1])
 if j==1:assert all(len(r['ts'])==2 for r in rows[:80]) and [r['sh'] for r in rows[80:]]==sum(([s]*n for s,n in zip(shapes[3:],PI[1][3:])),[])
 if j in [2,3]:counts(rows[:50 if j==2 else 30],'sh',shapes,([40,5,5] if j==2 else [24,3,3])+[0]*7)
print('Independent arithmetic/ID/attrs 500/500; exact stage quota 5/5; adjacency 499/499; boundaries 4/4; prefix all; unique 500/500')

if '--v4' in sys.argv:
 adopted=[(7,1,9,'+'),(4,6,7,'+'),(3,2,5,'-'),(9,5,4,'+'),(7,5,6,'-'),(3,1,8,'-'),(1,8,3,'+'),(9,2,7,'-')]
 for i,(a,b,d,o) in enumerate(adopted):
  q=qs[i];assert q['terms']==[[a,d],[b,d]] and q['ops']==[o]
  assert all(1<=n<=9 and 2<=dd<=9 for n,dd in q['terms'])
 print('v4 approved first eight exact and single-digit 8/8')

if '--v5' in sys.argv:
 adopted=[(7,1,9,'+'),(4,6,7,'+'),(3,2,5,'-'),(9,5,4,'+'),(7,5,6,'-'),(3,1,8,'-'),(1,8,3,'+'),(9,2,7,'-'),(2,4,5,'+')]
 for i,(a,b,d,o) in enumerate(adopted):
  q=qs[i];assert q['terms']==[[a,d],[b,d]] and q['ops']==[o]
  if i<8:assert all(1<=n<=9 and 2<=dd<=9 for n,dd in q['terms'])
 assert all(all(1<=d<=9 for n,d in q['terms']) for q in qs[:100])
 print('v5 approved nine exact, first eight single-digit, S1 denominator 100/100')
