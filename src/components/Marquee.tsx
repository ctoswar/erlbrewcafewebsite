interface MarqueeProps {
  items: readonly string[];
  label: string;
}

/** Infinite italic serif strip. The clone is decorative; the track pauses on hover. */
export function Marquee({ items, label }: MarqueeProps) {
  return (
    <div className="rf-marquee" role="group" aria-label={`${label}: ${items.join(', ')}`}>
      <div className="rf-marquee__track" aria-hidden="true">
        <ul className="rf-marquee__group">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <ul className="rf-marquee__group rf-marquee__group--clone">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
