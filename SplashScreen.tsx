import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';

interface SplashScreenProps {
  lang: Language;
  onComplete: () => void;
}

const ANIMATION_DURATION_MS = 4200;
const SPLASH_SRC = `${import.meta.env.BASE_URL}king_splash.webp`;

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [fading, setFading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const dismissedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const dismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setFading(true);
    window.setTimeout(() => {
      onComplete();
    }, 450);
  };

  const handleImageReady = () => {
    if (loaded || dismissedRef.current) return;
    setLoaded(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(dismiss, ANIMATION_DURATION_MS);
  };

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      handleImageReady();
    }

    // Safety guard so the splash can never get stuck on black if an image request stalls
    const safety = window.setTimeout(() => {
      if (!dismissedRef.current && !timerRef.current) {
        dismiss();
      }
    }, 6500);

    return () => {
      window.clearTimeout(safety);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      id="splash-screen"
      className={`splash-overlay ${fading ? 'fading' : ''}`}
      onClick={dismiss}
      role="dialog"
      aria-label="King of My Heart"
    >
      <img
        ref={imgRef}
        className="splash-video"
        src={SPLASH_SRC}
        alt=""
        style={{ opacity: loaded ? 1 : 0 }}
        onLoad={handleImageReady}
        onError={dismiss}
      />
    </div>
  );
}
