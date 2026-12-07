/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Nnepa Foriwaa — Interactive 360° Bestsellers Showcase.
 * Seamlessly unified with Nnepa Foriwaa's Cormorant Garamond editorial typography,
 * pearl/lilac/plum palette, and max-w-7xl layout rhythm while providing smooth 360°
 * drag-to-rotate transparent cutouts, front/back look spins, front-facing craft pins,
 * sliding size selection, and direct cart integration.
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Heart, Plus, Minus } from 'lucide-react';
import { Product } from '../types.ts';

interface FeaturedOutfitProps {
  outfit?: Product | null;
  products?: Product[];
  cartCount?: number;
  wishlist?: string[];
  onAddToCart?: (product: Product, size?: string, options?: { silentDrawer?: boolean }) => void;
  onToggleWishlist?: (product: Product) => void;
  onOpenCart?: () => void;
  onOpenSizeGuide?: () => void;
  onViewDetails: (product?: Product) => void;
}

interface HotspotSpec {
  x: number;
  y: number;
  title: string;
  text: string;
}

interface AccordionRowSpec {
  title: string;
  body: string;
}

interface BestsellerPieceSpec {
  id: string;
  productId: string;
  fallbackName: string;
  subtitle: string;
  src: string;
  modelNote: string;
  defaultSize: string;
  hotspots: HotspotSpec[];
  details: AccordionRowSpec[];
}

