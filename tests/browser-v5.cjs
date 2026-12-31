const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.BASE_URL||'http://127.0.0.1:9000';
 const go=async file=>{await page.goto(base+'/'+file);await page.waitForLoadState('load')};
 const click=async selector=>page.locator(selector).click();
 const overflow=[];
 for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   for(const file of ['index.html','universo.html','atelier.html','social.html','admin.html']){
     await go(file);
     const over=await page.evaluate(()=>{const w=innerWidth;if(document.documentElement.scrollWidth<=w+1)return null;return {scrollWidth:document.documentElement.scrollWidth,offenders:Array.from(document.querySelectorAll('body *')).filter(e=>{const b=e.getBoundingClientRect();return b.right>w+1&&b.width>0&&getComputedStyle(e).position!=='absolute'&&!e.closest('.table-wrap,.dash-side nav,.profile-photo,.studio-preview')}).slice(0,12).map(e=>({tag:e.tagName,cls:e.className,id:e.id,right:Math.round(e.getBoundingClientRect().right),width:Math.round(e.getBoundingClientRect().width)}))}});if(over)overflow.push({file,width,over});
     assert.equal(await page.locator('.mascot-launch').count(),1,file+' mascote');
     assert(await page.evaluate(()=>Array.from(document.images).filter(i=>i.loading!=='lazy').every(i=>i.complete&&i.naturalWidth>0)),file+' imagem');
   }
 }
 assert.deepEqual(overflow,[],'Transbordamentos: '+JSON.stringify(overflow));
 await page.setViewportSize({width:1440,height:900});
 await go('index.html');
 assert.equal(await page.locator('#emotion-grid button').count(),22);
 await click('#emotion-grid button:nth-child(1)');assert.match(await page.locator('#emotion-result').innerText(),/Alegria/);
 await page.locator('#emotion-custom-color').fill('#ff00ff');assert.match(await page.locator('#emotion-result').innerText(),/Personalizada/);
 await click('#reset-emotion');assert.match(await page.locator('#emotion-result').innerText(),/Toda emoção/);
 await click('.hero-lili');assert(await page.locator('#mascot-panel').isVisible());
 await click('[data-lili-hide]');assert(!(await page.locator('.mascot-widget').isVisible()));
 await click('.access-launch');await page.locator('[data-read="hide-lili"]').uncheck();assert(await page.locator('.mascot-launch').isVisible());await click('.access-launch');
 await click('.mascot-launch');await click('[data-lili-stop]');assert.match(await page.locator('.lili-audio-status').innerText(),/silenciada/);await click('.mascot-close');
 assert.equal(await page.locator('a[href="https://wa.me/5561993290214"]').count(),2);
 await go('universo.html');
 assert.equal(await page.locator('#lili-story-library select option').count(),4);
 const title=await page.locator('[data-story-title]').innerText();await click('[data-story-next]');assert.notEqual(await page.locator('[data-story-title]').innerText(),title);
 await click('[data-story-stop]');assert.match(await page.locator('#lili-story-library [role="status"]').innerText(),/silenciada/);
 for(const [activity,check] of [['memory','.memory-card'],['story','.story-prompt'],['routine','.routine-list'],['cards','.story-prompt'],['color','.color-petal'],['kind','.kind-leaf']]){await click('[data-activity="'+activity+'"]');assert(await page.locator(check).first().isVisible(),activity)}
 await go('atelier.html');assert(await page.locator('#kit-grid').innerText());assert(await page.locator('#kit-grid button').first().count());await page.locator('#kit-grid button').first().click();assert(await page.locator('#kit-dialog').isVisible());await click('#kit-close');
 await go('social.html');assert.equal(await page.locator('#template option').count(),18);assert.equal(await page.locator('#format option').count(),9);await page.locator('#format').selectOption('1080x1920-whatsapp');assert.equal(await page.locator('canvas').getAttribute('height'),'1920');await page.locator('#template').selectOption('professional');await page.locator('#contact-footer').selectOption('both');const [d]=await Promise.all([page.waitForEvent('download'),click('#download')]);assert.match(d.suggestedFilename(),/\.png$/);await click('#refresh-caption');assert.match(await page.locator('#caption').inputValue(),/Alice/);
 await go('admin.html');await click('[data-tab="planning"]');assert(await page.locator('[data-panel="planning"]').isVisible());await page.locator('#plan-title').fill('Pauta fictícia');await page.locator('#plan-date').fill('2027-01-01');await click('#plan-form button');assert.match(await page.locator('#plan-rows').innerText(),/Pauta fictícia/);const [j]=await Promise.all([page.waitForEvent('download'),click('#plan-export')]);assert.equal(j.suggestedFilename(),'alice-calendario-demonstrativo.json');await click('#plan-rows button');assert.match(await page.locator('#plan-rows').innerText(),/Nenhuma pauta/);
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: 5 páginas em 4 larguras, imagens, mascote, cores, histórias, 6 atividades, ateliê, estúdio e planejamento.');
})().catch(e=>{console.error(e);process.exit(1)});
