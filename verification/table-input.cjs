const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const ctx=await browser.newContext({permissions:['clipboard-read','clipboard-write']});const page=await ctx.newPage();
 await page.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html')}));
 await page.goto('http://localhost');await page.uncheck('#firstGuide');await page.click('#start');await page.click('#add');
 if(await page.locator('#insertMenu').count())await page.click('#insertMenu summary');
 page.once('dialog',d=>d.accept('2×2'));await page.locator('#insertMenu').evaluate(e=>e.open=true);await page.click('#addTable');
 const cells=page.locator('#editor td input');await cells.first().focus();
 await page.evaluate(()=>navigator.clipboard.writeText('出発予定'));await page.keyboard.press('Control+v');
 assert.equal(await cells.first().inputValue(),'出発予定');
 await cells.nth(1).focus();const cdp=await ctx.newCDPSession(page);
 await cdp.send('Input.imeSetComposition',{text:'とうきょう',selectionStart:5,selectionEnd:5});
 await cdp.send('Input.insertText',{text:'東京'});await page.click('#done');await page.reload();await page.click('article');
 assert.deepEqual(await cells.evaluateAll(es=>es.map(e=>e.value)),['出発予定','東京','','']);console.log('Japanese clipboard + IME commit survived Done and reload');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
