from exam_oracle import *
def frac(z):
    return f'({abs(z.numerator)})/({z.denominator})'
def mon(z,v,typ):
    minus='-' if z<0 else '';a=abs(z)
    if a==1 and typ=='I':return minus+v
    return minus+(str(a.numerator) if typ=='I' else frac(a) if typ=='F' else dec(a))+v
def dec(z):
    x=abs(z)*100
    assert x.denominator==1
    x=x.numerator
    return str(x//100)+'.'+f'{x%100:02d}'.rstrip('0')
def signed_coeff(z,typ):return ('-' if z<0 else '')+(str(abs(z.numerator)) if typ=='I' else frac(z) if typ=='F' else dec(z))
def wrap_side(z,v,t): 
    s=mon(z,v,t) if v else signed_coeff(z,t)
    return '('+s+')' if z<0 else s
def source_case(q):
    x=q['expression'];l,r=x['left'],x['right'];op=x['op'];div=op=='/';left=bool(find(l,'variable'))
    L,R=ast(l),ast(r);lt,rt=numtype(l),numtype(r);v=q['variable'];z=ast(x);sgn='-' if z<0 else ''
    finals=[mon(z,v,final_type(z,lt,rt))]
    if final_type(z,lt,rt)=='D':finals.append(mon(z,v,'F'))
    bad=[('+'+f,'leading_plus') for f in finals]+[(f+'+0','redundant_zero') for f in finals]+[(f+'×1','redundant_unit') for f in finals]+[('('+f+')','unnecessary_group') for f in finals]+[(f.replace(v,'c'),'wrong_variable') for f in finals]
    if abs(z)==1:bad.append((sgn+'1'+v,'explicit_unit'))
    if z.denominator>1:
        bad.append((sgn+f'({abs(z.numerator)*101})/({z.denominator*101})'+v,'arbitrary_extension'))
    if final_type(z,lt,rt)=='D':bad.append((finals[0][:-1]+'0'+v,'trailing_zero'))
    good=[(f,'final','correct') for f in finals]
    def scalar(a,t):return signed_coeff(abs(a),t)
    # Direct ordinary sign separation, integer/decimal (not fraction).
    if 'F' not in (lt,rt):
        ordinary=sgn+'('+scalar(L,lt)+('÷' if div else '×')+scalar(R,rt)+')'+v
        good.append((ordinary,'sign_separation','intermediate'))
        if L<0 and R<0:good.append(('+'+ordinary,'double_negative_plus','intermediate'))
        if L>0 and R>0:bad.append(('+'+ordinary,'positive_plus'))
        if div:
            bad.append((f'({abs(L.numerator)})/(-{abs(R.numerator)})'+v,'negative_denominator')) if lt==rt=='I' and L*R<0 else None
        if lt==rt=='I' and div:
            bad.append((wrap_side(L,v,'I')+'×'+wrap_side(1/R,'','F'),'integer_div_reciprocal'))
        if not div and 'D' in (lt,rt):
            # individual decimal-to-fraction conversion precedes combined fraction path
            Lr=lt if lt!='D' else 'F';Rr=rt if rt!='D' else 'F'
            converted=wrap_side(L,v if left else '',Lr)+'×'+wrap_side(R,'' if left else v,Rr)
            good.append((converted,'decimal_individual_fractionization','intermediate'))
    # The latest sign convention forbids a negative denominator on a rational final.
    for f in finals:
        if z<0 and z.denominator>1:
            bad.append((f'({abs(z.numerator)})/(-{z.denominator})'+v,'negative_denominator'))
    return good,bad
if __name__=='__main__':
    out=[]
    sampled=Counter()
    for line in (P/'exam-actual.ndjson').open():
        row=json.loads(line);ph=row['phase']
        if sampled[ph]>=250:continue
        sampled[ph]+=1
        for q in row['questions']:
            good,bad=source_case(q)
            out.append({'q':q,'phase':ph,'good':good,'bad':list(dict.fromkeys(bad)),'source':row['labels'][q['number']-1]})
    (P/'exam-vectors.json').write_text(json.dumps(out,ensure_ascii=False))
    print('exam questions sampled',len(out),'positive',sum(len(x['good']) for x in out),'negative',sum(len(x['bad']) for x in out))
