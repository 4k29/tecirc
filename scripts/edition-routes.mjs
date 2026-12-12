import {readdirSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';

// GitHub Pages safe mode cannot run a generator. Only route metadata lives in dev.
const routes = ['/', '/about/', '/privacy/', '/notes/', '/memory/', '/sitemap/'];
routes.push(...routes.map(path => '/en' + path), '/404.html', '/SECURITY.html');
for (const dir of ['_notes','_memories','en/notes','en/memory']) {
  for (const file of readdirSync(dir).filter(name => name.endsWith('.md'))) {
    const data = readFileSync(dir + '/' + file,'utf8').split('---')[1];
    const route = data.match(/^permalink:\s*["']?(\/[^"'\s]+)/m)?.[1];
    if (!route || route.includes('..')) throw Error(file);
    routes.push(route);
  }
}
for (const design of ['test01','test02','test03']) {
  function output(route,fields) {
    const path = 'dev/' + design + route + (route.endsWith('/') ? 'index.html' : '');
    mkdirSync(dirname(path), {recursive:true});
    writeFileSync(path,'---\nlayout: edition\nsitemap: false\nnoindex: true\n' + fields + '\n---\n');
  }
  for (const route of routes) output(route, 'source_url: ' + route);
  output('/note/', 'destination: /notes/');
  output('/en/note/', 'destination: /en/notes/');
  for (const file of readdirSync('legacy-memory').filter(name => name.endsWith('.html'))) {
    const data = readFileSync('legacy-memory/' + file,'utf8');
    output(data.match(/^permalink: (.+)$/m)[1], 'destination: ' + data.match(/^redirect_to: (.+)$/m)[1]);
  }
}
