export interface Channel {
  id: string;
  name: string;
  logoUrl: string;
  streamUrl: string;
  category: string;
  isLive: boolean;
  nowPlaying: string;
  nowPlayingDetails?: string;
  nextPlaying?: string;
  nowPlayingProgress?: number; // 0 to 100
  resolution?: string; // e.g. "1080p Ultra HD"
  bitrate?: string; // e.g. "4.5 Mbps"
  userAgent?: string;
  referrer?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface M3uChannel {
  name: string;
  url: string;
  logo?: string;
  category?: string;
  userAgent?: string;
  referrer?: string;
}
