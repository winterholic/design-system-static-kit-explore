import Link from 'next/link';
import {STATUS_LABEL, type summaries} from './exhibits.server';
import {FORMS, formOfExhibit} from '@/features/explore/presentation.mjs';
import styles from './works.module.css';

type Item = ReturnType<typeof summaries>[number];

/**
 * 후보 작품 카드. 이미지는 실제 캡처를 다시 인코딩한 정적 webp 한 장씩이며 iframe 은 쓰지 않는다.
 * 비율은 원본 그대로다(데스크톱 첫 화면 1440x900, 모바일 첫 화면 390x844). 자르지도 늘리지도 않고,
 * 형태(record.presentation.form)가 카드 폭과 모바일 표현을 곁에 둘지를 정한다.
 * priority: 첫 화면에 들어오는 카드의 대표 이미지만 즉시 받는다(나머지는 lazy).
 */
export function WorkCard({item, priority = false, summary = false}: {item: Item; priority?: boolean; summary?: boolean}) {
  const {form} = formOfExhibit(item);
  const f = FORMS[form];
  const base = `/explore/exhibits/${item.id}/preview`;
  const desktop = `${base}/desktop-view.webp`, desktop720 = `${base}/desktop-view-720.webp`, phone = `${base}/mobile-view.webp`;
  const width = item.presentation?.primaryWidth ?? 1440;
  return (
    <li className={styles.work} data-exhibit={item.id} data-form={form}>
      <Link href={`/explore/exhibits/${item.id}`} className={styles.link} prefetch={false}>
        <div className={styles.stage}>
          <div className={styles.main}>
            {/* 좁은 화면(<600px)에서는 데스크톱 캡처를 0.2배로 줄이면 글자가 사라지므로 모바일 첫 화면을 같은 자리에 쓴다. 둘 다 실제 캡처다. */}
            <picture>
              <source media="(max-width: 599px)" srcSet={phone} width={390} height={844} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={desktop} srcSet={`${desktop720} 720w, ${desktop} 1440w`} sizes={form === 'landscape-dense' ? '(min-width: 1120px) 1056px, calc(100vw - 48px)' : '(min-width: 1120px) 808px, calc((100vw - 64px) * 0.77)'} width={1440} height={900} alt={`${item.title} ${width}px 첫 화면 캡처`} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
            </picture>
          </div>
          {form !== 'landscape-dense' ? (
            <div className={styles.phone}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={phone} width={390} height={844} alt={`${item.title} 390px 모바일 첫 화면 캡처`} loading="lazy" decoding="async" />
            </div>
          ) : null}
        </div>
        <div className={styles.caption}>
          <h3>{item.title}</h3>
          <p className={styles.kind}>{item.genre} · {f.label} · 주 폭 {width}px</p>
          <p className={styles.state}><span className={styles.status}>{item.status} · {STATUS_LABEL[item.status]}</span></p>
          {summary ? <p className={styles.summary}>{item.summary}</p> : null}
        </div>
      </Link>
    </li>
  );
}
