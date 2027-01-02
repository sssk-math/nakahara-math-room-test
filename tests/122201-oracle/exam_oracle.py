"""Independent AST and domain validator for actual exam sets."""
from independent_oracle import *
from math import gcd
import json
def ast(node,v=F(1)):
    k=node['kind']
    if k=='integer': return F(node['digits'])
    if k=='decimal': return F(node['whole']+'.'+node['fractional'])
    if k=='variable':return v
    if k=='unary':return ast(node['child'],v)*(-1 if node['op']=='-' else 1)
    if k=='group':return ast(node['child'],v)
    if k=='fraction':return ast(node['numerator'],v)/ast(node['denominator'],v)
    a,b=ast(node['left'],v),ast(node['right'],v)
    return a*b if node['op']=='*' else a/b if node['op']=='/' else a+b if node['op']=='+' else a-b
def find(node,kind):
    if node['kind']==kind:return [node]
    return [x for name in ['left','right','child','numerator','denominator'] if name in node for x in find(node[name],kind)]
def numtype(node):
    return 'F' if find(node,'fraction') else 'D' if find(node,'decimal') else 'I'
def final_type(z,ct,ot):
    if z.denominator==1:return 'I'
    if 'F' in (ct,ot) or ct==ot=='I':return 'F'
    d=z.denominator
    while not d%2:d//=2
    while not d%5:d//=5
    return 'D' if d==1 else 'F'
def load():
    fails=[];counts=Counter();failcounts=Counter();stats=defaultdict(Counter);prev={}
    def ck(name,valid,x):
        counts[name]+=1
        if not valid:
            failcounts[name]+=1
            if len(fails)<80:fails.append((name,x))
    for line in (P/'exam-actual.ndjson').open():
        row=json.loads(line);ph=row['phase'];i=row['i'];qs=row['questions'];j=['early','middle','late'].index(ph);S=[0,2,4][j]
        expected={'forms':[[2,2,4],[1,2,3],[1,1,4]][j],'c':[[3,3,2],[2,3,1],[1,4,1]][j],'o':[[4,3,1],[2,3,1],[2,3,1]][j],'sign':[[2,2,2,2],[1,1,2,2],[0,1,2,3]][j],'mixed':[0,1,1][j]}
        forms=[];ctypes=[];otypes=[];signs=[];mixed=0;keys=set();fract=0;need_reduce=0
        ck('count',len(qs)==[8,6,6][j],(ph,i,len(qs)))
        for k,q in enumerate(qs,1):
            x=q['expression'];l,r=x['left'],x['right'];div=x['op']=='/';left=bool(find(l,'variable'));right=bool(find(r,'variable'))
            cf,ot=(l,r) if left else (r,l);c=ast(cf);o=ast(ot);z=ast(x);cT=numtype(cf);oT=numtype(ot)
            orient=2 if div else 0 if left else 1;forms.append(orient);ctypes.append('IFD'.index(cT));otypes.append('IFD'.index(oT));signs.append((0 if c>0 else 2)+(0 if o>0 else 1))
            mixed+=int(set((cT,oT))=={'F','D'});stats[ph]['questions']+=1
            detail=(ph,i,k,row['labels'][k-1])
            ck('ast_math',q['answer']['coefficient']==[z.numerator,z.denominator] and q['answer']['constant']==[0,1] and ast(x,F(7))==7*z and left!=right and (not div or left),detail)
            ck('problem_number_ID',q['number']==k and q['id']==str(orient*3+'IFD'.index(cT)),detail)
            ck('variable',len(find(x,'variable'))==1 and q['variable'] in ('x' if j==0 else 'xayb'),detail)
            ck('nonzero_and_unit',c!=0 and o not in (-1,0,1) and (j==0 or abs(c)!=1),detail)
            k2=(x['op'],c,o) if div else (x['op'],*sorted([c,o]));ck('no_dup',k2 not in keys,detail);keys.add(k2)
            c,o,z=map(abs,(c,o,z));f=final_type(z,cT,oT)
            ck('formal_answer_range',z<=[29,39,49,69,99][S] if f=='I' else z.numerator<=[19,29,39,49,59][S] and z.denominator<=[19,29,39,49,59][S] if f=='F' else z*100<=[499,999,1499,1999,2499][S] and (z*100).denominator==1,detail)
            for t,w,isC,n in [(cT,c,True,cf),(oT,o,False,ot)]:
                if t=='F':
                    nf=find(n,'fraction')[0];num=ast(nf['numerator']);den=ast(nf['denominator'])
                    ck('reduced_fraction',num>0 and 2<=den<=9 and gcd(num.numerator,den.numerator)==1 and num<=[9,9,19,29,39][S],detail)
                elif t=='I':
                    ck('integer_range',w.denominator==1 and 1<=w<=([9,19,29,39,49][S] if isC else 9 if div else [9,9,9,19,19][S]),detail)
                else:
                    ck('decimal_range',w<=F([9,14,19,24,29][S],10) and w.denominator!=1 and (w*10).denominator==1,detail)
            # Later approved specific decimal limits apply all exam sections.
            if 'D' in (cT,oT) and 'F' not in (cT,oT):
                cRaw=c*10 if cT=='D' else c;oRaw=o*10 if oT=='D' else o
                if not div:ck('later_decimal_limits',cRaw<=20 and oRaw<=20,detail)
                elif oT=='D':ck('later_decimal_limits',c*10<=100 and o*10<=20,detail)
                else:ck('later_decimal_limits',cRaw<=100 and 2<=o<=9,detail)
            if 'F' in (cT,oT):
                fract+=1
                second=1/o if div else o
                need_reduce+=int(gcd(c.numerator*second.numerator,c.denominator*second.denominator)>1)
                ck('fraction_two_digit_load',not (min(c.numerator,second.numerator)>=10 or min(c.denominator,second.denominator)>=10),detail)
        ck('forms', [forms.count(k) for k in range(3)]==expected['forms'],(ph,i,forms))
        ck('coeff_types',[ctypes.count(k) for k in range(3)]==expected['c'],(ph,i,ctypes))
        ck('partner_types',[otypes.count(k) for k in range(3)]==expected['o'],(ph,i,otypes))
        ck('sign_distribution',[signs.count(k) for k in range(4)]==expected['sign'],(ph,i,signs))
        ck('mixed_count',mixed==expected['mixed'],(ph,i,mixed))
        if j==0:ck('early_multiplication_first',forms[:4].count(2)==0 and forms[4:].count(2)==4,(ph,i,forms))
        stats[ph]['sets']+=1;stats[ph]['repeat_overlap']+=len(keys&prev.get(ph,set()));stats[ph]['fraction_questions']+=fract;stats[ph]['reduction_questions']+=need_reduce;prev[ph]=keys
    report={'counts':counts,'failcounts':failcounts,'fails':fails,'stats':{k:dict(v) for k,v in stats.items()}}
    (P/'exam-oracle.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))
    return bool(failcounts)
if __name__=='__main__':sys.exit(load())
