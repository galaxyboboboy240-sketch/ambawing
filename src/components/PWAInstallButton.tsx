import { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/useFullscreenAndInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-600/25 font-semibold text-sky-200 transition-colors hover:bg-sky-600/40 whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[44px] w-full px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Pasang App (Layar Penuh)</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-800 font-semibold text-stone-200 transition-colors hover:bg-stone-700 whitespace-nowrap shrink-0 ${
            compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[44px] w-full px-4 py-2.5 text-sm'
          }`}
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span>Pasang di iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-stone-700 bg-stone-900 p-5 text-stone-100 shadow-2xl">
              <h3 className="font-display text-lg font-bold text-white">
                Pasang di iPhone / iPad
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-300">
                1. Ketuk ikon <strong>Bagikan (Share)</strong> di bar Safari.<br />
                2. Gulir ke bawah lalu pilih <strong>Tambah ke Layar Utama</strong> agar game terbuka layar penuh tanpa bar browser.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[40px] w-full rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
