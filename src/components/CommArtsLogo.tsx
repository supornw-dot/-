import React, { useId } from 'react';

interface CommArtsLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
} as const;

export const CommArtsLogo: React.FC<CommArtsLogoProps> = ({
  size = 'md',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `commarts-bg-${uid}`;
  const goldGradId = `commarts-gold-${uid}`;
  const glowGradId = `commarts-glow-${uid}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${SIZE_MAP[size]} ${className}`}
      aria-label="ตราสัญลักษณ์ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย"
      title="คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย"
    >
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgGradId} x1="8" y1="6" x2="88" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="55%" stopColor="#E11D74" />
            <stop offset="100%" stopColor="#BE185D" />
          </linearGradient>
          <linearGradient id={goldGradId} x1="20" y1="14" x2="76" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <radialGradient id={glowGradId} cx="50%" cy="32%" r="58%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer bright gold & white seal ring */}
        <circle cx="48" cy="48" r="45" fill="#FFFFFF" />
        <circle cx="48" cy="48" r="43" stroke={`url(#${goldGradId})`} strokeWidth="2.5" />
        <circle cx="48" cy="48" r="39.5" fill={`url(#${bgGradId})`} />
        <circle cx="48" cy="48" r="39.5" fill={`url(#${glowGradId})`} />

        {/* Subtle geometric aperture / media ring */}
        <circle
          cx="48"
          cy="48"
          r="34"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Stylized Phra Kiao (พระเกี้ยว) Crown Motif */}
        <g stroke={`url(#${goldGradId})`} strokeLinecap="round" strokeLinejoin="round">
          {/* Crown aura rays */}
          <path d="M48 16V12.5" strokeWidth="2" stroke="#FDE68A" />
          <path d="M38 18.5L36 15.5" strokeWidth="1.6" stroke="#FDE68A" />
          <path d="M58 18.5L60 15.5" strokeWidth="1.6" stroke="#FDE68A" />

          {/* Tiered Coronet Spire */}
          <path
            d="M48 19L53 29L58.5 27.5L56 37H40L37.5 27.5L43 29L48 19Z"
            fill={`url(#${goldGradId})`}
            stroke="#FFFBEB"
            strokeWidth="1.2"
          />
          {/* Coronet Cushion & Base Bands */}
          <rect
            x="36"
            y="38.5"
            width="24"
            height="4"
            rx="2"
            fill="#FFFBEB"
            stroke={`url(#${goldGradId})`}
            strokeWidth="1"
          />
          <path
            d="M33.5 44.5C38 43 58 43 62.5 44.5"
            stroke="#FDE68A"
            strokeWidth="2"
          />
        </g>

        {/* Communication Arts Signal Waves & Broadcast Lens */}
        <g>
          {/* Central communication diamond/lens */}
          <path
            d="M48 50L53.5 56L48 62L42.5 56L48 50Z"
            fill="#FFFFFF"
          />
          <circle cx="48" cy="56" r="2.2" fill="#E11D74" />

          {/* Left & Right Broadcast Signal Arcs */}
          <path
            d="M36 52C33.8 54.4 33.8 57.6 36 60"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M30.5 49.5C27.2 53.3 27.2 58.7 30.5 62.5"
            stroke="#FDE68A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M60 52C62.2 54.4 62.2 57.6 60 60"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M65.5 49.5C68.8 53.3 68.8 58.7 65.5 62.5"
            stroke="#FDE68A"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Bottom Ribbon Curve & NITADE CHULA Monogram */}
        <path
          d="M31 68.5C36 72 42 73.5 48 73.5C54 73.5 60 72 65 68.5"
          stroke="#FFFBEB"
          strokeOpacity="0.85"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <text
          x="48"
          y="82"
          textAnchor="middle"
          fill="#FFFBEB"
          fontSize="6.8"
          fontWeight="700"
          letterSpacing="1.1"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          NITADE CU
        </text>
      </svg>
    </div>
  );
};
