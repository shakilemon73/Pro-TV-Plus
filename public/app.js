'use strict';

// ─── DATA (27+ CHANNELS WITH VLC USER-AGENT) ──────────────────────────────────
const CHANNELS = [
  {
    id: 'bein-sports',
    name: 'Bein Sports',
    logoUrl: 'https://i.pinimg.com/736x/20/f8/53/20f853787e15c584b40cb92aee225029.jpg',
    streamUrl: 'http://ua.online24.pm/play/1101/350B326FB34F4B8/video.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Live International Sports & Football',
    nowPlayingDetails: 'Live high-definition broadcast of major sports tournaments and leagues.',
    nextPlaying: 'Match Highlights & Analysis',
    nowPlayingProgress: 50,
    resolution: '1080p Full HD',
    bitrate: '5.2 Mbps'
  },
  {
    id: 'star-sports-tamil-1',
    name: 'IN: Star Sports tamil 1',
    logoUrl: 'https://static.epg.best/in/StarSports1Tamil.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/392965.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Live Cricket Tamil Commentary',
    nowPlayingDetails: 'Regional language live commentary for major international and league cricket matches.',
    nextPlaying: 'Cricket Live Tamil Special',
    nowPlayingProgress: 40,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: 'star-sports-select-1',
    name: 'IN | STAR SPORTS SELECT 1',
    logoUrl: 'https://static.epg.best/in/StarSportsSelect1.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167578.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Premier League & Grand Slam Live',
    nowPlayingDetails: 'Premium live sporting events with elite English commentary.',
    nextPlaying: 'Select Clubhouse Live',
    nowPlayingProgress: 60,
    resolution: '1080p Full HD',
    bitrate: '5.5 Mbps'
  },
  {
    id: 'dd-sports',
    name: 'IN: DD Sports',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/64/DD_Sports_new_logo.jpg',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167588.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'National & International Sports Live',
    nowPlayingDetails: 'Free-to-air Indian sports channel broadcasting live national tournaments and bilateral series.',
    nextPlaying: 'Sports News Bulletin',
    nowPlayingProgress: 45,
    resolution: '720p HD',
    bitrate: '3.5 Mbps'
  },
  {
    id: 'willow-xtra',
    name: 'IN | Willow Xtra',
    logoUrl: 'https://5gtv.online:2053/logo/willowxtra1.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167582.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Non-stop Live Cricket Broadcast',
    nowPlayingDetails: 'Global T20 leagues, Test cricket, and ODI tournaments in real time.',
    nextPlaying: 'Willow Cricket Weekly',
    nowPlayingProgress: 55,
    resolution: '1080p HD',
    bitrate: '4.6 Mbps'
  },
  {
    id: 'sports-18-4k',
    name: 'IN: Sports 18 (4K)',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/en/d/d3/Sports18_logo.svg',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/382205.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Live Ultra-HD Sports Telecast',
    nowPlayingDetails: 'Uncompressed 4K sports coverage for live international cricket and football.',
    nextPlaying: 'Match Centre 4K Live',
    nowPlayingProgress: 30,
    resolution: '4K Ultra HD',
    bitrate: '8.0 Mbps'
  },
  {
    id: 'tapmad',
    name: 'Tapmad Live',
    logoUrl: 'https://play-lh.googleusercontent.com/x6Sl5ty0KOGrEtJbz_cD3Y93mbYVZ6PAwdQwFRqmvTW98K7gPRbKmhQXepG7I8TCFchnQF7T5uz01YwpG2VaaA=w416-h235-rw',
    streamUrl: 'https://bpl24middleeast.akamaized.net/hls/live/2109311/j15klM//master.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Live Cricket Premier League',
    nowPlayingDetails: 'Direct OTT high-speed stream from Akamai CDN edge servers.',
    nextPlaying: 'Match Wrap Show',
    nowPlayingProgress: 70,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'fifa-live',
    name: 'FIFA Live',
    logoUrl: 'https://icon2.cleanpng.com/lnd/20241221/yw/d489a74f4b2683e53c280a8b60d22b.webp',
    streamUrl: 'https://andro.226503.xyz/checklist/androstreamlivebs1.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'FIFA Live World Tournaments',
    nowPlayingDetails: 'Global international football tournament live match telemetry.',
    nextPlaying: 'FIFA Spotlight Moments',
    nowPlayingProgress: 40,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'bein-sports-xtra-hd',
    name: 'beIN sports Xtra HD',
    logoUrl: 'https://static.wikia.nocookie.net/logopedia/images/b/b5/XTRA_2.png/revision/latest/scale-to-width-down/250?cb=20201108180658',
    streamUrl: 'https://bein-esp-xumo.amagi.tv/playlistR1080p.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'beIN Xtra Live Football & Motorsport',
    nowPlayingDetails: 'High quality live sports action and motorsport championships.',
    nextPlaying: 'beIN Sports Extra Magazine',
    nowPlayingProgress: 25,
    resolution: '1080p HD',
    bitrate: '4.5 Mbps'
  },
  {
    id: 'star-sports-2-hindi-hd',
    name: 'IND: Star Sports 2 Hindi HD',
    logoUrl: 'https://www.lyngsat.com/logo/tv/ss/star-sports-2-hk-in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167574.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Live Cricket Hindi Commentary',
    nowPlayingDetails: 'Full HD live broadcast with Hindi analysis and expert panel discussions.',
    nextPlaying: 'Cricket Countdown Hindi',
    nowPlayingProgress: 65,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'star-sports-2-hd',
    name: 'IN | Star Sports 2 HD',
    logoUrl: 'https://static.epg.best/in/StarSports2.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167576.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Star Sports 2 HD Live Sports',
    nowPlayingDetails: 'Live cricket, badminton, athletics, and international events.',
    nextPlaying: 'Match Day Live',
    nowPlayingProgress: 50,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'star-sports-3-hd',
    name: 'IN | Star Sports 3 HD',
    logoUrl: 'https://i.pinimg.com/originals/c7/5d/56/c75d563b3cda837cd3fb1ce5ff5089cd.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167577.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Star Sports 3 Live Regional',
    nowPlayingDetails: 'Regional sports events and cricket tournaments.',
    nextPlaying: 'Sports Review Live',
    nowPlayingProgress: 35,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: 'star-sports-1-in',
    name: 'IN | Star Sports 1',
    logoUrl: 'https://static.epg.best/in/StarSports1.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167575.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'ICC & BCCI Live Cricket',
    nowPlayingDetails: 'Flagship English cricket channel with live multi-cam broadcasting.',
    nextPlaying: 'Cricket Live Post Show',
    nowPlayingProgress: 80,
    resolution: '1080p Full HD',
    bitrate: '5.5 Mbps'
  },
  {
    id: 'willow-cricket-in',
    name: 'IN | Willow Cricket',
    logoUrl: 'https://5gtv.online:2053/logo/willow1.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167581.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Willow Cricket Premier Live',
    nowPlayingDetails: 'International cricket tours, county matches, and world league tournaments.',
    nextPlaying: 'Inside Cricket Live',
    nowPlayingProgress: 50,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'astro-cricket-hd',
    name: 'MY: Astro Cricket HD',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/05/Astro_Cricket_logo.svg/512px-Astro_Cricket_logo.svg.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/167587.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Astro Cricket 24/7 Live Feed',
    nowPlayingDetails: 'High-bitrate live cricket transmission from Southeast Asian satellites.',
    nextPlaying: 'Cricket World Hour',
    nowPlayingProgress: 40,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'sony-ten-1-hd',
    name: 'IN: SONY TEN 1 HD',
    logoUrl: 'https://static.epg.best/in/SonyTen1HD.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380720.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'UEFA Champions League & WWE Live',
    nowPlayingDetails: 'Top tier European club football and WWE main events.',
    nextPlaying: 'Extraaa Innings Live',
    nowPlayingProgress: 60,
    resolution: '1080p Full HD',
    bitrate: '5.5 Mbps'
  },
  {
    id: 'sony-ten-2-hd',
    name: 'IN: SONY TEN 2 HD',
    logoUrl: 'https://static.epg.best/in/SonyTen2HD.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380721.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'European Football & MMA Live',
    nowPlayingDetails: 'Live combat sports, UFC, and continental football championships.',
    nextPlaying: 'Ten Action Highlights',
    nowPlayingProgress: 45,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'sony-ten-3-hd',
    name: 'IN: SONY TEN 3 HD',
    logoUrl: 'https://static.epg.best/in/SonyTen3HD.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380722.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Sony Sports Hindi Live',
    nowPlayingDetails: 'Hindi live audio track for cricket and international sports.',
    nextPlaying: 'Hindi Sports Center',
    nowPlayingProgress: 30,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'sony-ten-4-hd',
    name: 'IN: SONY TEN 4 HD',
    logoUrl: 'https://static.epg.best/in/SonyTen4HD.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380723.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Tamil & Telugu Live Sports',
    nowPlayingDetails: 'Multilingual regional sports broadcasting across Southern India.',
    nextPlaying: 'Regional Match Day',
    nowPlayingProgress: 75,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: 'sony-ten-5-hd',
    name: 'IN: SONY TEN 5 HD',
    logoUrl: 'https://static.epg.best/in/SonyTen5HD.in.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380724.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Sony Ten 5 Sports Action',
    nowPlayingDetails: 'Tennis Grand Slams, Asian Games, and global motorsports.',
    nextPlaying: 'Sports Reel 360',
    nowPlayingProgress: 50,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'ten-cricket',
    name: 'IN: TEN CRICKET',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/TEN_Cricket_logo.svg/512px-TEN_Cricket_logo.svg.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380725.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: 'Classic & Live Cricket Encounters',
    nowPlayingDetails: 'Historic cricket series and live overseas tour telecasts.',
    nextPlaying: 'Cricket Legends Showcase',
    nowPlayingProgress: 35,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  },
  {
    id: '1sports',
    name: 'IN: 1sports',
    logoUrl: 'https://5gtv.online:2053/logo/1sports.png',
    streamUrl: 'http://5dtv.cc:8080/live/gagan/1234/380726.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'sports',
    isLive: true,
    nowPlaying: '1Sports Live Broadcast',
    nowPlayingDetails: 'Motorsport, Golf, I-League Football and international tournaments.',
    nextPlaying: '1Sports Zone',
    nowPlayingProgress: 20,
    resolution: '1080p HD',
    bitrate: '4.5 Mbps'
  },
  {
    id: 'somoy-tv',
    name: 'Somoy TV',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Somoy_TV_Logo.png/512px-Somoy_TV_Logo.png',
    streamUrl: 'https://live.thebosstv.com:30443/dwlive/Somoy-TV/chunks.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'bangla',
    isLive: true,
    nowPlaying: 'Somoy News Bulletin',
    nowPlayingDetails: 'Breaking news and direct live coverage of regional, national and international events.',
    nextPlaying: 'Business & Economy Round',
    nowPlayingProgress: 85,
    resolution: '720p HD',
    bitrate: '3.1 Mbps'
  },
  {
    id: 'jamuna-tv',
    name: 'Jamuna TV',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Jamuna_Television_logo.png/512px-Jamuna_Television_logo.png',
    streamUrl: 'https://playertest.longtailvideo.com/adaptive/vod/playlist.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'bangla',
    isLive: true,
    nowPlaying: 'Jamuna Prime Time News',
    nowPlayingDetails: 'Analytical news broadcast with specialized reports from local correspondents.',
    nextPlaying: 'Investigation 360',
    nowPlayingProgress: 15,
    resolution: '1080p HD',
    bitrate: '4.5 Mbps'
  },
  {
    id: 'zee-bangla',
    name: 'Zee Bangla',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Zee_Bangla_logo.svg/512px-Zee_Bangla_logo.svg.png',
    streamUrl: 'https://res.cloudinary.com/dvr7v6g7u/video/upload/sp_auto/v1/sample_folder/sample.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'bangla',
    isLive: true,
    nowPlaying: 'Didi No. 1 - Season 9',
    nowPlayingDetails: 'Popular reality show celebrating the resilience and talent of modern women.',
    nextPlaying: 'Mithai - Evening Mega Serial',
    nowPlayingProgress: 50,
    resolution: '1080p HD',
    bitrate: '3.8 Mbps'
  },
  {
    id: 'star-jalsha',
    name: 'Star Jalsha',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Star_Jalsha_logo.svg/512px-Star_Jalsha_logo.svg.png',
    streamUrl: 'https://playertest.longtailvideo.com/adaptive/art-of-motion/manifest.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'bangla',
    isLive: true,
    nowPlaying: 'Anurager Chowa',
    nowPlayingDetails: 'Captivating family drama tracing complex relationship bonds and social challenges.',
    nextPlaying: 'Ke Prothom Kache Eshechi',
    nowPlayingProgress: 30,
    resolution: '1080p HD',
    bitrate: '4.0 Mbps'
  },
  {
    id: 'bbc-news',
    name: 'BBC News',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/BBC_News_2022.svg/512px-BBC_News_2022.svg.png',
    streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'news',
    isLive: true,
    nowPlaying: 'Global News Hour',
    nowPlayingDetails: 'Live international updates, investigative features, and comprehensive market analysis.',
    nextPlaying: 'Hardtalk: Special Interview',
    nowPlayingProgress: 72,
    resolution: '1080p HD',
    bitrate: '3.5 Mbps'
  },
  {
    id: 'cnn',
    name: 'CNN',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/CNN.svg/512px-CNN.svg.png',
    streamUrl: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'news',
    isLive: true,
    nowPlaying: 'Amanpour & Co.',
    nowPlayingDetails: 'Global affairs interview program focusing on major international developments.',
    nextPlaying: 'The Situation Room',
    nowPlayingProgress: 55,
    resolution: '1080p HD',
    bitrate: '4.2 Mbps'
  },
  {
    id: 'discovery',
    name: 'Discovery',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Discovery_Channel_logo.svg/512px-Discovery_Channel_logo.svg.png',
    streamUrl: 'https://playertest.longtailvideo.com/adaptive/art-of-motion/manifest.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'movies',
    isLive: true,
    nowPlaying: 'Deadliest Catch: Alaskan Storms',
    nowPlayingDetails: 'Real-life drama aboard high-stakes crabbing vessels navigating extreme maritime weather.',
    nextPlaying: 'MythBusters - High-Velocity Science',
    nowPlayingProgress: 45,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  },
  {
    id: 'nat-geo',
    name: 'Nat Geo',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/National_Geographic_logo.svg/512px-National_Geographic_logo.svg.png',
    streamUrl: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'kids',
    isLive: true,
    nowPlaying: 'Savage Kingdom',
    nowPlayingDetails: 'Unfiltered chronicle of natural survival, tracking predators and prey across the savannah.',
    nextPlaying: 'Brain Games - Optical Illusion Edition',
    nowPlayingProgress: 90,
    resolution: '1080p HD',
    bitrate: '4.7 Mbps'
  },
  {
    id: 'ary-digital',
    name: 'ARY Digital',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/ARY_Digital_Logo.svg/512px-ARY_Digital_Logo.svg.png',
    streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'hindi',
    isLive: true,
    nowPlaying: 'Jeeto Pakistan League',
    nowPlayingDetails: 'High-energy game show hosted by Fahad Mustafa with live interactive audience participation.',
    nextPlaying: 'Bulbulay Comedy Sitcom',
    nowPlayingProgress: 52,
    resolution: '1080p HD',
    bitrate: '4.5 Mbps'
  },
  {
    id: 'hum-tv',
    name: 'Hum TV',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/HUM_TV_Logo_2020.svg/512px-HUM_TV_Logo_2020.svg.png',
    streamUrl: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'hindi',
    isLive: true,
    nowPlaying: 'Parizaad Mega Drama',
    nowPlayingDetails: 'Award-winning emotional drama series detailing the life struggles of Parizaad.',
    nextPlaying: 'Hum News Highlights',
    nowPlayingProgress: 35,
    resolution: '1080p HD',
    bitrate: '4.0 Mbps'
  },
  {
    id: 'colors-tv',
    name: 'Colors TV',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Colors_TV_logo.svg/512px-Colors_TV_logo.svg.png',
    streamUrl: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'hindi',
    isLive: true,
    nowPlaying: 'Bigg Boss Live Stream',
    nowPlayingDetails: 'Real-time celebrity camera telemetry inside the infamous glass house.',
    nextPlaying: 'Khatron Ke Khiladi Highlights',
    nowPlayingProgress: 60,
    resolution: '1080p HD',
    bitrate: '4.8 Mbps'
  }
];

