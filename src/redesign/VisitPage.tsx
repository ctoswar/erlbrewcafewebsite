import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type FormEvent,
  type PointerEvent,
  type SVGProps,
} from 'react';
import {
  AnimatePresence,
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  DURATION,
  EASE,
  HERO_TIMING,
  SPRING,
  fadeOnly,
  fadeUp,
} from '../motion';
import { SITE } from '../lib/site';
import { DAYS, HOURS_LABEL } from '../lib/hours';
import { useManilaStatus, usePointerFine } from '../hooks/useSite';
import { PageShell } from '../components/PageShell';
import { Eyebrow } from '../components/Eyebrow';
import { SplitHeading } from '../components/SplitHeading';
import { MagneticButton } from '../components/MagneticButton';
import { Reveal } from '../components/Reveal';
import { StaggerItem, StaggerList } from '../components/StaggerList';
import { FloatingField } from '../components/FloatingField';
import { OpenBadge } from '../components/OpenBadge';
import {
  IconArrowUpRight,
  IconCheck,
  IconClock,
  IconCopy,
  IconFacebook,
  IconInstagram,
  IconMail,
  IconPhone,
  IconPin,
  IconThreads,
} from '../components/icons';

const TILT = {
  maxDegrees: 7,
  perspective: 1000,
} as const;

const LANDMARK_STEPS = [
  {
    number: '01',
    title: "Head to Wash 'n Spices Auto Oasis",
    body: "We're at Lot 4 Azalea St., Masaito, corner Advincula Ave., Kawit, Cavite 4104. Look for Wash 'n Spices Auto Oasis at the corner.",
  },
  {
    number: '02',
    title: 'Find Unit 1C',
    body: "Erlbrew Cafe is inside Wash 'n Spices Auto Oasis (Unit 1C), at the corner of Azalea Street and Advincula Avenue.",
  },
  {
    number: '03',
    title: "If the entrance isn't clear, call us",
    body: "The Google Maps pin takes you to the cafe. If the entrance is unclear, call +63 927 330 0854 and we'll guide you in. Ask us about parking when you arrive.",
  },
] as const;

const GOOD_TO_KNOW = [
  {
    title: 'Coffee, not a queue',
    body: "Order at the counter. If you're coming with a group, message us first so we can be ready for you.",
  },
  {
    title: 'Events & celebrations',
    body: 'Planning a wedding, birthday or company gathering? Our coffee cart can come to you. Start on the events page.',
  },
  {
    title: 'Questions about the menu',
    body: "Ask about ingredients and allergens before you order. We'll check with you rather than guess.",
  },
] as const;

interface ContactCard {
  key: string;
  label: string;
  value: string;
  sub: string;
  href: string;
  external: boolean;
  copyValue: string;
  copyName: string;
  icon: ComponentType<Omit<SVGProps<SVGSVGElement>, 'children'>>;
}

