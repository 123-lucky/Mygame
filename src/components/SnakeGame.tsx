import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Point, GameStatus } from '../types';
import { GRID_SIZE, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from '../constants';
import { Play, Pause, RotateCcw, Trophy } from 'lucide-react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('synthsnake-highscore');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>({ x: 1, y: 0 });
  const [nextDirection, setNextDirection] = useState<Point>({ x: 1, y: 0 });
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const gameLoopRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(p => p.x === newFood.x && p.y === newFood.y)) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    setFood(generateFood(initialSnake));
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
    setScore(0);
    onScoreChange(0);
    setSpeed(INITIAL_SPEED);
    setStatus(GameStatus.PLAYING);
  };

  const gameOver = useCallback(() => {
    setStatus(GameStatus.GAME_OVER);
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('synthsnake-highscore', score.toString());
    }
  }, [score, highScore]);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = prevSnake[0];
      const actualDirection = nextDirection;
      setDirection(actualDirection);

      const newHead = {
        x: (head.x + actualDirection.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + actualDirection.y + GRID_SIZE) % GRID_SIZE,
      };

      // Collision check (self)
      if (prevSnake.some(p => p.x === newHead.x && p.y === newHead.y)) {
        gameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food check
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(curr => {
          const newScore = curr + 10;
          onScoreChange(newScore);
          return newScore;
        });
        setFood(generateFood(newSnake));
        setSpeed(curr => Math.max(MIN_SPEED, curr - SPEED_INCREMENT));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, generateFood, nextDirection, gameOver, onScoreChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setNextDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setNextDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setNextDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setNextDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (status === GameStatus.PLAYING) setStatus(GameStatus.PAUSED);
          else if (status === GameStatus.PAUSED) setStatus(GameStatus.PLAYING);
          else if (status === GameStatus.IDLE || status === GameStatus.GAME_OVER) resetGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, status]);

  const gameLoop = useCallback((time: number) => {
    if (status !== GameStatus.PLAYING) return;

    if (time - lastTimeRef.current >= speed) {
      moveSnake();
      lastTimeRef.current = time;
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [status, speed, moveSnake]);

  useEffect(() => {
    if (status === GameStatus.PLAYING) {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [status, gameLoop]);

  // Draw Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }

    // Draw Food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff';
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00ffff';
    snake.forEach((p, i) => {
      const alpha = Math.max(0.3, 1 - i / snake.length);
      ctx.fillStyle = `rgba(0, 255, 255, ${alpha})`;
      
      const padding = 2;
      ctx.fillRect(
        p.x * cellSize + padding,
        p.y * cellSize + padding,
        cellSize - padding * 2,
        cellSize - padding * 2
      );
      
      // Snake head accent
      if (i === 0) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(
          p.x * cellSize + cellSize / 3,
          p.y * cellSize + cellSize / 3,
          cellSize / 3,
          cellSize / 3
        );
      }
    });

    ctx.shadowBlur = 0;
  }, [snake, food]);

  return (
    <section className="flex-1 relative flex items-center justify-center bg-black border-2 border-[#1a1a1a] rounded-2xl inner-glow-black overflow-hidden group">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)', backgroundSize: '25px 25px' }}></div>
      
      <div className="relative w-[500px] h-[500px]">
        {/* HUD Overlay */}
        <div className="absolute -top-12 left-0 right-0 flex justify-between items-end pointer-events-none z-10 transition-all duration-500 group-hover:-top-16">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-widest text-accent-cyan font-bold opacity-70">Neural Link: Active</span>
            <div className="h-1 w-32 bg-border-dim rounded-full overflow-hidden">
                <motion.div 
                    className="h-full bg-accent-cyan shadow-[0_0_10px_#00f3ff]" 
                    animate={{ width: `${Math.min(100, score * 2 + 10)}%` }}
                />
            </div>
          </div>
          <div className="text-right">
            <span className="block text-[10px] uppercase text-accent-magenta font-bold">Data Harvested</span>
            <span className="text-3xl font-black italic text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{score.toLocaleString()}</span>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="w-full h-full aspect-square block rounded-xl relative z-0"
        />

        {/* Overlays */}
        <AnimatePresence>
          {status !== GameStatus.PLAYING && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center z-50 rounded-xl"
            >
              {status === GameStatus.IDLE && (
                <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="space-y-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-accent-cyan shadow-[0_0_10px_#00f3ff]"></div>
                    <h2 className="text-4xl font-black italic tracking-tighter text-accent-cyan uppercase">Synth Snake</h2>
                  </div>
                  <p className="text-white/40 text-[10px] uppercase tracking-[0.3em] max-w-xs mx-auto">Establish neural connection to begin grid traversal.</p>
                  <button
                    onClick={resetGame}
                    className="flex items-center gap-2 bg-accent-cyan hover:bg-white text-black px-8 py-3 rounded-sm font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(0,243,255,0.4)]"
                  >
                    <Play size={20} fill="currentColor" />
                    Connect
                  </button>
                </motion.div>
              )}

              {status === GameStatus.PAUSED && (
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="space-y-6">
                  <h2 className="text-4xl font-black italic text-white uppercase tracking-tighter">System Halted</h2>
                  <button
                    onClick={() => setStatus(GameStatus.PLAYING)}
                    className="mx-auto flex items-center justify-center w-20 h-20 border-2 border-accent-cyan text-accent-cyan rounded-full hover:bg-accent-cyan hover:text-black transition-all shadow-[0_0_15px_rgba(0,243,255,0.2)]"
                  >
                    <Play size={32} fill="currentColor" className="ml-1" />
                  </button>
                </motion.div>
              )}

              {status === GameStatus.GAME_OVER && (
                <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="space-y-8">
                  <div className="space-y-1">
                    <h2 className="text-5xl font-black italic text-accent-magenta uppercase leading-none tracking-tighter glow-magenta">Desync</h2>
                    <p className="text-white/40 uppercase tracking-[0.4em] text-[10px]">Buffer Overflow Detected</p>
                  </div>
                  
                  <div className="bg-white/5 py-6 px-12 rounded-sm border border-border-dim">
                    <span className="block text-[10px] uppercase text-white/30 mb-2 font-bold tracking-widest">Final Bandwidth</span>
                    <span className="text-5xl font-black text-white glow-cyan">{score}</span>
                  </div>

                  <button
                    onClick={resetGame}
                    className="flex items-center gap-2 bg-accent-magenta hover:bg-white text-black px-10 py-4 rounded-sm font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 mx-auto shadow-[0_0_25px_rgba(255,0,255,0.3)]"
                  >
                    <RotateCcw size={20} />
                    Reset Core
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="absolute bottom-4 right-4 text-[9px] text-accent-cyan/30 uppercase tracking-widest font-mono pointer-events-none">
          WASD to Navigate | Space to Pause
        </div>
      </div>
    </section>
  );
};