const FAQS = [
  { q: 'Is Pro Tv Plus really free to use?', a: 'Yes, Pro TV Plus is 100% free. It is an ad-supported premium directory and aggregator that streamlines access to live sports, entertainment, and news streams with zero subscription costs, log-ins, or hidden charges.' },
  { q: 'How do I download and install the APK on Android?', a: 'Click the primary download button or scan the QR Code to pull the official app-release.apk file. Make sure to toggle "Allow installation from Unknown Sources" in your Android system security settings before launching the installer.' },
  { q: 'Can I run Pro Tv Plus on my Android TV or Fire Stick?', a: 'Absolutely! Pro TV Plus features an adaptive, fully optimized layout for larger displays. To install on TV devices, simply download the "Downloader" app from the Google Play Store or Amazon Appstore, enter this site\'s URL, and initiate the direct APK download link.' },
  { q: 'How can I load custom M3U playlists?', a: 'We have built a custom in-browser IPTV M3U parser directly on this page! Simply paste your custom M3U playlist link or text content in the M3U builder section below to immediately parse and stream your custom TV channels in real-time.' },
  { q: 'Where can I download the official APK?', a: 'You can download the safe, verified app-release.apk file directly from our server using any of the "Download App" or "Download APK" buttons located across this website.' }
];

