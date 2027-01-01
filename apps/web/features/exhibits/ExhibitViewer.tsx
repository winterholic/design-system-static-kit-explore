'use client';

import {useEffect, useRef, useState} from 'react';
import {Chip, ChipGroup, Segmented} from '@/ui';
import styles from './viewer.module.css';

// 작품을 네 가지 방식으로 본다. 전부 실제 브라우저 캡처이며 iframe 이 아니다(라이브 동작은 아래 별도 영역).
//  scene  대표 장면: 작품의 첫 화면 뷰포트(1440x900). 잘라낸 히어로가 아니다.
//  full   전체 작품: 첫 화면부터 끝까지 한 장. 폭에 맞춰 줄이며 실제 배율을 숫자로 밝힌다.
//  detail 세부 1:1: 전체 캡처를 축소 없이(1 이미지 px = 1 CSS px) 창 안에서 옮겨 본다. 확대 위치는 보조 안내일 뿐 잘라낸 사진이 아니다.
//  mobile 모바일 표현: 390px 첫 화면과 전체를 실제 크기로.
export type ViewId = 'scene' | 'full' | 'detail' | 'mobile';
const VIEWS: {value: ViewId; label: string}[] = [
  {value: 'scene', label: '대표 장면'}, {value: 'full', label: '전체 작품'}, {value: 'detail', label: '세부 1:1'}, {value: 'mobile', label: '모바일'},
];
export type Zoom = {id: string; label: string; x: number; y: number; note: string};
type Props = {base: string; title: string; primary: 'desktop' | 'mobile'; width: number; mobileWidth: number; viewHeight: number; fullHeight: number; mobileViewHeight: number; mobileFullHeight: number; zoom: Zoom[]};

const isView = (v: string | null): v is ViewId => VIEWS.some(x => x.value === v);

