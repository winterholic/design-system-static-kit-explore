import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {curatedDesignRefs,buildDesignDocument} from './api/preview-recipes.mjs';
import {previewKeyOf,CATALOG_VERSION,ENGINE_VERSION} from './api/preview-keys.mjs';
import {toPreviewSvg} from './api/preview-svg.mjs';
import {formatDesignId,parseDesignId,resetArgs,studioHref} from '../features/explore/id.ts';
import {readState,requestOf,writeState,withMaterialChoice} from '../features/platform/assemble-state.ts';
import {encodeShare,decodeShare,shareHash,shareToken} from '../features/studio/share.ts';
import {compileBlueprint} from '@winterholic/design-system-static-kit/service';
import {appHref,qaCombosHref,routeOwner} from './owner-route.mjs';
import config from '../next.config.mjs';
const root=resolve(import.meta.dirname,'../../..');
const metadata=JSON.parse(readFileSync(resolve(root,'site/previews/previews-data.json'),'utf8'));
const assetInputs=JSON.parse(readFileSync(resolve(root,'artifact-inputs.json'),'utf8'));
const paths=new Set(assetInputs.assetInputs.map(x=>'/'+x.path.replace(/^site\//,'')));
const refs=curatedDesignRefs();
const origins={studio:'https://studio.example','data-viz':'https://charts.example',qa:'https://qa.example',developer:'https://docs.example',foundations:'https://foundations.example'};
test('all 256 actual Core curated DesignRefs match exact metadata and planned SVGs',()=>{
 assert.equal(refs.length,256);assert.equal(metadata.engineVersion,ENGINE_VERSION);assert.equal(metadata.catalogVersion,CATALOG_VERSION);
 const ids=new Set();const keys=new Set();
 for(const {ref} of refs){
  const id=formatDesignId(ref);assert.deepEqual(parseDesignId(id),ref);ids.add(id);
  const key=previewKeyOf({kind:'design',ref,width:1280});keys.add(key);
  const item=metadata.items[key];assert.equal(item?.kind,'explore',id);assert.equal(item.id,id);assert.ok(paths.has(item.path),item.path);
 }
 assert.equal(ids.size,256);assert.equal(keys.size,256);assert.equal(Object.values(metadata.items).filter(x=>x.kind==='explore').length,256);
 assert.equal(assetInputs.assetInputs.filter(x=>x.path.endsWith('.svg')).length,359);
});
test('actual pinned Core sample HTML bytes match original catalog hash, valid Blueprint/SVG construction',()=>{
 for(const id of ['saas-landing','saas-landing~theme_aurora~variant_clean-saas','saas-landing~palette_pearl~mode_dark~hero_product','team-chat']){
  const ref=refs.find(x=>formatDesignId(x.ref)===id)?.ref;assert.ok(ref,id);
  const built=buildDesignDocument(ref,resetArgs);assert.equal(built.ok,true,id);
  const c=compileBlueprint(built.doc,{include:['html']});assert.equal(c.ok,true,id);
  const item=metadata.items[previewKeyOf({kind:'design',ref})];
  assert.equal(createHash('sha256').update(c.value.html).digest('hex').slice(0,32),item.htmlHash,id);
  const svg=toPreviewSvg(c.value.html,{width:item.width,height:item.height,title:item.title});assert.match(svg,/<svg/);assert.match(svg,/<foreignObject/);
  const target=appHref(studioHref(ref),origins);assert.equal(new URL(target).search,new URL(studioHref(ref),'https://studio.example').search);
 }
});
test('responsive team-chat source contract and exact compressed Studio share survive origin move',async()=>{
 const ref={template:'team-chat'};const old=buildDesignDocument(ref,resetArgs);assert.equal(old.ok,true);
 const revised={...old.doc,catalogVersion:'2.7.0',materials:{palette:'palette:static-kit',subtokenSet:'subtoken-set:standard',typeSystem:'type-system:mobile-app',renderRevision:'responsive-1'}};
 const result=compileBlueprint(revised,{include:['html','css']});assert.equal(result.ok,true);assert.deepEqual(revised.tree,old.doc.tree);
 const packed=await encodeShare({v:1,doc:revised,origin:null,picked:{},modified:false});assert.equal(packed.ok,true);
 const url=appHref('/studio'+shareHash(packed.token),origins);const decoded=await decodeShare(shareToken(new URL(url).hash));assert.equal(decoded.ok,true);assert.deepEqual(decoded.payload.doc,revised);
 assert.equal(appHref('/studio'+shareHash(packed.token),{}),null);
});
test('compare palette request is identical across Studio handoff, QA and chart owner preserve query',()=>{
 const state=withMaterialChoice(readState(new URLSearchParams({purpose:'saas-landing',mode:'dark'})),'palette','palette:static-kit');
 const href=writeState({...state,step:'swap'});const moved=appHref(href,origins);assert.ok(moved);assert.deepEqual(requestOf(readState(new URL(moved).searchParams)),requestOf(state));
 const chart='/explore/materials?compare=chart&left=a&right=b&tag=x&tag=y';assert.equal(appHref(chart,origins),origins['data-viz']+chart);assert.equal(appHref(chart,{}),null);assert.equal(routeOwner('/explore/materials?compare=chart&compare=palette'),null);
 assert.equal(qaCombosHref({q:'a b',tag:['x','y']},origins),'https://qa.example/dev/qa/combos?q=a+b&tag=x&tag=y');assert.equal(qaCombosHref({q:'a'},{}),null);
 for(const bad of ['http://evil.test','https://u:p@studio.example','https://studio.example/path','https://studio.example/?x=1'])assert.equal(appHref('/studio',{studio:bad}),null);
 for(const href of ['//evil.test','/foo/../studio','/%2f%2fhost','/\\evil.test','/unknown'])assert.equal(appHref(href,origins),null);
});
test('same-origin preview security and gallery rewrite, no unowned legacy rewrites',async()=>{
 const h=Object.fromEntries((await config.headers()).find(x=>x.source==='/:path*').headers.map(x=>[x.key,x.value]));
 assert.equal(h['Content-Security-Policy'],"frame-ancestors 'self'; object-src 'none'");assert.equal(h['X-Frame-Options'],'SAMEORIGIN');assert.equal(config.poweredByHeader,false);
 const rewrites=await config.rewrites();assert.equal(rewrites.beforeFiles.length,2);assert.deepEqual(rewrites.fallback,[]);
});

test('all owned SVG bytes match original exact Git blob inputs, metadata is bijective',()=>{
 const expected=new Map(assetInputs.assetInputs.filter(x=>x.path.endsWith('.svg')).map(x=>['/'+x.path.replace(/^site\//,''),x]));
 assert.equal(Object.keys(metadata.items).length,359);assert.equal(metadata.totalPreviews,359);assert.deepEqual(new Set(Object.values(metadata.items).map(x=>x.path)),new Set(expected.keys()));
 for(const [path,receipt] of expected){const bytes=readFileSync(resolve(root,receipt.path));assert.equal(bytes.length,receipt.size,path);assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),receipt.sha,path);assert.match(bytes.toString('utf8').slice(0,200),/<svg/);}
 assert.ok(metadata.skipped.every(x=>['explore-layout-refusal','type-system','type-compare'].includes(x.kind)));
 const gallery=readFileSync(resolve(root,'site/gallery/index.html'),'utf8');assert.ok(gallery.includes('href="../combos/"'));assert.match(readFileSync(resolve(root,'apps/web/app/combos/page.tsx'),'utf8'),/explore\/combos\/page/);
});
