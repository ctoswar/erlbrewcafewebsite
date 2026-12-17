import {
  useCallback,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { AnimatePresence, m, useReducedMotion, useScroll, useSpring } from 'motion/react';
import {
  DURATION,
  EASE,
  HERO_TIMING,
  SPRING,
  fadeOnly,
  fadeUp,
} from '../motion';
import { PHOTOS } from '../lib/menu';
import { EVENT_TYPES, SITE } from '../lib/site';
import { useParallax } from '../hooks/useParallax';
import { PageShell } from '../components/PageShell';
import { Eyebrow } from '../components/Eyebrow';
import { SplitHeading } from '../components/SplitHeading';
import { MagneticButton } from '../components/MagneticButton';
import { Reveal } from '../components/Reveal';
import { StaggerItem, StaggerList } from '../components/StaggerList';
import { Photo } from '../components/Photo';
import { Marquee } from '../components/Marquee';
import { FaqAccordion, type FaqEntry } from '../components/Accordion';
import { FloatingField } from '../components/FloatingField';
import {
  IconCheck,
  IconFacebook,
  IconInstagram,
  IconPin,
} from '../components/icons';

const EVENT_TYPE_STRIP = ['Weddings', 'Birthdays', 'Corporate', 'Markets', 'Private parties'] as const;

const BRING_CARDS = [
  {
    number: '01',
    title: 'Mobile bar setup',
    body: 'We arrive early, set up the coffee bar and tidy away at the end, so the service fits quietly into your programme.',
  },
  {
    number: '02',
    title: 'Espresso & iced coffee',
    body: 'Americanos, lattes, Spanish lattes, mochas and iced drinks from the same menu we serve in the cafe.',
  },
  {
    number: '03',
    title: 'Matcha & non-coffee',
    body: "Matcha lattes, fruit soda and chocolate drinks, so there's something for guests who don't drink coffee.",
  },
  {
    number: '04',
    title: "Pastries, if you'd like",
    body: 'Ask us what pastries can travel with the cart for your guest count.',
  },
] as const;

const OCCASIONS = [
  {
    title: 'Weddings',
    body: 'An espresso bar for the reception, the after-party or the quiet hour before the program starts.',
  },
  {
    title: 'Birthdays',
    body: "For milestone parties, intimate dinners and kids' celebrations where the grown-ups need a real cup.",
  },
  {
    title: 'Company gatherings',
    body: 'Team days, launches, trainings and client events in Kawit and around Cavite.',
  },
  {
    title: 'Markets & private parties',
    body: 'Pop-ups, bazaars, reunions and other gatherings where a coffee cart fits right in.',
  },
  {
    title: 'At the cafe',
    body: "Thinking of using the cafe itself? Message us with your plan and we'll tell you what's possible.",
  },
  {
    title: 'Something else?',
    body: "If your event doesn't fit a label, describe it in the form. We'll tell you honestly whether we're a good fit.",
  },
] as const;

const STEPS = [
  {
    number: '01',
    title: 'Tell us the basics',
    body: 'Your date, venue, estimated number of guests and the kind of event. A rough idea is enough to start.',
  },
  {
    number: '02',
    title: 'We confirm the details',
    body: "We'll reply with availability, a menu suggestion and a quote. If we can't serve your date or location, we'll say so.",
  },
  {
    number: '03',
    title: 'Plan the menu',
    body: "Once the date works, we'll shape the drink list around your guests, the time of day and what you'd like served.",
  },
  {
    number: '04',
    title: 'We bring the cart',
    body: "On the day, we set up and serve your guests. You keep the guest list; we'll keep the coffee coming.",
  },
] as const;

/* TODO: replace these placeholder packages with Erlbrew's real coffee cart pricing. */
const PACKAGES = [
  {
    name: 'The Coffee Bar',
    tagline: 'For intimate gatherings.',
    guests: 'Up to 30 guests (TODO)',
    price: '₱ TODO',
    popular: false,
    includes: [
      'Espresso & iced coffee bar',
      'Barista service',
      'Cups & napkins',
      '2 hours of service (TODO)',
    ],
  },
  {
    name: 'The Celebration',
    tagline: 'For weddings and big milestones.',
    guests: 'Up to 60 guests (TODO)',
    price: '₱ TODO',
    popular: true,
    includes: [
      'Espresso, iced coffee & matcha menu',
      'Two baristas (TODO)',
      'Custom drink menu',
      'Cups & branding',
      '3 hours of service (TODO)',
    ],
  },
  {
    name: 'The Full Table',
    tagline: 'For company days and large parties.',
    guests: 'Up to 100 guests (TODO)',
    price: '₱ TODO',
    popular: false,
    includes: [
      'Everything in The Celebration',
      'Pastry tray (TODO)',
      'Extended service (TODO)',
      'Custom cart signage (TODO)',
    ],
  },
] as const;

const EVENT_FAQS: readonly FaqEntry[] = [
  {
    question: 'Do you travel outside Kawit for events?',
    answer:
      "We are based in Kawit, Cavite. Send us your venue and event date and we will confirm whether we can serve your location.",
  },
  {
    question: 'How much does the mobile coffee cart cost?',
    answer:
      'Every event is different. Send your date, venue and estimated number of guests and we will put together a quote for you.',
  },
  {
    question: 'What events do you serve?',
    answer:
      'We bring the cart to weddings, birthdays, company gatherings, markets and private parties.',
  },
  {
    question: 'Can we choose the drinks?',
    answer:
      'Tell us what you have in mind. We will help you choose a coffee and matcha menu that fits your event.',
  },
  {
    question: 'How do we check your availability?',
    answer:
      'Send the inquiry form on this page or message us on Facebook or Instagram with your date. We will reply with availability and next steps.',
  },
];

const FIELD_ORDER = [
  'name',
  'email',
  'phone',
  'event_type',
  'event_date',
  'guests',
  'venue',
  'message',
] as const;

type EventField = (typeof FIELD_ORDER)[number];
type EventValues = Record<EventField, string>;
type EventErrors = Partial<Record<EventField, string>>;
type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const EMPTY_VALUES: EventValues = {
  name: '',
  email: '',
  phone: '',
  event_type: '',
  event_date: '',
  guests: '',
  venue: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getManilaToday(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
}

function validateEventForm(values: EventValues): EventErrors {
  const errors: EventErrors = {};

  if (!values.name.trim()) errors.name = 'Please add your name.';
  if (!values.email.trim()) {
    errors.email = 'Please add your email.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'That email address looks incomplete.';
  }
  if (!values.event_type) errors.event_type = 'Choose an event type.';
  if (!values.event_date) {
    errors.event_date = 'Choose an event date.';
  } else if (values.event_date < getManilaToday()) {
    errors.event_date = 'Choose today or a future date.';
  }
  if (values.guests.trim()) {
    const guests = Number(values.guests);
    if (!Number.isInteger(guests) || guests < 1) {
      errors.guests = 'Enter at least 1 guest.';
    }
  }
  if (!values.message.trim()) errors.message = 'Tell us a little about the event.';

  return errors;
}

export function EventsPage() {
  const reduce = useReducedMotion();

  const [values, setValues] = useState<EventValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<EventErrors>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  // AnimatePresence mounts the success panel after the form exits, so focus it on mount.
  const focusSuccessHeading = useCallback((node: HTMLHeadingElement | null) => {
    node?.focus();
  }, []);

  const collageMainRef = useRef<HTMLDivElement>(null);
  const collageTopRef = useRef<HTMLDivElement>(null);
  const collageBottomRef = useRef<HTMLDivElement>(null);
  const mainY = useParallax(collageMainRef, 24);
  const topY = useParallax(collageTopRef, 44);
  const bottomY = useParallax(collageBottomRef, 32);

  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 72%'],
  });
  const lineScale = useSpring(scrollYProgress, SPRING.progress);
  const scaleY = reduce ? 1 : lineScale;

  const handleChange = (field: EventField, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) {
      const nextErrors = validateEventForm(next);
      setErrors((previous) => ({ ...previous, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field: EventField) => {
    const nextErrors = validateEventForm(values);
    setErrors((previous) => ({ ...previous, [field]: nextErrors[field] }));
  };

  const resetForm = () => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setStatus('idle');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateEventForm(values);
    setErrors(nextErrors);
    const firstError = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }

    setStatus('submitting');

    const extras: string[] = [];
    if (values.phone.trim()) extras.push(`Phone: ${values.phone.trim()}`);
    if (values.guests.trim()) extras.push(`Estimated guests: ${values.guests.trim()}`);
    if (values.venue.trim()) extras.push(`Venue or area: ${values.venue.trim()}`);
    const fullMessage =
      (extras.length ? `${extras.join('\n')}\n\n` : '') + values.message.trim();

    try {
      const response = await fetch('/api/events/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          event_type: values.event_type,
          event_date: values.event_date || null,
          message: fullMessage,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'The message did not send.');
      setValues(EMPTY_VALUES);
      setErrors({});
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <PageShell current="events">
      <section className="event-hero" aria-labelledby="event-hero-title">
        <div className="rf-wrap">
          <nav className="rf-breadcrumbs" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Events</span>
          </nav>

          <div className="rf-grid event-hero__grid">
            <div className="event-hero__copy">
              <Eyebrow reveal delay={HERO_TIMING.eyebrow}>
                Coffee cart · Kawit, Cavite
              </Eyebrow>
              <SplitHeading
                id="event-hero-title"
                ariaLabel="A coffee cart for your wedding, birthday or team day"
                lines={[
                  'A coffee cart for your',
                  'wedding, birthday',
                  <>
                    or <em>team day</em>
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
                Erlbrew is a coffee shop in Kawit, Cavite — and a mobile coffee cart that
                travels to celebrations. Weddings, birthdays, company gatherings, markets,
                private parties: tell us the date, and we'll help you work out the coffee.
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
                <MagneticButton href="#inquiry">Send an event inquiry</MagneticButton>
                <MagneticButton href="/menu" variant="outline" arrow={false}>
                  See the drinks
                </MagneticButton>
              </m.div>
            </div>

            <m.div
              className="event-collage"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DURATION.slow,
                ease: EASE,
                delay: HERO_TIMING.visual,
              }}
            >
              <span className="event-collage__ring" aria-hidden="true" />
              <div className="event-collage__layer event-collage__layer--top" ref={collageTopRef}>
                <m.div className="event-collage__inner" style={{ y: topY }}>
                  <Photo
                    photo={PHOTOS.interior}
                    alt="The Erlbrew Cafe counter in Kawit, Cavite"
                    sizes="(max-width: 900px) 42vw, 250px"
                    className="event-collage__photo"
                  />
                </m.div>
              </div>
              <div
                className="event-collage__layer event-collage__layer--main"
                ref={collageMainRef}
              >
                <m.div className="event-collage__inner" style={{ y: mainY }}>
                  <Photo
                    photo={PHOTOS.matcha}
                    alt="Iced matcha latte in a branded Erlbrew Cafe cup"
                    sizes="(max-width: 900px) 58vw, 360px"
                    className="event-collage__photo"
                    eager
                  />
                  <span className="event-collage__caption">
                    Made to order, at your venue
                  </span>
                </m.div>
              </div>
              <div
                className="event-collage__layer event-collage__layer--bottom"
                ref={collageBottomRef}
              >
                <m.div className="event-collage__inner" style={{ y: bottomY }}>
                  <Photo
                    photo={PHOTOS.strawberryCroffles}
                    alt="Strawberry cream croffles from Erlbrew Cafe"
                    sizes="(max-width: 900px) 40vw, 220px"
                    className="event-collage__photo"
                  />
                </m.div>
              </div>
              <span className="event-collage__badge">
                <IconPin />
                Kawit &amp; nearby
              </span>
            </m.div>
          </div>
        </div>
      </section>

      <section className="rf-section" aria-labelledby="bring-title">
        <div className="rf-wrap">
          <div className="rf-section-head">
            <Eyebrow>What we bring</Eyebrow>
            <SplitHeading
              as="h2"
              id="bring-title"
              ariaLabel="A proper coffee bar for weddings and birthdays."
              lines={['A proper coffee bar', 'for weddings and birthdays.']}
              delay={0}
            />
            <Reveal delay={0.08}>
              <p>
                We set up at your venue and make drinks to order, so your guests get a
                fresh cup instead of a queue at a machine.
              </p>
            </Reveal>
          </div>

          <StaggerList className="rf-card-grid rf-card-grid--4" stagger={0.09}>
            {BRING_CARDS.map((card) => (
              <StaggerItem
                as="article"
                className="rf-card rf-card--lift"
                key={card.number}
                lift
              >
                <span className="rf-card__num">{card.number}</span>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </StaggerItem>
            ))}
          </StaggerList>
        </div>
      </section>

      <section className="rf-section rf-section--paper" aria-labelledby="occasions-title">
        <div className="rf-wrap">
          <div className="rf-section-head">
            <Eyebrow>Occasions</Eyebrow>
            <SplitHeading
              as="h2"
              id="occasions-title"
              ariaLabel="Weddings, birthdays and company gatherings."
              lines={['Weddings, birthdays', 'and company gatherings.']}
              delay={0}
            />
          </div>
        </div>

        <Marquee items={EVENT_TYPE_STRIP} label="Event types we serve" />

        <div className="rf-wrap">
          <StaggerList className="rf-occasion-grid" stagger={0.06}>
            {OCCASIONS.map((occasion) => (
              <StaggerItem as="article" className="rf-occasion" key={occasion.title}>
                <h3>{occasion.title}</h3>
                <p>{occasion.body}</p>
              </StaggerItem>
            ))}
          </StaggerList>
        </div>
      </section>

      <section className="rf-section" aria-labelledby="how-title">
        <div className="rf-wrap">
          <div className="rf-section-head">
            <Eyebrow>How it works</Eyebrow>
            <SplitHeading
              as="h2"
              id="how-title"
              ariaLabel="How the mobile coffee cart works."
              lines={['How the mobile', 'coffee cart works.']}
              delay={0}
            />
          </div>

          <div className="event-timeline" ref={timelineRef}>
            <div className="event-timeline__rail" aria-hidden="true">
              <m.div
                className="event-timeline__rail-fill"
                style={{ scaleY, transformOrigin: 'top' }}
              />
            </div>
            <StaggerList as="ol" className="event-timeline__list" stagger={0.12} amount={0.1}>
              {STEPS.map((step) => (
                <StaggerItem as="li" className="event-timeline__item" key={step.number}>
                  <span className="event-timeline__marker" aria-hidden="true">
                    {step.number}
                  </span>
                  <div className="event-timeline__body">
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </div>
      </section>

      <section className="rf-section rf-section--paper" id="packages" aria-labelledby="packages-title">
        <div className="rf-wrap">
          <div className="packages__head">
            <div className="rf-section-head">
              <Eyebrow>Packages</Eyebrow>
              <SplitHeading
                as="h2"
                id="packages-title"
                ariaLabel="Coffee cart packages."
                lines={['Coffee cart packages.']}
                delay={0}
              />
              <Reveal delay={0.08}>
                <p>
                  Starting points for planning your event. Every quote depends on the
                  date, venue, guest count and drinks you choose.
                </p>
              </Reveal>
            </div>
            <Reveal className="packages__action" delay={0.14}>
              <MagneticButton href="#inquiry" variant="primary">
                Check a date
              </MagneticButton>
            </Reveal>
          </div>

          <Reveal className="rf-todo" delay={0.05}>
            <span className="rf-todo__label">TODO</span>
            <p>
              Placeholder packages. Replace the tier names, inclusions, guest counts and
              prices with Erlbrew's real coffee cart packages before launch.
            </p>
          </Reveal>

          <StaggerList className="package-grid" stagger={0.1}>
            {PACKAGES.map((pkg) => (
              <StaggerItem
                as="article"
                className={`package-card${pkg.popular ? ' package-card--popular' : ''}`}
                key={pkg.name}
              >
                {pkg.popular ? <span className="package-card__badge">Most popular</span> : null}
                <h3 className="package-card__name">{pkg.name}</h3>
                <p className="package-card__tagline">{pkg.tagline}</p>
                <p className="package-card__price">{pkg.price}</p>
                <p className="package-card__guests">{pkg.guests}</p>
                <ul className="package-card__list">
                  {pkg.includes.map((inclusion) => (
                    <li key={inclusion}>
                      <IconCheck className="package-card__check" />
                      <span>{inclusion}</span>
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </StaggerList>
        </div>
      </section>

      <section className="rf-section inquiry" id="inquiry" aria-labelledby="inquiry-title">
        <div className="rf-wrap rf-grid inquiry__grid">
          <div className="inquiry__copy">
            <Eyebrow>Check your date</Eyebrow>
            <SplitHeading
              as="h2"
              id="inquiry-title"
              ariaLabel="Tell us what you're planning."
              lines={['Tell us what', "you're planning."]}
              delay={0}
            />
            <Reveal delay={0.08}>
              <p className="rf-lede rf-lede--small">
                Send the form and we'll reply by email. If you'd rather talk it through,
                call or message us — the details are on the contact page.
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="rf-note">
                <strong>Helpful to include:</strong> event date, venue or area, estimated
                guest count, and whether you'd like coffee only or coffee with pastries.
              </div>
            </Reveal>
            <Reveal delay={0.16} className="inquiry__social">
              <p>
                Prefer to message?{' '}
                <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">
                  <IconFacebook /> Facebook
                </a>{' '}
                or{' '}
                <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                  <IconInstagram /> Instagram
                </a>
                .
              </p>
            </Reveal>
          </div>

          <Reveal className="inquiry__form-card" delay={0.1}>
            <AnimatePresence mode="wait" initial={false}>
              {status === 'success' ? (
                <m.div
                  className="form-success"
                  key="success"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: DURATION.base, ease: EASE }}
                >
                  <span className="form-success__icon" aria-hidden="true">
                    <IconCheck />
                  </span>
                  <h3
                    ref={focusSuccessHeading}
                    tabIndex={-1}
                    className="form-success__title"
                  >
                    Thank you — your inquiry is in.
                  </h3>
                  <p>We'll reply by email as soon as we can.</p>
                  <MagneticButton variant="outline" arrow={false} onClick={resetForm}>
                    Send another inquiry
                  </MagneticButton>
                </m.div>
              ) : (
                <m.form
                  key="form"
                  id="event-form"
                  className="rf-form"
                  noValidate
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DURATION.fast, ease: EASE }}
                >
                  <div className="rf-form-grid">
                    <FloatingField
                      id="name"
                      name="name"
                      label="Your name"
                      value={values.name}
                      onChange={(value) => handleChange('name', value)}
                      onBlur={() => handleBlur('name')}
                      error={errors.name}
                      autoComplete="name"
                    />
                    <FloatingField
                      id="email"
                      name="email"
                      label="Email"
                      type="email"
                      value={values.email}
                      onChange={(value) => handleChange('email', value)}
                      onBlur={() => handleBlur('email')}
                      error={errors.email}
                      autoComplete="email"
                      inputMode="email"
                    />
                    <FloatingField
                      id="phone"
                      name="phone"
                      label="Phone (optional)"
                      type="tel"
                      value={values.phone}
                      onChange={(value) => handleChange('phone', value)}
                      onBlur={() => handleBlur('phone')}
                      error={errors.phone}
                      autoComplete="tel"
                      inputMode="tel"
                    />
                    <FloatingField
                      id="event_type"
                      name="event_type"
                      label="Event type"
                      as="select"
                      options={EVENT_TYPES}
                      alwaysFloat
                      value={values.event_type}
                      onChange={(value) => handleChange('event_type', value)}
                      onBlur={() => handleBlur('event_type')}
                      error={errors.event_type}
                    />
                    <FloatingField
                      id="event_date"
                      name="event_date"
                      label="Event date"
                      type="date"
                      alwaysFloat
                      value={values.event_date}
                      onChange={(value) => handleChange('event_date', value)}
                      onBlur={() => handleBlur('event_date')}
                      error={errors.event_date}
                    />
                    <FloatingField
                      id="guests"
                      name="guests"
                      label="Estimated guests"
                      type="number"
                      min={1}
                      inputMode="numeric"
                      value={values.guests}
                      onChange={(value) => handleChange('guests', value)}
                      onBlur={() => handleBlur('guests')}
                      error={errors.guests}
                    />
                    <FloatingField
                      id="venue"
                      name="venue"
                      label="Venue or area"
                      value={values.venue}
                      onChange={(value) => handleChange('venue', value)}
                      onBlur={() => handleBlur('venue')}
                      error={errors.venue}
                      hint="e.g. Kawit, or the name of your venue"
                      full
                      autoComplete="off"
                    />
                    <FloatingField
                      id="message"
                      name="message"
                      label="What are you planning?"
                      as="textarea"
                      rows={4}
                      value={values.message}
                      onChange={(value) => handleChange('message', value)}
                      onBlur={() => handleBlur('message')}
                      error={errors.message}
                      hint="Tell us about the event, the vibe, and anything you'd like us to know."
                      full
                    />
                  </div>

                  <div className="rf-form__footer">
                    <MagneticButton
                      type="submit"
                      variant="primary"
                      arrow={false}
                      disabled={status === 'submitting'}
                    >
                      {status === 'submitting' ? 'Sending…' : 'Send inquiry'}
                    </MagneticButton>
                    <p className="rf-form__note">
                      We'll only use these details to reply to your inquiry. No newsletter,
                      no spam.
                    </p>
                  </div>

                  <AnimatePresence>
                    {status === 'error' ? (
                      <m.p
                        className="rf-form__status"
                        role="alert"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: DURATION.fast, ease: EASE }}
                      >
                        Sorry, the form did not send. Please email erlbrewcafe@gmail.com or
                        message us on Facebook or Instagram.
                      </m.p>
                    ) : null}
                  </AnimatePresence>
                </m.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </section>

      <section className="rf-section" aria-labelledby="faq-title">
        <div className="rf-wrap rf-grid faq__grid">
          <div className="rf-section-head faq__head">
            <Eyebrow>Before you book</Eyebrow>
            <SplitHeading
              as="h2"
              id="faq-title"
              ariaLabel="Questions we get asked."
              lines={['Questions we', 'get asked.']}
              delay={0}
            />
          </div>
          <Reveal className="faq__body">
            <FaqAccordion items={EVENT_FAQS} idPrefix="events-faq" />
          </Reveal>
        </div>
      </section>

      <section className="rf-cta-band" aria-labelledby="events-cta-title">
        <div className="rf-wrap rf-cta-band__inner">
          <Eyebrow tone="light">Let's plan it</Eyebrow>
          <SplitHeading
            as="h2"
            id="events-cta-title"
            ariaLabel="Good coffee makes a room feel looked after."
            lines={['Good coffee makes', 'a room feel looked after.']}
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
            If you're planning something in Kawit or around Cavite, we'd love to hear
            about it. Send the date and we'll take it from there.
          </m.p>
          <Reveal className="rf-actions" delay={0.16}>
            <MagneticButton href="#inquiry" variant="gold">
              Send an event inquiry
            </MagneticButton>
            <MagneticButton href={SITE.phoneHref} variant="light" arrow={false}>
              Call +63 927 330 0854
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
