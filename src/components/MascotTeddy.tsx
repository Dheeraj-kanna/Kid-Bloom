import React, { useState, useEffect } from 'react';

interface MascotTeddyProps {
  isSpeaking?: boolean;
  isDancing?: boolean;
  size?: number;
  className?: string;
}

export const MascotTeddy: React.FC<MascotTeddyProps> = ({
  isSpeaking = false,
  isDancing = false,
  size = 120,
  className = ''
}) => {
  const [mouthOpen, setMouthOpen] = useState(false);
  const [blinking, setBlinking] = useState(false);

  // Lip-sync animation when speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthOpen(false);
      return;
    }
    const interval = setInterval(() => {
      setMouthOpen(prev => !prev);
    }, 160);
    return () => clearInterval(interval);
  }, [isSpeaking]);

  // Eye blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 200);
    }, 3500);
    return () => clearInterval(blinkInterval);
  }, []);

  return (
    <div className={`relative inline-block ${isDancing ? 'teddy-dance' : 'animate-float-item'} ${className}`}>
      <svg width={size} height={size} viewBox="0 0 200 220" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Soft Shadow */}
        <ellipse cx="100" cy="205" rx="55" ry="10" fill="#000000" fillOpacity="0.12" />

        {/* Teddy Bear Ears */}
        <circle cx="50" cy="50" r="28" fill="#D7CCC8" stroke="#8D6E63" strokeWidth="4" />
        <circle cx="50" cy="50" r="16" fill="#F8BBD0" />
        <circle cx="150" cy="50" r="28" fill="#D7CCC8" stroke="#8D6E63" strokeWidth="4" />
        <circle cx="150" cy="50" r="16" fill="#F8BBD0" />

        {/* Teddy Bear Body */}
        <ellipse cx="100" cy="140" rx="60" ry="50" fill="#BCAAA4" stroke="#8D6E63" strokeWidth="4" />
        {/* Soft Tummy Patch */}
        <ellipse cx="100" cy="145" rx="36" ry="30" fill="#FFF3E0" />

        {/* Teddy Arms */}
        {/* Left Arm Waving */}
        <path d="M45 130 C 20 110, 15 80, 30 70 C 45 60, 55 90, 50 120 Z" fill="#BCAAA4" stroke="#8D6E63" strokeWidth="4" />
        <circle cx="28" cy="72" r="10" fill="#FFE0B2" />

        {/* Right Arm */}
        <path d="M155 130 C 180 110, 185 80, 170 70 C 155 60, 145 90, 150 120 Z" fill="#BCAAA4" stroke="#8D6E63" strokeWidth="4" />
        <circle cx="172" cy="72" r="10" fill="#FFE0B2" />

        {/* Red Cute Bowtie */}
        <path d="M80 100 L120 110 L120 90 Z" fill="#FF5252" />
        <path d="M120 100 L80 110 L80 90 Z" fill="#FF5252" />
        <circle cx="100" cy="100" r="6" fill="#D50000" />

        {/* Teddy Bear Head */}
        <circle cx="100" cy="75" r="50" fill="#BCAAA4" stroke="#8D6E63" strokeWidth="4" />

        {/* Snout Muzzle */}
        <ellipse cx="100" cy="85" rx="24" ry="18" fill="#FFF3E0" stroke="#D7CCC8" strokeWidth="2" />

        {/* Nose */}
        <ellipse cx="100" cy="78" rx="8" ry="6" fill="#4E342E" />

        {/* Eyes (Blinking support) */}
        {!blinking ? (
          <>
            <circle cx="78" cy="65" r="7" fill="#3E2723" />
            <circle cx="122" cy="65" r="7" fill="#3E2723" />
            <circle cx="76" cy="62" r="2.5" fill="white" />
            <circle cx="120" cy="62" r="2.5" fill="white" />
          </>
        ) : (
          <>
            <path d="M72 65 Q 78 70 84 65" stroke="#3E2723" strokeWidth="3" strokeLinecap="round" />
            <path d="M116 65 Q 122 70 128 65" stroke="#3E2723" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {/* Rosy Cheeks */}
        <circle cx="65" cy="80" r="6" fill="#FF8A80" opacity="0.7" />
        <circle cx="135" cy="80" r="6" fill="#FF8A80" opacity="0.7" />

        {/* Mouth (Dynamic Lip Sync) */}
        {mouthOpen ? (
          <ellipse cx="100" cy="93" rx="8" ry="8" fill="#D50000" stroke="#3E2723" strokeWidth="2" />
        ) : (
          <path d="M92 88 Q 100 96 108 88" stroke="#3E2723" strokeWidth="3" strokeLinecap="round" fill="none" />
        )}
      </svg>
    </div>
  );
};
