import React from 'react';

export const FloatingBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* Floating Rainbow */}
      <div className="absolute top-8 left-10 text-5xl opacity-40 animate-float-item">
        🌈
      </div>

      {/* Floating Candy & Lollipops */}
      <div className="absolute top-1/4 left-6 text-4xl opacity-50 animate-float-delayed">
        🍭
      </div>
      <div className="absolute top-1/3 right-10 text-4xl opacity-50 animate-float-item">
        🍬
      </div>
      <div className="absolute bottom-1/4 left-12 text-4xl opacity-45 animate-float-delayed">
        🍭
      </div>

      {/* Floating Clouds */}
      <div className="absolute top-12 right-1/4 text-6xl opacity-35 animate-float-item">
        ☁️
      </div>
      <div className="absolute top-1/2 left-1/3 text-5xl opacity-30 animate-float-delayed">
        ☁️
      </div>

      {/* Floating Stars */}
      <div className="absolute top-20 left-1/2 text-3xl opacity-60 star-shine">
        ⭐
      </div>
      <div className="absolute bottom-1/3 right-1/3 text-4xl opacity-60 star-shine" style={{ animationDelay: '1s' }}>
        ✨
      </div>

      {/* Floating Butterflies & Animals */}
      <div className="absolute top-1/4 right-1/4 text-4xl opacity-50 animate-float-item">
        🦋
      </div>
      <div className="absolute bottom-20 left-1/4 text-4xl opacity-45 animate-float-delayed">
        🐘
      </div>
      <div className="absolute top-2/3 right-12 text-4xl opacity-40 animate-float-item">
        🐼
      </div>
      <div className="absolute bottom-12 right-1/4 text-4xl opacity-40 animate-float-delayed">
        🧸
      </div>
      <div className="absolute bottom-10 left-1/2 text-4xl opacity-35 animate-float-item">
        🌳
      </div>
    </div>
  );
};
