'use client';
import { useState } from 'react';

const services = ['Digital Marketing', 'Software Development', 'Web Development', 'App Development', 'Video Shoot & Editing'];
const cities = ['Agra', 'Aligarh', 'Bareilly', 'Delhi', 'Ghaziabad', 'Gurugram', 'Kanpur', 'Lucknow', 'Meerut', 'Moradabad', 'Mumbai', 'Noida', 'Other'];
const inputClass = 'w-full py-3 px-4 rounded-xl border border-border bg-background/60 dark:bg-black/30 text-textHeading placeholder:text-textDescription/60 focus:outline-none focus:ring-2 focus:ring-[#8356FB] font-bodyfont text-xs sm:text-sm transition-all';
const labelClass = 'font-headingfont font-bold text-xs sm:text-sm text-textHeading tracking-wide';

export default function ContactForm({ seoPage = null }) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setStatus('sending'); setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const message = data.city ? `City: ${data.city}\n\n${data.message}` : data.message;
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, message, source: seoPage ? 'SEO Page' : 'contact-page', seoPage: seoPage ? { ...seoPage, url: window.location.href } : undefined }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
      setStatus('sent');
    } catch (err) { setError(err.message || 'Something went wrong. Please try again.'); setStatus('idle'); }
  }
  if (status === 'sent') return <p role="status" className="font-bodyfont text-textHeading">Thank you! Your consultation request has been received. Our team will contact you shortly.</p>;
  return <form onSubmit={submit} className="w-full flex-1 flex flex-col justify-between gap-5">
    <label className="flex flex-col gap-2"><span className={labelClass}>Service</span><select name="service" defaultValue="" required className={inputClass}><option value="" disabled>Select Service</option>{services.map(service => <option key={service} value={service}>{service}</option>)}</select></label>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <label className="flex flex-col gap-1"><span className={labelClass}>Name *</span><input className={inputClass} name="name" placeholder="Your name" autoComplete="name" required /></label>
      <label className="flex flex-col gap-1"><span className={labelClass}>Phone *</span><input className={inputClass} name="phone" type="tel" placeholder="Your phone number" autoComplete="tel" required /></label>
      <label className="flex flex-col gap-1"><span className={labelClass}>Email *</span><input className={inputClass} name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
      <label className="flex flex-col gap-1"><span className={labelClass}>City</span><select className={inputClass} name="city" defaultValue=""><option value="">Select City</option>{cities.map(city => <option key={city} value={city}>{city}</option>)}</select></label>
    </div>
    <label className="flex flex-1 flex-col gap-1.5 min-h-[140px]"><span className={labelClass}>Message *</span><textarea name="message" placeholder="Tell us about your requirements..." required className={`${inputClass} flex-1 min-h-[120px] resize-y`} /></label>
    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
    <button type="submit" disabled={status === 'sending'} className="w-full mt-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#8356FB] to-[#6A3AE0] hover:from-[#7645F5] hover:to-[#5B2FD0] text-white font-headingfont font-bold text-base sm:text-lg transition-all duration-200 shadow-[0_0_24px_rgba(131,86,251,0.35)] disabled:opacity-50">{status === 'sending' ? 'Sending…' : 'Get Free Consultation →'}</button>
    <p className="font-bodyfont text-[11px] text-textDescription text-center -mt-1">Your information is safe with us!</p>
  </form>;
}
