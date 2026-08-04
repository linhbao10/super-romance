import React, { useRef, useEffect, useState } from 'react';
import { Character } from './Hero';
import { soundFx } from '../lib/SoundManager';

interface GameCanvasProps {
  character: Character;
  onVictory: () => void;
}

interface TouchControls {
  jump: () => void;
  setRunning: (running: boolean) => void;
}

const INITIAL_COLLECTIBLES = [
  { x: 400, y: 220 },
  { x: 700, y: 180 },
  { x: 1000, y: 210 },
  { x: 1400, y: 190 },
];

export const GameCanvas: React.FC<GameCanvasProps> = ({ character, onVictory }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchControlsRef = useRef<TouchControls>({ jump: () => {}, setRunning: () => {} });
  const [heartsCollected, setHeartsCollected] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Responsive Canvas Resizing
    const resizeCanvas = () => {
      canvas.width = Math.min(window.innerWidth, 800);
      canvas.height = 400;
    };
    resizeCanvas();

    let animationFrameId: number;
    let isFinished = false;

    // Game Physics State
    const worldWidth = 2200;
    const groundY = 320;

    const player = {
      x: 50,
      y: groundY - 40,
      width: 32,
      height: 40,
      vx: 0,
      vy: 0,
      speed: 4.5,
      jumpForce: -11,
      gravity: 0.55,
      isGrounded: true,
    };

    // World Entities
    const collectibles = INITIAL_COLLECTIBLES.map((c) => ({ ...c, taken: false }));

    const obstacles = [
      { x: 550, y: groundY - 24, width: 24, height: 24 },
      { x: 900, y: groundY - 24, width: 24, height: 24 },
      { x: 1300, y: groundY - 24, width: 24, height: 24 },
    ];

    const finishLineX = 1900;
    const keys: Record<string, boolean> = {};
    let touchRunning = false;
    let frameCount = 0;

    const jump = () => {
      if (player.isGrounded) {
        player.vy = player.jumpForce;
        player.isGrounded = false;
        soundFx.playJump();
      }
    };

    touchControlsRef.current = {
      jump,
      setRunning: (running) => {
        touchRunning = running;
      },
    };

    // Key Listeners
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'ArrowUp' || e.code === 'Space') {
        e.preventDefault();
        jump();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('resize', resizeCanvas);

    // Main Canvas Render Loop
    const render = () => {
      frameCount++;

      // 1. Controls & Player Movement
      if (keys['ArrowRight'] || keys['KeyD'] || touchRunning) {
        player.vx = player.speed;
      } else {
        player.vx = 0;
      }

      // Physics integration
      player.x += player.vx;
      player.vy += player.gravity;
      player.y += player.vy;

      // Floor Collision
      if (player.y >= groundY - player.height) {
        player.y = groundY - player.height;
        player.vy = 0;
        player.isGrounded = true;
      }

      // Keep inside boundaries
      if (player.x < 0) player.x = 0;
      if (player.x > worldWidth - player.width) player.x = worldWidth - player.width;

      // 2. Collision Detection: Obstacles (must land on top or be blocked)
      obstacles.forEach((obs) => {
        const overlapsX = player.x + player.width > obs.x && player.x < obs.x + obs.width;
        const overlapsY = player.y + player.height > obs.y && player.y < obs.y + obs.height;
        if (!overlapsX || !overlapsY) return;

        const previousBottom = player.y + player.height - player.vy;
        const wasAboveObstacle = previousBottom <= obs.y + 1;

        if (wasAboveObstacle && player.vy >= 0) {
          player.y = obs.y - player.height;
          player.vy = 0;
          player.isGrounded = true;
        } else if (player.vx > 0) {
          player.x = obs.x - player.width;
        }
      });

      // Camera Tracking Offset
      const cameraX = Math.max(0, Math.min(player.x - 150, worldWidth - canvas.width));

      // 3. Collision Detection: Collectibles (Hearts)
      collectibles.forEach((item) => {
        if (!item.taken && Math.abs(player.x - item.x) < 30 && Math.abs(player.y - item.y) < 30) {
          item.taken = true;
          soundFx.playCoin();
          setHeartsCollected((prev) => prev + 1);
        }
      });

      // 4. Collision Detection: Finish Line Trigger
      if (player.x >= finishLineX && !isFinished) {
        isFinished = true;
        soundFx.playWin();
        setTimeout(() => {
          onVictory();
        }, 1200);
      }

      // 5. Drawing Canvas Elements
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background Sky & Parallax Clouds
      ctx.fillStyle = '#6B8CFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Pixel Clouds
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(200 - cameraX * 0.2, 50, 60, 20);
      ctx.fillRect(600 - cameraX * 0.2, 80, 80, 25);
      ctx.fillRect(1200 - cameraX * 0.2, 40, 70, 22);

      // Draw Ground Bricks
      ctx.fillStyle = '#C84C0C';
      ctx.fillRect(0 - cameraX, groundY, worldWidth, canvas.height - groundY);
      ctx.fillStyle = '#00A800'; // Grass top layer
      ctx.fillRect(0 - cameraX, groundY, worldWidth, 8);

      // Draw Collectible Hearts
      collectibles.forEach((item) => {
        if (!item.taken) {
          ctx.fillStyle = '#FF0055';
          ctx.beginPath();
          const drawX = item.x - cameraX;
          ctx.arc(drawX, item.y, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw Obstacles (Pixel Mushrooms)
      ctx.fillStyle = '#795548';
      obstacles.forEach((obs) => {
        ctx.fillRect(obs.x - cameraX, obs.y, obs.width, obs.height);
      });

      // Draw Finish Castle Flagpole
      const flagX = finishLineX - cameraX;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(flagX, groundY - 160, 6, 160); // pole
      ctx.fillStyle = '#E52521';
      ctx.beginPath(); // Heart Top Flag
      ctx.arc(flagX + 3, groundY - 160, 10, 0, Math.PI * 2);
      ctx.fill();

      // Draw Player Character Sprite (procedural torso + alternating running legs)
      const drawX = player.x - cameraX;
      const legHeight = 8;
      ctx.fillStyle = character.color;
      ctx.fillRect(drawX, player.y, player.width, player.height - legHeight);

      const isRunning = player.vx !== 0 && player.isGrounded;
      const legFrame = isRunning ? Math.floor(frameCount / 8) % 2 : 0;
      ctx.fillStyle = '#000000';
      if (legFrame === 0) {
        ctx.fillRect(drawX + 4, player.y + player.height - legHeight, 8, legHeight);
        ctx.fillRect(drawX + player.width - 12, player.y + player.height - legHeight, 8, legHeight);
      } else {
        ctx.fillRect(drawX + 2, player.y + player.height - legHeight, 8, legHeight - 2);
        ctx.fillRect(drawX + player.width - 10, player.y + player.height - legHeight, 8, legHeight + 2);
      }

      if (!isFinished) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [character, onVictory]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 px-2 font-pixel">
      {/* UI Top HUD */}
      <div className="w-full max-w-2xl flex justify-between items-center text-white mb-2 px-4 text-xs md:text-sm">
        <div className="text-yellow-400">HERO: {character.name}</div>
        <div className="text-pink-400 flex items-center gap-2">
          <span>LOVE METER</span>
          <div className="w-20 h-3 bg-black/40 border border-pink-300 rounded overflow-hidden">
            <div
              className="h-full bg-pink-400 transition-all duration-300"
              style={{ width: `${(heartsCollected / INITIAL_COLLECTIBLES.length) * 100}%` }}
            />
          </div>
          <span>
            ❤️ {heartsCollected}/{INITIAL_COLLECTIBLES.length}
          </span>
        </div>
      </div>

      {/* Main Game Screen */}
      <div className="relative border-4 border-white rounded-lg overflow-hidden shadow-2xl bg-black">
        <canvas ref={canvasRef} className="block pixelated" />
      </div>

      {/* Mobile Touch Controller Controls */}
      <div className="flex md:hidden gap-6 mt-4 select-none">
        <button
          onTouchStart={(e) => {
            e.preventDefault();
            touchControlsRef.current.jump();
          }}
          onClick={() => touchControlsRef.current.jump()}
          className="px-6 py-4 bg-yellow-400 font-bold text-black rounded-full border-b-4 border-yellow-600 active:translate-y-1 text-xs touch-none"
        >
          JUMP ⬆️
        </button>
        <button
          onTouchStart={(e) => {
            e.preventDefault();
            touchControlsRef.current.setRunning(true);
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            touchControlsRef.current.setRunning(false);
          }}
          onTouchCancel={(e) => {
            e.preventDefault();
            touchControlsRef.current.setRunning(false);
          }}
          className="px-8 py-4 bg-green-500 font-bold text-white rounded-full border-b-4 border-green-700 active:translate-y-1 text-xs touch-none"
        >
          RUN ➡️
        </button>
      </div>
    </div>
  );
};
