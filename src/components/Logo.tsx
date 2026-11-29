// Logo provizoriu: cub izometric cu un „T” pe fața de sus. De înlocuit cu varianta finală de la designer.
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id="tk-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9CCBFF" />
          <stop offset="1" stopColor="#3B86FF" />
        </linearGradient>
        <linearGradient id="tk-left" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2F7BFF" />
          <stop offset="1" stopColor="#1546B8" />
        </linearGradient>
        <linearGradient id="tk-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A4FC7" />
          <stop offset="1" stopColor="#0B2A78" />
        </linearGradient>
      </defs>
      <path d="M20 3 35 11.5 20 20 5 11.5Z" fill="url(#tk-top)" />
      <path d="M5 11.5 20 20v17L5 28.5Z" fill="url(#tk-left)" />
      <path d="M35 11.5 20 20v17l15-8.5Z" fill="url(#tk-right)" />
      {/* „T” pe fața de sus */}
      <path d="M20 6.4 29 11.5 26.3 13.03 23.15 11.25 16.85 14.82 14.15 13.29 20.45 9.71 17.3 7.93Z" fill="#05070B" opacity="0.88" />
      <path d="M20 20v17" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.6" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo-word">
        TEKTON<span className="logo-3d">3D</span>
      </span>
    </span>
  );
}
