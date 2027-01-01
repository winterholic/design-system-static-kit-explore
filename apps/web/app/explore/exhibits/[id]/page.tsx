import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Fragment, Suspense} from 'react';
import {PreviewFrame} from '@/features/explore/PreviewFrame';
import {STATUS_LABEL, candidate, candidateIds} from '@/features/exhibits/exhibits.server';
import {ButtonLink} from '@/ui';
import {ExhibitViewer} from '@/features/exhibits/ExhibitViewer';
import {FORMS, formOfExhibit} from '@/features/explore/presentation.mjs';
import styles from '@/features/exhibits/exhibits.module.css';

type Props = {params: Promise<{id: string}>};
export const dynamicParams = false;
export const generateStaticParams = () => candidateIds().map(id => ({id}));
export async function generateMetadata({params}: Props) {
  const c = candidate((await params).id);
  return {title: c ? `${c.record.title} · 검수 대기 후보` : '전시를 찾을 수 없음'};
}

const VIEWPORTS = ['1440', '768', '390'] as const;

export default async function ExhibitPage({params}: Props) {
  const {id} = await params;
  const c = candidate(id);
  if (!c) notFound();
  const {record: r, provenance: p, blueprint: bp, input, browser, core, gaps, alts} = c;
  const base = `/explore/exhibits/${id}`;
  const pres = r.presentation, {form: formId} = formOfExhibit(r), form = FORMS[formId];
  const renderRevision = p.composed ? (p.composed.renderRevision ?? '기록 없음(요청하지 않음: 구형 렌더 규칙)') : (bp.materials?.renderRevision ?? '기록 없음(확인 못함)');
  const pickIds = new Set(p.picks.map(k => k.ref.id));
  const composedRefs = (p.composed?.refs ?? []).filter(x => !pickIds.has(x.id));
  const command = `node scripts/flagship-candidates/generate.mjs --verify   # Core ${core.version} (${core.sourceCommit?.slice(0, 7) ?? '커밋 확인 못함'})`;

  return (
    <div className="page">
      <p className={styles.crumb}><Link href="/explore" prefetch={false}>Exhibition</Link> / <Link href="/explore/exhibits" prefetch={false}>Flagship 후보</Link></p>
      <div className={styles.head}>
        <div>
          <h1 className="page-title">{r.title}</h1>
          <p><span className={styles.status} data-testid="exhibit-status">{r.status} · {STATUS_LABEL[r.status]}</span> {r.genre} · {form.label} · 주 폭 {pres?.primaryWidth ?? 1440}px · 과업 {r.task}</p>
        </div>
        <ButtonLink href={`${base}/render`} variant="secondary" newTab>새 창으로 전체 화면</ButtonLink>
      </div>
      <p className={styles.note}>이 결과는 <strong>사람의 독립 시각 검수를 기다리는 후보</strong>입니다. 승인 flagship이 아니며 제작자(AI)의 관찰은 승인 근거가 아닙니다. 모든 데이터는 가상이고 정렬·검색·결제 같은 동작은 없습니다.</p>
      <p style={{maxWidth: '62rem'}}>{r.summary}</p>

      <section aria-labelledby="s-work">
        <h2 className="section-title" id="s-work">작품 보기</h2>
        <p className={styles.viewLead}>{form.why} 아래 네 보기는 모두 실제 브라우저 캡처입니다.</p>
        <ExhibitViewer base={`${base}/preview`} title={r.title} primary={form.primary} width={pres?.primaryWidth ?? 1440} mobileWidth={pres?.mobileWidth ?? 390}
          viewHeight={900} fullHeight={browser['1440'].height} mobileViewHeight={844} mobileFullHeight={browser['390'].height} zoom={pres?.zoom ?? []} />
      </section>

      <section className={styles.section} aria-labelledby="s-live">
        <h2 className="section-title" id="s-live">실제 동작 확인(라이브 렌더)</h2>
        <Suspense fallback={<div aria-label="미리보기 준비 중" />}>
          <PreviewFrame src={`${base}/render`} title={`${r.title} 렌더 결과`} defaultDevice={form.primary} />
        </Suspense>
      </section>

      <section className={styles.section} aria-labelledby="s-intent">
        <h2 className="section-title" id="s-intent">설계 의도와 과업 흐름</h2>
        <dl className={styles.gates}>
          <dt>이용자</dt><dd>{r.intent.users}</dd>
          <dt>과업</dt><dd>{r.intent.task}</dd>
          <dt>의도</dt><dd>{r.intent.why}</dd>
        </dl>
        <h3 style={{marginTop: 'var(--space-5)'}}>과업 흐름</h3>
        <ol className={styles.flow}>{r.taskFlow.map(s => <li key={s.step}><strong>{s.step}.</strong> {s.detail}</li>)}</ol>
      </section>

      <section className={styles.section} aria-labelledby="s-decisions">
        <h2 className="section-title" id="s-decisions">결정 기록</h2>
        {r.decisions.map(d => (
          <div className={styles.decision} key={d.what}>
            <h3>{d.what}</h3>
            <dl>
              <dt>선택</dt><dd>{d.chosen}</dd>
              <dt>검토한 대안</dt><dd><ul>{d.alternatives.map(a => <li key={a}>{a}</li>)}</ul></dd>
              <dt>이유</dt><dd>{d.why}</dd>
            </dl>
          </div>
        ))}
        <h3>비교한 대안 렌더</h3>
        <p style={{maxWidth: '62rem'}}>선택 전에 실제로 조립해 본 결과입니다(첫 화면 캡처). 같은 과업·같은 콘텐츠이며 재료와 구조만 다릅니다.</p>
        <ul className={styles.alts}>
          {alts.map(a => (
            <li key={a.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.thumb} src={`${base}/alt/${a.id}`} alt={`${a.note} 첫 화면 캡처`} loading="lazy" />
              <p><strong>{a.note}</strong></p>
              <p className={styles.mono}>{a.picks.join(' · ')}</p>
              <p className={styles.mono}>outputDigest {a.outputDigest.slice(0, 16)}…</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="s-materials">
        <h2 className="section-title" id="s-materials">사용 재료 (정확한 ref)</h2>
        <p style={{maxWidth: '62rem'}}>Core compose가 고른 재료의 id·revision·digest입니다. 재료별 상세 주소는 아직 없어 링크 대신 ref 전체를 적었습니다(TG-16). 원본은 <a href={`${base}/files/provenance.json`}>provenance.json</a>입니다.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th scope="col">종류</th><th scope="col">id</th><th scope="col">revision</th><th scope="col">digest</th><th scope="col">선택 경로</th></tr></thead>
            <tbody>{p.picks.map(k => <tr key={k.ref.id}><td>{k.kind}</td><td className={styles.mono}>{k.ref.id}</td><td>{k.ref.revision}</td><td className={styles.mono}>{k.ref.digest}</td><td>{k.how}</td></tr>)}</tbody>
          </table>
        </div>
        <h3 style={{marginTop: 'var(--space-5)'}}>구성 재료 (조립이 함께 끌어온 것)</h3>
        <p style={{maxWidth: '62rem'}}>provenance.composed.refs의 exact ref입니다.{composedRefs.some(x => !x.ref) ? ' ref가 null인 항목은 색인에서 풀지 못한 것입니다.' : ''}</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th scope="col">id</th><th scope="col">revision</th><th scope="col">digest</th></tr></thead>
            <tbody>{composedRefs.map(x => <tr key={x.id}><td className={styles.mono}>{x.id}</td><td>{x.ref?.revision ?? '확인 못함'}</td><td className={styles.mono}>{x.ref?.digest ?? '확인 못함'}</td></tr>)}</tbody>
          </table>
        </div>
        <dl className={styles.gates}>
          <dt>Core</dt><dd>{core.version} · 커밋 <span className={styles.mono}>{core.sourceCommit ?? '확인 못함'}</span></dd>
          <dt>계약</dt><dd>contract {p.contractVersion} · catalog {p.catalogVersion}</dd>
          <dt>색인</dt><dd className={styles.mono}>catalog {p.index.catalogDigest}</dd>
          <dt>렌더</dt><dd>renderRevision {renderRevision}{p.composed?.renderRevisionNote ? ` · ${p.composed.renderRevisionNote}` : ''}</dd>
          <dt>출력</dt><dd className={styles.mono}>outputDigest {p.outputDigest}</dd>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="s-custom">
        <h2 className="section-title" id="s-custom">custom 영역</h2>
        <p data-testid="custom-count" style={{maxWidth: '62rem'}}><strong>{r.customRegions.length}개.</strong> {r.customNote}</p>
      </section>

      <section className={styles.section} aria-labelledby="s-verify">
        <h2 className="section-title" id="s-verify">검증 결과</h2>
        <dl className={styles.gates}>
          <dt>조립</dt><dd>validate {p.validation.ok ? '통과' : '실패'}, quality {p.quality.grade} {p.quality.score}(자동 점검이며 미감 점수가 아님)</dd>
          {VIEWPORTS.map(w => <Fragment key={w}><dt>{w}px</dt><dd>문서 높이 {browser[w].height}px · 가로 넘침 {browser[w].overflowX ? '있음' : '없음'} · 콘솔 오류 {browser[w].consoleErrors}</dd></Fragment>)}
          <dt>접근성</dt><dd>자동 검사(axe) 위반 {browser.axe?.violations.length ?? 0}건{browser.axe?.violations.length ? ': ' + browser.axe.violations.map(v => `${v.id}(${v.impact}) ${v.nodes}곳`).join(', ') : ''}. 수동 점검은 하지 않았습니다.</dd>
          <dt>재생성</dt><dd>같은 입력에서 같은 outputDigest 확인: <code>{command}</code></dd>
        </dl>
        <h3 style={{marginTop: 'var(--space-5)'}}>제작자 관찰 (승인 아님)</h3>
        <ul className={styles.obs}>{r.observations.map(o => <li key={o.viewport}><strong>{o.viewport}px</strong> {o.text}</li>)}</ul>
        <h3>게이트 상태</h3>
        <dl className={styles.gates}>{Object.entries(r.gates).map(([g, v]) => <Fragment key={g}><dt>{g}</dt><dd><span className={styles.gate}>{v.state}</span>{v.note}</dd></Fragment>)}</dl>
      </section>

      <section className={styles.section} aria-labelledby="s-gaps">
        <h2 className="section-title" id="s-gaps">툴킷 gap</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th scope="col">id</th><th scope="col">상태</th><th scope="col">종류</th><th scope="col">내용</th><th scope="col">재현 입력</th></tr></thead>
            <tbody>{gaps.map(g => <tr key={g.id}><td>{g.id}</td><td>{g.status}<br />{g.resolution}</td><td>{g.gapType}</td><td>{g.title}<br />수용 기준: {g.acceptance}</td><td>{g.repro}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="s-export">
        <h2 className="section-title" id="s-export">내보내기와 편집</h2>
        <ul className={styles.links}>
          <li><a href={`${base}/render`}>index.html(렌더 그대로)</a></li>
          <li><a href={`${base}/files/input.json`}>input.json(조립 입력)</a></li>
          <li><a href={`${base}/files/blueprint.json`}>blueprint.json</a></li>
          <li><a href={`${base}/files/compile-manifest.json`}>compile-manifest.json</a></li>
          <li><a href={`${base}/files/provenance.json`}>provenance.json</a></li>
        </ul>
        <p style={{maxWidth: '62rem'}}>Studio에서 어디까지 편집되는지는 확인하지 않았습니다(미완료). 조립 입력은 Core ./compose의 content·structure이며 재생성 스크립트는 저장소의 scripts/flagship-candidates에 있습니다. 입력 질의: {input.args.query}</p>
      </section>
    </div>
  );
}
