#!/usr/bin/env python3
"""Independent specification oracle for 122201 pre-validation only.
No import from generator. Tables transcribed from approved conversation; exact Fraction arithmetic.
Input: one JSON object per set, with expression form independently encoded.
"""
import argparse, json, sys, time, math
from fractions import Fraction
from collections import Counter, defaultdict

# Transcription of source decisions 3-2/3-4/3-10 and 4-1/2/3/4/8/9; not generated data.
P_ID = [
 [10,10,10,10,10,10,15,15,10],
 [10,12,8,10,12,8,15,16,9],
 [7,11,7,7,11,7,16,23,11],
 [6,12,7,6,12,7,13,26,11],
 [4,10,6,4,10,6,12,35,13],
]
P_MATRIX = [
 [[15,15,5],[10,25,0],[25,0,5]],
 [[18,14,3],[10,28,2],[17,3,5]],
 [[16,11,3],[10,32,3],[14,7,4]],
 [[14,8,3],[10,36,4],[11,11,3]],
 [[11,7,2],[12,38,5],[7,15,3]],
]
P_S1_MATRIX = [[5,3,2],[4,6,0],[8,0,2],[5,3,2],[4,6,0],[8,0,2],[5,9,1],[2,13,0],[9,0,1]]
P_SIGNS = [[25,25,25,25],[20,25,25,30],[15,25,25,35],[10,25,25,40],[10,25,25,40]]
P_LETTERS = [[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]]
P_FORM = [[30,30,40],[30,30,40],[25,25,50],[25,25,50],[20,20,60]]
P_COEF = [[35,35,30],[35,40,25],[30,45,25],[25,50,25],[20,55,25]]
P_OTHER = [[50,40,10],[45,45,10],[40,50,10],[35,55,10],[30,60,10]]
P_MIX = [0,5,10,15,20]
P_PROPER = [70,60,50,40,30]
P_REDUCE = [60,70,80,85,90]
E_PHASES = ['early','middle','late']
E_STAGE = dict(zip(E_PHASES,[1,3,5]))
E_COUNT = dict(zip(E_PHASES,[8,6,6]))
E_FORM = [[2,2,4],[1,2,3],[1,1,4]]
E_COEF = [[3,3,2],[2,3,1],[1,4,1]]
E_OTHER = [[4,3,1],[2,3,1],[2,3,1]]
E_SIGNS = [[2,2,2,2],[1,1,2,2],[0,1,2,3]]
E_MIX = [0,1,1]
E_REDUCE = [60,80,90]
COEF_INT_MAX = [9,19,29,39,49]
OTHER_INT_MUL_MAX = [9,9,9,19,19]
OTHER_INT_DIV_MAX = [9]*5
FRACTION_NUM_MAX = [9,9,19,29,39]
DECIMAL_MANTISSA_MAX = [9,14,19,24,29]
ANS_INT_MAX = [29,39,49,69,99]
ANS_FRACTION_MAX = [19,29,39,49,59]
ANS_DECIMAL_CENT_MAX = [499,999,1499,1999,2499]
LETTERS = 'xayb'
KINDS = 'IFD'
FORMS = 'MRQ'
SIGN_KEYS = ('++','+-','-+','--')


def _check(ok, code, errors):
    if not ok: errors.append(code)

