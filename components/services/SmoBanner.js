'use client';
import { useEffect, useRef } from 'react';

export default function SmoBanner() {
  const frame = useRef(null);
  useEffect(() => {
    const syncTheme = () => {
      const root = frame.current?.contentDocument?.documentElement;
      if (root) root.dataset.theme = document.documentElement.classList.contains('light') ? 'light' : 'dark';
    };
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const currentFrame = frame.current;
    currentFrame?.addEventListener('load', syncTheme);
    syncTheme();
    return () => { observer.disconnect(); currentFrame?.removeEventListener('load', syncTheme); };
  }, []);
  return <iframe ref={frame} src="/smo-banner.html" title="Social media optimization animation" className="smo-banner-frame" scrolling="no" />;
}
