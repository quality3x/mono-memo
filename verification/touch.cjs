const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),assert=require('assert')
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0].slice('/mono-memo/'.length)||'index.html'
 if(!/^(index.html|sw.js|manifest.webmanifest|icons\/\w+.png)$/.test(file)){res.writeHead(404);return res.end()}
 res.setHeader('content-type',({'js':'application/javascript','webmanifest':'application/manifest+json','html':'text/html;charset=utf-8','png':'image/png'})[file.split('.').pop()])
 res.end(fs.readFileSync(file))
})
server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
 browser=await chromium.launchPersistentContext('',{executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 const ctx=browser
 ctx.setDefaultTimeout(6500)
 const url='http://127.0.0.1:'+server.address().port+'/mono-memo/'
 let p=await ctx.newPage()
 p.on('pageerror',console.error)
 await p.setViewportSize({width:375,height:800});await p.goto(url)
 await p.uncheck('#firstGuide');await p.click('#start')
 p.once('dialog',d=>d.accept('旅行'))
 await p.click('#addFolder')
 await p.click('#add');await p.fill('#heading','旅先');await p.fill('#editor','地図')
 await p.click('#backEdit');assert.equal(await p.textContent('#editor'),'')
 await p.click('#nextEdit');assert.equal(await p.textContent('#editor'),'地図')
 await p.fill('#tagText','東京 計画');await p.click('#done')
 assert.equal(await p.locator('#tags button').count(),3)
 const cd=await ctx.newCDPSession(p)
 await cd.send('Emulation.setTouchEmulationEnabled',{enabled:true})
 const touch=(type,pos)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pos?[{x:pos.x+12,y:pos.y+12}]:[]})
 await touch('touchStart',await p.locator('article h2').boundingBox())
 await p.waitForSelector('#ghost')
 const dest=await p.locator('[data-folder="旅行"]').boundingBox()
 await touch('touchMove',dest);await touch('touchEnd')
 await p.waitForTimeout(120)
 
 assert.equal(await p.evaluate(()=>notes[0].folder),'旅行')
 await p.click('#undo');assert(!await p.evaluate(()=>notes[0].folder))
 await p.click('#redo');assert.equal(await p.evaluate(()=>notes[0].folder),'旅行')
 await p.click('#add');await p.fill('#heading','旅費');await p.click('#done')
 await p.click('#multi');await p.click('#bulk button')
 await p.selectOption('#bulk select','旅行')
 await p.click('[data-folder="旅行"]')
 assert.equal(await p.locator('article').count(),2)
 await p.click('#multi');await p.click('#bulk button');await p.getByText('ゴミ箱へ',{exact:true}).first().click()
 assert.equal(await p.locator('article').count(),0)
 await p.click('#undo');assert.equal(await p.locator('article').count(),2)
 await p.click('#settings');await p.selectOption('#appearance','dark')
 await p.reload()
 assert(await p.evaluate(()=>document.body.classList.contains('night')))
 assert(await p.evaluate(()=>{prefs.lastBackup=0;reminder();return !$('#notice').hidden&&checkBackup(snapshot()).notes.length===2}))
 await p.click('#later');assert(await p.isHidden('#notice'))
 console.log('features passed')
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
})
