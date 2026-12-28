interface LogoProps {
  className?: string;
}

/** Two nested structural corners form the F. The mark follows the wordmark's ink color. */
export function Logo({ className = '' }: LogoProps) {
  return <strong className={`framebase-logo ${className}`}>FrameBase</strong>;
}

export function LogoMark({ className = '' }: LogoProps) {
  return <i aria-label="FrameBase" role="img" className={`framebase-mark ${className}`} />;
}
