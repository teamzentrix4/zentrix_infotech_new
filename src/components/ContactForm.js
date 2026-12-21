'use client';
import { useState } from 'react';

import ConsultationSelect from './ConsultationSelect';
import { services, cities } from '@/lib/consultationOptions';
const inputClass = 'w-full py-3 px-4 rounded-xl border border-border bg-background/60 dark:bg-black/30 text-textHeading placeholder:text-textDescription/60 focus:outline-none focus:ring-2 focus:ring-[#56e6ef] font-bodyfont text-xs sm:text-sm transition-all';
const labelClass = 'font-headingfont font-bold text-xs sm:text-sm text-textHeading tracking-wide';

export default function ContactForm({ seoPage = null }) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [activeSelect, setActiveSelect] = useState('');
  const [service, setService] = useState('');
  const [city, setCity] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (!service) {
      setError('Please select a service.');
      setActiveSelect('service');
      event.currentTarget.querySelector('[aria-haspopup=listbox]').focus();
      return;
    }
    const form = event.currentTarget;
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    if (!/^[A-Za-z ]+$/.test(name)) {
      setError('Name can contain alphabets and spaces only.');
      form.elements.name.focus();
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number.');
      form.elements.phone.focus();
      return;
    }
    setStatus('sending'); setError('');
    const data = Object.fromEntries(new FormData(form));
    const message = data.city ? `City: ${data.city}\n\n${data.message}` : data.message;
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, message, source: seoPage ? 'SEO Page' : 'contact-page', seoPage: seoPage ? { ...seoPage, url: window.location.href } : undefined }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
      setStatus('sent');
    } catch (err) { setError(err.message || 'Something went wrong. Please try again.'); setStatus('idle'); }
  }
  if (status === 'sent') return <p role="status" className="font-bodyfont text-textHeading">Thank you! Your consultation request has been received. Our team will contact you shortly.</p>;
  return <form onSubmit={submit} className={`w-full flex-1 flex flex-col justify-between gap-5 ${seoPage ? '' : 'lg:gap-3'}`}>
    <div className="flex flex-col gap-2">
      <span className={labelClass}>Service</span>
      <ConsultationSelect name="service" value={service} placeholder="Select Service" options={services} active={activeSelect} setActive={setActiveSelect} setValue={setService} />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <label className="flex flex-col gap-1"><span className={labelClass}>Name *</span><input className={inputClass} name="name" placeholder="Name" autoComplete="name" required pattern="[A-Za-z ]+" onInput={(event) => { event.currentTarget.value = event.currentTarget.value.replace(/[^A-Za-z ]/g, ''); }} /></label>
      <label className="flex flex-col gap-1"><span className={labelClass}>Phone *</span><input className={inputClass} name="phone" type="tel" placeholder="Phone No." autoComplete="tel" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" required onInput={(event) => { event.currentTarget.value = event.currentTarget.value.replace(/\D/g, '').slice(0, 10); }} /></label>
      <label className="flex flex-col gap-1"><span className={labelClass}>Email *</span><input className={inputClass} name="email" type="email" placeholder="your@gmail.com" autoComplete="email" required /></label>
      <div className="flex flex-col gap-2 lg:gap-1">
        <span className={labelClass}>City</span>
        <ConsultationSelect name="city" value={city} placeholder="Select City" options={cities} active={activeSelect} setActive={setActiveSelect} setValue={setCity} allowClear />
      </div>
    </div>
    <label className="flex flex-1 flex-col gap-1.5 min-h-[140px]"><span className={labelClass}>Message *</span><textarea name="message" placeholder="Tell us about your requirements..." required className={`${inputClass} flex-1 min-h-[120px] resize-y`} /></label>
    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
    <button type="submit" disabled={status === 'sending'} className="contact-submit w-full mt-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#56e6ef] to-[#3accd3] hover:from-[#45dfe8] hover:to-[#2fbcc4] text-white font-headingfont font-bold text-base sm:text-lg transition-all duration-200 shadow-[0_0_24px_rgba(86,230,239,0.35)] disabled:opacity-50">{status === 'sending' ? 'Sending…' : 'Get Free Consultation →'}</button>
    <p className="font-bodyfont text-[11px] text-textDescription text-center -mt-1">Your information is safe with us!</p>
  </form>;
}
