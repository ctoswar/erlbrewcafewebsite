import type { ManilaStatus } from '../hooks/useSite';
import { formatManilaTime } from '../lib/hours';

interface OpenBadgeProps {
  status: ManilaStatus;
  compact?: boolean;
}

/** Live open/closed badge computed from Asia/Manila time. */
export function OpenBadge({ status, compact = false }: OpenBadgeProps) {
  const label = status.isOpen ? 'Open now' : 'Closed';
  return (
    <span
      className={`open-badge${status.isOpen ? ' is-open' : ' is-closed'}`}
      role="status"
      aria-live="polite"
    >
      <span className="open-badge__dot" aria-hidden="true" />
      <span className="open-badge__label">{label}</span>
      {!compact ? (
        <span className="open-badge__time">Manila time {formatManilaTime(status)}</span>
      ) : null}
    </span>
  );
}
