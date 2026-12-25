"""Extracted approved quota matrices and independent saved-placement checker; no solver imported."""
import collections as co
OPS=['*','/','**','*/','/*','//','***','**/','*/*','/**','*//','/*/','//*','///']
B1_SIG={0:{'+-':4,'-+':4,'--':7},1:{'+-':3,'-+':4,'--':8}}
B2_SIG=dict(zip(['+++','++-','+-+','-++','+--','-+-','--+','---'],[(1,1,1,1),(1,1,0,1),(1,0,1,1),(1,1,1,1),(1,1,1,1),(1,1,1,1),(1,0,1,1),(1,2,1,1)]))
B1_TYP=dict(zip(['TT','TK','KT','KK','TI','KI','IT','IK'],[(2,3),(2,3),(2,3),(2,3),(2,1),(2,0),(1,1),(2,1)]))
B2_IF=dict(zip(['FII','IFI','IIF','FFI','FIF','IFF','FFF'],[(1,0,0,0),(1,0,1,1),(1,1,0,1),(2,0,2,1),(1,2,0,1),(1,1,1,0),(1,3,3,4)]))
B3=[(6,'++++','TIII'),(6,'-+++','TTII'),(7,'++++','IIIK'),(7,'+++-','TIIK'),(8,'++++','IIKK'),(9,'++++','TTIT'),(10,'+---','TITK'),(11,'-+--','IKKT'),(12,'--+-','KKKI'),(13,'----','TKTK')]
B4_ID=[5,5,2,3,3,2,1,1,2,2,1,1,1,1]
B4_NEG={2:[1,5,4],3:[1,3,3,3],4:[0,0,3,4,3]}
B4_F={2:[0,2,8],3:[0,1,4,5],4:[0,0,3,4,3]}
B2_TK={'T':4,'K':3,'TT':4,'KT':4,'KK':4,'TTT':2,'KTT':3,'KKT':4,'KKK':2}
B4_TK={'T':2,'K':1,'TT':5,'KT':5,'KK':5,'TTT':2,'KTT':3,'KKT':3,'KKK':1,'KTTT':1,'KKKT':1,'KKKK':1}
def ar(i):return len(OPS[i])+1
def ifs(s):return ''.join('I' if x=='I' else 'F' for x in s)
def tk(s):return ''.join(sorted(s.replace('I','')))
def check(rows):
 assert len(rows)==100
 C=co.Counter
 by={b:[r for r in rows if r['block']==b] for b in range(1,5)}
 assert [len(by[b]) for b in by]==[30,30,10,30]
 for b,(lo,hi) in enumerate([(101,130),(131,160),(161,170),(171,200)],1):assert [r['index'] for r in by[b]]==list(range(lo,hi+1))
 for r in rows:assert len(r['types'])==ar(r['id'])==len(r['signs']) and any(c in 'TK' for c in r['types'])
 a,b,c,d=([ (r['id'],r['signs'],r['types']) for r in by[i]] for i in range(1,5))
 assert C((i,s) for i,s,t in a)==C({(i,s):n for i,q in B1_SIG.items() for s,n in q.items()})
 assert C((i,t) for i,s,t in a)==C({(i,t):n for t,cs in B1_TYP.items() for i,n in enumerate(cs) if n})
 assert C((i,s) for i,s,t in b)==C({(i,s):n for s,cs in B2_SIG.items() for i,n in enumerate(cs,2) if n})
 assert C((i,ifs(t)) for i,s,t in b)==C({(i,p):n for p,cs in B2_IF.items() for i,n in enumerate(cs,2) if n})
 assert C(tk(t) for i,s,t in b)==C(B2_TK)
 assert [i for i,s,t in b]==sorted(i for i,s,t in b)
 assert c==B3
 assert C(i for i,s,t in d)==C(dict(enumerate(B4_ID)))
 assert C((ar(i),s.count('-')) for i,s,t in d)==C({(ar,k):n for ar,cs in B4_NEG.items() for k,n in enumerate(cs) if n})
 assert C((ar(i),t.count('T')+t.count('K')) for i,s,t in d)==C({(ar,k):n for ar,cs in B4_F.items() for k,n in enumerate(cs) if n})
 assert C(tk(t) for i,s,t in d)==C(B4_TK)
 checks=[(15,25,25),(15,32,32),(5,12,12),(15,36,36)]
 for group,(pos,T,K) in zip([a,b,c,d],checks):
  assert sum(s.count('-')%2==0 for i,s,t in group)==pos
  assert sum(t.count('T') for i,s,t in group)==T and sum(t.count('K') for i,s,t in group)==K
 return True
