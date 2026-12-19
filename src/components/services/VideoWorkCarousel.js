'use client';

import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

// Add each finished video URL in `src` when the videos are ready.
// Keeping the entries here leaves the layout and carousel ready in the meantime.
const VIDEO_SLOTS = [
  { id: 'video-work-1', title: 'Brand Film Production', tag: 'On-Location Shoot', src: 'https://res.cloudinary.com/dxpyhablz/video/upload/v1797175920/SaveVid.Net_AQOzU9S5OCAgQs59WwjAGDqalRyxPGsVJN9gB9bt7fojZSf-1ajckMZRmT7IEC8-MwFNb3fWE8_n9kcK2wpz7UKCdtzsNWRC_ceEQFU_p2fssk.mp4' },
  { id: 'video-work-2', title: 'Product Storytelling', tag: 'Product Video', src: 'https://res.cloudinary.com/dxpyhablz/video/upload/v1797175893/SaveVid.Net_AQNvZDSy5B8mWQmQWrLotddfP5toOoDhRDF43Q0F3VMnigCO_iX7R_7amEqyTx91tQ6sJHYLAU-wVs3euGf3ihlCoJj88jUHlXQiyXo_m6qqxa.mp4' },
  { id: 'video-work-3', title: 'Social Media Reels', tag: 'Short-Form Editing', src: 'https://res.cloudinary.com/dxpyhablz/video/upload/v1797175920/SaveVid.Net_AQNxU5AGvF6kgZ0L_ncj9wG_ID8liHcAmYyCICIRF-K4p-RP7bk1drkp6sxl_xJilN3dmBP5d6sCEEy6qekXkZeptapxaEQaExHaD0E_nqt5x9.mp4' },
  { id: 'video-work-4', title: 'Corporate Visuals', tag: 'Corporate Film', src: 'https://res.cloudinary.com/dxpyhablz/video/upload/v1797175968/SaveVid.Net_AQM0HT4XMEFWyCjU5j9FHpVtHUis4qJDn_HuaMNoiTjk5gzJ3iBqqPE1jBaaejiU0Jd7_mOc8_olRPWp3gjK47DriNOtHnfjubkG8fE_sicx34.mp4' },
  { id: 'video-work-5', title: 'Campaign Video', tag: 'Video Production', src: 'https://res.cloudinary.com/dxpyhablz/video/upload/v1797175896/SaveVid.Net_AQPe-Wc97U4qfWOfNxoLm3u-89eCELs7ADxkWMKc8pO3Ym356iLOZin4Tsh02ZHkR6JdWY4BpDjSS9rHdBW7TfY7a8JbujYxYtluNDSKQw_poyhhb.mp4' },
];

export default function VideoWorkCarousel({ videos = VIDEO_SLOTS }) {
  const autoplayPlugin = useRef(null);
  if (!autoplayPlugin.current) autoplayPlugin.current = Autoplay({ breakpoints: { '(prefers-reduced-motion: reduce)': { active: false } }, delay: 3500, stopOnInteraction: false });
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'start', skipSnaps: false },
    [autoplayPlugin.current]
  );
  const [activeVideo, setActiveVideo] = useState(null);

  function getAutoplay() {
    try {
      return emblaApi?.plugins?.()?.autoplay || null;
    } catch {
      return null;
    }
  }

  function safePlay() {
    try {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) getAutoplay()?.play?.();
    } catch {
      // Carousel controls should never block a video from opening.
    }
  }

  function pauseCarousel() {
    try { getAutoplay()?.stop?.(); } catch { /* Ignore autoplay lifecycle races. */ }
  }

  function resumeCarousel() {
    if (!activeVideo) safePlay();
  }

  function closeVideo() {
    setActiveVideo(null);
    safePlay();
  }

  return (
    <div className="w-full flex flex-col gap-6" onMouseEnter={pauseCarousel} onMouseLeave={resumeCarousel}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold text-navTextHover font-headingfont">
            Video Portfolio
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-textHeading font-headingfont mt-1">
            Our Video Work
          </h2>
          <p className="text-sm sm:text-base text-textDescription font-bodyfont mt-2 max-w-2xl">
            Swipe through our production and editing projects. Final videos will be added here shortly.
          </p>
        </div>
      </div>

      <div ref={emblaRef} className="w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing select-none pt-2 pb-2">
        <div className="flex -ml-5">
          {videos.map((video) => (
            <div key={video.id} className="min-w-0 shrink-0 grow-0 pl-5 basis-[82%] sm:basis-1/2 lg:basis-1/4 xl:basis-1/5">
              <button
                type="button"
                disabled={!video.src}
                onClick={() => {
                  if (!video.src) return;
                  setActiveVideo(video);
                  safePlay();
                }}
                className="group block w-full touch-pan-y overflow-hidden rounded-2xl border border-border bg-cardBg text-left shadow-sm hover:border-[#56e6ef] hover:shadow-[0_0_25px_rgba(86,230,239,0.25)] transition-all disabled:cursor-default"
                aria-label={video.src ? `Play ${video.title}` : `${video.title} video coming soon`}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[linear-gradient(135deg,#152b2e,#2a1e53_55%,#103d50)]">
                  {video.src ? (
                    <video src={video.src} autoPlay muted loop playsInline preload="metadata" className="pointer-events-none w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-white/80">
                      <span className="grid place-items-center w-14 h-14 rounded-full border border-white/25 bg-white/10 text-2xl" aria-hidden="true">▶</span>
                    </div>
                  )}
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {activeVideo && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] min-h-[100dvh] bg-[#071112]/90 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Video player" onClick={closeVideo}>
          <div className="relative w-full max-w-4xl rounded-3xl overflow-hidden border border-white/15 bg-[#102123] shadow-[0_25px_90px_rgba(0,0,0,.6)]" onClick={(event) => event.stopPropagation()}>
            <div className="relative bg-black">
              <video src={activeVideo.src} controls autoPlay muted={false} playsInline className="w-full max-h-[76vh] bg-black object-contain" />
              <button type="button" onClick={closeVideo} aria-label="Close video" title="Close" className="absolute right-4 top-4 grid h-14 w-14 place-items-center rounded-full border border-white/30 bg-[#101b1dcc] text-4xl font-light leading-none text-white shadow-lg transition hover:border-[#a8f4f9] hover:bg-[#56e6ef]">×</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
