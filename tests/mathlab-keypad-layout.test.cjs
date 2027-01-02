const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync('mathlab/mathlab.html','utf8');
const grids={
  A:['7','8','9','+','-','=','4','5','6','*','÷','frac','1','2','3','x','y','a','0','(',')','left','right','switch:B'],
  B:['b','c','<','>','spacer','spacer','m','n','<=','>=',':','sqrt','p','q','{','}',',','.','pow2','pow3','π','left','right','switch:A']
};
const exact = {
  'num':['0','1','2','3','4','5','6','7','8','9'],
  'operator':['+','-','*','÷','=','<','>','<=','>=',':',',','.'],
  'variable':['x','y','a','b','c','m','n','p','q','π','pow2','pow3'],
  'paren':['(',')','{','}'],'fraction':['sqrt','frac'],'arrow':['left','right']
};
const decoder=s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>');
for(const [name,expected] of Object.entries(grids)) test('48 approved positions '+name,()=>{
 const page=src.match(new RegExp('<div class="keypad-page" id="keypad'+name+'Page"[^>]*>([\\s\\S]*?)\\n        </div>'))[1];
 const cells=[...page.matchAll(/<div class="([^"]+)"([^>]*)>[\s\S]*?<\/div>/g)];
 const keys=cells.map(([,cl,attr])=>cl==='keypad-spacer'?'spacer':attr.includes('data-pad-switch')?'switch:'+attr.match(/data-pad-switch="([^"]*)"/)[1]:decoder(attr.match(/data-math-key="([^"]*)"/)[1]));
 assert.deepEqual(keys,expected);
 cells.forEach(([,cl,attr],i)=>{
  let k=keys[i]; if(k==='spacer'){assert.equal(attr,' aria-hidden="true"');return;}
  if(k.startsWith('switch:')){assert.equal(cl,'key switch');return;}
  assert.equal(cl,'key '+Object.keys(exact).find(c=>exact[c].includes(k)));
 });
});
test('all nine current material metadata keep prior allowlists and future tokens disabled',()=>{
 const materialFiles=fs.readdirSync('mathlab').filter(f=>/^\d{6}_mathlab\.js$/.test(f));
 assert.equal(materialFiles.length,9);
 const helpers=src.slice(src.indexOf('function normalizeMathInputKey'),src.indexOf('function materialCanEdit'));
 for(const file of materialFiles){
  const material=fs.readFileSync('mathlab/'+file,'utf8');
  const allowedInputKeys=vm.runInNewContext(material.match(/allowedInputKeys:(\[[^\]]*\])/)[1]);
  const context={materialConfig:{allowedInputKeys}};vm.createContext(context);vm.runInContext(helpers,context);
  for(const k of [...grids.A,...grids.B].filter(k=>k!=='spacer'&&!k.startsWith('switch:')))
    assert.equal(context.isMathInputKeyAllowed(k),allowedInputKeys.includes(k),file+':'+k);
  assert.equal(context.isMathInputKeyAllowed('ArrowLeft'),true);
  assert.equal(context.isMathInputKeyAllowed('²'),false);
  assert.equal(context.isMathInputKeyAllowed('³'),false);
 }
});
test('future generic powers use only declared tokens and eligible bases; no judge claim',()=>{
 const helpers=src.slice(src.indexOf('function normalizeMathInputKey'),src.indexOf('function materialCanEdit'));
 const context={materialConfig:{allowedInputKeys:['pow2','pow3']},mathInputState:{path:[0]},list:[],currentMathList(){return this.list}};
 // avoid context receiver ambiguity
 context.currentMathList=()=>context.list;vm.createContext(context);vm.runInContext(helpers,context);
 assert.equal(context.isMathInputKeyAllowed('²'),true);
 assert.equal(context.isMathInputKeyAllowed('³'),true);
 for(const [base,n] of [['3',1],['x',1],['a',1],['(x+1)',5],['+',1],['',0],['x²',2]]){
  context.list=[...base].map(value=>({type:'char',value}));context.mathInputState.path=[n];
  assert.equal(context.canInsertMathPower(),['3','x','a','(x+1)'].includes(base));
 }
});
