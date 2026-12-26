interface TickerProps {
  items: string[];
  tone?: 'paper' | 'ink' | 'sun' | 'accent';
}

export function Ticker({ items, tone = 'ink' }: TickerProps) {
  const loop = [...items, ...items];
  return (
    <div className={`ticker ticker--${tone}`} aria-hidden>
      <div className="ticker__track">
        {loop.map((item, i) => (
          <span className="ticker__item" key={i}>
            {item}
            <span className="ticker__star">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
