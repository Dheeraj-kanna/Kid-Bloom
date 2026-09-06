import React from 'react';

interface MascotPandaProps {
  size?: number;
  className?: string;
}

export const MascotPanda: React.FC<MascotPandaProps> = ({ size = 80, className = '' }) => {
  return (
    <div className={`relative inline-block animate-float-delayed ${className}`}>
      <svg width={size} height={size} viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Panda Ears */}
        <circle cx="40" cy="35" r="18" fill="#1E293B" />
        <circle cx="120" cy="35" r="18" fill="#1E293B" />

        {/* Panda Head */}
        <circle cx="80" cy="70" r="42" fill="white" stroke="#E2E8F0" strokeWidth="3" />

        {/* Eye Patches */}
        <ellipse cx="62" cy="65" rx="12" ry="15" fill="#1E293B" transform="rotate(-15 62 65)" />
        <ellipse cx="98" cy="65" rx="12" ry="15" fill="#1E293B" transform="rotate(15 98 65)" />

        {/* Eyes */}
        <circle cx="63" cy="63" r="4" fill="white" />
        <circle cx="97" cy="63" r="4" fill="white" />

        {/* Nose */}
        <ellipse cx="80" cy="76" rx="6" ry="4" fill="#1E293B" />

        {/* Mouth */}
        <path d="M74 83 Q 80 89 86 83" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* Cute Cheeks */}
        <circle cx="50" cy="75" r="5" fill="#FF8A80" opacity="0.6" />
        <circle cx="110" cy="75" r="5" fill="#FF8A80" opacity="0.6" />
      </svg>
    </div>
  );
};
