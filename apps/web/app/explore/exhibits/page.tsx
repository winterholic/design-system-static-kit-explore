import Link from 'next/link';
import {PageShell} from '@/shell/PageShell';
import {STATUS_LABEL, approvedCount, summaries} from '@/features/exhibits/exhibits.server';
import styles from '@/features/exhibits/exhibits.module.css';

export const metadata = {title: 'Flagship 후보 전시'};

export default function ExhibitsPage() {
  const items = summaries(), approved = approvedCount();
  return (
    <PageShell eyebrow="Exhibition V2" title="Flagship 후보" lead="실제 툴킷(Core compose)으로 끝까지 만든 대표 과업 결과입니다. 아직 사람의 독립 시각 검수를 받지 않았습니다.">
      <p className={styles.crumb}><Link href="/explore" prefetch={false}>Exhibition</Link> / Flagship 후보</p>
      <section className={styles.banner} aria-labelledby="ex-state" data-testid="exhibit-state">
        <h2 className="section-title" id="ex-state">검증 중</h2>
        <ul className={styles.counts}>
          <li>승인 flagship <strong data-testid="approved-count">{approved}</strong>개</li>
          <li>검수 대기 후보 <strong data-testid="candidate-count">{items.length}</strong>개</li>
        </ul>
        <p>승인된 flagship이 없습니다. 아래 후보는 사람 검수 전이라 승인으로 세지 않으며, 수를 채우려고 낮은 품질의 결과를 더하지 않았습니다. 기존 256+8개 조합 화면은 기술 fixture입니다.</p>
      </section>
      <h2 className="section-title">검수 대기 후보</h2>
      <ul className={styles.cands}>
        {items.map(c => (
          <li key={c.id} className={styles.cand} data-exhibit={c.id}>
            <Link href={`/explore/exhibits/${c.id}`} className={styles.link} prefetch={false}>
              {/* 실제 렌더 캡처. 별도로 꾸민 썸네일이 아니다. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.thumb} src={`/explore/exhibits/${c.id}/preview/desktop-view`} alt={`${c.title} 1440px 첫 화면 캡처`} loading="lazy" />
              <h3>{c.title}</h3>
              <p><span className={styles.status}>{c.status} · {STATUS_LABEL[c.status]}</span> {c.genre} · 과업 {c.task}</p>
              <p>{c.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
