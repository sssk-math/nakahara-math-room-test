"""Prove the exact historical merge plus explicitly authorized fix/phase
NEW RECORD compatibility are the only product changes. No source mutation."""
import subprocess, hashlib, json, pathlib, re, os

OLD_MAIN='2ce675489a2a4596fd88e09106d3f61b0160d28d'
BASE_MAIN='f74b0de409b23cdf3a380265b0769264f1f7e133'
NEW_MAIN='318449d23a9960e441cab2d9074a01dd91da807a'
APPROVED='1f8fcf6952be528f0d63313299917447d2056919'
PRIOR='9f216b92fd37a1f76195c557e2e7fb4e7d99ff91'
FILE='mathlab/mathlab.html'

def git(*args):
    return subprocess.check_output(['git',*args],text=True)
def read(ref):
    return git('show',f'{ref}:{FILE}')
def span(s,start,end):
    a=s.index(start);b=s.index(end,a+len(start));return s[a:b]
def nonversion_deltas(old,new):
    diff=git('diff','--unified=0',old,new,'--',FILE)
    hunks=[]
    for h in re.split(r'^@@[^\n]*\n',diff,flags=re.M)[1:]:
        lines=tuple(l for l in h.splitlines() if l.startswith(('+','-')))
        if len(lines)==2 and all('meta name="mathlab-version"' in l for l in lines):
            continue
        hunks.append(lines)
    return hunks

# Historical merge proof remains unchanged, pinned to its exact tree.
phase=nonversion_deltas(OLD_MAIN,APPROVED)
merged_phase=nonversion_deltas(BASE_MAIN,PRIOR)
main=nonversion_deltas(OLD_MAIN,BASE_MAIN)
merged_main=nonversion_deltas(APPROVED,PRIOR)
assert phase==merged_phase,(phase,merged_phase)
assert main==merged_main,(main,merged_main)

prior=read(PRIOR); main_latest=read(NEW_MAIN); current=read('HEAD')
assert current==pathlib.Path(FILE).read_text()
assert '<meta name="mathlab-version" content="5.64">' in current
# Exact teacher-authorized layout-only revision relative to accepted CI candidate.
layout_base=read('35712063238bc9481fffbbd917f635e6a26404a2')
layout_expected=layout_base.replace('<meta name="mathlab-version" content="5.63">','<meta name="mathlab-version" content="5.64">',1).replace('grid-template-rows: 98px 340px 90px;','grid-template-rows: 120px 318px 90px;',1).replace('#practiceScreen .question-formula-box {\nheight: 68px;','#practiceScreen .question-formula-box {\nheight: 90px;',1)
assert current==layout_expected,'unexpected change outside authorized layout/version'
assert 'grid-template-rows: 120px 318px 90px;' in current
assert '#practiceScreen .answer-input {\n  height: 90px;' in current
# Normalize only the authorized CSS delta for the historical merge proof.
current=current.replace('grid-template-rows: 120px 318px 90px;','grid-template-rows: 98px 340px 90px;',1).replace('#practiceScreen .question-formula-box {\nheight: 90px;','#practiceScreen .question-formula-box {\nheight: 68px;',1)
# Latest main NEW RECORD helper and entire result dialog preserved exactly.
new_records=span(main_latest,'function examNewRecords(','function examFinish(')
new_dialog=span(main_latest,'function examShowResult(','function renderExamReviewQuestion(')
assert span(current,'function examNewRecords(','function examFinish(')==new_records
assert span(current,'function examShowResult(','function renderExamReviewQuestion(')==new_dialog
# Confirm exact authorized notebook region only, and immutable rendering
# functions added in earlier main (question/answer size, tenth formatting).
old_notebook=span(prior,'function setNotebookMath(','function renderDerivationNotebook(')
new_notebook=span(current,'const notebookMathSources=new WeakMap();','function renderDerivationNotebook(')
assert 'height=(row.classList.contains(\'fraction-row\')?54:27)+\'px\'' in new_notebook
assert "function notebookFontBase(row){return row.classList.contains('review-answer-item')?18:20;}" in new_notebook
assert 'renderFittedNotebookMath' in new_notebook and 'notebookMathExtent' in new_notebook
assert span(current,'function appendNotebookCalculationRow(','// Keep the ruled notebook')==span(prior,'function appendNotebookCalculationRow(','function measureNotebookRows(')
for start,end in [('function renderQuestionFormula(','function renderMaterialQuestion('),('function fitAnswerMath(','let mathInputTypesetTargets='),('function examFormatTime(','function examFormatTimerDisplay(')]:
    assert span(current,start,end)==span(prior,start,end)==span(main_latest,start,end),start

