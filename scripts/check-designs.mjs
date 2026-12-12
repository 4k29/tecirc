import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',});
const host='http://localhost:8050';
const errors=[];
try {
for(const design of ['test03','test02','test01']){
 const root='/tecirc/dev/'+design;
 const page=await browser.newPage({deviceScaleFactor:0.55,reducedMotion:'reduce'});
 page.setDefaultTimeout(3500);
 await page.route('**/*',r=>r.request().url().startsWith(host)?r.continue():r.abort());
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const goto=async path=>{await page.goto(host+root+path,{waitUntil:'load'});await page.locator('#theme-toggle').waitFor({state:'attached'})};
 for(const width of [1280,390,768,320]){
  await page.setViewportSize({width,height:width===1280?900:844});
  await page.emulateMedia({colorScheme:width===768?'dark':'light'});
  for(const path of ['/','/notes/','/notes/ipad-to-paper/','/memory/','/memory/nagano/','/about/','/privacy/','/sitemap/','/en/','/en/notes/Instants/']){
   await goto(path);
   const result=await page.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('h1')?.innerText,document.querySelectorAll('img').length]);
   if(result[0]>width+1||!result[1])errors.push([design,path,width,result]);
   if (process.env.SHOTS && width===390 && ['/memory/nagano/','/about/','/notes/'].includes(path)){
    await page.waitForFunction(()=>[...document.images].filter(img=>img.getClientRects().length && img.getBoundingClientRect().top<innerHeight).every(img=>img.complete && img.naturalWidth>0));
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(img=>img.getClientRects().length && img.getBoundingClientRect().top<innerHeight).map(img=>img.decode().catch(()=>{throw Error(img.currentSrc || img.src)})));
    });
    const jpeg=(await page.screenshot({type:'jpeg',quality:64})).toString('base64');
    for(const chunk of jpeg.match(/.{1,5200}/g))console.log('SHOT '+design+width+path+' '+chunk);
   }
  }
 }
 await goto('/');
 await page.locator('.mast nav a').nth(1).click();
 assert.equal(page.url(),host+root+'/notes/');
 if(design==='test02'){
  await page.locator('input').fill('ipad');
  assert.equal(await page.locator('.entry:visible').count(),await page.locator('.entry').filter({hasText:/ipad/i}).count());
  await page.locator('input').fill('');
  await page.locator('.tools button').click();
  const dates = await page.locator('.entry time').allTextContents();
  assert.deepEqual(dates,[...dates].sort());
 }
 await page.locator('.entry').first().click();
 await page.locator('.article-body').waitFor();
 const theme = await page.locator('html').getAttribute('data-theme');
 await page.locator('#theme-toggle').click();
 assert.notEqual(await page.locator('html').getAttribute('data-theme'),theme);
 await goto('/memory/nagano/');
 assert.notEqual(await page.locator('html').getAttribute('data-theme'),theme);
 await page.locator('.photos a').first().click();
 await page.keyboard.press('ArrowRight');
 assert.match(await page.locator('dialog output').innerText(),/^02/);
 await page.keyboard.press('Escape');
 await page.locator('.language-menu summary').click();
 await page.locator('a[hreflang=en].language-option').click();
 assert.equal(page.url(),host+root+'/en/memory/nagano/');
 await goto('/note/');
 assert.equal(page.url(),host+root+'/notes/');
 if(design==='test03'){
  await goto('/');
  await page.locator('.reel button').last().click();
  await page.locator('.reel output').filter({hasText:'02 /'}).waitFor();
 }
 for (const area of ['notes','memory']) {
  await page.goto(host+root+'/'+area+'/editor/');
  await page.locator('.editor-github-help').click();
  assert.equal(page.url(),host+root+'/editor/setup/');
  assert.equal(await page.locator('.setup-page h1').innerText(),'Editorの初期設定');
  await page.locator('.setup-back').click();
  assert.equal(page.url(),host+root+'/');
 }
 console.log('PASSED',design);
 await page.close();
}
console.log('ERRORS',JSON.stringify(errors));
assert.equal(errors.length,0);
}finally{await browser.close()}
