import {renderShowcase,showcaseDocument} from '@/features/explore/showcase.server';

export const dynamic='force-dynamic';
export async function GET(_req:Request,{params}:{params:Promise<{showcaseId:string;format:string}>}) {
  const {showcaseId,format}=await params;
  const missing=()=>new Response('디자인을 찾을 수 없습니다.',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});
  if(format==='blueprint.json') {
    const document=showcaseDocument(showcaseId);
    return document?new Response(JSON.stringify(document,null,2)+'\n',{headers:{'content-type':'application/json; charset=utf-8','x-content-type-options':'nosniff'}}):missing();
  }
  if(format!=='render') return missing();
  const html=renderShowcase(showcaseId);
  return html?new Response(html,{headers:{'content-type':'text/html; charset=utf-8','x-content-type-options':'nosniff','content-security-policy':"sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:"}}):missing();
}
