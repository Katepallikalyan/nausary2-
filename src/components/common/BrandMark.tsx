import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="1.5"
      width="45"
      height="45"
      rx="12"
      stroke="currentColor"
      strokeOpacity="0.35"
      strokeWidth="1.2"
    />
    <path
      d="M24 9C17.6 16.2 14.5 23.2 14.5 29.4C14.5 34.8 18.75 39 24 39C29.25 39 33.5 34.8 33.5 29.4C33.5 23.2 30.4 16.2 24 9Z"
      stroke="#C49E5B"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M24 14V39M24 23L29.5 18M24 29.5L17.5 23.5M24 33L29.8 28"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
  </svg>
);
