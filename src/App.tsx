import React, { useState, useRef } from 'react';
import {
  Download, Menu, ChevronDown, Search, Star, Copy, Check,
  Sun, Tv, Globe, Film, Sparkles, Trophy, Code2, HelpCircle, Play, LayoutList
} from 'lucide-react';

import VideoPlayer from './components/VideoPlayer';
import M3uParser from './components/M3uParser';
import EPGSchedule from './components/EPGSchedule';
import ApkSection from './components/ApkSection';

import { triggerHaptic, HAPTIC_PATTERNS } from './utils/haptic';
import { POPULAR_CHANNELS, FAQS } from './data';
import { Channel } from './types';

const DROPBOX_URL =
  'https://www.dropbox.com/scl/fi/qpnkbk7mv0qqoe98xzjvr/Pro-TV-Plus.apk?rlkey=041bzkgs9eny4qcje1irbsbuq&st=s0d6pjp5&dl=1';
const DRIVE_URL =
  'https://drive.google.com/file/d/1Rmrhr5wK5AB970y1cDXhRwGgZLnQleNC/view?usp=drive_link';

function getBrandColors(ch: Channel): [string, string] {
  const n = ch.name.toLowerCase();
  if (n.includes('bein')) return ['#5b21b6', '#2e1065'];
  if (n.includes('star')) return ['#dc2626', '#7f1d1d'];
  if (n.includes('sony')) return ['#059669', '#064e3b'];
  if (n.includes('willow') || n.includes('tapmad')) return ['#10b981', '#065f46'];
  if (n.includes('bbc') || n.includes('cnn') || n.includes('somoy')) return ['#b91c1c', '#1f2937'];
  if (n.includes('discovery') || n.includes('fifa') || n.includes('sports 18')) return ['#0284c7', '#172554'];
  return ['#4f46e5', '#1e1b4b'];
}

