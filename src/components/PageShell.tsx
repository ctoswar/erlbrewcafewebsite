import type { ReactNode } from 'react';
import type { PageKey } from '../lib/site';
import { PageTransition } from './PageTransition';
import { ScrollProgress } from './ScrollProgress';
import { SiteHeader } from './SiteHeader';

interface PageShellProps {
  current: PageKey;
  children: ReactNode;
}

export function PageShell({ current, children }: PageShellProps) {
  return (
    <>
      <ScrollProgress />
      <SiteHeader current={current} />
      <PageTransition>{children}</PageTransition>
    </>
  );
}
