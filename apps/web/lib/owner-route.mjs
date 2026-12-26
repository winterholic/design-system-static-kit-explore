// Only a server-configured owner can receive cross-app navigation. Raw URLs
// always originate from the existing Explore/Studio handoff builders.
function safePath(raw){
 if(typeof raw!=='string'||!raw.startsWith('/')||raw.startsWith('//')||/[\\\u0000-\u001f\u007f]/.test(raw))return null;
 try{const u=new URL(raw,'https://owner.invalid');return u.origin==='https://owner.invalid'&&u.pathname===raw.split(/[?#]/)[0]&&!/%2f|%5c|%2e/i.test(u.pathname)?u:null;}catch{return null;}
}
export function routeOwner(raw){
 const u=safePath(raw);if(!u)return null;const p=u.pathname,q=u.searchParams;
 if(p==='/explore/combos'||p==='/dev/qa/combos')return 'qa';
 if(p==='/explore/materials'){
   if(q.getAll('compare').length>1)return null;
   return q.get('compare')==='chart'?'data-viz':'explore';
 }
 if(p==='/'||p==='/explore'||p.startsWith('/explore/')||p==='/gallery'||p.startsWith('/gallery/')||p==='/platform/render'||p==='/api/version'||p.startsWith('/fonts/')||p.startsWith('/previews/'))return 'explore';
 if(p==='/materials/typography')return 'typography';
 if(p==='/materials/color'||p==='/materials/palettes'||p.startsWith('/materials/palettes/'))return 'color';
 if(p==='/materials'||p==='/materials/styles'||p==='/materials/foundations'||p.startsWith('/materials/foundations/'))return 'foundations';
 if(['/studio/layouts','/studio/page-compose','/studio/layout-parts','/studio/layout-primitives'].includes(p))return 'layout';
 if(p==='/studio/charts')return 'data-viz';if(p==='/studio/foundations')return 'foundations';
 if(p==='/studio'||p.startsWith('/studio/'))return 'studio';
 if(p==='/docs'||p.startsWith('/docs/'))return 'developer';
 if(p==='/components'||p.startsWith('/components/')){
   if(q.getAll('kind').length>1||q.getAll('category').length>1)return null;
   if(p==='/components'){const chart=q.get('category')==='charts'||q.get('kind')==='chart-preset',layout=q.get('category')==='layouts'||['layout','layout-primitive','layout-component'].includes(q.get('kind'));if(chart&&layout)return null;if(chart)return 'data-viz';if(layout)return 'layout';}
   let id;try{id=decodeURIComponent(p.split('/')[2]??'');}catch{return null;}
   if(id.startsWith('chart-preset:'))return 'data-viz';
   if(/^(layout|layout-primitive|layout-component):/.test(id)||['component:stack','component:responsive-grid','component:container','component:center','component:sticky-region','component:scroll-area','component:resizable-panel'].includes(id))return 'layout';
   return 'components';
 }
 return null;
}
export function ownerHref(origin,raw){
 if(typeof origin!=='string'||!safePath(raw))return null;
 try{const u=new URL(origin.trim()),loopback=['localhost','127.0.0.1','[::1]'].includes(u.hostname);
 if((u.protocol!=='https:'&&!(loopback&&u.protocol==='http:'))||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return null;
 const target=new URL(raw,u.origin);return target.origin===u.origin?target.href:null;
 }catch{return null;}
}
export function appHref(raw,origins={}){
 if(typeof raw==='string'&&/^#[\w-]+$/.test(raw))return raw;
 const owner=routeOwner(raw);if(!owner)return null;
 return owner==='explore'?raw:ownerHref(origins[owner],raw);
}
export const preservedQuery = query => new URLSearchParams(Object.entries(query).flatMap(([key,value])=>Array.isArray(value)?value.map(item=>[key,item]):value===undefined?[]:[[key,value]]));
export const qaCombosHref=(query,origins)=>{const q=preservedQuery(query);return appHref('/dev/qa/combos'+(q.size?'?'+q.toString():''),origins);};
