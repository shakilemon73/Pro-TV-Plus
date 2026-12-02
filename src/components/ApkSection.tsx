import React, { useState, useEffect } from 'react';
import { Download, Copy, Check } from 'lucide-react';
import { APK_DOWNLOAD_URL } from '../data';

interface AppUpdateInfo {
  versionCode: number;
  versionName: string;
  apkUrl: string;
  changelog?: string;
  releaseNotes?: string;
}

const QR_SVG_PATH =
  'M0,0h1v1h-1zM1,0h1v1h-1zM2,0h1v1h-1zM3,0h1v1h-1zM4,0h1v1h-1zM5,0h1v1h-1zM6,0h1v1h-1zM8,0h1v1h-1zM10,0h1v1h-1zM14,0h1v1h-1zM15,0h1v1h-1zM17,0h1v1h-1zM18,0h1v1h-1zM19,0h1v1h-1zM22,0h1v1h-1zM23,0h1v1h-1zM24,0h1v1h-1zM25,0h1v1h-1zM26,0h1v1h-1zM27,0h1v1h-1zM28,0h1v1h-1zM0,1h1v1h-1zM6,1h1v1h-1zM8,1h1v1h-1zM9,1h1v1h-1zM13,1h1v1h-1zM14,1h1v1h-1zM15,1h1v1h-1zM16,1h1v1h-1zM18,1h1v1h-1zM19,1h1v1h-1zM20,1h1v1h-1zM22,1h1v1h-1zM28,1h1v1h-1zM0,2h1v1h-1zM2,2h1v1h-1zM3,2h1v1h-1zM4,2h1v1h-1zM6,2h1v1h-1zM8,2h1v1h-1zM11,2h1v1h-1zM14,2h1v1h-1zM16,2h1v1h-1zM18,2h1v1h-1zM20,2h1v1h-1zM22,2h1v1h-1zM24,2h1v1h-1zM25,2h1v1h-1zM26,2h1v1h-1zM28,2h1v1h-1zM0,3h1v1h-1zM2,3h1v1h-1zM3,3h1v1h-1zM4,3h1v1h-1zM6,3h1v1h-1zM9,3h1v1h-1zM12,3h1v1h-1zM15,3h1v1h-1zM18,3h1v1h-1zM22,3h1v1h-1zM24,3h1v1h-1zM25,3h1v1h-1zM26,3h1v1h-1zM28,3h1v1h-1zM0,4h1v1h-1zM2,4h1v1h-1zM3,4h1v1h-1zM4,4h1v1h-1zM6,4h1v1h-1zM8,4h1v1h-1zM9,4h1v1h-1zM12,4h1v1h-1zM13,4h1v1h-1zM14,4h1v1h-1zM15,4h1v1h-1zM18,4h1v1h-1zM19,4h1v1h-1zM22,4h1v1h-1zM24,4h1v1h-1zM25,4h1v1h-1zM26,4h1v1h-1zM28,4h1v1h-1zM0,5h1v1h-1zM6,5h1v1h-1zM8,5h1v1h-1zM10,5h1v1h-1zM11,5h1v1h-1zM12,5h1v1h-1zM13,5h1v1h-1zM14,5h1v1h-1zM15,5h1v1h-1zM16,5h1v1h-1zM17,5h1v1h-1zM18,5h1v1h-1zM19,5h1v1h-1zM22,5h1v1h-1zM28,5h1v1h-1zM0,6h1v1h-1zM1,6h1v1h-1zM2,6h1v1h-1zM3,6h1v1h-1zM4,6h1v1h-1zM5,6h1v1h-1zM6,6h1v1h-1zM8,6h1v1h-1zM10,6h1v1h-1zM12,6h1v1h-1zM14,6h1v1h-1zM16,6h1v1h-1zM18,6h1v1h-1zM20,6h1v1h-1zM22,6h1v1h-1zM23,6h1v1h-1zM24,6h1v1h-1zM25,6h1v1h-1zM26,6h1v1h-1zM27,6h1v1h-1zM28,6h1v1h-1zM8,7h1v1h-1zM11,7h1v1h-1zM13,7h1v1h-1zM14,7h1v1h-1zM16,7h1v1h-1zM17,7h1v1h-1zM18,7h1v1h-1zM19,7h1v1h-1zM20,7h1v1h-1zM2,8h1v1h-1zM6,8h1v1h-1zM7,8h1v1h-1zM8,8h1v1h-1zM12,8h1v1h-1zM13,8h1v1h-1zM15,8h1v1h-1zM16,8h1v1h-1zM17,8h1v1h-1zM18,8h1v1h-1zM19,8h1v1h-1zM20,8h1v1h-1zM21,8h1v1h-1zM22,8h1v1h-1zM26,8h1v1h-1zM0,9h1v1h-1zM1,9h1v1h-1zM3,9h1v1h-1zM5,9h1v1h-1zM7,9h1v1h-1zM8,9h1v1h-1zM9,9h1v1h-1zM11,9h1v1h-1zM12,9h1v1h-1zM13,9h1v1h-1zM16,9h1v1h-1zM20,9h1v1h-1zM22,9h1v1h-1zM25,9h1v1h-1zM28,9h1v1h-1zM0,10h1v1h-1zM1,10h1v1h-1zM2,10h1v1h-1zM3,10h1v1h-1zM6,10h1v1h-1zM7,10h1v1h-1zM10,10h1v1h-1zM11,10h1v1h-1zM12,10h1v1h-1zM14,10h1v1h-1zM16,10h1v1h-1zM17,10h1v1h-1zM20,10h1v1h-1zM21,10h1v1h-1zM22,10h1v1h-1zM24,10h1v1h-1zM26,10h1v1h-1zM27,10h1v1h-1zM28,10h1v1h-1zM0,11h1v1h-1zM2,11h1v1h-1zM8,11h1v1h-1zM9,11h1v1h-1zM10,11h1v1h-1zM12,11h1v1h-1zM13,11h1v1h-1zM14,11h1v1h-1zM15,11h1v1h-1zM16,11h1v1h-1zM17,11h1v1h-1zM18,11h1v1h-1zM20,11h1v1h-1zM21,11h1v1h-1zM22,11h1v1h-1zM27,11h1v1h-1zM2,12h1v1h-1zM4,12h1v1h-1zM5,12h1v1h-1zM6,12h1v1h-1zM8,12h1v1h-1zM10,12h1v1h-1zM11,12h1v1h-1zM13,12h1v1h-1zM15,12h1v1h-1zM16,12h1v1h-1zM17,12h1v1h-1zM19,12h1v1h-1zM20,12h1v1h-1zM21,12h1v1h-1zM22,12h1v1h-1zM23,12h1v1h-1zM25,12h1v1h-1zM27,12h1v1h-1zM28,12h1v1h-1zM0,13h1v1h-1zM2,13h1v1h-1zM4,13h1v1h-1zM9,13h1v1h-1zM10,13h1v1h-1zM11,13h1v1h-1zM13,13h1v1h-1zM14,13h1v1h-1zM16,13h1v1h-1zM17,13h1v1h-1zM20,13h1v1h-1zM22,13h1v1h-1zM25,13h1v1h-1zM28,13h1v1h-1zM0,14h1v1h-1zM2,14h1v1h-1zM4,14h1v1h-1zM6,14h1v1h-1zM8,14h1v1h-1zM10,14h1v1h-1zM14,14h1v1h-1zM16,14h1v1h-1zM18,14h1v1h-1zM22,14h1v1h-1zM23,14h1v1h-1zM25,14h1v1h-1zM27,14h1v1h-1zM28,14h1v1h-1zM0,15h1v1h-1zM1,15h1v1h-1zM2,15h1v1h-1zM4,15h1v1h-1zM5,15h1v1h-1zM7,15h1v1h-1zM8,15h1v1h-1zM9,15h1v1h-1zM10,15h1v1h-1zM11,15h1v1h-1zM13,15h1v1h-1zM16,15h1v1h-1zM17,15h1v1h-1zM18,15h1v1h-1zM20,15h1v1h-1zM21,15h1v1h-1zM24,15h1v1h-1zM25,15h1v1h-1zM27,15h1v1h-1zM1,16h1v1h-1zM3,16h1v1h-1zM5,16h1v1h-1zM6,16h1v1h-1zM9,16h1v1h-1zM12,16h1v1h-1zM13,16h1v1h-1zM15,16h1v1h-1zM16,16h1v1h-1zM17,16h1v1h-1zM19,16h1v1h-1zM20,16h1v1h-1zM21,16h1v1h-1zM22,16h1v1h-1zM25,16h1v1h-1zM27,16h1v1h-1zM28,16h1v1h-1zM2,17h1v1h-1zM9,17h1v1h-1zM11,17h1v1h-1zM12,17h1v1h-1zM16,17h1v1h-1zM17,17h1v1h-1zM18,17h1v1h-1zM20,17h1v1h-1zM21,17h1v1h-1zM22,17h1v1h-1zM25,17h1v1h-1zM26,17h1v1h-1zM28,17h1v1h-1zM0,18h1v1h-1zM2,18h1v1h-1zM5,18h1v1h-1zM6,18h1v1h-1zM7,18h1v1h-1zM8,18h1v1h-1zM9,18h1v1h-1zM10,18h1v1h-1zM11,18h1v1h-1zM12,18h1v1h-1zM13,18h1v1h-1zM14,18h1v1h-1zM18,18h1v1h-1zM20,18h1v1h-1zM21,18h1v1h-1zM27,18h1v1h-1zM28,18h1v1h-1zM1,19h1v1h-1zM2,19h1v1h-1zM4,19h1v1h-1zM5,19h1v1h-1zM8,19h1v1h-1zM12,19h1v1h-1zM13,19h1v1h-1zM14,19h1v1h-1zM16,19h1v1h-1zM17,19h1v1h-1zM20,19h1v1h-1zM21,19h1v1h-1zM23,19h1v1h-1zM25,19h1v1h-1zM27,19h1v1h-1zM0,20h1v1h-1zM2,20h1v1h-1zM3,20h1v1h-1zM5,20h1v1h-1zM6,20h1v1h-1zM9,20h1v1h-1zM10,20h1v1h-1zM11,20h1v1h-1zM14,20h1v1h-1zM17,20h1v1h-1zM19,20h1v1h-1zM20,20h1v1h-1zM21,20h1v1h-1zM22,20h1v1h-1zM23,20h1v1h-1zM24,20h1v1h-1zM8,21h1v1h-1zM9,21h1v1h-1zM10,21h1v1h-1zM11,21h1v1h-1zM16,21h1v1h-1zM19,21h1v1h-1zM20,21h1v1h-1zM24,21h1v1h-1zM26,21h1v1h-1zM27,21h1v1h-1zM28,21h1v1h-1zM0,22h1v1h-1zM1,22h1v1h-1zM2,22h1v1h-1zM3,22h1v1h-1zM4,22h1v1h-1zM5,22h1v1h-1zM6,22h1v1h-1zM8,22h1v1h-1zM9,22h1v1h-1zM10,22h1v1h-1zM13,22h1v1h-1zM18,22h1v1h-1zM19,22h1v1h-1zM20,22h1v1h-1zM22,22h1v1h-1zM24,22h1v1h-1zM25,22h1v1h-1zM27,22h1v1h-1zM28,22h1v1h-1zM0,23h1v1h-1zM6,23h1v1h-1zM8,23h1v1h-1zM11,23h1v1h-1zM16,23h1v1h-1zM17,23h1v1h-1zM18,23h1v1h-1zM19,23h1v1h-1zM20,23h1v1h-1zM24,23h1v1h-1zM25,23h1v1h-1zM0,24h1v1h-1zM2,24h1v1h-1zM3,24h1v1h-1zM4,24h1v1h-1zM6,24h1v1h-1zM8,24h1v1h-1zM10,24h1v1h-1zM12,24h1v1h-1zM15,24h1v1h-1zM16,24h1v1h-1zM17,24h1v1h-1zM18,24h1v1h-1zM20,24h1v1h-1zM21,24h1v1h-1zM22,24h1v1h-1zM23,24h1v1h-1zM24,24h1v1h-1zM0,25h1v1h-1zM2,25h1v1h-1zM3,25h1v1h-1zM4,25h1v1h-1zM6,25h1v1h-1zM9,25h1v1h-1zM11,25h1v1h-1zM12,25h1v1h-1zM13,25h1v1h-1zM16,25h1v1h-1zM20,25h1v1h-1zM24,25h1v1h-1zM26,25h1v1h-1zM27,25h1v1h-1zM28,25h1v1h-1zM0,26h1v1h-1zM2,26h1v1h-1zM3,26h1v1h-1zM4,26h1v1h-1zM6,26h1v1h-1zM8,26h1v1h-1zM10,26h1v1h-1zM11,26h1v1h-1zM12,26h1v1h-1zM14,26h1v1h-1zM16,26h1v1h-1zM17,26h1v1h-1zM20,26h1v1h-1zM21,26h1v1h-1zM23,26h1v1h-1zM24,26h1v1h-1zM25,26h1v1h-1zM28,26h1v1h-1zM0,27h1v1h-1zM6,27h1v1h-1zM8,27h1v1h-1zM9,27h1v1h-1zM12,27h1v1h-1zM13,27h1v1h-1zM14,27h1v1h-1zM15,27h1v1h-1zM16,27h1v1h-1zM17,27h1v1h-1zM18,27h1v1h-1zM20,27h1v1h-1zM23,27h1v1h-1zM27,27h1v1h-1zM0,28h1v1h-1zM1,28h1v1h-1zM2,28h1v1h-1zM3,28h1v1h-1zM4,28h1v1h-1zM5,28h1v1h-1zM6,28h1v1h-1zM8,28h1v1h-1zM10,28h1v1h-1zM11,28h1v1h-1zM14,28h1v1h-1zM16,28h1v1h-1zM17,28h1v1h-1zM19,28h1v1h-1zM20,28h1v1h-1zM21,28h1v1h-1zM22,28h1v1h-1zM24,28h1v1h-1zM25,28h1v1h-1zM27,28h1v1h-1zM28,28h1v1h-1z';

