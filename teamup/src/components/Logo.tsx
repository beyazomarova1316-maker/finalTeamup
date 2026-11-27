interface LogoProps {
  size?: 'sm' | 'md';
}

export default function Logo({ size = 'md' }: LogoProps) {
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={`${dim} shrink-0 shadow-md rounded-xl`}
    >
      <defs>
        <linearGradient id="teamupLogoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#78436B" />
          <stop offset="100%" stopColor="#D9A6C3" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#teamupLogoGrad)" />
      <circle cx="20" cy="13.5" r="3.5" fill="#FFFFFF" />
      <path
        d="M13.5 26.5C13.5 22.9 16.4 20 20 20C23.6 20 26.5 22.9 26.5 26.5"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="11" cy="17" r="2.6" fill="#FFF5FA" fillOpacity="0.9" />
      <path
        d="M7 27.5C7 24.8 8.8 22.6 11.2 22"
        stroke="#FFF5FA"
        strokeOpacity="0.9"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="29" cy="17" r="2.6" fill="#FFF5FA" fillOpacity="0.9" />
      <path
        d="M33 27.5C33 24.8 31.2 22.6 28.8 22"
        stroke="#FFF5FA"
        strokeOpacity="0.9"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}