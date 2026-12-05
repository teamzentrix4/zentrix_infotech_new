'use client';

import { useEffect, useRef, useState } from 'react';

export default function VideoBanner() {
  const frame = useRef(null);
  const [height, setHeight] = useState(600);
  useEffect(() => {
    let resizeObserver;
    const syncTheme = () => {
      const root = frame.current?.contentDocument?.documentElement;
      if (root) root.dataset.theme = document.documentElement.classList.contains('light') ? 'light' : 'dark';
    };
    const onLoad = () => {
      syncTheme();
      const section = frame.current?.contentDocument?.querySelector('.vb2');
      if (!section) return;
      resizeObserver?.disconnect();
      const resize = () => setHeight(Math.ceil(section.getBoundingClientRect().height));
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(section);
      resize();
    };
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const currentFrame = frame.current;
    currentFrame?.addEventListener('load', onLoad);
    if (currentFrame?.contentDocument?.readyState === 'complete') onLoad();
    return () => { observer.disconnect(); resizeObserver?.disconnect(); currentFrame?.removeEventListener('load', onLoad); };
  }, []);
  return <iframe ref={frame} src="/video-banner-2.html" title="Video shoot and editing animation" scrolling="no" style={{ display: 'block', width: '100%', height, border: 0 }} />;
}
