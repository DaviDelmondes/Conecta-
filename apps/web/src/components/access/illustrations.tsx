/** Ilustrações provisórias em SVG. Troque por imagens reais em `content.ts`. */

const glass = 'rgb(255 255 255 / 0.14)';

export function LaptopIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden>
      <defs>
        <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#3b0f9e" />
        </linearGradient>
        <linearGradient id="base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
        <linearGradient id="orbit" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a855f7" stopOpacity="0" />
          <stop offset="0.5" stopColor="#d8b4fe" />
          <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse
        cx="180"
        cy="190"
        rx="170"
        ry="46"
        fill="none"
        stroke="url(#orbit)"
        strokeWidth="6"
      />
      <path d="M92 38h176a10 10 0 0 1 10 10v116H82V48a10 10 0 0 1 10-10Z" fill="#2e1065" />
      <rect x="94" y="50" width="172" height="104" rx="4" fill="url(#screen)" />
      <rect
        x="146"
        y="72"
        width="68"
        height="60"
        rx="14"
        fill={glass}
        stroke="rgb(255 255 255 / 0.4)"
      />
      <path
        d="M196 92a18 18 0 1 0 0 20"
        fill="none"
        stroke="#fff"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path d="M58 164h244l22 26H36Z" fill="url(#base)" />
      <rect x="150" y="170" width="60" height="6" rx="3" fill="rgb(46 16 101 / 0.35)" />
      <circle cx="312" cy="54" r="3" fill="#fff" />
      <circle cx="54" cy="96" r="2" fill="#fff" opacity="0.7" />
    </svg>
  );
}

export function ProfileIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden>
      <defs>
        <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a78bfa" stopOpacity="0.9" />
          <stop offset="1" stopColor="#5b21d6" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect
        x="40"
        y="96"
        width="70"
        height="56"
        rx="14"
        fill={glass}
        stroke="rgb(255 255 255 / 0.3)"
      />
      <rect
        x="84"
        y="40"
        width="200"
        height="170"
        rx="22"
        fill="url(#card)"
        stroke="rgb(255 255 255 / 0.45)"
      />
      <circle cx="184" cy="92" r="24" fill="#f5f3ff" />
      <path d="M144 150c4-22 22-32 40-32s36 10 40 32Z" fill="#f5f3ff" />
      <rect x="120" y="168" width="128" height="10" rx="5" fill={glass} />
      <rect x="120" y="186" width="90" height="10" rx="5" fill={glass} />
      <circle cx="278" cy="190" r="34" fill="#8b5cf6" stroke="#ede9fe" strokeWidth="4" />
      <path d="M278 174v32M262 190h32" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <circle cx="312" cy="40" r="3" fill="#fff" />
    </svg>
  );
}
