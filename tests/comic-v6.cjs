const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.BASE_URL||'http://127.0.0.1:9000';await page.goto(base+'/jardim.html#quadrinhos');
 const click=s=>page.locator(s).click();const canvas=page.locator('#comic-canvas');
 await page.waitForFunction(()=>!document.getElementById('comic-download').disabled);
 assert.equal(await page.locator('#comic-source').evaluate(e=>e.naturalWidth),1254);
 assert.equal(await page.locator('[data-comic-view]').count(),5);
 assert.match(await page.locator('#comic-scene-title').innerText(),/descoberta/);
 const sample=await canvas.evaluate(e=>{const c=e.getContext('2d');for(let y=160;y<740;y+=50)for(let x=160;x<740;x+=50){const p=c.getImageData(x,y,1,1).data;if(p[0]>245&&p[1]>245&&p[2]>245)return {x,y}}return null});
 assert(sample,'região branca no quadrinho');
 const pixel=()=>canvas.evaluate((e,p)=>Array.from(e.getContext('2d').getImageData(p.x,p.y,1,1).data),sample);
 const original=await pixel();await canvas.scrollIntoViewIfNeeded();let rect=await canvas.boundingBox();
 const atSample=()=>page.mouse.click(rect.x+rect.width*sample.x/900,rect.y+rect.height*sample.y/900);
 await page.locator('#comic-custom').fill('#ff0055');await click('[data-comic-tool="pen"]');await canvas.scrollIntoViewIfNeeded();rect=await canvas.boundingBox();await atSample();assert.notDeepEqual(await pixel(),original,'caneta pinta');
 await click('[data-comic-view="1"]');assert.match(await page.locator('#comic-scene-title').innerText(),/cores/);await click('[data-comic-view="0"]');assert.notDeepEqual(await pixel(),original,'pintura preservada ao trocar cena');
 await click('[data-comic-tool="eraser"]');await canvas.scrollIntoViewIfNeeded();rect=await canvas.boundingBox();await atSample();assert.deepEqual(await pixel(),original,'borracha preserva traço original');
 await click('#comic-undo');assert.notDeepEqual(await pixel(),original,'desfazer borracha');await click('#comic-undo');assert.deepEqual(await pixel(),original,'desfazer caneta');
 await click('[data-comic-tool="bucket"]');await page.locator('#comic-custom').fill('#35bb86');await canvas.scrollIntoViewIfNeeded();rect=await canvas.boundingBox();await atSample();assert.notDeepEqual(await pixel(),original,'preencher região do desenho');await click('#comic-undo');assert.deepEqual(await pixel(),original,'desfazer preenchimento');
 await click('[data-comic-tool="pen"]');await canvas.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');assert(!(await page.locator('#comic-undo').isDisabled()));
 await click('[data-comic-view="all"]');assert.match(await page.locator('#comic-scene-title').innerText(),/história completa/);
 const [download]=await Promise.all([page.waitForEvent('download'),click('#comic-download')]);assert.equal(download.suggestedFilename(),'lili-e-a-flor-sem-cor-minha-historia.png');assert.equal(await download.failure(),null);
 await page.evaluate(()=>{window.print=()=>{window.__comicPrinted=Boolean(document.querySelector('#comic-print-sheet img'));};});await click('#comic-print');await page.waitForFunction(()=>window.__comicPrinted===true);
 await click('#comic-reset');assert(await page.locator('#comic-confirm').isVisible());await click('#comic-reset-no');assert(!(await page.locator('#comic-confirm').isVisible()));await click('#comic-reset');await click('#comic-reset-yes');assert(await page.locator('#comic-undo').isDisabled());
 const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const m=await touch.newPage();await m.goto(base+'/jardim.html#quadrinhos');await m.waitForFunction(()=>!document.getElementById('comic-download').disabled);await m.locator('[data-comic-view="3"]').tap();assert.match(await m.locator('#comic-scene-title').innerText(),/jardim/);await m.locator('#comic-canvas').tap({position:{x:50,y:60}});assert(!(await m.locator('#comic-undo').isDisabled()));assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS QUADRINHOS: 4 cenas, ampliação, caneta, borracha, preenchimento, escolha de cor, desfazer, teclado, PNG completo, impressão e toque móvel.')
})().catch(e=>{console.error(e);process.exit(1)});
