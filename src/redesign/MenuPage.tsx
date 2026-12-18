import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import {
  DURATION,
  EASE,
  HERO_TIMING,
  SPRING,
  fadeUp,
  fadeOnly,
} from '../motion';
import { PHOTOS, findHeroDrink, formatPeso, type PhotoSource } from '../lib/menu';
import { SITE } from '../lib/site';
import { usePointerFine } from '../hooks/useSite';
import { useParallax } from '../hooks/useParallax';
import { useMenu } from '../hooks/useMenu';
import { PageShell } from '../components/PageShell';
import { Eyebrow } from '../components/Eyebrow';
import { SplitHeading } from '../components/SplitHeading';
import { MagneticButton } from '../components/MagneticButton';
import { Reveal } from '../components/Reveal';
import { StaggerItem, StaggerList } from '../components/StaggerList';
import { Photo } from '../components/Photo';
import {
  MenuCategorySection,
  type PreviewHandler,
} from '../components/MenuCategorySection';
import {
  IconClock,
  IconClose,
  IconPin,
  IconSearch,
} from '../components/icons';

const PREVIEW_BOX = {
  width: 208,
  height: 276,
  offsetX: 26,
  offsetY: 120,
  margin: 16,
} as const;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const ORDER_STEPS = [
  {
    number: '01',
    title: 'Walk in',
    body: "Order at the counter and stay awhile. We're on Lot 4 Azalea St. corner Advincula Ave. in San Sebastian, Kawit, Cavite 4104.",
  },
  {
    number: '02',
    title: 'Ask at the counter',
    body: "Need your drink packed for the road? Tell us at the counter and we'll check what's possible.",
  },
  {
    number: '03',
    title: 'Bring us to your event',
    body: 'Our mobile coffee cart serves weddings, birthdays, company gatherings and private parties. Send us your date.',
  },
] as const;

