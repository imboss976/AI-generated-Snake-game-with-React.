import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { motion } from 'motion/react';

const TRACKS = [
  {
    id: 1,
    title: "Neon Horizon",
    artist: "SynthWave AI",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/neon1/400/400"
  },
  {
    id: 2,
    title: "Cyber Pulse",
    artist: "Digital Dreams",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/neon2/400/400"
  },
  {
    id: 3,
    title: "Midnight Grid",
    artist: "Retro Future",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/neon3/400/400"
  }
];

interface MusicContextType {
  currentTrack: typeof TRACKS[0];
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  progress: number;
  duration: number;
  volume: number;
  setVolume: (v: number) => void;
  skipTrack: (direction: 'next' | 'prev') => void;
  handleSeek: (value: number[]) => void;
  setCurrentTrackIndex: (index: number) => void;
  tracks: typeof TRACKS;
  currentTrackIndex: number;
}

const MusicContext = createContext<MusicContextType | null>(null);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.log("Playback failed", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const total = audioRef.current.duration;
      setProgress((current / total) * 100);
      setDuration(total);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current && duration) {
      const newTime = (value[0] / 100) * duration;
      audioRef.current.currentTime = newTime;
      setProgress(value[0]);
    }
  };

  const skipTrack = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    }
    setIsPlaying(true);
  };

  return (
    <MusicContext.Provider value={{
      currentTrack,
      isPlaying,
      setIsPlaying,
      progress,
      duration,
      volume,
      setVolume,
      skipTrack,
      handleSeek,
      setCurrentTrackIndex,
      tracks: TRACKS,
      currentTrackIndex
    }}>
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => skipTrack('next')}
      />
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used within MusicProvider');
  return context;
}

export function Playlist() {
  const { tracks, currentTrackIndex, setCurrentTrackIndex, setIsPlaying } = useMusic();
  
  return (
    <aside className="p-8 flex flex-col gap-6 overflow-y-auto h-full font-sans">
      <h2 className="text-sm font-heading text-magenta glitch-text" data-text="SYSTEM_LIBRARY">SYSTEM_LIBRARY</h2>
      <div className="flex flex-col gap-3">
        {tracks.map((track, index) => (
          <div 
            key={track.id}
            onClick={() => {
              setCurrentTrackIndex(index);
              setIsPlaying(true);
            }}
            className={`p-4 border-2 transition-all cursor-pointer relative overflow-hidden ${
              index === currentTrackIndex 
                ? 'border-cyan bg-cyan/10 text-cyan' 
                : 'border-white/10 bg-black hover:border-magenta/50 hover:text-magenta'
            }`}
          >
            {index === currentTrackIndex && (
              <div className="absolute top-0 left-0 w-1 h-full bg-cyan animate-pulse" />
            )}
            <div className="font-heading text-[10px] mb-2 truncate">{track.title}</div>
            <div className="text-xs opacity-60 truncate">SOURCE: {track.artist}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}

export function MusicFooter() {
  const { currentTrack, isPlaying, setIsPlaying, progress, duration, volume, setVolume, skipTrack, handleSeek } = useMusic();

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <footer className="h-[120px] bg-black border-t-4 border-cyan/30 grid grid-cols-[320px_1fr_320px] items-center px-10 relative overflow-hidden">
      {/* Screen Tearing Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] bg-magenta animate-[screen-tear_2s_infinite]" />

      {/* Now Playing */}
      <div className="flex items-center gap-6 relative z-10">
        <div className="w-16 h-16 border-2 border-magenta p-1 bg-black">
          <div className="w-full h-full relative overflow-hidden">
            <img src={currentTrack.cover} alt="" className="w-full h-full object-cover grayscale contrast-150" />
            <div className="absolute inset-0 bg-cyan/20 mix-blend-overlay" />
          </div>
        </div>
        <div className="font-sans">
          <div className="text-sm font-heading text-cyan truncate max-w-[180px] mb-1">{currentTrack.title}</div>
          <div className="text-xs text-magenta/70 truncate max-w-[180px]">ID: {currentTrack.artist}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-4 relative z-10">
        <div className="flex items-center gap-10">
          <button 
            onClick={() => skipTrack('prev')} 
            className="text-cyan/60 hover:text-cyan transition-all transform hover:scale-125 active:scale-95"
          >
            <SkipBack className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 border-4 border-magenta bg-black text-magenta flex items-center justify-center hover:bg-magenta hover:text-black transition-all shadow-[0_0_15px_#ff00ff]"
          >
            {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
          </button>
          <button 
            onClick={() => skipTrack('next')} 
            className="text-cyan/60 hover:text-cyan transition-all transform hover:scale-125 active:scale-95"
          >
            <SkipForward className="w-6 h-6" />
          </button>
        </div>
        <div className="flex items-center gap-4 w-full max-w-[600px]">
          <span className="text-xs font-mono text-cyan/50 w-12 text-right">{formatTime((progress/100)*duration)}</span>
          <div className="flex-1 h-3 bg-white/10 border border-white/20 relative cursor-pointer group" onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const p = (x / rect.width) * 100;
            handleSeek([p]);
          }}>
            <div 
              className="absolute top-0 left-0 h-full bg-cyan shadow-[0_0_10px_#00ffff]" 
              style={{ width: `${progress}%` }} 
            />
            <div className="absolute top-0 left-0 w-full h-full opacity-0 group-hover:opacity-100 bg-white/5 transition-opacity" />
          </div>
          <span className="text-xs font-mono text-cyan/50 w-12">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="flex justify-end items-center gap-4 relative z-10">
        <Volume2 className="w-5 h-5 text-magenta/50" />
        <div className="w-32 h-2 bg-white/10 border border-white/20 relative cursor-pointer" onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const v = (x / rect.width) * 100;
          setVolume(v);
        }}>
          <div 
            className="absolute top-0 left-0 h-full bg-magenta" 
            style={{ width: `${volume}%` }} 
          />
        </div>
      </div>
    </footer>
  );
}
