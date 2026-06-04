'use client';

import { useState, useEffect } from 'react';
import { ambientSoundEngine } from '@/utils/audio';
import { Volume2, VolumeX, CloudRain, Shield, Waves, Library, Play, Pause } from 'lucide-react';

type SoundType = 'rain' | 'white' | 'ocean' | 'library';

interface SoundItem {
  id: SoundType;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const SOUNDS: SoundItem[] = [
  {
    id: 'rain',
    name: 'Soft Rain',
    icon: CloudRain,
    description: 'Calming procedural rain drops'
  },
  {
    id: 'white',
    name: 'White Noise',
    icon: Shield,
    description: 'Steady hum to block distractions'
  },
  {
    id: 'ocean',
    name: 'Ocean Waves',
    icon: Waves,
    description: 'Relaxing rhythmic waves'
  },
  {
    id: 'library',
    name: 'Quiet Library',
    icon: Library,
    description: 'Procedural room ventilation rumble'
  }
];

export default function AmbientSounds() {
  const [isPlaying, setIsPlaying] = useState<Record<SoundType, boolean>>({
    rain: false,
    white: false,
    ocean: false,
    library: false
  });
  
  const [volumes, setVolumes] = useState<Record<SoundType, number>>({
    rain: 0.4,
    white: 0.3,
    ocean: 0.4,
    library: 0.5
  });

  const [masterVolume, setMasterVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  // Stop all sounds on component unmount
  useEffect(() => {
    return () => {
      ambientSoundEngine.stopAll();
    };
  }, []);

  // Update master volume in engine
  useEffect(() => {
    ambientSoundEngine.setMasterVolume(isMuted ? 0 : masterVolume);
    // Update active sounds gain
    SOUNDS.forEach(sound => {
      if (isPlaying[sound.id]) {
        ambientSoundEngine.setVolume(sound.id, volumes[sound.id]);
      }
    });
  }, [masterVolume, isMuted, isPlaying, volumes]);

  const toggleSound = (id: SoundType) => {
    const active = !isPlaying[id];
    setIsPlaying(prev => ({ ...prev, [id]: active }));

    if (active) {
      ambientSoundEngine.startSound(id, volumes[id]);
    } else {
      ambientSoundEngine.stopSound(id);
    }
  };

  const handleVolumeChange = (id: SoundType, val: number) => {
    setVolumes(prev => ({ ...prev, [id]: val }));
    if (isPlaying[id]) {
      ambientSoundEngine.setVolume(id, val);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="w-full p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md space-y-6">
      {/* Header with Master Control */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          Ambient Sounds
        </h3>
        
        <div className="flex items-center gap-3">
          <button
            onClick={toggleMute}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {isMuted || masterVolume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : masterVolume}
            onChange={(e) => {
              setMasterVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-20 sm:w-24 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
          />
        </div>
      </div>

      {/* Grid of Sound Cards */}
      <div className="space-y-4">
        {SOUNDS.map((sound) => {
          const Icon = sound.icon;
          const active = isPlaying[sound.id];
          
          return (
            <div
              key={sound.id}
              className={`p-3.5 rounded-xl border transition-all duration-300 flex items-center justify-between gap-4 ${
                active 
                  ? 'bg-violet-500/10 border-violet-500/20 text-white' 
                  : 'bg-zinc-900/30 border-white/5 text-slate-400 hover:border-white/10'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => toggleSound(sound.id)}
                  className={`p-2.5 rounded-lg shrink-0 flex items-center justify-center transition-all cursor-pointer ${
                    active 
                      ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/20' 
                      : 'bg-zinc-800 hover:bg-zinc-700 text-slate-300'
                  }`}
                >
                  {active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${active ? 'text-violet-400' : 'text-slate-500'}`} />
                    <h4 className="font-semibold text-xs text-white">{sound.name}</h4>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[150px] sm:max-w-none">
                    {sound.description}
                  </p>
                </div>
              </div>

              {/* Individual Slider */}
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  disabled={!active}
                  value={volumes[sound.id]}
                  onChange={(e) => handleVolumeChange(sound.id, parseFloat(e.target.value))}
                  className={`w-16 sm:w-20 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-violet-500 ${
                    !active && 'opacity-30 cursor-not-allowed'
                  }`}
                />
                <span className="text-[9px] font-mono text-slate-500 w-6 text-right">
                  {Math.round(volumes[sound.id] * 100)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
