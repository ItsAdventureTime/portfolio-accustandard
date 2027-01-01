'use client';

import React from 'react';

interface AccustandardLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AccustandardLogo: React.FC<AccustandardLogoProps> = ({
  className = '',
  size = 'md',
}) => {
  const heightClasses = {
    sm: 'h-8 sm:h-9',
    md: 'h-10 sm:h-12',
    lg: 'h-14 sm:h-16',
  }[size];

  return (
    <div
      className={`inline-flex items-center select-none ${className}`}
      role="img"
      aria-label="AccuStandard Medical & Diagnostic Supply"
    >
      <svg
        viewBox="0 0 260 60"
        className={`${heightClasses} w-auto block`}
        role="presentation"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="2" y="6" width="48" height="48" rx="4" fill="#3f4b49" />
        <path
          d="M26 16v28M12 30h28"
          stroke="#fbfbf7"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M9 38h10l4-11 6 18 4-9h11"
          fill="none"
          stroke="#9bb8aa"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="62"
          y="31"
          fill="#202622"
          style={{ fontFamily: 'var(--font-geist), Helvetica Neue, Arial, sans-serif', fontWeight: 600 }}
          fontSize="24"
          letterSpacing="-0.025em"
        >
          AccuStandard
        </text>
        <text
          x="63"
          y="46"
          fill="#55605a"
          style={{ fontFamily: 'var(--font-geist-mono), monospace', fontWeight: 500 }}
          fontSize="7.6"
          letterSpacing="0.08em"
        >
          MEDICAL &amp; DIAGNOSTIC SUPPLY
        </text>
      </svg>
    </div>
  );
};