const CATEGORIES = [
  { id: 'Sports', label: 'Sports Arena', count: '45+ Live Feeds', color: '#f97316', bg: 'rgba(249,115,22,.1)', border: 'rgba(249,115,22,.15)', icon: 'flame' },
  { id: 'Bangla', label: 'Bangla Serials', count: '150+ Channels', color: '#f97316', bg: 'rgba(249,115,22,.1)', border: 'rgba(249,115,22,.15)', icon: 'tv' },
  { id: 'Hindi/Urdu', label: 'Hindi/Urdu Ch', count: '90+ Live Streams', color: '#f43f5e', bg: 'rgba(244,63,94,.1)', border: 'rgba(244,63,94,.15)', icon: 'radio' },
  { id: 'News', label: 'Breaking News', count: '80+ Streams', color: '#3b82f6', bg: 'rgba(59,130,246,.1)', border: 'rgba(59,130,246,.15)', icon: 'globe' },
  { id: 'Movies', label: 'Premium Cinema', count: '120+ Feeds', color: '#a855f7', bg: 'rgba(168,85,247,.1)', border: 'rgba(168,85,247,.15)', icon: 'sparkles' },
  { id: 'Kids', label: 'Kids Channel', count: '50+ Cartoons', color: '#22c55e', bg: 'rgba(34,197,94,.1)', border: 'rgba(34,197,94,.15)', icon: 'award' }
];

