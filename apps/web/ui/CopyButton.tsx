'use client';

import {useRef, useState} from 'react';
import {cx} from './cx';
import styles from './code-block.module.css';

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* 권한 거부면 아래 대체 경로 */ }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  return ok;
}

/** 텍스트를 클립보드에 복사한다. 결과는 버튼 글자와 aria-live 영역에 함께 알린다. */
export function CopyButton({text, label = '복사', className}: {text: string; label?: string; className?: string}) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onClick = async () => {
    const ok = await writeClipboard(text);
    setState(ok ? 'done' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
  };
  return (
    <>
      <button type="button" className={cx(styles.copy, className)} onClick={onClick} data-copy-button>
        {state === 'done' ? '복사됨' : state === 'failed' ? '복사 실패' : label}
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">{state === 'done' ? '클립보드에 복사했습니다' : state === 'failed' ? '복사하지 못했습니다. 직접 선택해 복사하세요' : ''}</span>
    </>
  );
}
