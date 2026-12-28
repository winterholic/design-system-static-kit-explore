import 'server-only';
import * as core from '@winterholic/design-system-static-kit/service';

export type ShowcaseRow = {id:string;label:string;pageType:string;domain:string;signature:string;catalogVersion:string};
type Result = {ok:boolean;value?:unknown;errors?:unknown[]};
type ShowcaseService = (q:{id:string})=>Result;

// Core 2.1 remains supported while the new package is staged independently.
const get = Reflect.get(core, 'getShowcase') as ShowcaseService | undefined;
export function showcaseRows(): ShowcaseRow[] {
  if(typeof get !== 'function') return [];
  const rows: ShowcaseRow[] = [];
  const seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const result = core.listCatalog({kind:'showcase',limit:200,...(cursor?{cursor}:{})});
    if(!result.ok) throw new Error('Showcase catalog unavailable');
    const page = result.value as {items:ShowcaseRow[];nextCursor:string|null};
    for(const item of page.items) {
      if(seen.has(item.id)) throw new Error('Duplicate showcase id');
      seen.add(item.id);rows.push(item);
    }
    if(page.nextCursor && page.nextCursor===cursor) throw new Error('Showcase cursor did not advance');
    cursor=page.nextCursor??undefined;
  } while(cursor);
  return rows;
}
export function showcaseDocument(id:string) {
  if(typeof get!=='function' || !/^[a-z0-9-]{1,100}$/.test(id)) return null;
  const result=get({id});
  return result.ok ? result.value??null : null;
}
export function renderShowcase(id:string) {
  const document=showcaseDocument(id);
  if(!document) return null;
  const result=core.compileBlueprint(document,{include:['html']});
  if(!result.ok) throw new Error('Registered showcase failed compilation: '+id);
  const value=result.value as {html?:string};
  if(typeof value.html!=='string') throw new Error('Showcase HTML missing');
  return value.html;
}

/** Studio's existing v1 JSON-fragment protocol. The receiving Studio validates
 * again and keeps its normal unsaved-work confirmation. Never force upgrade. */
export function showcaseStudioPath(id:string) {
  const doc=showcaseDocument(id);
  if(!doc) return null;
  const token='j.'+Buffer.from(JSON.stringify({v:1,doc,origin:null,picked:{},modified:true}),'utf8').toString('base64url');
  return token.length<=60000?'/studio#d='+token:null;
}
