import React, { useState, useRef, useEffect } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { CyberBackground } from './components/CyberBackground';
import { TRACKS } from './constants';
import { Play, Pause, SkipBack, SkipForward, Disc, Activity } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [score, setScore] = useState(0);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // Audio Sync
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100 || 0);
    }
  };

  return (
    <div className="w-full h-screen bg-[#050505] text-[#e0e0e0] flex flex-col font-sans overflow-hidden border-8 border-border-active relative">
      <CyberBackground />
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onTimeUpdate={handleTimeUpdate} 
        onEnded={() => setCurrentTrackIndex(prev => (prev + 1) % TRACKS.length)}
      />

      {/* Header */}
      <header className="h-16 flex items-center justify-between px-8 bg-panel-bg border-b border-border-dim z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-accent-magenta shadow-[0_0_10px_#ff00ff] animate-pulse"></div>
          <h1 className="text-xl font-black tracking-tighter uppercase text-accent-cyan drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]">SYNTH-SNAKE v1.0</h1>
        </div>
        <div className="flex gap-8 text-[11px] uppercase tracking-widest font-bold">
          <span className="text-accent-cyan flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-ping"></div>
            Status: Synced
          </span>
          <span className="opacity-50">Vol: 82%</span>
          <div className="flex gap-0.5 items-end h-3">
             {[0.4, 0.8, 0.6, 1, 0.3].map((h, i) => (
               <motion.div 
                 key={i} 
                 className="w-0.5 bg-accent-cyan" 
                 animate={{ height: isPlaying ? [`${h*100}%`, `${(1-h)*100}%`, `${h*100}%`] : `${h*100}%` }}
                 transition={{ repeat: Infinity, duration: 0.5 + i * 0.1 }}
               />
             ))}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex gap-6 p-6 bg-[radial-gradient(circle_at_center,_#111_0%,_#050505_100%)] z-10">
        
        {/* Left Sidebar: Library & Stats */}
        <aside className="w-80 flex flex-col gap-4">
          <div className="bg-panel-bg/80 border border-border-dim p-4 rounded-xl flex-1 overflow-hidden flex flex-col">
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-accent-magenta mb-4 font-bold flex items-center gap-2">
                <Disc size={12} />
                Neural Library
            </h2>
            <div className="space-y-2 overflow-y-auto flex-1 pr-2 custom-scrollbar">
              {TRACKS.map((track, index) => (
                <div 
                  key={track.id}
                  onClick={() => { setCurrentTrackIndex(index); setIsPlaying(true); }}
                  className={`p-3 transition-all rounded-lg flex justify-between items-center group cursor-pointer border ${index === currentTrackIndex ? 'bg-[#111] border-accent-magenta shadow-[0_0_15px_rgba(255,0,255,0.1)]' : 'border-transparent hover:bg-white/5'}`}
                >
                  <div className="min-w-0">
                    <div className={`text-sm font-semibold truncate ${index === currentTrackIndex ? 'text-white' : 'opacity-70'}`}>{track.title}</div>
                    <div className="text-[10px] opacity-40 uppercase truncate tracking-wider">{track.artist}</div>
                  </div>
                  {index === currentTrackIndex && isPlaying && (
                    <div className="text-accent-magenta animate-pulse">●</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* HUD Stats */}
          <div className="bg-panel-bg/80 border border-border-dim p-5 rounded-xl">
            <div className="flex justify-between items-end mb-2">
              <span className="text-[10px] uppercase tracking-[0.3em] text-accent-cyan font-bold">Node Buffer</span>
              <span className="text-3xl font-black italic text-white leading-none">{score.toLocaleString()}</span>
            </div>
            <div className="h-1.5 bg-border-dim rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-accent-cyan shadow-[0_0_15px_#00f3ff]" 
                animate={{ width: `${Math.min(100, (score / 500) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between mt-3 text-[9px] font-bold opacity-40 uppercase tracking-widest">
              <span>HI-SCORE: 12,450</span>
              <span className="text-accent-magenta">LVL: 04</span>
            </div>
          </div>
        </aside>

        {/* Center: The Game */}
        <div className="flex-1 flex flex-col">
            <SnakeGame onScoreChange={setScore} />
        </div>

        {/* Right Sidebar: Decorative Meter */}
        <aside className="w-12 flex flex-col justify-center items-center gap-8 border-l border-border-dim pl-6">
          <div className="w-1.5 h-64 bg-border-dim rounded-full relative overflow-hidden">
            <motion.div 
              className="absolute w-full bg-gradient-to-t from-accent-magenta to-accent-cyan shadow-[0_0_10px_#00f3ff]"
              animate={{ 
                height: isPlaying ? ['10%', '60%', '30%', '90%', '20%'] : '15%',
                top: isPlaying ? ['90%', '40%', '70%', '10%', '80%'] : '85%'
              }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            />
          </div>
          <span className="vertical-text text-[10px] opacity-40 uppercase tracking-[0.4em] font-bold rotate-180">Sync Frequency</span>
        </aside>
      </main>

      {/* Footer: Controls */}
      <footer className="h-24 bg-panel-bg border-t border-border-dim px-8 flex items-center gap-10 z-10 shrink-0">
        <div className="flex items-center gap-5">
          <button 
            onClick={() => setCurrentTrackIndex(prev => (prev - 1 + TRACKS.length) % TRACKS.length)}
            className="text-accent-cyan opacity-40 hover:opacity-100 transition-opacity"
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`w-14 h-14 rounded-full border-2 border-accent-cyan flex items-center justify-center text-accent-cyan transition-all hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(0,243,255,0.2)] ${isPlaying ? 'bg-accent-cyan text-black shadow-[0_0_25px_rgba(0,243,255,0.4)]' : 'hover:bg-accent-cyan/10'}`}
          >
            {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
          </button>
          <button 
            onClick={() => setCurrentTrackIndex(prev => (prev + 1) % TRACKS.length)}
            className="text-accent-cyan opacity-40 hover:opacity-100 transition-opacity"
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
        
        <div className="flex-1 flex flex-col gap-3">
          <div className="flex justify-between text-[11px] uppercase font-black tracking-[0.2em] italic">
            <div className="flex items-center gap-3">
                <span className="text-accent-cyan">{currentTrack.title}</span>
                <span className="opacity-30">—</span>
                <span className="opacity-50">{currentTrack.artist}</span>
            </div>
            <div className="flex items-center gap-2 opacity-50 font-mono text-[10px]">
                <Activity size={12} className="text-accent-magenta" />
                <span>01:24 / 03:42</span>
            </div>
          </div>
          <div className="h-2 w-full bg-border-active rounded-full relative overflow-hidden ring-1 ring-white/5">
            <motion.div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-accent-magenta to-accent-cyan shadow-[0_0_15px_rgba(0,243,255,0.5)]"
              style={{ width: `${progress}%` }}
              transition={{ type: 'spring', bounce: 0, duration: 0.1 }}
            />
          </div>
        </div>

        {/* Visualizer Footer Right */}
        <div className="w-48 h-full border-l border-border-dim flex items-center justify-center gap-3 ml-4">
          <div className="flex gap-1 items-end h-8">
            {[1, 2, 3, 4, 5, 6].map((bar) => (
              <motion.div 
                key={bar}
                className={`w-1 font-bold ${bar % 2 === 0 ? 'bg-accent-magenta' : 'bg-accent-cyan'}`}
                animate={{ height: isPlaying ? [`${Math.random()*100}%`, `${Math.random()*100}%`] : '20%' }}
                transition={{ repeat: Infinity, duration: 0.3 + bar * 0.05 }}
              />
            ))}
          </div>
          <span className="text-[10px] opacity-40 font-black uppercase tracking-widest leading-none">Live Data</span>
        </div>
      </footer>
    </div>
  );
}
