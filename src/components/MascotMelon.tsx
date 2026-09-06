import React from 'react';

interface MascotMelonProps {
  className?: string;
  size?: number;
  animate?: boolean;
}

export const MascotMelon: React.FC<MascotMelonProps> = ({ className = '', size = 80, animate = true }) => {
  return (
    <div className={`relative inline-block ${animate ? 'animate-float-item' : ''} ${className}`}>
      <svg width={size} height={size} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Shadow */}
        <ellipse cx="100" cy="180" rx="60" ry="12" fill="#000000" fillOpacity="0.1" />

        {/* Melon Leaves Stem */}
        <path d="M100 45 C100 20, 80 15, 65 25 C55 35, 75 45, 100 45 Z" fill="#81C784" />
        <path d="M100 45 C100 20, 120 15, 135 25 C145 35, 125 45, 100 45 Z" fill="#4CAF50" />
        <path d="M96 48 L104 48 L102 25 L98 25 Z" fill="#388E3C" />
        
        {/* Pink Flower on Leaves */}
        <circle cx="100" cy="25" r="8" fill="#FF80AB" />

        {/* Main Baby Melon Body */}
        <ellipse cx="100" cy="115" rx="75" ry="65" fill="#A5D6A7" stroke="#2E7D32" strokeWidth="4" />
        
        {/* Watermelon Stripes */}
        <path d="M50 85 Q 40 115 52 145" stroke="#388E3C" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M75 60 Q 65 115 78 168" stroke="#388E3C" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M125 60 Q 135 115 122 168" stroke="#388E3C" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M150 85 Q 160 115 148 145" stroke="#388E3C" strokeWidth="6" strokeLinecap="round" fill="none" />

        {/* Big Shiny Eyes */}
        <ellipse cx="78" cy="105" rx="12" ry="16" fill="#1E293B" />
        <ellipse cx="122" cy="105" rx="12" ry="16" fill="#1E293B" />

        {/* Eye Highlights */}
        <circle cx="75" cy="99" r="5" fill="white" />
        <circle cx="82" cy="110" r="2" fill="white" />
        <circle cx="119" cy="99" r="5" fill="white" />
        <circle cx="126" cy="110" r="2" fill="white" />

        {/* Cute Rosy Cheeks */}
        <ellipse cx="62" cy="120" rx="9" ry="6" fill="#FF8A80" opacity="0.8" />
        <ellipse cx="138" cy="120" rx="9" ry="6" fill="#FF8A80" opacity="0.8" />

        {/* Happy Smile Mouth */}
        <path d="M86 122 Q 100 140 114 122" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="#FF5252" />
        
        {/* Cute Tiny Tongue */}
        <path d="M92 128 Q 100 138 108 128" fill="#FF4081" />
      </svg>
    </div>
  );
};
