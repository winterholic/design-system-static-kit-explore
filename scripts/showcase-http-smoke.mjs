// Run against a built Explore instance using the same pinned Core package.
import assert from 'node:assert/strict';
import {listCatalog,getShowcase,compileBlueprint} from '@winterholic/design-system-static-kit/service';
import {applyOp} from '@winterholic/design-system-static-kit/edit';

const base=process.argv[2];
assert.ok(base,'Usage: node scripts/showcase-http-smoke.mjs BASE_URL');
const origin=new URL(base).origin;
const get=path=>fetch(new URL(path,origin),{redirect:'manual'});
const listing=listCatalog({kind:'showcase',limit:200});
assert.equal(listing.ok,true);
assert.equal(listing.value.items.length,12);
for(const row of listing.value.items){
  const path='/explore/showcase/'+row.id;
  const doc=getShowcase({id:row.id}).value;
  const compiled=compileBlueprint(doc,{include:['html']});
  assert.equal(compiled.ok,true,row.id);
  const imported=applyOp(null,'importBlueprint',{blueprint:doc});
  assert.equal(imported.ok,true,JSON.stringify(imported.errors));
  assert.deepEqual(imported.doc,doc,'Studio must preserve the exact catalog version and content');
  const render=await get(path+'/render');
  assert.equal(render.status,200,row.id);
  assert.equal(await render.text(),compiled.value.html,row.id);
  assert.match(render.headers.get('content-security-policy')??'',/sandbox/);
  const json=await get(path+'/blueprint.json');
  assert.equal(json.status,200);
  assert.deepEqual(await json.json(),doc);
  const page=await get('/explore/showcase?id='+row.id);
  assert.equal(page.status,200,row.id);
  const html=await page.text();
  assert.ok(html.includes(row.label));
  const token=html.match(/#d=(j\.[A-Za-z0-9_-]+)/)?.[1];
  assert.ok(token,'Studio share token missing: '+row.id);
  const payload=JSON.parse(Buffer.from(token.slice(2),'base64url').toString('utf8'));
  assert.deepEqual(payload,{v:1,doc,origin:null,picked:{},modified:true});
  console.log('PASS',row.id);
}
for(const path of ['/explore/showcase/not-a-showcase/render','/explore/showcase/not-a-showcase/blueprint.json','/explore/showcase/gold-01-saas-landing/invalid','/explore/showcase?id=not-a-showcase']) assert.equal((await get(path)).status,404,path);
console.log('PASS all 12 showcases: HTTP, HTML byte parity, exact JSON and Studio import/handoff');
