import { useId } from 'react';

interface WalletLogoProps {
  size?: number;
  className?: string;
}

export function WalletLogo({ size = 40, className = '' }: WalletLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bodyId = `walletBody-${uid}`;
  const flapId = `walletFlap-${uid}`;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id={bodyId} x1="8" y1="12" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5b8fd9" />
          <stop offset="1" stopColor="#3d6ecf" />
        </linearGradient>
        <linearGradient id={flapId} x1="20" y1="8" x2="48" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7eb0ef" />
          <stop offset="1" stopColor="#4a7fd4" />
        </linearGradient>
      </defs>
      <rect x="10" y="18" width="44" height="34" rx="8" fill={`url(#${bodyId})`} />
      <path d="M14 22c0-4 3-8 8-8h24c5 0 8 4 8 8v6H14v-6z" fill={`url(#${flapId})`} />
      <circle cx="46" cy="36" r="6" fill="#2d5aa8" />
      <circle cx="46" cy="36" r="3" fill="#8ec5ff" />
      <path d="M32 8c-1 0-2 .5-2 2v4h4v-4c0-1.5-1-2-2-2z" fill="#22c55e" />
      <path d="M32 6c3 0 5 2 5 5 0 2-1 4-3 4-2 0-3-2-3-4 0-3 2-5 5-5z" fill="#4ade80" />
      <ellipse cx="32" cy="10" rx="4" ry="5" fill="#86efac" opacity="0.9" />
    </svg>
  );
}