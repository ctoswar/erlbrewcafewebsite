import type { CSSProperties, PointerEvent } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import {
  DURATION,
  EASE,
  ROW_STAGGER,
  VIEWPORT_SOFT,
  menuRow,
  menuRowReduced,
  staggerGroup,
  staggerGroupReduced,
} from '../motion';
import { formatPeso, type MenuCategory, type PhotoSource } from '../lib/menu';
import { Reveal } from './Reveal';

export type PreviewHandler = (
  photo: PhotoSource,
  label: string,
  event: PointerEvent<HTMLLIElement>,
) => void;

interface MenuCategorySectionProps {
  category: MenuCategory;
  index: number;
  onRowEnter: PreviewHandler;
  onRowMove: PreviewHandler;
  onListLeave: () => void;
}

export function MenuCategorySection({
  category,
  index,
  onRowEnter,
  onRowMove,
  onListLeave,
}: MenuCategorySectionProps) {
  const reduce = useReducedMotion();
  const columns = category.sizes?.length ?? 1;
  const columnLabels = category.sizes ?? ['Price'];
  const style = { '--price-cols': columns } as CSSProperties;

  return (
    <m.section
      id={category.id}
      className="menu-section"
      aria-labelledby={`${category.id}-title`}
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: DURATION.fast, ease: EASE }}
    >
      <div className="rf-grid menu-section__grid">
        <div className="menu-section__intro">
          <Reveal>
            <span className="menu-section__index" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h2 id={`${category.id}-title`} className="rf-section-title">
              {category.title}
            </h2>
            {category.ja ? (
              <span className="menu-section__ja" lang="ja">
                {category.ja}
              </span>
            ) : null}
            {category.description ? (
              <p className="menu-section__desc">{category.description}</p>
            ) : null}
            {category.meta ? (
              <span className="menu-section__meta">{category.meta}</span>
            ) : null}
          </Reveal>
        </div>

        <div className="menu-section__body" style={style}>
          <div className="menu-table__head" aria-hidden="true">
            <span>Item</span>
            <span className="menu-table__sizes">
              {columnLabels.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </span>
          </div>

          <m.ul
            className="menu-list"
            variants={reduce ? staggerGroupReduced(0) : staggerGroup(0, ROW_STAGGER)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_SOFT}
            onPointerLeave={onListLeave}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {category.items.map((item) => (
                <m.li
                  key={item.id}
                  className="menu-row"
                  layout="position"
                  variants={reduce ? menuRowReduced : menuRow}
                  exit="exit"
                  onPointerEnter={(event) =>
                    onRowEnter(item.image ?? category.image, item.name, event)
                  }
                  onPointerMove={(event) =>
                    onRowMove(item.image ?? category.image, item.name, event)
                  }
                >
                  <div className="menu-row__inner">
                    <div className="menu-row__main">
                      <span className="menu-row__name">{item.name}</span>
                      {item.tags?.length ? (
                        <span className="menu-row__tags">
                          {item.tags.map((tag) => (
                            <m.span
                              key={tag}
                              className={`menu-tag menu-tag--${tag.toLowerCase()}`}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: DURATION.fast, ease: EASE }}
                            >
                              {tag}
                            </m.span>
                          ))}
                        </span>
                      ) : null}
                      <span className="menu-row__leader" aria-hidden="true" />
                    </div>

                    <span className="menu-row__prices">
                      {item.prices.map((price, priceIndex) =>
                        price === null ? (
                          <span
                            className="menu-row__price menu-row__price--empty"
                            key={priceIndex}
                            aria-hidden="true"
                          >
                            —
                          </span>
                        ) : (
                          <span className="menu-row__price" key={priceIndex}>
                            {category.sizes?.[priceIndex] ? (
                              <span className="rf-visually-hidden">
                                {category.sizes[priceIndex]}{' '}
                              </span>
                            ) : null}
                            {formatPeso(price)}
                          </span>
                        ),
                      )}
                    </span>
                  </div>
                </m.li>
              ))}
            </AnimatePresence>
          </m.ul>
        </div>
      </div>
    </m.section>
  );
}