export default function App() {
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [ambientOn, setAmbientOn] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<Channel>(POPULAR_CHANNELS[0]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [theaterMode, setTheaterMode] = useState(false);
  const [copiedStream, setCopiedStream] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('protv_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const matchesCat = (channel: Channel, cat: string) => {
    if (cat === 'All') return true;
    if (cat === 'Saved') return favorites.includes(channel.id);
    const c = channel.category.toLowerCase();
    const t = cat.toLowerCase();
    if (t === 'sports') return c === 'sports' || c === 'cricket';
    return c === t;
  };

  const filteredChannels = POPULAR_CHANNELS.filter(ch => {
    if (!matchesCat(ch, activeCategory)) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return ch.name.toLowerCase().includes(q) || ch.nowPlaying.toLowerCase().includes(q);
  });

  const handleTuneInPlace = (channel: Channel) => {
    triggerHaptic(HAPTIC_PATTERNS.mediumClick);
    setSelectedChannel(channel);
  };

  const handleSelectAndScroll = (channel: Channel) => {
    triggerHaptic(HAPTIC_PATTERNS.mediumClick);
    setSelectedChannel(channel);
    document.getElementById('watch')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRefreshStream = () => {
    triggerHaptic(HAPTIC_PATTERNS.doubleTap);
    setSelectedChannel(curr => ({ ...curr, id: `${curr.id.split('-refresh-')[0]}-refresh-${Date.now()}` }));
  };

  const toggleFavorite = (id: string) => {
    const cleanId = id.split('-refresh-')[0];
    setFavorites(prev => {
      const next = prev.includes(cleanId) ? prev.filter(x => x !== cleanId) : [...prev, cleanId];
      try {
        localStorage.setItem('protv_favorites', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const currentBaseId = selectedChannel.id.split('-refresh-')[0];
  const isCurrentFav = favorites.includes(currentBaseId);
  const [aura1, aura2] = getBrandColors(selectedChannel);
  const dockTabs = ['All', ...(favorites.length > 0 || activeCategory === 'Saved' ? ['Saved'] : []), 'Sports', 'Bangla', 'Hindi/Urdu', 'News', 'Movies', 'Kids'];

  return (
    <div className="min-h-screen bg-[#070709] text-[#f5f5f7] antialiased font-sans">
      {/* Top App Chrome (YouTube TV / Apple TV style) */}
      <header className="sticky top-0 z-50 h-[60px] px-4 md:px-5 bg-[#070709]/82 backdrop-blur-2xl border-b border-white/7 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth >= 1120) setRailCollapsed(c => !c);
              else setMobileRailOpen(o => !o);
            }}
            className="w-9 h-9 rounded-full hover:bg-white/8 text-zinc-400 hover:text-white flex items-center justify-center transition"
            aria-label="Toggle sidebar"
          >
            <Menu size={18} />
          </button>

          <a href="#watch" className="inline-flex items-center gap-2">
            <img
              src="/brand/logo-192.png"
              alt="Pro TV+"
              className="w-9 h-9 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(255,0,51,0.28)]"
            />
            <span className="font-display text-[17px] font-bold tracking-tight text-white">
              Pro TV<span className="text-[#ff0033]">+</span>
            </span>
          </a>

          <nav className="hidden xl:inline-flex items-center gap-1 ml-3 p-1 rounded-full bg-white/5 border border-white/7">
            {[
              ['Watch Now', '#watch'],
              ['Featured', '#spotlight'],
              ['Live Guide', '#channels'],
              ['M3U Studio', '#m3u'],
              ['TV & Mobile App', '#apk']
            ].map(([label, href], i) => (
              <a
                key={label}
                href={href}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  i === 0 ? 'bg-white/12 text-white font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>

        <div className="hidden sm:block flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search channels, live football, cricket, news…"
              className="w-full h-9 rounded-full bg-white/6 border border-white/8 focus:border-white/25 pl-9 pr-4 text-xs text-white placeholder-zinc-500 focus:outline-none transition"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAmbientOn(a => !a)}
            className={`hidden md:inline-flex items-center gap-1.5 h-8.5 px-3 rounded-full text-xs font-medium border transition ${
              ambientOn
                ? 'bg-white/10 border-white/20 text-white'
                : 'bg-white/4 border-white/7 text-zinc-500'
            }`}
          >
            <Sun size={13} />
            Ambient
          </button>

          <a
            href={DRIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full bg-white/8 hover:bg-white/14 border border-white/12 text-xs font-semibold text-white transition"
          >
            Drive
          </a>

          <a
            href={DROPBOX_URL}
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full bg-[#f5f5f7] hover:bg-white text-zinc-950 text-xs font-semibold transition"
          >
            <Download size={13} />
            Get APK
          </a>
        </div>
      </header>

      <div className="flex min-h-[calc(100svh-60px)]">
        {/* Collapsible Apple TV / YouTube Sidebar Rail */}
        <aside
          className={`fixed lg:sticky top-[60px] bottom-0 left-0 z-40 h-[calc(100svh-60px)] bg-[#0b0b0f] border-r border-white/7 transition-all shrink-0 ${
            railCollapsed ? 'lg:w-[72px]' : 'w-[236px]'
          } ${mobileRailOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}
        >
          <div className="h-full overflow-y-auto p-2.5 flex flex-col gap-3">
            <div className="space-y-0.5">
              <a
                href="#watch"
                onClick={() => {
                  setActiveCategory('All');
                  setMobileRailOpen(false);
                }}
                className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold"
              >
                <Play size={16} />
                {!railCollapsed && <span className="flex-1">Now Playing</span>}
              </a>
              <a
                href="#channels"
                onClick={() => setMobileRailOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 text-xs font-medium transition"
              >
                <LayoutList size={16} />
                {!railCollapsed && <span>Live TV Guide</span>}
              </a>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(activeCategory === 'Saved' ? 'All' : 'Saved');
                  setMobileRailOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 text-xs font-medium transition text-left"
              >
                <Star size={16} />
                {!railCollapsed && (
                  <>
                    <span className="flex-1">Saved Channels</span>
                    <span className="font-mono text-[11px] text-zinc-500">{favorites.length}</span>
                  </>
                )}
              </button>
            </div>

            <div className="h-px bg-white/7 mx-2" />

            <div className="space-y-0.5">
              {!railCollapsed && (
                <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Live Networks
                </div>
              )}
              {[
                { id: 'Sports', label: 'Live Sports', icon: Trophy },
                { id: 'Bangla', label: 'Bangla TV', icon: Tv },
                { id: 'Hindi/Urdu', label: 'Hindi & Urdu', icon: Play },
                { id: 'News', label: 'World News', icon: Globe },
                { id: 'Movies', label: 'Cinema & Docs', icon: Film },
                { id: 'Kids', label: 'Family', icon: Sparkles }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(activeCategory === id ? 'All' : id);
                    setMobileRailOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                    activeCategory === id ? 'bg-white/10 text-white font-semibold' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon size={16} />
                  {!railCollapsed && <span className="flex-1">{label}</span>}
                </button>
              ))}
            </div>

            <div className="h-px bg-white/7 mx-2" />

            <div className="space-y-0.5">
              {[
                { href: '#m3u', label: 'M3U Studio', icon: Code2 },
                { href: '#apk', label: 'Android & TV', icon: Tv },
                { href: '#faq', label: 'Help & FAQ', icon: HelpCircle }
              ].map(({ href, label, icon: Icon }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileRailOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 text-xs font-medium transition"
                >
                  <Icon size={16} />
                  {!railCollapsed && <span>{label}</span>}
                </a>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 px-4 md:px-7 py-5 pb-20 max-w-[1600px] mx-auto space-y-14">
          {/* 1. Ambient Cinema Theater + Live Queue */}
          <section id="watch" className="scroll-mt-20">
            <div className={`grid grid-cols-1 gap-5 items-start ${theaterMode ? '' : 'xl:grid-cols-[minmax(0,1fr)_372px]'}`}>
              <div className="flex flex-col gap-3.5 min-w-0">
                <div className="relative isolate">
                  {ambientOn && (
                    <div
                      aria-hidden="true"
                      className="absolute -inset-6 -z-10 rounded-[40px] blur-3xl opacity-75 transition-all duration-700 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at 28% 35%, ${aura1}66, transparent 62%), radial-gradient(circle at 75% 65%, ${aura2}77, transparent 62%)`
                      }}
                    />
                  )}
                  <VideoPlayer
                    channel={selectedChannel}
                    channels={filteredChannels.length > 0 ? filteredChannels : POPULAR_CHANNELS}
                    onSelectChannel={handleTuneInPlace}
                    onRefresh={handleRefreshStream}
                    theaterMode={theaterMode}
                    onToggleTheater={() => setTheaterMode(t => !t)}
                  />
                </div>

                {/* YouTube-Style Metadata & Action Chips */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 pt-1">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl border border-white/12 flex flex-col items-center justify-center text-[10px] font-extrabold text-white shrink-0 shadow-lg"
                      style={{ background: `linear-gradient(145deg, ${aura1}, ${aura2})` }}
                    >
                      <span>{selectedChannel.name.split(' ')[0].slice(0, 5).toUpperCase()}</span>
                      <span className="text-[8px] opacity-80">LIVE</span>
                    </div>
                    <div className="min-w-0">
                      <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white truncate">
                        {selectedChannel.nowPlaying}
                      </h1>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400 mt-0.5">
                        <span className="font-semibold text-white">{selectedChannel.name}</span>
                        <span>·</span>
                        <span className="capitalize">{selectedChannel.category}</span>
                        <span>·</span>
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white/7 text-white">
                          {selectedChannel.resolution || '1080p HD'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(selectedChannel.id)}
                      className={`h-9 px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                        isCurrentFav
                          ? 'bg-amber-400/15 border-amber-400/35 text-amber-300'
                          : 'bg-white/8 hover:bg-white/14 border-white/8 text-white'
                      }`}
                    >
                      <Star size={14} className={isCurrentFav ? 'fill-current' : ''} />
                      {isCurrentFav ? 'Saved' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedChannel.streamUrl);
                        setCopiedStream(true);
                        setTimeout(() => setCopiedStream(false), 1800);
                      }}
                      className="h-9 px-3.5 rounded-full bg-white/8 hover:bg-white/14 border border-white/8 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition"
                    >
                      {copiedStream ? <Check size={14} /> : <Copy size={14} />}
                      {copiedStream ? 'Copied' : 'Stream URL'}
                    </button>
                    <a
                      href={DROPBOX_URL}
                      className="h-9 px-3.5 rounded-full bg-[#f5f5f7] hover:bg-white text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                    >
                      <Download size={13} />
                      Android APK
                    </a>
                    <a
                      href={DRIVE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3.5 rounded-full bg-white/8 hover:bg-white/14 border border-white/8 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition"
                    >
                      Google Drive ↗
                    </a>
                  </div>
                </div>
              </div>

              {/* Right On-Air Queue Dock */}
              <aside className="flex flex-col rounded-[20px] bg-[#111116] border border-white/7 overflow-hidden max-h-[580px]">
                <div className="p-3.5 border-b border-white/7 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#ff0033] animate-pulse" />
                      <h2 className="font-display text-sm font-bold text-white">On Air Now</h2>
                    </div>
                    <span className="text-xs text-zinc-500">{filteredChannels.length} channels</span>
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {dockTabs.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`h-7 px-3 rounded-full text-xs font-medium whitespace-nowrap transition ${
                          activeCategory === cat
                            ? 'bg-[#f5f5f7] text-zinc-950 font-semibold'
                            : 'bg-white/6 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
                  {filteredChannels.map(ch => {
                    const active = ch.id === currentBaseId;
                    const [c1, c2] = getBrandColors(ch);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleTuneInPlace(ch)}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition ${
                          active ? 'bg-white/11' : 'hover:bg-white/6'
                        }`}
                      >
                        <span
                          className="w-9.5 h-9.5 rounded-lg border border-white/12 flex flex-col items-center justify-center text-[9px] font-extrabold text-white shrink-0"
                          style={{ background: `linear-gradient(145deg, ${c1}, ${c2})` }}
                        >
                          {ch.name.split(' ')[0].slice(0, 4).toUpperCase()}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[13px] font-semibold text-white truncate">{ch.name}</span>
                          <span className="block text-[11.5px] text-zinc-500 truncate">{ch.nowPlaying}</span>
                        </span>
                        {active ? (
                          <span className="inline-flex items-end gap-0.5 h-3 shrink-0">
                            <span className="w-0.5 h-full bg-[#ff0033] rounded-full origin-bottom eq-bar-1" />
                            <span className="w-0.5 h-full bg-[#ff0033] rounded-full origin-bottom eq-bar-2" />
                            <span className="w-0.5 h-full bg-[#ff0033] rounded-full origin-bottom eq-bar-3" />
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-white/6 font-mono text-[10px] text-zinc-500 shrink-0">
                            {(ch.resolution || 'HD').includes('4K') ? '4K' : 'HD'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>
          </section>

          {/* 2. Featured Spotlight Shelf */}
          <section id="spotlight" className="pt-10 border-t border-white/7 scroll-mt-20 space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-white">Featured Live Broadcasts</h2>
              <p className="text-xs text-zinc-400 mt-0.5">Instant HD sports arenas, prime-time drama, and 24/7 international news desks</p>
            </div>
            <div className="grid grid-flow-col auto-cols-[290px] gap-4 overflow-x-auto pb-2">
              {POPULAR_CHANNELS.slice(0, 7).map(ch => {
                const [c1, c2] = getBrandColors(ch);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectAndScroll(ch)}
                    style={{ background: `linear-gradient(135deg, ${c1} 0%, ${c2} 58%, #09090b 100%)` }}
                    className="aspect-video rounded-2xl p-4 border border-white/12 hover:border-white/35 flex flex-col justify-between text-left transition hover:-translate-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/50 text-[10px] font-bold text-white">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ff0033]" />
                        LIVE
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold text-white">
                        {ch.resolution || '1080p HD'}
                      </span>
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-white line-clamp-2">{ch.nowPlaying}</p>
                      <p className="text-xs text-white/75 mt-1">{ch.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Live Schedule Guide */}
          <section id="channels" className="pt-10 border-t border-white/7 scroll-mt-20 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Electronic Program Guide</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
                Live TV Schedule
              </h2>
            </div>
            <EPGSchedule
              channels={POPULAR_CHANNELS}
              selectedChannelId={currentBaseId}
              onSelectChannel={handleSelectAndScroll}
              activeCategory={activeCategory === 'Saved' ? 'All' : activeCategory}
              onCategoryChange={setActiveCategory}
            />
          </section>

          {/* 4. M3U Studio */}
          <section id="m3u" className="pt-10 border-t border-white/7 scroll-mt-20">
            <div className="p-6 sm:p-9 rounded-[26px] bg-[#111116] border border-white/7">
              <M3uParser onSelectChannel={handleSelectAndScroll} />
            </div>
          </section>

          {/* 5. Native Android & Google TV Showcase */}
          <section id="apk" className="pt-10 border-t border-white/7 scroll-mt-20">
            <div className="p-6 sm:p-10 rounded-[26px] bg-[#111116] border border-white/10">
              <ApkSection />
            </div>
          </section>

          {/* 6. FAQ */}
          <section id="faq" className="pt-10 border-t border-white/7 scroll-mt-20 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Help Center</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1 mb-6">
              Questions &amp; Setup
            </h2>
            <div className="border-t border-white/7">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="border-b border-white/7">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm font-semibold text-white"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown size={15} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && <p className="pb-4 text-sm text-zinc-400 leading-relaxed">{faq.answer}</p>}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Footer */}
          <footer className="pt-8 border-t border-white/7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-500">
            <div className="flex items-center gap-2.5">
              <img src="/brand/logo-64.png" alt="Pro TV+" className="w-7 h-7 object-contain" />
              <span>&copy; {new Date().getFullYear()} Pro TV+. Designed for Web, Android &amp; Google TV.</span>
            </div>
            <div className="flex items-center gap-4">
              <a href={DROPBOX_URL} className="hover:text-white">Dropbox APK</a>
              <a href={DRIVE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white">Google Drive ↗</a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
