'use client';
import { useState } from 'react';
import ConsultationSelect from '../ConsultationSelect';
import { services } from '@/lib/consultationOptions';

export default function BlogEnquiryForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: ''
  });
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [activeSelect, setActiveSelect] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          source: 'blog-sidebar-enquiry'
        })
      });
      if (res.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', phone: '', service: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="blog-enquiry-form w-full bg-cardBg border border-border rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-9 shadow-[0_12px_40px_rgb(0,0,0,0.12)] dark:shadow-[0_0_30px_rgba(0,0,0,0.5)] font-headingfont transition-all">
      <div className="text-center mb-4 sm:mb-8">
        <h3 className="font-headingfont font-bold text-2xl sm:text-3xl lg:text-[28px] text-textHeading tracking-tight leading-snug">
          Let&apos;s Grow Your Business Together
        </h3>
        <p className="font-bodyfont text-xs sm:text-sm text-textDescription mt-2">
          Have an idea or need expert help? Tell us below.
        </p>
      </div>

      {status === 'success' ? (
        <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 text-center font-bodyfont text-sm sm:text-base">
          <p className="font-bold text-lg mb-1">Thank you!</p>
          <p>Your enquiry has been received. Our team will contact you shortly.</p>
          <button
            onClick={() => setStatus('idle')}
            className="mt-4 text-xs sm:text-sm underline text-navTextHover hover:opacity-80 font-semibold"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-6 font-bodyfont">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
            {/* Name */}
            <div className="flex flex-col gap-1">
              <label htmlFor="blog-name" className="text-xs sm:text-sm font-semibold text-textHeading font-headingfont">
                Name
              </label>
              <input
                id="blog-name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Name"
                className="blog-enquiry-input w-full py-2.5 sm:py-3.5 px-4 rounded-xl border border-border bg-background/70 dark:bg-black/30 text-textHeading placeholder:text-textDescription/50 focus:outline-none focus:ring-2 focus:ring-[#56e6ef] text-sm sm:text-base transition-all"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1">
              <label htmlFor="blog-email" className="text-xs sm:text-sm font-semibold text-textHeading font-headingfont">
                Email
              </label>
              <input
                id="blog-email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="blog-enquiry-input w-full py-2.5 sm:py-3.5 px-4 rounded-xl border border-border bg-background/70 dark:bg-black/30 text-textHeading placeholder:text-textDescription/50 focus:outline-none focus:ring-2 focus:ring-[#56e6ef] text-sm sm:text-base transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
            {/* Phone */}
            <div className="flex flex-col gap-1">
              <label htmlFor="blog-phone" className="text-xs sm:text-sm font-semibold text-textHeading font-headingfont">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                id="blog-phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone"
                className="blog-enquiry-input w-full py-2.5 sm:py-3.5 px-4 rounded-xl border border-border bg-background/70 dark:bg-black/30 text-textHeading placeholder:text-textDescription/50 focus:outline-none focus:ring-2 focus:ring-[#56e6ef] text-sm sm:text-base transition-all"
              />
            </div>

            {/* Services */}
            <div className="flex flex-col gap-1">
              <label htmlFor="blog-service" className="text-xs sm:text-sm font-semibold text-textHeading font-headingfont">
                Services
              </label>
              <ConsultationSelect
                name="service"
                value={formData.service}
                placeholder="Select a Service"
                options={services}
                active={activeSelect}
                setActive={setActiveSelect}
                setValue={(value) => setFormData(prev => ({ ...prev, service: value }))}
              />
            </div>
          </div>

          {/* Message */}
          <div className="flex flex-col gap-1">
            <label htmlFor="blog-message" className="text-xs sm:text-sm font-semibold text-textHeading font-headingfont">
              Message
            </label>
            <textarea
              id="blog-message"
              name="message"
              rows={4}
              value={formData.message}
              onChange={handleChange}
              placeholder="Tell us about your project..."
              className="blog-enquiry-input w-full py-2.5 sm:py-3.5 px-4 rounded-xl border border-border bg-background/70 dark:bg-black/30 text-textHeading placeholder:text-textDescription/50 focus:outline-none focus:ring-2 focus:ring-[#56e6ef] text-sm sm:text-base transition-all resize-none leading-relaxed"
            />
          </div>

          {status === 'error' && (
            <p className="text-xs sm:text-sm text-red-500 font-medium">Something went wrong. Please try again.</p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="CTA-Button w-full mt-1 sm:mt-2 py-3 sm:py-4 px-6 rounded-xl text-slate-950 font-headingfont font-bold text-base sm:text-lg shadow-lg shadow-cyan-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navTextHover disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 group/btn"
          >
            <span>{status === 'submitting' ? 'Submitting...' : 'Submit Enquiry'}</span>
          </button>
        </form>
      )}
    </div>
  );
}

