import React, { useState } from 'react';
import { Search, Tv } from 'lucide-react';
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
    if (onCategoryChange) onCategoryChange(cat);
    else setLocalCategory(cat);
  };

  const categories = ['All', 'Sports', 'Bangla', 'Hindi/Urdu', 'News', 'Movies', 'Kids'];

  const matchesCategory = (channel: Channel, cat: string) => {
    if (cat === 'All') return true;
    const c = channel.category.toLowerCase();
    const target = cat.toLowerCase();
    if (target === 'sports') return c === 'sports' || c === 'cricket';
    return c === target;
  };

  const filteredChannels = channels.filter(channel => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      channel.name.toLowerCase().includes(q) ||
      channel.nowPlaying.toLowerCase().includes(q);
    return matchesSearch && matchesCategory(channel, activeCategory);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map(cat => {
            const count = channels.filter(c => matchesCategory(c, cat)).length;
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  triggerHaptic(HAPTIC_PATTERNS.softClick);
                  setActiveCategory(cat);
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-[#f5f5f7] text-zinc-950 font-semibold'
                    : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search channel or show…"
            className="w-full h-9 rounded-full bg-[#111114] border border-white/8 focus:border-white/25 pl-9 pr-4 text-xs text-white placeholder-zinc-500 focus:outline-none transition"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredChannels.length > 0 ? (
          filteredChannels.map(chan => {
            const isSelected = chan.id === selectedChannelId;
            return (
              <article
                key={chan.id}
                onClick={() => {
                  triggerHaptic(HAPTIC_PATTERNS.mediumClick);
                  onSelectChannel(chan);
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between gap-3.5 ${
                  isSelected
                    ? 'bg-[#17171c] border-white/35'
                    : 'bg-[#111114] border-white/7 hover:bg-[#17171c] hover:border-white/14 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {failedLogos[chan.id] ? (
                      <div className="w-10 h-10 rounded-xl bg-[#070709] border border-white/8 flex items-center justify-center text-xs font-bold text-zinc-400 shrink-0">
                        {chan.name.slice(0, 2).toUpperCase()}
                      </div>
                    ) : (
                      <img
                        src={chan.logoUrl}
                        alt=""
                        className="w-10 h-10 rounded-xl object-contain p-1.5 bg-[#070709] border border-white/8 shrink-0"
                        onError={() => setFailedLogos(prev => ({ ...prev, [chan.id]: true }))}
                      />
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#f5f5f7] truncate">{chan.name}</h3>
                      <p className="text-xs text-zinc-500 capitalize">
                        {chan.category} · {chan.resolution || '1080p HD'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                      isSelected ? 'bg-[#ff3b30]/15 text-[#ff6961]' : 'bg-white/8 text-zinc-400'
                    }`}
                  >
                    {isSelected ? 'Playing' : 'Watch'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-black/35 border border-white/6 space-y-2">
                  <p className="text-xs font-medium text-[#f5f5f7] truncate">{chan.nowPlaying}</p>
                  <div className="w-full h-1 rounded-full bg-white/8 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isSelected ? 'bg-[#ff3b30]' : 'bg-white/65'}`}
                      style={{ width: `${chan.nowPlayingProgress || 50}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {chan.nextPlaying ? `Up next: ${chan.nextPlaying}` : 'Live 24/7 Broadcast'}
                  </p>
                </div>
              </article>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center rounded-2xl bg-[#111114] border border-white/7 text-zinc-400">
            <Tv size={22} className="mx-auto text-zinc-600 mb-2" />
            <p className="text-sm font-medium text-white">No channels match your filter</p>
            <p className="text-xs text-zinc-500 mt-1">Try clearing the search query or selecting All channels.</p>
          </div>
        )}
      </div>
    </div>
  );
}
