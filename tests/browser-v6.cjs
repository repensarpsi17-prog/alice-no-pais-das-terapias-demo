const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.BASE_URL||'http://127.0.0.1:9000';
 const go=async file=>{await page.goto(base+'/'+file);await page.waitForLoadState('load')};
 const click=async selector=>page.locator(selector).click();
 const overflow=[];
 for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   for(const file of ['index.html','universo.html','atelier.html','social.html','admin.html','jardim.html']){
     await go(file);
     const over=await page.evaluate(()=>{const w=innerWidth;if(document.documentElement.scrollWidth<=w+1)return null;return {scrollWidth:document.documentElement.scrollWidth,offenders:Array.from(document.querySelectorAll('body *')).filter(e=>{const b=e.getBoundingClientRect();return b.right>w+1&&b.width>0&&getComputedStyle(e).position!=='absolute'&&!e.closest('.table-wrap,.dash-side nav,.profile-photo,.studio-preview,.garden-drift')}).slice(0,12).map(e=>({tag:e.tagName,cls:e.className,id:e.id,right:Math.round(e.getBoundingClientRect().right),width:Math.round(e.getBoundingClientRect().width)}))}});if(over)overflow.push({file,width,over});
     assert.equal(await page.locator('.mascot-launch').count(),1,file+' mascote');
     assert(await page.evaluate(()=>Array.from(document.images).filter(i=>i.loading!=='lazy').every(i=>i.complete&&i.naturalWidth>0)),file+' imagem');
   }
 }
 assert.deepEqual(overflow,[],'Transbordamentos: '+JSON.stringify(overflow));
 await page.setViewportSize({width:1440,height:900});
 await go('index.html');assert.equal(await page.locator('.garden-teaser-link').getAttribute('href'),'jardim.html');await click('.garden-teaser-link');assert.match(page.url(),/jardim.html/);
 assert.equal(await page.locator('[data-garden-spot]').count(),4);
 assert.equal(await page.locator('.flower-seed').count(),6);
 await page.locator('#flower-custom').fill('#fa0060');await click('.flower-seed:nth-child(1)');assert.equal(await page.locator('.flower-seed:nth-child(1)').getAttribute('aria-label'),'Mudar a cor da flor 1');assert.equal(await page.locator('.flower-seed.bloomed').count(),1);assert.match(await page.locator('#flower-message').innerText(),/ganhou/);
 await click('#flower-reset');assert.equal(await page.locator('.flower-seed.bloomed').count(),0);
 await click('#garden-motion');assert.equal(await page.locator('#garden-motion').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.butterfly-one').evaluate(e=>getComputedStyle(e).animationName),'none');await click('#garden-motion');assert.equal(await page.locator('#garden-motion').getAttribute('aria-pressed'),'false');
 await click('[data-garden-spot="stories"]');assert(await page.locator('[data-garden-panel="stories"]').isVisible());assert(!(await page.locator('[data-garden-panel="flowers"]').isVisible()));
 await page.locator('#story-companion').selectOption('turtle');await page.locator('#story-place').selectOption('library');await page.locator('#story-discovery').selectOption('star');await click('#story-create');assert.match(await page.locator('#story-text').innerText(),/tartaruga.*biblioteca.*estrela/);
 const story=await page.locator('#story-text').innerText();await click('#story-surprise');assert.notEqual(await page.locator('#story-text').innerText(),story);
 await click('[data-garden-spot="faces"]');for(const face of ['smile','sad','surprise','calm','curious','frustrated']){await click('#expression-list [data-expression="'+face+'"]');assert.equal(await page.locator('.expression-face').getAttribute('data-expression'),face)}
 await click('[data-garden-spot="art"]');await click('[data-garden-panel="art"] a[href="#criacao"]');assert.match(page.url(),/#criacao$/);
 const pixel=()=>page.locator('#magic-canvas').evaluate(e=>Array.from(e.getContext('2d').getImageData(500,320,1,1).data));
 const before=await pixel();await click('[data-art-tool="flower"]');await click('#art-center');assert.notDeepEqual(await pixel(),before);await click('#art-undo');assert.deepEqual(await pixel(),before);
 await click('[data-art-tool="brush"]');const canvas=page.locator('#magic-canvas');await canvas.scrollIntoViewIfNeeded();const rect=await canvas.boundingBox();await page.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.5);await page.mouse.down();await page.mouse.move(rect.x+rect.width*.65,rect.y+rect.height*.55,{steps:8});await page.mouse.up();assert.notDeepEqual(await pixel(),before);
 await page.locator('#art-background').selectOption('sky');await click('[data-art-tool="butterfly"]');await click('#art-center');
 const [download]=await Promise.all([page.waitForEvent('download'),click('#art-download')]);assert.equal(download.suggestedFilename(),'meu-jardim-alice.png');assert.equal(await download.failure(),null);
 await click('#art-clear');assert(await page.locator('#art-clear-confirm').isVisible());await click('#art-clear-no');assert(!(await page.locator('#art-clear-confirm').isVisible()));await click('#art-clear');await click('#art-clear-yes');assert(await page.locator('#art-undo').isDisabled());
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.butterfly-one').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.setViewportSize({width:390,height:844});await go('jardim.html');await click('[data-garden-spot="faces"]');assert(await page.locator('[data-garden-panel="faces"]').isVisible());await click('#expression-list [data-expression="curious"]');assert.match(await page.locator('#expression-title').innerText(),/curioso/);
 const touchCtx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});const mobile=await touchCtx.newPage();await mobile.goto(base+'/jardim.html');await mobile.locator('.flower-seed').first().tap();assert.equal(await mobile.locator('.flower-seed.bloomed').count(),1);await mobile.locator('[data-art-tool="star"]').tap();await mobile.locator('#art-center').tap();assert(!(await mobile.locator('#art-undo').isDisabled()));
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS V6: 6 páginas em 5 larguras, imagens, navegação, flores, movimento reduzido, histórias, expressões, desenho e carimbos, desfazer, limpar, PNG, toque móvel e sem erros JS.');
})().catch(e=>{console.error(e);process.exit(1)});