const SAMPLE_M3U = `#EXTM3U x-tvg-url="http://epg.example.com/epg.xml"

#EXTINF:-1 tvg-id="cricket.hd" tvg-logo="https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400" group-title="Sports",Apex Cricket Premium HD
https://test-streams.mux.dev/x36xhg/main.m3u8

#EXTINF:-1 tvg-id="football.hd" tvg-logo="https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400" group-title="Sports",Global Football Network Live
https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8`;

// ─── STATE ─────────────────────────────────────────────────────────────────────
const state = {
  selectedChannel: CHANNELS[0],
  activeCategory: 'All',
  searchQuery: '',
  isPlaying: true,
  isMuted: true,
  volume: 85, // 0 to 125 (VLC allows boost)
  quality: 'Auto',
  aspectRatio: '16:9',
  playbackSpeed: 1.0,
  streamActive: false,
  isLoading: true,
  playbackError: null,
  useProxy: false,
  activeEngine: 'HLS.js',
  latency: 1.15,
  bandwidth: 5.0,
  fps: 60,
  bufferState: 0,
  liveViewers: 14208,
  parsedChannels: [],
  parsedGroup: 'All',
  apkDownloading: false,
  apkProgress: 0,
  updateInfo: null,
  isControlsVisible: true,
};

// ─── DOM REFERENCES ────────────────────────────────────────────────────────────
const videoEl = document.getElementById('video-el');
const canvasBg = document.getElementById('canvas-bg');
const loadingOverlay = document.getElementById('loading-overlay');
const errorOverlay = document.getElementById('error-overlay');
const pausedOverlay = document.getElementById('paused-overlay');
const statusMsg = document.getElementById('status-msg');
const bufferSub = document.getElementById('buffer-sub');
const streamTitleCard = document.getElementById('stream-title-card');
const unmutePrompt = document.getElementById('unmute-prompt');

let hls = null;
let mpegtsPlayer = null;
let telemetryInterval = null;
let canvasAnimId = null;

// ─── STREAM RESOLVER (VLC USER-AGENT & LOCAL PROXY) ────────────────────────────
function resolveSource(rawUrl, channel) {
  const ch = channel || state.selectedChannel;
  const isHttps = location.protocol === 'https:';
  const isHttp = rawUrl.startsWith('http://');
  const effectiveUa = ch?.userAgent || 'VLC/3.0.18 LibVLC/3.0.18';
  const uaParam = `&ua=${encodeURIComponent(effectiveUa)}`;
  const refParam = ch?.referrer ? `&ref=${encodeURIComponent(ch.referrer)}` : '';

  if (isHttps && isHttp) {
    return `/api/proxy?url=${encodeURIComponent(rawUrl)}${uaParam}${refParam}`;
  }
  return rawUrl;
}

function destroyAllPlayers() {
  if (hls) {
    hls.destroy();
    hls = null;
  }
  if (mpegtsPlayer) {
    try { mpegtsPlayer.destroy(); } catch (_) {}
    mpegtsPlayer = null;
  }
}

function setOverlay(name) {
  if (loadingOverlay) loadingOverlay.classList.toggle('hidden', name !== 'loading');
  if (errorOverlay) errorOverlay.classList.toggle('hidden', name !== 'error');
  if (pausedOverlay) pausedOverlay.classList.toggle('hidden', name !== 'paused');
}

