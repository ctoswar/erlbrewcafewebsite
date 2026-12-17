import { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { DURATION, EASE } from '../motion';

interface FloatingFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  type?: 'text' | 'email' | 'tel' | 'date' | 'number';
  as?: 'input' | 'textarea' | 'select';
  options?: readonly string[];
  placeholderOption?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  min?: number;
  full?: boolean;
  rows?: number;
  alwaysFloat?: boolean;
  hint?: string;
}

export function FloatingField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  type = 'text',
  as = 'input',
  options = [],
  placeholderOption = 'Choose one',
  autoComplete,
  inputMode,
  min,
  full = false,
  rows = 4,
  alwaysFloat = false,
  hint,
}: FloatingFieldProps) {
  const [focused, setFocused] = useState(false);
  const float = focused || value !== '' || alwaysFloat;
  const errorId = `${id}-error`;

  const shared = {
    id,
    name,
    value,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    className: 'rf-field__control',
    onFocus: () => setFocused(true),
    onBlur: () => {
      setFocused(false);
      onBlur?.();
    },
  } as const;

  return (
    <div
      className={`rf-field${full ? ' rf-field--full' : ''}${float ? ' is-float' : ''}${
        error ? ' has-error' : ''
      }`}
    >
      {as === 'textarea' ? (
        <textarea
          {...shared}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : as === 'select' ? (
        <select {...shared} onChange={(event) => onChange(event.target.value)}>
          <option value="">{placeholderOption}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...shared}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          min={min}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <label htmlFor={id} className="rf-field__label">
        {label}
      </label>
      <AnimatePresence initial={false}>
        {error ? (
          <m.p
            id={errorId}
            className="rf-field__error"
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: DURATION.fast, ease: EASE }}
          >
            {error}
          </m.p>
        ) : null}
      </AnimatePresence>
      {!error && hint ? <p className="rf-field__hint">{hint}</p> : null}
    </div>
  );
}
