import {CopyButton} from './CopyButton';
import {cx} from './cx';
import styles from './code-block.module.css';

/** 복사 버튼이 붙은 코드 블록. 긴 줄은 블록 안에서만 가로로 스크롤한다. 문장형 프롬프트는 wrap 으로 줄을 접는다. */
export function CodeBlock({code, caption, className, wrap}: {code: string; caption?: string; className?: string; wrap?: boolean}) {
  return (
    <div className={cx(styles.block, className)} data-code-block>
      <div className={styles.bar}>
        <span className={styles.caption}>{caption ?? ''}</span>
        <CopyButton text={code} />
      </div>
      <pre tabIndex={0} className={wrap ? styles.wrap : undefined}><code>{code}</code></pre>
    </div>
  );
}
