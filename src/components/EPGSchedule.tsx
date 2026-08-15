import React, { useState } from 'react';
import { Search, Radio, Play, Flame, Tv, RefreshCw, Zap, ShieldCheck } from 'lucide-react';
import { Channel } from '../types';
import { triggerHaptic, HAPTIC_PATTERNS } from '../utils/haptic';

interface EPGScheduleProps {
  channels: Channel[];
  selectedChannelId: string;
  onSelectChannel: (channel: Channel) => void;
  activeCategory?: string;
  onCategoryChange?: (category: string) => void;
}

export default function EPGSchedule({ 
  channels, 
  selectedChannelId, 
  onSelectChannel,
  activeCategory: controlledCategory,
  onCategoryChange
}: EPGScheduleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [localCategory, setLocalCategory] = useState<string>('All');
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  const activeCategory = controlledCategory !== undefined ? controlledCategory : localCategory;
  const setActiveCategory = (cat: string) => {
    if (onCategoryChange) {
      onCategoryChange(cat);
    } else {
      setLocalCategory(cat);
    }
  };

  const categories = ['All', 'Sports', 'Bangla', 'Hindi/Urdu', 'News', 'Movies', 'Kids'];

  const filteredChannels = channels.filter(channel => {
    const matchesSearch = channel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          channel.nowPlaying.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = 
      activeCategory === 'All' || 
      channel.category.toLowerCase() === activeCategory.toLowerCase() ||
      (activeCategory.toLowerCase() === 'sports' && (channel.category.toLowerCase() === 'cricket' || channel.category.toLowerCase() === 'sports'));
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-transparent space-y-6">
      
      {/* Category Tabs & Live Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto max-w-full gap-1.5 bg-[#09090c] p-1.5 rounded-xl border border-neutral-800/80 self-stretch lg:self-start whitespace-nowrap scrollbar-thin select-none">
          {categories.map((cat) => {
            const count = cat === 'All' 
              ? channels.length 
              : channels.filter(c => 
                  c.category.toLowerCase() === cat.toLowerCase() ||
                  (cat.toLowerCase() === 'sports' && (c.category.toLowerCase() === 'cricket' || c.category.toLowerCase() === 'sports'))
                ).length;
            
            return (
              <button
                key={cat}
                onClick={() => {
                  triggerHaptic(HAPTIC_PATTERNS.softClick);
                  setActiveCategory(cat);
                }}
                className={`px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-bold uppercase transition-all tracking-wider shrink-0 whitespace-nowrap flex items-center gap-1.5 ${
                  activeCategory === cat
                    ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900/60'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeCategory === cat ? 'bg-black/30 text-white' : 'bg-neutral-800 text-neutral-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input Bar */}
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3.5 top-3 text-neutral-500" size={15} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search channels, live cricket, sports..."
            className="w-full bg-[#050508] border border-neutral-800/80 focus:border-orange-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none transition-all focus:ring-1 focus:ring-orange-500/50 font-mono"
          />
        </div>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[550px] overflow-y-auto pr-1">
        {filteredChannels.length > 0 ? (
          filteredChannels.map((chan) => {
            const isSelected = chan.id === selectedChannelId;
            return (
              <div
                key={chan.id}
                onClick={() => {
                  triggerHaptic(HAPTIC_PATTERNS.mediumClick);
                  onSelectChannel(chan);
                }}
                className={`group relative p-4 rounded-xl border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#14141c] border-orange-500 shadow-xl shadow-orange-500/10'
                    : 'bg-[#08080c]/80 border-neutral-900/90 hover:border-neutral-800 hover:bg-[#0d0d12]'
                }`}
              >
                {/* Channel Meta Row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {failedLogos[chan.id] ? (
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#181822] to-[#0f0f15] flex flex-col items-center justify-center text-[10px] font-black text-orange-500 border border-neutral-800 shrink-0 shadow-inner group-hover:scale-105 transition-all duration-300 select-none">
                        <Tv size={14} className="mb-0.5 text-orange-400" />
                        <span>
                          {chan.name
                            .split(' ')
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={chan.logoUrl}
                        alt={chan.name}
                        className="w-12 h-12 rounded-xl object-contain p-1.5 bg-black border border-neutral-800 shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-300"
                        onError={() => {
                          setFailedLogos((prev) => ({ ...prev, [chan.id]: true }));
                        }}
                      />
                    )}
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-bold text-white group-hover:text-orange-400 transition-all truncate font-display">
                        {chan.name}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9px] font-mono font-semibold text-orange-400 bg-orange-500/10 px-1.5 py-0.5 rounded border border-orange-500/20 uppercase tracking-wider">
                          {chan.category}
                        </span>
                        <span className="text-[9px] font-mono text-neutral-500">
                          {chan.resolution || '1080p HD'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Active Play icon or live pulse */}
                  {isSelected ? (
                    <div className="flex items-center gap-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-1 rounded-md text-[9px] font-bold font-mono shrink-0">
                      <Radio size={11} className="animate-pulse text-orange-400" />
                      PLAYING
                    </div>
                  ) : (
                    <button className="p-2 rounded-lg bg-[#121218] hover:bg-orange-500 hover:text-white text-neutral-400 group-hover:text-white transition-all border border-neutral-800/80 shrink-0">
                      <Play size={11} className="fill-current" />
                    </button>
                  )}
                </div>

                {/* EPG / Current Playing details */}
                <div className="bg-[#050508]/80 p-3 rounded-lg border border-neutral-900 text-xs mt-1 space-y-2">
                  <div className="flex items-center gap-2 text-neutral-300 font-medium truncate">
                    <Flame size={12} className="text-orange-400 shrink-0" />
                    <span className="truncate text-neutral-200">{chan.nowPlaying}</span>
                  </div>

                  {/* Timeline Progress Bar */}
                  <div className="w-full h-1 bg-neutral-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${chan.nowPlayingProgress || 50}%` }}
                    />
                  </div>

                  {/* Up Next details */}
                  {chan.nextPlaying && (
                    <p className="text-[10px] text-neutral-500 truncate font-mono">
                      <span className="text-neutral-600 font-bold uppercase">NEXT:</span> {chan.nextPlaying}
                    </p>
                  )}
                </div>

                {/* Bottom Stream Telemetry footer */}
                <div className="mt-3 flex items-center justify-between text-[9px] font-mono text-neutral-500 pt-1 border-t border-neutral-900/60">
                  <span className="flex items-center gap-1 text-emerald-400/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    VLC Stream Ready
                  </span>
                  <span>{chan.bitrate || '5.0 Mbps'}</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center text-neutral-500 bg-[#08080b]/50 rounded-xl border border-neutral-900">
            <Tv size={28} className="mx-auto text-neutral-700 mb-2" />
            <p className="text-sm font-semibold text-neutral-400">No matching channels found</p>
            <p className="text-xs text-neutral-600 mt-1">Try searching another category or adjust filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
