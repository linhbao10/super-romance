import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundFx } from '../lib/SoundManager';

export interface Character {
  id: string;
  name: string;
  color: string;
  hatColor: string;
}

const CHARACTERS: Character[] = [
  { id: 'mario', name: 'MARIO', color: '#E52521', hatColor: '#E52521' },
  { id: 'luigi', name: 'LUIGI', color: '#43B047', hatColor: '#43B047' },
  { id: 'peach', name: 'PEACH', color: '#FF85A2', hatColor: '#FFD700' },
  { id: 'toad', name: 'TOAD', color: '#0055BF', hatColor: '#FFFFFF' },
];

interface HeroProps {
  onStartGame: (selectedChar: Character) => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartGame }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const handleNextCharacter = () => {
    soundFx.playJump();
    setSelectedIdx((prev) => (prev + 1) % CHARACTERS.length);
  };

  const currentChar = CHARACTERS[selectedIdx];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onStartGame(currentChar);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentChar, onStartGame]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-sky-300 px-4 text-center select-none font-pixel relative overflow-hidden">
      {/* Floating Retro Background Clouds */}
      <div className="absolute top-12 left-10 w-24 h-10 bg-white rounded-full opacity-80 animate-pulse" />
      <div className="absolute top-20 right-16 w-32 h-12 bg-white rounded-full opacity-70" />

      {/* Main Game Title */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-5xl text-red-600 drop-shadow-[0_4px_0_#000] tracking-wider mb-2">
          SUPER ROMANCE
        </h1>
        <p className="text-xs md:text-sm text-yellow-300 drop-shadow-[0_2px_0_#000]">
          PRESS START TO WIN MY HEART
        </p>
      </motion.div>

      {/* Character Selection Stage */}
      <div className="bg-stone-900 border-4 border-yellow-400 rounded-lg p-6 w-full max-w-sm shadow-2xl relative">
        <p className="text-xs text-stone-300 mb-4 tracking-widest">SELECT CHARACTER</p>

        {/* Animated Sprite Preview Box */}
        <div className="h-32 flex items-center justify-center relative my-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentChar.id}
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="flex flex-col items-center"
            >
              {/* Procedural Pixel Avatar */}
              <div
                className="w-16 h-16 rounded-md border-2 border-black flex items-center justify-center shadow-lg relative pixelated"
                style={{ backgroundColor: currentChar.color }}
              >
                <div
                  className="absolute top-1 w-12 h-4 rounded-t-sm"
                  style={{ backgroundColor: currentChar.hatColor }}
                />
                <div className="w-8 h-4 bg-amber-200 rounded-sm mt-3 flex justify-around items-center px-1">
                  <div className="w-1.5 h-1.5 bg-black rounded-full" />
                  <div className="w-1.5 h-1.5 bg-black rounded-full" />
                </div>
              </div>
              <span className="mt-3 text-lg text-white font-bold">{currentChar.name}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Switch Character Button */}
        <button
          onClick={handleNextCharacter}
          className="mt-2 w-full py-2 bg-yellow-400 hover:bg-yellow-300 active:translate-y-1 text-black font-bold rounded border-b-4 border-yellow-600 transition-all text-xs"
        >
          🔄 SWITCH CHARACTER
        </button>
      </div>

      {/* Start Action Prompt */}
      <motion.div
        animate={{ opacity: [1, 0.2, 1] }}
        transition={{ repeat: Infinity, duration: 1.2 }}
        className="mt-8 cursor-pointer"
        onClick={() => onStartGame(currentChar)}
      >
        <button className="px-6 py-4 bg-red-500 hover:bg-red-400 text-white rounded-lg border-b-4 border-red-800 shadow-xl text-xs md:text-sm tracking-wide">
          PRESS [SPACEBAR] OR CLICK TO RUN!
        </button>
      </motion.div>
    </div>
  );
};
