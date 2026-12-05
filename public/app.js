'use strict';

// ─── CURATED LIVE BROADCAST DIRECTORY (WITH AUTHENTIC VECTOR EMBLEM TOKENS) ──
const CHANNELS = [
  {
    id: 'bein-sports-xtra-hd',
    name: 'beIN Sports Xtra HD',
    mark: ['beIN', 'XTRA'],
    theme: ['#5b21b6', '#2e1065'],
    spotlightBg: 'linear-gradient(135deg, #4c1d95 0%, #1e1b4b 55%, #090d16 100%)',
    featured: true,
    streamUrl: 'https://bein-esp-xumo.amagi.tv/playlistR1080p.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'European Football & International Motorsport',
    nextPlaying: 'beIN Sports Extra Magazine',
    laterPlaying: 'Championship Replay',
    nowPlayingProgress: 44,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: 'bein-sports',
    name: 'beIN Sports 1 HD',
    mark: ['beIN', 'SPORTS 1'],
    theme: ['#6d28d9', '#3b0764'],
    spotlightBg: 'linear-gradient(135deg, #581c87 0%, #1e1b4b 60%, #09090b 100%)',
    featured: true,
    streamUrl: 'http://ua.online24.pm/play/1101/350B326FB34F4B8/video.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'UEFA & Ligue 1 Live Matchday',
    nextPlaying: 'Matchday Studio Analysis',
    laterPlaying: 'Goals of the Week',
    nowPlayingProgress: 58,
    resolution: '1080p HD',
    bitrate: '5.2 Mbps'
  },
  {
    id: 'star-sports-1-in',
    name: 'Star Sports 1 HD',
    mark: ['STAR', 'SPORTS 1'],
    theme: ['#dc2626', '#7f1d1d'],
    spotlightBg: 'linear-gradient(135deg, #991b1b 0%, #450a0a 58%, #09090b 100%)',
    featured: true,
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167575.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'ICC World Cricket & IPL Special',
    nextPlaying: 'Cricket Live Dugout',
    laterPlaying: 'Classic Test Encounters',
    nowPlayingProgress: 74,
    resolution: '1080p HD',
    bitrate: '5.5 Mbps'
  },
  {
    id: 'sony-ten-1-hd',
    name: 'Sony Sports Ten 1',
    mark: ['SONY', 'TEN 1'],
    theme: ['#059669', '#064e3b'],
    spotlightBg: 'linear-gradient(135deg, #065f46 0%, #022c22 58%, #09090b 100%)',
    featured: true,
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380720.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'UEFA Champions League Live',
    nextPlaying: 'Football Extraaa Studio',
    laterPlaying: 'WWE Main Event',
    nowPlayingProgress: 62,
    resolution: '1080p HD',
    bitrate: '5.5 Mbps'
  },
  {
    id: 'tapmad',
    name: 'Tapmad Sports HD',
    mark: ['TAPMAD', 'LIVE'],
    theme: ['#10b981', '#065f46'],
    spotlightBg: 'linear-gradient(135deg, #047857 0%, #064e3b 55%, #09090b 100%)',
    featured: true,
    streamUrl: 'https://bpl24middleeast.akamaized.net/hls/live/2109311/j15klM//master.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Premier T20 Cricket League',
    nextPlaying: 'Post-Match Pavilion',
    laterPlaying: 'Fast Bowling Masterclass',
    nowPlayingProgress: 68,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'fifa-live',
    name: 'FIFA+ World Feed',
    mark: ['FIFA+', 'LIVE'],
    theme: ['#0284c7', '#0c4a6e'],
    spotlightBg: 'linear-gradient(135deg, #0369a1 0%, #0f172a 60%, #09090b 100%)',
    featured: false,
    streamUrl: 'https://andro.226503.xyz/checklist/androstreamlivebs1.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'FIFA World Cup Spotlight & Qualifiers',
    nextPlaying: 'FIFA Tournament Classics',
    laterPlaying: 'Icons of World Football',
    nowPlayingProgress: 38,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'star-sports-select-1',
    name: 'Star Sports Select 1',
    mark: ['STAR', 'SELECT 1'],
    theme: ['#b91c1c', '#450a0a'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167578.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Premier League & Grand Slam Tennis',
    nextPlaying: 'Select Clubhouse',
    laterPlaying: 'PL Netbusters',
    nowPlayingProgress: 60,
    resolution: '1080p HD',
    bitrate: '5.5 Mbps'
  },
  {
    id: 'star-sports-2-hd',
    name: 'Star Sports 2 HD',
    mark: ['STAR', 'SPORTS 2'],
    theme: ['#e11d48', '#881337'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167576.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'International Cricket & BWF Badminton',
    nextPlaying: 'Match Day Live',
    laterPlaying: 'Pro Kabaddi Highlights',
    nowPlayingProgress: 50,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'star-sports-2-hindi-hd',
    name: 'Star Sports Hindi HD',
    mark: ['STAR', 'HINDI'],
    theme: ['#ea580c', '#7c2d12'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167574.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Live Cricket (Hindi Studio)',
    nextPlaying: 'Cricket Countdown',
    laterPlaying: 'Follow the Blues',
    nowPlayingProgress: 64,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'star-sports-3-hd',
    name: 'Star Sports 3',
    mark: ['STAR', 'SPORTS 3'],
    theme: ['#d97706', '#78350f'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167577.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Domestic Cricket & Regional Arena',
    nextPlaying: 'Sports Review',
    laterPlaying: 'ISL Matchday Recap',
    nowPlayingProgress: 35,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: 'star-sports-tamil-1',
    name: 'Star Sports 1 Tamil',
    mark: ['STAR', 'TAMIL'],
    theme: ['#c2410c', '#431407'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/392965.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Live Cricket (Tamil Commentary)',
    nextPlaying: 'Super Over Tamil',
    laterPlaying: 'CSK Classics',
    nowPlayingProgress: 40,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: 'willow-cricket-in',
    name: 'Willow Cricket HD',
    mark: ['WILLOW', 'CRICKET'],
    theme: ['#15803d', '#14532d'],
    streamUrl: 'http://line.dndnscloud.ru/live/f956994304/de7dd50f24/487787.ts',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'International Test & ODI Bilateral Series',
    nextPlaying: 'Inside Cricket',
    laterPlaying: 'Ashes Archive',
    nowPlayingProgress: 52,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'willow-xtra',
    name: 'Willow Xtra',
    mark: ['WILLOW', 'XTRA'],
    theme: ['#0d9488', '#134e4a'],
    streamUrl: 'http://27.124.71.27/Willow_Extra/index.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Global T20 Franchise Cricket',
    nextPlaying: 'Willow Weekly',
    laterPlaying: 'Century Makers',
    nowPlayingProgress: 55,
    resolution: '1080p HD',
    bitrate: '4.6 Mbps'
  },
  {
    id: 'astro-cricket-hd',
    name: 'Astro Cricket HD',
    mark: ['ASTRO', 'CRICKET'],
    theme: ['#db2777', '#831843'],
    streamUrl: 'http://line.dndnscloud.ru/live/f956994304/de7dd50f24/741859.ts',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Astro 24/7 World Cricket Feed',
    nextPlaying: 'Cricket World Hour',
    laterPlaying: 'World Cup Finals',
    nowPlayingProgress: 44,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'sports-18-4k',
    name: 'Sports18 4K',
    mark: ['SPORTS', '18 · 4K'],
    theme: ['#2563eb', '#1e3a8a'],
    spotlightBg: 'linear-gradient(135deg, #1d4ed8 0%, #172554 58%, #09090b 100%)',
    featured: true,
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/382205.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Ultra-HD Live Match Center',
    nextPlaying: 'Match Centre 4K',
    laterPlaying: 'Olympic Classics',
    nowPlayingProgress: 32,
    resolution: '4K UHD',
    bitrate: '8.0 Mbps'
  },
  {
    id: 'sony-ten-2-hd',
    name: 'Sony Sports Ten 2',
    mark: ['SONY', 'TEN 2'],
    theme: ['#0891b2', '#164e63'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380721.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Bundesliga, Serie A & UFC Fight Night',
    nextPlaying: 'Octagon Insider',
    laterPlaying: 'European Goals',
    nowPlayingProgress: 47,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'sony-ten-3-hd',
    name: 'Sony Sports Ten 3',
    mark: ['SONY', 'TEN 3'],
    theme: ['#4f46e5', '#312e81'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380722.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'International Cricket (Hindi)',
    nextPlaying: 'Sports Center Hindi',
    laterPlaying: 'Classic India Tours',
    nowPlayingProgress: 30,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'sony-ten-5-hd',
    name: 'Sony Sports Ten 5',
    mark: ['SONY', 'TEN 5'],
    theme: ['#0284c7', '#0c4a6e'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380724.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'Grand Slam Tennis & Motorsport',
    nextPlaying: 'Sports Reel 360',
    laterPlaying: 'ATP Tour Weekly',
    nowPlayingProgress: 50,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'dd-sports',
    name: 'DD Sports',
    mark: ['DD', 'SPORTS'],
    theme: ['#ca8a04', '#713f12'],
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167588.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Sports',
    nowPlaying: 'National Games & Bilateral Series',
    nextPlaying: 'Sports News Desk',
    laterPlaying: 'Athletics Arena',
    nowPlayingProgress: 45,
    resolution: '720p HD',
    bitrate: '3.5 Mbps'
  },
  {
    id: 'somoy-tv',
    name: 'Somoy TV Live',
    mark: ['SOMOY', 'NEWS'],
    theme: ['#dc2626', '#450a0a'],
    spotlightBg: 'linear-gradient(135deg, #b91c1c 0%, #3f0d12 58%, #09090b 100%)',
    featured: true,
    streamUrl: 'https://live.thebosstv.com:30443/dwlive/Somoy-TV/chunks.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Bangla',
    nowPlaying: 'Somoy Sangbad 24/7 Breaking Desk',
    nextPlaying: 'Business & Economy Tonight',
    laterPlaying: 'Editorial Roundtable',
    nowPlayingProgress: 82,
    resolution: '720p HD',
    bitrate: '3.1 Mbps'
  },
  {
    id: 'jamuna-tv',
    name: 'Jamuna Television',
    mark: ['JAMUNA', 'TV'],
    theme: ['#b91c1c', '#3b0764'],
    streamUrl: 'https://tvsen6.aynaott.com/KGdZEdA7qQ43dmPkgk1j/index.m3u8?e=1784102531&u=ee5437a7-c16b-4700-b317-a41b77d5cba9&token=d17e86aa2e6745043e84e0547d4fb69a',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Bangla',
    nowPlaying: 'Prime Time National Bulletin',
    nextPlaying: 'Investigation 360',
    laterPlaying: 'World Tonight',
    nowPlayingProgress: 28,
    resolution: '1080p HD',
    bitrate: '4.5 Mbps'
  },
  {
    id: 'zee-bangla',
    name: 'Zee Bangla HD',
    mark: ['ZEE', 'BANGLA'],
    theme: ['#ea580c', '#7c2d12'],
    streamUrl: 'http://line.dndnscloud.ru/live/f956994304/de7dd50f24/1173096.ts',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Bangla',
    nowPlaying: 'Didi No. 1 — Prime Special',
    nextPlaying: 'Evening Mega Serial',
    laterPlaying: 'Bangla Cinema Night',
    nowPlayingProgress: 50,
    resolution: '1080p HD',
    bitrate: '3.8 Mbps'
  },
  {
    id: 'star-jalsha',
    name: 'Star Jalsha HD',
    mark: ['STAR', 'JALSHA'],
    theme: ['#db2777', '#500724'],
    streamUrl: 'http://line.dndnscloud.ru/live/f956994304/de7dd50f24/281675.ts',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Bangla',
    nowPlaying: 'Anurager Chowa — Prime Drama',
    nextPlaying: 'Jalsha Spotlight',
    laterPlaying: 'Sunday Suspense',
    nowPlayingProgress: 34,
    resolution: '1080p HD',
    bitrate: '4.0 Mbps'
  },
  {
    id: 'ary-digital',
    name: 'ARY Digital HD',
    mark: ['ARY', 'DIGITAL'],
    theme: ['#d97706', '#451a03'],
    streamUrl: 'http://line.dndnscloud.ru/live/f956994304/de7dd50f24/292814.ts',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Hindi/Urdu',
    nowPlaying: 'Jeeto Pakistan Prime Show',
    nextPlaying: 'Bulbulay Sitcom',
    laterPlaying: 'Prime Urdu Drama',
    nowPlayingProgress: 52,
    resolution: '1080p HD',
    bitrate: '4.5 Mbps'
  },
  {
    id: 'hum-tv',
    name: 'Hum TV HD',
    mark: ['HUM', 'TV HD'],
    theme: ['#059669', '#022c22'],
    streamUrl: 'http://line.dndnscloud.ru/live/f956994304/de7dd50f24/292952.ts',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Hindi/Urdu',
    nowPlaying: 'Parizaad — Acclaimed Series',
    nextPlaying: 'Hum News Hour',
    laterPlaying: 'Humsafar Classics',
    nowPlayingProgress: 36,
    resolution: '1080p HD',
    bitrate: '4.0 Mbps'
  },
  {
    id: 'colors-tv',
    name: 'Colors TV HD',
    mark: ['COLORS', 'HD'],
    theme: ['#9333ea', '#3b0764'],
    streamUrl: 'http://line.dndnscloud.ru/live/f956994304/de7dd50f24/281280.ts',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Hindi/Urdu',
    nowPlaying: 'Bigg Boss Live Feed',
    nextPlaying: 'Khatron Ke Khiladi',
    laterPlaying: 'Weekend Ka Vaar',
    nowPlayingProgress: 60,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: 'bbc-news',
    name: 'BBC News World',
    mark: ['BBC', 'NEWS'],
    theme: ['#b91c1c', '#1f2937'],
    spotlightBg: 'linear-gradient(135deg, #991b1b 0%, #1f2937 62%, #09090b 100%)',
    featured: true,
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'News',
    nowPlaying: 'BBC World News Hour',
    nextPlaying: 'HARDtalk Special',
    laterPlaying: 'Global Business Report',
    nowPlayingProgress: 72,
    resolution: '1080p HD',
    bitrate: '3.8 Mbps'
  },
  {
    id: 'cnn',
    name: 'CNN International',
    mark: ['CNN', 'WORLD'],
    theme: ['#dc2626', '#111827'],
    streamUrl: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'News',
    nowPlaying: 'Amanpour & Global Affairs',
    nextPlaying: 'The Situation Room',
    laterPlaying: 'Quest Means Business',
    nowPlayingProgress: 55,
    resolution: '1080p HD',
    bitrate: '4.2 Mbps'
  },
  {
    id: 'discovery',
    name: 'Discovery Channel HD',
    mark: ['DISC', '1080P'],
    theme: ['#0284c7', '#1e293b'],
    spotlightBg: 'linear-gradient(135deg, #0369a1 0%, #0f172a 58%, #09090b 100%)',
    featured: true,
    streamUrl: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Cinema',
    nowPlaying: 'Deadliest Catch: Bering Sea',
    nextPlaying: 'MythBusters Science Special',
    laterPlaying: 'Expedition Unknown',
    nowPlayingProgress: 45,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'nat-geo',
    name: 'National Geographic',
    mark: ['NAT', 'GEO'],
    theme: ['#eab308', '#422006'],
    streamUrl: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'Family',
    nowPlaying: 'Hostile Planet & Wildlife',
    nextPlaying: 'Brain Games',
    laterPlaying: 'Cosmos: Possible Worlds',
    nowPlayingProgress: 86,
    resolution: '1080p HD',
    bitrate: '4.7 Mbps'
  }
];

const RAIL_CATEGORIES = [
  {
    id: 'Sports',
    label: 'Live Sports',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M4.5 9.5c4.5 1 10.5 1 15 0"/><path d="M4.5 14.5c4.5-1 10.5-1 15 0"/><line x1="12" y1="2.5" x2="12" y2="21.5"/></svg>`
  },
  {
    id: 'Bangla',
    label: 'Bangla TV',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><polyline points="8 2 12 5 16 2"/></svg>`
  },
  {
    id: 'Hindi/Urdu',
    label: 'Hindi & Urdu',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`
  },
  {
    id: 'News',
    label: 'World News',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><line x1="2.5" y1="12" x2="21.5" y2="12"/><path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19"/></svg>`
  },
  {
    id: 'Cinema',
    label: 'Cinema & Docs',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><line x1="2.5" y1="9" x2="21.5" y2="9"/></svg>`
  },
  {
    id: 'Family',
    label: 'Family & Science',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
  }
];

const FAQS = [
  {
    q: 'Is Pro TV+ completely free to use?',
    a: 'Yes. Both the web streaming studio and the native Android & Google TV application are 100% free with zero account registration, subscriptions, or hidden fees.'
  },
  {
    q: 'Where can I download the Android APK (Dropbox or Google Drive)?',
    a: 'Use the "Get APK" button in the top bar or scroll to the TV & Mobile App section to download directly via Dropbox or our Google Drive mirror — or scan the QR code with your phone camera.'
  },
  {
    q: 'Does Pro TV+ work on Google TV, Android TV boxes, and Fire TV Stick?',
    a: 'Yes. The native Android app features a dedicated 10-foot television interface engineered for D-Pad remote controls. Install "Downloader" on your TV, visit protvplus.online, and install the APK.'
  },
  {
    q: 'How does YouTube-style Ambient Mode work?',
    a: 'Ambient Mode samples live colors from the broadcast stage and projects a soft atmospheric glow behind the screen for dark-room viewing comfort. You can toggle it anytime from the "Ambient" button in the top bar.'
  },
  {
    q: 'Are custom playlists in M3U Studio kept private?',
    a: 'Yes. M3U files and pasted #EXTM3U playlists are parsed strictly inside your browser memory. Nothing is uploaded or logged to any external database.'
  }
];

const SETUP_STEPS = {
  mobile: `
    <ol>
      <li>Tap <strong>Download APK (Dropbox)</strong>, choose <strong>Google Drive</strong>, or scan the QR code.</li>
      <li>Allow your browser under Android <strong>Settings &rarr; Install unknown apps</strong> if prompted.</li>
      <li>Open <code>Pro-TV-Plus.apk</code> and launch — all channels play immediately.</li>
    </ol>
  `,
  tv: `
    <ol>
      <li>Install the <strong>Downloader</strong> app from Play Store or Amazon Appstore on your TV.</li>
      <li>Enter <code>protvplus.online</code> to pull the D-Pad ready television APK.</li>
      <li>Install and surf channels effortlessly using your TV remote arrows.</li>
    </ol>
  `,
  pc: `
    <ol>
      <li>Watch directly in the <strong>Ambient Theater</strong> at the top of this window.</li>
      <li>Press <code>/</code> to search, <code>T</code> for wide mode, and <code>[</code> <code>]</code> to switch channels.</li>
      <li>Drop any custom <code>.m3u8</code> list into the <strong>M3U Workbench</strong> above.</li>
    </ol>
  `
};

const SAMPLE_M3U = `#EXTM3U
#EXTINF:-1 tvg-id="sports.xtra" group-title="Sports",beIN Sports Xtra 1080p
https://bein-esp-xumo.amagi.tv/playlistR1080p.m3u8

#EXTINF:-1 tvg-id="mux.hd" group-title="Showcase",Big Buck Bunny 1080p Master
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8

#EXTINF:-1 tvg-id="cinema.tos" group-title="Cinema",Tears of Steel Open Cinema
https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8

#EXTINF:-1 tvg-id="akamai.live" group-title="News",Akamai Live Broadcast 24/7
https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8`;

const DROPBOX_DIRECT_APK =
  'https://www.dropbox.com/scl/fi/qpnkbk7mv0qqoe98xzjvr/Pro-TV-Plus.apk?rlkey=041bzkgs9eny4qcje1irbsbuq&st=s0d6pjp5&dl=1';

// ─── STATE ────────────────────────────────────────────────────────────────────
function loadFavorites() {
  try {
    const raw = localStorage.getItem('protv_favorites');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  try {
    localStorage.setItem('protv_favorites', JSON.stringify(list));
  } catch {}
}

const state = {
  selectedChannel: CHANNELS[0],
  activeCategory: 'All',
  searchQuery: '',
  favorites: loadFavorites(),
  guideView: 'matrix', // 'matrix' | 'cards'
  ambientOn: true,
  railCollapsed: false,
  isPlaying: true,
  isMuted: true,
  volume: 85,
  aspectIndex: 0,
  routeMode: 'auto',
  usingProxyNow: false,
  activeEngine: 'HLS',
  streamActive: false,
  isLoading: true,
  theaterMode: false,
  parsedChannels: [],
  parsedGroup: 'All',
  apkDownloadUrl: DROPBOX_DIRECT_APK,
  openFaqIdx: 0
};

// ─── DOM ELEMENTS ─────────────────────────────────────────────────────────────
const videoEl = document.getElementById('video-el');
const playerShell = document.getElementById('player-vp');
const ambientCanvas = document.getElementById('ambient-canvas');
const loadingOverlay = document.getElementById('loading-overlay');
const errorOverlay = document.getElementById('error-overlay');
const pausedOverlay = document.getElementById('paused-overlay');
const statusMsg = document.getElementById('status-msg');
const bufferSub = document.getElementById('buffer-sub');
const unmutePrompt = document.getElementById('unmute-prompt');

let hls = null;
let mpegtsPlayer = null;
let idleTimer = null;
let toastTimer = null;
let ambientInterval = null;
let activeLoadToken = 0;
let awaitingKeyframe = false;
let keyframeGateTimer = null;
let nativePlaybackCleanup = null;

// ─── HELPERS & VECTOR EMBLEM RENDERER ─────────────────────────────────────────
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderEmblemHtml(ch, small = false) {
  const [c1, c2] = ch.theme || ['#3f3f46', '#18181b'];
  const top = ch.mark?.[0] || String(ch.name || 'TV').slice(0, 4).toUpperCase();
  const sub = ch.mark?.[1] || (ch.category || 'HD').slice(0, 6).toUpperCase();
  return `
    <span class="net-emblem ${small ? 'net-emblem-sm' : ''}" style="background:linear-gradient(145deg, ${c1}, ${c2})" aria-hidden="true">
      <span class="ne-top" style="color:#ffffff">${escapeHtml(top)}</span>
      <span class="ne-sub" style="color:rgba(255,255,255,0.82)">${escapeHtml(sub)}</span>
    </span>
  `;
}

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

// ─── REAL-TIME YOUTUBE AMBIENT MODE SAMPLER ───────────────────────────────────
function updateAmbientFallbackColors(channel) {
  const [c1, c2] = channel?.theme || ['#10b981', '#0a84ff'];
  document.documentElement.style.setProperty('--aura-1', `${c1}55`);
  document.documentElement.style.setProperty('--aura-2', `${c2}66`);
}

function startAmbientSampler() {
  if (ambientInterval) clearInterval(ambientInterval);
  if (!ambientCanvas || !videoEl) return;
  const ctx = ambientCanvas.getContext('2d', { willReadFrequently: false });
  if (!ctx) return;

  ambientInterval = setInterval(() => {
    if (!state.ambientOn || !state.isPlaying || !state.streamActive) return;
    if (videoEl.readyState >= 2) {
      try {
        ctx.drawImage(videoEl, 0, 0, 32, 18);
      } catch {
        // Cross-origin video frames fall back seamlessly to --aura-1 / --aura-2 CSS glow
      }
    }
  }, 150);
}

function toggleAmbientMode() {
  state.ambientOn = !state.ambientOn;
  document.body.classList.toggle('ambient-off', !state.ambientOn);
  const btn = document.getElementById('ambient-toggle-btn');
  if (btn) btn.classList.toggle('active', state.ambientOn);
  showToast(state.ambientOn ? 'Ambient Cinema Glow enabled' : 'Ambient Cinema Glow turned off');
}

// ─── SIDEBAR RAIL & MOBILE DRAWER ─────────────────────────────────────────────
function toggleSidebarRail() {
  if (window.innerWidth >= 1120) {
    state.railCollapsed = !state.railCollapsed;
    document.getElementById('app-shell')?.classList.toggle('rail-collapsed', state.railCollapsed);
  } else {
    const rail = document.getElementById('side-rail');
    const backdrop = document.getElementById('rail-backdrop');
    const willOpen = !rail?.classList.contains('mobile-open');
    rail?.classList.toggle('mobile-open', willOpen);
    backdrop?.classList.toggle('hidden', !willOpen);
  }
}

function closeMobileRail() {
  document.getElementById('side-rail')?.classList.remove('mobile-open');
  document.getElementById('rail-backdrop')?.classList.add('hidden');
}

function handleRailNav(cat) {
  state.activeCategory = cat;
  closeMobileRail();
  renderAllViews();
}

function handleRailCategory(cat) {
  state.activeCategory = state.activeCategory === cat ? 'All' : cat;
  closeMobileRail();
  renderAllViews();
  document.getElementById('channels')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── STREAM ROUTING, RAM CEILING & DUAL-ENGINE LOADER ────────────────────────
function getRamBufferProfile() {
  const deviceMem = Number(navigator.deviceMemory || 0);
  const ua = navigator.userAgent || '';
  const isTvUa = /(Android TV|SMART-TV|SmartTV|Tizen|Web0S|AFT|BRAVIA|MIBOX|FireTV|CrKey)/i.test(ua);
  const isLowRam = (deviceMem > 0 && deviceMem <= 2.5) || isTvUa;
  return {
    isLowRam,
    maxBufferSize: isLowRam ? 12 * 1024 * 1024 : 24 * 1024 * 1024,
    maxBufferLength: isLowRam ? 12 : 20,
    maxMaxBufferLength: isLowRam ? 16 : 28,
    maxCapHeight: isLowRam ? 1080 : 0
  };
}

function getProxyEndpoint() {
  const configured =
    (typeof window !== 'undefined' && window.PROTV_PROXY_BASE) ||
    document.querySelector('meta[name="protv-proxy-base"]')?.getAttribute('content') ||
    (() => {
      try {
        return localStorage.getItem('protv_proxy_base') || '';
      } catch {
        return '';
      }
    })();
  if (configured && /^https?:\/\//i.test(configured.trim())) {
    const clean = configured.trim().replace(/\/+$/, '');
    return clean.endsWith('/api/proxy') ? clean : `${clean}/api/proxy`;
  }
  return `${location.origin}/api/proxy`;
}

function buildProxiedUrl(rawUrl, channel) {
  const uaParam = channel?.userAgent ? `&ua=${encodeURIComponent(channel.userAgent)}` : '';
  const refParam = channel?.referrer ? `&ref=${encodeURIComponent(channel.referrer)}` : '';
  return `${getProxyEndpoint()}?url=${encodeURIComponent(rawUrl)}${uaParam}${refParam}`;
}

function shouldStartWithProxy(rawUrl) {
  if (state.routeMode === 'proxy') return true;
  if (state.routeMode === 'direct') return false;
  return location.protocol === 'https:' && rawUrl.startsWith('http://');
}

function clearKeyframeGate() {
  awaitingKeyframe = false;
  if (keyframeGateTimer) {
    clearTimeout(keyframeGateTimer);
    keyframeGateTimer = null;
  }
}

function releaseNativeVideo() {
  if (nativePlaybackCleanup) {
    try { nativePlaybackCleanup(); } catch (_) {}
    nativePlaybackCleanup = null;
  }
  if (videoEl && videoEl.getAttribute('src')) {
    try {
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
    } catch (_) {}
  }
}

function releaseMpegTs() {
  if (mpegtsPlayer) {
    try { mpegtsPlayer.pause(); } catch (_) {}
    try { mpegtsPlayer.unload(); } catch (_) {}
    try { mpegtsPlayer.detachMediaElement(); } catch (_) {}
    try { mpegtsPlayer.destroy(); } catch (_) {}
    mpegtsPlayer = null;
  }
}

function releaseHls() {
  if (hls) {
    try { hls.stopLoad(); } catch (_) {}
    try { hls.detachMedia(); } catch (_) {}
    try { hls.destroy(); } catch (_) {}
    hls = null;
  }
}

function destroyAllPlayers(options = {}) {
  clearKeyframeGate();
  releaseNativeVideo();
  releaseMpegTs();
  if (!options.keepHls) {
    releaseHls();
  } else if (hls) {
    try { hls.stopLoad(); } catch (_) {}
    try { hls.removeAllListeners(); } catch (_) {}
  }
}

function setOverlay(mode) {
  if (loadingOverlay) loadingOverlay.classList.toggle('hidden', mode !== 'loading');
  if (errorOverlay) errorOverlay.classList.toggle('hidden', mode !== 'error');
  if (pausedOverlay) pausedOverlay.classList.toggle('hidden', mode !== 'paused');
}

function wakePlayerHud() {
  if (!playerShell) return;
  playerShell.classList.remove('idle');
  if (idleTimer) clearTimeout(idleTimer);
  const codecOpen = !document.getElementById('vlc-codec-modal')?.classList.contains('hidden');
  if (state.isPlaying && state.streamActive && !codecOpen) {
    idleTimer = setTimeout(() => playerShell.classList.add('idle'), 3200);
  }
}

function syncAudioOutput() {
  if (!videoEl || awaitingKeyframe) return;
  videoEl.muted = state.isMuted;
  videoEl.volume = state.isMuted ? 0 : Math.min(1, state.volume / 100);
}

function loadChannel(channel) {
  if (!channel || !videoEl) return;
  const token = ++activeLoadToken;
  const profile = getRamBufferProfile();

  state.selectedChannel = channel;
  state.streamActive = false;
  state.isLoading = true;

  updateAmbientFallbackColors(channel);
  clearKeyframeGate();
  releaseNativeVideo();
  releaseMpegTs();
  setOverlay('loading');
  if (unmutePrompt) unmutePrompt.classList.add('hidden');
  videoEl.style.opacity = '0';

  if (statusMsg) statusMsg.textContent = `Tuning ${channel.name}…`;
  if (bufferSub) {
    bufferSub.textContent = profile.isLowRam
      ? 'Low-RAM Smart TV Safe Mode (12 MB ceiling)'
      : 'Negotiating adaptive HD broadcast';
  }

  let useProxyAttempt = shouldStartWithProxy(channel.streamUrl);
  let triedAlternateRoute = false;

  const armKeyframeGate = () => {
    clearKeyframeGate();
    awaitingKeyframe = true;
    videoEl.muted = true;
    videoEl.volume = 0;

    let released = false;
    const releaseAudioGate = () => {
      if (released || token !== activeLoadToken) return;
      released = true;
      videoEl.removeEventListener('loadeddata', onFrameCheck);
      videoEl.removeEventListener('playing', onFrameCheck);
      clearKeyframeGate();
      syncAudioOutput();
      onStreamLive();
    };

    const onFrameCheck = () => {
      if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
        releaseAudioGate();
      }
    };

    videoEl.addEventListener('loadeddata', onFrameCheck);
    videoEl.addEventListener('playing', onFrameCheck);
    // 3.5s audio-only fallback ONLY if media actually buffered (readyState >= 2)
    keyframeGateTimer = setTimeout(() => {
      if (token !== activeLoadToken || released) return;
      if (videoEl.readyState >= 2 && !videoEl.paused) {
        releaseAudioGate();
      }
    }, 3500);
  };

  const attemptVideoPlay = () => {
    if (!videoEl || token !== activeLoadToken) return;
    armKeyframeGate();

    const p = videoEl.play();
    if (p && typeof p.then === 'function') {
      p.catch(() => {
        if (token !== activeLoadToken) return;
        state.isMuted = true;
        videoEl.muted = true;
        videoEl.play().catch(() => {
          if (token !== activeLoadToken) return;
          clearKeyframeGate();
          state.isPlaying = false;
          state.isLoading = false;
          setOverlay('paused');
          updatePlayerUI();
        });
      });
    }
  };

  const startPlayback = () => {
    if (token !== activeLoadToken) return;
    state.usingProxyNow = useProxyAttempt;
    updatePlayerUI();

    const finalSrc = useProxyAttempt
      ? buildProxiedUrl(channel.streamUrl, channel)
      : channel.streamUrl;

    const cleanUrl = channel.streamUrl.split('?')[0].toLowerCase();
    const isFlv = /\.flv$/i.test(cleanUrl);
    const isDirectTs = /\.ts$/i.test(cleanUrl);
    const isNativeMedia = /\.(mp4|m4v|webm|ogg|mp3|aac|flac)$/i.test(cleanUrl);
    const isExtensionlessXtream =
      /\/live\/[^/]+\/[^/]+\/\d+$/i.test(cleanUrl) ||
      (/\/[^/]+\/[^/]+\/\d+$/i.test(cleanUrl) && !/\.(m3u8|mpd|mp4|webm)$/i.test(cleanUrl));

    const tryNativeMedia = (srcUrl) => {
      destroyAllPlayers({ keepHls: false });
      state.activeEngine = 'Native Video';
      updatePlayerUI();

      videoEl.src = srcUrl;
      const onLoadedMeta = () => attemptVideoPlay();
      const onNativeErr = () => {
        if (token !== activeLoadToken) return;
        if (state.routeMode === 'auto' && !triedAlternateRoute) {
          triedAlternateRoute = true;
          useProxyAttempt = !useProxyAttempt;
          startPlayback();
          return;
        }
        showPlaybackError('Unable to play this media stream.');
      };
      videoEl.addEventListener('loadedmetadata', onLoadedMeta, { once: true });
      videoEl.addEventListener('error', onNativeErr, { once: true });
      nativePlaybackCleanup = () => {
        videoEl.removeEventListener('loadedmetadata', onLoadedMeta);
        videoEl.removeEventListener('error', onNativeErr);
      };
      return true;
    };

    const tryMpegTs = (tsRawUrl, containerType = 'mpegts') => {
      if (
        typeof mpegts === 'undefined' ||
        !mpegts.isSupported ||
        !mpegts.isSupported() ||
        (typeof mpegts.getFeatureList === 'function' && !mpegts.getFeatureList().mseLivePlayback)
      ) {
        return false;
      }
      destroyAllPlayers({ keepHls: false });
      state.activeEngine = containerType === 'flv' ? 'FLV Live' : 'MPEG-TS';
      updatePlayerUI();

      const tsSrc = useProxyAttempt ? buildProxiedUrl(tsRawUrl, channel) : tsRawUrl;
      const player = mpegts.createPlayer(
        { type: containerType, isLive: true, url: tsSrc },
        {
          enableWorker: true,
          enableStashBuffer: false,
          lazyLoad: false,
          liveBufferLatencyChasing: true,
          autoCleanupSourceBuffer: true,
          autoCleanupMaxBackwardDuration: 6,
          autoCleanupMinBackwardDuration: 2
        }
      );

      mpegtsPlayer = player;
      player.attachMediaElement(videoEl);
      player.load();
      attemptVideoPlay();

      player.on(mpegts.Events.ERROR, () => {
        if (token !== activeLoadToken) return;
        const canTryDirectOnHttps = !(
          location.protocol === 'https:' &&
          channel.streamUrl.startsWith('http://') &&
          useProxyAttempt
        );
        if (state.routeMode === 'auto' && !triedAlternateRoute && canTryDirectOnHttps) {
          triedAlternateRoute = true;
          useProxyAttempt = !useProxyAttempt;
          startPlayback();
          return;
        }
        const rawIpHint =
          location.protocol === 'https:' &&
          useProxyAttempt &&
          channel.streamUrl.startsWith('http://') &&
          getProxyEndpoint().startsWith(location.origin)
            ? ' Cloudflare Pages blocks HTTP streams that redirect to raw IP addresses (such as line.dndnscloud.ru). Use an HTTPS/domain stream or configure an external Node server.js relay.'
            : '';
        showPlaybackError(
          `This live broadcast feed did not respond or is blocked by the edge relay.${rawIpHint}`
        );
      });
      return true;
    };

    if (isFlv && tryMpegTs(channel.streamUrl, 'flv')) return;
    if ((isDirectTs || isExtensionlessXtream) && tryMpegTs(channel.streamUrl, 'mpegts')) return;
    if (isNativeMedia && tryNativeMedia(finalSrc)) return;

    if (typeof Hls !== 'undefined' && Hls.isSupported()) {
      destroyAllPlayers({ keepHls: true });
      state.activeEngine = 'HLS';
      updatePlayerUI();

      let netRetries = 0;
      let hlsInstance = hls;
      if (!hlsInstance) {
        hlsInstance = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 0,
          maxBufferSize: profile.maxBufferSize,
          maxBufferLength: profile.maxBufferLength,
          maxMaxBufferLength: profile.maxMaxBufferLength,
          liveSyncDuration: 3.5,
          liveMaxLatencyDuration: 8,
          maxLiveSyncPlaybackRate: 1.03,
          manifestLoadingTimeOut: 14000,
          manifestLoadingMaxRetry: 1,
          fragLoadingTimeOut: 18000,
          fragLoadingMaxRetry: 2
        });
        hls = hlsInstance;
        hlsInstance.attachMedia(videoEl);
      } else {
        hlsInstance.stopLoad();
        hlsInstance.removeAllListeners();
        if (!hlsInstance.media) {
          hlsInstance.attachMedia(videoEl);
        }
      }

      hlsInstance.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        if (token !== activeLoadToken) return;
        if (profile.maxCapHeight > 0 && Array.isArray(data?.levels) && data.levels.length > 0) {
          const capIdx = data.levels.reduce(
            (best, lvl, idx) => ((lvl.height || 0) <= profile.maxCapHeight ? idx : best),
            -1
          );
          if (capIdx >= 0) hlsInstance.autoLevelCapping = capIdx;
        } else {
          hlsInstance.autoLevelCapping = -1;
        }
        attemptVideoPlay();
      });

      hlsInstance.on(Hls.Events.ERROR, (_, data) => {
        if (token !== activeLoadToken || !data.fatal) return;

        const maybeRawTs =
          data.details === 'manifestParsingError' ||
          data.details === 'manifestIncompatibleCodecsError' ||
          data.details === 'bufferAddCodecError';

        if (maybeRawTs) {
          const tsCandidate = channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')
            ? channel.streamUrl.replace(/\.m3u8$/, '.ts')
            : channel.streamUrl;
          if (tryMpegTs(tsCandidate, 'mpegts')) return;
        }

        if (state.routeMode === 'auto' && !triedAlternateRoute) {
          triedAlternateRoute = true;
          useProxyAttempt = !useProxyAttempt;
          if (bufferSub) {
            bufferSub.textContent = useProxyAttempt
              ? 'Switching to Edge CORS/HTTPS Relay…'
              : 'Trying direct broadcast route…';
          }
          startPlayback();
          return;
        }

        if (channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')) {
          if (tryMpegTs(channel.streamUrl.replace(/\.m3u8$/, '.ts'), 'mpegts')) return;
        }

        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && netRetries < 1) {
          netRetries++;
          setTimeout(() => {
            if (token === activeLoadToken && hls === hlsInstance) hlsInstance.startLoad();
          }, 1200);
          return;
        }

        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hlsInstance.recoverMediaError();
          return;
        }

        releaseHls();
        showPlaybackError('The upstream broadcaster may be offline or region-restricted. Try switching routes or selecting another channel.');
      });

      hlsInstance.loadSource(finalSrc);
    } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      destroyAllPlayers({ keepHls: false });
      state.activeEngine = 'Native HLS';
      updatePlayerUI();
      videoEl.src = finalSrc;
      const onLoadedMeta = () => attemptVideoPlay();
      const onNativeErr = () => {
        if (token === activeLoadToken) showPlaybackError('Unable to open native HLS stream.');
      };
      videoEl.addEventListener('loadedmetadata', onLoadedMeta, { once: true });
      videoEl.addEventListener('error', onNativeErr, { once: true });
      nativePlaybackCleanup = () => {
        videoEl.removeEventListener('loadedmetadata', onLoadedMeta);
        videoEl.removeEventListener('error', onNativeErr);
      };
    } else {
      showPlaybackError('HLS video streaming is not supported in this browser.');
    }
  };

  startPlayback();
  renderAllViews();
}

function onStreamLive() {
  state.isPlaying = true;
  state.streamActive = true;
  state.isLoading = false;
  if (videoEl) videoEl.style.opacity = '1';
  setOverlay('none');
  if (unmutePrompt) unmutePrompt.classList.toggle('hidden', !state.isMuted);
  updatePlayerUI();
  wakePlayerHud();
  startAmbientSampler();
}

function showPlaybackError(msg) {
  clearKeyframeGate();
  state.isPlaying = false;
  state.streamActive = false;
  state.isLoading = false;
  if (videoEl) videoEl.style.opacity = '0';
  if (unmutePrompt) unmutePrompt.classList.add('hidden');
  const errEl = document.getElementById('error-msg');
  if (errEl) errEl.textContent = msg;
  setOverlay('error');
  if (playerShell) playerShell.classList.remove('idle');
  updatePlayerUI();
}

// ─── PLAYER CONTROLS ──────────────────────────────────────────────────────────
function togglePlay() {
  if (!videoEl) return;
  if (videoEl.paused) {
    state.isPlaying = true;
    videoEl.play().catch(() => {});
    setOverlay('none');
  } else {
    state.isPlaying = false;
    videoEl.pause();
    setOverlay('paused');
  }
  updatePlayerUI();
  wakePlayerHud();
}

function prevChannel() {
  const list = getFilteredChannels();
  const pool = list.length > 0 ? list : CHANNELS;
  const idx = pool.findIndex(c => c.id === state.selectedChannel.id);
  const prevIdx = idx === -1 ? 0 : (idx - 1 + pool.length) % pool.length;
  loadChannel(pool[prevIdx]);
}

function nextChannel() {
  const list = getFilteredChannels();
  const pool = list.length > 0 ? list : CHANNELS;
  const idx = pool.findIndex(c => c.id === state.selectedChannel.id);
  const nextIdx = idx === -1 ? 0 : (idx + 1) % pool.length;
  loadChannel(pool[nextIdx]);
}

function toggleMute() {
  if (!videoEl) return;
  state.isMuted = !state.isMuted;
  if (!state.isMuted && state.volume === 0) state.volume = 80;
  syncAudioOutput();
  if (unmutePrompt) unmutePrompt.classList.toggle('hidden', !state.isMuted || !state.streamActive);
  updatePlayerUI();
}

function unmute() {
  if (state.isMuted) toggleMute();
}

function setVolumeLevel(val) {
  const num = Math.max(0, Math.min(100, Number(val)));
  state.volume = num;
  state.isMuted = num === 0;
  syncAudioOutput();
  if (unmutePrompt && !state.isMuted) unmutePrompt.classList.add('hidden');
  updatePlayerUI();
}

function refreshStream() {
  loadChannel(state.selectedChannel);
}

function toggleProxyMode() {
  const order = ['auto', 'proxy', 'direct'];
  const next = order[(order.indexOf(state.routeMode) + 1) % order.length];
  state.routeMode = next;
  const label = next === 'auto' ? 'Auto' : next === 'proxy' ? 'Edge Relay' : 'Direct';
  showToast(`Network route: ${label}`);
  loadChannel(state.selectedChannel);
}

function cycleAspectRatio() {
  if (!videoEl) return;
  state.aspectIndex = (state.aspectIndex + 1) % 2;
  const isFill = state.aspectIndex === 1;
  videoEl.style.objectFit = isFill ? 'cover' : 'contain';
  const pill = document.getElementById('aspect-pill-btn');
  if (pill) pill.textContent = isFill ? 'Fill' : '16:9';
  showToast(isFill ? 'Video fit: Fill crop' : 'Video fit: Original 16:9');
}

function toggleTheaterMode() {
  state.theaterMode = !state.theaterMode;
  document.getElementById('studio-workspace')?.classList.toggle('theater-mode', state.theaterMode);
}

async function togglePip() {
  if (!videoEl) return;
  try {
    if (document.pictureInPictureElement) await document.exitPictureInPicture();
    else if (document.pictureInPictureEnabled) await videoEl.requestPictureInPicture();
  } catch {
    showToast('Wait for video stream to begin before opening Picture-in-Picture');
  }
}

function goFullscreen() {
  const target = playerShell || videoEl;
  if (!target) return;
  if (!document.fullscreenElement) target.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
}

function toggleCodecInfo() {
  document.getElementById('vlc-codec-modal')?.classList.toggle('hidden');
  wakePlayerHud();
}

function copyStreamMrl() {
  const url = state.selectedChannel?.streamUrl;
  if (!url) return;
  navigator.clipboard?.writeText(url).then(() => {
    const btn = document.getElementById('copy-mrl-btn');
    if (btn) {
      btn.textContent = 'Copied';
      setTimeout(() => { btn.textContent = 'Copy URL'; }, 1800);
    }
    showToast('Stream HLS/M3U8 URL copied');
  });
}

function toggleFavoriteCurrent() {
  const id = state.selectedChannel?.id;
  if (!id) return;
  const exists = state.favorites.includes(id);
  state.favorites = exists
    ? state.favorites.filter(x => x !== id)
    : [...state.favorites, id];
  saveFavorites(state.favorites);
  showToast(exists ? `Removed from Saved Channels` : `Saved ${state.selectedChannel.name}`);
  updatePlayerUI();
  renderAllViews();
}

function updatePlayerUI() {
  const ch = state.selectedChannel;
  if (!ch) return;

  const resShort = (ch.resolution || '1080p').split(' ')[0];
  const hudName = document.getElementById('hud-channel-name');
  if (hudName) hudName.textContent = ch.name;

  const hudPill = document.getElementById('hud-engine-pill');
  if (hudPill) hudPill.textContent = `${resShort} · ${state.activeEngine}`;

  const ppBtn = document.getElementById('play-pause-btn');
  if (ppBtn) {
    ppBtn.innerHTML = state.isPlaying
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
  }

  const muteBtn = document.getElementById('mute-btn');
  if (muteBtn) {
    muteBtn.innerHTML = (state.isMuted || state.volume === 0)
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }

  const volSlider = document.getElementById('vlc-vol-slider');
  if (volSlider) volSlider.value = state.isMuted ? 0 : state.volume;

  const routeLabel = state.routeMode === 'auto'
    ? `Route: Auto${state.usingProxyNow ? ' (Relay)' : ''}`
    : state.routeMode === 'proxy'
      ? 'Route: Relay'
      : 'Route: Direct';
  const proxyBtn = document.getElementById('proxy-pill-btn');
  if (proxyBtn) proxyBtn.textContent = routeLabel;

  const npEmblem = document.getElementById('np-emblem');
  if (npEmblem) npEmblem.innerHTML = renderEmblemHtml(ch, false);

  const npTitle = document.getElementById('now-playing-info');
  if (npTitle) npTitle.textContent = ch.name;

  const npCat = document.getElementById('np-category');
  if (npCat) npCat.textContent = ch.category || 'Live';

  const npRes = document.getElementById('np-res');
  if (npRes) npRes.textContent = ch.resolution || '1080p HD';

  const npProg = document.getElementById('np-program');
  if (npProg) npProg.textContent = ch.nowPlaying || 'Live Broadcast';

  const npUpNextWrap = document.getElementById('np-upnext-wrap');
  const npUpNext = document.getElementById('np-upnext');
  if (npUpNextWrap && npUpNext) {
    if (ch.nextPlaying) {
      npUpNextWrap.style.display = '';
      npUpNext.textContent = ch.nextPlaying;
    } else {
      npUpNextWrap.style.display = 'none';
    }
  }

  const isFav = state.favorites.includes(ch.id);
  const favBtn = document.getElementById('btn-fav-current');
  const favLabel = document.getElementById('fav-btn-label');
  if (favBtn) favBtn.classList.toggle('favorited', isFav);
  if (favLabel) favLabel.textContent = isFav ? 'Saved' : 'Save';

  const savedCountEl = document.getElementById('rail-saved-count');
  if (savedCountEl) savedCountEl.textContent = String(state.favorites.length);

  // Diagnostics
  const cEng = document.getElementById('codec-engine');
  if (cEng) cEng.textContent = state.activeEngine;
  const cRes = document.getElementById('codec-res');
  if (cRes) cRes.textContent = ch.resolution || '1080p HD';
  const cBit = document.getElementById('codec-bitrate');
  if (cBit) cBit.textContent = ch.bitrate || 'Adaptive';
  const cRoute = document.getElementById('codec-route');
  if (cRoute) cRoute.textContent = state.usingProxyNow ? 'Edge Relay' : 'Direct';
  const cMrl = document.getElementById('codec-mrl');
  if (cMrl) cMrl.textContent = ch.streamUrl;
}

// ─── SPOTLIGHT SHELF, YOUTUBE TV TIMELINE MATRIX & DOCK ──────────────────────
const FILTER_TABS = ['All', 'Saved', 'Sports', 'Bangla', 'Hindi/Urdu', 'News', 'Cinema', 'Family'];

function matchesCategory(ch, cat) {
  if (cat === 'All') return true;
  if (cat === 'Saved') return state.favorites.includes(ch.id);
  return (ch.category || '').toLowerCase() === cat.toLowerCase();
}

function getFilteredChannels() {
  const q = state.searchQuery.trim().toLowerCase();
  return CHANNELS.filter(ch => {
    if (!matchesCategory(ch, state.activeCategory)) return false;
    if (!q) return true;
    return (
      ch.name.toLowerCase().includes(q) ||
      (ch.nowPlaying && ch.nowPlaying.toLowerCase().includes(q)) ||
      (ch.category && ch.category.toLowerCase().includes(q))
    );
  });
}

function renderRailCategories() {
  const container = document.getElementById('rail-categories');
  if (!container) return;

  container.innerHTML = RAIL_CATEGORIES.map(cat => {
    const count = CHANNELS.filter(c => matchesCategory(c, cat.id)).length;
    const isActive = state.activeCategory === cat.id;
    return `
      <button type="button" class="rail-item ${isActive ? 'active' : ''}" onclick="handleRailCategory('${cat.id}')">
        <span class="rail-icon" aria-hidden="true">${cat.icon}</span>
        <span class="rail-text">${escapeHtml(cat.label)}</span>
        <span class="rail-badge">${count}</span>
      </button>
    `;
  }).join('');
}

function renderFilterPills() {
  const dockTabs = document.getElementById('dock-tabs');
  const epgTabs = document.getElementById('epg-tabs');

  const html = FILTER_TABS.map(cat => {
    const count = CHANNELS.filter(ch => matchesCategory(ch, cat)).length;
    if (cat === 'Saved' && count === 0 && state.activeCategory !== 'Saved') return '';
    const isActive = state.activeCategory === cat;
    return `<button type="button" class="filter-pill ${isActive ? 'active' : ''}" onclick="setCategoryFilter('${cat}')">${escapeHtml(cat)} (${count})</button>`;
  }).join('');

  if (dockTabs) dockTabs.innerHTML = html;
  if (epgTabs) epgTabs.innerHTML = html;
}

function renderSpotlightShelf() {
  const rail = document.getElementById('spotlight-rail');
  if (!rail) return;

  const featured = CHANNELS.filter(c => c.featured);
  rail.innerHTML = featured.map(ch => {
    const active = ch.id === state.selectedChannel?.id;
    const bg = ch.spotlightBg || `linear-gradient(135deg, ${ch.theme?.[0] || '#1e293b'}, #09090b)`;
    return `
      <button type="button" class="spot-card ${active ? 'active' : ''}" style="background:${bg}" onclick="selectChannelAndWatch('${ch.id}')">
        <div class="spot-top">
          <span class="spot-live-pill"><span class="live-dot"></span>${active ? 'WATCHING' : 'LIVE'}</span>
          <span class="spot-net-tag">${escapeHtml(ch.mark ? `${ch.mark[0]} ${ch.mark[1]}` : ch.name)}</span>
        </div>
        <div class="spot-bottom">
          <div class="spot-program">${escapeHtml(ch.nowPlaying)}</div>
          <div class="spot-meta-row">
            <span>${escapeHtml(ch.name)}</span>
            <span>${escapeHtml(ch.resolution || '1080p HD')}</span>
          </div>
          <div class="spot-progress">
            <div class="spot-progress-fill" style="width:${ch.nowPlayingProgress || 50}%"></div>
          </div>
        </div>
      </button>
    `;
  }).join('');
}

function scrollShelf(dir) {
  const rail = document.getElementById('spotlight-rail');
  if (!rail) return;
  rail.scrollBy({ left: dir * 640, behavior: 'smooth' });
}

function renderDockList(filtered) {
  const listEl = document.getElementById('dock-list');
  const countEl = document.getElementById('dock-count');
  if (countEl) countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'channel' : 'channels'}`;
  if (!listEl) return;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div style="padding:2.5rem 1rem;text-align:center;color:var(--text-muted);font-size:0.8125rem">No matching channels.</div>`;
    return;
  }

  listEl.innerHTML = filtered.map(ch => {
    const active = ch.id === state.selectedChannel?.id;
    const resTag = (ch.resolution || 'HD').includes('4K') ? '4K' : 'HD';
    return `
      <button type="button" class="dock-item ${active ? 'active' : ''}" onclick="tuneChannelInPlace('${ch.id}')" role="option" aria-selected="${active}">
        ${renderEmblemHtml(ch, true)}
        <span class="dock-meta">
          <span class="dock-ch-name">${escapeHtml(ch.name)}</span>
          <span class="dock-ch-sub">${escapeHtml(ch.nowPlaying)}</span>
        </span>
        ${active
          ? `<span class="eq-bars" aria-label="Playing"><span></span><span></span><span></span></span>`
          : `<span class="dock-hd">${resTag}</span>`
        }
      </button>
    `;
  }).join('');
}

function formatSlotTime(dateObj) {
  return dateObj.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function renderTimeRuler() {
  const ruler = document.getElementById('epg-time-ruler');
  const clockLabel = document.getElementById('live-clock-label');
  if (!ruler) return;

  const now = new Date();
  if (clockLabel) {
    clockLabel.textContent = `ON AIR · ${formatSlotTime(now)}`;
  }

  const slot1 = new Date(now);
  slot1.setMinutes(now.getMinutes() < 30 ? 0 : 30, 0, 0);
  const slot2 = new Date(slot1.getTime() + 30 * 60000);
  const slot3 = new Date(slot1.getTime() + 60 * 60000);

  ruler.innerHTML = `
    <div class="ruler-ch-head">NETWORK</div>
    <div class="ruler-slots">
      <div class="ruler-slot"><span class="live-dot"></span>NOW (${formatSlotTime(slot1)})</div>
      <div class="ruler-slot">${formatSlotTime(slot2)}</div>
      <div class="ruler-slot later-slot">${formatSlotTime(slot3)}</div>
    </div>
  `;
}

function renderEpgMatrix(filtered) {
  const body = document.getElementById('epg-matrix-body');
  if (!body) return;

  if (filtered.length === 0) {
    body.innerHTML = `<div style="padding:3rem 1.5rem;text-align:center;color:var(--text-secondary)">No channels match your current filter.</div>`;
    return;
  }

  body.innerHTML = filtered.map(ch => {
    const sel = ch.id === state.selectedChannel?.id;
    const pct = Math.max(12, Math.min(94, Number(ch.nowPlayingProgress) || 50));
    return `
      <div class="matrix-row ${sel ? 'selected' : ''}" onclick="selectChannelAndWatch('${ch.id}')">
        <div class="matrix-ch-cell">
          ${renderEmblemHtml(ch, true)}
          <div class="matrix-ch-info">
            <div class="matrix-ch-name">${escapeHtml(ch.name)}</div>
            <div class="matrix-ch-sub">${escapeHtml(ch.category)} · ${escapeHtml(ch.resolution || '1080p HD')}</div>
          </div>
        </div>

        <div class="matrix-programs">
          <div class="prog-slot on-now">
            <div class="prog-tag">${sel ? '● PLAYING NOW' : '● LIVE'}</div>
            <div class="prog-title">${escapeHtml(ch.nowPlaying)}</div>
            <div class="prog-mini-bar"><div class="prog-mini-fill" style="width:${pct}%"></div></div>
          </div>

          <div class="prog-slot">
            <div class="prog-tag">UP NEXT</div>
            <div class="prog-title">${escapeHtml(ch.nextPlaying || 'Live Broadcast Continuation')}</div>
          </div>

          <div class="prog-slot later-slot">
            <div class="prog-tag">LATER</div>
            <div class="prog-title">${escapeHtml(ch.laterPlaying || 'Scheduled Programming')}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderEpgCards(filtered) {
  const grid = document.getElementById('channel-grid');
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:3rem;text-align:center;color:var(--text-secondary)">No channels match your filter.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(ch => {
    const sel = ch.id === state.selectedChannel?.id;
    const pct = Math.max(10, Math.min(95, Number(ch.nowPlayingProgress) || 50));
    return `
      <article class="epg-card ${sel ? 'selected' : ''}" onclick="selectChannelAndWatch('${ch.id}')">
        <div class="epg-card-top">
          <div class="epg-ch-left">
            ${renderEmblemHtml(ch, true)}
            <div style="min-width:0">
              <h3 class="epg-ch-title">${escapeHtml(ch.name)}</h3>
              <p class="epg-ch-cat">${escapeHtml(ch.category)} · ${escapeHtml(ch.resolution || '1080p HD')}</p>
            </div>
          </div>
          <span class="epg-status-pill">${sel ? 'Playing' : 'Tune'}</span>
        </div>

        <div class="epg-schedule-box">
          <div class="epg-now-title">${escapeHtml(ch.nowPlaying)}</div>
          <div class="epg-bar"><div class="epg-bar-fill" style="width:${pct}%"></div></div>
          <div class="epg-next-row">Up next: ${escapeHtml(ch.nextPlaying || '24/7 Live Feed')}</div>
        </div>
      </article>
    `;
  }).join('');
}

function setGuideView(mode) {
  state.guideView = mode;
  document.getElementById('view-btn-matrix')?.classList.toggle('active', mode === 'matrix');
  document.getElementById('view-btn-cards')?.classList.toggle('active', mode === 'cards');
  document.getElementById('epg-matrix-wrap')?.classList.toggle('hidden', mode !== 'matrix');
  document.getElementById('channel-grid')?.classList.toggle('hidden', mode !== 'cards');
}

function renderAllViews() {
  const filtered = getFilteredChannels();
  renderRailCategories();
  renderFilterPills();
  renderSpotlightShelf();
  renderDockList(filtered);
  renderTimeRuler();
  renderEpgMatrix(filtered);
  renderEpgCards(filtered);
}

function setCategoryFilter(cat) {
  state.activeCategory = cat;
  renderAllViews();
}

function syncSearch(val) {
  state.searchQuery = val || '';
  const globalInput = document.getElementById('global-search-input');
  const guideInput = document.getElementById('channel-search');
  if (globalInput && globalInput.value !== state.searchQuery) globalInput.value = state.searchQuery;
  if (guideInput && guideInput.value !== state.searchQuery) guideInput.value = state.searchQuery;
  renderAllViews();
}

function tuneChannelInPlace(id) {
  const ch = CHANNELS.find(c => c.id === id);
  if (ch) loadChannel(ch);
}

function selectChannelAndWatch(id) {
  const ch = CHANNELS.find(c => c.id === id);
  if (!ch) return;
  loadChannel(ch);
  document.getElementById('watch')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── M3U WORKBENCH ────────────────────────────────────────────────────────────
function setM3uBanner(type, message) {
  const errEl = document.getElementById('m3u-error');
  const okEl = document.getElementById('m3u-success');
  if (errEl) {
    errEl.classList.toggle('hidden', type !== 'error');
    if (type === 'error') errEl.textContent = message;
  }
  if (okEl) {
    okEl.classList.toggle('hidden', type !== 'success');
    if (type === 'success') okEl.textContent = message;
  }
}

function parseM3uText(text) {
  const lines = text.split(/\r?\n/);
  const list = [];
  let cur = {};

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF:')) {
      const commaIdx = line.lastIndexOf(',');
      const name = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : '';
      const groupMatch = line.match(/group-title="([^"]+)"/i) || line.match(/category="([^"]+)"/i);
      const uaMatch = line.match(/http-user-agent="([^"]+)"/i) || line.match(/user-agent="([^"]+)"/i);
      const refMatch = line.match(/http-referrer="([^"]+)"/i) || line.match(/referrer="([^"]+)"/i);

      cur = {
        ...cur,
        name: name || cur.name || `Stream ${list.length + 1}`,
        category: groupMatch ? groupMatch[1] : (cur.category || 'Custom'),
        userAgent: uaMatch ? uaMatch[1] : cur.userAgent,
        referrer: refMatch ? refMatch[1] : cur.referrer
      };
    } else if (line.startsWith('#EXTVLCOPT:')) {
      const opt = line.slice(11).trim();
      if (opt.toLowerCase().startsWith('http-user-agent=')) cur.userAgent = opt.slice(16).trim();
      else if (opt.toLowerCase().startsWith('http-referrer=')) cur.referrer = opt.slice(14).trim();
    } else if (/^https?:\/\//i.test(line)) {
      list.push({
        name: cur.name || `Live Stream ${list.length + 1}`,
        url: line,
        category: cur.category || 'Custom',
        userAgent: cur.userAgent,
        referrer: cur.referrer
      });
      cur = {};
    }
  }
  return list;
}

async function parseM3u() {
  const input = document.getElementById('m3u-input');
  const btn = document.getElementById('parse-btn');
  if (!input) return;

  const raw = input.value.trim();
  if (!raw) {
    setM3uBanner('error', 'Paste #EXTM3U content, enter a playlist URL, or upload an .m3u file first.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Parsing…';
  }
  setM3uBanner('none', '');

  try {
    let content = raw;
    const isSingleUrl = /^https?:\/\/\S+$/i.test(raw) && !raw.includes('\n');
    if (isSingleUrl && /\.(m3u|txt)(\?|$)/i.test(raw)) {
      let res;
      try {
        res = await fetch(raw);
      } catch {
        res = await fetch(`${location.origin}/api/proxy?url=${encodeURIComponent(raw)}`);
      }
      if (!res || !res.ok) throw new Error('Could not fetch remote M3U playlist URL.');
      content = await res.text();
    }

    const channels = parseM3uText(content);
    if (!channels.length) throw new Error('No playable http/https streams found in input.');

    state.parsedChannels = channels;
    state.parsedGroup = 'All';
    renderParsedSection();
    setM3uBanner('success', `Loaded ${channels.length} ${channels.length === 1 ? 'stream' : 'streams'} into local session. Click any item below to play.`);
  } catch (err) {
    setM3uBanner('error', err.message || 'Unable to parse M3U playlist.');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Parse & Load';
    }
  }
}

function handleM3uFileUpload(event) {
  const file = event.target?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const input = document.getElementById('m3u-input');
    const nameLabel = document.querySelector('.editor-filename');
    if (nameLabel) nameLabel.textContent = file.name;
    if (input && typeof reader.result === 'string') {
      input.value = reader.result;
      parseM3u();
    }
  };
  reader.readAsText(file);
}

function loadSampleM3u() {
  const input = document.getElementById('m3u-input');
  const nameLabel = document.querySelector('.editor-filename');
  if (nameLabel) nameLabel.textContent = 'demo-streams.m3u8';
  if (input) {
    input.value = SAMPLE_M3U;
    parseM3u();
  }
}

function clearM3u() {
  const input = document.getElementById('m3u-input');
  if (input) input.value = '';
  state.parsedChannels = [];
  document.getElementById('parsed-section')?.classList.add('hidden');
  setM3uBanner('none', '');
}

function renderParsedSection() {
  const sec = document.getElementById('parsed-section');
  if (!sec) return;
  sec.classList.remove('hidden');

  const countLabel = document.getElementById('parsed-count-label');
  if (countLabel) countLabel.textContent = `${state.parsedChannels.length} streams ready in local memory`;

  const groups = ['All', ...Array.from(new Set(state.parsedChannels.map(c => c.category || 'Custom')))];
  const gTabs = document.getElementById('group-tabs');
  if (gTabs) {
    gTabs.innerHTML = groups.map(g => `
      <button type="button" class="filter-pill ${g === state.parsedGroup ? 'active' : ''}" onclick="setParsedGroup('${escapeHtml(g)}')">${escapeHtml(g)}</button>
    `).join('');
  }

  const grid = document.getElementById('parsed-grid');
  if (!grid) return;

  const filtered = state.parsedGroup === 'All'
    ? state.parsedChannels
    : state.parsedChannels.filter(c => (c.category || 'Custom') === state.parsedGroup);

  grid.innerHTML = filtered.map((ch, i) => `
    <div class="parsed-card" onclick="playParsedChannel(${i})">
      <div style="min-width:0">
        <div class="parsed-name">${escapeHtml(ch.name)}</div>
        <div class="parsed-group">${escapeHtml(ch.category || 'Custom')}</div>
      </div>
      <span class="parsed-play" aria-hidden="true">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
      </span>
    </div>
  `).join('');
}

function setParsedGroup(group) {
  state.parsedGroup = group;
  renderParsedSection();
}

function playParsedChannel(idx) {
  const filtered = state.parsedGroup === 'All'
    ? state.parsedChannels
    : state.parsedChannels.filter(c => (c.category || 'Custom') === state.parsedGroup);
  const item = filtered[idx];
  if (!item) return;

  loadChannel({
    id: `m3u-${idx}-${Date.now()}`,
    name: item.name,
    mark: [item.name.slice(0, 4).toUpperCase(), 'M3U'],
    theme: ['#2563eb', '#1e1b4b'],
    streamUrl: item.url,
    userAgent: item.userAgent || 'VLC/3.0.18 LibVLC/3.0.18',
    referrer: item.referrer,
    category: item.category || 'Custom',
    nowPlaying: `${item.name} — Custom M3U Stream`,
    nextPlaying: '',
    resolution: 'Adaptive HD',
    bitrate: 'Adaptive'
  });

  document.getElementById('watch')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── APK METADATA, SETUP TABS & FAQ ───────────────────────────────────────────
function copyApkLink() {
  navigator.clipboard?.writeText(DROPBOX_DIRECT_APK).then(() => {
    showToast('Direct Dropbox APK link copied to clipboard');
  });
}

function setStepTab(mode, btnEl) {
  document.querySelectorAll('#step-tabs .seg-tab').forEach(btn => {
    btn.classList.toggle('active', btn === btnEl);
  });
  const container = document.getElementById('step-content');
  if (container && SETUP_STEPS[mode]) container.innerHTML = SETUP_STEPS[mode];
}

function fetchAppUpdateMetadata() {
  fetch('/api/app-update')
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data || !data.versionName) return;

      const verPill = document.getElementById('ver-pill');
      if (verPill) verPill.textContent = `Android & Google TV · v${data.versionName}`;

      const verCode = document.getElementById('ver-code');
      if (verCode && data.versionCode) {
        verCode.textContent = `Build ${data.versionCode} · Android 6.0+ · Fire TV`;
      }

      const notesText = (data.changelog || data.releaseNotes || '').trim();
      const box = document.getElementById('update-info-box');
      const verName = document.getElementById('ver-name');
      const body = document.getElementById('changelog-body');
      if (box && body && notesText) {
        if (verName) verName.textContent = `v${data.versionName}`;
        body.innerHTML = notesText
          .split(/\r?\n/)
          .map(l => l.replace(/^[•\-*]+\s*/, '').trim())
          .filter(Boolean)
          .map(l => `<div>&bull; ${escapeHtml(l)}</div>`)
          .join('');
        box.classList.remove('hidden');
      }
    })
    .catch(() => {});
}

function renderFaq() {
  const list = document.getElementById('faq-list');
  if (!list) return;

  list.innerHTML = FAQS.map((item, idx) => {
    const isOpen = state.openFaqIdx === idx;
    return `
      <div class="faq-item ${isOpen ? 'open' : ''}">
        <button type="button" class="faq-q" onclick="toggleFaq(${idx})" aria-expanded="${isOpen}">
          <span>${escapeHtml(item.q)}</span>
          <span class="faq-chevron" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>
          </span>
        </button>
        <div class="faq-a-wrap">
          <div class="faq-a">${escapeHtml(item.a)}</div>
        </div>
      </div>
    `;
  }).join('');
}

function toggleFaq(idx) {
  state.openFaqIdx = state.openFaqIdx === idx ? -1 : idx;
  renderFaq();
}

// ─── NAVIGATION OBSERVERS & SHORTCUTS ─────────────────────────────────────────
function initObserversAndShortcuts() {
  const sections = ['watch', 'spotlight', 'channels', 'm3u', 'apk', 'faq'];
  const chromeTabs = Array.from(document.querySelectorAll('.chrome-tab'));
  const mobTabs = Array.from(document.querySelectorAll('.mob-tab'));

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        chromeTabs.forEach(t => t.classList.toggle('active', t.dataset.nav === id));
        mobTabs.forEach(t => t.classList.toggle('active', t.dataset.mob === id));
      });
    },
    { rootMargin: '-30% 0px -58% 0px' }
  );

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  if (playerShell) {
    ['mousemove', 'pointerdown', 'touchstart', 'focusin'].forEach(ev => {
      playerShell.addEventListener(ev, wakePlayerHud, { passive: true });
    });
    playerShell.addEventListener('mouseleave', () => {
      if (state.isPlaying && state.streamActive) {
        const codecOpen = !document.getElementById('vlc-codec-modal')?.classList.contains('hidden');
        if (!codecOpen) playerShell.classList.add('idle');
      }
    });
  }

  if (videoEl) {
    videoEl.addEventListener('click', togglePlay);
  }

  document.addEventListener('keydown', e => {
    const tag = (e.target?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || e.target?.isContentEditable;

    if (e.key === 'Escape') {
      document.getElementById('vlc-codec-modal')?.classList.add('hidden');
      closeMobileRail();
      if (isTyping) e.target.blur();
      return;
    }

    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      document.getElementById('global-search-input')?.focus();
    } else if (e.key === ' ' || e.key.toLowerCase() === 'k') {
      if (tag !== 'button' && tag !== 'a') {
        e.preventDefault();
        togglePlay();
      }
    } else if (e.key.toLowerCase() === 'm') {
      toggleMute();
    } else if (e.key.toLowerCase() === 'f') {
      goFullscreen();
    } else if (e.key.toLowerCase() === 't') {
      toggleTheaterMode();
    } else if (e.key === '[') {
      prevChannel();
    } else if (e.key === ']') {
      nextChannel();
    }
  });
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
function init() {
  const yearEl = document.getElementById('copy-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const stepContent = document.getElementById('step-content');
  if (stepContent) stepContent.innerHTML = SETUP_STEPS.mobile;

  renderFaq();
  initObserversAndShortcuts();
  fetchAppUpdateMetadata();
  setInterval(renderTimeRuler, 30000);

  const hashMatch = location.hash.match(/\?q=([^&]+)/);
  if (hashMatch) syncSearch(decodeURIComponent(hashMatch[1]));

  loadChannel(CHANNELS[0]);
}

document.addEventListener('DOMContentLoaded', init);
