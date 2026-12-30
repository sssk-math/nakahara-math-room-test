"""Independent reader for 122202 feasibility evidence. No generator code imported."""
import argparse, collections, copy, fractions, hashlib, json, math, pathlib, re, sys
from collections import Counter, defaultdict
F=fractions.Fraction

# From the teacher-approved transcript chapters 1-6, not the generator.
# max abs(outside, inner coefficient, constant, integer answer, reduced numerator, denominator)
LIMITS={1:(5,9,9,45,9,5),2:(9,9,12,81,12,9),3:(9,12,16,99,16,9),4:(9,16,20,99,20,9),5:(9,20,24,99,24,9),'early':(5,9,9,45,9,5),'middle':(9,12,12,81,12,9),'late':(9,16,20,99,20,9)}
M_IDS={1:[4,4,4,4],2:[3,4,4,4],3:[3,3,4,4],4:[3,3,3,4],5:[2,3,3,4]}
D_IDS={1:[4,4,4,4],2:[4,4,5,5],3:[4,5,5,6],4:[4,5,6,7],5:[5,6,6,7]}
D_FORMS={1:[10,2,2,2],2:[10,3,3,2],3:[10,3,3,4],4:[9,4,4,5],5:[8,5,5,6]}
LETTERS={1:[100,0,0,0],2:[70,30,0,0],3:[50,30,20,0],4:[40,30,20,10],5:[25,25,25,25]}
ORDER_M={1:82,2:70,3:60,4:50,5:50,'early':6,'middle':4,'late':3}
PROPER={1:11,2:12,3:14,4:14,5:13,'middle':1,'late':1}
FRACTIONS={1:16,2:20,3:28,4:36,5:44,'early':1,'middle':3,'late':4}
RED_TARGET={1:6,2:10,3:17,4:25,5:35}
RED_MIN={'early':0,'middle':2,'late':3}
BLOCKS={2:[(12,7,1)]*4+[(12,8,0)],3:[(11,8,1)]*4+[(12,8,0)],4:[(10,9,1)]*4+[(12,8,0)],5:[(10,9,1)]*2+[(9,10,1)]*2+[(10,10,0)]}
EXAM_COUNT={'early':8,'middle':6,'late':6}
EXAM_OP={'early':(5,2,1),'middle':(3,2,1),'late':(2,3,1)}
def expected_id(op, o, a,b):
    g={'L':0,'R':2,'D':4,'N':6}[op]
    if o<0 and op!='N': g+=1
    return g*4+2*(a<0)+(b<0)
def key(q):
    return ('M' if q['op'] in ('L','R') else q['op'],q['outer'],q['coef'],q['const'])
def classify(q):
    o,a,b=q['outer'],q['coef'],q['const']
    div=q['op']=='D'
    vals=(F(a,o),F(b,o)) if div else (F(o*a),F(o*b))
    frac=tuple(v.denominator!=1 for v in vals)
    normal_case=int(frac[0])+2*int(frac[1]) # 0 II, 1 FI, 2 IF, 3 FF
    proper=sum(v.denominator!=1 and abs(v.numerator)<v.denominator for v in vals)
    red=sum(x and math.gcd(abs(n),abs(o))>1 for x,n in zip(frac,(a,b))) if div else 0
    return expected_id(q['op'],o,a,b),vals,normal_case,sum(frac),proper,red
def op3(qs):
    c=Counter('M' if q['op'] in ('L','R') else q['op'] for q in qs)
    return (c['M'],c['D'],c['N'])
def display_problem(q):
    a,b,x=q['coef'],q['const'],q['letter'];o=q['outer']
    def mon(n): return (str(n) if abs(n)!=1 else '-' if n<0 else '')+x
    A=mon(a); B=str(b)
    if q['order']=='M':
        inner=A+('+' if b>0 else '')+B
    else:
        inner=B+('+' if a>0 else '')+A
    signed_outer=f'({o})' if o<0 else str(o)
    return {'L':signed_outer+f'({inner})','R':f'({inner})×'+signed_outer,'D':f'({inner})÷'+signed_outer,'N':f'-({inner})'}[q['op']]
def check_text(q,s):
    if not isinstance(s,str): return False
    s=s.translate(str.maketrans({'−':'-','–':'-','－':'-','＋':'+','（':'(','）':')','＊':'×','／':'÷'})).replace(' ','').replace('*','×').replace('/','÷')
    canonical=display_problem(q)
    # A multiplication sign is admissible on explicit left multiplication in evidence;
    # the generator's presentation is not a product renderer.
    return s in (canonical, canonical.replace(')(',')×(',1) if q['op']=='L' and q['outer']<0 else canonical[:len(str(q['outer']))]+'×'+canonical[len(str(q['outer'])):] if q['op']=='L' else canonical)
