interface BrandLogoProps {
  size?: 'sm' | 'md';
  inverted?: boolean;
}

export function BrandLogo({ size = 'md', inverted = false }: BrandLogoProps) {
  const iconBox = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const textClass = size === 'sm' ? 'text-xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconBox} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="eventhub-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF5A2C" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#eventhub-grad)" />
        {/* Architectural ticket-stub & stage-pass monogram */}
        <path
          d="M11 14.5C11 13.1193 12.1193 12 13.5 12H26.5C27.8807 12 29 13.1193 29 14.5V17.2C27.6193 17.2 26.5 18.3193 26.5 19.7C26.5 21.0807 27.6193 22.2 29 22.2V25.5C29 26.8807 27.8807 28 26.5 28H13.5C12.1193 28 11 26.8807 11 25.5V22.2C12.3807 22.2 13.5 21.0807 13.5 19.7C13.5 18.3193 12.3807 17.2 11 17.2V14.5Z"
          fill="white"
          fillOpacity="0.96"
        />
        <path
          d="M17 16.5H23M17 20H21.5M17 23.5H23"
          stroke="#E11D48"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`${textClass} font-extrabold tracking-tight ${
          inverted ? 'text-white' : 'text-slate-900'
        }`}
      >
        Event<span className="text-orange-600">Hub</span>
      </span>
    </div>
  );
}
