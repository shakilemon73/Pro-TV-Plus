import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Volume1,
  Settings,
  Maximize,
  Minimize,
  RefreshCw,
  Server,
  Activity,
  ShieldAlert,
  ExternalLink,
} from 'lucide-react';
import { Channel } from '../types';
import Hls from 'hls.js';
import mpegts from 'mpegts.js';
import { triggerHaptic, HAPTIC_PATTERNS } from '../utils/haptic';

interface VideoPlayerProps {
  channel: Channel | null;
  onRefresh?: () => void;
}

type PlayerEngine = 'HLS.js' | 'MPEG-TS (MSE)' | 'Native';

interface RamBufferProfile {
  isLowRam: boolean;
  maxBufferBytes: number;
  maxBufferLength: number;
  maxMaxBufferLength: number;
}

function detectRamBufferProfile(): RamBufferProfile {
  const nav = typeof navigator !== 'undefined' ? (navigator as any) : undefined;
  const deviceMemory: number | undefined = nav?.deviceMemory;
  const ua = nav?.userAgent || '';
  const isTvOrBudget = /AFT|BRAVIA|Android TV|SMART-TV|SmartTV|CrKey|MIBOX/i.test(ua);
  const isLowRam = (typeof deviceMemory === 'number' && deviceMemory <= 2.5) || isTvOrBudget;

  if (isLowRam) {
    return {
      isLowRam: true,
      maxBufferBytes: 12 * 1000 * 1000, // Strict 12 MB ceiling
      maxBufferLength: 12,
      maxMaxBufferLength: 16,
    };
  }
  return {
    isLowRam: false,
    maxBufferBytes: 24 * 1000 * 1000, // Strict 24 MB ceiling
    maxBufferLength: 20,
    maxMaxBufferLength: 28,
  };
}

function buildAbsoluteProxyUrl(targetUrl: string, channel?: Channel | null): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const uaParam = channel?.userAgent ? `&ua=${encodeURIComponent(channel.userAgent)}` : '';
  const refParam = channel?.referrer ? `&ref=${encodeURIComponent(channel.referrer)}` : '';
  return `${origin}/api/proxy?url=${encodeURIComponent(targetUrl)}${uaParam}${refParam}`;
}

