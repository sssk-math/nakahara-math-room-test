const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),exe=process.env.CHROMIUM_PATH;
const cases=[];
async function main(){
 const server=http.createServer((req,res)=>{let f=path.join(root,new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':'application/octet-stream');res.end(fs.readFileSync(f));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({...(exe?{executablePath:exe}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const keys=['mathlab_number','mathlab_nickname','mathlab_handedness'];
 async function init(seed={},opt={}){
   const ctx=await browser.newContext({viewport:{width:960,height:640}});
   await ctx.addInitScript(({seed,opt})=>{
      if(opt.noIDB)Object.defineProperty(window,'indexedDB',{value:undefined,configurable:true});
      if(sessionStorage.getItem('platform-seeded')!=='yes'){
         for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('platform-seeded','yes');
      }
      window.writes=[];const old=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage){window.writes.push([k,v]);if(window.rejectKey===k)throw new DOMException('test quota','QuotaExceededError');}return old.call(this,k,v);};
   },{seed,opt});
   const page=await ctx.newPage();page.on('pageerror',e=>console.error('pageerror',e.message));await page.goto(url);return {ctx,page};
 }
 const values=page=>page.evaluate(ks=>Object.fromEntries(ks.map(k=>[k,localStorage.getItem(k)])),keys);
 const writes=page=>page.evaluate(()=>window.writes);
 const register=async(page,id,name)=>{await page.locator('#studentNo').fill(id);if(id!=='9999')await page.locator('#nickname').fill(name);await page.locator('#regForm button[type=submit]').click();};
 const settings=async(page)=>{await page.locator('#settings').click();await page.locator('#settingsScreen').waitFor({state:'visible'});};
 const save=page=>page.locator('#settingsForm button[type=submit]').click();
 const test=async(name,fn)=>{try{await fn();cases.push({name,ok:true});console.log('PASS',name);}catch(e){cases.push({name,ok:false,error:e.message});console.error('FAIL',name,e.message);}};
 try{
  await test('登録の2キー・ID最後、先生固定名、保存成功後だけ遷移',async()=>{const {ctx,page}=await init();try{await register(page,'9999','x');await page.locator('#registration').waitFor({state:'hidden'});assert.deepEqual(await values(page),{'mathlab_number':'9999','mathlab_nickname':'MathLAB MASTER','mathlab_handedness':null});assert.deepEqual((await writes(page)).map(x=>x[0]),['mathlab_nickname','mathlab_number']);}finally{await ctx.close();}});
  await test('設定の名前・利き手・ID変更、未変更キー書込なし',async()=>{const {ctx,page}=await init({'mathlab_number':'1234','mathlab_nickname':'old','mathlab_handedness':'right'});try{await settings(page);await page.locator('#settingsNickname').fill('new');await page.locator('#leftHand').click();await save(page);await page.locator('#settingsScreen').waitFor({state:'hidden'});assert.deepEqual(await values(page),{'mathlab_number':'1234','mathlab_nickname':'new','mathlab_handedness':'left'});assert.deepEqual((await writes(page)).map(x=>x[0]),['mathlab_nickname','mathlab_handedness']);await settings(page);await page.locator('#settingsStudentNoDisplay').click();await page.locator('#memberIdConfirm').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>document.activeElement.id),'memberIdConfirmCancel');await page.locator('#memberIdConfirmAccept').click();await page.locator('#settingsStudentNo').fill('9999');await save(page);await page.locator('#settingsScreen').waitFor({state:'hidden'});assert.equal((await values(page)).mathlab_number,'9999');assert.equal((await values(page)).mathlab_nickname,'MathLAB MASTER');}finally{await ctx.close();}});
  await test('IDB非対応：未登録保存なし、遷移なし',async()=>{const {ctx,page}=await init({}, {noIDB:true});try{await register(page,'1234','new');await page.locator('#error').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('error').textContent.includes('保存できません'));assert.equal(await page.locator('#registration').isVisible(),true);assert.equal((await writes(page)).length,0);}finally{await ctx.close();}});
  await test('他タブ競合：設定保存拒否、他タブ閉鎖後開き直しで手動保存',async()=>{const {ctx,page}=await init({'mathlab_number':'1234','mathlab_nickname':'old','mathlab_handedness':'right'});try{await settings(page);const other=await ctx.newPage();await other.goto(url);await page.waitForTimeout(400);await page.locator('#settingsNickname').fill('new');await save(page);await page.waitForFunction(()=>document.getElementById('settingsError').textContent.includes('保存できません'));assert.equal(await page.locator('#settingsScreen').isVisible(),true);assert.equal((await writes(page)).length,0);await other.close();await page.locator('#settingsCancel').click();await settings(page);await page.locator('#settingsNickname').fill('new');await save(page);await page.locator('#settingsScreen').waitFor({state:'hidden'});assert.equal((await values(page)).mathlab_nickname,'new');}finally{await ctx.close();}});
  await test('2キー目以降の失敗：部分結果保護・自動rollbackなし・画面維持',async()=>{const {ctx,page}=await init({'mathlab_number':'1234','mathlab_nickname':'old','mathlab_handedness':'right'});try{await settings(page);await page.locator('#settingsNickname').fill('new');await page.locator('#leftHand').click();await page.evaluate(()=>{window.rejectKey='mathlab_handedness'});await save(page);await page.waitForFunction(()=>document.getElementById('settingsError').textContent.includes('一部または全部'));assert.equal(await page.locator('#settingsScreen').isVisible(),true);assert.deepEqual(await values(page),{'mathlab_number':'1234','mathlab_nickname':'new','mathlab_handedness':'right'});assert.deepEqual((await writes(page)).map(x=>x[0]),['mathlab_nickname','mathlab_handedness']);}finally{await ctx.close();}});
  await test('コレクション閲覧・旧記録：書込なし、raw完全維持',async()=>{const old='{"round":{"currentRound":null},"customUnknown":{"a":1}}';const {ctx,page}=await init({'mathlab_number':'9999','mathlab_nickname':'MathLAB MASTER','mathlab_test_112101':old});try{await page.locator('#collectionEntry').click();await page.locator('#collectionView').waitFor({state:'visible'});const row=page.locator('#collectionList button').first();if(await row.count())await row.click();await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>localStorage.getItem('mathlab_test_112101')),old);assert.equal((await writes(page)).length,0);}finally{await ctx.close();}});
 }finally{await browser.close();server.close();}
 fs.writeFileSync(path.resolve(process.cwd(),'stage10-storage-profile.json'),JSON.stringify({cases},null,2));if(cases.some(c=>!c.ok))process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1});