const CONTACT_CARDS: ContactCard[] = [
  {
    key: 'call',
    label: 'Call',
    value: SITE.phoneDisplay,
    sub: 'Tap to call the cafe',
    href: SITE.phoneHref,
    external: false,
    copyValue: SITE.phoneDisplay,
    copyName: 'Phone number',
    icon: IconPhone,
  },
  {
    key: 'facebook',
    label: 'Message on Facebook',
    value: 'Erlbrew Cafe',
    sub: 'Opens Facebook in a new tab',
    href: SITE.facebook,
    external: true,
    copyValue: SITE.facebook,
    copyName: 'Facebook link',
    icon: IconFacebook,
  },
  {
    key: 'instagram',
    label: 'Message on Instagram',
    value: '@erlbrewcafe',
    sub: 'Opens Instagram in a new tab',
    href: SITE.instagram,
    external: true,
    copyValue: SITE.instagram,
    copyName: 'Instagram link',
    icon: IconInstagram,
  },
  {
    key: 'email',
    label: 'Email',
    value: SITE.email,
    sub: 'Copy the address or open your mail app',
    href: SITE.emailHref,
    external: false,
    copyValue: SITE.email,
    copyName: 'Email address',
    icon: IconMail,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COPY_FEEDBACK_MS = 2400;

interface MessageValues {
  name: string;
  email: string;
  message: string;
}

type MessageField = keyof MessageValues;
type MessageErrors = Partial<Record<MessageField, string>>;
type MessageStatus = 'idle' | 'submitting' | 'success' | 'error';

const EMPTY_MESSAGE: MessageValues = { name: '', email: '', message: '' };
const MESSAGE_FIELD_ORDER: MessageField[] = ['name', 'email', 'message'];

function validateMessage(values: MessageValues): MessageErrors {
  const errors: MessageErrors = {};
  if (!values.name.trim()) errors.name = 'Please add your name.';
  if (!values.email.trim()) {
    errors.email = 'Please add your email.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'That email address looks incomplete.';
  }
  if (!values.message.trim()) errors.message = 'Write a short message for us.';
  return errors;
}

async function writeToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export function VisitPage() {
  const reduce = useReducedMotion();
  const finePointer = usePointerFine();
  const status = useManilaStatus();
  const tiltEnabled = Boolean(finePointer && !reduce);

  const rotateXValue = useMotionValue(0);
  const rotateYValue = useMotionValue(0);
  const rotateX = useSpring(rotateXValue, SPRING.preview);
  const rotateY = useSpring(rotateYValue, SPRING.preview);

  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);
  const copyTimer = useRef<number | null>(null);

  const [messageValues, setMessageValues] = useState<MessageValues>(EMPTY_MESSAGE);
  const [messageErrors, setMessageErrors] = useState<MessageErrors>({});
  const [messageStatus, setMessageStatus] = useState<MessageStatus>('idle');
  // AnimatePresence mounts the success panel after the form exits, so focus it on mount.
  const focusMessageHeading = useCallback((node: HTMLHeadingElement | null) => {
    node?.focus();
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const handleTilt = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!tiltEnabled || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
    rotateYValue.set(relativeX * TILT.maxDegrees);
    rotateXValue.set(-relativeY * TILT.maxDegrees);
  };

  const resetTilt = () => {
    rotateXValue.set(0);
    rotateYValue.set(0);
  };

  const handleCopy = async (card: ContactCard) => {
    setCopyError(false);
    try {
      await writeToClipboard(card.copyValue);
      setCopied(card.key);
    } catch {
      setCopied(null);
      setCopyError(true);
    }
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(null), COPY_FEEDBACK_MS);
  };

  const copiedCard = CONTACT_CARDS.find((card) => card.key === copied);

  const handleMessageChange = (field: MessageField, value: string) => {
    const next = { ...messageValues, [field]: value };
    setMessageValues(next);
    if (messageErrors[field]) {
      const nextErrors = validateMessage(next);
      setMessageErrors((previous) => ({ ...previous, [field]: nextErrors[field] }));
    }
  };

  const handleMessageBlur = (field: MessageField) => {
    const nextErrors = validateMessage(messageValues);
    setMessageErrors((previous) => ({ ...previous, [field]: nextErrors[field] }));
  };

  const resetMessageForm = () => {
    setMessageValues(EMPTY_MESSAGE);
    setMessageErrors({});
    setMessageStatus('idle');
  };

  const handleMessageSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateMessage(messageValues);
    setMessageErrors(nextErrors);
    const firstError = MESSAGE_FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstError) {
      document.getElementById(`visit-${firstError}`)?.focus();
      return;
    }

    setMessageStatus('submitting');
    try {
      const response = await fetch('/api/events/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: messageValues.name.trim(),
          email: messageValues.email.trim(),
          event_type: 'Quick message',
          event_date: null,
          message: messageValues.message.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'The message did not send.');
      setMessageValues(EMPTY_MESSAGE);
      setMessageErrors({});
      setMessageStatus('success');
    } catch {
      setMessageStatus('error');
    }
  };

  return (
    <PageShell current="visit">
      <section className="visit-hero" aria-labelledby="visit-title">
        <div className="rf-wrap">
          <nav className="rf-breadcrumbs" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Contact</span>
          </nav>

          <div className="rf-grid visit-hero__grid">
            <div className="visit-hero__copy">
              <Eyebrow reveal delay={HERO_TIMING.eyebrow}>
                Visit · Kawit, Cavite
              </Eyebrow>
              <SplitHeading
                id="visit-title"
                ariaLabel="Visit Erlbrew Cafe in Kawit"
                lines={[
                  'Visit Erlbrew Cafe',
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
                We're at Lot 4 Azalea St., Masaito, corner Advincula Ave., Kawit,
                Cavite 4104. Open every day, 8 AM to 9 PM. Walk in, call ahead, or send
                us a message.
              </m.p>
              <m.div
                className="rf-actions"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.base,
                  ease: EASE,
                  delay: HERO_TIMING.actions,
                }}
              >
                <MagneticButton href={SITE.mapsUrl} target="_blank" variant="primary">
                  Open in Google Maps
                </MagneticButton>
                <MagneticButton href={SITE.phoneHref} variant="outline" arrow={false}>
                  Call +63 927 330 0854
                </MagneticButton>
              </m.div>
            </div>

            <m.aside
              className="visit-glance"
              aria-label="At a glance"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DURATION.slow,
                ease: EASE,
                delay: HERO_TIMING.visual,
              }}
            >
              <span className="visit-glance__label">Today at Erlbrew</span>
              <OpenBadge status={status} />
              <p className="visit-glance__hours">{HOURS_LABEL}</p>
              <p className="visit-glance__note">Open every day in Kawit, Cavite.</p>
              <p className="visit-glance__address">
                <IconPin />
                Lot 4 Azalea St., Masaito, corner Advincula Ave., Kawit, Cavite 4104, Philippines
                <br />
                Inside Wash 'n Spices Auto Oasis (Unit 1C)
              </p>
            </m.aside>
          </div>
        </div>
      </section>

      <section className="rf-section visit-details" aria-labelledby="details-title">
        <div className="rf-wrap">
          <h2 id="details-title" className="rf-visually-hidden">
            Contact details
          </h2>
          <div className="rf-grid visit-details__grid">
            <div className="visit-info">
              <Reveal className="visit-info__block">
                <span className="rf-label">Address</span>
                <address className="visit-address">
                  Lot 4 Azalea St., Masaito, corner Advincula Ave.
                  <br />
                  Kawit, Cavite 4104, Philippines
                  <br />
                  Inside Wash 'n Spices Auto Oasis (Unit 1C)
                </address>
              </Reveal>

              <Reveal className="visit-info__block" delay={0.06}>
                <div className="visit-info__hours-head">
                  <span className="rf-label">Hours</span>
                  <OpenBadge status={status} compact />
                </div>
                <ul className="hours-table">
                  {DAYS.map((day, index) => {
                    const isToday = index === status.dayIndex;
                    return (
                      <li
                        key={day}
                        className={isToday ? 'is-today' : undefined}
                        aria-current={isToday ? 'date' : undefined}
                      >
                        <span className="hours-table__day">
                          {day}
                          {isToday ? <span className="hours-table__today">Today</span> : null}
                        </span>
                        <span className="hours-table__time">{HOURS_LABEL}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="hours-note">
                  <IconClock />
                  <p>Holiday hours can change. Call ahead if you're making a special trip.</p>
                </div>
              </Reveal>

              <Reveal className="visit-info__block" delay={0.1}>
                <span className="rf-label">Contact</span>
                <p className="visit-info__line">
                  <span>Phone</span>
                  <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
                </p>
                <p className="visit-info__line">
                  <span>Email</span>
                  <a href={SITE.emailHref}>{SITE.email}</a>
                </p>
              </Reveal>

              <Reveal className="visit-info__block" delay={0.14}>
                <span className="rf-label">Follow</span>
                <div className="visit-socials">
                  <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">
                    <IconFacebook /> Facebook
                  </a>
                  <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                    <IconInstagram /> Instagram
                  </a>
                  <a href={SITE.threads} target="_blank" rel="noopener noreferrer">
                    <IconThreads /> Threads
                  </a>
                </div>
              </Reveal>
            </div>

            <Reveal className="visit-map" delay={0.08}>
              <m.a
                className="map-card-v2"
                href={SITE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Erlbrew Cafe in Google Maps (opens in a new tab)"
                style={{
                  rotateX,
                  rotateY,
                  transformPerspective: TILT.perspective,
                }}
                onPointerMove={handleTilt}
                onPointerLeave={resetTilt}
                onPointerCancel={resetTilt}
                onBlur={resetTilt}
                whileHover={reduce ? undefined : { scale: 1.01 }}
                transition={{ duration: DURATION.fast, ease: EASE }}
              >
                <div className="map-card-v2__canvas" aria-hidden="true">
                  <svg className="map-art" viewBox="0 0 800 520" role="presentation">
                    <defs>
                      <pattern
                        id="map-grid"
                        width="40"
                        height="40"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M40 0H0V40"
                          fill="none"
                          stroke="rgba(24,23,20,.05)"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>
                    <rect width="800" height="520" fill="#e8dfd0" />
                    <rect width="800" height="520" fill="url(#map-grid)" />

                    <g fill="#f6f1e8" stroke="rgba(24,23,20,.06)" strokeWidth="1">
                      <rect x="40" y="50" width="190" height="130" rx="10" />
                      <rect x="270" y="30" width="170" height="110" rx="10" />
                      <rect x="520" y="40" width="230" height="120" rx="10" />
                      <rect x="50" y="220" width="150" height="120" rx="10" />
                      <rect x="250" y="190" width="130" height="90" rx="10" />
                      <rect x="540" y="220" width="200" height="130" rx="10" />
                      <rect x="70" y="410" width="200" height="90" rx="10" />
                      <rect x="430" y="380" width="150" height="110" rx="10" />
                      <rect x="630" y="410" width="140" height="90" rx="10" />
                    </g>

                    <g fill="none" strokeLinecap="round">
                      <path
                        d="M-20 392C160 332 300 352 430 292 560 232 680 212 830 152"
                        stroke="#fbf8f2"
                        strokeWidth="36"
                      />
                      <path
                        d="M-20 392C160 332 300 352 430 292 560 232 680 212 830 152"
                        stroke="rgba(24,23,20,.10)"
                        strokeWidth="1"
                        strokeDasharray="10 12"
                      />
                      <path
                        d="M306-20C336 130 378 222 430 292 470 362 498 432 520 540"
                        stroke="#fbf8f2"
                        strokeWidth="28"
                      />
                      <path
                        d="M306-20C336 130 378 222 430 292 470 362 498 432 520 540"
                        stroke="rgba(24,23,20,.10)"
                        strokeWidth="1"
                        strokeDasharray="8 11"
                      />
                      <path
                        d="M120-20C146 120 160 240 150 540"
                        stroke="#f7f2e9"
                        strokeWidth="14"
                      />
                      <path
                        d="M650-20C630 130 610 270 640 540"
                        stroke="#f7f2e9"
                        strokeWidth="14"
                      />
                      <path
                        d="M-20 140C170 160 320 150 470 110 620 70 720 80 830 110"
                        stroke="#f7f2e9"
                        strokeWidth="12"
                      />
                    </g>

                    <g
                      fill="rgba(24,23,20,.55)"
                      fontSize="11"
                      fontFamily="Inter, sans-serif"
                      letterSpacing=".14em"
                    >
                      <text transform="rotate(-12 150 378)">ADVINCULA AVE.</text>
                      <text transform="rotate(74 456 150)">AZALEA ST.</text>
                      <text x="606" y="302" fontSize="9" letterSpacing=".2em">
                        SAN SEBASTIAN
                      </text>
                      <text x="70" y="108" fontSize="9" letterSpacing=".2em">
                        KAWIT, CAVITE
                      </text>
                    </g>

                    <g>
                      <rect
                        x="392"
                        y="262"
                        width="78"
                        height="54"
                        rx="8"
                        fill="#fbf7ef"
                        stroke="rgba(184,147,90,.6)"
                        strokeWidth="1.2"
                        transform="rotate(-12 431 289)"
                      />
                      <text
                        x="431"
                        y="341"
                        textAnchor="middle"
                        fill="rgba(24,23,20,.72)"
                        fontSize="10"
                        fontFamily="Inter, sans-serif"
                        letterSpacing=".08em"
                      >
                        WASH 'N SPICES
                      </text>
                    </g>
                  </svg>
                  <span className="map-pin">
                    <span className="map-pin__pulse" />
                    <span className="map-pin__core">
                      <IconPin />
                    </span>
                  </span>
                </div>

                <div className="map-card-v2__footer">
                  <div>
                    <h3>Erlbrew Cafe</h3>
                    <p>
                      Lot 4 Azalea St., Masaito, corner Advincula Ave., Kawit, Cavite 4104, Philippines.
                      <br />
                      Inside Wash 'n Spices Auto Oasis (Unit 1C).
                    </p>
                  </div>
                  <span className="map-card-v2__cta">
                    Get directions
                    <IconArrowUpRight />
                  </span>
                </div>
              </m.a>

              <div className="rf-note visit-map__note">
                <strong>Before you set out.</strong> The Google Maps pin takes you to the
                cafe. If the entrance is unclear, call us and we'll guide you in. Ask us
                about parking when you arrive.
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="rf-section rf-section--paper" aria-labelledby="contact-title">
        <div className="rf-wrap">
          <div className="rf-section-head">
            <Eyebrow>Contact</Eyebrow>
            <SplitHeading
              as="h2"
              id="contact-title"
              ariaLabel="Call, message or email us."
              lines={['Call, message', 'or email us.']}
              delay={0}
            />
          </div>

          <StaggerList className="contact-grid" stagger={0.08}>
            {CONTACT_CARDS.map((card) => {
              const CardIcon = card.icon;
              const isCopied = copied === card.key;
              return (
                <StaggerItem as="article" className="contact-card" key={card.key} lift>
                  <span className="contact-card__icon" aria-hidden="true">
                    <CardIcon />
                  </span>
                  <span className="contact-card__label">{card.label}</span>
                  <a
                    className="contact-card__value"
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noopener noreferrer' : undefined}
                  >
                    {card.value}
                  </a>
                  <p className="contact-card__sub">{card.sub}</p>
                  <button
                    type="button"
                    className={`copy-btn${isCopied ? ' is-copied' : ''}`}
                    onClick={() => handleCopy(card)}
                    aria-label={`Copy ${card.copyName}`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <m.span
                        key={isCopied ? 'copied' : 'copy'}
                        className="copy-btn__inner"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: DURATION.fast, ease: EASE }}
                      >
                        {isCopied ? (
                          <>
                            <IconCheck /> Copied
                          </>
                        ) : (
                          <>
                            <IconCopy /> Copy
                          </>
                        )}
                      </m.span>
                    </AnimatePresence>
                  </button>
                </StaggerItem>
              );
            })}
          </StaggerList>

          <span className="rf-visually-hidden" role="status" aria-live="polite">
            {copiedCard
              ? `${copiedCard.copyName} copied to clipboard.`
              : copyError
                ? 'Could not copy automatically. Please select and copy the text manually.'
                : ''}
          </span>
        </div>
      </section>

      <section className="rf-section" aria-labelledby="find-title">
        <div className="rf-wrap rf-grid find__grid">
          <div className="find__copy">
            <Eyebrow>Finding us</Eyebrow>
            <SplitHeading
              as="h2"
              id="find-title"
              ariaLabel="Find us on Azalea Street in Kawit."
              lines={['Find us on', 'Azalea Street', 'in Kawit.']}
              delay={0}
            />
            <Reveal delay={0.08}>
              <p className="rf-lede rf-lede--small">
                Look for Wash 'n Spices Auto Oasis at the corner of Azalea Street and
                Advincula Avenue. We're inside, at Unit 1C.
              </p>
            </Reveal>
            <Reveal className="rf-actions" delay={0.14}>
              <MagneticButton href={SITE.mapsUrl} target="_blank" variant="primary">
                Get directions
              </MagneticButton>
              <MagneticButton
                href={SITE.mapsSearchUrl}
                target="_blank"
                variant="outline"
                arrow={false}
              >
                Find us on Google
              </MagneticButton>
            </Reveal>
          </div>

          <StaggerList as="ol" className="landmark-list" stagger={0.14}>
            {LANDMARK_STEPS.map((step) => (
              <StaggerItem as="li" className="landmark" key={step.number}>
                <span className="landmark__num" aria-hidden="true">
                  {step.number}
                </span>
                <div className="landmark__body">
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerList>
        </div>
      </section>

      <section className="rf-section rf-section--paper" aria-labelledby="visit-title-good">
        <div className="rf-wrap">
          <div className="rf-section-head">
            <Eyebrow>Good to know</Eyebrow>
            <SplitHeading
              as="h2"
              id="visit-title-good"
              ariaLabel="Before you visit our Kawit cafe."
              lines={['Before you visit', 'our Kawit cafe.']}
              delay={0}
            />
          </div>
          <StaggerList className="rf-card-grid" stagger={0.09}>
            {GOOD_TO_KNOW.map((item) => (
              <StaggerItem as="article" className="rf-card rf-card--lift" key={item.title} lift>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </StaggerItem>
            ))}
          </StaggerList>
          <Reveal className="rf-actions" delay={0.1}>
            <MagneticButton href="/events">Ask about the coffee cart</MagneticButton>
            <MagneticButton href="/menu" variant="outline" arrow={false}>
              See the menu
            </MagneticButton>
          </Reveal>
        </div>
      </section>

      <section className="rf-section visit-message" aria-labelledby="message-title">
        <div className="rf-wrap rf-grid visit-message__grid">
          <div className="visit-message__copy">
            <Eyebrow>Quick question?</Eyebrow>
            <SplitHeading
              as="h2"
              id="message-title"
              ariaLabel="Send us a short message."
              lines={['Send us a', 'short message.']}
              delay={0}
            />
            <Reveal delay={0.08}>
              <p className="rf-lede rf-lede--small">
                For events, the coffee cart inquiry form asks a few more details so we can
                check your date faster. For everything else, send a short note here.
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="visit-message__alt">
                Planning an event?{' '}
                <a href="/events#inquiry">Use the event inquiry form</a>.
              </p>
            </Reveal>
          </div>

          <Reveal className="visit-message__card" delay={0.1}>
            <AnimatePresence mode="wait" initial={false}>
              {messageStatus === 'success' ? (
                <m.div
                  className="form-success"
                  key="message-success"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: DURATION.base, ease: EASE }}
                >
                  <span className="form-success__icon" aria-hidden="true">
                    <IconCheck />
                  </span>
                  <h3
                    ref={focusMessageHeading}
                    tabIndex={-1}
                    className="form-success__title"
                  >
                    Thank you — your message is in.
                  </h3>
                  <p>We'll reply by email as soon as we can.</p>
                  <MagneticButton variant="outline" arrow={false} onClick={resetMessageForm}>
                    Send another message
                  </MagneticButton>
                </m.div>
              ) : (
                <m.form
                  key="message-form"
                  className="rf-form"
                  noValidate
                  onSubmit={handleMessageSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DURATION.fast, ease: EASE }}
                >
                  <div className="rf-form-grid">
                    <FloatingField
                      id="visit-name"
                      name="visit-name"
                      label="Your name"
                      value={messageValues.name}
                      onChange={(value) => handleMessageChange('name', value)}
                      onBlur={() => handleMessageBlur('name')}
                      error={messageErrors.name}
                      autoComplete="name"
                    />
                    <FloatingField
                      id="visit-email"
                      name="visit-email"
                      label="Email"
                      type="email"
                      value={messageValues.email}
                      onChange={(value) => handleMessageChange('email', value)}
                      onBlur={() => handleMessageBlur('email')}
                      error={messageErrors.email}
                      autoComplete="email"
                      inputMode="email"
                    />
                    <FloatingField
                      id="visit-message"
                      name="visit-message"
                      label="Your message"
                      as="textarea"
                      rows={4}
                      value={messageValues.message}
                      onChange={(value) => handleMessageChange('message', value)}
                      onBlur={() => handleMessageBlur('message')}
                      error={messageErrors.message}
                      full
                    />
                  </div>
                  <div className="rf-form__footer">
                    <MagneticButton
                      type="submit"
                      variant="primary"
                      arrow={false}
                      disabled={messageStatus === 'submitting'}
                    >
                      {messageStatus === 'submitting' ? 'Sending…' : 'Send message'}
                    </MagneticButton>
                    <p className="rf-form__note">
                      We'll only use these details to reply to your message. No newsletter,
                      no spam.
                    </p>
                  </div>
                  <AnimatePresence>
                    {messageStatus === 'error' ? (
                      <m.p
                        className="rf-form__status"
                        role="alert"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: DURATION.fast, ease: EASE }}
                      >
                        Sorry, the form did not send. Please email erlbrewcafe@gmail.com or
                        call +63 927 330 0854.
                      </m.p>
                    ) : null}
                  </AnimatePresence>
                </m.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </section>

      <section className="rf-cta-band" aria-labelledby="visit-cta-title">
        <div className="rf-wrap rf-cta-band__inner">
          <Eyebrow tone="light">See you soon</Eyebrow>
          <SplitHeading
            as="h2"
            id="visit-cta-title"
            ariaLabel="Come for one cup. Stay for the quiet."
            lines={['Come for one cup.', 'Stay for the quiet.']}
            delay={0}
            className="rf-cta-band__title"
          />
          <m.p
            className="rf-cta-band__text"
            variants={reduce ? fadeOnly : fadeUp}
            custom={0.1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
          >
            We're open daily from 8 AM to 9 PM. If you're planning something bigger than a
            coffee run, tell us about it.
          </m.p>
          <Reveal className="rf-actions" delay={0.16}>
            <MagneticButton href={SITE.phoneHref} variant="gold">
              Call the cafe
            </MagneticButton>
            <MagneticButton href="/events" variant="light" arrow={false}>
              Plan an event
            </MagneticButton>
          </Reveal>
          <span className="rf-cta-band__watermark" aria-hidden="true">
            Erlbrew
          </span>
        </div>
      </section>
    </PageShell>
  );
}
