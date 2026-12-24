'use client';

import { useEffect, useState } from 'react';
import CityHubPage from '@/app/cities/CityHubPage';

export default function PreviewClient({ slug }) {
  const [form, setForm] = useState(null);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`city-hub-preview:${slug}`);
      if (stored) setForm(JSON.parse(stored));
    } catch { setForm(null); }
  }, [slug]);

  if (!form) return <section className="city-hub-preview-message"><h1>Preview unavailable</h1><p>Return to City Hubs, then open Preview again.</p></section>;
  return <CityHubPage page={{ slug, city_name: form.city_name, data: form }} />;
}
