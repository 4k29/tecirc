import {chromium} from 'playwright-core';
import {readFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
try {
 const page=await browser.newPage();
 page.on('pageerror',e=>console.log('ERR',e.message));
 for(const path of ['/','/notes/','/about/','/memory/nagano/','/notes/ipad-to-paper/','/en/notes/Instants/']){
 await page.goto('http://localhost:8050/tecirc/dev/test01'+path);
 console.log('CHECK',path,(await page.locator('body').innerText()).slice(0,200),await page.locator('a').first().getAttribute('href'),await page.locator('img').count());
 }
} finally {await browser.close()}