export default function VideoPlayer({ channel, onRefresh }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(85); // 0 to 150 (GainNode boost >100%)
  const [quality, setQuality] = useState<'Auto' | '1080p' | '720p' | '480p'>('Auto');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [activeEngine, setActiveEngine] = useState<PlayerEngine>('HLS.js');
  const [statusMessage, setStatusMessage] = useState('Connecting to live broadcast...');
  const [streamActive, setStreamActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const mpegtsRef = useRef<mpegts.Player | null>(null);
  const keyframeTimerRef = useRef<number | null>(null);
  const awaitingKeyframeRef = useRef<boolean>(true);
  const userAudioRef = useRef<{ isMuted: boolean; volume: number }>({ isMuted: true, volume: 85 });

  // Web Audio boost (>100% volume)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);

  const ramProfileRef = useRef<RamBufferProfile>(detectRamBufferProfile());

  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const isStreamHttp = channel?.streamUrl?.startsWith('http://') ?? false;
  const hasMixedContentRisk = isHttps && isStreamHttp;

  const [useProxy, setUseProxy] = useState(hasMixedContentRisk);

  useEffect(() => {
    setUseProxy(hasMixedContentRisk);
  }, [channel?.id, hasMixedContentRisk]);

  // Apply volume & mute to <video> and optional Web Audio GainNode
  const applyAudioOutput = useCallback((muted: boolean, volPercent: number) => {
    const video = videoRef.current;
    if (!video) return;

    if (awaitingKeyframeRef.current) {
      // Hold audio gated until first decoded keyframe renders
      video.muted = true;
      video.volume = 0;
      return;
    }

    video.muted = muted;
    if (muted || volPercent === 0) {
      video.volume = 0;
      if (gainNodeRef.current) gainNodeRef.current.gain.value = 0;
      return;
    }

    if (volPercent <= 100) {
      video.volume = volPercent / 100;
      if (gainNodeRef.current) gainNodeRef.current.gain.value = 1;
    } else {
      video.volume = 1;
      try {
        if (!audioCtxRef.current && typeof AudioContext !== 'undefined') {
          const ctx = new AudioContext();
          const source = ctx.createMediaElementSource(video);
          const gain = ctx.createGain();
          source.connect(gain);
          gain.connect(ctx.destination);
          audioCtxRef.current = ctx;
          sourceNodeRef.current = source;
          gainNodeRef.current = gain;
        }
        if (audioCtxRef.current?.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
        if (gainNodeRef.current) {
          gainNodeRef.current.gain.value = volPercent / 100;
        }
      } catch {
        // Cross-origin without CORS headers falls back cleanly to 100% native volume
      }
    }
  }, []);

  useEffect(() => {
    userAudioRef.current = { isMuted, volume };
    applyAudioOutput(isMuted, volume);
  }, [isMuted, volume, applyAudioOutput]);

  // Fullscreen listener
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Page-level first tap unmute convenience
  useEffect(() => {
    const handlePageClick = () => {
      if (userAudioRef.current.isMuted && streamActive && !playbackError) {
        setIsMuted(false);
      }
    };
    document.addEventListener('click', handlePageClick, { passive: true });
    document.addEventListener('touchstart', handlePageClick, { passive: true });
    return () => {
      document.removeEventListener('click', handlePageClick);
      document.removeEventListener('touchstart', handlePageClick);
    };
  }, [streamActive, playbackError]);

  const clearKeyframeTimer = () => {
    if (keyframeTimerRef.current !== null) {
      window.clearTimeout(keyframeTimerRef.current);
      keyframeTimerRef.current = null;
    }
  };

  const destroyMpegTs = () => {
    if (mpegtsRef.current) {
      try {
        mpegtsRef.current.pause();
        mpegtsRef.current.unload();
        mpegtsRef.current.detachMediaElement();
        mpegtsRef.current.destroy();
      } catch {
        // ignore cleanup errors
      }
      mpegtsRef.current = null;
    }
  };

  const destroyHls = () => {
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {
        // ignore cleanup errors
      }
      hlsRef.current = null;
    }
  };

  // Final cleanup only on component unmount
  useEffect(() => {
    return () => {
      clearKeyframeTimer();
      destroyHls();
      destroyMpegTs();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Main reusable stream loader
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !channel) return;

    let cancelled = false;
    clearKeyframeTimer();

    // Keyframe Gate: hold volume at 0 until first video frame renders (or 3.5s audio-only timeout)
    awaitingKeyframeRef.current = true;
    video.muted = true;
    video.volume = 0;

    setStreamActive(false);
    setIsLoading(true);
    setPlaybackError(null);
    setStatusMessage(`Connecting to ${channel.name}...`);

    const openKeyframeGate = () => {
      if (cancelled || !awaitingKeyframeRef.current) return;
      awaitingKeyframeRef.current = false;
      clearKeyframeTimer();
      setIsPlaying(true);
      setStreamActive(true);
      setIsLoading(false);
      applyAudioOutput(userAudioRef.current.isMuted, userAudioRef.current.volume);
    };

    const startPlaybackWithKeyframeGate = () => {
      if (cancelled) return;
      clearKeyframeTimer();

      const onFrameReady = () => {
        if (cancelled) return;
        if (video.videoWidth > 0 || video.readyState >= 2) {
          openKeyframeGate();
        }
      };

      video.addEventListener('loadeddata', onFrameReady, { once: true });
      video.addEventListener('playing', onFrameReady, { once: true });

      // 3.5s fallback gate for audio-only radio feeds or slow first keyframe
      keyframeTimerRef.current = window.setTimeout(() => {
        if (!cancelled && awaitingKeyframeRef.current && !video.paused) {
          openKeyframeGate();
        }
      }, 3500);

      video.play().catch(() => {
        if (cancelled) return;
        setIsMuted(true);
        userAudioRef.current.isMuted = true;
        video.muted = true;
        video.play().catch(() => {
          if (!cancelled) {
            setIsPlaying(false);
            setIsLoading(false);
          }
        });
      });
    };

    const rawUrl = channel.streamUrl;
    const cleanPath = rawUrl.split('?')[0].toLowerCase();
    const resolveSource = (urlToPlay: string) =>
      useProxy ? buildAbsoluteProxyUrl(urlToPlay, channel) : urlToPlay;

    const isExplicitTs = cleanPath.endsWith('.ts');
    const isExplicitFlv = cleanPath.endsWith('.flv');
    const isDirectFile =
      cleanPath.endsWith('.mp4') ||
      cleanPath.endsWith('.webm') ||
      cleanPath.endsWith('.m4v') ||
      cleanPath.endsWith('.mp3') ||
      cleanPath.endsWith('.aac');

    let routeFallbackTried = false;

    const startMpegTs = (targetRawUrl: string, containerType: 'mpegts' | 'flv' = 'mpegts'): boolean => {
      const featureList = mpegts.getFeatureList();
      if (!mpegts.isSupported() || !featureList.mseLivePlayback) {
        return false;
      }

      // Free HLS instance when switching to MPEG-TS engine
      destroyHls();
      destroyMpegTs();

      setActiveEngine('MPEG-TS (MSE)');
      setStatusMessage(
        containerType === 'flv'
          ? 'FLV Live Demuxer active...'
          : 'MPEG-TS Hardware MSE Demuxer active...'
      );

      // Always pass absolute URL because mpegts.js worker runs in a blob: WorkerGlobalScope
      const mseUrl = useProxy
        ? buildAbsoluteProxyUrl(targetRawUrl, channel)
        : targetRawUrl.startsWith('/')
          ? `${window.location.origin}${targetRawUrl}`
          : targetRawUrl;

      const player = mpegts.createPlayer(
        {
          type: containerType,
          isLive: true,
          url: mseUrl,
        },
        {
          enableWorker: true,
          lazyLoad: false,
          enableStashBuffer: false,
          liveBufferLatencyChasing: true,
          liveBufferLatencyMaxLatency: 3.5,
          liveBufferLatencyMinRemain: 0.6,
          autoCleanupSourceBuffer: true,
          autoCleanupMaxBackwardDuration: 6,
          autoCleanupMinBackwardDuration: 2,
        }
      );

      mpegtsRef.current = player;
      player.attachMediaElement(video);
      player.load();
      startPlaybackWithKeyframeGate();

      player.on(mpegts.Events.ERROR, (_errType: string, _errDetail: string) => {
        if (cancelled) return;
        if (!useProxy && !routeFallbackTried) {
          routeFallbackTried = true;
          setUseProxy(true);
          return;
        }
        clearKeyframeTimer();
        setPlaybackError('Live MPEG-TS stream unreachable or rejected by upstream server.');
        setStreamActive(false);
        setIsLoading(false);
      });

      return true;
    };

    // 1. Direct MP4 / WebM / AAC -> Native hardware video element
    if (isDirectFile) {
      destroyHls();
      destroyMpegTs();
      setActiveEngine('Native');
      video.src = resolveSource(rawUrl);
      startPlaybackWithKeyframeGate();
      const onNativeErr = () => {
        if (cancelled) return;
        if (!useProxy && !routeFallbackTried) {
          routeFallbackTried = true;
          setUseProxy(true);
        } else {
          setPlaybackError('Media file failed to load.');
          setIsLoading(false);
        }
      };
      video.addEventListener('error', onNativeErr, { once: true });
      return () => {
        cancelled = true;
        clearKeyframeTimer();
        video.removeEventListener('error', onNativeErr);
      };
    }

    // 2. Explicit .ts or .flv stream -> MPEG-TS / FLV MSE engine
    if (isExplicitTs || isExplicitFlv) {
      if (startMpegTs(rawUrl, isExplicitFlv ? 'flv' : 'mpegts')) {
        return () => {
          cancelled = true;
          clearKeyframeTimer();
          destroyMpegTs();
        };
      }
    }

    // 3. HLS (.m3u8) or Extensionless URL -> Single Reusable Hls.js instance
    if (Hls.isSupported()) {
      destroyMpegTs();
      setActiveEngine('HLS.js');

      const buf = ramProfileRef.current;
      let hlsInstance = hlsRef.current;
      let networkRetries = 0;
      let mediaRetries = 0;

      if (!hlsInstance) {
        hlsInstance = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 0, // Strict 0 back-buffer: free watched live TS segments immediately
          maxBufferLength: buf.maxBufferLength,
          maxMaxBufferLength: buf.maxMaxBufferLength,
          maxBufferSize: buf.maxBufferBytes,
          liveSyncDuration: 3.5,
          liveMaxLatencyDuration: 8,
          maxLiveSyncPlaybackRate: 1.03,
          manifestLoadingTimeOut: 12000,
          manifestLoadingMaxRetry: 2,
          levelLoadingTimeOut: 12000,
          levelLoadingMaxRetry: 2,
          fragLoadingTimeOut: 15000,
          fragLoadingMaxRetry: 3,
          startLevel: -1,
          capLevelToPlayerSize: buf.isLowRam,
        });
        hlsInstance.attachMedia(video);
        hlsRef.current = hlsInstance;
      } else {
        // Reuse existing Hls.js instance and worker without tearing down MediaSource
        hlsInstance.stopLoad();
      }

      // Clear previous channel listeners before attaching current channel handlers
      hlsInstance.removeAllListeners();

      const onManifestParsed = () => {
        if (cancelled) return;
        // On low-RAM devices, cap resolution to <=1080p to prevent 4K thermal throttling
        if (buf.isLowRam && hlsInstance!.levels.length > 0) {
          const capIdx = hlsInstance!.levels.reduce((best, lvl, idx) => {
            if (lvl.height <= 1080 && (best === -1 || lvl.height > hlsInstance!.levels[best].height)) {
              return idx;
            }
            return best;
          }, -1);
          if (capIdx !== -1) hlsInstance!.autoLevelCapping = capIdx;
        }
        setStatusMessage('Manifest ready. Syncing first video keyframe...');
        startPlaybackWithKeyframeGate();
      };

      const onHlsError = (_event: string, data: any) => {
        if (cancelled || !data.fatal) return;

        // If an extensionless or Xtream .m3u8 URL actually serves raw MPEG-TS or blocks HLS,
        // seamlessly hand off to mpegts.js on a single connection
        if (
          data.details === 'manifestParsingError' ||
          data.details === 'manifestIncompatibleCodecsError' ||
          data.details === 'bufferAddCodecError'
        ) {
          const tsTarget =
            rawUrl.includes('/live/') && rawUrl.endsWith('.m3u8')
              ? rawUrl.replace(/\.m3u8$/, '.ts')
              : rawUrl;
          if (startMpegTs(tsTarget, 'mpegts')) return;
        }

        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          if (rawUrl.includes('/live/') && rawUrl.endsWith('.m3u8') && networkRetries >= 1) {
            if (startMpegTs(rawUrl.replace(/\.m3u8$/, '.ts'), 'mpegts')) return;
          }

          if (networkRetries < 2) {
            networkRetries++;
            setStatusMessage(`Re-tuning stream (${networkRetries}/2)...`);
            hlsInstance!.startLoad();
            return;
          }

          if (!useProxy && !routeFallbackTried) {
            routeFallbackTried = true;
            setStatusMessage('Routing through Edge CORS/UA Relay...');
            setUseProxy(true);
            return;
          }

          if (useProxy && !hasMixedContentRisk && !routeFallbackTried) {
            routeFallbackTried = true;
            setUseProxy(false);
            return;
          }

          clearKeyframeTimer();
          setPlaybackError('Stream offline, geo-restricted, or blocked by upstream host.');
          setStreamActive(false);
          setIsLoading(false);
          return;
        }

        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRetries < 2) {
          mediaRetries++;
          setStatusMessage('Resynchronizing A/V tracks...');
          hlsInstance!.recoverMediaError();
          return;
        }

        clearKeyframeTimer();
        setPlaybackError('Unable to decode stream format in browser.');
        setStreamActive(false);
        setIsLoading(false);
      };

      hlsInstance.on(Hls.Events.MANIFEST_PARSED, onManifestParsed);
      hlsInstance.on(Hls.Events.ERROR, onHlsError);
      hlsInstance.loadSource(resolveSource(rawUrl));

      return () => {
        cancelled = true;
        clearKeyframeTimer();
        if (hlsRef.current) {
          hlsRef.current.stopLoad();
          hlsRef.current.removeAllListeners();
        }
      };
    }

    // 4. Native Apple HLS fallback (Safari / iOS)
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      setActiveEngine('Native');
      video.src = resolveSource(rawUrl);
      startPlaybackWithKeyframeGate();
      const onErr = () => {
        if (cancelled) return;
        if (!useProxy && !routeFallbackTried) {
          routeFallbackTried = true;
          setUseProxy(true);
        } else {
          setPlaybackError('Native HLS stream failed to load.');
          setIsLoading(false);
        }
      };
      video.addEventListener('error', onErr, { once: true });
      return () => {
        cancelled = true;
        clearKeyframeTimer();
        video.removeEventListener('error', onErr);
      };
    }

    setPlaybackError('Neither HLS nor MSE playback is supported in this browser.');
    setIsLoading(false);
    return () => {
      cancelled = true;
      clearKeyframeTimer();
    };
  }, [channel?.streamUrl, channel?.id, useProxy, hasMixedContentRisk, applyAudioOutput]);

  // Play / pause sync
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isPlaying]);

  const togglePlay = () => {
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    setIsPlaying((p) => !p);
  };

  const toggleMute = () => {
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    setIsMuted((m) => {
      const next = !m;
      if (!next && volume === 0) setVolume(85);
      return next;
    });
  };

  const handleQualityChange = (q: typeof quality) => {
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    setQuality(q);
    setShowQualityMenu(false);

    if (hlsRef.current) {
      const hls = hlsRef.current;
      if (q === 'Auto') {
        hls.currentLevel = -1;
      } else {
        const targetH = q === '1080p' ? 1080 : q === '720p' ? 720 : 480;
        const idx = hls.levels.findIndex((lvl) => lvl.height === targetH);
        if (idx !== -1) hls.currentLevel = idx;
      }
    }
  };

  const toggleFullscreen = () => {
    const target = containerRef.current || videoRef.current;
    if (!target) return;
    if (!document.fullscreenElement) {
      target.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const executeRefresh = () => {
    triggerHaptic(HAPTIC_PATTERNS.doubleTap);
    onRefresh?.();
  };

  const ramMB = Math.round(ramProfileRef.current.maxBufferBytes / (1000 * 1000));

  return (
    <div
      ref={containerRef}
      className="relative group/player bg-black rounded-2xl border border-neutral-800/80 overflow-hidden shadow-2xl"
    >
      {/* Top status pills (lightweight opaque scrims, zero heavy blur on TV GPUs) */}
      <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2 pointer-events-none select-none">
        <div className="bg-[#cc0000] text-[10px] font-bold px-2.5 py-1 rounded-full text-white flex items-center gap-1.5 tracking-wider font-display">
          <span className="w-1.5 h-1.5 bg-white rounded-full live-dot-pulse" />
          LIVE
        </div>
        {channel && (
          <div className="bg-black/80 border border-white/10 px-2.5 py-1 rounded-full text-[10px] text-neutral-200 font-mono">
            {channel.resolution || '1080p HD'} · {activeEngine}
          </div>
        )}
      </div>

      <div className="absolute top-3.5 right-3.5 z-20 hidden sm:flex items-center gap-2 pointer-events-none select-none">
        <div className="bg-black/80 border border-white/10 px-2.5 py-1 rounded-full text-[10px] font-mono flex items-center gap-1.5 text-neutral-300">
          <Activity size={11} className="text-[#00a2fd]" />
          RAM Cap: {ramMB} MB
        </div>
      </div>

      {/* Main 16:9 Hardware Video Stage */}
      <div className="relative aspect-video w-full flex items-center justify-center bg-black overflow-hidden">
        {channel && (
          <video
            ref={videoRef}
            className={`w-full h-full object-contain relative z-10 transition-opacity duration-200 ${
              streamActive && !playbackError ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            playsInline
            muted
            autoPlay
            onClick={togglePlay}
          />
        )}

        {/* Non-blocking Tap to Unmute pill */}
        {isMuted && streamActive && !playbackError && (
          <button
            type="button"
            onClick={toggleMute}
            className="absolute left-4 bottom-4 z-30 px-4 py-2 bg-black/85 hover:bg-primary-red border border-white/20 text-white text-xs font-bold font-display rounded-full flex items-center gap-2 shadow-xl cursor-pointer transition-colors"
          >
            <VolumeX size={14} />
            Tap to Unmute
          </button>
        )}

        {/* Lightweight Spinner Overlay (No heavy Lottie/blur) */}
        {isLoading && !playbackError && (
          <div className="absolute inset-0 bg-[#CC000000] flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-10 h-10 border-2 border-white/20 border-t-primary-red rounded-full animate-spin mb-3" />
            <p className="font-mono text-xs text-white font-semibold">{statusMessage}</p>
            <p className="text-neutral-400 text-[11px] mt-1">
              Syncing keyframe &amp; A/V clock...
            </p>
          </div>
        )}

        {/* Playback Error Screen */}
        {playbackError && (
          <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-11 h-11 bg-red-500/10 border border-red-500/25 rounded-full flex items-center justify-center text-primary-red mb-3">
              <ShieldAlert size={20} />
            </div>
            <h5 className="text-xs font-mono font-bold text-primary-red uppercase tracking-wider mb-1">
              Broadcast Temporarily Unavailable
            </h5>
            <p className="text-xs text-neutral-400 max-w-sm mb-4 leading-relaxed">
              {playbackError}
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                type="button"
                onClick={executeRefresh}
                className="px-4 py-2 text-xs font-bold text-white bg-neutral-900 border border-neutral-700 rounded-lg hover:bg-neutral-800 transition flex items-center gap-1.5"
              >
                <RefreshCw size={12} /> Retry
              </button>
              <button
                type="button"
                onClick={() => setUseProxy((p) => !p)}
                className="px-4 py-2 text-xs font-bold text-white bg-neutral-900 border border-neutral-700 rounded-lg hover:bg-neutral-800 transition"
              >
                {useProxy ? 'Try Direct' : 'Use Edge Relay'}
              </button>
              {channel && (
                <a
                  href={channel.streamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-xs font-bold text-white bg-primary-red hover:bg-red-700 rounded-lg transition flex items-center gap-1.5"
                >
                  Open Raw URL <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Paused State */}
        {!isPlaying && streamActive && !playbackError && (
          <div
            onClick={togglePlay}
            className="absolute inset-0 bg-black/65 flex flex-col items-center justify-center z-20 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-full bg-primary-red text-white flex items-center justify-center shadow-lg">
              <Play size={22} className="ml-0.5 fill-current" />
            </div>
          </div>
        )}
      </div>

      {/* Control Bar */}
      <div className="p-3.5 bg-[#0a0a0d] border-t border-neutral-900 flex flex-wrap items-center justify-between gap-3 z-20 relative">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!streamActive}
            className="p-2 rounded-lg text-neutral-200 hover:bg-neutral-800 disabled:text-neutral-700 transition"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying && streamActive ? <Pause size={17} /> : <Play size={17} />}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              className="p-2 rounded-lg text-neutral-200 hover:bg-neutral-800 transition"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX size={17} />
              ) : volume < 60 ? (
                <Volume1 size={17} />
              ) : (
                <Volume2 size={17} />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="150"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                setIsMuted(v === 0);
              }}
              className="w-20 h-1.5 bg-neutral-800 accent-primary-red rounded-lg cursor-pointer"
              aria-label="Volume and audio boost"
            />
            <span className="text-[10px] font-mono text-neutral-400 w-9 hidden sm:inline">
              {isMuted ? '0%' : `${volume}%`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(HAPTIC_PATTERNS.softClick);
              setUseProxy((p) => !p);
            }}
            className={`px-2.5 py-1.5 text-[10px] font-mono font-bold border rounded-lg flex items-center gap-1.5 transition ${
              useProxy
                ? 'bg-primary-red/15 border-primary-red/40 text-primary-red'
                : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
            }`}
            title="Toggle between Edge UA-Rotation Proxy and Direct Connection"
          >
            <Server size={12} />
            {useProxy ? 'Edge Relay' : 'Direct'}
          </button>

          {activeEngine === 'HLS.js' && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowQualityMenu((s) => !s)}
                className="px-2.5 py-1.5 text-xs font-mono font-bold border border-neutral-800 rounded-lg text-neutral-300 hover:text-white flex items-center gap-1.5 bg-neutral-950"
              >
                <Settings size={13} />
                {quality}
              </button>

              {showQualityMenu && (
                <div className="absolute bottom-full right-0 mb-2 w-28 bg-[#0c0c0e] border border-neutral-800 rounded-xl shadow-2xl p-1 z-30 font-mono">
                  {(['Auto', '1080p', '720p', '480p'] as const).map((q) => (
                    <button
                      type="button"
                      key={q}
                      onClick={() => handleQualityChange(q)}
                      className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition ${
                        quality === q
                          ? 'bg-primary-red text-white font-bold'
                          : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={executeRefresh}
            className="p-2 rounded-lg text-neutral-300 hover:bg-neutral-800 hover:text-white border border-neutral-900 bg-neutral-950 transition"
            title="Reload stream"
          >
            <RefreshCw size={14} />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-lg text-neutral-300 hover:bg-neutral-800 hover:text-white border border-neutral-900 bg-neutral-950 transition"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}
