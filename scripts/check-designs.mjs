import {readFileSync} from 'node:fs';
console.log(readFileSync('_site/tecirc/index.html','utf8').split('<main')[1].slice(0,800));
