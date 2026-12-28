import Link from 'next/link';
import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {PageShell} from '@/shell/PageShell';
import {ExploreNav} from '@/features/explore/ExploreNav';
import {PreviewFrame} from '@/features/explore/PreviewFrame';
import {OwnerLink} from '@/lib/owner-links.server';
import {showcaseRows,showcaseStudioPath} from '@/features/explore/showcase.server';
import styles from '@/features/explore/list.module.css';

export const metadata={title:'아트 디렉션 쇼케이스'};
export default async function ShowcasePage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const rows=showcaseRows();
  if(!rows.length) notFound();
  const query=await searchParams;
  const id=typeof query.id==='string'?query.id:undefined;
  const selected=id?rows.find(row=>row.id===id):rows[0];
  if(!selected) notFound();
  const base='/explore/showcase/'+encodeURIComponent(selected.id);
  const studioPath=showcaseStudioPath(selected.id);
  return <PageShell eyebrow="Art direction · 2.8.0" title="완성 디자인 쇼케이스" lead={`Core가 실제로 컴파일하는 ${rows.length}개 디자인입니다. 각 사례의 구조와 시각적 의도를 살펴보고 Blueprint를 내려받을 수 있습니다.`}>
    <ExploreNav active="showcase"/>
    <section aria-labelledby="showcase-select">
      <h2 id="showcase-select" className="section-title">디자인 선택</h2>
      <ul className={styles.grid}>
        {rows.map(row=><li key={row.id} className={styles.card}><Link href={'/explore/showcase?id='+encodeURIComponent(row.id)} prefetch={false} aria-current={row.id===selected.id?'page':undefined} className={styles.link}><h3 className={styles.title}>{row.label}{row.id===selected.id?' · 선택됨':''}</h3><p className={styles.meta}>{row.domain} · {row.pageType}</p></Link></li>)}
      </ul>
    </section>
    <section aria-labelledby="showcase-preview">
      <h2 id="showcase-preview" className="section-title">{selected.label}</h2>
      <p>{selected.signature}</p>
      <p className={styles.meta}>카탈로그 {selected.catalogVersion} · 가상 서비스의 디자인 예시</p>
      <div className={styles.cardActions}><a href={base+'/render'} target="_blank" rel="noopener noreferrer">전체 화면 열기</a><a href={base+'/blueprint.json'} download={selected.id+'.json'}>Blueprint JSON 내려받기</a>{studioPath?<OwnerLink href={studioPath}>Studio에서 열기</OwnerLink>:null}</div>
      <Suspense fallback={<p>미리보기 준비 중</p>}><PreviewFrame src={base+'/render'} title={selected.label+' 미리보기'}/></Suspense>
    </section>
  </PageShell>;
}
