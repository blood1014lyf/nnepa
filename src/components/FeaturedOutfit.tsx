/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types.ts';

interface FeaturedOutfitProps {
  outfit?: Product | null;
  products?: Product[];
  onViewDetails: (product?: Product) => void;
}

interface BestsellerSlide {
  id: string;
  productId: string;
  fallbackName: string;
  webmSrc: string;
  mp4Src: string;
}

const BESTSELLER_SLIDES: BestsellerSlide[] = [
  {
    id: 'golden-tiered-ensemble',
    productId: 'nf_golden_tiered_ensemble',
    fallbackName: 'The Golden Tiered Ensemble',
    webmSrc: '/assets/videos/bestseller_golden.webm',
    mp4Src: '/assets/videos/bestseller_golden.mp4',
  },
  {
    id: 'plum-petal-gown',
    productId: 'nf_plum_petal_gown',
    fallbackName: 'The Plum Petal Gown',
    webmSrc: '/assets/videos/bestseller_plum.webm',
    mp4Src: '/assets/videos/bestseller_plum.mp4',
  },
];

export default function FeaturedOutfit({
  outfit,
  products = [],
  onViewDetails,
}: FeaturedOutfitProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const slides = useMemo(() => {
    return BESTSELLER_SLIDES.map((slide) => {
      const matched =
        products.find((p) => p.id === slide.productId) ||
        (outfit && outfit.id === slide.productId ? outfit : null);
      return {
        ...slide,
        product: matched,
        name: matched?.name || slide.fallbackName,
        price: matched?.price ?? 0,
      };
    });
  }, [products, outfit]);

  const formatPrice = (price: number) => {
    return price > 0 ? `GH₵ ${price.toLocaleString()}` : 'Price on Request';
  };

  // Ensure smooth muted inline playback for all cutout videos
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const videos = videoRefs.current.filter(Boolean) as HTMLVideoElement[];

    videos.forEach((v) => {
      v.defaultMuted = true;
      v.muted = true;
      v.playsInline = true;
      if (!reducedMotion.matches) {
        v.play().catch(() => {});
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target as HTMLVideoElement;
          if (entry.isIntersecting && !reducedMotion.matches) {
            vid.play().catch(() => {});
          }
        });
      },
      { threshold: 0.15 }
    );

    videos.forEach((v) => observer.observe(v));

    const kickPlayback = () => {
      if (reducedMotion.matches) return;
      videos.forEach((v) => v.play().catch(() => {}));
      window.removeEventListener('touchstart', kickPlayback);
      window.removeEventListener('click', kickPlayback);
    };
    window.addEventListener('touchstart', kickPlayback, { passive: true });
    window.addEventListener('click', kickPlayback, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('touchstart', kickPlayback);
      window.removeEventListener('click', kickPlayback);
    };
  }, [slides.length]);

  // Track active centered slide on horizontal swipe/scroll
  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const slideNodes = Array.from(track.querySelectorAll<HTMLElement>('[data-bestseller-slide]'));
    if (slideNodes.length === 0) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDistance = Infinity;

    slideNodes.forEach((node, idx) => {
      const nodeCenter = node.offsetLeft + node.offsetWidth / 2;
      const dist = Math.abs(nodeCenter - trackCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    setActiveIndex(closestIdx);
  };

  const scrollToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const bounded = Math.max(0, Math.min(slides.length - 1, index));
    const target = track.querySelectorAll<HTMLElement>('[data-bestseller-slide]')[bounded];
    if (!target) return;

    const targetLeft = target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2;
    track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    setActiveIndex(bounded);
  };

  return (
    <section
      id="featured-outfit"
      aria-label="Our Bestsellers"
      className="relative w-full overflow-hidden py-14 sm:py-20 lg:py-24 select-none"
      style={{ backgroundColor: '#FBF7F2' }}
    >
      {/* ═══ STATIONARY LUXURY EDITORIAL BACKGROUND (CREAM + PALE LILAC ORGANIC CURVES) ═══ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Soft pale-lilac atmospheric radial gradients */}
        <div
          className="absolute -top-24 -right-24 w-[420px] h-[420px] sm:w-[640px] sm:h-[640px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245, 240, 247, 0.95) 0%, rgba(245, 240, 247, 0.45) 48%, rgba(251, 247, 242, 0) 76%)',
          }}
        />
        <div
          className="absolute -bottom-32 -left-28 w-[380px] h-[380px] sm:w-[600px] sm:h-[600px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245, 240, 247, 0.9) 0%, rgba(170, 145, 188, 0.08) 45%, rgba(251, 247, 242, 0) 75%)',
          }}
        />

        {/* Oversized understated organic curved ribbons */}
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          <path
            d="M-120 680 C 220 510, 520 820, 920 610 C 1180 475, 1340 310, 1560 360 L 1560 980 L -120 980 Z"
            fill="#F5F0F7"
            fillOpacity="0.65"
          />
          <path
            d="M-80 230 C 240 120, 480 340, 860 190 C 1130 85, 1320 175, 1520 110"
            stroke="#AA91BC"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M-100 540 C 280 410, 620 690, 1020 490 C 1240 380, 1390 420, 1540 340"
            stroke="#AA91BC"
            strokeOpacity="0.14"
            strokeWidth="1.25"
            fill="none"
          />
          <ellipse
            cx="720"
            cy="470"
            rx="420"
            ry="320"
            fill="#F5F0F7"
            fillOpacity="0.5"
          />
        </svg>
      </div>

      {/* ═══ EDITORIAL HEADER (LEFT-ALIGNED ON MOBILE) ═══ */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 md:px-14 mb-6 sm:mb-10 flex items-end justify-between gap-4">
        <div className="text-left">
          <p
            className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase mb-2.5"
            style={{ color: '#AA91BC' }}
          >
            THE PIECES EVERYONE LOVES
          </p>
          <h2
            className="font-serif italic font-light text-4xl sm:text-5xl md:text-[3.5rem] leading-[1.06] tracking-[-0.01em]"
            style={{ color: '#362345' }}
          >
            Our Bestsellers
          </h2>
        </div>

        {/* Subtle desktop navigation arrows */}
        <div className="hidden sm:flex items-center gap-2.5 pb-1">
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous bestseller"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-default hover:scale-105 active:scale-95"
            style={{
              border: '1px solid rgba(170, 145, 188, 0.45)',
              color: '#362345',
              backgroundColor: 'rgba(251, 247, 242, 0.7)',
            }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            disabled={activeIndex === slides.length - 1}
            aria-label="Next bestseller"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-default hover:scale-105 active:scale-95"
            style={{
              border: '1px solid rgba(170, 145, 188, 0.45)',
              color: '#362345',
              backgroundColor: 'rgba(251, 247, 242, 0.7)',
            }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ═══ HORIZONTAL SWIPE CUTOUT VIDEO CAROUSEL ═══ */}
      <div className="relative z-10 w-full">
        {/* Mobile subtle side arrows */}
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous bestseller"
          className="sm:hidden absolute left-2.5 top-[42%] -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-opacity duration-200 cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          style={{
            border: '1px solid rgba(170, 145, 188, 0.4)',
            color: '#362345',
            backgroundColor: 'rgba(251, 247, 242, 0.78)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex === slides.length - 1}
          aria-label="Next bestseller"
          className="sm:hidden absolute right-2.5 top-[42%] -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-opacity duration-200 cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          style={{
            border: '1px solid rgba(170, 145, 188, 0.4)',
            color: '#362345',
            backgroundColor: 'rgba(251, 247, 242, 0.78)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Scroll-snap horizontal track: active model centered, next model peeking cleanly at the right edge */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex items-end overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar px-[11vw] sm:px-[24vw] lg:px-[31vw] gap-4 sm:gap-10 lg:gap-14"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <article
                key={slide.id}
                data-bestseller-slide
                className="shrink-0 snap-center w-[78vw] max-w-[360px] sm:w-[50vw] sm:max-w-[420px] lg:w-[36vw] lg:max-w-[440px] flex flex-col items-center transition-all duration-500 ease-out"
                style={{
                  opacity: isActive ? 1 : 0.72,
                  transform: isActive ? 'scale(1)' : 'scale(0.92)',
                }}
              >
                {/* Frameless, borderless transparent cutout video */}
                <div
                  onClick={() => onViewDetails(slide.product || outfit || undefined)}
                  className="relative w-full aspect-[2/3] flex items-end justify-center cursor-pointer bg-transparent"
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    width={720}
                    height={1080}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    className="w-full h-full object-contain bg-transparent block pointer-events-none"
                  >
                    <source src={slide.webmSrc} type="video/webm" />
                    <source src={slide.mp4Src} type="video/mp4" />
                  </video>
                </div>

                {/* Product information beneath each model */}
                <div className="mt-5 sm:mt-6 text-center px-2">
                  <h3
                    className="font-serif text-xl sm:text-2xl font-normal tracking-wide leading-snug"
                    style={{ color: '#362345' }}
                  >
                    {slide.name}
                  </h3>

                  <p
                    className="mt-1.5 text-sm sm:text-[15px] font-medium tracking-[0.06em]"
                    style={{ color: '#AA91BC' }}
                  >
                    {formatPrice(slide.price)}
                  </p>

                  <button
                    type="button"
                    onClick={() => onViewDetails(slide.product || outfit || undefined)}
                    className="group/link mt-3.5 inline-flex items-center gap-2 pb-1 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase bg-transparent border-0 border-b transition-colors duration-200 cursor-pointer"
                    style={{
                      color: '#362345',
                      borderColor: 'rgba(54, 35, 69, 0.35)',
                    }}
                  >
                    <span>DISCOVER THE LOOK</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-1" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Understated deep plum & muted lilac pagination dots */}
        <div
          className="mt-8 sm:mt-10 flex items-center justify-center gap-2.5"
          role="tablist"
          aria-label="Bestseller slides"
        >
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View ${slide.name}`}
                onClick={() => scrollToSlide(idx)}
                className="h-2 rounded-full border-0 p-0 transition-all duration-300 cursor-pointer"
                style={{
                  width: isActive ? '26px' : '8px',
                  backgroundColor: isActive ? '#362345' : '#AA91BC',
                  opacity: isActive ? 1 : 0.45,
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
