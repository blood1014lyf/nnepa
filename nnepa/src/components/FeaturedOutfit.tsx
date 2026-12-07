/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Single featured bestseller showcase rendered via WebGL packed-alpha transparency
 * so the model blends seamlessly into the pure white background with zero box or edge seam.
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
  }, []);

  return (
    <section id="featured-outfit" className="w-full bg-pearl pt-12 pb-14 sm:pt-16 sm:pb-20 select-none">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 md:px-16 mb-6 sm:mb-8 text-center animate-fade-in">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-plum-dark leading-tight">
          Our Bestseller
        </h2>
      </div>

      {/* Transparent WebGL cutout display: blends seamlessly into bg-pearl */}
      <div className="w-full px-0 sm:px-6">
        <div
          onClick={handleActionClick}
          className="relative w-full max-w-lg lg:max-w-xl mx-auto overflow-hidden cursor-pointer group"
          style={{ background: 'transparent' }}
        >
          <canvas
            ref={canvasRef}
            width={720}
            height={1280}
            role="img"
            aria-label={outfit?.name || 'The Golden Tiered Ensemble'}
            className="w-full h-auto block mx-auto"
            style={{
              background: 'transparent',
              opacity: ready ? 1 : 0,
              transition: 'opacity 450ms ease-out',
              aspectRatio: '720 / 1280',
            }}
          />
          <video
            ref={videoRef}
            src="/assets/videos/featured-gold-alpha.mp4"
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

        {/* View Details button under the video */}
        <div className="mt-8 flex justify-center items-center px-4">
          <button
            type="button"
            id="btn-featured-view-details"
            onClick={handleActionClick}
            className="group inline-flex items-center gap-3 px-9 py-3.5 sm:px-10 sm:py-4 bg-plum-dark hover:bg-plum text-white text-[0.68rem] sm:text-xs font-semibold tracking-[0.25em] uppercase rounded-full shadow-[0_10px_35px_rgba(58,34,72,0.2)] hover:shadow-[0_14px_45px_rgba(58,34,72,0.3)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer border-none"
          >
            <span>{outfit ? 'View Details' : 'Explore Collection'}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
