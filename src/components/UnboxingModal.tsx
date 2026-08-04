import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlipCard } from './FlipCard';
import { soundFx } from '../lib/SoundManager';

const SPARKLE_COUNT = 12;

export const UnboxingModal: React.FC = () => {
  // Step 0: Closed Box, Step 1: Flowers Pop, Step 2: Photo Frame Revealed
  const [unboxingStep, setUnboxingStep] = useState(0);
  const [showSparkle, setShowSparkle] = useState(false);

  const sampleLetter =
    "You cleared every level to win my heart! Every moment with you feels like discovering a secret star. Happy Anniversary / Valentine's Day!";

  const handleOpenGift = () => {
    soundFx.playSparkle();
    setShowSparkle(true);
    setTimeout(() => setUnboxingStep(1), 350);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 font-pixel">
      {/* Sequential Unboxing Interface */}
      <div className="flex flex-col items-center">
        {unboxingStep === 0 && (
          <div className="relative flex flex-col items-center">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              onClick={handleOpenGift}
              className="cursor-pointer text-center relative"
            >
              <div className="w-32 h-32 bg-red-500 border-4 border-yellow-300 rounded-lg flex items-center justify-center text-5xl shadow-2xl relative">
                🎁
                <div className="absolute inset-0 border-t-8 border-b-8 border-yellow-300 pointer-events-none" />
              </div>
              <p className="text-white text-xs mt-4 animate-pulse">CLICK TO OPEN GIFT!</p>

              <AnimatePresence>
                {showSparkle &&
                  Array.from({ length: SPARKLE_COUNT }).map((_, i) => {
                    const angle = (Math.PI * 2 * i) / SPARKLE_COUNT;
                    return (
                      <motion.span
                        key={i}
                        className="absolute left-1/2 top-1/2 text-xl pointer-events-none"
                        initial={{ x: 0, y: 0, opacity: 1, scale: 0.5 }}
                        animate={{ x: Math.cos(angle) * 70, y: Math.sin(angle) * 70, opacity: 0, scale: 1 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      >
                        ✨
                      </motion.span>
                    );
                  })}
              </AnimatePresence>
            </motion.div>
          </div>
        )}

        {unboxingStep >= 1 && (
          <AnimatePresence>
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center"
            >
              {/* Step 1: Pixel Bouquet Pop */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: [0, -6, 0], opacity: 1 }}
                transition={{ y: { repeat: Infinity, duration: 2.4, ease: 'easeInOut' }, opacity: { duration: 0.4 } }}
                className="text-6xl mb-2"
              >
                💐
              </motion.div>

              {/* Step 2: Photo Frame & Flip Card */}
              <FlipCard letterText={sampleLetter} />
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
