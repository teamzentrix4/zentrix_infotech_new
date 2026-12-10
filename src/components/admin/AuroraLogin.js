'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import AuroraBackground from './AuroraBackground';
import './aurora.css';

export default function AuroraLogin({ initialError = '' }) {
  const scene = useRef(null);
  const card = useRef(null);
  const particles = useRef(null);
  const audio = useRef(null);
  const timers = useRef([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [phase, setPhase] = useState('idle');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [success, setSuccess] = useState(false);
  const [sound, setSound] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layer = particles.current;
    const flakes = [];
    const animation = gsap.context(() => {
      if (!reduced && layer && card.current) {
        const rect = card.current.getBoundingClientRect();
        const count = innerWidth < 640 ? 30 : 55;
        for (let i = 0; i < count; i++) {
          const flake = document.createElement('i');
          flake.className = 'aurora-build-flake';
          layer.appendChild(flake);
          flakes.push(flake);
          const edge = i % 4, progress = Math.random();
          const x = edge === 0 ? rect.left + progress * rect.width : edge === 1 ? rect.right : edge === 2 ? rect.right - progress * rect.width : rect.left;
          const y = edge === 0 ? rect.top : edge === 1 ? rect.top + progress * rect.height : edge === 2 ? rect.bottom : rect.bottom - progress * rect.height;
          gsap.set(flake, { left: x, top: y, x: (Math.random() - .5) * innerWidth * .75, y: -80 - Math.random() * innerHeight * .6, scale: .4 + Math.random(), opacity: 0 });
          gsap.timeline().to(flake, { opacity: .8, duration: .35, delay: Math.random() * .65 }).to(flake, { x: 0, y: 0, opacity: 1, duration: 1.4 + Math.random() * .65, ease: 'power2.inOut' }, '<').to(flake, { opacity: 0, scale: .15, duration: .65, delay: .1 });
        }
      }
      gsap.fromTo(card.current, { opacity: 0, scale: reduced ? 1 : .98 }, { opacity: 1, scale: 1, duration: reduced ? .2 : .65, delay: reduced ? 0 : .65 });
      gsap.fromTo('.aurora-enter', { opacity: 0, y: reduced ? 0 : 8 }, { opacity: 1, y: 0, duration: .35, delay: reduced ? .1 : 1, stagger: reduced ? 0 : .05 });
    }, card);
    return () => {
      animation.revert();
      flakes.forEach(flake => flake.remove());
      timers.current.forEach(clearTimeout);
      const active = audio.current;
      audio.current = null;
      if (active) active.close().catch(() => {});
    };
  }, []);

  function playCue(kind, force = false) {
    if (!sound && !force) return;
    try {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return;
      const ctx = audio.current || (audio.current = new AudioEngine());
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (ctx.state === 'closed') return;
      const notes = kind === 'success' ? [523.25, 659.25, 783.99] : kind === 'error' ? [220, 174.61] : kind === 'submit' ? [392, 523.25] : kind === 'enable' ? [440, 659.25] : [720];
      notes.forEach((frequency, index) => {
        const oscillator = ctx.createOscillator(), gain = ctx.createGain();
        const time = ctx.currentTime + index * .11, duration = kind === 'type' ? .075 : .35;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, time);
        if (kind === 'type') oscillator.frequency.exponentialRampToValueAtTime(520, time + duration);
        gain.gain.setValueAtTime(.0001, time);
        gain.gain.exponentialRampToValueAtTime(kind === 'type' ? .045 : .09, time + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
        oscillator.connect(gain); gain.connect(ctx.destination);
        oscillator.start(time); oscillator.stop(time + duration + .01);
      });
    } catch { /* Audio must not interrupt sign-in. */ }
  }
  function toggleSound() {
    if (sound) {
      setSound(false);
      const active = audio.current;
      audio.current = null;
      if (active) active.close().catch(() => {});
    } else {
      setSound(true);
      playCue('enable', true);
    }
  }
  async function submit(event) {
    event.preventDefault();
    playCue('submit');
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, remember }) });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          playCue('error');
          setError('Wrong email or password');
          setPhase('error');
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(card.current, { x: -10 }, { x: 0, duration: .45, ease: 'elastic.out(1, .25)' });
          timers.current.push(setTimeout(() => setPhase('idle'), 2000));
        } else setError(data.error || 'Unable to sign in. Please try again.');
        setBusy(false);
        return;
      }
      playCue('success');
      setPhase('success');
      setSuccess(true);
      gsap.to(card.current, { opacity: 0, scale: 1.02, duration: .35 });
      timers.current.push(setTimeout(() => window.location.replace('/admin/dashboard'), 3000));
    } catch {
      setError('Unable to connect. Please try again.');
      setBusy(false);
    }
  }
  return <div className={`aurora-login ${phase === 'focus' ? 'is-focused' : ''} ${phase === 'error' ? 'is-error' : ''} ${success ? 'is-success' : ''}`}>
    <AuroraBackground sceneRef={scene} phase={phase}/><div className="aurora-vignette"/><div ref={particles} className="aurora-particles" aria-hidden="true"/>
    <div className="aurora-top"><span>ADMIN PANEL</span><button type="button" onClick={toggleSound} aria-label={sound ? 'Mute sound' : 'Enable sound'} aria-pressed={sound}><span aria-hidden="true">{sound ? '♫' : '♪'}</span><span className="aurora-sound-label">{sound ? 'ON' : 'OFF'}</span></button></div>
    <div className="aurora-shooting-star" aria-hidden="true"/><div className="aurora-glow"/>
    <div className="aurora-card" ref={card}>
      <div className="aurora-enter aurora-logo" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 18c4-8 7 8 11 0s7 8 11 0M5 23c4-8 7 8 11 0s7 8 11 0" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg></div>
      <h1 className="aurora-enter">Welcome back, Admin</h1><p className="aurora-enter aurora-subtitle">Sign in to your workspace under the northern lights.</p>
      <form onSubmit={submit}>
        <div className="aurora-enter aurora-field"><label htmlFor="aurora-email">Email</label><input id="aurora-email" type="text" autoComplete="username" placeholder="Enter your email" required value={email} onFocus={() => setPhase('focus')} onBlur={() => setPhase('idle')} onChange={e => { setEmail(e.target.value); playCue('type'); }}/></div>
        <div className="aurora-enter aurora-field"><label htmlFor="aurora-password">Password</label><div className="aurora-password"><input id="aurora-password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required value={password} aria-describedby="aurora-error" aria-invalid={phase === 'error'} onFocus={() => setPhase('focus')} onBlur={() => setPhase('idle')} onChange={e => { setPassword(e.target.value); playCue('type'); }}/><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{show && <path d="M4 4 20 20"/>}</svg></button></div><p id="aurora-error" className="aurora-error" role="alert" aria-live="polite">{error}</p></div>
        <div className="aurora-enter aurora-options"><label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/> Keep me signed in</label><a href="mailto:info@zentrixinfotech.com?subject=Admin%20access%20help">Forgot password?</a></div>
        <button className="aurora-enter aurora-submit" disabled={busy} type="submit">{busy ? (success ? 'Signing you in…' : 'Signing in…') : 'Sign in'} <span aria-hidden="true">↗</span></button>
      </form><div className="aurora-enter aurora-card-footer"><span>✦</span> A little space to do great things.</div>
    </div>
    {success && <div className="aurora-welcome" role="status"><span>✦</span><h2>Welcome to the Zentrix Admin Panel</h2><p>Your workspace is ready.</p></div>}<div className="aurora-bottom">ZENTRIX INFOTECH <span>•</span> YOUR WORKSPACE</div>
  </div>;
}
