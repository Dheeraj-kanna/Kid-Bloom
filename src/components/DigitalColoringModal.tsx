import React, { useRef, useState, useEffect } from 'react';
import { MascotMelon } from './MascotMelon';
import { soundFX } from '../utils/soundEffects';
import { Palette, RotateCcw, X, Download, Sparkles } from 'lucide-react';

interface DigitalColoringModalProps {
  onClose: () => void;
}

const COLOR_PALETTE = ['#FF5252', '#FFC107', '#4CAF50', '#03A9F4', '#9C27B0', '#FF4081', '#FF9800', '#795548', '#3F51B5'];

export const DigitalColoringModal: React.FC<DigitalColoringModalProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedColor, setSelectedColor] = useState('#FF5252');
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background outline
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 4;
    
    // Draw simple KidBloom Melon outline on canvas
    ctx.beginPath();
    ctx.arc(200, 180, 100, 0, Math.PI * 2);
    ctx.stroke();

    // Eyes
    ctx.beginPath();
    ctx.arc(170, 160, 12, 0, Math.PI * 2);
    ctx.arc(230, 160, 12, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.beginPath();
    ctx.arc(200, 190, 25, 0, Math.PI);
    ctx.stroke();

    // Title on canvas
    ctx.font = '20px Fredoka';
    ctx.fillStyle = '#64748B';
    ctx.fillText('Color KidBloom Melon!', 110, 40);
  }, []);

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.fillStyle = selectedColor;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleClear = () => {
    soundFX.playPop();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md select-none">
      <div className="w-full max-w-xl bg-white rounded-3xl p-6 shadow-2xl border-4 border-pastel-pink relative text-center">
        <div className="flex items-center justify-between border-b pb-3 mb-4 border-slate-100">
          <div className="flex items-center gap-2">
            <Palette className="w-6 h-6 text-pink-500" />
            <h3 className="text-xl font-bold text-slate-800">Digital Coloring Book</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-100 hover:bg-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Color Palette */}
        <div className="flex justify-center gap-2 mb-4">
          {COLOR_PALETTE.map((color) => (
            <button
              key={color}
              onClick={() => {
                soundFX.playPop();
                setSelectedColor(color);
              }}
              className={`w-8 h-8 rounded-full transition transform border-2 ${
                selectedColor === color ? 'scale-125 border-slate-800 shadow-md' : 'border-white'
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        {/* Canvas */}
        <div className="flex justify-center my-2">
          <canvas
            ref={canvasRef}
            width={400}
            height={320}
            onMouseDown={startDraw}
            onMouseUp={stopDraw}
            onMouseMove={draw}
            className="border-2 border-slate-200 rounded-2xl cursor-crosshair bg-white shadow-inner"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-3 mt-4">
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200"
          >
            <RotateCcw className="w-4 h-4" /> Clear Palette
          </button>
          <button
            onClick={() => {
              soundFX.playSuccessFanfare();
              onClose();
            }}
            className="px-6 py-2 rounded-xl bg-emerald-500 text-white font-bold text-xs shadow-md"
          >
            Save Artwork ✨
          </button>
        </div>
      </div>
    </div>
  );
};
