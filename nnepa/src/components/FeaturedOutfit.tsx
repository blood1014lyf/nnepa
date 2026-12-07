/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Seamless floating fashion-cutout carousel.
 * Videos are encoded as [colour | alpha matte] side-by-side H.264 (plays on every browser incl. iOS Safari
 * and Android) and drawn through WebGL so each model has genuine per-pixel transparency.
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
  src: string;
}

const BESTSELLER_SLIDES: BestsellerSlide[] = [
  {
    id: 'golden-tiered-ensemble',
    productId: 'nf_golden_tiered_ensemble',
    fallbackName: 'The Golden Tiered Ensemble',
    src: '/assets/videos/bestseller_golden_alpha.mp4',
  },
  {
    id: 'emerald-tailored-set',
    productId: 'nf_emerald_tailored_set',
    fallbackName: 'The Emerald Tailored Set',
    src: '/assets/videos/bestseller_emerald_alpha.mp4',
  },
];

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main(){ uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }
`;
const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D tex;
void main(){
  vec3 c = texture2D(tex, vec2(uv.x * 0.5, uv.y)).rgb;
  float a = texture2D(tex, vec2(0.5 + uv.x * 0.5, uv.y)).r;
  a = clamp((a - 0.02) / 0.96, 0.0, 1.0);
  gl_FragColor = vec4(min(c, vec3(a)), a);
}
`;

interface CutoutVideoProps {
  src: string;
  active: boolean;
  label: string;
}

/** Transparent looping video rendered on a canvas: no frame, no box, no black background. */
function CutoutVideo({ src, active, label }: CutoutVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeRef = useRef(active);
  const inViewRef = useRef(true);
  const [ready, setReady] = useState(false);

  const syncPlayback = () => {
    const v = videoRef.current;
    if (!v) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (activeRef.current && inViewRef.current && !reduced) {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else if (!v.paused) {
      v.pause();
    }
  };

  useEffect(() => {
    activeRef.current = active;
    syncPlayback();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true }) as WebGLRenderingContext | null;
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.clearColor(0, 0, 0, 0);

    let raf = 0;
    let drawn = false;
    const draw = () => {
      if (video.readyState >= 2 && video.videoWidth > 0) {
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          if (!drawn) {
            drawn = true;
            setReady(true);
          }
        } catch {
          /* texture upload can fail transiently while seeking */
        }
      }
    };

    const loop = () => {
      if (!video.paused || !drawn) draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onLoaded = () => {
      draw();
      syncPlayback();
    };
    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('canplay', onLoaded);
    video.addEventListener('ended', () => {
      video.currentTime = 0;
      syncPlayback();
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          inViewRef.current = e.isIntersecting;
          syncPlayback();
        });
      },
      { threshold: 0.1 }
    );
    io.observe(canvas);

    const kick = () => syncPlayback();
    window.addEventListener('touchstart', kick, { passive: true, once: true });
    window.addEventListener('click', kick, { passive: true, once: true });
    document.addEventListener('visibilitychange', kick);

    video.load();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      video.removeEventListener('loadeddata', onLoaded);
      video.removeEventListener('canplay', onLoaded);
      document.removeEventListener('visibilitychange', kick);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [src]);

  return (
    <div className="relative w-full" style={{ background: 'transparent' }}>
      <canvas
        ref={canvasRef}
        width={720}
        height={1080}
        role="img"
        aria-label={label}
        className="block w-full h-auto"
        style={{
          background: 'transparent',
          opacity: ready ? 1 : 0,
          transition: 'opacity 500ms ease-out',
          aspectRatio: '720 / 1080',
        }}
      />
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        controls={false}
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
        // Kept in the DOM (required for iOS inline playback) but visually hidden; only the transparent canvas shows.
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: 'none',
          left: 0,
          top: 0,
        }}
      />
    </div>
  );
}

