// Placeholder leaf picture drawn in SVG. Pass `src` to show a real photo instead.
const SPOTS = [
  [60, 70, 9], [100, 55, 7], [135, 85, 10], [80, 110, 8], [120, 125, 9],
  [55, 140, 7], [150, 140, 6], [95, 160, 8], [40, 100, 5], [170, 100, 5],
];

export default function LeafImage({ src, diseased = true, className = '', style }) {
  if (src) {
    return (
      <div className={`leaf-img ${className}`} style={style}>
        <img src={src} alt="Leaf" />
      </div>
    );
  }
  return (
    <div className={`leaf-img ${className}`} style={style}>
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-label="Leaf sample">
        <defs>
          <radialGradient id="lg" cx="50%" cy="45%" r="70%">
            <stop offset="0%" stopColor="#8cc152" />
            <stop offset="100%" stopColor="#3f7d2a" />
          </radialGradient>
        </defs>
        <rect width="200" height="200" fill="#2f5a22" />
        <path d="M100 10 C170 40 190 120 100 190 C10 120 30 40 100 10 Z" fill="url(#lg)" />
        <path d="M100 14 L100 188" stroke="#d7e9a6" strokeWidth="3" fill="none" />
        {[40, 70, 100, 130, 155].map((y) => (
          <g key={y} stroke="#cfe39a" strokeWidth="1.6" fill="none">
            <path d={`M100 ${y} Q130 ${y - 10} 158 ${y - 18}`} />
            <path d={`M100 ${y} Q70 ${y - 10} 42 ${y - 18}`} />
          </g>
        ))}
        {diseased &&
          SPOTS.map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="#c98a3e" opacity=".85" />
              <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke="#7a4a1c" strokeWidth="1.5" />
              <circle cx={x} cy={y} r={r * 0.25} fill="#5b3414" />
            </g>
          ))}
      </svg>
    </div>
  );
}