# Plain evidence text parser, not the product input/UI eligibility logic.
def parse_answer_text(s,letter):
    if not isinstance(s,str):return None
    m=re.fullmatch(r'(-?)(?:(\d+)(?:/(\d+))?)?([xayb])([+-])(\d+)(?:/(\d+))?', s)
    if not m or m[4]!=letter:return None
    sign,n,d,_,bs,b,e=m.groups()
    if n is None:
        a=F(-1 if sign else 1)
    else:
        if n.startswith('0') or n=='1' and d is None:return None
        if d is not None and (d.startswith('0') or int(d)<2 or math.gcd(int(n),int(d))!=1):return None
        a=F((-1 if sign else 1)*int(n),int(d or '1'))
    if b.startswith('0') or e is not None and (e.startswith('0') or int(e)<2 or math.gcd(int(b),int(e))!=1):return None
    return a,F((-1 if bs=='-' else 1)*int(b),int(e or '1'))

def check_question(q,phase, require_text=False):
    errors=[]
    def need(v,name):
        if not v:errors.append(name)
    if not isinstance(q,dict):return ['raw-question-not-object'],None
    needed=('op','outer','coef','const','letter','order','id','answer')
    if not all(k in q for k in needed):return ['raw-missing-fields'],None
    o,a,b=q['outer'],q['coef'],q['const']
    op=q['op']
    if not all(type(x) is int for x in (o,a,b)) or op not in ('L','R','D','N'):return ['raw-invalid-numeric-or-operation'],None
    need(o==-1 if op=='N' else abs(o)>=2,'outside-domain')
    need(a!=0 and b!=0,'inner-nonzero')
    need(q['letter'] in ('x','a','y','b'),'one-approved-letter')
    need(q['order'] in ('M','N'),'problem-term-order')
    lim=LIMITS[phase]
    need(abs(o)<=lim[0] and abs(a)<=lim[1] and abs(b)<=lim[2],'problem-number-range')
    if not o:return errors or ['zero-outside'],None
    i, vals, form, nf,np,nr=classify(q)
    need(type(q['id']) is int and q['id']==i,'id-rederived')
    answer=q['answer']
    expect=[[v.numerator,v.denominator] for v in vals]
    valid_raw=isinstance(answer,list) and len(answer)==2 and all(isinstance(x,list) and len(x)==2 and all(type(n) is int for n in x) for x in answer)
    need(valid_raw and answer==expect,'exact-canonical-rational-answer')
    need(all(abs(v.numerator)<=lim[3] if v.denominator==1 else abs(v.numerator)<=lim[4] and v.denominator<=lim[5] for v in vals),'solution-number-range')
    if 'text' in q or require_text:
        if q['order'] in ('M','N') and q['letter'] in ('x','a','y','b'):
            need(check_text(q,q.get('text')),'problem-text-from-raw')
        else:need(False,'problem-text-from-raw')
    if 'answer_text' in q or require_text:
        need(parse_answer_text(q.get('answer_text'),q['letter'])==vals,'answer-text-canonical-rational')
    return errors, (i,form,nf,np,nr)
