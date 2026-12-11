import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface FullscreenDoc extends Document {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenEl extends HTMLElement {
  webkitRequestFullscreen?: (options?: FullscreenOptions) => Promise<void> | void;
}

export function useFullscreen() {
  const getIsFs = () => {
    if (typeof document === 'undefined') return false;
    const doc = document as FullscreenDoc;
    return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  };

  const getIsStandalone = () => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.matchMedia?.('(display-mode: fullscreen)').matches ||
      (window.navigator as { standalone?: boolean }).standalone === true
    );
  };

  const [isFullscreen, setIsFullscreen] = useState(getIsFs);
  const [isStandalone] = useState(getIsStandalone);

  const canFullscreen =
    typeof document !== 'undefined' &&
    !isStandalone &&
    Boolean(
      document.fullscreenEnabled ||
        (document as FullscreenDoc).webkitFullscreenEnabled ||
        (document.documentElement as FullscreenEl).requestFullscreen ||
        (document.documentElement as FullscreenEl).webkitRequestFullscreen
    );

  useEffect(() => {
    const onChange = () => setIsFullscreen(getIsFs());
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  const enterFullscreen = useCallback(async () => {
    if (typeof document === 'undefined' || getIsFs() || getIsStandalone()) return false;
    const root = document.documentElement as FullscreenEl;
    try {
      if (root.requestFullscreen) {
        await root.requestFullscreen({ navigationUI: 'hide' });
        return true;
      }
      if (root.webkitRequestFullscreen) {
        await root.webkitRequestFullscreen();
        return true;
      }
    } catch {
      // Ignore fullscreen denial (e.g. iframe restrictions or iOS Safari)
    }
    return false;
  }, []);

  const exitFullscreen = useCallback(async () => {
    if (typeof document === 'undefined' || !getIsFs()) return false;
    const doc = document as FullscreenDoc;
    try {
      if (doc.exitFullscreen) {
        await doc.exitFullscreen();
        return true;
      }
      if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
        return true;
      }
    } catch {
      // Ignore exit errors
    }
    return false;
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (getIsFs()) {
      return exitFullscreen();
    }
    return enterFullscreen();
  }, [enterFullscreen, exitFullscreen]);

  return {
    isFullscreen,
    isStandalone,
    canFullscreen,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
  };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.matchMedia?.('(display-mode: fullscreen)').matches ||
      (window.navigator as { standalone?: boolean }).standalone === true
    );
  });
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isIOSDevice =
      /iPad|iPhone|iPod/.test(navigator.userAgent) &&
      !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined') return;
    const wakeLockApi = (
      navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      }
    ).wakeLock;
    if (!wakeLockApi?.request) return;

    let cancelled = false;
    let sentinel: { release: () => Promise<void> } | null = null;

    const acquire = async () => {
      if (cancelled || document.hidden) return;
      try {
        sentinel = await wakeLockApi.request('screen');
      } catch {
        // Ignore wake lock rejection (battery saver or unsupported browser context)
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !sentinel) {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (sentinel) {
        void sentinel.release().catch(() => {});
        sentinel = null;
      }
    };
  }, [active]);
}