const BESTSELLER_PIECES: BestsellerPieceSpec[] = [
  {
    id: 'golden-tiered-ensemble',
    productId: 'nf_golden_tiered_ensemble',
    fallbackName: 'The Golden Tiered Ensemble',
    subtitle: 'Womenswear · Bespoke Two-Piece',
    src: '/assets/videos/bestseller_golden_alpha.mp4',
    modelNote: 'Model wears size S · Custom-tailored in Accra',
    defaultSize: 'M',
    hotspots: [
      {
        x: 0.415,
        y: 0.225,
        title: 'Wooden Beaded Halter',
        text: 'Hand-turned natural wood beads strung into a sculpted halter neckline.',
      },
      {
        x: 0.375,
        y: 0.455,
        title: 'Sculpted Hip Peplum',
        text: 'High-waisted yoke releasing into a full gathered peplum flounce.',
      },
      {
        x: 0.595,
        y: 0.645,
        title: 'Knife-Pleated Skirt',
        text: 'Floor-length marigold pleats pressed for fluid movement at every turn.',
      },
    ],
    details: [
      {
        title: 'The Silhouette',
        body: 'Two-piece marigold ensemble pairing a fitted crop bodice on a hand-turned wooden bead halter with a high-waisted floor-length knife-pleated skirt and gathered hip peplum.',
      },
      {
        title: 'Textile & Craft',
        body: 'Cut from sun-marigold woven crepe with permanent knife pleating, Ghanaian hardwood halter beads, and a soft breathable interior lining.',
      },
      {
        title: 'Tailoring & Delivery',
        body: 'Individually tailored to your measurements in our Accra studio. Dispatches worldwide within 7–14 days with complimentary fit adjustments.',
      },
    ],
  },
  {
    id: 'emerald-tailored-set',
    productId: 'nf_emerald_tailored_set',
    fallbackName: 'The Emerald Tailored Set',
    subtitle: 'Womenswear · Tailored Co-ord',
    src: '/assets/videos/bestseller_emerald_alpha.mp4',
    modelNote: 'Model wears size S · Custom-tailored in Accra',
    defaultSize: 'M',
    hotspots: [
      {
        x: 0.435,
        y: 0.275,
        title: 'Notched Tweed Lapel',
        text: 'Structured open V-lapel and short tailored sleeves cut in emerald slub tweed.',
      },
      {
        x: 0.495,
        y: 0.355,
        title: 'Floral Waist Clasp',
        text: 'Single jet-black rosette button cinching the waist above a flared peplum.',
      },
      {
        x: 0.575,
        y: 0.645,
        title: 'Wide-Leg Trousers',
        text: 'Floor-skimming wide-leg trousers draped cleanly from a high tailored waist.',
      },
    ],
    details: [
      {
        title: 'The Silhouette',
        body: 'Two-piece emerald woven tweed set featuring a short-sleeve notched-lapel peplum jacket fastened with a sculpted floral waist clasp and matching wide-leg trousers.',
      },
      {
        title: 'Textile & Craft',
        body: 'Multi-yarn emerald cotton-viscose slub tweed finished with satin-bound interior seams and a custom sculpted rosette closure.',
      },
      {
        title: 'Tailoring & Delivery',
        body: 'Individually tailored to your measurements in our Accra studio. Dispatches worldwide within 7–14 days with complimentary fit adjustments.',
      },
    ],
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

const NF_TARGET = 96;
const DEC_W = 540;
const DEC_H = 810;

function mod1(n: number): number {
  return ((n % 1) + 1) % 1;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function FeaturedOutfit({
  outfit,
  products = [],
  wishlist = [],
  onAddToCart,
  onToggleWishlist,
  onOpenSizeGuide,
  onViewDetails,
}: FeaturedOutfitProps) {
  const [pieceIdx, setPieceIdx] = useState<number>(0);
  const piece = BESTSELLER_PIECES[pieceIdx];

  const matchedProduct: Product | null = useMemo(() => {
    return (
      products.find((p) => p.id === piece.productId) ||
      (outfit && outfit.id === piece.productId ? outfit : null)
    );
  }, [products, outfit, piece.productId]);

  const sizes = useMemo(() => {
    return matchedProduct?.sizes && matchedProduct.sizes.length > 0
      ? matchedProduct.sizes
      : ['XS', 'S', 'M', 'L', 'XL'];
  }, [matchedProduct]);

  const [selectedSize, setSelectedSize] = useState<string>(piece.defaultSize);
  const [openAcc, setOpenAcc] = useState<number>(0);
  const [addedRolling, setAddedRolling] = useState<boolean>(false);
  const [localSavedIds, setLocalSavedIds] = useState<Record<string, boolean>>({});
  const [activeLook, setActiveLook] = useState<'front' | 'back'>('front');
  const [facingFront, setFacingFront] = useState<boolean>(true);
  const [openHotspot, setOpenHotspot] = useState<number | null>(null);
  const [canvasReady, setCanvasReady] = useState<boolean>(false);

  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const thumbFrontRef = useRef<HTMLCanvasElement | null>(null);
  const thumbBackRef = useRef<HTMLCanvasElement | null>(null);
  const degDotRef = useRef<HTMLSpanElement | null>(null);
  const degTextRef = useRef<HTMLSpanElement | null>(null);
  const buyBtnRef = useRef<HTMLButtonElement | null>(null);

  // Sliding size selector highlight
  const sizeGridRef = useRef<HTMLDivElement | null>(null);
  const sizeBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [hlRect, setHlRect] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const physRef = useRef({
    ang: 0,
    vel: 0,
    idle: 0,
    dragging: false,
    hoveringStage: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastMoveTs: 0,
    dragV: 0,
    horizLocked: null as boolean | null,
    tween: null as null | { from: number; delta: number; startTs: number; durMs: number },
    facingFront: true,
    activeLook: 'front' as 'front' | 'back',
  });

  const cacheRef = useRef<{
    frames: (Blob | null)[];
    nf: number;
    wantedIdx: number;
    shownIdx: number;
    decoding: boolean;
    gen: number;
  }>({
    frames: [],
    nf: NF_TARGET,
    wantedIdx: 0,
    shownIdx: -1,
    decoding: false,
    gen: 0,
  });

  useEffect(() => {
    if (sizes.includes(piece.defaultSize)) {
      setSelectedSize(piece.defaultSize);
    } else if (sizes.length > 0) {
      setSelectedSize(sizes[Math.floor(sizes.length / 2)]);
    }
    setOpenHotspot(null);
  }, [pieceIdx, piece.defaultSize, sizes]);

  const measureSizeHighlight = useCallback(() => {
    const idx = Math.max(0, sizes.indexOf(selectedSize));
    const btn = sizeBtnRefs.current[idx];
    if (btn) {
      setHlRect({ left: btn.offsetLeft, width: btn.offsetWidth });
    }
  }, [sizes, selectedSize]);

  useLayoutEffect(() => {
    measureSizeHighlight();
  }, [measureSizeHighlight, pieceIdx]);

  useEffect(() => {
    const grid = sizeGridRef.current;
    if (!grid || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureSizeHighlight());
    ro.observe(grid);
    return () => ro.disconnect();
  }, [measureSizeHighlight]);

  const drawLookThumbnail = useCallback(
    (target: HTMLCanvasElement | null, source: CanvasImageSource, sw: number, sh: number) => {
      if (!target) return;
      const ctx = target.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, target.width, target.height);
      ctx.fillStyle = '#F6F2F9';
      ctx.fillRect(0, 0, target.width, target.height);
      const cropSide = sw * 0.62;
      const sx = (sw - cropSide) * 0.5;
      const sy = sh * 0.05;
      ctx.drawImage(source, sx, sy, cropSide, cropSide, 0, 0, target.width, target.height);
    },
    []
  );

  const showCurrentFrame = useCallback(() => {
    const st = cacheRef.current;
    if (st.nf <= 0 || st.frames.length === 0) return;

    const rawIdx = Math.round(mod1(physRef.current.ang) * st.nf) % st.nf;
    let chosen = rawIdx;
    if (!st.frames[chosen]) {
      for (let d = 1; d <= st.nf / 2; d++) {
        const fwd = (rawIdx + d) % st.nf;
        if (st.frames[fwd]) {
          chosen = fwd;
          break;
        }
        const bwd = (rawIdx - d + st.nf) % st.nf;
        if (st.frames[bwd]) {
          chosen = bwd;
          break;
        }
      }
    }

    const blob = st.frames[chosen];
    if (!blob || chosen === st.shownIdx) return;

    st.wantedIdx = chosen;
    if (st.decoding) return;

    const runDecode = () => {
      const targetIdx = st.wantedIdx;
      const targetBlob = st.frames[targetIdx];
      if (!targetBlob) {
        st.decoding = false;
        return;
      }
      st.decoding = true;
      const myGen = st.gen;

      createImageBitmap(targetBlob)
        .then((bmp) => {
          if (myGen !== st.gen) {
            bmp.close();
            st.decoding = false;
            return;
          }
          const cv = displayCanvasRef.current;
          if (cv) {
            const ctx = cv.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, cv.width, cv.height);
              ctx.drawImage(bmp, 0, 0, cv.width, cv.height);
              st.shownIdx = targetIdx;
            }
          }
          bmp.close();
          st.decoding = false;
          if (st.wantedIdx !== targetIdx && st.frames[st.wantedIdx]) {
            runDecode();
          }
        })
        .catch(() => {
          st.decoding = false;
        });
    };

    runDecode();
  }, []);

  const syncReadoutAndState = useCallback(() => {
    const p = physRef.current;
    const a = mod1(p.ang);
    const deg = Math.round(a * 360) % 360;

    if (degTextRef.current) {
      degTextRef.current.textContent = `${deg}°`;
    }
    if (degDotRef.current) {
      degDotRef.current.style.left = `${(a * 100).toFixed(2)}%`;
    }

    const nearFront =
      (a <= 0.038 || a >= 0.962) && !p.dragging && !p.tween && Math.abs(p.vel) < 0.025;
    if (nearFront !== p.facingFront) {
      p.facingFront = nearFront;
      setFacingFront(nearFront);
      if (!nearFront) setOpenHotspot(null);
    }

    const lookSide: 'front' | 'back' = a >= 0.25 && a <= 0.75 ? 'back' : 'front';
    if (lookSide !== p.activeLook) {
      p.activeLook = lookSide;
      setActiveLook(lookSide);
    }
  }, []);

  const spinTo = useCallback(
    (targetAng: number) => {
      const p = physRef.current;
      const cur = mod1(p.ang);
      const delta = ((targetAng - cur + 0.5) % 1 + 1) % 1 - 0.5;
      p.vel = 0;
      p.idle = 0;
      p.dragging = false;
      if (Math.abs(delta) < 0.002) {
        p.ang = mod1(targetAng);
        p.tween = null;
        syncReadoutAndState();
        showCurrentFrame();
        return;
      }
      p.tween = {
        from: cur,
        delta,
        startTs: performance.now(),
        durMs: 900 + Math.abs(delta) * 900,
      };
      syncReadoutAndState();
    },
    [showCurrentFrame, syncReadoutAndState]
  );

  // WebGL transparent frame cache extraction
  useEffect(() => {
    let cancelled = false;
    cacheRef.current.gen += 1;
    const myGen = cacheRef.current.gen;
    cacheRef.current.frames = new Array(NF_TARGET).fill(null);
    cacheRef.current.shownIdx = -1;
    cacheRef.current.wantedIdx = 0;
    cacheRef.current.decoding = false;

    physRef.current.ang = 0;
    physRef.current.vel = 0;
    physRef.current.idle = 0;
    physRef.current.tween = null;
    physRef.current.facingFront = true;
    physRef.current.activeLook = 'front';
    setFacingFront(true);
    setActiveLook('front');
    setCanvasReady(false);
    syncReadoutAndState();

    const video = document.createElement('video');
    video.src = piece.src;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.crossOrigin = 'anonymous';
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    Object.assign(video.style, {
      position: 'fixed',
      width: '1px',
      height: '1px',
      opacity: '0',
      pointerEvents: 'none',
      left: '-10px',
      top: '-10px',
    });
    document.body.appendChild(video);

    const glCanvas = document.createElement('canvas');
    glCanvas.width = DEC_W;
    glCanvas.height = DEC_H;
    const gl = glCanvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
    }) as WebGLRenderingContext | null;

    if (!gl) {
      video.remove();
      return;
    }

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

    const unpackCurrentVideoFrame = (): boolean => {
      if (video.readyState < 2 || video.videoWidth === 0) return false;
      try {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.viewport(0, 0, DEC_W, DEC_H);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        return true;
      } catch {
        return false;
      }
    };

    const canvasToAlphaBlob = (): Promise<Blob | null> =>
      new Promise((resolve) => {
        glCanvas.toBlob((b) => resolve(b), 'image/webp', 0.86);
      });

    const seekTo = (t: number): Promise<void> =>
      new Promise((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          video.removeEventListener('seeked', finish);
          clearTimeout(timer);
          resolve();
        };
        const timer = window.setTimeout(finish, 380);
        video.addEventListener('seeked', finish, { once: true });
        try {
          video.currentTime = t;
        } catch {
          finish();
        }
      });

    const extractAllFrames = async () => {
      const dur = Number.isFinite(video.duration) && video.duration > 0.5 ? video.duration : 10.0;
      const nf = NF_TARGET;
      cacheRef.current.nf = nf;

      if (unpackCurrentVideoFrame() && !cancelled && myGen === cacheRef.current.gen) {
        const cv = displayCanvasRef.current;
        if (cv) {
          const ctx = cv.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, cv.width, cv.height);
            ctx.drawImage(glCanvas, 0, 0, cv.width, cv.height);
          }
        }
        drawLookThumbnail(thumbFrontRef.current, glCanvas, DEC_W, DEC_H);
        setCanvasReady(true);
        const b0 = await canvasToAlphaBlob();
        if (!cancelled && myGen === cacheRef.current.gen && b0) {
          cacheRef.current.frames[0] = b0;
          cacheRef.current.shownIdx = 0;
        }
      }

      const backIdx = Math.floor(nf / 2);

      for (let i = 1; i < nf; i++) {
        if (cancelled || myGen !== cacheRef.current.gen) return;
        const targetT = Math.min(dur - 0.03, (i / nf) * dur);
        await seekTo(targetT);
        if (cancelled || myGen !== cacheRef.current.gen) return;
        if (unpackCurrentVideoFrame()) {
          if (i === backIdx) {
            drawLookThumbnail(thumbBackRef.current, glCanvas, DEC_W, DEC_H);
          }
          const blob = await canvasToAlphaBlob();
          if (!cancelled && myGen === cacheRef.current.gen && blob) {
            cacheRef.current.frames[i] = blob;
            showCurrentFrame();
          }
        }
      }

      if (!cancelled && myGen === cacheRef.current.gen) {
        const arr = cacheRef.current.frames;
        for (let i = 0; i < nf; i++) {
          if (!arr[i]) {
            arr[i] = arr[(i - 1 + nf) % nf] || arr[(i + 1) % nf] || arr[0];
          }
        }
        showCurrentFrame();
      }
    };

    const onLoaded = () => {
      video.removeEventListener('loadeddata', onLoaded);
      extractAllFrames();
    };

    if (video.readyState >= 2) {
      extractAllFrames();
    } else {
      video.addEventListener('loadeddata', onLoaded);
      video.load();
    }

    return () => {
      cancelled = true;
      video.removeEventListener('loadeddata', onLoaded);
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [piece.src, drawLookThumbnail, showCurrentFrame, syncReadoutAndState]);

  // Inertia, tweening, and 3s-idle slow spin
  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();
    let inViewport = true;

    const sectionEl = document.getElementById('featured-outfit');
    let io: IntersectionObserver | null = null;
    if (sectionEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            inViewport = e.isIntersecting;
          });
        },
        { threshold: 0.08 }
      );
      io.observe(sectionEl);
    }

    const tick = (now: number) => {
      const dt = Math.min(0.064, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (inViewport) {
        const p = physRef.current;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (p.tween) {
          const elapsed = now - p.tween.startTs;
          const t = clamp(elapsed / p.tween.durMs, 0, 1);
          p.ang = mod1(p.tween.from + p.tween.delta * easeInOutCubic(t));
          if (t >= 1) {
            p.ang = mod1(p.tween.from + p.tween.delta);
            p.tween = null;
            p.vel = 0;
            p.idle = 0;
          }
          syncReadoutAndState();
          showCurrentFrame();
        } else if (!p.dragging) {
          if (!p.hoveringStage && openHotspot === null) {
            p.idle += dt;
          }
          const autoSpinActive = !reducedMotion && p.idle > 3.0;
          const targetVel = autoSpinActive ? 0.045 : 0;
          const rate = autoSpinActive ? dt * 0.8 : dt * 2.2;
          p.vel += (targetVel - p.vel) * Math.min(1, rate);
          if (!autoSpinActive && Math.abs(p.vel) < 0.0004) {
            p.vel = 0;
          }
          if (p.vel !== 0) {
            p.ang = mod1(p.ang + p.vel * dt);
            showCurrentFrame();
          }
          syncReadoutAndState();
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
    };
  }, [openHotspot, showCurrentFrame, syncReadoutAndState]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-hotspot-pin]')) return;

    const p = physRef.current;
    p.dragging = true;
    p.tween = null;
    p.vel = 0;
    p.dragV = 0;
    p.idle = 0;
    p.pointerId = e.pointerId;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.lastX = e.clientX;
    p.lastMoveTs = performance.now();
    p.horizLocked = e.pointerType === 'mouse' ? true : null;

    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setOpenHotspot(null);
    syncReadoutAndState();
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    p.idle = 0;
    if (!p.dragging || e.pointerId !== p.pointerId) return;

    const totalDx = e.clientX - p.startX;
    const totalDy = e.clientY - p.startY;

    if (p.horizLocked === null) {
      if (Math.abs(totalDx) < 5 && Math.abs(totalDy) < 5) return;
      if (Math.abs(totalDx) >= Math.abs(totalDy)) {
        p.horizLocked = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {}
      } else {
        p.dragging = false;
        p.horizLocked = false;
        syncReadoutAndState();
        return;
      }
    }

    if (!p.horizLocked) return;

    const now = performance.now();
    const dx = e.clientX - p.lastX;
    const dtMs = Math.max(8, now - p.lastMoveTs);
    p.lastX = e.clientX;
    p.lastMoveTs = now;

    const stageWidth = Math.max(280, e.currentTarget.clientWidth);
    const dAng = -dx / (stageWidth * 1.45);
    p.ang = mod1(p.ang + dAng);
    const instV = (dAng / dtMs) * 1000;
    p.dragV = instV * 0.6 + p.dragV * 0.4;

    syncReadoutAndState();
    showCurrentFrame();
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    if (!p.dragging || e.pointerId !== p.pointerId) return;
    p.dragging = false;
    p.idle = 0;
    p.vel = clamp(p.dragV, -2.5, 2.5);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}
    syncReadoutAndState();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenHotspot(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isSaved = matchedProduct
    ? wishlist.includes(matchedProduct.id) || Boolean(localSavedIds[piece.productId])
    : Boolean(localSavedIds[piece.productId]);

  const handleSaveToggle = () => {
    if (matchedProduct && onToggleWishlist) {
      onToggleWishlist(matchedProduct);
    } else {
      setLocalSavedIds((prev) => ({ ...prev, [piece.productId]: !prev[piece.productId] }));
    }
  };

  // Arc fly-to-bag into Nnepa Foriwaa's real navbar bag button (#btn-nav-cart)
  const handleAddToBagClick = () => {
    const prodToAdd: Product = matchedProduct || {
      id: piece.productId,
      name: piece.fallbackName,
      category: 'women',
      subcategory: 'Tops & Sets',
      price: 0,
      rating: 5,
      imageUrl:
        piece.productId === 'nf_emerald_tailored_set'
          ? '/assets/products/emerald-tailored-set.jpg'
          : '/assets/products/golden-tiered-ensemble.jpg',
      badge: 'Exclusive',
      inStock: true,
      description: piece.details[0].body,
      sizes,
    };

    setAddedRolling(true);
    window.setTimeout(() => setAddedRolling(false), 1800);

    const btnEl = buyBtnRef.current;
    const navBagEl = document.getElementById('btn-nav-cart');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (btnEl && navBagEl && !reducedMotion && typeof btnEl.animate === 'function') {
      const sRect = btnEl.getBoundingClientRect();
      const tRect = navBagEl.getBoundingClientRect();
      const sx = sRect.left + sRect.width * 0.5 - 28;
      const sy = sRect.top + sRect.height * 0.5 - 38;
      const tx = tRect.left + tRect.width * 0.5 - 28;
      const ty = tRect.top + tRect.height * 0.5 - 38;
      const mx = (sx + tx) * 0.5;
      const my = Math.min(sy, ty) - 90;

      const flyer = document.createElement('div');
      Object.assign(flyer.style, {
        position: 'fixed',
        left: '0px',
        top: '0px',
        width: '56px',
        height: '76px',
        backgroundColor: '#FFFFFF',
        padding: '3px',
        borderRadius: '2px',
        boxShadow: '0 12px 28px rgba(58, 34, 72, 0.2)',
        border: '1px solid rgba(201, 184, 232, 0.5)',
        zIndex: '9999',
        pointerEvents: 'none',
      });

      const snap = document.createElement('canvas');
      snap.width = 50;
      snap.height = 70;
      snap.style.width = '100%';
      snap.style.height = '100%';
      snap.style.display = 'block';
      const sctx = snap.getContext('2d');
      if (sctx) {
        sctx.fillStyle = '#F9F7FB';
        sctx.fillRect(0, 0, 50, 70);
        const srcCv = thumbFrontRef.current || displayCanvasRef.current;
        if (srcCv) {
          sctx.drawImage(srcCv, 0, 0, srcCv.width, srcCv.height, 0, 0, 50, 70);
        }
      }
      flyer.appendChild(snap);
      document.body.appendChild(flyer);

      flyer.animate(
        [
          { transform: `translate(${sx}px, ${sy}px) scale(1) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${mx}px, ${my}px) scale(0.8) rotate(-8deg)`, opacity: 0.95, offset: 0.5 },
          { transform: `translate(${tx}px, ${ty}px) scale(0.18) rotate(-14deg)`, opacity: 0.2 },
        ],
        {
          duration: 860,
          easing: 'cubic-bezier(.5, 0, .3, 1)',
          fill: 'forwards',
        }
      );

      window.setTimeout(() => {
        flyer.remove();
        onAddToCart?.(prodToAdd, selectedSize, { silentDrawer: true });
        navBagEl.animate(
          [
            { transform: 'translateY(0) scale(1)' },
            { transform: 'translateY(-5px) scale(1.28)' },
            { transform: 'translateY(0) scale(1)' },
          ],
          { duration: 480, easing: 'cubic-bezier(.3, 1.8, .5, 1)' }
        );
      }, 840);
    } else {
      onAddToCart?.(prodToAdd, selectedSize, { silentDrawer: true });
    }
  };

  const displayName = matchedProduct?.name || piece.fallbackName;
  const priceVal = matchedProduct?.price ?? 0;
  const formattedPrice = priceVal > 0 ? `GH₵ ${priceVal.toLocaleString()}` : 'Price on Request';

  return (
    <section
      id="featured-outfit"
      aria-label="Our Bestsellers"
      className="relative w-full overflow-hidden py-20 sm:py-24 select-none"
      style={{
        // Soft pearl-2 & warm cream blend that feathers seamlessly into pure white (#FFFFFF) Heritage below
        background:
          'linear-gradient(180deg, #FFFFFF 0%, #FBF8FC 14%, #F9F5FB 52%, #FBF8FC 86%, #FFFFFF 100%)',
      }}
    >
      <style>{`
        @keyframes nfCraftPing {
          0% { transform: scale(0.65); opacity: 0.75; }
          100% { transform: scale(1.65); opacity: 0; }
        }
        .nf-craft-ping {
          animation: nfCraftPing 2.4s cubic-bezier(0.2, 0.6, 0.35, 1) infinite;
        }
        .nf-hs-node {
          transform: translate(-50%, -50%) scale(0);
          opacity: 0;
          pointer-events: none;
          transition: transform 0.35s cubic-bezier(0.3, 1.6, 0.5, 1), opacity 0.25s ease;
        }
        .nf-hs-node[data-visible="true"] {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
          pointer-events: auto;
        }
        .nf-hs-callout {
          width: 208px;
          background: rgba(255, 255, 255, 0.97);
          backdrop-filter: blur(8px);
          padding: 11px 14px;
          border-radius: 2px;
          border: 1px solid rgba(201, 184, 232, 0.45);
          box-shadow: 0 10px 30px rgba(58, 34, 72, 0.09);
          pointer-events: none;
          opacity: 0;
          transition: clip-path 0.42s cubic-bezier(0.65, 0, 0.25, 1), opacity 0.25s ease;
        }
        .nf-hs-callout[data-side="right"] {
          left: 28px;
          top: -8px;
          clip-path: inset(0 100% 0 0);
        }
        .nf-hs-callout[data-side="left"] {
          right: 28px;
          top: -8px;
          clip-path: inset(0 0 0 100%);
        }
        .nf-hs-node:hover .nf-hs-callout,
        .nf-hs-node:focus-within .nf-hs-callout,
        .nf-hs-node[data-open="true"] .nf-hs-callout {
          clip-path: inset(0 0 0 0);
          opacity: 1;
          pointer-events: auto;
        }
        .nf-detail-collapse {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.42s cubic-bezier(0.65, 0, 0.25, 1);
        }
        .nf-detail-collapse[data-open="true"] {
          grid-template-rows: 1fr;
        }
        @media (prefers-reduced-motion: reduce) {
          .nf-craft-ping { animation: none; }
          .nf-hs-node, .nf-hs-callout, .nf-detail-collapse {
            transition-duration: 0.01ms !important;
          }
        }
        @media (max-width: 639px) {
          .nf-hs-callout {
            width: 172px;
            padding: 9px 11px;
          }
        }
      `}</style>

      {/* Whisper-subtle organic lilac curves matching Nnepa Foriwaa's palette */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 1440 860" fill="none" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          <ellipse cx="720" cy="440" rx="360" ry="310" fill="#F3ECF9" fillOpacity="0.6" />
          <path
            d="M-80 240 C 260 130, 520 340, 880 200 C 1150 95, 1330 180, 1520 120"
            stroke="#C9B8E8"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <path
            d="M-100 610 C 280 480, 620 730, 1020 550 C 1240 450, 1390 480, 1540 400"
            stroke="#C9B8E8"
            strokeOpacity="0.28"
            strokeWidth="1.1"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 md:px-16">
        {/* ═══ SECTION HEADER — Matches Heritage.tsx typography & spacing 1:1 ═══ */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 lg:mb-12">
          <div>
            <div className="text-[0.6rem] font-bold tracking-[0.4em] uppercase text-mauve-deep flex items-center gap-3.5 mb-2.5">
              <span className="w-6.5 h-[1px] bg-gradient-to-r from-lavender to-mauve" />
              The Pieces Everyone Loves
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-plum-dark leading-tight">
              Our <em className="font-serif italic font-normal">Bestsellers</em>
            </h2>
          </div>

          {/* Understated Editorial Piece Switcher */}
          <div
            role="tablist"
            aria-label="Select featured bestseller"
            className="flex flex-wrap items-center gap-2 sm:gap-3"
          >
            {BESTSELLER_PIECES.map((sp, idx) => {
              const active = idx === pieceIdx;
              const label =
                products.find((p) => p.id === sp.productId)?.name || sp.fallbackName;
              return (
                <button
                  key={sp.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPieceIdx(idx)}
                  className={`px-4 py-2 text-xs font-semibold tracking-[0.16em] uppercase rounded-[2px] border transition-all duration-300 cursor-pointer ${
                    active
                      ? 'bg-plum-dark text-white border-plum-dark shadow-[0_4px_18px_rgba(58,34,72,0.14)]'
                      : 'bg-white/75 text-mauve-deep border-lilac/35 hover:bg-white hover:text-plum-dark'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ═══ 3-COLUMN INTERACTIVE 360° ATELIER SHOWCASE ═══ */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Desktop delicate hairline connector lines (draw in when facing front) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 680"
            fill="none"
            className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full z-10"
          >
            <path
              d="M 380 285 H 462 L 486 258 H 516"
              pathLength={1}
              stroke="#B08A9E"
              strokeOpacity={0.42}
              strokeWidth={1.25}
              strokeDasharray={1}
              strokeDashoffset={facingFront ? 0 : 1}
              style={{
                transition: `stroke-dashoffset ${facingFront ? '0.65s' : '0.3s'} cubic-bezier(0.65, 0, 0.25, 1)`,
              }}
            />
            <path
              d="M 820 405 H 738 L 714 365 H 684"
              pathLength={1}
              stroke="#B08A9E"
              strokeOpacity={0.42}
              strokeWidth={1.25}
              strokeDasharray={1}
              strokeDashoffset={facingFront ? 0 : 1}
              style={{
                transition: `stroke-dashoffset ${facingFront ? '0.65s' : '0.3s'} cubic-bezier(0.65, 0, 0.25, 1)`,
              }}
            />
          </svg>

          {/* ── LEFT COLUMN: Garment Story & Craft Accordion (order-3 on mobile, order-1 on desktop) ── */}
          <div className="lg:col-span-4 order-3 lg:order-1 relative z-20">
            <div className="bg-white/85 backdrop-blur-sm border border-lilac/25 rounded-[3px] p-6 sm:p-8 shadow-[0_8px_32px_rgba(92,61,110,0.04)]">
              <span className="text-[0.62rem] font-bold tracking-[0.26em] uppercase text-mauve-deep block mb-2">
                {piece.subtitle}
              </span>
              <h3 className="font-serif text-2xl sm:text-[1.75rem] font-light text-plum-dark leading-snug">
                {displayName}
              </h3>
              <p className="font-serif text-lg text-lavender font-semibold mt-1.5 pb-5 border-b border-lilac/25">
                {formattedPrice}
              </p>

              {/* Exclusive Craft Accordion */}
              <div className="mt-2" role="group" aria-label="Garment details">
                {piece.details.map((row, idx) => {
                  const isOpen = openAcc === idx;
                  return (
                    <div key={row.title} className="border-b border-lilac/20 last:border-b-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenAcc((curr) => (curr === idx ? -1 : idx))}
                        className="w-full py-3.5 flex items-center justify-between bg-transparent border-0 text-left cursor-pointer group"
                      >
                        <span className="text-xs font-bold tracking-[0.2em] uppercase text-plum-dark group-hover:text-lavender transition-colors">
                          {row.title}
                        </span>
                        {isOpen ? (
                          <Minus className="w-3.5 h-3.5 text-mauve-deep shrink-0" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 text-mauve-deep shrink-0" />
                        )}
                      </button>
                      <div className="nf-detail-collapse" data-open={isOpen ? 'true' : 'false'}>
                        <div className="overflow-hidden">
                          <p className="text-sm text-plum-dark/80 font-light leading-relaxed pb-4">
                            {row.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── CENTER COLUMN: 360° Drag-to-Rotate Transparent Cutout Model (order-1 on mobile, order-2 on desktop) ── */}
          <div className="lg:col-span-4 order-1 lg:order-2 flex flex-col items-center relative z-20">
            <div
              id="nf-spin-stage"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              onPointerEnter={() => {
                physRef.current.hoveringStage = true;
              }}
              onPointerLeave={() => {
                physRef.current.hoveringStage = false;
              }}
              className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-[2/3] cursor-grab active:cursor-grabbing"
              style={{ touchAction: 'pan-y' }}
            >
              <canvas
                ref={displayCanvasRef}
                width={DEC_W}
                height={DEC_H}
                role="img"
                aria-label={`360° interactive view of ${displayName} — drag left or right to turn`}
                className="block w-full h-full pointer-events-none"
                style={{
                  background: 'transparent',
                  opacity: canvasReady ? 1 : 0,
                  transition: 'opacity 360ms ease-out',
                }}
              />

              {/* 3 Pulsing "+" Garment Craft Pins (appear when facing front) */}
              {piece.hotspots.map((hs, i) => {
                const side: 'left' | 'right' = hs.x > 0.5 ? 'right' : 'left';
                const isOpen = openHotspot === i;
                return (
                  <div
                    key={`${piece.id}-pin-${i}`}
                    data-hotspot-pin
                    data-visible={facingFront ? 'true' : 'false'}
                    data-open={isOpen ? 'true' : 'false'}
                    className="nf-hs-node absolute"
                    style={{
                      left: `${hs.x * 100}%`,
                      top: `${hs.y * 100}%`,
                      transitionDelay: facingFront ? `${i * 80}ms` : '0ms',
                      zIndex: isOpen ? 45 : 35,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="nf-craft-ping pointer-events-none absolute inset-0 rounded-full border border-white/95 shadow-[0_0_0_1px_rgba(92,61,110,0.2)]"
                    />
                    <button
                      type="button"
                      aria-label={`Inspect craft detail: ${hs.title}`}
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenHotspot((curr) => (curr === i ? null : i));
                      }}
                      className="relative w-6 h-6 rounded-full bg-white/95 text-plum-dark border border-lilac/45 shadow-[0_3px_12px_rgba(58,34,72,0.18)] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3 stroke-[2.2]" />
                    </button>

                    <div role="tooltip" data-side={side} className="nf-hs-callout absolute">
                      <p className="text-[0.62rem] font-bold tracking-[0.2em] uppercase text-plum-dark mb-1">
                        {hs.title}
                      </p>
                      <p className="text-xs text-plum-dark/80 font-light leading-snug">
                        {hs.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Subtle Drag-to-Rotate Degree Bar + Front / Back View Thumbnails */}
            <div className="mt-3 flex flex-col items-center gap-3 w-full">
              <div className="flex items-center gap-3">
                <span className="text-[0.6rem] font-bold tracking-[0.28em] uppercase text-mauve-deep">
                  Drag to Turn
                </span>
                <span
                  aria-hidden="true"
                  className="relative inline-block w-24 h-[1px] bg-lilac/60"
                >
                  <span
                    ref={degDotRef}
                    className="absolute top-1/2 w-1.5 h-1.5 rounded-full bg-plum-dark -translate-x-1/2 -translate-y-1/2"
                    style={{ left: '0%' }}
                  />
                </span>
                <span
                  ref={degTextRef}
                  className="text-[0.65rem] font-semibold tracking-[0.14em] text-plum-dark min-w-[30px]"
                >
                  0°
                </span>
              </div>

              {/* Front & Back Look Thumbnails */}
              <div className="flex items-center gap-2.5">
                {(
                  [
                    { key: 'front', label: 'Front', target: 0, ref: thumbFrontRef },
                    { key: 'back', label: 'Back', target: 0.5, ref: thumbBackRef },
                  ] as const
                ).map((lk) => {
                  const active = activeLook === lk.key;
                  return (
                    <button
                      key={lk.key}
                      type="button"
                      aria-label={`Spin to ${lk.label} view`}
                      aria-pressed={active}
                      onClick={() => {
                        setActiveLook(lk.key);
                        spinTo(lk.target);
                      }}
                      className={`group relative flex items-center gap-2 p-1 pr-2.5 rounded-[2px] border bg-white/80 cursor-pointer transition-all duration-200 ${
                        active
                          ? 'border-plum-dark opacity-100 shadow-xs'
                          : 'border-lilac/30 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <canvas
                        ref={lk.ref}
                        width={72}
                        height={72}
                        className={`w-8 h-8 rounded-[1px] block transition-all ${
                          active ? '' : 'grayscale'
                        }`}
                      />
                      <span className="text-[0.6rem] font-bold tracking-[0.22em] uppercase text-plum-dark">
                        {lk.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN: Size Selection, Bag & Full Look (order-2 on mobile, order-3 on desktop) ── */}
          <div className="lg:col-span-4 order-2 lg:order-3 relative z-20">
            <div className="bg-white/85 backdrop-blur-sm border border-lilac/25 rounded-[3px] p-6 sm:p-8 shadow-[0_8px_32px_rgba(92,61,110,0.04)]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold tracking-[0.22em] uppercase text-plum-dark">
                  Select Size
                </span>
                {onOpenSizeGuide && (
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-mauve-deep hover:text-plum-dark underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    Size Guide
                  </button>
                )}
              </div>

              {/* Sliding Size Highlight Grid */}
              <div
                ref={sizeGridRef}
                role="radiogroup"
                aria-label="Select size"
                className="relative grid gap-1.5 p-1 bg-pearl-2 border border-lilac/25 rounded-[2px]"
                style={{
                  gridTemplateColumns: `repeat(${sizes.length}, minmax(0, 1fr))`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 rounded-[2px] bg-plum-dark shadow-xs pointer-events-none"
                  style={{
                    left: `${hlRect.left}px`,
                    width: `${hlRect.width}px`,
                    transition:
                      'left 0.42s cubic-bezier(0.65, 0, 0.25, 1), width 0.42s cubic-bezier(0.65, 0, 0.25, 1)',
                  }}
                />
                {sizes.map((sz, i) => {
                  const selected = sz === selectedSize;
                  return (
                    <button
                      key={sz}
                      ref={(el) => {
                        sizeBtnRefs.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedSize(sz)}
                      className={`relative z-10 h-10 flex items-center justify-center text-xs font-bold tracking-[0.15em] uppercase bg-transparent border-0 cursor-pointer transition-colors duration-300 ${
                        selected ? 'text-white' : 'text-plum-dark hover:text-lavender'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-mauve-deep font-light mt-3">
                {piece.modelNote}
              </p>

              {/* Save + Add to Bag Row */}
              <div className="flex items-center gap-2.5 mt-6">
                <button
                  type="button"
                  onClick={handleSaveToggle}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? 'Saved to wishlist' : 'Save to wishlist'}
                  className={`h-11 px-4 rounded-[2px] border flex items-center justify-center gap-1.5 text-[0.65rem] font-bold tracking-[0.2em] uppercase cursor-pointer transition-all shrink-0 ${
                    isSaved
                      ? 'bg-lavender/15 border-lavender text-plum-dark'
                      : 'bg-white border-lilac/40 text-plum-dark hover:border-lavender'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isSaved ? 'text-mauve fill-mauve' : 'text-plum-dark'
                    }`}
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  ref={buyBtnRef}
                  type="button"
                  onClick={handleAddToBagClick}
                  className="relative flex-1 h-11 overflow-hidden rounded-[2px] bg-plum-dark hover:bg-plum text-white border-0 text-xs font-bold tracking-[0.22em] uppercase cursor-pointer transition-colors shadow-[0_6px_20px_rgba(58,34,72,0.16)]"
                >
                  <span
                    className="flex flex-col w-full"
                    style={{
                      height: 88,
                      transform: addedRolling ? 'translateY(-44px)' : 'translateY(0)',
                      transition: 'transform 0.42s cubic-bezier(0.65, 0, 0.25, 1)',
                    }}
                  >
                    <span className="h-11 flex items-center justify-center w-full shrink-0">
                      Add to Bag
                    </span>
                    <span className="h-11 flex items-center justify-center w-full shrink-0">
                      Added to Bag
                    </span>
                  </span>
                </button>
              </div>

              {/* Discover Full Look Link */}
              <div className="mt-5 pt-4 border-t border-lilac/20 flex items-center justify-between">
                <span className="text-xs text-plum-dark/70 font-light">
                  Made to measure available
                </span>
                <button
                  type="button"
                  onClick={() => onViewDetails(matchedProduct || outfit || undefined)}
                  className="group/link inline-flex items-center gap-1.5 text-[0.65rem] font-bold tracking-[0.22em] uppercase text-plum-dark hover:text-lavender bg-transparent border-0 p-0 cursor-pointer transition-colors"
                >
                  <span>Discover Look</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
