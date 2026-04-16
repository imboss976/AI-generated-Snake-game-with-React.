import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const SPEED = 150;

interface SnakeGameProps {
  score: number;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  highScore: number;
  setHighScore: React.Dispatch<React.SetStateAction<number>>;
}

export default function SnakeGame({ score, setScore, highScore, setHighScore }: SnakeGameProps) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food is on snake
      const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood());
    setIsGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    const head = snake[0];
    const newHead = {
      x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
      y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
    };

    // Check collision with self
    if (snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
      setIsGameOver(true);
      setIsPaused(true);
      if (score > highScore) setHighScore(score);
      return;
    }

    const newSnake = [newHead, ...snake];

    // Check if food eaten
    if (newHead.x === food.x && newHead.y === food.y) {
      setScore(s => s + 10);
      setFood(generateFood());
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [snake, direction, food, isGameOver, isPaused, score, highScore, generateFood, setScore, setHighScore]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          setIsPaused(p => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (!isPaused && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, SPEED);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPaused, isGameOver, moveSnake]);

  return (
    <div className="flex flex-col items-center gap-10 font-sans">
      <div 
        className="relative bg-black border-4 border-cyan/40 shadow-[0_0_60px_rgba(0,255,255,0.15)] overflow-hidden"
        style={{ 
          width: 'min(80vw, 500px)', 
          height: 'min(80vw, 500px)',
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
        }}
      >
        {/* Grid Background */}
        <div className="absolute inset-0 grid grid-cols-20 grid-rows-20 pointer-events-none z-0">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-white/5" />
          ))}
        </div>

        {/* Snake */}
        {snake.map((segment, i) => (
          <motion.div
            key={`${i}-${segment.x}-${segment.y}`}
            layoutId={`snake-${i}`}
            className={`z-10 ${i === 0 ? 'bg-white shadow-[0_0_20px_#fff]' : 'bg-cyan shadow-[0_0_15px_#00ffff]'}`}
            style={{
              gridColumnStart: segment.x + 1,
              gridRowStart: segment.y + 1,
            }}
          />
        ))}

        {/* Food */}
        <motion.div
          animate={{ 
            scale: [0.8, 1.2, 0.8],
            opacity: [0.7, 1, 0.7],
            boxShadow: [
              '0 0 15px #ff00ff',
              '0 0 30px #ff00ff',
              '0 0 15px #ff00ff'
            ]
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 0.6 
          }}
          className="bg-magenta rounded-full z-10"
          style={{
            gridColumnStart: food.x + 1,
            gridRowStart: food.y + 1,
          }}
        />

        {/* Overlays */}
        <AnimatePresence>
          {(isGameOver || isPaused) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-6 text-center"
            >
              <div className="border-4 border-magenta p-10 bg-black relative overflow-hidden max-w-[300px] w-full">
                {/* Screen Tearing on Overlay */}
                <div className="absolute inset-0 pointer-events-none opacity-20 bg-cyan animate-[screen-tear_1s_infinite]" />
                
                <h2 className="text-xl font-heading text-magenta mb-8 glitch-text" data-text={isGameOver ? "SYSTEM_FAILURE" : "PAUSED"}>
                  {isGameOver ? "SYSTEM_FAILURE" : "PAUSED"}
                </h2>
                
                {isGameOver && (
                  <div className="mb-10 font-mono text-cyan">
                    <p className="text-xs mb-3 opacity-60 tracking-widest">CORE_DUMP_COMPLETE</p>
                    <p className="text-2xl drop-shadow-[0_0_10px_#00ffff]">SCORE: {score}</p>
                  </div>
                )}
                
                <button
                  onClick={isGameOver ? resetGame : () => setIsPaused(false)}
                  className="w-full py-4 bg-magenta text-black font-heading text-[10px] hover:bg-white transition-all active:scale-95 shadow-[0_0_25px_#ff00ff]"
                >
                  {isGameOver ? "REBOOT_SYSTEM" : "RESUME_PROCESS"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-8">
        <button 
          onClick={() => setIsPaused(!isPaused)}
          className="px-8 py-3 border-2 border-cyan text-cyan font-heading text-[10px] hover:bg-cyan hover:text-black transition-all active:scale-95"
        >
          {isPaused ? "EXECUTE" : "INTERRUPT"}
        </button>
        <button 
          onClick={resetGame}
          className="px-8 py-3 border-2 border-magenta text-magenta font-heading text-[10px] hover:bg-magenta hover:text-black transition-all active:scale-95"
        >
          FORCE_RESTART
        </button>
      </div>

      <div className="text-cyan/40 text-[10px] font-mono uppercase tracking-[0.4em] animate-pulse">
        INPUT_DEVICE: ARROW_KEYS | CMD: SPACE_BAR
      </div>
    </div>
  );
}
