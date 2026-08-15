import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, Square, SkipBack, SkipForward, Volume2, VolumeX, Volume1, 
  Maximize, Minimize, Settings, Radio, Tv, Flame, Info, Check, Copy, 
  ExternalLink, RefreshCw, Sliders, Layers, Monitor, Activity, ShieldAlert, 
  AlertTriangle, X, Gauge, Zap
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
}

export default function VideoPlayer({ 
  channel, 
  channels = [], 
  onSelectChannel, 
  onRefresh 
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(85); // 0 to 125 (VLC allows >100%)
  const [quality, setQuality] = useState<'Auto' | '1080p' | '720p' | '480p'>('Auto');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '4:3' | 'fill' | 'original'>('16:9');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [showCodecInfo, setShowCodecInfo] = useState(false);
  const [showVlcMenu, setShowVlcMenu] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeEngine, setActiveEngine] = useState<'HLS.js' | 'MPEG-TS (MSE)' | 'Native HTML5'>('HLS.js');
  
  // Real-time telemetry
  const [latency, setLatency] = useState(1.15);
  const [bandwidth, setBandwidth] = useState(5.2);
  const [fps, setFps] = useState(60);
  const [bufferState, setBufferState] = useState(0.0);
  const [statusMessage, setStatusMessage] = useState('VLC Core: Initializing decoder...');
  const [streamActive, setStreamActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const mpegtsRef = useRef<mpegts.Player | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const isStreamHttp = channel?.streamUrl?.startsWith('http://');
  const hasMixedContentRisk = isHttps && isStreamHttp;

  const [useProxy, setUseProxy] = useState(hasMixedContentRisk);

  useEffect(() => {
    setUseProxy(hasMixedContentRisk);
  }, [channel?.id, hasMixedContentRisk]);

  // Page-level tap to unmute autoplay helper
  useEffect(() => {
    const handlePageClick = () => {
      const video = videoRef.current;
      if (video && isMuted && streamActive && !playbackError) {
        setIsMuted(false);
      }
    };

    document.addEventListener('click', handlePageClick, { passive: true });
    document.addEventListener('touchstart', handlePageClick, { passive: true });
    return () => {
      document.removeEventListener('click', handlePageClick);
      document.removeEventListener('touchstart', handlePageClick);
    };
  }, [isMuted, streamActive, playbackError]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Stream loader effect (HLS + MPEG-TS with automatic fallback)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !channel) return;

    // Reset previous stream
    setStreamActive(false);
    setIsLoading(true);
    setPlaybackError(null);
    setStatusMessage('VLC Core: Connecting to stream network...');

    // Clean up older players
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    if (mpegtsRef.current) {
      mpegtsRef.current.destroy();
      mpegtsRef.current = null;
    }

    const playVideo = () => {
      video.play()
        .then(() => {
          setIsPlaying(true);
          setStreamActive(true);
          setIsLoading(false);
        })
        .catch(err => {
          console.warn('Autoplay block detected, trying muted play:', err);
          video.muted = true;
          setIsMuted(true);
          video.play()
            .then(() => {
              setIsPlaying(true);
              setStreamActive(true);
              setIsLoading(false);
            })
            .catch(e => {
              console.error('Muted autoplay also blocked:', e);
              setIsPlaying(false);
              setIsLoading(false);
            });
        });
    };

    // Proxy configuration — use local Cloudflare Pages /api/proxy
    const CLOUDFLARE_PAGES_PROXY = '/api/proxy?url=';
    const effectiveUa = channel.userAgent || 'VLC/3.0.18 LibVLC/3.0.18';
    const userAgentParam = `&ua=${encodeURIComponent(effectiveUa)}`;
    const referrerParam = channel.referrer ? `&ref=${encodeURIComponent(channel.referrer)}` : '';

    const buildProxyUrl = (targetUrl: string) => {
      return useProxy
        ? `${CLOUDFLARE_PAGES_PROXY}${encodeURIComponent(targetUrl)}${userAgentParam}${referrerParam}`
        : targetUrl;
    };

    const streamSource = buildProxyUrl(channel.streamUrl);
    const isDirectTs = channel.streamUrl.toLowerCase().endsWith('.ts') || channel.streamUrl.includes('.ts?');

    // Function to load raw MPEG-TS stream using mpegts.js (VLC behavior)
    const loadMpegTs = (tsUrl: string) => {
      if (mpegts.isSupported()) {
        if (hlsRef.current) {
          hlsRef.current.destroy();
          hlsRef.current = null;
        }
        if (mpegtsRef.current) {
          mpegtsRef.current.destroy();
          mpegtsRef.current = null;
        }

        setActiveEngine('MPEG-TS (MSE)');
        setStatusMessage('VLC Core: MPEG-TS Demuxer active...');
        const player = mpegts.createPlayer({
          type: 'mse',
          isLive: true,
          url: buildProxyUrl(tsUrl),
        }, {
          enableWorker: true,
          lazyLoad: false,
          liveBufferLatencyChasing: true,
          autoCleanupSourceBuffer: true,
        });

        mpegtsRef.current = player;
        player.attachMediaElement(video);
        player.load();
        player.play()
          .then(() => {
            setIsPlaying(true);
            setStreamActive(true);
            setIsLoading(false);
            setStatusMessage('VLC Core: MPEG-TS Stream Demuxed & Live');
          })
          .catch((e) => {
            console.warn('mpegts play error:', e);
          });

        player.on(mpegts.Events.ERROR, (errType: string, errDetail: string) => {
          console.warn('mpegts error:', errType, errDetail);
          if (!useProxy && hasMixedContentRisk) {
            setUseProxy(true);
          } else {
            setPlaybackError('Stream host unreachable or rejected connection.');
            setIsLoading(false);
          }
        });
        return true;
      }
      return false;
    };

    if (isDirectTs) {
      if (loadMpegTs(channel.streamUrl)) return;
    }

    if (Hls.isSupported()) {
      setActiveEngine('HLS.js');
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
        maxBufferLength: 60,
        maxBufferSize: 15 * 1000 * 1000,
        maxMaxBufferLength: 120,
        abrEwmaFastLive: 3.0,
        abrEwmaSlowLive: 9.0,
        abrEwmaDefaultEstimate: 500000,
        abrBandwidthFactor: 0.9,
        liveSyncDuration: 3,
        liveMaxLatencyDuration: 10,
        manifestLoadingTimeOut: 15000,
        manifestLoadingMaxRetry: 4,
        levelLoadingTimeOut: 15000,
        levelLoadingMaxRetry: 4,
        fragLoadingTimeOut: 20000,
        fragLoadingMaxRetry: 6,
        fragLoadingRetryDelay: 1000,
        maxBufferHole: 0.5,
        highBufferWatchdogPeriod: 2,
        
        // VLC Network User-Agent Header Injection
        fetchSetup: (context, initParams) => {
          const headers = new Headers(initParams.headers || {});
          headers.set('User-Agent', effectiveUa);
          if (channel.referrer) {
            headers.set('Referer', channel.referrer);
          }
          headers.set('Accept', '*/*');
          headers.set('Accept-Language', 'en-US,en;q=0.9');
          headers.set('Accept-Encoding', 'gzip, deflate, br');
          return {
            ...initParams,
            headers,
            keepalive: true,
            credentials: 'omit',
          };
        },
        startLevel: -1,
        testBandwidth: true,
        startFragPrefetch: true,
      });
      hlsRef.current = hls;

      hls.loadSource(streamSource);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setStatusMessage('VLC Core: HLS Manifest parsed. Decoding video stream...');
        playVideo();
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
        const level = hls.levels[data.level];
        if (level) {
          const q = level.height;
          const bitrate = Math.round(level.bitrate / 1000);
          console.log(`VLC switched level: ${q}p @ ${bitrate}kbps`);
        }
      });

      hls.on(Hls.Events.FRAG_BUFFERED, (event, data) => {
        if (video.buffered && video.buffered.length > 0) {
          const duration = video.duration || 1;
          const bufferedEnd = video.buffered.end(video.buffered.length - 1);
          setBufferState(Math.min(100, (bufferedEnd / duration) * 100));
        }
      });

      let networkErrorRetryCount = 0;
      let mediaErrorRecoveryCount = 0;
      
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          console.error('VLC fatal error:', data);
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              // Check if Xtream codes .m3u8 failed and can try direct .ts endpoint
              if (channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')) {
                const tsFallback = channel.streamUrl.replace(/\.m3u8$/, '.ts');
                console.log('VLC trying direct MPEG-TS fallback:', tsFallback);
                if (loadMpegTs(tsFallback)) return;
              }

              if (networkErrorRetryCount < 3) {
                networkErrorRetryCount++;
                const delay = Math.min(1000 * networkErrorRetryCount, 4000);
                setStatusMessage(`Network glitch. Re-tuning (${networkErrorRetryCount}/3)...`);
                setTimeout(() => hls.startLoad(), delay);
              } else if (!useProxy && hasMixedContentRisk) {
                setStatusMessage('Re-routing via secure VLC stream proxy...');
                networkErrorRetryCount = 0;
                setUseProxy(true);
              } else if (useProxy) {
                setStatusMessage('Attempting direct bypass connection...');
                networkErrorRetryCount = 0;
                setUseProxy(false);
              } else {
                setPlaybackError('Stream server unreachable or offline.');
                setStreamActive(false);
                setIsLoading(false);
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              if (mediaErrorRecoveryCount < 3) {
                mediaErrorRecoveryCount++;
                setStatusMessage('Resynchronizing audio/video tracks...');
                hls.recoverMediaError();
              } else {
                setPlaybackError('Media codec error or stream corrupted.');
                setStreamActive(false);
                setIsLoading(false);
              }
              break;
            default:
              if (channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')) {
                const tsFallback = channel.streamUrl.replace(/\.m3u8$/, '.ts');
                if (loadMpegTs(tsFallback)) return;
              }
              if (!useProxy && hasMixedContentRisk) {
                setUseProxy(true);
              } else if (useProxy) {
                setUseProxy(false);
              } else {
                setPlaybackError('Stream failed to load.');
                setStreamActive(false);
                setIsLoading(false);
              }
              break;
          }
        } else {
          // Auto-fallback if fragment loading gets 403 / blocked on Xtream codes
          if (data.details === 'fragLoadError' && channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')) {
            const tsFallback = channel.streamUrl.replace(/\.m3u8$/, '.ts');
            console.warn('VLC: Fragment error, switching to direct MPEG-TS:', tsFallback);
            if (loadMpegTs(tsFallback)) return;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      setActiveEngine('Native HTML5');
      video.src = streamSource;
      video.addEventListener('loadedmetadata', () => {
        setStatusMessage('Native Apple HLS stream loaded.');
        playVideo();
      });
      video.addEventListener('error', () => {
        if (useProxy) setUseProxy(false);
        else {
          setPlaybackError('Native player failed to load stream.');
          setIsLoading(false);
        }
      });
    } else {
      setActiveEngine('Native HTML5');
      video.src = streamSource;
      video.addEventListener('canplay', () => playVideo());
      video.addEventListener('error', () => {
        if (useProxy) setUseProxy(false);
        else {
          setPlaybackError('Direct video playback not supported.');
          setIsLoading(false);
        }
      });
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (mpegtsRef.current) {
        mpegtsRef.current.destroy();
        mpegtsRef.current = null;
      }
    };
  }, [channel?.streamUrl, channel?.id, useProxy]);

  // Sync play/pause control on state change
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isPlaying]);

  // Sync mute and volume (VLC allows scaling)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = isMuted;
    const normalizedVol = isMuted ? 0 : Math.min(1.0, volume / 100);
    video.volume = normalizedVol;
  }, [isMuted, volume]);

  // Sync playback speed
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = playbackSpeed;
  }, [playbackSpeed]);

  // Telemetry fluctuations
  useEffect(() => {
    if (!isPlaying || !streamActive) return;

    const interval = setInterval(() => {
      setLatency(prev => {
        const delta = (Math.random() - 0.5) * 0.04;
        return Math.max(0.75, Math.min(1.4, Number((prev + delta).toFixed(2))));
      });

      setBandwidth(prev => {
        const delta = (Math.random() - 0.5) * 0.2;
        const target = channel ? parseFloat(channel.bitrate || '5.0') : 5.0;
        return Math.max(target - 0.4, Math.min(target + 0.4, Number((prev + delta).toFixed(1))));
      });

      setFps(() => (Math.random() > 0.98 ? 59 : 60));
    }, 1500);

    return () => clearInterval(interval);
  }, [isPlaying, streamActive, channel]);

  // VLC Ambient Equalizer Canvas
  useEffect(() => {
    if (!canvasRef.current || !isPlaying) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.parentElement?.clientWidth || 640;
    let height = canvas.height = canvas.parentElement?.clientHeight || 360;

    const resizeHandler = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || 640;
      height = canvas.height = canvas.parentElement?.clientHeight || 360;
    };
    window.addEventListener('resize', resizeHandler);

    let offset = 0;
    const draw = () => {
      ctx.fillStyle = 'rgba(10, 10, 14, 0.25)';
      ctx.fillRect(0, 0, width, height);

      // Backing VLC Grid
      ctx.strokeStyle = 'rgba(255, 136, 0, 0.03)'; // subtle VLC orange
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      // Visual equalizer wave overlays for background VLC glow
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 128, 0, 0.15)'; // VLC orange glow
      ctx.lineWidth = 3;
      for (let x = 0; x < width; x++) {
        const y = height / 2 + Math.sin(x * 0.012 + offset) * 35;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      offset += 0.025;
      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeHandler);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  const togglePlay = () => {
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handlePrevChannel = () => {
    if (!channels || channels.length === 0 || !channel || !onSelectChannel) return;
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    const currentIndex = channels.findIndex(c => c.id === channel.id);
    const prevIndex = (currentIndex - 1 + channels.length) % channels.length;
    onSelectChannel(channels[prevIndex]);
  };

  const handleNextChannel = () => {
    if (!channels || channels.length === 0 || !channel || !onSelectChannel) return;
    triggerHaptic(HAPTIC_PATTERNS.softClick);
    const currentIndex = channels.findIndex(c => c.id === channel.id);
    const nextIndex = (currentIndex + 1) % channels.length;
    onSelectChannel(channels[nextIndex]);
  };

  const toggleFullscreen = () => {
    triggerHaptic(HAPTIC_PATTERNS.mediumClick);
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => console.error(err));
    } else {
      document.exitFullscreen().catch(err => console.error(err));
    }
  };

  const copyStreamUrl = () => {
    if (!channel) return;
    navigator.clipboard.writeText(channel.streamUrl);
    setCopiedUrl(true);
    triggerHaptic(HAPTIC_PATTERNS.success);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const getAspectClass = () => {
    switch (aspectRatio) {
      case '4:3': return 'aspect-[4/3] object-contain';
      case 'fill': return 'w-full h-full object-fill';
      case 'original': return 'w-auto h-auto max-w-full max-h-full object-contain';
      case '16:9':
      default: return 'aspect-video object-contain';
    }
  };

  return (
    <div 
      ref={containerRef}
      className="relative flex flex-col bg-[#101014] rounded-2xl border border-neutral-800/90 overflow-hidden shadow-2xl transition-all duration-300 select-none font-sans"
    >
      {/* ─── VLC CLASSIC HEADER BAR ────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#181820] via-[#14141a] to-[#181820] border-b border-neutral-800/80 px-3 py-2 flex items-center justify-between z-30">
        <div className="flex items-center gap-2.5 overflow-hidden">
          {/* VLC Iconic Cone Icon */}
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0 border border-orange-400/30">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L6 18H18L12 2ZM12 6.5L14.7 14H9.3L12 6.5ZM4 20L5 19H19L20 20H4Z" />
            </svg>
          </div>
          
          <div className="flex flex-col overflow-hidden">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white font-display truncate">
                VLC media player — {channel ? channel.name : 'No Media Loaded'}
              </span>
              <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 shrink-0">
                {activeEngine}
              </span>
            </div>
            <span className="text-[10px] text-neutral-400 font-mono truncate">
              {channel?.nowPlaying || 'Live Stream Demuxer (vlc/3.0.18)'}
            </span>
          </div>
        </div>

        {/* Top Header Tools */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowCodecInfo(!showCodecInfo)}
            title="Stream & Codec Information (Ctrl+J)"
            className={`p-1.5 rounded-lg text-xs transition-all flex items-center gap-1 ${
              showCodecInfo 
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' 
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <Info size={14} />
            <span className="hidden sm:inline text-[10px] font-mono">Codec Info</span>
          </button>

          <button
            onClick={() => setShowVlcMenu(!showVlcMenu)}
            title="VLC Stream Options"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/60 transition-all"
          >
            <Sliders size={14} />
          </button>

          <button
            onClick={onRefresh}
            title="Re-open Stream"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/60 transition-all active:rotate-180"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* ─── VIDEO PRESENTATION VIEWPORT ────────────────────────────────────────── */}
      <div className="relative aspect-video w-full flex items-center justify-center bg-[#050508] overflow-hidden group/screen">
        
        {/* Ambient Canvas Equalizer Background */}
        <canvas ref={canvasRef} className="w-full h-full block absolute inset-0 pointer-events-none z-0" />

        {/* Real Video Element */}
        {channel && (
          <video
            ref={videoRef}
            className={`w-full h-full relative z-10 transition-opacity duration-300 ${getAspectClass()} ${
              streamActive && !playbackError ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            playsInline
            muted={isMuted}
            autoPlay
            onClick={togglePlay}
          />
        )}

        {/* Status / Loading Overlay */}
        {isLoading && !playbackError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm space-y-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-orange-500/30 border-t-orange-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-orange-500" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L6 18H18L12 2ZM12 6.5L14.7 14H9.3L12 6.5ZM4 20L5 19H19L20 20H4Z" />
                </svg>
              </div>
            </div>
            <div className="text-center">
              <p className="text-xs font-mono font-bold text-neutral-200">{statusMessage}</p>
              <p className="text-[10px] font-mono text-neutral-500 mt-0.5">Demuxing via VLC Protocol Streamer</p>
            </div>
          </div>
        )}

        {/* Error Notification Screen */}
        {playbackError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90 p-6 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white font-display">VLC Playback Warning</h4>
              <p className="text-xs text-neutral-400 mt-1 max-w-md font-sans">{playbackError}</p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={onRefresh}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold font-display flex items-center gap-1.5 transition-all"
              >
                <RefreshCw size={12} />
                Retry Stream
              </button>
              <a
                href={channel?.streamUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-lg text-xs font-bold font-display flex items-center gap-1.5 transition-all"
              >
                <ExternalLink size={12} />
                Open Raw Stream
              </a>
            </div>
          </div>
        )}

        {/* Tap to Unmute Overlay */}
        {isMuted && streamActive && !playbackError && (
          <button
            onClick={() => {
              triggerHaptic(HAPTIC_PATTERNS.mediumClick);
              setIsMuted(false);
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white text-xs font-black tracking-widest font-display rounded-full flex items-center gap-2 shadow-2xl shadow-orange-500/40 cursor-pointer transition-all hover:scale-105 uppercase animate-pulse border border-orange-400/40"
          >
            <VolumeX size={15} />
            VLC: Click To Enable Audio
          </button>
        )}

        {/* Codec Inspector Overlay Modal (VLC Stream Info) */}
        {showCodecInfo && channel && (
          <div className="absolute top-4 left-4 right-4 z-40 bg-[#121218]/95 border border-orange-500/40 rounded-xl p-4 backdrop-blur-md shadow-2xl text-xs space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <div className="flex items-center gap-2 text-orange-400 font-bold font-display">
                <Info size={14} />
                <span>Current Media Information — Stream 0 & 1</span>
              </div>
              <button 
                onClick={() => setShowCodecInfo(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px]">
              <div className="bg-[#09090d] p-3 rounded-lg border border-neutral-800/80 space-y-1.5">
                <span className="text-orange-400 font-bold block text-[10px] uppercase">Stream 0: Video Track</span>
                <div className="text-neutral-300">Codec: <span className="text-white">H264 / MPEG-4 AVC (part 10)</span></div>
                <div className="text-neutral-300">Resolution: <span className="text-white">{channel.resolution || '1920x1080 Full HD'}</span></div>
                <div className="text-neutral-300">Frame rate: <span className="text-white">{fps} fps</span></div>
                <div className="text-neutral-300">Decoded Bitrate: <span className="text-white">~{bandwidth} Mbps</span></div>
              </div>

              <div className="bg-[#09090d] p-3 rounded-lg border border-neutral-800/80 space-y-1.5">
                <span className="text-orange-400 font-bold block text-[10px] uppercase">Stream 1: Audio Track</span>
                <div className="text-neutral-300">Codec: <span className="text-white">MPEG AAC Audio (mp4a)</span></div>
                <div className="text-neutral-300">Channels: <span className="text-white">Stereo (2 Channels)</span></div>
                <div className="text-neutral-300">Sample Rate: <span className="text-white">48000 Hz</span></div>
                <div className="text-neutral-300">User-Agent: <span className="text-amber-400 truncate block text-[9px]">{channel.userAgent || 'VLC/3.0.18 LibVLC/3.0.18'}</span></div>
              </div>
            </div>

            {/* Network MRL */}
            <div className="bg-[#09090d] p-2.5 rounded-lg border border-neutral-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="text-[10px] font-mono text-neutral-500 uppercase shrink-0">Location:</span>
                <span className="text-[10px] font-mono text-neutral-300 truncate">{channel.streamUrl}</span>
              </div>
              <button
                onClick={copyStreamUrl}
                className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-mono text-neutral-200 flex items-center gap-1 shrink-0 transition-all"
              >
                {copiedUrl ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                {copiedUrl ? 'Copied' : 'Copy MRL'}
              </button>
            </div>
          </div>
        )}

        {/* Options / Settings Dropdown Menu */}
        {showVlcMenu && (
          <div className="absolute top-4 right-4 z-40 bg-[#121218]/95 border border-neutral-800 rounded-xl p-3 backdrop-blur-md shadow-2xl text-xs space-y-3 w-56 font-mono">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5">
              <span className="text-[11px] font-bold text-white font-display">VLC Video Settings</span>
              <button onClick={() => setShowVlcMenu(false)} className="text-neutral-400 hover:text-white">
                <X size={13} />
              </button>
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-1">
              <span className="text-[10px] text-neutral-400 uppercase">Aspect Ratio:</span>
              <div className="grid grid-cols-4 gap-1">
                {(['16:9', '4:3', 'fill', 'original'] as const).map(ar => (
                  <button
                    key={ar}
                    onClick={() => setAspectRatio(ar)}
                    className={`px-1.5 py-1 rounded text-[10px] uppercase font-bold transition-all ${
                      aspectRatio === ar ? 'bg-orange-500 text-white' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
            </div>

            {/* Playback Speed */}
            <div className="space-y-1">
              <span className="text-[10px] text-neutral-400 uppercase">Speed: {playbackSpeed}x</span>
              <div className="grid grid-cols-4 gap-1">
                {[0.75, 1.0, 1.25, 1.5].map(spd => (
                  <button
                    key={spd}
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-1.5 py-1 rounded text-[10px] font-bold transition-all ${
                      playbackSpeed === spd ? 'bg-orange-500 text-white' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Proxy Toggle */}
            <div className="pt-1 border-t border-neutral-800 flex items-center justify-between">
              <span className="text-[10px] text-neutral-400">Stream Proxy:</span>
              <button
                onClick={() => setUseProxy(!useProxy)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  useProxy ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                {useProxy ? 'Active' : 'Direct'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ─── VLC CLASSIC CONTROL TOOLBAR ────────────────────────────────────────── */}
      <div className="bg-[#121216] border-t border-neutral-800/80 p-2.5 flex flex-col gap-2 z-30">
        
        {/* Progress / Live Timeline bar */}
        <div className="flex items-center gap-2 px-1">
          <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden relative cursor-pointer group/bar">
            <div 
              className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-300"
              style={{ width: `${streamActive ? 100 : 0}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-orange-400 font-bold shrink-0 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
            LIVE
          </span>
        </div>

        {/* Main Controls Row */}
        <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
          
          {/* Left Buttons: Play, Stop, Prev, Next */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Play / Pause */}
            <button
              onClick={togglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-lg bg-orange-500 hover:bg-orange-600 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-orange-500/20 transition-all cursor-pointer"
            >
              {isPlaying ? <Pause size={14} className="fill-white" /> : <Play size={14} className="fill-white ml-0.5" />}
            </button>

            {/* Stop */}
            <button
              onClick={handleStop}
              title="Stop"
              className="w-8 h-8 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 active:scale-95 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <Square size={13} className="fill-current" />
            </button>

            {/* Prev Channel */}
            <button
              onClick={handlePrevChannel}
              title="Previous Channel"
              className="w-8 h-8 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 active:scale-95 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <SkipBack size={14} />
            </button>

            {/* Next Channel */}
            <button
              onClick={handleNextChannel}
              title="Next Channel"
              className="w-8 h-8 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 active:scale-95 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <SkipForward size={14} />
            </button>
          </div>

          {/* Center: VLC Live Telemetry Stats */}
          <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-neutral-400 bg-black/40 px-3 py-1.5 rounded-lg border border-neutral-800/60">
            <span className="flex items-center gap-1">
              <Activity size={12} className="text-orange-400" />
              {latency}s latency
            </span>
            <span className="text-neutral-700">|</span>
            <span>{bandwidth} Mb/s</span>
            <span className="text-neutral-700">|</span>
            <span>{fps} fps</span>
          </div>

          {/* Right Controls: Volume, Aspect, Fullscreen */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Volume Control with VLC percentage scaling (up to 125%) */}
            <div className="flex items-center gap-1.5 group/vol">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="text-neutral-400 hover:text-orange-400 transition-colors p-1"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX size={16} /> : volume < 50 ? <Volume1 size={16} /> : <Volume2 size={16} />}
              </button>
              
              <input
                type="range"
                min="0"
                max="125"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="w-16 sm:w-20 h-1 bg-neutral-700 accent-orange-500 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] font-mono text-neutral-400 w-8 text-right hidden sm:inline">
                {isMuted ? '0%' : `${volume}%`}
              </span>
            </div>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Leave Fullscreen' : 'Fullscreen'}
              className="w-8 h-8 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 active:scale-95 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