def operand(value, stage, is_coefficient, division, errors):
    if not (isinstance(value,list) and len(value)==3):
        errors.append('operand_schema'); return None
    n,d,k = value
    if type(n) is not int or type(d) is not int or d<=0 or not isinstance(k,str) or len(k)!=1 or k not in KINDS:
        errors.append('operand_schema'); return None
    _check(n!=0, 'operand_zero',errors)
    if k=='I':
        limit = COEF_INT_MAX[stage-1] if is_coefficient else (OTHER_INT_DIV_MAX[stage-1] if division else OTHER_INT_MUL_MAX[stage-1])
        _check(d==1 and 1<=abs(n)<=limit,'integer_range',errors)
    elif k=='F':
        _check(2<=d<=9 and 1<=abs(n)<=FRACTION_NUM_MAX[stage-1], 'fraction_range',errors)
        _check(math.gcd(n,d)==1,'fraction_unreduced',errors)
    else:
        _check(d==10 and 1<=abs(n)<=DECIMAL_MANTISSA_MAX[stage-1] and n%10!=0,'decimal_range_or_integer',errors)
    f = Fraction(n,d)
    if (not is_coefficient or stage>1) and abs(f)==1:
        errors.append('forbidden_unit_operand')
    return (f,k,n,d)

def sign(f): return '+' if f>0 else '-'
def dec_terminates(d):
    while d%2==0: d//=2
    while d%5==0: d//=5
    return d==1

def rep_key(v):
    return f'{v.numerator}/{v.denominator}'

def check_problem(q,stage):
    """Reclassify from independent expression form plus operand kind, not claimed ID/answer."""
    errors=[]
    if not isinstance(q,dict): return ['question_schema'],None
    fid=q.get('id'); form=q.get('form')
    if not (isinstance(form,str) and len(form)==1 and form in FORMS):
        return ['expression_form'],None
    div=form=='Q'
    c=operand(q.get('c'),stage,True,div,errors)
    o=operand(q.get('o'),stage,False,div,errors)
    if c is None or o is None: return errors,None
    cv,ck,cn,cd=c; ov,ok,on,od=o
    computed_id=3*FORMS.index(form)+KINDS.index(ck)
    _check(type(fid) is int and fid==computed_id,'id_mismatch',errors)
    letter=q.get('letter')
    _check(isinstance(letter,str) and len(letter)==1 and letter in LETTERS,'letter',errors)
    if not isinstance(letter,str):letter=None
    frac_count=(ck=='F')+(ok=='F')
    proper_count=int(ck=='F' and abs(cn)<cd)+int(ok=='F' and abs(on)<od)
    mixed={ck,ok}=={'F','D'}
    _check(not (stage==1 and mixed),'mixed_at_s1',errors)
    # Raw displayed mantissas (e.g. 1.2 -> 12) for multiplication. This also
    # checks integer × fraction and improper numerator × numerator conservatively.
    if not div and abs(cn)>=10 and abs(on)>=10:
        errors.append('two_digit_product_display')
    # Fraction arithmetic uses reduced operands (decimal becomes exact rational).
    # Before cancellation, these factors are actually multiplied.
    # Explicit fractions are already forced reduced above.
    if div and ov==0: return errors,None
    if frac_count:
        raw_num_pair=(abs(cv.numerator),ov.denominator if div else abs(ov.numerator))
        raw_den_pair=(cv.denominator,abs(ov.numerator) if div else ov.denominator)
        if any(a>=10 and b>=10 for a,b in (raw_num_pair,raw_den_pair)):
            errors.append('two_digit_product_fraction')
        raw_num=raw_num_pair[0]*raw_num_pair[1]
        raw_den=raw_den_pair[0]*raw_den_pair[1]
        needs_reduce=(math.gcd(raw_num,raw_den)>1)
    else:
        needs_reduce=False
    v=cv/ov if div else cv*ov
    assert v.denominator>0
    if v.denominator==1:
        k='I'
        _check(abs(v.numerator)<=ANS_INT_MAX[stage-1],'integer_answer_bound',errors)
    elif frac_count or (ck!='D' and ok!='D'):
        k='F'
        _check(abs(v.numerator)<=ANS_FRACTION_MAX[stage-1] and v.denominator<=ANS_FRACTION_MAX[stage-1],'fraction_answer_bound',errors)
    elif dec_terminates(v.denominator):
        k='D'
        _check(100%v.denominator==0,'decimal_answer_precision',errors)
        _check(abs(v.numerator)*100<=ANS_DECIMAL_CENT_MAX[stage-1]*v.denominator,'decimal_answer_bound',errors)
    else:
        k='F'
        _check(abs(v.numerator)<=ANS_FRACTION_MAX[stage-1] and v.denominator<=ANS_FRACTION_MAX[stage-1],'fraction_answer_bound',errors)
    a=q.get('answer')
    if not(isinstance(a,list) and len(a)==3 and type(a[0]) is int and type(a[1]) is int and a[1]>0):
        errors.append('answer_schema')
    else:
        _check(Fraction(a[0],a[1])==v,'incorrect_arithmetic',errors)
        _check(math.gcd(a[0],a[1])==1,'answer_unreduced',errors)
        _check(a[2]==k,'answer_kind',errors)
        _check(a[:2]==[v.numerator,v.denominator],'answer_canonical_rational',errors)
    # Multiplication commutes across written orientation, coefficient/scalar assignment
    # and letter. Signed rational operands matter; division has ordered operands.
    key=('Q',cv,ov) if div else ('M',*sorted((cv,ov)))
    ac='I' if k=='I' else ('D' if k=='D' else ('proper_F' if abs(v)<1 else 'improper_F'))
    freq=defaultdict(list)
    for f,kind,n,d in (c,o):
        if kind=='I':freq['integer_abs'].append(str(abs(n)))
        elif kind=='F':
            freq['fraction_numerator_abs'].append(str(abs(n)))
            freq['fraction_denominator'].append(str(d))
        else:freq['decimal_abs'].append(str(abs(n))+'/10')
    freq['answer_signed'].append(rep_key(v))
    freq['answer_abs'].append(rep_key(abs(v)))
    return errors,dict(id=computed_id,form=form,ck=ck,ok=ok,letter=letter,
         signs=sign(cv)+sign(ov),answer_sign=sign(v),key=key,fraction_operands=frac_count,
         proper_operands=proper_count,reduction=int(needs_reduce),has_F=int(frac_count>0),
         mixed=int(mixed),answer_class=ac,freq=freq)

