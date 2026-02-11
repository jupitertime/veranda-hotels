import React, { memo, useMemo } from 'react';

type Props = {
  value: number;
  onChange?: (next: number) => void;
  size?: number;
  readOnly?: boolean;
};

function clampInt(n: number) {
  const i = Math.round(n);
  if (i < 0) return 0;
  if (i > 5) return 5;
  return i;
}

function Star({ filled, size = 20, uniqueId }: { filled: number; size?: number; uniqueId?: string }) {
  const pct = Math.max(0, Math.min(1, filled)) * 100;
  const gradientId = uniqueId || `halfFill-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" x2="100%" y1="0" y2="0">
          <stop offset={`${pct}%`} stopColor="#f5c518" />
          <stop offset={`${pct}%`} stopColor="#e2e8f0" />
        </linearGradient>
      </defs>
      <path
        fill={filled >= 1 ? "#f5c518" : filled > 0 ? `url(#${gradientId})` : "#e2e8f0"}
        d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.786 1.402 8.164L12 18.897l-7.336 3.863 1.402-8.164L.132 9.21l8.2-1.192z"
      />
    </svg>
  );
}

function RatingStars({ value, onChange, size = 20, readOnly = false }: Props) {
  const safe = Math.max(0, Math.min(5, value));
  const whole = Math.floor(safe);
  const fraction = safe - whole;
  
  // Генерируем уникальный ID для этого компонента, чтобы избежать конфликтов градиентов
  const componentId = useMemo(() => Math.random().toString(36).substr(2, 9), []);
  
  const stars = new Array(5).fill(0).map((_, i) => {
    const filled = i < whole ? 1 : i === whole ? fraction : 0;
    return <Star key={i} filled={filled} size={size} uniqueId={`star-${componentId}-${i}`} />;
  });

  if (readOnly || !onChange) {
    return <div style={{ display: 'inline-flex', gap: 4 }}>{stars}</div>;
  }

  return (
    <div style={{ display: 'inline-flex', gap: 4 }}>
      {new Array(5).fill(0).map((_, i) => {
        const filled = i < whole ? 1 : i === whole ? fraction : 0;
        return (
          <button
            key={i}
            type="button"
            onClick={() => {
              const newValue = clampInt(i + 1);
              onChange(newValue);
            }}
            aria-label={`Установить оценку ${i + 1}`}
            style={{
              appearance: 'none',
              border: 'none',
              background: 'transparent',
              padding: 0,
              cursor: 'pointer',
              lineHeight: 0,
            }}
          >
            <Star filled={filled} size={size} uniqueId={`star-${componentId}-${i}`} />
          </button>
        );
      })}
    </div>
  );
}

export default memo(RatingStars);