export function MenuPage() {
  const reduce = useReducedMotion();
  const finePointer = usePointerFine();
  const showPreview = finePointer && !reduce;

  const categories = useMenu();

  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(() => categories[0]?.id ?? '');
  const [pendingScroll, setPendingScroll] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ photo: PhotoSource; label: string } | null>(null);

  const toolbarRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroY = useParallax(heroRef, 24);

  const previewX = useMotionValue(0);
  const previewY = useMotionValue(0);
  const springX = useSpring(previewX, SPRING.preview);
  const springY = useSpring(previewY, SPRING.preview);

  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = normalizedQuery.length > 0;

  const totalItems = useMemo(
    () => categories.reduce((sum, category) => sum + category.items.length, 0),
    [categories],
  );

  const heroDrink = useMemo(() => findHeroDrink(categories), [categories]);

  const filtered = useMemo(() => {
    if (!normalizedQuery) return categories;
    return categories.map((category) => {
      const categoryMatch =
        category.title.toLowerCase().includes(normalizedQuery) ||
        category.label.toLowerCase().includes(normalizedQuery);
      const items = categoryMatch
        ? category.items
        : category.items.filter(
            (item) =>
              item.name.toLowerCase().includes(normalizedQuery) ||
              item.tags?.some((tag) => tag.toLowerCase().includes(normalizedQuery)),
          );
      return { ...category, items };
    }).filter((category) => category.items.length > 0);
  }, [categories, normalizedQuery]);

  const totalMatches = useMemo(
    () => filtered.reduce((sum, category) => sum + category.items.length, 0),
    [filtered],
  );

  const getStickyOffset = useCallback(() => {
    const headerHeight =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rf-header-h')) ||
      68;
    const toolbarHeight = toolbarRef.current?.offsetHeight ?? 68;
    return headerHeight + toolbarHeight;
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      // Offset chains give the final layout position even while Motion is still
      // animating a layout reflow (e.g. clearing a search mid-transition).
      let layoutTop = 0;
      let node: HTMLElement | null = target;
      while (node) {
        layoutTop += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      const top = layoutTop - getStickyOffset() - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    },
    [getStickyOffset, reduce],
  );

  const handleChip = (id: string) => {
    setActiveId(id);
    setPreview(null);
    if (normalizedQuery) {
      setQuery('');
      setPendingScroll(id);
      return;
    }
    scrollToSection(id);
  };

  useEffect(() => {
    if (!pendingScroll) return;
    const frame = requestAnimationFrame(() => {
      scrollToSection(pendingScroll);
      setPendingScroll(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingScroll, scrollToSection]);

  useEffect(() => {
    setPreview(null);
  }, [normalizedQuery]);

  useEffect(() => {
    if (categories.length === 0) {
      if (activeId !== '') setActiveId('');
      return;
    }
    if (!categories.some((category) => category.id === activeId)) {
      setActiveId(categories[0].id);
    }
  }, [categories, activeId]);

  useEffect(() => {
    if (!isFiltering || filtered.length === 0) return;
    if (!filtered.some((category) => category.id === activeId)) {
      setActiveId(filtered[0].id);
    }
  }, [isFiltering, filtered, activeId]);

  useEffect(() => {
    const update = () => {
      if (normalizedQuery || categories.length === 0) return;
      const probe = getStickyOffset() + 56;
      let current = categories[0].id;
      for (const category of categories) {
        const node = document.getElementById(category.id);
        if (!node) continue;
        if (node.getBoundingClientRect().top <= probe) current = category.id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = categories[categories.length - 1].id;
      setActiveId((previous) => (previous === current ? previous : current));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [categories, normalizedQuery, getStickyOffset]);

  useEffect(() => {
    const container = chipsRef.current;
    if (!container) return;
    const chip = container.querySelector<HTMLElement>(`[data-chip="${activeId}"]`);
    if (!chip) return;
    const left = chip.offsetLeft - (container.clientWidth - chip.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
  }, [activeId, reduce]);

  const positionPreview = (event: PointerEvent<HTMLLIElement>) => {
    previewX.set(
      clamp(
        event.clientX + PREVIEW_BOX.offsetX,
        PREVIEW_BOX.margin,
        window.innerWidth - PREVIEW_BOX.width - PREVIEW_BOX.margin,
      ),
    );
    previewY.set(
      clamp(
        event.clientY - PREVIEW_BOX.offsetY,
        PREVIEW_BOX.margin,
        window.innerHeight - PREVIEW_BOX.height - PREVIEW_BOX.margin,
      ),
    );
  };

  const handleRowEnter: PreviewHandler = (photo, label, event) => {
    if (!showPreview || event.pointerType === 'touch') return;
    positionPreview(event);
    setPreview({ photo, label });
  };

  const handleRowMove: PreviewHandler = (photo, label, event) => {
    if (!showPreview || event.pointerType === 'touch') return;
    positionPreview(event);
    setPreview((previous) => (previous?.label === label ? previous : { photo, label }));
  };

  const handleListLeave = () => setPreview(null);

  return (
    <PageShell current="menu">
      <section className="menu-hero" aria-labelledby="menu-title">
        <div className="rf-wrap">
          <nav className="rf-breadcrumbs" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Menu</span>
          </nav>

          <div className="rf-grid menu-hero__grid">
            <div className="menu-hero__copy">
              <Eyebrow reveal delay={HERO_TIMING.eyebrow}>
                Menu · Kawit, Cavite
              </Eyebrow>
              <SplitHeading
                id="menu-title"
                ariaLabel="The Erlbrew menu in Kawit"
                lines={[
                  <>The Erlbrew menu</>,
                  <>
                    in <em>Kawit</em>
                  </>,
                ]}
              />
              <m.p
                className="rf-lede"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.base,
                  ease: EASE,
                  delay: HERO_TIMING.lede,
                }}
              >
                Hot coffee, iced coffee, matcha, fruit soda, croffles and pastries — made
                to order in Kawit, Cavite. Prices are in Philippine pesos. We're open
                daily, 8 AM to 9 PM.
              </m.p>
              <m.div
                className="menu-hero__facts"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.base,
                  ease: EASE,
                  delay: HERO_TIMING.actions,
                }}
              >
                <span>
                  <IconClock />
                  Open daily · 8 AM – 9 PM
                </span>
                <span>
                  <IconPin />
                  San Sebastian, Kawit, Cavite 4104
                </span>
              </m.div>
            </div>

            <m.div
              className="menu-hero__visual"
              ref={heroRef}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DURATION.slow,
                ease: EASE,
                delay: HERO_TIMING.visual,
              }}
            >
              <svg
                className="menu-hero__steam"
                viewBox="0 0 120 180"
                fill="none"
                aria-hidden="true"
              >
                <path d="M38 172C18 134 58 112 38 76 24 50 48 32 44 8" />
                <path d="M68 160C52 128 86 108 68 76 56 54 76 34 74 14" />
                <path d="M96 170C82 140 108 120 96 92 88 72 102 56 100 40" />
              </svg>
              <m.div className="menu-hero__photo-wrap" style={{ y: heroY }}>
                <div className="menu-hero__frame">
                  <Photo
                    photo={PHOTOS.matcha}
                    alt="Iced matcha latte in a branded Erlbrew Cafe cup"
                    sizes="(max-width: 900px) 78vw, 360px"
                    className="menu-hero__photo"
                    eager
                  />
                </div>
                <span className="menu-hero__caption">
                  {heroDrink ? (
                    <>
                      {heroDrink.label} <span aria-hidden="true">·</span>{' '}
                      {heroDrink.from ? 'from ' : ''}
                      {formatPeso(heroDrink.price)}
                    </>
                  ) : (
                    'Matcha Latte'
                  )}
                </span>
              </m.div>
            </m.div>
          </div>
        </div>
      </section>

      <div className="menu-toolbar" ref={toolbarRef}>
        <div className="rf-wrap menu-toolbar__inner">
          <nav className="menu-tabs" aria-label="Menu categories" ref={chipsRef}>
            {categories.map((category) => {
              const active = category.id === activeId;
              return (
                <a
                  key={category.id}
                  href={`#${category.id}`}
                  data-chip={category.id}
                  className={`menu-chip${active ? ' is-active' : ''}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    handleChip(category.id);
                  }}
                >
                  {active ? (
                    <m.span
                      className="menu-chip__pill"
                      layoutId="menu-pill"
                      transition={{ duration: DURATION.fast, ease: EASE }}
                    />
                  ) : null}
                  <span className="menu-chip__label">{category.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="menu-search">
            <label htmlFor="menu-search" className="rf-visually-hidden">
              Search the menu
            </label>
            <IconSearch className="menu-search__icon" />
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the menu"
              autoComplete="off"
            />
            {query ? (
              <button
                type="button"
                className="menu-search__clear"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <IconClose />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rf-wrap menu-results-wrap" aria-live="polite">
        <AnimatePresence>
          {isFiltering ? (
            <m.p
              className="menu-results"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: DURATION.fast, ease: EASE }}
            >
              {totalMatches > 0
                ? `Showing ${totalMatches} of ${totalItems} items for “${query.trim()}”`
                : `No items matching “${query.trim()}”`}
            </m.p>
          ) : null}
        </AnimatePresence>
      </div>

      {filtered.length > 0 ? (
        <div className="rf-wrap menu-sections">
          <AnimatePresence initial={false}>
            {filtered.map((category) => (
              <MenuCategorySection
                key={category.id}
                category={category}
                index={categories.findIndex((entry) => entry.id === category.id)}
                onRowEnter={handleRowEnter}
                onRowMove={handleRowMove}
                onListLeave={handleListLeave}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : categories.length === 0 ? (
        <m.div
          className="rf-wrap menu-empty"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.base, ease: EASE }}
        >
          <p className="rf-eyebrow">Menu</p>
          <h2 className="rf-section-title">The menu is coming soon.</h2>
          <p className="rf-lede">
            Check back shortly, or call the cafe at{' '}
            <a href="tel:+639273300854">+63 927 330 0854</a> for today's drinks and
            prices.
          </p>
        </m.div>
      ) : (
        <m.div
          className="rf-wrap menu-empty"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.base, ease: EASE }}
        >
          <p className="rf-eyebrow">No matches</p>
          <h2 className="rf-section-title">
            Nothing on the menu matches “{query.trim()}”.
          </h2>
          <p className="rf-lede">
            Try a drink like “matcha”, “latte” or “croffles”, or reset the search to see
            the full menu.
          </p>
          <MagneticButton variant="outline" arrow={false} onClick={() => setQuery('')}>
            Show the full menu
          </MagneticButton>
        </m.div>
      )}

      <div className="rf-wrap">
        <Reveal className="menu-note-wrap">
          <aside className="menu-note" aria-label="A note on ingredients">
            <p>
              <strong>A note on ingredients.</strong> Our drinks and pastries may contain
              milk, gluten, nuts, soy or eggs. If you have an allergy or a dietary
              restriction, tell us before you order and we'll check the ingredients with
              you. Prices are subject to change; the counter has the final word.
            </p>
          </aside>
        </Reveal>
      </div>

      <section className="rf-section rf-section--paper" aria-labelledby="order-title">
        <div className="rf-wrap">
          <div className="rf-section-head">
            <Eyebrow>How to order</Eyebrow>
            <SplitHeading
              as="h2"
              id="order-title"
              ariaLabel="How to order at Erlbrew."
              lines={['How to order at Erlbrew.']}
              delay={0}
              className="rf-section-title"
            />
          </div>

          <StaggerList className="rf-card-grid" stagger={0.09}>
            {ORDER_STEPS.map((step) => (
              <StaggerItem as="article" className="rf-card" key={step.number}>
                <span className="rf-card__num">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </StaggerItem>
            ))}
          </StaggerList>

          <Reveal className="rf-actions" delay={0.08}>
            <MagneticButton href="/events">Ask about the coffee cart</MagneticButton>
            <MagneticButton href="/contact" variant="outline" arrow={false}>
              Find us
            </MagneticButton>
          </Reveal>
        </div>
      </section>

      <section className="menu-cta" aria-labelledby="menu-cta-title">
        <div className="rf-wrap rf-grid menu-cta__grid">
          <div className="menu-cta__copy">
            <Eyebrow tone="light">Come by</Eyebrow>
            <SplitHeading
              as="h2"
              id="menu-cta-title"
              ariaLabel="Visit us in Kawit"
              lines={[
                <>Visit us</>,
                <>
                  in <em>Kawit</em>
                </>,
              ]}
              delay={0}
              className="menu-cta__title"
            />
            <m.p
              className="menu-cta__text"
              variants={reduce ? fadeOnly : fadeUp}
              custom={0.1}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
            >
              We're on Lot 4 Azalea St. corner Advincula Ave. in San Sebastian, Kawit, Cavite 4104. Open
              daily, 8 AM to 9 PM — walk in, call ahead, or message us.
            </m.p>
            <Reveal className="rf-actions" delay={0.15}>
              <MagneticButton href={SITE.mapsUrl} target="_blank" variant="gold">
                Get directions
              </MagneticButton>
              <MagneticButton href="/contact" variant="light" arrow={false}>
                Hours &amp; map
              </MagneticButton>
            </Reveal>
          </div>

          <Reveal className="menu-cta__visual" delay={0.1}>
            <Photo
              photo={PHOTOS.interior}
              alt="Inside Erlbrew Cafe in Kawit, with the welcome sign above the counter"
              sizes="(max-width: 900px) 92vw, 440px"
              className="menu-cta__photo"
            />
          </Reveal>
        </div>
      </section>

      <AnimatePresence>
        {showPreview && preview ? (
          <m.div
            className="rf-preview"
            style={{ x: springX, y: springY }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: DURATION.fast, ease: EASE }}
            aria-hidden="true"
          >
            <Photo
              photo={preview.photo}
              alt=""
              sizes="208px"
              className="rf-preview__img"
            />
            <span className="rf-preview__label">{preview.label}</span>
          </m.div>
        ) : null}
      </AnimatePresence>
    </PageShell>
  );
}