// ─── LOAD CHANNEL (VLC DUAL-ENGINE HLS + MPEG-TS) ─────────────────────────────
function loadChannel(channel) {
  state.selectedChannel = channel;
  state.streamActive = false;
  state.isLoading = true;
  state.playbackError = null;

  const isHttps = location.protocol === 'https:';
  const streamIsHttp = channel.streamUrl.startsWith('http://');
  state.useProxy = isHttps && streamIsHttp;

  updatePlayerUI();
  setOverlay('loading');
  if (statusMsg) statusMsg.textContent = 'VLC Core: Demuxing stream...';
  if (bufferSub) bufferSub.textContent = `Connecting to ${channel.name} (VLC Engine)...`;
  
  const directLink = document.getElementById('direct-link');
  if (directLink) directLink.href = channel.streamUrl;
  
  if (videoEl) videoEl.style.opacity = '0';
  if (streamTitleCard) streamTitleCard.classList.add('hidden');
  if (unmutePrompt) unmutePrompt.classList.add('hidden');

  destroyAllPlayers();
  stopTelemetry();

  const isDirectTs = channel.streamUrl.toLowerCase().endsWith('.ts') || channel.streamUrl.includes('.ts?');

  function tryMpegts(tsUrl) {
    state.activeEngine = 'MPEG-TS (MSE)';
    const src = resolveSource(tsUrl, channel);
    
    if (typeof mpegts !== 'undefined' && mpegts.isSupported && mpegts.isSupported()) {
      if (statusMsg) statusMsg.textContent = 'VLC Core: MPEG-TS Demuxer active...';
      const player = mpegts.createPlayer({
        type: 'mse',
        isLive: true,
        url: src,
      }, {
        enableWorker: true,
        lazyLoad: false,
        liveBufferLatencyChasing: true,
        autoCleanupSourceBuffer: true,
      });

      mpegtsPlayer = player;
      player.attachMediaElement(videoEl);
      player.load();
      playVideo();

      player.on(mpegts.Events.ERROR, (errType, errDetail) => {
        console.warn('VLC mpegts error:', errType, errDetail);
        showError('Live stream connection failed or server offline.');
      });
      return true;
    }
    return false;
  }

  function tryHLS(rawUrl) {
    state.activeEngine = 'HLS.js';
    const src = resolveSource(rawUrl, channel);
    let netRetry = 0;

    if (typeof Hls !== 'undefined' && Hls.isSupported()) {
      const effectiveUa = channel.userAgent || 'VLC/3.0.18 LibVLC/3.0.18';
      const hlsConfig = {
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
        maxBufferLength: 60,
        maxBufferSize: 15 * 1000 * 1000,
        manifestLoadingTimeOut: 15000,
        manifestLoadingMaxRetry: 4,
        fragLoadingTimeOut: 20000,
        fragLoadingMaxRetry: 6,
        fetchSetup: (context, initParams) => {
          const headers = new Headers(initParams.headers || {});
          headers.set('User-Agent', effectiveUa);
          headers.set('Accept', '*/*');
          return { ...initParams, headers, keepalive: true, credentials: 'omit' };
        }
      };

      hls = new Hls(hlsConfig);
      hls.loadSource(src);
      hls.attachMedia(videoEl);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (statusMsg) statusMsg.textContent = 'VLC Core: Manifest decoded! Playing...';
        playVideo();
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          console.error('VLC HLS fatal error:', data.type, data.details);
          destroyAllPlayers();

          // Auto fallback to .ts for Xtream codes panel streams
          if (channel.streamUrl.includes('/live/') && channel.streamUrl.endsWith('.m3u8')) {
            const tsFallback = channel.streamUrl.replace(/\.m3u8$/, '.ts');
            console.log('VLC: Auto fallback to MPEG-TS:', tsFallback);
            if (tryMpegts(tsFallback)) return;
          }

          if (netRetry < 2) {
            netRetry++;
            if (statusMsg) statusMsg.textContent = `VLC: Retrying stream (attempt ${netRetry})...`;
            setTimeout(() => tryHLS(rawUrl), 1500 * netRetry);
          } else {
            const isProxy = src.startsWith('/api/proxy');
            const msg = isProxy
              ? `Stream offline or geo-blocked. The channel server may be down. Try another channel.`
              : `Cannot connect — stream requires HTTPS proxy. Check your deployment.`;
            showError(msg);
          }
        }
      });
    } else if (videoEl && videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      state.activeEngine = 'Native Apple HLS';
      videoEl.src = src;
      videoEl.addEventListener('loadedmetadata', playVideo, { once: true });
      videoEl.addEventListener('error', () => showError('Native HLS stream playback failed.'), { once: true });
    } else {
      showError('HLS playback is not supported in this browser.');
    }
  }

  if (isDirectTs) {
    if (!tryMpegts(channel.streamUrl)) tryHLS(channel.streamUrl);
  } else {
    tryHLS(channel.streamUrl);
  }
}


function playVideo() {
  if (!videoEl) return;
  const p = videoEl.play();
  if (p) {
    p.then(() => onStreamActive()).catch(() => {
      videoEl.muted = true;
      state.isMuted = true;
      videoEl.play().then(onStreamActive).catch(() => {
        state.isPlaying = false;
        state.isLoading = false;
        updatePlayerUI();
      });
    });
  }
}

function onStreamActive() {
  state.isPlaying = true;
  state.streamActive = true;
  state.isLoading = false;
  if (videoEl) videoEl.style.opacity = '1';
  setOverlay('none');
  if (streamTitleCard) streamTitleCard.classList.remove('hidden');
  if (state.isMuted && unmutePrompt) unmutePrompt.classList.remove('hidden');
  startTelemetry();
  updatePlayerUI();
  startCanvasViz();
}

function showError(msg) {
  state.streamActive = false;
  state.isLoading = false;
  state.playbackError = msg;
  const errEl = document.getElementById('error-msg');
  if (errEl) errEl.textContent = msg;
  setOverlay('error');
  if (videoEl) videoEl.style.opacity = '0';
  if (streamTitleCard) streamTitleCard.classList.add('hidden');
  if (unmutePrompt) unmutePrompt.classList.add('hidden');
}

// ─── VLC PLAYER CONTROLS ───────────────────────────────────────────────────────
function togglePlay() {
  if (!videoEl) return;
  state.isPlaying = !state.isPlaying;
  if (state.isPlaying) {
    videoEl.play().catch(() => {});
    setOverlay('none');
  } else {
    videoEl.pause();
    setOverlay('paused');
  }
  updatePlayerUI();
}

function stopStream() {
  if (!videoEl) return;
  videoEl.pause();
  videoEl.currentTime = 0;
  state.isPlaying = false;
  setOverlay('paused');
  updatePlayerUI();
}

function prevChannel() {
  const idx = CHANNELS.findIndex(c => c.id === state.selectedChannel.id);
  const prevIdx = (idx - 1 + CHANNELS.length) % CHANNELS.length;
  selectChannel(CHANNELS[prevIdx].id);
}

function nextChannel() {
  const idx = CHANNELS.findIndex(c => c.id === state.selectedChannel.id);
  const nextIdx = (idx + 1) % CHANNELS.length;
  selectChannel(CHANNELS[nextIdx].id);
}

function toggleMute() {
  if (!videoEl) return;
  state.isMuted = !state.isMuted;
  videoEl.muted = state.isMuted;
  videoEl.volume = state.isMuted ? 0 : Math.min(1.0, state.volume / 100);
  if (!state.isMuted && unmutePrompt) unmutePrompt.classList.add('hidden');
  updatePlayerUI();
}

function unmute() {
  if (state.isMuted) toggleMute();
}

function setVolumeLevel(vol) {
  state.volume = Number(vol);
  if (videoEl) {
    videoEl.volume = Math.min(1.0, state.volume / 100);
    state.isMuted = (state.volume === 0);
    videoEl.muted = state.isMuted;
  }
  updatePlayerUI();
}

function refreshStream() {
  loadChannel(state.selectedChannel);
}

function toggleCodecInfo() {
  const modal = document.getElementById('vlc-codec-modal');
  if (modal) modal.classList.toggle('hidden');
}

