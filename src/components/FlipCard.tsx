import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface FlipCardProps {
  letterText: string;
}

export const FlipCard: React.FC<FlipCardProps> = ({ letterText }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [displayedText, setDisplayedText] = useState('');

  // Typewriter effect when flipped
  useEffect(() => {
    if (isFlipped) {
      let idx = 0;
      const interval = setInterval(() => {
        setDisplayedText(letterText.slice(0, idx));
        idx++;
        if (idx > letterText.length) clearInterval(interval);
      }, 40);
      return () => clearInterval(interval);
    }
  }, [isFlipped, letterText]);

  return (
    <div
      className="w-72 h-96 perspective-1000 cursor-pointer my-4 select-none"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full relative transform-style-3d transition-transform duration-700 rounded-xl shadow-2xl"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
      >
        {/* FRONT SIDE: Retro Photo Frame */}
        <div className="absolute inset-0 backface-hidden bg-amber-100 border-8 border-amber-800 rounded-xl p-4 flex flex-col items-center justify-between">
          <div className="w-full h-48 bg-stone-300 rounded border-2 border-dashed border-stone-500 flex items-center justify-center overflow-hidden relative">
            {/* Custom Pixel Photo Placeholder */}
            <div className="text-center font-pixel text-xs text-stone-600 p-2">
              📸 [OUR FAV MEMORY PHOTO]
            </div>
          </div>
          <div className="text-stone-800 font-pixel text-xs text-center mt-2">
            Click to flip card 🔄
          </div>
        </div>

        {/* BACK SIDE: Typed Love Letter */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-rose-50 border-8 border-rose-400 rounded-xl p-4 flex flex-col justify-between overflow-y-auto">
          <div>
            <h3 className="font-pixel text-xs text-rose-600 mb-2 border-b-2 border-rose-300 pb-1">
              DEAREST,
            </h3>
            <p className="font-pixel-sans text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">
              {displayedText}
            </p>
          </div>
          <div className="text-right font-pixel text-[10px] text-rose-500 mt-2">
            FOREVER & ALWAYS ❤️
          </div>
        </div>
      </motion.div>
    </div>
  );
};
