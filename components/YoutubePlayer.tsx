/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface YoutubePlayerProps {
  videoId: string;
  initialWatchedTime?: number;
  onProgress: (currentTime: number, duration: number, percent: number) => void;
  onCompleted: () => void;
  onTitleReady: (title: string) => void;
}

export default function YoutubePlayer({
  videoId,
  initialWatchedTime = 0,
  onProgress,
  onCompleted,
  onTitleReady
}: YoutubePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Anti-cheat watch progress tracking
  const maxTimeWatchedRef = useRef<number>(initialWatchedTime);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [showPausedOverlay, setShowPausedOverlay] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Track watch completion
  const completedTriggeredRef = useRef(false);

  useEffect(() => {
    // Reset refs when videoId changes
    maxTimeWatchedRef.current = initialWatchedTime;
    completedTriggeredRef.current = false;
    setShowPausedOverlay(true);
    setIsPlayerReady(false);
    setErrorMsg('');

    // Load YouTube Iframe API if not loaded
    if (!(window as any).YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      if (firstScriptTag && firstScriptTag.parentNode) {
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      }
    }

    // Set up initialization callback
    const initPlayer = () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          console.error("Error destroying old player:", e);
        }
      }

      playerRef.current = new (window as any).YT.Player('focus-youtube-iframe', {
        videoId: videoId,
        playerVars: {
          autoplay: 0,
          controls: 1, // Show standard controls for playback settings / speed controls
          rel: 0, // Only show related videos from the same channel
          showinfo: 0,
          modestbranding: 1,
          fs: 1, // Allow full screen
          disablekb: 0,
          iv_load_policy: 3, // Disable annotations
        },
        events: {
          onReady: (event: any) => {
            setIsPlayerReady(true);
            
            // Query video details
            try {
              const videoData = event.target.getVideoData();
              if (videoData && videoData.title) {
                onTitleReady(videoData.title);
              }
            } catch {
              onTitleReady('Study Lecture');
            }

            // Seek to initial resume time if any
            if (initialWatchedTime > 0) {
              event.target.seekTo(initialWatchedTime, true);
            }
          },
          onStateChange: (event: any) => {
            const state = event.data;
            const YT_STATE = (window as any).YT.PlayerState;

            if (state === YT_STATE.PLAYING) {
              setShowPausedOverlay(false);
              startTracking();
            } else if (state === YT_STATE.PAUSED) {
              setShowPausedOverlay(true);
              stopTracking();
            } else if (state === YT_STATE.ENDED) {
              setShowPausedOverlay(true);
              stopTracking();
              
              // Trigger final completion check
              if (playerRef.current) {
                const duration = playerRef.current.getDuration();
                if (duration > 0) {
                  onProgress(duration, duration, 100);
                  if (!completedTriggeredRef.current) {
                    completedTriggeredRef.current = true;
                    onCompleted();
                  }
                }
              }
            }
          },
          onError: (event: any) => {
            console.error("YouTube Player Error:", event.data);
            setErrorMsg("Could not load video. Ensure it allows embedding and is public.");
          }
        }
      });
    };

    // If API loaded, initialize immediately, otherwise wait for global event
    if ((window as any).YT && (window as any).YT.Player) {
      initPlayer();
    } else {
      (window as any).onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      stopTracking();
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy errors on unmount
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId, initialWatchedTime]);

  const startTracking = () => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

    progressIntervalRef.current = setInterval(() => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        const currentTime = playerRef.current.getCurrentTime();
        const duration = playerRef.current.getDuration();

        if (duration > 0) {
          // Anti-cheat validation: check if seeking ahead of max watched time + 3s
          if (currentTime > maxTimeWatchedRef.current + 3) {
            // Cheating check: snap them back to the max watched time
            playerRef.current.seekTo(maxTimeWatchedRef.current, true);
          } else {
            // Normal progress, advance max watched time
            maxTimeWatchedRef.current = Math.max(maxTimeWatchedRef.current, currentTime);
          }

          const percent = Math.round((maxTimeWatchedRef.current / duration) * 100);
          onProgress(maxTimeWatchedRef.current, duration, percent);

          // Check if reached 95% completion requirement
          if (percent >= 95 && !completedTriggeredRef.current) {
            completedTriggeredRef.current = true;
            onCompleted();
          }
        }
      }
    }, 500);
  };

  const stopTracking = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  const handlePlayFromOverlay = () => {
    if (playerRef.current && isPlayerReady) {
      playerRef.current.playVideo();
      setShowPausedOverlay(false);
    }
  };

  return (
    <div ref={containerRef} className="w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/5 shadow-2xl relative">
      {/* Target IFrame Element */}
      <div id="focus-youtube-iframe" className="w-full h-full" />

      {/* Error Message */}
      {errorMsg && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 p-6 text-center text-red-400 gap-3 z-30">
          <AlertTriangle className="w-8 h-8 text-red-500 animate-pulse" />
          <h4 className="font-semibold text-sm">{errorMsg}</h4>
        </div>
      )}

      {/* Loading Overlay */}
      {!isPlayerReady && !errorMsg && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-slate-400 gap-4 z-10">
          <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
          <span className="text-xs tracking-wider uppercase font-semibold">Configuring Study Space...</span>
        </div>
      )}

      {/* Glassmorphism Paused Overlay to Hide Recommendations */}
      <AnimatePresence>
        {isPlayerReady && showPausedOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10 select-none pointer-events-auto"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="max-w-md flex flex-col items-center gap-4"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-bold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                Focus Mode Engaged
              </div>
              
              <h3 className="text-lg font-bold text-white leading-snug">
                Study session paused.
              </h3>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                Click play below to resume studying. Recommendations, sidebars, and comments remain blocked.
              </p>

              <button
                onClick={handlePlayFromOverlay}
                className="mt-2 flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold shadow-lg shadow-violet-500/20 cursor-pointer transition-all hover:scale-105 active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume Lecture
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
