import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import { MusicProvider, Playlist, MusicFooter } from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  return (
    <MusicProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-black font-sans text-cyan relative">
        {/* CRT Effects */}
        <div className="crt-overlay" />
        <div className="scanline" />
        
        {/* Header */}
        <header className="h-[80px] px-10 border-b-2 border-magenta/30 flex items-center justify-between bg-black relative z-20">
          <div className="glitch-text font-heading text-lg tracking-tighter text-magenta" data-text="NEON_PULSE_OS_v1.0.4">
            NEON_PULSE_OS_v1.0.4
          </div>
          
          <div className="flex gap-12 font-mono">
            <div className="text-right">
              <div className="text-xs uppercase tracking-[0.3em] text-cyan/50 mb-1">DATA_STREAM_01</div>
              <div className="text-2xl text-cyan drop-shadow-[0_0_10px_#00ffff]">
                {score.toString().padStart(6, '0')}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-[0.3em] text-magenta/50 mb-1">PEAK_BUFFER</div>
              <div className="text-2xl text-magenta drop-shadow-[0_0_10px_#ff00ff]">
                {highScore.toString().padStart(6, '0')}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 grid grid-cols-[320px_1fr] overflow-hidden relative z-10">
          {/* Sidebar Playlist */}
          <div className="border-r-2 border-magenta/20 bg-black/50 backdrop-blur-sm">
            <Playlist />
          </div>

          {/* Game Arena */}
          <section className="flex-1 flex items-center justify-center bg-black relative overflow-hidden">
            {/* Static Noise Background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat" />
            
            <div className="relative z-10 p-4 border-4 border-cyan/20 bg-black/40">
              <SnakeGame 
                score={score} 
                setScore={setScore} 
                highScore={highScore} 
                setHighScore={setHighScore} 
              />
            </div>
          </section>
        </main>

        {/* Footer Controls */}
        <div className="relative z-20">
          <MusicFooter />
        </div>
      </div>
    </MusicProvider>
  );
}
