/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Zap, Activity, Cpu, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Point = { x: number; y: number };

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 80;

const DUMMY_TRACKS: Track[] = [
  {
    id: 1,
    title: "SIGNAL_LOST_01",
    artist: "NULL_PTR",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "BUFFER_OVERFLOW",
    artist: "VOID_WALKER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "KERNEL_PANIC",
    artist: "ROOT_ACCESS",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export default function App() {
  // --- Music Player State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  // --- Snake Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const skipForward = () => setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
  const skipBackward = () => setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);

  // --- Snake Logic ---
  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    setFood(newFood);
  }, []);

  const moveSnake = useCallback(() => {
    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check collisions
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setGameOver(true);
        setGameStarted(false);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, generateFood]);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      gameLoopRef.current = setInterval(moveSnake, GAME_SPEED);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [gameStarted, gameOver, moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
    generateFood();
  };

  return (
    <div className="min-h-screen bg-black text-[#00ffff] font-sans selection:bg-[#ff00ff]/50 overflow-hidden relative">
      {/* Glitch Static Overlay */}
      <div className="static-overlay" />
      
      {/* Screen Tearing Effect Container */}
      <div className="relative z-10 h-screen flex flex-col p-4 md:p-8">
        
        {/* Header: System Status */}
        <header className="flex justify-between items-start mb-12 border-b-2 border-[#00ffff] pb-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <Terminal className="w-5 h-5 animate-pulse" />
              <h1 className="text-2xl font-black tracking-widest glitch-text" data-text="SYSTEM_OVERRIDE_v0.4">
                SYSTEM_OVERRIDE_v0.4
              </h1>
            </div>
            <div className="flex gap-4 text-[10px] font-mono text-[#ff00ff]">
              <span>STATUS: [COMPROMISED]</span>
              <span>UPTIME: 0x4A2F</span>
              <span className="animate-pulse">● LIVE_FEED</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-xs mb-1 opacity-50">SCORE_BUFFER</div>
            <div className="text-3xl font-mono font-bold text-[#ff00ff] glitch-text" data-text={score.toString().padStart(6, '0')}>
              {score.toString().padStart(6, '0')}
            </div>
          </div>
        </header>

        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Audio Stream Info */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="border-glitch p-4 bg-black/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4 text-[#ff00ff]">
                <Activity className="w-4 h-4" />
                <span className="text-xs font-bold tracking-[0.2em]">AUDIO_STREAM_DATA</span>
              </div>
              <div className="space-y-4">
                <div className="aspect-square bg-[#ff00ff]/10 border border-[#ff00ff]/30 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#ff00ff]/20 to-transparent" />
                  <div className="glitch-tear w-full h-full flex items-center justify-center">
                    <Zap className="w-24 h-24 text-[#ff00ff] opacity-50" />
                  </div>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white mb-1 tracking-tighter">{currentTrack.title}</h2>
                  <p className="text-xs text-[#00ffff]/60 font-mono">{currentTrack.artist}</p>
                </div>
              </div>
            </div>

            <div className="border-glitch p-4 bg-black/50 text-[10px] font-mono space-y-2">
              <div className="text-[#ff00ff] mb-2">QUEUE_LOG:</div>
              {DUMMY_TRACKS.map((track, idx) => (
                <div key={track.id} className={`flex justify-between ${idx === currentTrackIndex ? 'text-white bg-[#00ffff]/20' : 'opacity-40'}`}>
                  <span>{track.title}</span>
                  <span>[0{idx + 1}]</span>
                </div>
              ))}
            </div>
          </div>

          {/* Center: Logic Matrix (Game) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-start">
            <div className="relative border-4 border-[#00ffff] bg-black p-2 shadow-[8px_8px_0_#ff00ff]">
              <div className="bg-black relative overflow-hidden" style={{ width: 'min(85vw, 400px)', height: 'min(85vw, 400px)' }}>
                {/* Scanline Effect */}
                <div className="absolute inset-0 pointer-events-none z-30 opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

                {/* Snake and Food */}
                {!gameOver && gameStarted && (
                  <>
                    {snake.map((segment, i) => (
                      <div
                        key={`${segment.x}-${segment.y}-${i}`}
                        className={`absolute border border-black ${i === 0 ? 'bg-[#00ffff] z-10' : 'bg-[#ff00ff]'}`}
                        style={{ 
                          left: segment.x * (400 / GRID_SIZE), 
                          top: segment.y * (400 / GRID_SIZE),
                          width: `${400/GRID_SIZE}px`, 
                          height: `${400/GRID_SIZE}px` 
                        }}
                      />
                    ))}
                    <div
                      className="absolute bg-white animate-pulse"
                      style={{ 
                        left: food.x * (400 / GRID_SIZE), 
                        top: food.y * (400 / GRID_SIZE),
                        width: `${400/GRID_SIZE}px`, 
                        height: `${400/GRID_SIZE}px` 
                      }}
                    />
                  </>
                )}

                {/* Overlays */}
                <AnimatePresence>
                  {!gameStarted && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-black flex flex-col items-center justify-center p-8 text-center z-40"
                    >
                      <h2 className="text-5xl font-black mb-8 tracking-tighter glitch-text" data-text={gameOver ? 'FATAL_ERROR' : 'INIT_PROCESS'}>
                        {gameOver ? 'FATAL_ERROR' : 'INIT_PROCESS'}
                      </h2>
                      <button 
                        onClick={startGame}
                        className="px-10 py-4 bg-[#00ffff] text-black font-black border-4 border-[#ff00ff] hover:bg-[#ff00ff] hover:text-white transition-all active:translate-x-1 active:translate-y-1 shadow-[4px_4px_0_white]"
                      >
                        {gameOver ? 'REBOOT_SYSTEM' : 'EXECUTE_LOGIC'}
                      </button>
                      <div className="mt-12 text-[10px] font-mono text-[#ff00ff] space-y-1">
                        <p>INPUT_MAP: [ARROW_KEYS]</p>
                        <p>OBJECTIVE: [CONSUME_DATA_PACKETS]</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right: Hardware Controls */}
          <div className="lg:col-span-3 flex flex-col gap-8">
            <div className="border-glitch p-6 bg-black/50">
              <div className="flex items-center gap-2 mb-6 text-[#00ffff]">
                <Cpu className="w-4 h-4" />
                <span className="text-xs font-bold tracking-[0.2em]">HARDWARE_INTERFACE</span>
              </div>

              <div className="flex flex-col items-center gap-8">
                <div className="grid grid-cols-3 gap-4 w-full">
                  <button onClick={skipBackward} className="p-3 border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-white transition-colors flex items-center justify-center">
                    <SkipBack className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={togglePlay}
                    className="p-3 border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors flex items-center justify-center"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <button onClick={skipForward} className="p-3 border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-white transition-colors flex items-center justify-center">
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>

                <div className="w-full space-y-4">
                  <div className="h-6 w-full border-2 border-[#00ffff] p-1 flex gap-1 overflow-hidden">
                    {[...Array(20)].map((_, i) => (
                      <motion.div
                        key={i}
                        animate={isPlaying ? { opacity: [0.2, 1, 0.2] } : { opacity: 0.2 }}
                        transition={{ repeat: Infinity, duration: 1, delay: i * 0.05 }}
                        className="h-full w-2 bg-[#ff00ff]"
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-[#ff00ff]">
                    <span>0x0000</span>
                    <span>0xFFFF</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-glitch p-4 bg-[#ff00ff]/5 text-[10px] font-mono space-y-4">
              <div className="flex justify-between border-b border-[#ff00ff]/20 pb-2">
                <span className="text-[#ff00ff]">CORE_TEMP:</span>
                <span className="text-white">42°C</span>
              </div>
              <div className="flex justify-between border-b border-[#ff00ff]/20 pb-2">
                <span className="text-[#ff00ff]">MEM_LOAD:</span>
                <span className="text-white">84%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#ff00ff]">ENCRYPTION:</span>
                <span className="text-white">AES-256</span>
              </div>
            </div>
          </div>
        </main>

        {/* Footer: Machine Metadata */}
        <footer className="mt-auto py-4 flex justify-between items-center border-t-2 border-[#ff00ff]/30 text-[9px] font-mono text-[#00ffff]/40">
          <div className="flex gap-8">
            <span>TERMINAL_ID: 0x8821-B</span>
            <span>LOCATION: [REDACTED]</span>
          </div>
          <div className="flex gap-2">
            <div className="w-1 h-1 bg-[#00ffff] animate-flicker" />
            <div className="w-1 h-1 bg-[#ff00ff] animate-flicker delay-100" />
            <div className="w-1 h-1 bg-white animate-flicker delay-200" />
          </div>
        </footer>
      </div>

      {/* Audio Element */}
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onEnded={skipForward}
      />
    </div>
  );
}
