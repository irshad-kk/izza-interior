import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface WalkthroughSlide {
  id: string;
  number: string;
  label: string;
  title: string;
  image: string;
}

const WALKTHROUGH_SLIDES: WalkthroughSlide[] = [
  {
    id: 'entrance',
    number: '01',
    label: 'Entrance',
    title: 'Home Entrance',
    image: '/images/hero-walkthrough/01-entrance.webp',
  },
  {
    id: 'foyer',
    number: '02',
    label: 'Foyer',
    title: 'Entry Foyer',
    image: '/images/hero-walkthrough/02-foyer.webp',
  },
  {
    id: 'living',
    number: '03',
    label: 'Living',
    title: 'Living Pavilion',
    image: '/images/hero-walkthrough/03-living.webp',
  },
  {
    id: 'dining-kitchen',
    number: '04',
    label: 'Kitchen & Dining',
    title: 'Dining & Kitchen',
    image: '/images/hero-walkthrough/04-dining-kitchen.webp',
  },
  {
    id: 'master-suite',
    number: '05',
    label: 'Master Suite',
    title: 'Private Suite',
    image: '/images/hero-walkthrough/05-master-suite.webp',
  },
];

const SLIDE_DURATION_MS = 4500;

export const CinematicWalkthrough: React.FC = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion);
  const [transitionCount, setTransitionCount] = useState(0);

  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Preload all 5 lightweight WebP images so transitions are instant
  useEffect(() => {
    WALKTHROUGH_SLIDES.forEach((slide) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = slide.image;
    });
  }, []);

  const goToSlide = useCallback(
    (nextIdx: number, dir?: 'next' | 'prev') => {
      const normalized =
        ((nextIdx % WALKTHROUGH_SLIDES.length) + WALKTHROUGH_SLIDES.length) %
        WALKTHROUGH_SLIDES.length;

      setActiveIndex((current) => {
        if (normalized === current) return current;
        setPrevIndex(current);
        setDirection(dir ?? (normalized > current ? 'next' : 'prev'));
        setTransitionCount((c) => c + 1);
        return normalized;
      });
    },
    []
  );

  // Smooth automatic slide progression
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      goToSlide(activeIndex + 1, 'next');
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReducedMotion, activeIndex, goToSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) {
        goToSlide(activeIndex + 1, 'next');
      } else {
        goToSlide(activeIndex - 1, 'prev');
      }
    }
  };

  const scrollToNextSection = () => {
    const about = document.getElementById('about');
    if (about) {
      about.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-screen min-h-[600px] max-h-[100svh] overflow-hidden bg-[#161514] flex flex-col justify-between"
      aria-label="Home Entrance & Interior Architectural Showcase"
    >
      {/* GPU-Composited Image Slide Layer */}
      <div className="absolute inset-0 z-0 select-none overflow-hidden">
        {WALKTHROUGH_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isPrev = idx === prevIndex;

          if (!isActive && !isPrev) {
            return (
              <div
                key={slide.id}
                className="absolute inset-0 opacity-0 pointer-events-none"
                aria-hidden="true"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                  decoding="async"
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                />
              </div>
            );
          }

          const slideAnimClass =
            isActive && transitionCount > 0 && !prefersReducedMotion
              ? direction === 'next'
                ? 'animate-hero-slide-next'
                : 'animate-hero-slide-prev'
              : '';

          return (
            <div
              key={slide.id}
              className={`absolute inset-0 will-change-transform ${
                isActive ? `z-20 opacity-100 ${slideAnimClass}` : 'z-10 opacity-100'
              }`}
              aria-hidden={!isActive}
            >
              <img
                src={slide.image}
                alt={`${slide.title} — Izza Interior`}
                className={`w-full h-full object-cover will-change-transform ${
                  !prefersReducedMotion ? 'animate-hero-kenburns' : ''
                }`}
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'auto'}
              />
            </div>
          );
        })}

        {/* Architectural scrims for clean headline readability */}
        <div className="absolute inset-0 z-30 bg-gradient-to-t from-[#161514]/85 via-[#161514]/20 to-[#161514]/45 pointer-events-none" />
        <div className="absolute inset-0 z-30 bg-gradient-to-r from-[#161514]/65 via-[#161514]/15 to-transparent pointer-events-none" />
      </div>

      {/* Top Spacer for Fixed Navbar */}
      <div className="relative z-40 h-20 sm:h-24 pointer-events-none" />

      {/* Editorial Hero Typography */}
      <div className="relative z-40 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 text-white my-auto pt-8">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs sm:text-sm tracking-[0.28em] uppercase text-[#C2A676] font-sans font-medium">
            Spaces Designed Around You
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal leading-[1.08] tracking-tight text-[#FAF8F5]">
            Where Architecture Meets Everyday Living.
          </h1>
          <p className="font-sans text-base sm:text-lg text-white/85 max-w-2xl font-light leading-relaxed">
            Thoughtfully designed interiors that bring beauty, functionality, and comfort into every corner of your home.
          </p>
        </div>
      </div>

      {/* Bottom Minimal Walkthrough Controls & Progress */}
      <div className="relative z-40 max-w-7xl w-full mx-auto px-4 sm:px-8 lg:px-12 pb-6 sm:pb-10 pr-16 md:pr-44 xl:pr-48 text-white flex flex-col justify-end space-y-3 sm:space-y-4">
        {/* Progress Line */}
        <div className="relative w-full h-[2px] sm:h-[3px] bg-white/20 overflow-hidden">
          <div
            key={`progress-${activeIndex}-${isPlaying}`}
            className={`absolute inset-0 bg-gradient-to-r from-[#A88B58] via-[#C2A676] to-[#E5D7B7] ${
              isPlaying && !prefersReducedMotion ? 'animate-hero-progress' : 'scale-x-0'
            }`}
          />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Playback + Scroll Explore */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => goToSlide(activeIndex - 1, 'prev')}
                className="w-8 h-8 border border-white/20 bg-black/35 hover:border-[#C2A676] hover:text-[#C2A676] flex items-center justify-center transition-colors"
                aria-label="Previous space"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="w-8 h-8 border border-white/20 bg-black/35 hover:border-[#C2A676] hover:text-[#C2A676] flex items-center justify-center transition-colors"
                aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 text-[#C2A676]" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-[#C2A676]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => goToSlide(activeIndex + 1, 'next')}
                className="w-8 h-8 border border-white/20 bg-black/35 hover:border-[#C2A676] hover:text-[#C2A676] flex items-center justify-center transition-colors"
                aria-label="Next space"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={scrollToNextSection}
              className="inline-flex items-center space-x-2 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-white/80 hover:text-[#C2A676] transition-colors pl-2"
            >
              <span>Explore Studio</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#C2A676] animate-bounce" />
            </button>
          </div>

          {/* Space Selector Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full scrollbar-none">
            {WALKTHROUGH_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`px-3 py-1.5 text-[11px] sm:text-xs tracking-wider transition-all duration-300 border text-left whitespace-nowrap flex items-center space-x-1.5 ${
                    isActive
                      ? 'border-[#C2A676] bg-[#C2A676]/25 text-white font-medium'
                      : 'border-white/15 bg-black/35 text-white/65 hover:text-white hover:border-white/40'
                  }`}
                  aria-label={`View ${slide.title}`}
                >
                  <span className="opacity-65 font-mono text-[10px]">{slide.number}</span>
                  <span>{slide.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CinematicWalkthrough;