export default function FeaturedOutfit({
  outfit,
  products = [],
  onViewDetails,
}: FeaturedOutfitProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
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

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const nodes = Array.from(track.querySelectorAll<HTMLElement>('[data-bestseller-slide]'));
    if (nodes.length === 0) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let min = Infinity;
    nodes.forEach((n, i) => {
      const d = Math.abs(n.offsetLeft + n.offsetWidth / 2 - center);
      if (d < min) {
        min = d;
        best = i;
      }
    });
    setActiveIndex(best);
  };

  const scrollToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const bounded = Math.max(0, Math.min(slides.length - 1, index));
    const target = track.querySelectorAll<HTMLElement>('[data-bestseller-slide]')[bounded];
    if (!target) return;
    track.scrollTo({
      left: target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2,
      behavior: 'smooth',
    });
    setActiveIndex(bounded);
  };

  const arrowStyle: React.CSSProperties = {
    border: '1px solid rgba(170, 145, 188, 0.45)',
    color: '#362345',
    backgroundColor: 'rgba(251, 247, 242, 0.75)',
  };

  return (
    <section
      id="featured-outfit"
      aria-label="Our Bestsellers"
      className="relative w-full overflow-hidden py-14 sm:py-20 lg:py-24 select-none"
      style={{ backgroundColor: '#FBF7F2' }}
    >
      {/* Stationary cream + pale-lilac editorial background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-[420px] h-[420px] sm:w-[640px] sm:h-[640px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245,240,247,0.95) 0%, rgba(245,240,247,0.45) 48%, rgba(251,247,242,0) 76%)',
          }}
        />
        <div
          className="absolute -bottom-32 -left-28 w-[380px] h-[380px] sm:w-[600px] sm:h-[600px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245,240,247,0.9) 0%, rgba(170,145,188,0.08) 45%, rgba(251,247,242,0) 75%)',
          }}
        />
        <svg viewBox="0 0 1440 900" fill="none" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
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
          />
          <path
            d="M-100 540 C 280 410, 620 690, 1020 490 C 1240 380, 1390 420, 1540 340"
            stroke="#AA91BC"
            strokeOpacity="0.14"
            strokeWidth="1.25"
          />
          <ellipse cx="720" cy="470" rx="420" ry="320" fill="#F5F0F7" fillOpacity="0.5" />
        </svg>
      </div>

      {/* Header */}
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
        <div className="hidden sm:flex items-center gap-2.5 pb-1">
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous bestseller"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-default hover:scale-105"
            style={arrowStyle}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            disabled={activeIndex === slides.length - 1}
            aria-label="Next bestseller"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-default hover:scale-105"
            style={arrowStyle}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Swipe carousel */}
      <div className="relative z-10 w-full">
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous bestseller"
          className="sm:hidden absolute left-2.5 top-[42%] -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          style={arrowStyle}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex === slides.length - 1}
          aria-label="Next bestseller"
          className="sm:hidden absolute right-2.5 top-[42%] -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
          style={arrowStyle}
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex items-end overflow-x-auto snap-x snap-mandatory scroll-smooth px-[16vw] sm:px-[24vw] lg:px-[31vw] gap-0 sm:gap-8 lg:gap-12"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
        >
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <article
                key={slide.id}
                data-bestseller-slide
                className="shrink-0 snap-center w-[68vw] max-w-[340px] sm:w-[48vw] sm:max-w-[420px] lg:w-[36vw] lg:max-w-[440px] flex flex-col items-center transition-all duration-500 ease-out"
                style={{
                  opacity: isActive ? 1 : 0.78,
                  transform: isActive ? 'scale(1)' : 'scale(0.93)',
                  background: 'transparent',
                }}
              >
                <div
                  onClick={() => onViewDetails(slide.product || outfit || undefined)}
                  className="w-full cursor-pointer"
                  style={{ background: 'transparent' }}
                >
                  <CutoutVideo src={slide.src} active={isActive} label={slide.name} />
                </div>

                <div className="mt-4 sm:mt-5 text-center px-2">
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
                    className="group/link mt-3.5 inline-flex items-center gap-2 pb-1 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase bg-transparent border-0 border-b cursor-pointer"
                    style={{ color: '#362345', borderColor: 'rgba(54,35,69,0.35)' }}
                  >
                    <span>DISCOVER THE LOOK</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-1" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 sm:mt-10 flex items-center justify-center gap-2.5" role="tablist" aria-label="Bestseller slides">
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
