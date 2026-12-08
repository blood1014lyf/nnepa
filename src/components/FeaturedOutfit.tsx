/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Single featured bestseller showcase ("Our Bestseller") on the signature warm cream
 * and pale-lilac organic curved backdrop, rendering the realistic 360° gold cutout model
 * via WebGL packed-alpha transparency with crisp, natural edges.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Product } from '../types.ts';

interface FeaturedOutfitProps {
  outfit?: Product | null;
  onViewDetails: (product?: Product) => void;
}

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

export default function FeaturedOutfit({ outfit, onViewDetails }: FeaturedOutfitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef(true);
  const [ready, setReady] = useState(false);

  const handleActionClick = () => {
    onViewDetails(outfit || undefined);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true }) as WebGLRenderingContext | null;
    if (!gl) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;

    const syncPlayback = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (inViewRef.current && !reduced) {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    };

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
    let vfcId = 0;
    let drawn = false;
    let lastMediaTime = -1;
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

    const hasVfc = typeof (video as any).requestVideoFrameCallback === 'function';
    const onVfc = (_now: number, meta: { mediaTime: number }) => {
      if (meta.mediaTime !== lastMediaTime || !drawn) {
        lastMediaTime = meta.mediaTime;
        draw();
      }
      vfcId = (video as any).requestVideoFrameCallback(onVfc);
    };

    const loop = () => {
      if (!video.paused || !drawn) draw();
      raf = requestAnimationFrame(loop);
    };

    if (hasVfc) {
      vfcId = (video as any).requestVideoFrameCallback(onVfc);
    } else {
      raf = requestAnimationFrame(loop);
    }

    const onLoaded = () => {
      draw();
      syncPlayback();
    };
    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('canplay', onLoaded);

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
      if (raf) cancelAnimationFrame(raf);
      if (hasVfc && vfcId) (video as any).cancelVideoFrameCallback?.(vfcId);
      io.disconnect();
      video.removeEventListener('loadeddata', onLoaded);
      video.removeEventListener('canplay', onLoaded);
      document.removeEventListener('visibilitychange', kick);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  const displayName = outfit?.name || 'The Golden Tiered Ensemble';
  const price = outfit?.price ?? 0;
  const formattedPrice = price > 0 ? `GH₵ ${price.toLocaleString()}` : 'Price on Request';

  return (
    <section
      id="featured-outfit"
      aria-label="Our Bestseller"
      className="relative w-full overflow-hidden py-14 sm:py-20 lg:py-24 select-none"
      style={{ backgroundColor: '#FBF7F2' }}
    >
      {/* Stationary warm cream + pale-lilac editorial curved background (only on this section) */}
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
      <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 md:px-14 mb-4 sm:mb-6 text-center">
        <p
          className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase mb-2.5"
          style={{ color: '#AA91BC' }}
        >
          THE PIECE EVERYONE LOVES
        </p>
        <h2
          className="font-serif italic font-light text-4xl sm:text-5xl md:text-[3.5rem] leading-[1.06] tracking-[-0.01em]"
          style={{ color: '#362345' }}
        >
          Our Bestseller
        </h2>
      </div>

      {/* Centered realistic transparent WebGL cutout model */}
      <div className="relative z-10 w-full px-4 sm:px-6 flex flex-col items-center">
        <div
          onClick={handleActionClick}
          className="relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[440px] mx-auto cursor-pointer"
          style={{ background: 'transparent' }}
        >
          <canvas
            ref={canvasRef}
            width={720}
            height={1080}
            role="img"
            aria-label={displayName}
            className="block w-full h-auto"
            style={{
              background: 'transparent',
              opacity: ready ? 1 : 0,
              transition: 'opacity 450ms ease-out',
              aspectRatio: '720 / 1080',
            }}
          />
          <video
            ref={videoRef}
            src="/assets/videos/bestseller_golden_alpha.mp4"
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            controls={false}
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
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

        {/* Title, price & Discover CTA */}
        <div className="mt-4 sm:mt-5 text-center px-2">
          <h3
            className="font-serif text-xl sm:text-2xl font-normal tracking-wide leading-snug"
            style={{ color: '#362345' }}
          >
            {displayName}
          </h3>
          <p
            className="mt-1.5 text-sm sm:text-[15px] font-medium tracking-[0.06em]"
            style={{ color: '#AA91BC' }}
          >
            {formattedPrice}
          </p>
          <button
            type="button"
            id="btn-featured-view-details"
            onClick={handleActionClick}
            className="group/link mt-3.5 inline-flex items-center gap-2 pb-1 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase bg-transparent border-0 border-b cursor-pointer"
            style={{ color: '#362345', borderColor: 'rgba(54,35,69,0.35)' }}
          >
            <span>DISCOVER THE LOOK</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
