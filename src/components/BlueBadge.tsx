import React from 'react';

interface BlueBadgeProps {
  size?: 'sm' | 'md';
  title?: string;
}

export const BlueBadge: React.FC<BlueBadgeProps> = ({
  size = 'md',
  title = 'Verified Blue Badge',
}) => {
  const dim = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';
  return (
    <span
      title={title}
      aria-label={title}
      className="inline-flex items-center justify-center align-middle shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        className={`${dim} drop-shadow-[0_2px_6px_rgba(10,132,255,0.38)]`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="hw-blue-badge-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3AA0FF" />
            <stop offset="100%" stopColor="#0066EE" />
          </linearGradient>
        </defs>
        <path
          d="M12 2L14.65 3.68L17.78 3.45L19.04 6.32L21.73 7.93L21.02 10.99L22.5 13.78L20.36 16.05L20.14 19.18L17.13 20.02L15.16 22.47L12 21.34L8.84 22.47L6.87 20.02L3.86 19.18L3.64 16.05L1.5 13.78L2.98 10.99L2.27 7.93L4.96 6.32L6.22 3.45L9.35 3.68L12 2Z"
          fill="url(#hw-blue-badge-grad)"
        />
        <path
          d="M8.75 12.4L10.9 14.55L15.55 9.85"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};
