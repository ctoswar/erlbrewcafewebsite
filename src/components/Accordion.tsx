import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { DURATION, EASE } from '../motion';

export interface FaqEntry {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: readonly FaqEntry[];
  idPrefix: string;
}

export function FaqAccordion({ items, idPrefix }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <div className="rf-faq">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${idPrefix}-trigger-${index}`;
        const panelId = `${idPrefix}-panel-${index}`;

        return (
          <div className={`rf-faq__item${isOpen ? ' is-open' : ''}`} key={item.question}>
            <h3 className="rf-faq__heading">
              <button
                id={buttonId}
                type="button"
                className="rf-faq__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span>{item.question}</span>
                <m.span
                  className="rf-faq__icon"
                  aria-hidden="true"
                  animate={{ rotate: isOpen && !reduce ? 45 : 0 }}
                  transition={{ duration: DURATION.fast, ease: EASE }}
                >
                  +
                </m.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <m.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="rf-faq__panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: reduce ? 0.01 : DURATION.fast,
                    ease: EASE,
                  }}
                >
                  <p>{item.answer}</p>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