def validate_set(record, require_text=False):
    if not isinstance(record,dict): return ['record-not-object'], {}
    mode=record.get('mode');phase=record.get('phase');series=record.get('series')
    if mode not in ('practice','exam') or (phase not in range(1,6) if mode=='practice' else phase not in EXAM_COUNT):return ['record-mode-phase'],{}
    if type(series) is not int:return ['record-series'],{}
    qs=record.get('questions')
    if not isinstance(qs,list):return ['questions-missing-or-nonlist'],{}
    errors=[]; stats={}
    def need(value,name):
        if not value:errors.append(name)
    need(len(qs)==(100 if mode=='practice' else EXAM_COUNT[phase]), 'set-size')
    props=[]
    for j,q in enumerate(qs):
        e,p=check_question(q,phase,require_text)
        errors.extend(f'q{j+1}:{x}' for x in e)
        if p is not None:props.append(p)
    if len(props)!=len(qs) or errors and any(x.split(':')[-1] in ('raw-missing-fields','raw-invalid-numeric-or-operation') for x in errors):return errors,stats
    ids=[p[0] for p in props];groups=[i//4 for i in ids];forms=[p[1] for p in props]; keys=[key(q) for q in qs];counts=Counter(ids)
    gc=Counter(groups)
    need(len(set(keys))==len(keys),'normalized-key-no-duplicates')
    need(sum(q['order']=='M' for q in qs)==ORDER_M[phase],'term-order-fixed-total')
    nf=sum(p[2] for p in props);np=sum(p[3] for p in props);nr=sum(p[4] for p in props)
    need(nf==FRACTIONS[phase],'fraction-solution-count')
    if phase in PROPER:need(np==PROPER[phase],'proper-improper-fixed-total')
    freq=[Counter(abs(q[k]) for q in qs if k!='outer' or q['op']!='N') for k in ('outer','coef','const')]
    stats={'keys':keys,'ids':ids,'form_counts':[sum(g in (4,5) and f==i for g,f in zip(groups,forms)) for i in range(4)],'proper':np,'improper':nf-np,'fraction_count':nf,'reductions':nr,'frequency':[dict(c) for c in freq],'frequency_ssq':[sum(c*c for c in d.values()) for d in freq],'operations':op3(qs),'types':dict(gc)}
    if mode=='practice':
        want=M_IDS[phase]*4+D_IDS[phase]*2+[1]*4
        need([counts[i] for i in range(28)]==want,'stage-id-exact-allocation')
        abc=Counter(q['letter'] for q in qs)
        need([abc[x] for x in ('x','a','y','b')]==LETTERS[phase],'stage-letter-fixed-total')
        for g in (4,5):
            got=Counter(f for k,f in zip(groups,forms) if k==g)
            need([got[i] for i in range(4)]==D_FORMS[phase],f'stage-division-{g}-four-forms')
        if phase==1:
            for g in range(6):
                start=g*10;end=start+10; blockids=ids[start:end]
                need(Counter(blockids)==Counter({g*4+j:v for j,v in enumerate((3,3,2,2))}),f'S1-block{g+1}-id-quota')
                need(all(i%4<2 for i in blockids[:6]) and all(i%4>=2 for i in blockids[6:]),f'S1-block{g+1}-6positive4negative')
                if g in (4,5):
                    wantforms=Counter({0:7,1:1,2:1,3:1})
                    need(Counter(forms[start:end])==wantforms,f'S1-basic-division{g}-four-forms')
            need(Counter(ids[60:64])==Counter(range(24,28)),'S1-negation-four')
            need(all(q['order']=='M' for q in qs[:64]),'S1-basic-variable-first')
            need(sum(q['order']=='M' for q in qs[64:])==18,'S1-mixed-term-order')
            for k in range(3):
                need(Counter(groups[64+12*k:76+12*k])==Counter({g:2 for g in range(6)}),f'S1-mixed-segment{k+1}-groups')
            for g in (4,5):
                need(Counter(f for k,f in zip(groups[64:],forms[64:]) if k==g)==Counter({0:3,1:1,2:1,3:1}),f'S1-mixed-div{g}-four-forms')
        else:
            actual=[op3(qs[i:i+20]) for i in range(0,100,20)]
            need(Counter(actual)==Counter(BLOCKS[phase]),'stage-20x5-blocks')
        stats['reduction_target_count']=RED_TARGET[phase]
        stats['reduction_target_delta']=nr-RED_TARGET[phase]
    else:
        n=EXAM_COUNT[phase];m,d,_=EXAM_OP[phase]
        need(op3(qs)==EXAM_OP[phase],'exam-three-operation-total')
        if phase=='early':
            need([gc[i] for i in range(4)] in ([1,2,1,1],[1,1,1,2]),'early-four-mult-groups-plus-negative')
            need((gc[4],gc[5],gc[6])==(1,1,1),'early-div-plus-negation')
        elif phase=='middle':
            need(sum(gc[i]==1 for i in range(4))==3,'middle-three-distinct-mult-groups')
            need((gc[4],gc[5],gc[6])==(1,1,1),'middle-div-plus-negation')
        else:
            need([gc[i] for i in range(4)] in ([1,0,0,1],[0,1,1,0]),'late-multiplication-cross-position-sign')
            need((gc[4],gc[5],gc[6])==(1,2,1),'late-div-plus-negation')
        need(len(set(ids))==len(ids),'exam-no-repeated-id')
        need({i%4 for i in ids}==set(range(4)),'exam-all-four-inner-signs')
        need(sum(q['coef']<0 for q in qs)>=n//2,'exam-negative-inner-coefficient-minimum')
        need(sum(q['const']<0 for q in qs)>=n//2,'exam-negative-inner-constant-minimum')
        need(all(q['letter']=='x' for q in qs),'exam-x-only')
        need(all(q['op'] in ('L','R') for q in qs[:m]) and all(q['op']=='N' for q in qs[m:m+1]) and all(q['op']=='D' for q in qs[m+1:]),'exam-order-mul-neg-div')
        need(sum(q['order']=='N' and q['op'] in ('L','R') for q in qs)>=1,'exam-mul-constant-first')
        need(sum(q['order']=='N' and q['op']=='D' for q in qs)>=1,'exam-div-constant-first')
        if phase!='late': need(all(q['order']=='M' for q in qs if q['op']=='N'),'exam-early-middle-negation-M-first')
        df=stats['form_counts']
        need(df in ([1,1,0,0],[1,0,1,0]) if phase=='early' else df in ([0,1,0,1],[0,0,1,1]) if phase=='middle' else df==[0,1,1,1],'exam-div-form-quotas')
        if phase!='early':need({q['outer']>0 for q,f in zip(qs,forms) if q['op']=='D' and f}=={True,False},'exam-division-fraction-both-outside-signs')
        need(nr>=RED_MIN[phase],'exam-fraction-reduction-minimum')
    return errors,stats

def run(path,require_text=False,standard=False):
    failures=[]; totals=Counter(); detail=defaultdict(list); record_keys=set()
    valid_stats={}; actual_keys={}; schemas=Counter()
    with open(path,encoding='utf8') as f:
        for ln,line in enumerate(f,1):
            try:
                r=json.loads(line); errors, stats=validate_set(r,require_text)
                if isinstance(r,dict):
                    loc=(r.get('mode'),r.get('series'),r.get('phase'))
                    if loc in record_keys:errors.append('duplicate-record-address')
                    record_keys.add(loc)
                    n=len(r.get('questions',[])) if isinstance(r.get('questions'),list) else 0
                else:loc=(None,None,None);n=0
                totals['records']+=1;totals['questions']+=n
                if errors:
                    failures.append({'line':ln,'loc':loc,'errors':errors})
                    totals['rejected_records']+=1
                else:
                    totals['valid_records']+=1;totals['valid_questions']+=n
                    actual_keys[loc]=set(tuple(k) for k in stats.pop('keys'));valid_stats[loc]=stats
                    detail[str(loc[2])].append({'series':loc[1],**stats})
            except Exception as e:
                totals['records']+=1;totals['rejected_records']+=1;failures.append({'line':ln,'exception':str(e)})
    if standard:
        for mode,phase,ns in [('practice',i,100) for i in range(1,6)]+[('exam',p,1000) for p in EXAM_COUNT]:
            got=sorted(k[1] for k in record_keys if k[0]==mode and k[2]==phase)
            if got!=list(range(ns)) and got!=list(range(1,ns+1)):failures.append({'coverage':[mode,phase],'expected_distinct_series':ns,'actual_count':len(got)})
        if totals['questions']!=70000:failures.append({'coverage':'basic70k','expected':70000,'actual':totals['questions']})
    history=defaultdict(Counter)
    aggregate={}
    for p,ds in detail.items():
        aggregate[p]={'sets':len(ds),'questions':sum(len(x['ids']) for x in ds),
                      'ids':dict(Counter(i for x in ds for i in x['ids'])),
                      'fractions':sum(x['fraction_count'] for x in ds),'proper':sum(x['proper'] for x in ds),
                      'improper':sum(x['improper'] for x in ds),'reductions':sum(x['reductions'] for x in ds),
                      'reduction_count_histogram':dict(Counter(x['reductions'] for x in ds)),
                      'frequency_ssq_sum':[sum(x['frequency_ssq'][j] for x in ds) for j in range(3)],
                      'frequency_total':[dict(sum((Counter(x['frequency'][j]) for x in ds),Counter())) for j in range(3)]}
        if p.isdecimal():aggregate[p]['reduction_target_exact_sets']=sum(x['reduction_target_delta']==0 for x in ds)
    previous_stage_keys=defaultdict(set)
    for loc in sorted(actual_keys,key=lambda k:(k[0],k[1],str(k[2]))):
        mode,series,phase=loc;ks=actual_keys[loc]
        if mode=='practice':
            h=previous_stage_keys[series]
            overlaps=len(ks&h);h.update(ks)
        else:
            previous=actual_keys.get((mode,series-1,phase))
            if previous is None:continue
            overlaps=len(ks&previous)
        c=history[str(phase)];c['compared_sets']+=1;c['overlap_questions']+=overlaps;c['overlap_sets']+=bool(overlaps)
    return {'pass':not failures,'file_sha256':hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest(),'counts':dict(totals),'failures':failures,'aggregate':aggregate,'effort_history':dict(history),'per_set':dict(detail)}
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('path');ap.add_argument('--out');ap.add_argument('--require-text',action='store_true');ap.add_argument('--standard',action='store_true');a=ap.parse_args()
    data=run(a.path,a.require_text,a.standard)
    short={k:v for k,v in data.items() if k!='per_set'}
    if a.out:pathlib.Path(a.out).write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
    print(json.dumps(short,ensure_ascii=False))
    sys.exit(not data['pass'])
