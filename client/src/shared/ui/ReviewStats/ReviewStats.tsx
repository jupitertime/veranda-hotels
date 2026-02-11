import React from 'react';
import type { ReviewItem } from '@/entities/review/model';

type Props =
  | { reviews: ReviewItem[]; counts?: never }
  | { reviews?: never; counts: Record<1 | 2 | 3 | 4 | 5, number> };

function calcCounts(items: ReviewItem[]): Record<1 | 2 | 3 | 4 | 5, number> {
  const c: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of items) {
    const v = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    c[v]++;
  }
  return c;
}

export default function ReviewStats(props: Props) {
  const counts = props.reviews ? calcCounts(props.reviews) : props.counts!;
  const total = (counts[1] + counts[2] + counts[3] + counts[4] + counts[5]) || 1;
  const rows: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {rows.map((v) => {
        const pct = Math.round((counts[v] / total) * 100);
        return (
          <div key={v} style={{ display: 'grid', gridTemplateColumns: '20px 1fr 40px', alignItems: 'center', gap: 8 }}>
            <div style={{ color: '#64748b' }}>{v}</div>
            <div style={{ height: 6, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: '#0f172a' }} />
            </div>
            <div style={{ textAlign: 'right', color: '#94a3b8' }}>{pct}%</div>
          </div>
        );
      })}
    </div>
  );
}


