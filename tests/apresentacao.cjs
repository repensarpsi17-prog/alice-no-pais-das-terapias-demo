const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 const page=await browser.newPage();
 const base=process.env.BASE_URL||'http://127.0.0.1:9000';
 const cases={
  'index.html':['.home-feature > img','.garden-teaser-art > img'],
  'universo.html':['.experience-hero > img'],
  'atelier.html':['.atelier-cover > img'],
  'jardim.html':['.garden-scene-picture > img','.comic-cover img']
 };
 for(const width of [320,390,768,1024,1366,1440]){
  await page.setViewportSize({width,height:768});
  for(const [file,selectors] of Object.entries(cases)){
   await page.goto(base+'/'+file);
   for(const selector of selectors){
    const image=page.locator(selector);
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(e=>e.decode());
    const state=await image.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {width:r.width,height:r.height,original:e.naturalWidth/e.naturalHeight,fit:s.objectFit,left:r.left,right:r.right}});
    assert(state.width>0&&state.height>0,file+' '+selector+' imagem presente');
    assert(Math.abs(state.width/state.height-state.original)<.02,JSON.stringify({file,selector,width,state}));
    assert(state.fit==='contain',file+' '+selector+' preserva composição');
    assert(state.left>=-1&&state.right<=width+1,file+' '+selector+' ultrapassa a janela');
   }
   if(file==='atelier.html'){
    const a=await page.locator('.atelier-cover > img').boundingBox(),b=await page.locator('.cover-slip').boundingBox();
    assert(a.y+a.height<=b.y+1,'A legenda não cobre a arte institucional');
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),file+' sem rolagem horizontal a '+width);
  }
 }
 await browser.close();console.log('PASS APRESENTAÇÃO: 6 ilustrações inteiras, 6 larguras, proporção original, capa sem sobreposição e sem transbordamento.');
})().catch(e=>{console.error(e);process.exit(1)});
