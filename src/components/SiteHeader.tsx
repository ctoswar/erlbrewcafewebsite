import { useEffect, useState } from 'react';
import { m } from 'motion/react';
import { DURATION, EASE, mobileDrawer } from '../motion';
import { NAV_ITEMS, PAGE_CTA, SITE, type PageKey } from '../lib/site';
import { useScrolled } from '../hooks/useSite';
import { MagneticButton } from './MagneticButton';

interface SiteHeaderProps {
  current: PageKey;
}

export function SiteHeader({ current }: SiteHeaderProps) {
  const scrolled = useScrolled();
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const cta = PAGE_CTA[current];
  const underlineTarget = hovered ?? current;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`rf-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="rf-wrap rf-header__inner">
        <a className="rf-brand" href="/" aria-label="Erlbrew Cafe home">
          <span className="rf-brand__name">{SITE.wordmark}</span>
          <span className="rf-brand__jp" lang="ja">{SITE.katakana}</span>
        </a>

        <nav
          className="rf-nav"
          aria-label="Primary"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = item.key === current;
            const showUnderline = underlineTarget === item.key;
            return (
              <a
                key={item.key}
                className={`rf-nav__link${isCurrent ? ' is-current' : ''}`}
                href={item.href}
                aria-current={isCurrent ? 'page' : undefined}
                onMouseEnter={() => setHovered(item.key)}
                onFocus={() => setHovered(item.key)}
                onBlur={() => setHovered(null)}
              >
                {item.label}
                {showUnderline ? (
                  <m.span
                    className="rf-nav__underline"
                    layoutId="nav-underline"
                    transition={{ duration: DURATION.fast, ease: EASE }}
                  />
                ) : null}
              </a>
            );
          })}
          <MagneticButton
            href={cta.href}
            variant="outline"
            className="rf-btn--nav"
            arrow={false}
          >
            {cta.label}
          </MagneticButton>
        </nav>

        <button
          className={`rf-toggle${open ? ' is-open' : ''}`}
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="rf-toggle__label">{open ? 'Close' : 'Menu'}</span>
          <span className="rf-toggle__icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      <m.nav
        id="site-nav"
        className={`rf-mobile-nav${open ? ' is-open' : ''}`}
        aria-label="Mobile primary"
        initial={false}
        animate={open ? 'open' : 'closed'}
        variants={mobileDrawer}
        aria-hidden={!open}
        inert={!open}
      >
        {NAV_ITEMS.map((item) => {
          const isCurrent = item.key === current;
          return (
            <a
              key={item.key}
              className={`rf-mobile-nav__link${isCurrent ? ' is-current' : ''}`}
              href={item.href}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </a>
          );
        })}
        <MagneticButton
          href={cta.href}
          variant="outline"
          className="rf-mobile-nav__cta"
          arrow={false}
          onClick={() => setOpen(false)}
        >
          {cta.label}
        </MagneticButton>
      </m.nav>
    </header>
  );
}