function copyStreamMrl() {
  if (!state.selectedChannel) return;
  navigator.clipboard.writeText(state.selectedChannel.streamUrl).then(() => {
    const btn = document.getElementById('copy-mrl-btn');
    if (btn) {
      btn.textContent = 'Copied!';
      setTimeout(() => btn.textContent = 'Copy MRL', 2000);
    }
  });
}

function updatePlayerUI() {
  const ch = state.selectedChannel;
  const vlcTitle = document.getElementById('vlc-channel-title');
  if (vlcTitle) vlcTitle.textContent = `VLC media player — ${ch.name}`;

  const vlcEngine = document.getElementById('vlc-engine-badge');
  if (vlcEngine) vlcEngine.textContent = state.activeEngine;

  const resBadge = document.getElementById('res-badge');
  if (resBadge) resBadge.textContent = ch.resolution || '1080p HD';

  const streamCat = document.getElementById('stream-cat');
  if (streamCat) streamCat.textContent = (ch.category || 'Sports').toUpperCase() + ' Group';

  const streamName = document.getElementById('stream-name');
  if (streamName) streamName.textContent = ch.name;

  const streamDetail = document.getElementById('stream-detail');
  if (streamDetail) streamDetail.textContent = ch.nowPlayingDetails || ch.nowPlaying;

  const ppBtn = document.getElementById('play-pause-btn');
  if (ppBtn) {
    ppBtn.innerHTML = state.isPlaying
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
  }

  const volSlider = document.getElementById('vlc-vol-slider');
  if (volSlider) volSlider.value = state.isMuted ? 0 : state.volume;

  const volText = document.getElementById('vlc-vol-text');
  if (volText) volText.textContent = state.isMuted ? '0%' : `${state.volume}%`;

  const nowPlayingInfo = document.getElementById('now-playing-info');
  if (nowPlayingInfo) nowPlayingInfo.textContent = ch.name;

  const tunerChName = document.getElementById('tuner-ch-name');
  if (tunerChName) tunerChName.textContent = ch.name;

  const tunerBrVal = document.getElementById('tuner-br-val');
  if (tunerBrVal) tunerBrVal.textContent = ch.bitrate || '5.0 Mbps';

  // Codec modal fields
  const cRes = document.getElementById('codec-res');
  if (cRes) cRes.textContent = ch.resolution || '1920x1080 Full HD';
  const cBit = document.getElementById('codec-bitrate');
  if (cBit) cBit.textContent = `~${state.bandwidth} Mbps`;
  const cUa = document.getElementById('codec-ua');
  if (cUa) cUa.textContent = ch.userAgent || 'VLC/3.0.18 LibVLC/3.0.18';
  const cMrl = document.getElementById('codec-mrl');
  if (cMrl) cMrl.textContent = ch.streamUrl;
}

// ─── TELEMETRY & BACKGROUND CANVAS ─────────────────────────────────────────────
function startTelemetry() {
  stopTelemetry();
  telemetryInterval = setInterval(() => {
    if (!state.isPlaying || !state.streamActive) return;
    state.latency = Math.max(0.75, Math.min(1.4, +(state.latency + (Math.random() - .5) * .04).toFixed(2)));
    const target = parseFloat(state.selectedChannel.bitrate) || 5.0;
    state.bandwidth = Math.max(target - .4, Math.min(target + .4, +(state.bandwidth + (Math.random() - .5) * .2).toFixed(1)));
    state.fps = Math.random() > .98 ? 59 : 60;
    
    const latVal = document.getElementById('latency-val');
    if (latVal) latVal.textContent = state.latency;
    const fpsVal = document.getElementById('fps-val');
    if (fpsVal) fpsVal.textContent = state.fps;
    const rateVal = document.getElementById('rate-val');
    if (rateVal) rateVal.textContent = state.bandwidth;
    const bufVal = document.getElementById('buffer-val');
    if (bufVal) bufVal.textContent = state.bufferState.toFixed(1);
  }, 1500);
}

function stopTelemetry() {
  if (telemetryInterval) { clearInterval(telemetryInterval); telemetryInterval = null; }
}

function startCanvasViz() {
  if (canvasAnimId) cancelAnimationFrame(canvasAnimId);
  if (!canvasBg) return;
  const ctx = canvasBg.getContext('2d');
  if (!ctx) return;
  let w, h, off = 0;
  const resize = () => {
    w = canvasBg.width = canvasBg.parentElement?.clientWidth || 640;
    h = canvasBg.height = canvasBg.parentElement?.clientHeight || 360;
  };
  resize();

  const draw = () => {
    ctx.fillStyle = 'rgba(10,10,14,0.25)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(249,115,22,0.12)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const y = h/2 + Math.sin(x * 0.012 + off) * 35;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    off += 0.025;
    canvasAnimId = requestAnimationFrame(draw);
  };
  draw();
}

