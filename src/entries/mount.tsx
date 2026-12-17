import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { LazyMotion, MotionConfig, domMax } from 'motion/react';

/** Mounts a redesigned page inside the shared Motion configuration. */
export function mountPage(rootId: string, page: ReactNode): void {
  const container = document.getElementById(rootId);
  if (!container) return;

  createRoot(container).render(
    <StrictMode>
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">{page}</MotionConfig>
      </LazyMotion>
    </StrictMode>,
  );
}
