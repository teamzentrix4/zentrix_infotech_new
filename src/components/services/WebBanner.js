'use client';
import { useEffect, useState } from 'react';
import VideoBanner from './VideoBanner';

export default function WebBanner() {
  const [mobile, setMobile] = useState(null);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 680px)');
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  if (mobile === null) return <div style={{ minHeight: 400 }} />;
  return <VideoBanner key={mobile ? 'mobile' : 'desktop'} src={mobile ? '/web-banner-3-mobile.html' : '/web-banner-3-landscape.html'} selector={mobile ? '.xm' : '.x'} title="Web development animation" />;
}
