"""Verify both sets of non-version HTML diff hunks are preserved byte-for-byte.
Run with full git history from the integrated candidate; never mutate source.
"""
import subprocess, hashlib, json, pathlib, re, os

OLD_MAIN='2ce675489a2a4596fd88e09106d3f61b0160d28d'
NEW_MAIN='f74b0de409b23cdf3a380265b0769264f1f7e133'
APPROVED='1f8fcf6952be528f0d63313299917447d2056919'
FILE='mathlab/mathlab.html'

def git(*args):
    return subprocess.check_output(['git',*args],text=True)
def nonversion_deltas(old,new):
    # Context-free diff hunks contain exact changed lines. Ignore only the
    # explicitly resolved meta version hunk, not any rendering/test diff.
    diff=git('diff','--unified=0',old,new,'--',FILE)
    hunks=[]
    for h in re.split(r'^@@[^\n]*\n',diff,flags=re.M)[1:]:
        lines=tuple(l for l in h.splitlines() if l.startswith(('+','-')))
        if len(lines)==2 and all('meta name="mathlab-version"' in l for l in lines):
            continue
        hunks.append(lines)
    return hunks
phase=nonversion_deltas(OLD_MAIN,APPROVED)
merged_phase=nonversion_deltas(NEW_MAIN,'HEAD')
main=nonversion_deltas(OLD_MAIN,NEW_MAIN)
merged_main=nonversion_deltas(APPROVED,'HEAD')
assert phase==merged_phase,(phase,merged_phase)
assert main==merged_main,(main,merged_main)
assert git('rev-parse',f'{APPROVED}:mathlab/112204_mathlab.js').strip()==git('rev-parse','HEAD:mathlab/112204_mathlab.js').strip()
assert set(git('diff','--name-only',NEW_MAIN,'HEAD','--','mathlab/').splitlines())=={'mathlab/112204_mathlab.js',FILE}
assert '<meta name="mathlab-version" content="5.58">' in pathlib.Path(FILE).read_text()
out=pathlib.Path(os.environ.get('MATHLAB_ARTIFACT_DIR','report'));out.mkdir(parents=True,exist_ok=True)
report={'main':NEW_MAIN,'priorPhaseCandidate':APPROVED,'oldMain':OLD_MAIN,'candidate':git('rev-parse','HEAD').strip(),'phaseHunks':len(phase),'mainHunks':len(main),'phaseDiffExact':True,'mainDiffExact':True,'mainHunkSha256':hashlib.sha256(json.dumps(main,ensure_ascii=False).encode()).hexdigest(),'phaseHunkSha256':hashlib.sha256(json.dumps(phase,ensure_ascii=False).encode()).hexdigest(),'productChangedFiles':['mathlab/112204_mathlab.js',FILE],'HTMLBlob':git('rev-parse',f'HEAD:{FILE}').strip(),'materialBlob':git('rev-parse','HEAD:mathlab/112204_mathlab.js').strip(),'status':'PASS'}
(out/'integration-preservation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
