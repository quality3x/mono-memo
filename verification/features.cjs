const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
for(const month of [1,2,3,11,12]){
const p=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html')}));
await p.addInitScript(month=>{const D=Date;window.Date=class extends D{constructor(...a){super(...(a.length?a:[2028,month-1,15]))}static now(){return new D(2028,month-1,15).getTime()}}},month);
await p.goto('http://localhost');await p.uncheck('#firstGuide');await p.click('#start');
await p.evaluate(()=>{prefs.snowPack=false;prefs.winter=false;persist()});
await p.click('#settings');await p.click('#season summary');
const winter=[12,1,2].includes(month);assert.equal(await p.isVisible('#claim'),winter);
if(winter){await p.click('#claim');assert(await p.evaluate(()=>prefs.snowPack&&!prefs.winter));await p.reload();assert(await p.evaluate(()=>prefs.snowPack));}
else{await p.evaluate(()=>receive());assert(!await p.evaluate(()=>prefs.snowPack));}
// Existing user's ownership must survive regardless of month.
await p.evaluate(()=>{const old=JSON.parse(localStorage.getItem('mono.preferences'));old.snowPack=true;delete old.uiSize;localStorage.setItem('mono.preferences',JSON.stringify(old))});await p.reload();
assert(await p.evaluate(()=>prefs.snowPack&&prefs.uiSize==='14'));
await p.click('#add');await p.fill('#heading','テスト');await p.locator('#insertMenu').evaluate(e=>e.open=true);await p.click('#mark');assert.equal(await p.locator('#palette button[title="モノの昼寝"]').count(),1);assert(await p.locator('#palette b').allTextContents().then(a=>a.some(x=>x.includes('雪あそび'))));
await p.locator('#palette button').first().click();await p.locator('#insertMenu').evaluate(e=>e.open=true);await p.click('#insert');await p.locator('#palette button[title="旅のかばん"]').click();await p.click('#done');
assert(await p.evaluate(()=>notes[0].parts.some(x=>x===60)));
const snap=await p.evaluate(()=>JSON.stringify(snapshot()));
await p.evaluate(()=>{prefs.snowPack=false;persist()});
await p.click('#settings');await p.click('#backup summary');p.once('dialog',d=>d.accept());await p.locator('#file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(snap)});await p.waitForFunction(()=>typeof prefs!=="undefined"&&prefs.snowPack&&notes[0]?.parts?.includes(60));
assert(await p.evaluate(()=>prefs.snowPack&&notes[0].parts.includes(60)));
assert(await p.evaluate(()=>{for(let y=2026;y<2030;y++)for(let m=0;m<12;m++)if(inSeason(seasonalSeries[0],new Date(y,m,15))!==[0,1,11].includes(m))return false;return true}));
assert(await p.evaluate(()=>{const old=snapshot();old.preferences={...prefs,snowPack:false};replaceData(checkBackup(old));return JSON.parse(localStorage.getItem('mono.preferences')).snowPack}));
await p.evaluate(()=>{prefs.snowPack=false;prefs.winter=false;notes=[{t:'既存の絵柄',b:names[46],parts:[46],i:46,p:false,time:Date.now()}];save();persist()});
await p.click('#add');await p.click('#closeBtn');
assert.equal(await p.locator('article img[data-id="46"]').count(),1);
assert.equal(errors.length,0,errors.join('\n'));await p.close();
}
const p=await browser.newPage({viewport:{width:1440,height:1000}});await p.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html')}));await p.goto('http://localhost');await p.uncheck('#firstGuide');await p.click('#start');
await p.evaluate(()=>{notes=[{t:'旅の計画',b:'遠い場所へ。'.repeat(100)+'猫を探そう',p:false,time:Date.now(),tags:['旅']}];save();render()});await p.fill('#query','猫');await p.waitForTimeout(200);assert.equal(await p.textContent('article mark'),'猫');await p.click('article');assert(await p.evaluate(()=>CSS.highlights.get('search-result').size===1));assert(await p.locator('dialog.desktopEditor').isVisible());await p.screenshot({path:'/tmp/editor191.png'});await p.fill('#editor','猫の思い出');await p.click('#done');assert.equal(await p.evaluate(()=>notes[0].b),'猫の思い出');await p.fill('#query','');await p.waitForTimeout(200);assert.equal(await p.locator('article mark').count(),0);
await p.click('#settings');assert.equal(await p.locator('#appearance').evaluate(e=>e.closest('details').id),'layoutSettings');assert.equal(await p.locator('#remind').evaluate(e=>e.closest('details').id),'backup');await p.selectOption('#appearance','dark');await p.selectOption('#accent','yellow');await p.selectOption('#uiSize','18');await p.click('#season summary');await p.screenshot({path:'/tmp/settings191.png'});
for(const width of [375,768,1440]){await p.setViewportSize({width,height:1000});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow ${width}`);}
console.log('season periods, recurring years, legacy ownership, backup file restore, 10 new art IDs, search highlight, desktop editor, settings, responsive layouts: PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