def counts(records, key, keys):
    c=Counter(x[key] for x in records); return [c[k] for k in keys]

def check_set(data):
    errs=[]
    if not isinstance(data,dict):return [('set_schema',None)],[],None
    mode,phase=data.get('mode'),data.get('phase')
    if mode=='practice' and type(phase) is int and 1<=phase<=5:stage=phase; count=100; i=stage-1
    elif mode=='exam' and phase in E_PHASES:stage=E_STAGE[phase]; count=E_COUNT[phase]; i=E_PHASES.index(phase)
    else:return [('set_phase',None)],[],None
    _check(isinstance(data.get('series'),int) and not isinstance(data.get('series'),bool),'series_id',errs)
    _check(isinstance(data.get('seed'),str) and bool(data['seed']),'seed_schema',errs)
    qlist=data.get('questions')
    if not isinstance(qlist,list):return [('question_list',None)],[],None
    _check(len(qlist)==count,'question_count',errs)
    records=[]; problem_errors=[]
    for n,q in enumerate(qlist,1):
        qe,r=check_problem(q,stage)
        problem_errors.extend((code,n) for code in qe)
        if r is not None: records.append(r)
    if len(records)!=len(qlist): errs.append('unclassified_question')
    keys=[x['key'] for x in records]
    repeats=len(keys)-len(set(keys))
    if repeats:errs.append('same_set_duplicate')
    _check(counts(records,'answer_sign','+-')==[count//2,count//2],'answer_sign_quota',errs)
    if mode=='practice':
        _check(counts(records,'id',range(9))==P_ID[i],'id_quota',errs)
        _check(counts(records,'form',FORMS)==P_FORM[i],'form_quota',errs)
        _check(counts(records,'ck',KINDS)==P_COEF[i],'coefficient_kind_quota',errs)
        _check(counts(records,'ok',KINDS)==P_OTHER[i],'other_kind_quota',errs)
        matrix=[[sum(r['ck']==a and r['ok']==b for r in records) for b in KINDS] for a in KINDS]
        _check(matrix==P_MATRIX[i],'kind_cross_quota',errs)
        _check(sum(r['mixed'] for r in records)==P_MIX[i],'mixed_quota',errs)
        _check(counts(records,'signs',SIGN_KEYS)==P_SIGNS[i],'sign_quota',errs)
        _check(counts(records,'letter',LETTERS)==P_LETTERS[i],'letter_quota',errs)
        if stage==1:
            mat=[[sum(r['id']==j and r['ok']==k for r in records) for k in KINDS] for j in range(9)]
            _check(mat==P_S1_MATRIX,'s1_id_other_cross_quota',errs)
            order=[(KINDS.index(r['ck'])+3*(r['form']=='Q'),KINDS.index(r['ok'])) for r in records]
            _check(order==sorted(order),'s1_order',errs)
        elif stage==2:
            _check([r['form']=='Q' for r in records]==sorted(r['form']=='Q' for r in records),'s2_order',errs)
    else:
        _check(counts(records,'form',FORMS)==E_FORM[i],'exam_form_quota',errs)
        _check(counts(records,'ck',KINDS)==E_COEF[i],'exam_coefficient_quota',errs)
        _check(counts(records,'ok',KINDS)==E_OTHER[i],'exam_other_quota',errs)
        _check(sum(r['mixed'] for r in records)==E_MIX[i],'exam_mixed_quota',errs)
        _check(counts(records,'signs',SIGN_KEYS)==E_SIGNS[i],'exam_sign_quota',errs)
        if phase=='early':
            _check([r['form']=='Q' for r in records]==sorted(r['form']=='Q' for r in records),'early_order',errs)
    return [(x,None) for x in errs]+problem_errors,records,repeats

def fscore(n, total, target):
    return None if not total else 100*n/total-target

class Summary:
    def __init__(self):
        self.nsets=self.nproblems=self.passing_sets=self.passing_problems=0
        self.count=Counter();self.frequencies=defaultdict(Counter)
        self.dev=defaultdict(list);self.scores=defaultdict(list);self.hist_reuses=0;self.hist_sets=0;self.hist_max=0
        self.dist=defaultdict(Counter);self.repeats=0
        self.goal_hits=Counter()
    def add(self,mode,phase,recs,errcount,invalid_questions,repeats,prev):
        self.nsets+=1; self.nproblems+=len(recs)
        self.passing_sets+=not errcount
        self.passing_problems+=len(recs)-invalid_questions
        self.repeats+=repeats or 0;self.hist_reuses+=prev;self.hist_sets+=prev>0;self.hist_max=max(self.hist_max,prev)
        s=phase-1 if mode=='practice' else E_PHASES.index(phase)
        fo=sum(r['fraction_operands'] for r in recs);po=sum(r['proper_operands'] for r in recs)
        red=sum(r['reduction'] for r in recs); fp=sum(r['has_F'] for r in recs)
        self.count.update(fraction_operands=fo,proper_operands=po,reduction=red,fraction_problems=fp,mixed=sum(r['mixed'] for r in recs))
        for field in ['id','form','ck','ok','letter','signs','answer_sign','answer_class']:
            self.dist[field].update(r[field] for r in recs if r[field] is not None)
        if mode=='practice':
            dp=fscore(po,fo,P_PROPER[s]);dr=fscore(red,fp,P_REDUCE[s])
            for label,x,target,num,den in [('proper',dp,P_PROPER[s],po,fo),('reduction',dr,P_REDUCE[s],red,fp)]:
                if x is not None:
                    self.dev[label].append(x)
                    self.goal_hits[label+'_nearest_count']+=abs(num*100-den*target)<=50
        else:
            dr=fscore(red,fp,E_REDUCE[s])
            if dr is not None:
                self.dev['reduction'].append(dr)
                self.goal_hits['reduction_ge_target']+=red*100>=fp*E_REDUCE[s]
            # qualitative true/improper dominance; middle equal is the difference-minimal case.
            if fo:
                self.goal_hits['qualitative_proper'] += ((po>=fo-po) if s==0 else ((abs(2*po-fo)<=1) if s==1 else (po<=fo-po)))
        fc=defaultdict(Counter)
        for r in recs:
            for name,vals in r['freq'].items():fc[name].update(vals)
        for name,co in fc.items():
            self.frequencies[name].update(co)
            self.scores[name].append((sum(v*v for v in co.values()),max(co.values()),len(co),sum(co.values())))
    def dump(self):
        cnt=dict(self.count);agg={}
        for k,v in self.dev.items():
            if v:agg[k]={'sets':len(v),'mean_deviation_pp':sum(v)/len(v),'mean_absolute_deviation_pp':sum(map(abs,v))/len(v),'min_deviation_pp':min(v),'max_deviation_pp':max(v)}
        return {'sets':self.nsets,'questions':self.nproblems,'passing_sets':self.passing_sets,'question_level_pass':self.passing_problems,
                'fraction_stats':cnt,'proper_pct':100*cnt['proper_operands']/cnt['fraction_operands'] if cnt.get('fraction_operands') else None,
                'reduction_pct':100*cnt['reduction']/cnt['fraction_problems'] if cnt.get('fraction_problems') else None,
                'target_deviations':agg,'goal_hits':dict(self.goal_hits),'distributions':{k:dict(v) for k,v in self.dist.items()},
                'frequency':{k:{'histogram':dict(v),'distinct_values':len(v),
                 'total':sum(v.values()),'mean_set_squared_sum':sum(x[0] for x in self.scores[k])/len(self.scores[k]),
                 'max_set_squared_sum':max(x[0] for x in self.scores[k]),'maximum_per_set_count':max(x[1] for x in self.scores[k])} for k,v in self.frequencies.items()},
                'same_set_duplicates':self.repeats,'history_reuse_questions':self.hist_reuses,'history_reuse_sets':self.hist_sets,'history_max_reuses_per_set':self.hist_max}

def validate(path,partial=False):
    t=time.perf_counter()
    report_errors=[]; codes=Counter(); summary=defaultdict(Summary); series_stages=defaultdict(set);exam_sets=defaultdict(set)
    practice_history=defaultdict(set); exam_history=defaultdict(set); all_sets=set(); seen_exam_seed=defaultdict(set); seeds=defaultdict(set)
    practice_prev=defaultdict(int)
    total_sets=total_questions=valid_sets=0; line_no=0
    def error(line,d,code,n=None):
        codes[code]+=1
        report_errors.append({'line':line,'mode':d.get('mode'),'series':d.get('series'),'phase':d.get('phase'),'question':n,'error':code})
    with open(path,encoding='utf-8') as f:
        for line_no,line in enumerate(f,1):
            if not line.strip():continue
            try:d=json.loads(line)
            except Exception:
                error(line_no,{},'invalid_json');continue
            if not isinstance(d,dict):error(line_no,{},'set_schema');continue
            total_sets+=1; rawqs=d.get('questions'); total_questions+=len(rawqs) if isinstance(rawqs,list) else 0
            errs,recs,repeats=check_set(d)
            mode,ph,s=d.get('mode'),d.get('phase'),d.get('series')
            if mode not in ('practice','exam') or (mode=='practice' and not(type(ph) is int and 1<=ph<=5)) or (mode=='exam' and ph not in E_PHASES):
                for code,n in errs:error(line_no,d,code,n)
                continue
            key=(mode,ph,s)
            try: duplicate=key in all_sets
            except TypeError:duplicate=True
            else:all_sets.add(key)
            if duplicate:errs.append(('duplicate_set_identity',None))
            qkeys={x['key'] for x in recs}
            hist=0
            if isinstance(s,int) and not isinstance(s,bool):
                if mode=='practice':
                    if ph!=practice_prev[s]+1:errs.append(('practice_history_stage_order',None))
                    practice_prev[s]=ph;series_stages[s].add(ph)
                    hist=sum(x['key'] in practice_history[s] for x in recs); practice_history[s].update(qkeys)
                else:
                    exam_sets[ph].add(s);hist=sum(x['key'] in exam_history[ph] for x in recs);exam_history[ph]=qkeys
                    if isinstance(d.get('seed'),str):
                        if d['seed'] in seen_exam_seed[ph]:errs.append(('exam_seed_repeated',None))
                        seen_exam_seed[ph].add(d['seed'])
            if isinstance(d.get('seed'),str):seeds[(mode,ph)].add(d['seed'])
            for code,n in errs:error(line_no,d,code,n)
            group='S'+str(ph) if mode=='practice' else str(ph)
            summary[group].add(mode,ph,recs,len(errs),len({n for code,n in errs if n is not None}),repeats,hist)
            valid_sets+=not errs
    if not partial:
        if len(series_stages)!=100 or any(x!={1,2,3,4,5} for x in series_stages.values()):error(0,{},'practice_series_coverage')
        if any(len(exam_sets[ph])!=1000 for ph in E_PHASES):error(0,{},'exam_series_coverage')
        if total_sets!=3500 or total_questions!=70000:error(0,{},'corpus_total')
        for mode,ph,num in [('practice',p,100) for p in range(1,6)]+ [('exam',p,1000) for p in E_PHASES]:
            if len(seeds[(mode,ph)])!=num:error(0,{'mode':mode,'phase':ph},'seed_coverage')
    report={'validator':'independent Fraction arithmetic and approved tables; no generator import','total_sets':total_sets,'total_questions':total_questions,
        'valid_sets':valid_sets,'mandatory_errors':sum(codes.values()),'error_counts':dict(codes),'errors':report_errors,
        'history_note':'Any cross-stage reuse or latest same-phase exam overlap is reported; conditional allowed only under specified priority. Zero practice repeats proves unused preference satisfied. A nonzero reuse requires further candidate evidence, not waived.',
        'scope_note':'No UI, step-entry, timer, worker, actual classroom data, or formal implementation exercised. Reproducibility and exhaustive candidate search are external corpus/generator tests. Full shuffle randomness is observed via external seed/regeneration as order has no hard sequence.',
        'group_results':{k:summary[k].dump() for k in ['S1','S2','S3','S4','S5',*E_PHASES] if k in summary},
        'distinct_seeds':{str(k):len(v) for k,v in seeds.items()},
        'validation_seconds':time.perf_counter()-t}
    return report

def independently_compare_pools(path):
    """Exhaustively derive displayed candidates from the approved positive input domains.
    Each case gets its four signed forms. The validation oracle (not generator)
    determines eligibility. Compare raw candidate counts, features, and math keys.
    """
    t=time.perf_counter()
    data=json.load(open(path,encoding='utf-8'))
    supplied={(row['stage'],row['id'],row['other'],row['sign']):row for row in data}
    def dom(stage,k,coef,form):
        j=stage-1
        if k=='I':
            limit=COEF_INT_MAX[j] if coef else OTHER_INT_DIV_MAX[j] if form=='Q' else OTHER_INT_MUL_MAX[j]
            return [(n,1,'I') for n in range(1,limit+1)]
        if k=='D':
            return [(n,10,'D') for n in range(1,DECIMAL_MANTISSA_MAX[j]+1) if n%10]
        return [(n,d,'F') for n in range(1,FRACTION_NUM_MAX[j]+1) for d in range(2,10) if math.gcd(n,d)==1]
    errors=[]; checked=[]; total=0
    for stage in range(1,6):
        for fid in range(9):
            form=FORMS[fid//3];ck=KINDS[fid%3]
            for ok in KINDS:
                if stage==1 and {ck,ok}=={'F','D'}:continue
                forms=[Counter() for _ in range(4)];keys=[set() for _ in range(4)];nums=[0]*4
                # Positive candidate admission is sign inert; sign transformations preserve all bounds.
                for cn,cd,_ in dom(stage,ck,True,form):
                    for on,od,_ in dom(stage,ok,False,form):
                        cv=Fraction(cn,cd);ov=Fraction(on,od)
                        ans=cv/ov if form=='Q' else cv*ov
                        ak='I' if ans.denominator==1 else 'F' if 'F' in (ck,ok) or 'D' not in (ck,ok) or (not dec_terminates(ans.denominator)) else 'D'
                        q={'id':fid,'form':form,'letter':'x','c':[cn,cd,ck],'o':[on,od,ok],'answer':[ans.numerator,ans.denominator,ak]}
                        errs,r=check_problem(q,stage)
                        if errs:continue
                        feature=str((r['proper_operands'],r['reduction']))
                        for sg,signs in enumerate(((1,1),(1,-1),(-1,1),(-1,-1))):
                            c=signs[0]*cv;o=signs[1]*ov
                            key=('Q',c,o) if form=='Q' else ('M',*sorted((c,o)))
                            nums[sg]+=1;keys[sg].add(key);forms[sg][feature]+=1
                for sg in range(4):
                    cell=(stage,fid,ok,sg);row=supplied.get(cell);total+=nums[sg]
                    expected={'candidates':nums[sg],'distinct_keys':len(keys[sg]),'features':dict(forms[sg])}
                    match=row is not None and all(row.get(k)==v for k,v in expected.items())
                    checked.append({'stage':stage,'id':fid,'other':ok,'sign':sg,**expected,'match':match})
                    if not match:
                        errors.append({'cell':cell,'independent':expected,'generator':row})
    extras=set(supplied)-{(x['stage'],x['id'],x['other'],x['sign']) for x in checked}
    if extras:errors.append({'extra_cells':sorted(extras)})
    return {'cells':len(checked),'passed':sum(x['match'] for x in checked),'raw_candidates':total,'minimum_nonempty_cell':min((x['distinct_keys'] for x in checked if x['distinct_keys']),default=None),
            'minimum_cells':[x for x in checked if x['distinct_keys']==min((z['distinct_keys'] for z in checked if z['distinct_keys']),default=None)],
            'errors':errors,'counts':checked,'seconds':time.perf_counter()-t}

def selftest():
    base={'id':0,'form':'M','c':[2,1,'I'],'o':[3,1,'I'],'letter':'x','answer':[6,1,'I']}
    valid=[(base,1),({'id':7,'form':'Q','c':[-3,5,'F'],'o':[3,1,'I'],'letter':'a','answer':[-1,5,'F']},2),
           ({'id':8,'form':'Q','c':[1,10,'D'],'o':[3,1,'I'],'letter':'x','answer':[1,30,'F']},3),
           ({'id':2,'form':'M','c':[3,10,'D'],'o':[8,10,'D'],'letter':'x','answer':[6,25,'D']},1)]
    import copy
    checks=[]
    def ck(q,st,code=None):
        e,r=check_problem(q,st)
        checks.append({'expected_error':code,'observed':e,'pass':(not e if code is None else code in e)})
    for q,st in valid:ck(q,st)
    mutations=[
      ('id',1,'id_mismatch'),('form','R','id_mismatch'),('c',[0,1,'I'],'operand_zero'),
      ('o',[0,1,'I'],'operand_zero'),('o',[1,1,'I'],'forbidden_unit_operand'),
      ('c',[10,1,'I'],'integer_range'),('o',[2,4,'F'],'fraction_unreduced'),
      ('o',[10,10,'D'],'decimal_range_or_integer'),('letter','z','letter'),
      ('answer',[5,1,'I'],'incorrect_arithmetic'),('answer',[12,2,'I'],'answer_unreduced'),
      ('answer',[6,1,'F'],'answer_kind'),
    ]
    for field,v,code in mutations:
        q=copy.deepcopy(base);q[field]=v;ck(q,1,code)
    ck({'id':0,'form':'M','c':[12,1,'I'],'o':[11,1,'I'],'letter':'x','answer':[132,1,'I']},5,'two_digit_product_display')
    ck({'id':2,'form':'M','c':[12,10,'D'],'o':[13,10,'D'],'letter':'x','answer':[39,25,'D']},5,'two_digit_product_display')
    ck({'id':2,'form':'M','c':[1,10,'D'],'o':[2,5,'F'],'letter':'x','answer':[1,25,'F']},1,'mixed_at_s1')
    ck({'id':7,'form':'Q','c':[1,7,'F'],'o':[11,3,'F'],'letter':'x','answer':[3,77,'F']},5,'fraction_answer_bound')
    # Pure decimal result 0.1 / 8 = .0125 cannot be displayed at 2 places.
    ck({'id':8,'form':'Q','c':[1,10,'D'],'o':[8,1,'I'],'letter':'x','answer':[1,80,'D']},5,'decimal_answer_precision')
    ck({'id':0,'form':'M','c':[1,1,'I'],'o':[3,1,'I'],'letter':'x','answer':[3,1,'I']},2,'forbidden_unit_operand')
    # Check normalization across orientation and rational representation.
    _,r=check_problem(base,1);q=copy.deepcopy(base);q.update(form='R',id=3,c=[3,1,'I'],o=[2,1,'I'],letter='a')
    _,s=check_problem(q,1);checks.append({'case':'duplicate_swapped_operands_orientation_letter','pass':r['key']==s['key']})
    q=copy.deepcopy(base);q['c']=[-2,1,'I'];q['o']=[-3,1,'I'];_,s=check_problem(q,1);checks.append({'case':'sign_distinct','pass':r['key']!=s['key']})
    # The set-level validator must reject shortage, duplicates, all fixed-quota changes, not silently normalize.
    e,_,_=check_set({'mode':'practice','series':0,'phase':1,'seed':'test','questions':[base,base]})
    codes={c for c,_ in e};checks.append({'case':'shortage_duplicate_fixed_quota','pass':{'question_count','same_set_duplicate','id_quota','kind_cross_quota','sign_quota','letter_quota'}<=codes})
    return {'tests':len(checks),'passed':sum(x['pass'] for x in checks),'checks':checks}

def main():
    p=argparse.ArgumentParser();p.add_argument('input',nargs='?');p.add_argument('--report');p.add_argument('--partial',action='store_true');p.add_argument('--selftest',action='store_true');p.add_argument('--compare-pools')
    a=p.parse_args()
    if a.compare_pools:
        r=independently_compare_pools(a.compare_pools);ok=not r['errors']
    elif a.selftest:
        r=selftest(); ok=r['passed']==r['tests']
    else:
        if not a.input:p.error('input JSONL required unless --selftest')
        r=validate(a.input,a.partial);ok=r['mandatory_errors']==0
    out=json.dumps(r,ensure_ascii=False,indent=2)
    if a.report:
        with open(a.report,'w',encoding='utf-8') as f:f.write(out+'\n')
        if a.compare_pools:print(f"independent finite-pool comparison {r['passed']}/{r['cells']}, {r['raw_candidates']} raw candidates; {len(r['errors'])} mismatches; {r['seconds']:.3f}s")
        elif a.selftest:print(f"selftest {r['passed']}/{r['tests']}")
        else:print(f"validated {r['total_sets']} sets / {r['total_questions']} questions; {r['mandatory_errors']} mandatory errors; {r['validation_seconds']:.3f}s")
    else:print(out)
    return 0 if ok else 1

if __name__=='__main__':sys.exit(main())
