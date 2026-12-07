const W = 520;

function niceTicks(max, step) {
  const t = [];
  for (let v = 0; v <= max; v += step) t.push(v);
  return t;
}

export function LineChart({ labels, series, max = 20, step = 5, height = 200 }) {
  const padL = 36, padR = 16, padT = 10, padB = 28;
  const iw = W - padL - padR, ih = height - padT - padB;
  const safeMax = Math.max(max, 4);
  const safeStep = Math.max(step, 1);
  const denom = Math.max(labels.length - 1, 1);
  const x = (i) => padL + (i * iw) / denom;
  const y = (v) => padT + ih - (v / safeMax) * ih;

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" role="img" aria-label="Crop health line chart">
      {niceTicks(safeMax, safeStep).map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="var(--chart-grid, #e8efe7)" />
          <text x={padL - 8} y={y(t) + 4} fontSize="10" textAnchor="end" fill="var(--chart-label, #6b7a70)">{t}</text>
        </g>
      ))}
      {labels.map((l, i) => (
        <text key={`${l}-${i}`} x={x(i)} y={height - 8} fontSize="10" textAnchor="middle" fill="var(--chart-label, #6b7a70)">{l}</text>
      ))}
      {series.map((s) => {
        const pts = s.data.map((v, i) => `${x(i)},${y(v)}`);
        const area = `M${x(0)},${y(0)} L${pts.join(' L')} L${x(labels.length - 1)},${y(0)} Z`;
        return (
          <g key={s.name}>
            <path d={area} fill={s.color} opacity=".12" />
            <polyline points={pts.join(' ')} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" />
            {s.data.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="var(--card, #fff)" stroke={s.color} strokeWidth="2" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function BarChart({ labels, data, max = 400, step = 100, height = 190, color = '#4cb54f' }) {
  const padL = 36, padR = 10, padT = 10, padB = 26;
  const iw = W - padL - padR, ih = height - padT - padB;
  const safeMax = Math.max(max, 4);
  const safeStep = Math.max(step, 1);
  const slot = iw / Math.max(labels.length, 1);
  const bw = slot * 0.5;
  const y = (v) => padT + ih - (v / safeMax) * ih;

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" role="img" aria-label="Monthly scans bar chart">
      {niceTicks(safeMax, safeStep).map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="var(--chart-grid, #e8efe7)" />
          <text x={padL - 8} y={y(t) + 4} fontSize="10" textAnchor="end" fill="var(--chart-label, #6b7a70)">{t}</text>
        </g>
      ))}
      {data.map((v, i) => (
        <g key={`${labels[i]}-${i}`}>
          <rect x={padL + i * slot + (slot - bw) / 2} y={y(v)} width={bw} height={Math.max(y(0) - y(v), 0)} rx="3" fill={color} />
          <text x={padL + i * slot + slot / 2} y={height - 8} fontSize="10" textAnchor="middle" fill="var(--chart-label, #6b7a70)">{labels[i]}</text>
        </g>
      ))}
    </svg>
  );
}

export function Donut({ segments, total, label = 'Scans', size = 170 }) {
  const r = 62, c = 2 * Math.PI * r;
  const sum = segments.reduce((a, s) => a + s.value, 0);
  let offset = 0;
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg viewBox="0 0 170 170" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
        {sum === 0 ? (
          <circle cx="85" cy="85" r={r} fill="none" stroke="var(--chart-grid, #e8efe7)" strokeWidth="24" />
        ) : (
          segments.map((s) => {
            const len = (s.value / sum) * c;
            const el = (
              <circle
                key={s.name} cx="85" cy="85" r={r} fill="none" stroke={s.color} strokeWidth="24"
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })
        )}
      </svg>
      <div className="center">
        <b>{total.toLocaleString()}</b>
        <small>{label}</small>
      </div>
    </div>
  );
}
