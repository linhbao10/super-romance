import React from 'react';
import { motion } from 'framer-motion';
import { Character } from './Hero';
import { Fireworks } from './Fireworks';

interface VictoryScreenProps {
  character: Character;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({ character }) => {
  return (
    <div className="fixed inset-0 z-40 bg-gradient-to-b from-sky-400 to-sky-600 flex flex-col items-center justify-center font-pixel overflow-hidden select-none">
      <Fireworks />

      <motion.div
        initial={{ y: -80, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 12 }}
        className="relative z-50 bg-yellow-400 border-4 border-black px-6 py-4 rounded-lg shadow-2xl text-center mb-10 max-w-md"
      >
        <h2 className="text-sm md:text-lg text-red-600 tracking-wide">🎉 CONGRATULATIONS!</h2>
        <p className="text-xs md:text-sm text-black mt-2">YOU WIN MY HEART! ❤️</p>
      </motion.div>

      {/* Victory Dance: procedural pixel avatar wobbling in place */}
      <motion.div
        animate={{ rotate: [-8, 8, -8], y: [0, -14, 0] }}
        transition={{ repeat: Infinity, duration: 0.7, ease: 'easeInOut' }}
        className="relative z-50 w-20 h-20 rounded-md border-4 border-black flex items-center justify-center shadow-lg pixelated"
        style={{ backgroundColor: character.color }}
      >
        <div className="absolute top-1 w-16 h-5 rounded-t-sm" style={{ backgroundColor: character.hatColor }} />
        <div className="w-10 h-5 bg-amber-200 rounded-sm mt-4 flex justify-around items-center px-1">
          <div className="w-2 h-2 bg-black rounded-full" />
          <div className="w-2 h-2 bg-black rounded-full" />
        </div>
      </motion.div>
      <span className="relative z-50 mt-4 text-white text-xs md:text-sm drop-shadow-[0_2px_0_#000]">
        {character.name} IS DANCING!
      </span>
    </div>
  );
};