export function ExhibitViewer({base, title, primary, width, mobileWidth, viewHeight, fullHeight, mobileViewHeight, mobileFullHeight, zoom}: Props) {
  // 서버가 그리는 첫 모습은 작품의 주 폭에 맞춘 탭이다. 공유 링크(?view=, ?zoom=)는 마운트 뒤에 적용한다.
  const [view, setView] = useState<ViewId>(primary === 'mobile' ? 'mobile' : 'scene');
  const [region, setRegion] = useState<string>(zoom[0]?.id ?? '');
  const [shown, setShown] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const v = q.get('view'), z = q.get('zoom');
    if (isView(v)) setView(v);
    if (z && zoom.some(r => r.id === z)) setRegion(z);
  }, [zoom]);

  // 화면에 보이는 배율(표시 폭 / 원본 폭)을 숫자로 알린다. 줄여 보이는 이미지를 원본처럼 말하지 않기 위해서다.
  useEffect(() => {
    const el = stage.current?.querySelector('img');
    if (!el || view === 'detail' || view === 'mobile') { setShown(null); return; }
    // 기준은 캡처 원본 폭이다(srcset 이 720w 를 골라도 배율은 1440 기준으로 말한다).
    const measure = () => setShown(el.clientWidth / width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view, width]);

  const write = (next: {view?: ViewId; zoom?: string}) => {
    const q = new URLSearchParams(window.location.search);
    if (next.view) { if (next.view === (primary === 'mobile' ? 'mobile' : 'scene')) q.delete('view'); else q.set('view', next.view); }
    if (next.zoom) q.set('zoom', next.zoom);
    window.history.replaceState(null, '', q.size ? `${window.location.pathname}?${q}` : window.location.pathname);
  };
  const pick = (v: string) => { setView(v as ViewId); write({view: v as ViewId}); };
  const jump = (r: Zoom) => { setRegion(r.id); write({zoom: r.id}); box.current?.scrollTo({left: r.x, top: r.y}); };
  // 세부 탭을 열 때와 다른 위치를 고르면 그 위치부터 보이게 한다.
  useEffect(() => {
    if (view !== 'detail') return;
    const r = zoom.find(x => x.id === region);
    box.current?.scrollTo({left: r?.x ?? 0, top: r?.y ?? 0});
  }, [view, region, zoom]);

  const pct = (n: number) => `${Math.round(n * 100)}%`;
  return (
    <div className={styles.viewer} data-testid="exhibit-viewer" data-view={view}>
      <Segmented label="작품 보기 방식" value={view} options={VIEWS} onChange={pick} className={styles.tabs} />
      <div ref={stage} className={styles.stage}>
        {view === 'scene' ? (
          <figure className={styles.fit} data-panel="scene">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/desktop-view.webp`} srcSet={`${base}/desktop-view-720.webp 720w, ${base}/desktop-view.webp 1440w`} sizes="(min-width: 1120px) 1056px, 100vw" width={width} height={viewHeight} alt={`${title} ${width}px 첫 화면(대표 장면)`} decoding="async" fetchPriority="high" />
            <figcaption>작품의 첫 화면 뷰포트({width}×{viewHeight}). 잘라낸 히어로가 아니라 브라우저가 처음 보여 주는 그대로입니다.{shown ? ` 지금 ${pct(shown)} 배율로 줄여 보입니다.` : ''} 글자를 실제 크기로 보려면 '세부 1:1'을 여세요.</figcaption>
          </figure>
        ) : null}
        {view === 'full' ? (
          <figure className={styles.fit} data-panel="full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/desktop-full.webp`} width={width} height={fullHeight} alt={`${title} ${width}px 전체 페이지`} decoding="async" />
            <figcaption>전체 작품 {width}×{fullHeight}.{shown ? ` 지금 ${pct(shown)} 배율입니다.` : ''} 끝까지 한 장으로 이어집니다.</figcaption>
          </figure>
        ) : null}
        {view === 'detail' ? (
          <div data-panel="detail">
            <ChipGroup label="확대해 볼 위치" className={styles.regions}>
              {zoom.map(r => <Chip key={r.id} pressed={region === r.id} onClick={() => jump(r)} title={r.note}>{r.label}</Chip>)}
            </ChipGroup>
            <div ref={box} className={styles.zoomBox} tabIndex={0} role="region" aria-label={`${title} 실제 크기 보기(스크롤해서 이동)`} data-testid="zoom-box">
              {/* 축소 없음: CSS 폭이 캡처 폭과 같다. max-width 를 풀어 상위 규칙이 줄이지 못하게 한다. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${base}/desktop-full.webp`} width={width} height={fullHeight} style={{width, height: fullHeight, maxWidth: 'none'}} alt={`${title} ${width}px 전체 페이지를 실제 크기로`} decoding="async" data-actual-size />
            </div>
            <p className={styles.caption}>실제 크기(1:1, 축소 없음). 창 안에서 끌거나 스크롤해 이동합니다. 캡처는 배율 1이라 고해상도 화면에서는 약간 부드럽게 보일 수 있습니다.</p>
          </div>
        ) : null}
        {view === 'mobile' ? (
          <div className={styles.phones} data-panel="mobile">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${base}/mobile-view.webp`} width={mobileWidth} height={mobileViewHeight} style={{width: mobileWidth, maxWidth: '100%', height: 'auto'}} alt={`${title} ${mobileWidth}px 모바일 첫 화면`} decoding="async" data-actual-size />
              <figcaption>모바일 첫 화면 {mobileWidth}×{mobileViewHeight}(실제 크기, {mobileWidth}px보다 좁은 화면에서는 폭에 맞춥니다)</figcaption>
            </figure>
            <figure>
              <div className={styles.phoneScroll} tabIndex={0} role="region" aria-label={`${title} 모바일 전체 페이지(스크롤)`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${base}/mobile-full.webp`} width={mobileWidth} height={mobileFullHeight} style={{width: mobileWidth, maxWidth: 'none', height: mobileFullHeight}} alt={`${title} ${mobileWidth}px 모바일 전체 페이지`} decoding="async" loading="lazy" data-actual-size />
              </div>
              <figcaption>모바일 전체 {mobileWidth}×{mobileFullHeight}(실제 크기, 위아래로 스크롤)</figcaption>
            </figure>
          </div>
        ) : null}
      </div>
    </div>
  );
}
