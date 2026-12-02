import React, { useState } from 'react';
import { Upload, Play, Check } from 'lucide-react';
import { M3uChannel, Channel } from '../types';

interface M3uParserProps {
  onSelectChannel: (channel: Channel) => void;
}

const SAMPLE_M3U_PLAYLIST = `#EXTM3U
#EXTINF:-1 tvg-id="sports.xtra" group-title="Sports",beIN Sports Xtra 1080p
https://bein-esp-xumo.amagi.tv/playlistR1080p.m3u8

#EXTINF:-1 tvg-id="mux.hd" group-title="Showcase",Mux Adaptive Test HD
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8

#EXTINF:-1 tvg-id="cinema.tos" group-title="Cinema",Tears of Steel Open Cinema
https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8

#EXTINF:-1 tvg-id="akamai.live" group-title="News",Akamai Live Broadcast 24/7
https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8`;

export default function M3uParser({ onSelectChannel }: M3uParserProps) {
  const [playlistInput, setPlaylistInput] = useState('');
  const [filename, setFilename] = useState('playlist.m3u8');
  const [parsedChannels, setParsedChannels] = useState<M3uChannel[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<string>('All');

  const parseM3uText = (text: string): M3uChannel[] => {
    const lines = text.split(/\r?\n/);
    const channels: M3uChannel[] = [];
    let cur: Partial<M3uChannel> = {};

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      if (line.startsWith('#EXTINF:')) {
        const commaIdx = line.lastIndexOf(',');
        const name = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : '';
        const logoMatch = line.match(/tvg-logo="([^"]+)"/i) || line.match(/logo="([^"]+)"/i);
        const groupMatch = line.match(/group-title="([^"]+)"/i) || line.match(/category="([^"]+)"/i);
        const uaMatch = line.match(/http-user-agent="([^"]+)"/i) || line.match(/user-agent="([^"]+)"/i);
        const refMatch = line.match(/http-referrer="([^"]+)"/i) || line.match(/referrer="([^"]+)"/i);

        cur = {
          ...cur,
          name: name || cur.name || `Stream ${channels.length + 1}`,
          logo: logoMatch ? logoMatch[1] : cur.logo,
          category: groupMatch ? groupMatch[1] : cur.category || 'Custom',
          userAgent: uaMatch ? uaMatch[1] : cur.userAgent,
          referrer: refMatch ? refMatch[1] : cur.referrer
        };
      } else if (line.startsWith('#EXTVLCOPT:')) {
        const opt = line.slice(11).trim();
        if (opt.toLowerCase().startsWith('http-user-agent=')) cur.userAgent = opt.slice(16).trim();
        else if (opt.toLowerCase().startsWith('http-referrer=')) cur.referrer = opt.slice(14).trim();
      } else if (/^https?:\/\//i.test(line)) {
        channels.push({
          name: cur.name || `Live Stream ${channels.length + 1}`,
          url: line,
          logo: cur.logo,
          category: cur.category || 'Custom',
          userAgent: cur.userAgent,
          referrer: cur.referrer
        });
        cur = {};
      }
    }
    return channels;
  };

  const handleParse = async (overrideText?: string) => {
    const raw = (overrideText ?? playlistInput).trim();
    if (!raw) {
      setError('Paste #EXTM3U content, enter a playlist URL, or upload an .m3u file first.');
      return;
    }

    setIsParsing(true);
    setError(null);
    setSuccess(null);

    try {
      let text = raw;
      const isSingleUrl = /^https?:\/\/\S+$/i.test(raw) && !raw.includes('\n');
      if (isSingleUrl && /\.(m3u|txt)(\?|$)/i.test(raw)) {
        let res: Response;
        try {
          res = await fetch(raw);
        } catch {
          res = await fetch(`/api/proxy?url=${encodeURIComponent(raw)}`);
        }
        if (!res.ok) throw new Error('Could not fetch remote M3U playlist URL.');
        text = await res.text();
      }

      const list = parseM3uText(text);
      if (!list.length) throw new Error('No playable http/https streams were found in the input.');

      setParsedChannels(list);
      setActiveGroup('All');
      setSuccess(`Parsed ${list.length} streams locally. Select any channel below to play.`);
    } catch (err: any) {
      setError(err?.message || 'Unable to parse M3U playlist.');
      setParsedChannels([]);
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFilename(file.name);
        setPlaylistInput(reader.result);
        handleParse(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const groups = ['All', ...Array.from(new Set(parsedChannels.map(c => c.category || 'Custom')))];
  const filtered = activeGroup === 'All'
    ? parsedChannels
    : parsedChannels.filter(c => (c.category || 'Custom') === activeGroup);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">M3U Playlist Studio</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f5f5f7]">
              Bring your own playlist.
            </h2>
            <p className="text-sm text-zinc-400 mt-2.5 leading-relaxed">
              Test custom IPTV streams directly in your browser. Paste raw <code className="px-1.5 py-0.5 rounded bg-white/8 text-white font-mono text-xs">#EXTM3U</code> markup, enter a playlist URL, or upload a local file.
            </p>
          </div>

          <ul className="space-y-3 text-xs text-zinc-400">
            {[
              ['100% Local Parsing', 'Playlists stay in browser memory — nothing is uploaded or logged.'],
              ['Extended Tag Support', 'Reads tvg-logo, group-title, and #EXTVLCOPT stream headers.'],
              ['One-Click Playback', 'Loads any parsed stream directly into the live cinema player.']
            ].map(([title, desc]) => (
              <li key={title} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/8 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={11} />
                </span>
                <div>
                  <strong className="block text-[#f5f5f7] font-semibold">{title}</strong>
                  <span>{desc}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 pt-1">
            <label className="h-9 px-4 rounded-full bg-white/8 hover:bg-white/13 border border-white/12 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer transition">
              <Upload size={13} />
              Upload .m3u File
              <input type="file" accept=".m3u,.m3u8,.txt" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => {
                setFilename('sample-streams.m3u8');
                setPlaylistInput(SAMPLE_M3U_PLAYLIST);
                handleParse(SAMPLE_M3U_PLAYLIST);
              }}
              className="h-9 px-4 rounded-full border border-white/8 hover:bg-white/5 text-xs font-medium text-zinc-400 hover:text-white transition"
            >
              Load Sample Playlist
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-2xl bg-[#070709] border border-white/10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/7 bg-white/2 text-xs">
              <span className="font-mono text-zinc-500">{filename}</span>
              <button
                type="button"
                onClick={() => {
                  setPlaylistInput('');
                  setParsedChannels([]);
                  setError(null);
                  setSuccess(null);
                }}
                className="text-zinc-500 hover:text-white transition"
              >
                Clear
              </button>
            </div>
            <textarea
              value={playlistInput}
              onChange={e => setPlaylistInput(e.target.value)}
              spellCheck={false}
              placeholder={`#EXTM3U\n#EXTINF:-1 group-title="Sports",Channel Name\nhttps://example.com/live/stream.m3u8`}
              className="w-full h-52 p-4 bg-transparent font-mono text-xs leading-relaxed text-[#f5f5f7] placeholder-zinc-600 focus:outline-none resize-y"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-white/7 bg-white/2">
              <span className="text-xs text-zinc-500">Supports HLS (.m3u8) and MPEG-TS (.ts) streams</span>
              <button
                type="button"
                disabled={isParsing}
                onClick={() => handleParse()}
                className="h-8 px-4 rounded-full bg-[#f5f5f7] hover:bg-white disabled:opacity-45 text-zinc-950 text-xs font-semibold transition"
              >
                {isParsing ? 'Parsing…' : 'Parse Playlist'}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#ff3b30]/10 border border-[#ff3b30]/25 text-xs text-red-300">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300">
              {success}
            </div>
          )}
        </div>
      </div>

      {parsedChannels.length > 0 && (
        <div className="pt-6 border-t border-white/8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white">Parsed Playlist Channels</h3>
              <p className="text-xs text-zinc-500">{parsedChannels.length} streams available in local session</p>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {groups.map(grp => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setActiveGroup(grp)}
                  className={`h-7 px-3 rounded-full text-xs font-medium whitespace-nowrap transition ${
                    activeGroup === grp ? 'bg-[#f5f5f7] text-zinc-950 font-semibold' : 'bg-white/5 text-zinc-400 hover:text-white'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
            {filtered.map((chan, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  onSelectChannel({
                    id: `parsed-${idx}-${Date.now()}`,
                    name: chan.name,
                    logoUrl: chan.logo || '',
                    streamUrl: chan.url,
                    category: chan.category || 'Custom',
                    isLive: true,
                    nowPlaying: 'Custom M3U Broadcast',
                    resolution: 'Adaptive HD',
                    bitrate: 'Adaptive',
                    userAgent: chan.userAgent,
                    referrer: chan.referrer
                  })
                }
                className="group flex items-center justify-between gap-3 p-3 rounded-xl bg-[#09090b] border border-white/7 hover:bg-[#17171c] hover:border-white/15 text-left transition"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{chan.name}</p>
                  <p className="text-[11px] text-zinc-500 truncate">{chan.category || 'Custom'}</p>
                </div>
                <span className="w-7 h-7 rounded-full bg-white/8 group-hover:bg-white text-white group-hover:text-zinc-950 flex items-center justify-center shrink-0 transition">
                  <Play size={11} className="fill-current ml-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
