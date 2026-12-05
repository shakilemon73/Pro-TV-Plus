import React, { useState, useEffect, useRef } from 'react';
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Volume1,
  Maximize, Minimize, Info, Check, Copy, RefreshCw, AlertCircle, X,
  PictureInPicture2, PanelRightClose, PanelRightOpen
} from 'lucide-react';
import { Channel } from '../types';
import Hls from 'hls.js';
import mpegts from 'mpegts.js';
import { triggerHaptic, HAPTIC_PATTERNS } from '../utils/haptic';

interface VideoPlayerProps {
  channel: Channel | null;
  channels?: Channel[];
  onSelectChannel?: (channel: Channel) => void;
  onRefresh?: () => void;
  theaterMode?: boolean;
  onToggleTheater?: () => void;
}

export default function VideoPlayer({
  channel,
  channels = [],
  onSelectChannel,
  onRefresh,
  theaterMode = false,
  onToggleTheater
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(85);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | 'fill'>('16:9');
  const [showCodecInfo, setShowCodecInfo] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeEngine, setActiveEngine] = useState<'HLS' | 'MPEG-TS' | 'Native HLS'>('HLS');
  const [routeMode, setRouteMode] = useState<'auto' | 'proxy' | 'direct'>('auto');
  const [usingProxyNow, setUsingProxyNow] = useState(false);
  const [streamActive, setStreamActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isIdle, setIsIdle] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const mpegtsRef = useRef<mpegts.Player | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const keyframeTimerRef = useRef<number | null>(null);
  const awaitingKeyframeRef = useRef<boolean>(true);
  const userAudioRef = useRef<{ isMuted: boolean; volume: number }>({ isMuted: true, volume: 85 });

  const isLowRam = (() => {
    if (typeof navigator === 'undefined') return false;
    const mem = (navigator as any).deviceMemory;
    const ua = navigator.userAgent || '';
    return (typeof mem === 'number' && mem <= 2.5) || /AFT|BRAVIA|Android TV|SMART-TV|SmartTV|CrKey|MIBOX/i.test(ua);
  })();

  const ramBufferConfig = isLowRam
    ? { maxBufferSize: 12 * 1000 * 1000, maxBufferLength: 12, maxMaxBufferLength: 16 }
    : { maxBufferSize: 24 * 1000 * 1000, maxBufferLength: 20, maxMaxBufferLength: 28 };

  const wakeHud = () => {
    setIsIdle(false);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (isPlaying && streamActive && !showCodecInfo) {
      idleTimerRef.current = window.setTimeout(() => setIsIdle(true), 3200);
    }
  };

  useEffect(() => {
    wakeHud();
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [isPlaying, streamActive, showCodecInfo]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Final cleanup only on component unmount (single reusable player lifecycle)
  useEffect(() => {
    return () => {
      if (keyframeTimerRef.current) window.clearTimeout(keyframeTimerRef.current);
      if (hlsRef.current) {
        try { hlsRef.current.destroy(); } catch {}
        hlsRef.current = null;
      }
      if (mpegtsRef.current) {
        try {
          mpegtsRef.current.pause();
          mpegtsRef.current.unload();
          mpegtsRef.current.detachMediaElement();
          mpegtsRef.current.destroy();
        } catch {}
        mpegtsRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !channel) return;

    let cancelled = false;
    const clearKeyframeGate = () => {
      if (keyframeTimerRef.current) {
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
        } catch {}
        mpegtsRef.current = null;
      }
    };

    const destroyHls = () => {
      if (hlsRef.current) {
        try { hlsRef.current.destroy(); } catch {}
        hlsRef.current = null;
      }
    };

    clearKeyframeGate();
    // Keyframe Gate: keep audio muted at 0 until first video frame renders
    awaitingKeyframeRef.current = true;
    video.muted = true;
    video.volume = 0;

    setStreamActive(false);
    setIsLoading(true);
    setPlaybackError(null);

    const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const isHttp = channel.streamUrl.startsWith('http://');
    let useProxyAttempt = routeMode === 'proxy' ? true : routeMode === 'direct' ? false : (isHttps && isHttp);
    let triedAlternate = false;

    const getProxyEndpoint = () => {
      const configured =
        (typeof window !== 'undefined' && (window as any).PROTV_PROXY_BASE) ||
        document.querySelector('meta[name="protv-proxy-base"]')?.getAttribute('content') ||
        (() => {
          try {
            return window.localStorage.getItem('protv_proxy_base') || '';
          } catch {
            return '';
          }
        })();
      if (typeof configured === 'string' && /^https?:\/\//i.test(configured.trim())) {
        const clean = configured.trim().replace(/\/+$/, '');
        return clean.endsWith('/api/proxy') ? clean : `${clean}/api/proxy`;
      }
      return `${window.location.origin}/api/proxy`;
    };

    const buildProxyUrl = (rawUrl: string) => {
      const uaParam = channel.userAgent ? `&ua=${encodeURIComponent(channel.userAgent)}` : '';
      const refParam = channel.referrer ? `&ref=${encodeURIComponent(channel.referrer)}` : '';
      return `${getProxyEndpoint()}?url=${encodeURIComponent(rawUrl)}${uaParam}${refParam}`;
    };

    const openKeyframeGate = () => {
      if (cancelled || !awaitingKeyframeRef.current) return;
      awaitingKeyframeRef.current = false;
      clearKeyframeGate();
      setIsPlaying(true);
      setStreamActive(true);
      setIsLoading(false);
      video.muted = userAudioRef.current.isMuted;
      video.volume = userAudioRef.current.isMuted ? 0 : Math.min(1, userAudioRef.current.volume / 100);
    };

    const playWithKeyframeGate = () => {
      if (cancelled) return;
      clearKeyframeGate();

      const onFrameReady = () => {
        if (cancelled) return;
        if (video.videoWidth > 0 || video.readyState >= 2) openKeyframeGate();
      };

      video.addEventListener('loadeddata', onFrameReady, { once: true });
      video.addEventListener('playing', onFrameReady, { once: true });
      keyframeTimerRef.current = window.setTimeout(() => {
        if (!cancelled && awaitingKeyframeRef.current && !video.paused && video.readyState >= 2) openKeyframeGate();
      }, 3500);

      video.play().catch(() => {
        if (cancelled) return;
        userAudioRef.current.isMuted = true;
        setIsMuted(true);
        video.muted = true;
        video.play().catch(() => {
          if (!cancelled) {
            setIsPlaying(false);
            setIsLoading(false);
          }
        });
      });
    };

    const startStream = () => {
      if (cancelled) return;
      setUsingProxyNow(useProxyAttempt);
      const cleanPath = channel.streamUrl.split('?')[0].toLowerCase();
      const src = useProxyAttempt ? buildProxyUrl(channel.streamUrl) : channel.streamUrl;
      const isDirectTs = cleanPath.endsWith('.ts');
      const isDirectFlv = cleanPath.endsWith('.flv');
      const isNativeMedia =
        cleanPath.endsWith('.mp4') ||
        cleanPath.endsWith('.webm') ||
        cleanPath.endsWith('.m4v') ||
        cleanPath.endsWith('.aac') ||
        cleanPath.endsWith('.mp3');

      const loadMpegTs = (tsRaw: string, containerType: 'mpegts' | 'flv' = 'mpegts') => {
        const features = mpegts.getFeatureList();
        if (!mpegts.isSupported() || !features.mseLivePlayback) return false;
        destroyHls();
        destroyMpegTs();
        setActiveEngine('MPEG-TS');
        const tsUrl = useProxyAttempt
          ? buildProxyUrl(tsRaw)
          : tsRaw.startsWith('/')
            ? `${window.location.origin}${tsRaw}`
            : tsRaw;

        const player = mpegts.createPlayer(
          { type: containerType, isLive: true, url: tsUrl },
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
        playWithKeyframeGate();
        player.on(mpegts.Events.ERROR, () => {
          if (cancelled) return;
          const canTryDirectOnHttps = !(isHttps && isHttp && useProxyAttempt);
          if (routeMode === 'auto' && !triedAlternate && canTryDirectOnHttps) {
            triedAlternate = true;
            useProxyAttempt = !useProxyAttempt;
            startStream();
            return;
          }
          clearKeyframeGate();
          const rawIpHint =
            isHttps && isHttp && useProxyAttempt && getProxyEndpoint().startsWith(window.location.origin)
              ? ' Cloudflare Pages blocks HTTP streams that redirect to raw IP addresses. Use an HTTPS/domain stream or configure an external Node server.js relay.'
              : '';
          setPlaybackError(
            `This live broadcast feed did not respond or is blocked by the edge relay.${rawIpHint}`
          );
          setIsLoading(false);
        });
        return true;
      };

      if (isNativeMedia) {
        destroyHls();
        destroyMpegTs();
        setActiveEngine('Native HLS');
        video.src = src;
        playWithKeyframeGate();
        video.addEventListener('error', () => {
          if (cancelled) return;
          if (routeMode === 'auto' && !triedAlternate) {
            triedAlternate = true;
            useProxyAttempt = !useProxyAttempt;
            startStream();
          } else {
            setPlaybackError('Unable to load media stream.');
            setIsLoading(false);
          }
        }, { once: true });
        return;
      }

      if ((isDirectTs || isDirectFlv) && loadMpegTs(channel.streamUrl, isDirectFlv ? 'flv' : 'mpegts')) {
        return;
      }

      if (Hls.isSupported()) {
        destroyMpegTs();
        setActiveEngine('HLS');

        let hls = hlsRef.current;
        if (!hls) {
          hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 0,
            maxBufferLength: ramBufferConfig.maxBufferLength,
            maxMaxBufferLength: ramBufferConfig.maxMaxBufferLength,
            maxBufferSize: ramBufferConfig.maxBufferSize,
            liveSyncDuration: 3.5,
            liveMaxLatencyDuration: 8,
            maxLiveSyncPlaybackRate: 1.03,
            manifestLoadingTimeOut: 14000,
            manifestLoadingMaxRetry: 2,
            fragLoadingTimeOut: 18000,
            fragLoadingMaxRetry: 3,
            capLevelToPlayerSize: isLowRam,
          });
          hls.attachMedia(video);
          hlsRef.current = hls;
        } else {
          hls.stopLoad();
        }

        hls.removeAllListeners();

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (cancelled) return;
          if (isLowRam && hls!.levels.length > 0) {
            const capIdx = hls!.levels.reduce((best, lvl, idx) => {
              if (lvl.height <= 1080 && (best === -1 || lvl.height > hls!.levels[best].height)) return idx;
              return best;
            }, -1);
            if (capIdx !== -1) hls!.autoLevelCapping = capIdx;
          }
          playWithKeyframeGate();
        });

        hls.on(Hls.Events.ERROR, (_, data) => {
          if (cancelled || !data.fatal) return;

          if (
            data.details === 'manifestParsingError' ||
            data.details === 'manifestIncompatibleCodecsError' ||
            data.details === 'bufferAddCodecError'
          ) {
            const tsTarget = channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')
              ? channel.streamUrl.replace(/\.m3u8$/, '.ts')
              : channel.streamUrl;
            if (loadMpegTs(tsTarget, 'mpegts')) return;
          }

          if (routeMode === 'auto' && !triedAlternate) {
            triedAlternate = true;
            useProxyAttempt = !useProxyAttempt;
            startStream();
            return;
          }
          if (channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')) {
            if (loadMpegTs(channel.streamUrl.replace(/\.m3u8$/, '.ts'), 'mpegts')) return;
          }
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls!.recoverMediaError();
            return;
          }
          clearKeyframeGate();
          setPlaybackError('The upstream broadcaster may be offline or region-restricted. Try switching routes or selecting another channel.');
          setStreamActive(false);
          setIsLoading(false);
        });

        hls.loadSource(src);
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        setActiveEngine('Native HLS');
        video.src = src;
        video.addEventListener('loadedmetadata', playWithKeyframeGate, { once: true });
        video.addEventListener('error', () => {
          if (cancelled) return;
          setPlaybackError('Unable to load native HLS stream.');
          setIsLoading(false);
        }, { once: true });
      } else {
        setPlaybackError('HLS video streaming is not supported in this browser.');
        setIsLoading(false);
      }
    };

    startStream();

    return () => {
      cancelled = true;
      clearKeyframeGate();
      if (hlsRef.current) {
        hlsRef.current.stopLoad();
        hlsRef.current.removeAllListeners();
      }
      destroyMpegTs();
    };
  }, [channel?.streamUrl, channel?.id, routeMode]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) video.play().catch(() => {});
    else video.pause();
  }, [isPlaying]);

  useEffect(() => {
    userAudioRef.current = { isMuted, volume };
    const video = videoRef.current;
    if (!video || awaitingKeyframeRef.current) return;
    video.muted = isMuted;
    video.volume = isMuted ? 0 : Math.min(1, volume / 100);
  }, [isMuted, volume]);

  const togglePlay = () => {
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    setIsPlaying(p => !p);
    wakeHud();
  };

  const handlePrev = () => {
    if (!channels.length || !channel || !onSelectChannel) return;
    const idx = channels.findIndex(c => c.id === channel.id);
    const prevIdx = idx === -1 ? 0 : (idx - 1 + channels.length) % channels.length;
    onSelectChannel(channels[prevIdx]);
  };

  const handleNext = () => {
    if (!channels.length || !channel || !onSelectChannel) return;
    const idx = channels.findIndex(c => c.id === channel.id);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % channels.length;
    onSelectChannel(channels[nextIdx]);
  };

  const cycleRoute = () => {
    const order: Array<'auto' | 'proxy' | 'direct'> = ['auto', 'proxy', 'direct'];
    setRouteMode(prev => order[(order.indexOf(prev) + 1) % order.length]);
  };

  const togglePip = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (document.pictureInPictureEnabled) await video.requestPictureInPicture();
    } catch {
      // ignore if stream not ready
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) containerRef.current.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  const copyStreamUrl = () => {
    if (!channel) return;
    navigator.clipboard.writeText(channel.streamUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  const resShort = (channel?.resolution || '1080p').split(' ')[0];
  const routeLabel = routeMode === 'auto'
    ? `Route: Auto${usingProxyNow ? ' (Proxy)' : ''}`
    : routeMode === 'proxy'
      ? 'Route: Proxy'
      : 'Route: Direct';

  return (
    <div
      ref={containerRef}
      onMouseMove={wakeHud}
      onTouchStart={wakeHud}
      className={`relative aspect-video w-full rounded-[22px] bg-[#040406] border border-white/10 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.9)] overflow-hidden select-none ${
        isIdle ? 'cursor-none' : ''
      }`}
    >
      {channel && (
        <video
          ref={videoRef}
          onClick={togglePlay}
          playsInline
          muted={isMuted}
          autoPlay
          className={`w-full h-full bg-black transition-opacity duration-300 ${
            aspectRatio === 'fill' ? 'object-cover' : 'object-contain'
          } ${streamActive && !playbackError ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        />
      )}

      {/* Top Glass HUD */}
      <div
        className={`absolute inset-x-0 top-0 z-25 flex items-center justify-between gap-3 px-4 pt-3.5 pb-7 bg-gradient-to-b from-black/80 via-black/35 to-transparent transition-all duration-300 ${
          isIdle ? 'opacity-0 -translate-y-1.5 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ff3b30]/20 border border-[#ff3b30]/35 text-white text-[11px] font-semibold tracking-wider backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff453a] animate-pulse" />
            LIVE
          </span>
          <span className="text-sm font-semibold text-white truncate drop-shadow">
            {channel?.name || 'Live Stream'}
          </span>
          <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-white/12 backdrop-blur-md font-mono text-[11px] text-white/85">
            {resShort} · {activeEngine}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowCodecInfo(s => !s)}
            title="Stream diagnostics"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white/90 flex items-center justify-center transition"
          >
            <Info size={14} />
          </button>
          {onToggleTheater && (
            <button
              type="button"
              onClick={onToggleTheater}
              title="Toggle Theater Mode"
              className="hidden lg:flex w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white/90 items-center justify-center transition"
            >
              {theaterMode ? <PanelRightOpen size={14} /> : <PanelRightClose size={14} />}
            </button>
          )}
          <button
            type="button"
            onClick={togglePip}
            title="Picture-in-Picture"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white/90 flex items-center justify-center transition"
          >
            <PictureInPicture2 size={14} />
          </button>
          <button
            type="button"
            onClick={onRefresh}
            title="Reload stream"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white/90 flex items-center justify-center transition"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && !playbackError && (
        <div className="absolute inset-0 z-18 flex flex-col items-center justify-center p-6 text-center bg-[#060609]/80 backdrop-blur-md">
          <div className="w-9 h-9 rounded-full border-2 border-white/15 border-t-white animate-spin mb-3" />
          <p className="text-sm font-medium text-[#f5f5f7]">Connecting to {channel?.name}…</p>
          <p className="text-xs text-zinc-500 mt-0.5">Negotiating adaptive broadcast stream</p>
        </div>
      )}

      {/* Error State */}
      {playbackError && (
        <div className="absolute inset-0 z-18 flex flex-col items-center justify-center p-6 text-center bg-[#060609]/90 backdrop-blur-md">
          <div className="w-10 h-10 rounded-full bg-white/8 border border-white/12 flex items-center justify-center text-white mb-3">
            <AlertCircle size={19} />
          </div>
          <h4 className="text-sm font-semibold text-white">Broadcast Temporarily Unavailable</h4>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm leading-relaxed">{playbackError}</p>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <button
              type="button"
              onClick={onRefresh}
              className="h-8 px-3.5 rounded-full bg-[#f5f5f7] hover:bg-white text-zinc-950 text-xs font-semibold transition"
            >
              Retry Stream
            </button>
            <button
              type="button"
              onClick={cycleRoute}
              className="h-8 px-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/12 text-white text-xs font-medium transition"
            >
              Switch Route
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="h-8 px-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/12 text-white text-xs font-medium transition"
            >
              Next Channel
            </button>
          </div>
        </div>
      )}

      {/* Non-intrusive Unmute Pill */}
      {isMuted && streamActive && !playbackError && (
        <button
          type="button"
          onClick={() => setIsMuted(false)}
          className="absolute left-4 bottom-16 z-26 inline-flex items-center gap-2 h-8 px-3.5 rounded-full bg-zinc-900/85 hover:bg-zinc-800 border border-white/20 backdrop-blur-lg text-white text-xs font-semibold shadow-xl transition"
        >
          <VolumeX size={14} />
          Tap to unmute
        </button>
      )}

      {/* Diagnostics Popover */}
      {showCodecInfo && channel && (
        <div className="absolute top-14 right-4 z-30 w-80 max-w-[calc(100%-2rem)] p-4 rounded-2xl bg-[#0f0f13]/95 backdrop-blur-2xl border border-white/12 shadow-2xl text-xs">
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/8 font-semibold text-white">
            <span>Stream Diagnostics</span>
            <button type="button" onClick={() => setShowCodecInfo(false)} className="text-zinc-400 hover:text-white">
              <X size={14} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 mb-2.5">
            <div className="p-2 rounded-lg bg-white/4 border border-white/6">
              <span className="block text-[11px] text-zinc-500">Pipeline</span>
              <span className="font-mono text-white">{activeEngine}</span>
            </div>
            <div className="p-2 rounded-lg bg-white/4 border border-white/6">
              <span className="block text-[11px] text-zinc-500">Resolution</span>
              <span className="font-mono text-white">{channel.resolution || '1080p HD'}</span>
            </div>
            <div className="p-2 rounded-lg bg-white/4 border border-white/6">
              <span className="block text-[11px] text-zinc-500">Bitrate</span>
              <span className="font-mono text-white">{channel.bitrate || 'Adaptive'}</span>
            </div>
            <div className="p-2 rounded-lg bg-white/4 border border-white/6">
              <span className="block text-[11px] text-zinc-500">Network</span>
              <span className="font-mono text-white">{usingProxyNow ? 'Edge Relay' : 'Direct'}</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-black/50 border border-white/6">
            <code className="text-[11px] text-zinc-400 truncate">{channel.streamUrl}</code>
            <button
              type="button"
              onClick={copyStreamUrl}
              className="px-2 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[11px] font-medium text-white shrink-0 flex items-center gap-1"
            >
              {copiedUrl ? <Check size={11} /> : <Copy size={11} />}
              {copiedUrl ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      )}

      {/* Bottom Glass Transport Bar */}
      <div
        className={`absolute inset-x-0 bottom-0 z-25 flex items-center justify-between gap-3 px-4 pt-7 pb-3.5 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-all duration-300 ${
          isIdle ? 'opacity-0 translate-y-1.5 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 flex items-center justify-center transition"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={handlePrev}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white flex items-center justify-center transition"
            title="Previous channel"
          >
            <SkipBack size={14} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white flex items-center justify-center transition"
            title="Next channel"
          >
            <SkipForward size={14} />
          </button>

          <div className="flex items-center gap-1.5 ml-1">
            <button
              type="button"
              onClick={() => setIsMuted(m => !m)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white flex items-center justify-center transition"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? <VolumeX size={14} /> : volume < 50 ? <Volume1 size={14} /> : <Volume2 size={14} />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={e => {
                const v = Number(e.target.value);
                setVolume(v);
                setIsMuted(v === 0);
              }}
              className="hidden sm:block w-16 h-1 bg-white/30 accent-white rounded-full cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleRoute}
            className="h-7 px-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md font-mono text-[11px] text-white/90 transition"
          >
            {routeLabel}
          </button>
          <button
            type="button"
            onClick={() => setAspectRatio(a => (a === '16:9' ? 'fill' : '16:9'))}
            className="h-7 px-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md font-mono text-[11px] text-white/90 transition"
          >
            {aspectRatio === 'fill' ? 'Fill' : '16:9'}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md text-white flex items-center justify-center transition"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}
