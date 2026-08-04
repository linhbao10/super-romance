import { useState } from 'react';
import { Hero, Character } from './components/Hero';
import { GameCanvas } from './components/GameCanvas';
import { VictoryScreen } from './components/VictoryScreen';
import { UnboxingModal } from './components/UnboxingModal';
import { soundFx } from './lib/SoundManager';

type GameState = 'INTRO' | 'PLAYING' | 'VICTORY' | 'UNBOXING';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('INTRO');
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [isCrtEnabled, setIsCrtEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const handleStartGame = (character: Character) => {
    setSelectedCharacter(character);
    setGameState('PLAYING');
    soundFx.startBgm();
  };

  const handleVictory = () => {
    setGameState('VICTORY');
    setTimeout(() => {
      setGameState('UNBOXING');
    }, 2200);
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundFx.setMuted(next);
  };

  return (
    <main className={`min-h-screen relative overflow-hidden ${isCrtEnabled ? 'crt-overlay' : ''}`}>
      {/* Top-Right Toggles */}
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <button
          onClick={toggleMute}
          className="px-3 py-1 bg-black/60 text-white font-pixel text-[10px] rounded border border-white/40"
        >
          SOUND: {isMuted ? 'OFF' : 'ON'}
        </button>
        <button
          onClick={() => setIsCrtEnabled(!isCrtEnabled)}
          className="px-3 py-1 bg-black/60 text-white font-pixel text-[10px] rounded border border-white/40"
        >
          CRT: {isCrtEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* State Router */}
      {gameState === 'INTRO' && <Hero onStartGame={handleStartGame} />}

      {gameState === 'PLAYING' && selectedCharacter && (
        <GameCanvas character={selectedCharacter} onVictory={handleVictory} />
      )}

      {gameState === 'VICTORY' && selectedCharacter && <VictoryScreen character={selectedCharacter} />}

      {gameState === 'UNBOXING' && <UnboxingModal />}
    </main>
  );
}
