'use client';
import { useEffect, useRef, useState } from 'react';
import VideoBanner from './VideoBanner';

export default function WebBanner() {
  const [mobile, setMobile] = useState(null);
  const container = useRef(null);
  useEffect(() => {
    const element = container.current;
    setMobile(element.clientWidth <= 680);
    const observer = new ResizeObserver(([entry]) => setMobile(entry.contentRect.width <= 680));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={container} style={{ minHeight: mobile === null ? 400 : undefined }}>
      {mobile !== null && <VideoBanner key={String(mobile)} src={mobile ? '/web-banner-3-mobile.html' : '/web-banner-3-landscape.html'} selector={mobile ? '.xm' : '.x'} title="Web development animation" />}
    </div>
  );
}