# Remove exactly the approved notebook region, latest main NEW RECORD UI,
# and its narrowly scoped phase comparator. The remaining product must be
# byte-identical to the prior integrated candidate.
normalized=current.replace('<meta name="mathlab-version" content="5.64">','<meta name="mathlab-version" content="5.58">',1).replace(new_notebook,old_notebook,1).replace(new_records,'',1).replace(new_dialog,span(prior,'function examShowResult(','function renderExamReviewQuestion('),1)
phase_line=" const recordComparison=splitBestTime?{...old,bestTime:phaseBestTime(old,examRuntime.examPhase)}:old;\n const newRecords=examNewRecords(resultType,elapsedTime,streak,recordComparison);\n"
assert normalized.count(phase_line)==1
normalized=normalized.replace(phase_line,'',1)
needle='consecutiveCorrectCount:streak,...newRecords});'
assert normalized.count(needle)==1
normalized=normalized.replace(needle,'consecutiveCorrectCount:streak});',1)
assert normalized==prior,'unexpected product change outside explicitly approved ranges'

# Check latest main's changes since verified base; exactly helper and result
# display plus the callsite and version. The helper and dialog already match
# byte-for-byte; the callsite is verified above against prior and the
# phase-specific comparator, so no unapproved main changes are discarded.
latest_changes=nonversion_deltas(BASE_MAIN,NEW_MAIN)
assert len(latest_changes)==6, len(latest_changes)
assert git('rev-parse',f'{APPROVED}:mathlab/112204_mathlab.js').strip()==git('rev-parse','HEAD:mathlab/112204_mathlab.js').strip()
assert set(git('diff','--name-only',NEW_MAIN,'HEAD','--','mathlab/').splitlines())=={'mathlab/112204_mathlab.js',FILE}
subprocess.run(['git','merge-base','--is-ancestor',NEW_MAIN,'HEAD'],check=True)
out=pathlib.Path(os.environ.get('MATHLAB_ARTIFACT_DIR','report'));out.mkdir(parents=True,exist_ok=True)
report={'main':NEW_MAIN,'priorMain':BASE_MAIN,'priorPhaseCandidate':APPROVED,'priorIntegration':PRIOR,'oldMain':OLD_MAIN,'candidate':git('rev-parse','HEAD').strip(),'phaseHunks':len(phase),'priorMainHunks':len(main),'latestMainHunks':len(latest_changes),'priorPhaseDiffExact':True,'priorMainDiffExact':True,'latestMainNewRecordsHelperExact':True,'latestMainResultDialogExact':True,'questionAnswerResizeAndTenthsExact':True,'phaseRecordComparatorOnly':True,'approvedNotebookRegionOnly':True,'authorizedLayoutOnly':True,'allOtherCodeByteIdentical':True,'productChangedFiles':['mathlab/112204_mathlab.js',FILE],'HTMLBlob':git('rev-parse',f'HEAD:{FILE}').strip(),'materialBlob':git('rev-parse','HEAD:mathlab/112204_mathlab.js').strip(),'status':'PASS'}
(out/'integration-preservation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
