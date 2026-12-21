'use client';

import { useEffect, useState } from 'react';

import ConsultationSelect from './ConsultationSelect';
import { services, cities } from '@/lib/consultationOptions';

export default function ConsultationPopup() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [activeSelect, setActiveSelect] = useState('');
  const [service, setService] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    // Keep the brand intro visible first; the enquiry form follows its 2.1s animation.
    const timer = window.setTimeout(() => setOpen(true), 2250);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const { documentElement, body } = document;
    const previousHtmlOverflow = documentElement.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    documentElement.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      documentElement.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.paddingRight = previousBodyPaddingRight;
    };
  }, [open]);

  async function submit(event) {
    event.preventDefault();
    if (!service) {
      setError('Please select a service.');
      setActiveSelect('service');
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
    setStatus('sending');
    setError('');
    const data = Object.fromEntries(new FormData(form));
    const selectedCity = String(data.city || '').trim();
    const message = selectedCity ? `City: ${selectedCity}\n\n${data.message}` : data.message;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, message, source: 'website-popup' }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
      setStatus('sent');
    } catch (requestError) {
      setStatus('idle');
      setError(requestError.message);
    }
  }

  if (!open) return null;

  return (
    <div className="consultation-overlay" role="dialog" aria-modal="true" aria-labelledby="consultation-title">
      <section className="consultation-popup">
        <button className="consultation-close" onClick={() => setOpen(false)} aria-label="Close consultation form">×</button>
        <div className="consultation-topbar">
          <img src="/images/zentrix-logo-white.png" alt="Zentrix Infotech" className="consultation-logo consultation-logo-dark" />
          <img src="/images/zentrix-logo.png" alt="Zentrix Infotech" className="consultation-logo consultation-logo-light" />
          <span className="consultation-step"><i /> Free consultation</span>
        </div>

        {status === 'sent' ? (
          <div className="consultation-success">
            <span aria-hidden="true">✓</span>
            <h2>Thank you!</h2>
            <p>Your consultation request has been received. Our team will contact you shortly.</p>
            <button type="button" onClick={() => setOpen(false)}>Close</button>
          </div>
        ) : (
          <>
            <div className="consultation-heading">
              <span className="consultation-kicker">LET’S START A CONVERSATION</span>
              <h2 id="consultation-title">What are you <em>looking for?</em></h2>
              <p>Share your requirement. We’ll help you choose the right way to build it.</p>
            </div>

            <form onSubmit={submit} className="consultation-form">
              <div className="consultation-field consultation-wide">
                <span>Service</span>
                <ConsultationSelect name="service" value={service} placeholder="Select Service" options={services} active={activeSelect} setActive={setActiveSelect} setValue={setService} />
              </div>
              <div className="consultation-grid">
                <label className="consultation-field">
                  <span>Name <b>*</b></span>
                  <input name="name" placeholder="Name" autoComplete="name" required pattern="[A-Za-z ]+" onInput={(event) => { event.currentTarget.value = event.currentTarget.value.replace(/[^A-Za-z ]/g, ''); }} />
                </label>
                <label className="consultation-field">
                  <span>Phone <b>*</b></span>
                  <input name="phone" type="tel" placeholder="Phone No." autoComplete="tel" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" required onInput={(event) => { event.currentTarget.value = event.currentTarget.value.replace(/\D/g, '').slice(0, 10); }} />
                </label>
                <label className="consultation-field">
                  <span>Email <b>*</b></span>
                  <input name="email" type="email" placeholder="your@gmail.com" autoComplete="email" required />
                </label>
                <div className="consultation-field">
                  <span>City</span>
                  <ConsultationSelect name="city" value={city} placeholder="Select City" options={cities} active={activeSelect} setActive={setActiveSelect} setValue={setCity} />
                </div>
              </div>
              <label className="consultation-field consultation-wide">
                <span>Message <b>*</b></span>
                <textarea name="message" rows="3" placeholder="Tell us about your requirements..." required />
              </label>
              {error && <p role="alert" className="consultation-error">{error}</p>}
              <button className="consultation-submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Get Free Consultation'}
              </button>
            </form>
            <p className="consultation-safe">🔒 Your information is safe with us!</p>
          </>
        )}
      </section>
    </div>
  );
}
