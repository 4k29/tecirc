import { readFileSync, readdirSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const site = '_site/tecirc';
const read = path => readFileSync(site + path, 'utf8');
assert(!read('/sitemap.xml').includes('/dev/'));
for (const design of ['test01','test02','test03']) {
  const prefix = '/dev/' + design + '/';
  for (const [,url] of read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const route = new URL(url).pathname.replace(/^\/tecirc\//, '');
    assert(existsSync(site+prefix+route+'index.html'), 'Missing '+route);
  }
  const pages = readdirSync(site + prefix,{recursive:true}).filter(p=>p.endsWith('.html'));
  const originals = readdirSync(site,{recursive:true}).filter(p=>!p.startsWith('dev/') && !(/^google[0-9a-f]+\.html$/.test(p) && read('/'+p).startsWith('google-site-verification:')) && !p.split('/').includes('editor') && /\.html?$/.test(p));
  console.log('Reader-facing HTML files:',originals.length);
  assert.deepEqual(originals.filter(p=>!pages.includes(p)),[]);
  for (const file of pages) {
    const html = read(prefix + file);
    if (file === 'SECURITY.html') assert(html.includes('Thank you.') && html.includes('Security Policy'));
    assert.match(html, /name="robots" content="noindex/, file);
    assert(!html.includes('{%') && !html.includes('{{'),file);
    for (const [,url] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      if (!url.startsWith('/tecirc/') || url.startsWith('/tecirc/images/')) continue;
      assert(url.startsWith('/tecirc'+prefix),file+' escaped '+url);
      assert(existsSync('_site'+url.split(/[?#]/)[0]),file+' missing '+url);
    }
    if (!file.endsWith('index.html') || file.endsWith('note/index.html')) continue;
    const original = read('/'+file);
    const body = source => source.split('<div class="article-body">')[1]?.split('</article>')[0].replace(/\s+/g,' ').trim();
    assert.equal(body(html),body(original),file);
    const captions = source => [...source.matchAll(/<figcaption>(.*?)<\/figcaption>/gs)].map(m=>m[1].replace(/\s/g,''));
    assert.deepEqual(captions(html),captions(original),file);
    const anchors = source => [...source.matchAll(/<a\s[^>]*?href="([^"]+)"/g)].map(m=>m[1].replace(prefix,'/')).filter(v=>v.startsWith('/tecirc/'));
    for(const href of anchors(original))assert(anchors(html).includes(href),file+' missing '+href);
  }
  console.log(design,pages.length,'verified');
}