export default function ApkSection({ onDownloadTrigger }: { onDownloadTrigger?: () => void }) {
  const [activeStepTab, setActiveStepTab] = useState<'mobile' | 'tv' | 'pc'>('mobile');
  const [copiedLink, setCopiedLink] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);

  useEffect(() => {
    fetch('/api/app-update')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data?.versionName) setUpdateInfo(data);
      })
      .catch(() => {});
  }, []);

  const activeApkUrl =
    updateInfo?.apkUrl && !updateInfo.apkUrl.includes('github.com/shakilemon73/my-m3u-playlist')
      ? updateInfo.apkUrl
      : APK_DOWNLOAD_URL;

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onDownloadTrigger) {
      onDownloadTrigger();
      return;
    }
    const a = document.createElement('a');
    a.href = '/api/download-apk';
    a.setAttribute('download', 'Pro-TV-Plus.apk');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(activeApkUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-white/8 text-xs font-semibold text-white">
              {updateInfo?.versionName ? `Android & TV · v${updateInfo.versionName}` : 'Android & Google TV'}
            </span>
            <span className="font-mono text-xs text-zinc-500">
              {updateInfo?.versionCode ? `Build ${updateInfo.versionCode} · Android 6.0+` : 'Android 6.0+ · Fire OS'}
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#f5f5f7]">
            Native experience on Android &amp; Smart TV.
          </h2>
          <p className="text-sm text-zinc-400 max-w-xl leading-relaxed">
            Install the lightweight official APK on your phone, tablet, Google TV, or Amazon Fire TV Stick for instant channel zapping, D-Pad remote support, and zero intrusive banner ads.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            ['Remote-First TV UI', 'Built specifically for D-Pad navigation on big-screen televisions.'],
            ['Custom Playlist Sync', 'Import personal M3U URLs and EPG guides in seconds.'],
            ['Clean & Lightweight', 'Compact ~18 MB package with zero login walls or pop-ups.'],
            ['Hardware Decoding', 'Smooth 60fps sports playback using native MediaCodec.']
          ].map(([title, desc]) => (
            <div key={title} className="p-3.5 rounded-xl bg-white/3 border border-white/7">
              <strong className="block text-xs font-semibold text-white">{title}</strong>
              <span className="block text-xs text-zinc-400 mt-1 leading-relaxed">{desc}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="https://www.dropbox.com/scl/fi/qpnkbk7mv0qqoe98xzjvr/Pro-TV-Plus.apk?rlkey=041bzkgs9eny4qcje1irbsbuq&st=s0d6pjp5&dl=1"
            className="h-11 px-5 rounded-full bg-[#f5f5f7] hover:bg-white text-zinc-950 text-sm font-semibold inline-flex items-center gap-2 transition"
          >
            <Download size={16} />
            Direct APK (Dropbox)
          </a>
          <a
            href="https://drive.google.com/file/d/1Rmrhr5wK5AB970y1cDXhRwGgZLnQleNC/view?usp=drive_link"
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-5 rounded-full bg-white/8 hover:bg-white/13 border border-white/12 text-white text-sm font-semibold inline-flex items-center gap-2 transition"
          >
            <Download size={15} />
            Google Drive Mirror
          </a>
          <a
            href="https://storage.to/lt4gxqlNq"
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-5 rounded-full bg-white/8 hover:bg-white/13 border border-white/12 text-white text-sm font-semibold inline-flex items-center gap-2 transition"
          >
            Storage.to Mirror
          </a>
          <button
            type="button"
            onClick={copyShareLink}
            className="h-11 px-4 rounded-full border border-white/8 hover:bg-white/5 text-zinc-300 hover:text-white text-sm font-medium inline-flex items-center gap-2 transition"
          >
            {copiedLink ? <Check size={15} /> : <Copy size={15} />}
            {copiedLink ? 'Copied' : 'Copy Link'}
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-[#09090b] border border-white/7">
          <div className="p-2 rounded-xl bg-white shrink-0 shadow-lg">
            <svg viewBox="-3 -3 35 35" width="132" height="132" shapeRendering="crispEdges" role="img" aria-label="QR code to download Pro TV+ APK">
              <rect x="-3" y="-3" width="35" height="35" fill="#ffffff" rx="2" />
              <path fill="#09090b" d={QR_SVG_PATH} />
            </svg>
          </div>
          <div className="text-center sm:text-left">
            <strong className="block text-sm font-semibold text-white">Scan to install on Android</strong>
            <span className="block text-xs text-zinc-400 mt-1 leading-relaxed">
              Point your phone camera at the QR code to download <code className="text-white font-mono">Pro-TV-Plus.apk</code> directly.
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#09090b] border border-white/7 space-y-4">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#111114] border border-white/7">
            {(
              [
                ['mobile', 'Android Phone'],
                ['tv', 'Google TV'],
                ['pc', 'Desktop']
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveStepTab(id)}
                className={`h-8 rounded-lg text-xs font-medium transition ${
                  activeStepTab === id ? 'bg-[#202027] text-white font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeStepTab === 'mobile' && (
            <ol className="list-decimal pl-4 space-y-2 text-xs text-zinc-400 leading-relaxed">
              <li>Tap <strong className="text-white">Download Official APK</strong> or scan the QR code above.</li>
              <li>If prompted, open <strong className="text-white">Settings → Install unknown apps</strong> and allow your browser.</li>
              <li>Open <code className="text-white font-mono">Pro-TV-Plus.apk</code> and tap <strong className="text-white">Install</strong>.</li>
            </ol>
          )}
          {activeStepTab === 'tv' && (
            <ol className="list-decimal pl-4 space-y-2 text-xs text-zinc-400 leading-relaxed">
              <li>Install <strong className="text-white">Downloader</strong> from Google Play or Amazon Appstore on your TV.</li>
              <li>Enter <code className="text-white font-mono">protvplus.online</code> to fetch the TV-ready APK.</li>
              <li>Install and navigate channels effortlessly with your TV remote D-Pad.</li>
            </ol>
          )}
          {activeStepTab === 'pc' && (
            <ol className="list-decimal pl-4 space-y-2 text-xs text-zinc-400 leading-relaxed">
              <li>Stream directly in the <strong className="text-white">Live Studio</strong> at the top of this page.</li>
              <li>Load any custom M3U playlist locally in the <strong className="text-white">M3U Studio</strong> section.</li>
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
