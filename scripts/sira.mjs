import {readFileSync} from 'node:fs';
import {posix} from 'node:path';

const {execution,groups} = JSON.parse(readFileSync(new URL('../dist/plan.json',import.meta.url),'utf8'));
const active = new Set();
const done = new Set();
const extra = new Map();

for (const arg of process.argv.slice(2)) {
  const option = /^(?:--(active|done)=((?:CC|ID)-\d+)|--(file)=((?:CC|ID)-\d+):(.+))$/.exec(arg);
  if (!option) throw new Error('Beklenen biçim --active=CC-04 --done=CC-01 --file=CC-04:dosya');
  const [, action, item, , owner, path] = option;
  const id = item ?? owner;
  if (!execution[id]) throw new Error('Bilinmeyen görev ' + id);
  if (action) (action === 'active' ? active : done).add(id);
  else {
    if (posix.isAbsolute(path) || posix.normalize(path) !== path || path.split('/').includes('..') || path.endsWith('/') || path === '.') {
      throw new Error('Depoya göre dosya adı verin.');
    }
    extra.set(id,[...(extra.get(id) ?? []),path]);
  }
}
for (const id of extra.keys()) if (!active.has(id)) throw new Error('Ek dosya için açık iş belirtin. ' + id);
const owners = new Map();
function claim(id) {
  const {paths,repository} = execution[id];
  const files = [...paths,...(extra.get(id) ?? [])].map(name => repository + '/' + name);
  const busy = files.find(name => owners.has(name));
  if (busy) {
    if (active.has(id)) throw new Error(id + ' ve ' + owners.get(busy) + ' aynı dosyayı kullanıyor. ' + busy);
    return false;
  }
  for (const file of files) owners.set(file,id);
  return true;
}
for (const id of active) {
  if (done.has(id)) throw new Error('Açık iş bitmiş olamaz. ' + id);
  claim(id);
}
const ready = groups.flat().filter(id => !active.has(id) && !done.has(id) && claim(id));
console.log(JSON.stringify(ready));