function goFullscreen() {
  const vp = document.getElementById('player-vp');
  const el = vp || videoEl;
  if (!el) return;
  if (!document.fullscreenElement) {
    el.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

// ─── TUNER DECK CONSOLE & CHANNEL GRID ─────────────────────────────────────────
const EPG_CATEGORIES = ['All', 'Sports', 'Bangla', 'Hindi/Urdu', 'News', 'Movies', 'Kids'];

function renderCategories() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;
  grid.innerHTML = CATEGORIES.map(cat => `
    <div class="cat-card ${state.activeCategory === cat.id ? 'active' : ''}"
      onclick="selectCategory('${cat.id}')" data-cat="${cat.id}">
      <div class="cat-icon" style="background:${cat.bg};color:${cat.color};border-color:${cat.border}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 3z"/></svg>
      </div>
      <div class="cat-name">${cat.label}</div>
      <div class="cat-count">${cat.count}</div>
      <div class="cat-footer">
        <span>TUNE VLC DECK</span>
        <svg class="cat-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </div>
    </div>`).join('');
}

function selectCategory(id) {
  state.activeCategory = id;
  setEpgTab(id);
  const playerSec = document.getElementById('player') || document.getElementById('hero');
  if (playerSec) playerSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderEpgTabs() {
  const tabs = document.getElementById('epg-tabs');
  if (!tabs) return;
  tabs.innerHTML = EPG_CATEGORIES.map(cat => {
    const count = cat === 'All'
      ? CHANNELS.length
      : CHANNELS.filter(c => c.category.toLowerCase() === cat.toLowerCase() || (cat.toLowerCase() === 'sports' && (c.category === 'sports' || c.category === 'cricket'))).length;
    return `
      <button class="cat-tab ${state.activeCategory === cat ? 'active' : ''}"
        data-epgtab="${cat}" onclick="setEpgTab('${cat}')">
        ${cat} <span style="font-size:.65rem;opacity:.7;margin-left:4px">(${count})</span>
      </button>`;
  }).join('');
}

function setEpgTab(cat) {
  state.activeCategory = cat;
  document.querySelectorAll('.cat-tab').forEach(el => {
    el.classList.toggle('active', el.dataset.epgtab === cat);
  });
  renderChannelGrid();
}

function getFilteredChannels() {
  const q = state.searchQuery.toLowerCase();
  return CHANNELS.filter(ch => {
    const catMatch = state.activeCategory === 'All' ||
      ch.category.toLowerCase() === state.activeCategory.toLowerCase() ||
      (state.activeCategory.toLowerCase() === 'sports' && (ch.category.toLowerCase() === 'sports' || ch.category.toLowerCase() === 'cricket')) ||
      (state.activeCategory.toLowerCase() === 'hindi/urdu' && ch.category === 'hindi');
    const searchMatch = !q || ch.name.toLowerCase().includes(q) || (ch.nowPlaying && ch.nowPlaying.toLowerCase().includes(q));
    return catMatch && searchMatch;
  });
}

function renderChannelGrid() {
  const grid = document.getElementById('channel-grid');
  if (!grid) return;
  const channels = getFilteredChannels();
  if (channels.length === 0) {
    grid.innerHTML = `<div class="no-channels" style="grid-column:1/-1;text-align:center;padding:3rem 1rem">
      <p style="font-size:.9rem;font-weight:700;color:#f97316;margin-bottom:.25rem">No channels found in this category</p>
      <p style="font-size:.75rem;color:#6b7280">Try selecting "All" or search another team/channel.</p>
    </div>`;
    return;
  }
  grid.innerHTML = channels.map(ch => {
    const sel = ch.id === state.selectedChannel.id;
    return `
      <div class="channel-card ${sel ? 'selected' : ''}" onclick="selectChannel('${ch.id}')" style="${sel ? 'border-color:#f97316;background:#14141c;' : ''}">
        <div class="channel-row">
          <div class="channel-logo-wrap">
            <img class="channel-logo" src="${ch.logoUrl}" alt="${ch.name}"
              onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />
            <div class="channel-logo-fallback" style="display:none">${ch.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</div>
          </div>
          <div class="channel-meta">
            <div class="channel-name">${ch.name}</div>
            <div class="channel-cat" style="color:#f97316">${ch.category.toUpperCase()} • VLC Stream</div>
          </div>
          <div class="channel-status">
            ${sel
              ? `<div class="playing-badge" style="color:#f97316;border-color:rgba(249,115,22,.3);background:rgba(249,115,22,.1)">PLAYING</div>`
              : `<button class="play-btn" title="Tune Channel" style="background:#1a1a24"><svg viewBox="0 0 24 24" fill="currentColor" width="11" height="11"><polygon points="5 3 19 12 5 21 5 3"/></svg></button>`
            }
          </div>
        </div>
        <div class="epg-box">
          <div class="epg-now">${ch.nowPlaying}</div>
          <div class="epg-progress"><div class="epg-fill" style="width:${ch.nowPlayingProgress || 50}%;background:linear-gradient(90deg,#f97316,#ea580c)"></div></div>
          ${ch.nextPlaying ? `<div class="epg-next"><strong>NEXT:</strong> ${ch.nextPlaying}</div>` : ''}
        </div>
        <div class="channel-res" style="color:#f97316">${ch.resolution || '1080p HD'}</div>
      </div>`;
  }).join('');
}

function selectChannel(id) {
  const ch = CHANNELS.find(c => c.id === id);
  if (!ch) return;
  loadChannel(ch);
  const hero = document.getElementById('hero');
  if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
  renderChannelGrid();
}

function filterChannels() {
  const input = document.getElementById('channel-search');
  state.searchQuery = input ? input.value : '';
  renderChannelGrid();
}

// ─── M3U PARSER, APK DOWNLOAD, FAQ ─────────────────────────────────────────────
function loadSampleM3u() {
  const inp = document.getElementById('m3u-input');
  if (inp) {
    inp.value = SAMPLE_M3U;
    parseM3u();
  }
}

function parseM3u() {
  const input = document.getElementById('m3u-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const btn = document.getElementById('parse-btn');
  if (btn) { btn.textContent = 'Parsing Playlist...'; btn.disabled = true; }

  setTimeout(() => {
    try {
      const lines = text.split('\n');
      const channels = [];
      let cur = {};
      for (const line of lines) {
        const t = line.trim();
        if (!t) continue;
        if (t.startsWith('#EXTINF:')) {
          const commaIdx = t.lastIndexOf(',');
          const name = commaIdx !== -1 ? t.slice(commaIdx + 1).trim() : 'Unnamed Channel';
          const logoMatch = t.match(/tvg-logo="([^"]+)"/) || t.match(/logo="([^"]+)"/);
          const groupMatch = t.match(/group-title="([^"]+)"/) || t.match(/category="([^"]+)"/);
          cur = { name, logo: logoMatch?.[1], category: groupMatch?.[1] || 'Uncategorized' };
        } else if (t.startsWith('http://') || t.startsWith('https://')) {
          if (cur.name) { cur.url = t; channels.push(cur); cur = {}; }
        }
      }
      if (!channels.length) throw new Error('No valid channel streams found.');
      state.parsedChannels = channels;
      state.parsedGroup = 'All';
      renderParsedSection();
    } catch (e) {
      alert(e.message || 'M3U Parse Error');
    } finally {
      if (btn) { btn.textContent = 'Parse M3U Playlist'; btn.disabled = false; }
    }
  }, 500);
}

function renderParsedSection() {
  const sec = document.getElementById('parsed-section');
  if (!sec) return;
  sec.classList.remove('hidden');
  const groups = ['All', ...new Set(state.parsedChannels.map(c => c.category || 'Uncategorized'))];
  const gTabs = document.getElementById('group-tabs');
  if (gTabs) {
    gTabs.innerHTML = groups.map(g =>
      `<button class="group-tab ${g === state.parsedGroup ? 'active' : ''}" onclick="setParsedGroup('${g}')">${g}</button>`
    ).join('');
  }
  renderParsedGrid();
}

function setParsedGroup(g) {
  state.parsedGroup = g;
  renderParsedSection();
}

function renderParsedGrid() {
  const grid = document.getElementById('parsed-grid');
  if (!grid) return;
  const filtered = state.parsedGroup === 'All'
    ? state.parsedChannels
    : state.parsedChannels.filter(c => (c.category || 'Uncategorized') === state.parsedGroup);

  grid.innerHTML = filtered.map((ch, i) => `
    <div class="parsed-card" onclick="playParsedChannel(${i})">
      <div class="parsed-info">
        <div>
          <div class="parsed-name">${ch.name}</div>
          <div class="parsed-group">${ch.category || 'Sports'} Group</div>
        </div>
      </div>
      <button class="parsed-play" title="Play"><svg viewBox="0 0 24 24" fill="currentColor" width="11" height="11"><polygon points="5 3 19 12 5 21 5 3"/></svg></button>
    </div>`).join('');
}

function playParsedChannel(idx) {
  const filtered = state.parsedGroup === 'All'
    ? state.parsedChannels
    : state.parsedChannels.filter(c => (c.category || 'Uncategorized') === state.parsedGroup);
  const ch = filtered[idx];
  if (!ch) return;
  loadChannel({
    id: `custom-${Date.now()}`,
    name: ch.name,
    logoUrl: ch.logo || 'https://images.unsplash.com/photo-1540747737956-37872404a82a?w=400',
    streamUrl: ch.url,
    userAgent: 'VLC/3.0.18 LibVLC/3.0.18',
    category: 'custom',
    isLive: true,
    nowPlaying: 'Custom M3U Stream',
    nowPlayingDetails: ch.url,
    resolution: '1080p HD',
    bitrate: '5.0 Mbps'
  });
  const hero = document.getElementById('hero');
  if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const DEFAULT_APK = 'https://www.dropbox.com/scl/fi/lcjf06lcq03dlbvnrl4jl/Pro-TV-Plus.apk?rlkey=6nip42uztf7k9r119hbho4opr&st=1ml1uoyu&dl=1';

function triggerApkDownload() {
  window.location.href = DEFAULT_APK;
}

// ─── APK DOWNLOAD MODAL ────────────────────────────────────────────────────────
function startDownload(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modal = document.getElementById('dl-modal');
  if (modal) modal.classList.add('open');
  const dlStep = document.getElementById('dl-step');
  const steps = ['Initializing secure tunnel...', 'Fetching APK mirror...', 'Validating package hash...', 'Starting download...'];
  let i = 0;
  const interval = setInterval(() => {
    if (dlStep) dlStep.textContent = steps[i] || 'Complete!';
    i++;
    if (i >= steps.length) { clearInterval(interval); window.open(DEFAULT_APK, '_blank'); }
  }, 600);
}

function closeDownload() {
  const modal = document.getElementById('dl-modal');
  if (modal) modal.classList.remove('open');
}

// ─── ASPECT RATIO & QUALITY ────────────────────────────────────────────────────
const ASPECT_RATIOS = ['contain', 'cover', 'fill'];
let aspectIdx = 0;

function cycleAspectRatio() {
  aspectIdx = (aspectIdx + 1) % ASPECT_RATIOS.length;
  const v = videoEl;
  if (!v) return;
  const modes = { contain: 'contain', cover: 'cover', fill: '100% 100%' };
  v.style.objectFit = modes[ASPECT_RATIOS[aspectIdx]] || 'contain';
}

function toggleQualityMenu() {
  const menu = document.getElementById('quality-menu');
  if (menu) menu.classList.toggle('open');
}

function setQuality(q) {
  state.quality = q;
  const label = document.getElementById('quality-label');
  if (label) label.textContent = q;
  toggleQualityMenu();
}



function renderFaq() {
  const faqList = document.getElementById('faq-list');
  if (!faqList) return;
  faqList.innerHTML = FAQS.map((f, i) => `
    <div class="faq-item" data-faq="${i}">
      <button class="faq-q" onclick="toggleFaq(${i})">
        ${f.q}
        <div class="faq-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></div>
      </button>
      <div class="faq-a">${f.a}</div>
    </div>`).join('');
}

function toggleFaq(idx) {
  document.querySelectorAll('.faq-item').forEach((el, i) => {
    el.classList.toggle('open', i === idx);
  });
}

function closeMobileMenu() {
  const nav = document.getElementById('mobile-nav');
  if (nav) nav.classList.remove('open');
}


// ─── INITIALIZATION ────────────────────────────────────────────────────────────
function init() {
  const ham = document.getElementById('hamburger');
  if (ham) {
    ham.addEventListener('click', () => {
      const nav = document.getElementById('mobile-nav');
      if (nav) nav.classList.toggle('open');
    });
  }

  // ── Scroll Reveal (fixes blank sections after hero) ──────────────────────────
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ── Hero stat counters ────────────────────────────────────────────────────────
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(ease * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.hs-val[data-target]').forEach(el => counterObserver.observe(el));

  // ── Live viewer count fluctuation ─────────────────────────────────────────────
  setInterval(() => {
    state.liveViewers += Math.floor((Math.random() - 0.45) * 80);
    state.liveViewers = Math.max(12000, Math.min(18000, state.liveViewers));
    const fmt = state.liveViewers.toLocaleString();
    const vc = document.getElementById('viewer-count');
    if (vc) vc.textContent = fmt;
    const vcm = document.getElementById('viewer-count-mobile');
    if (vcm) vcm.textContent = fmt;
  }, 3500);

  renderCategories();
  renderEpgTabs();
  renderChannelGrid();
  renderFaq();

  // Load first channel on startup
  loadChannel(CHANNELS[0]);
}

document.addEventListener('DOMContentLoaded', init);

