'use client';

import {useEffect, useId, useMemo, useRef, useState} from 'react';
import {
  SIGNATURE_HEIGHT,
  SIGNATURE_STROKES,
  SIGNATURE_VIEWBOX,
  SIGNATURE_WIDTH,
  TOTAL_DRAW_SECONDS,
} from '../data/signaturePaths';

export interface HandwrittenSignatureProps {
  /** Additional classes on the outer figure wrapper */
  className?: string;
  /** Render the subtle uppercase caption beneath the signature */
  showCaption?: boolean;
  /** Caption text (defaults to "PERSONAL SIGNATURE") */
  caption?: string;
  /** Primary deep charcoal/black ink color */
  inkColor?: string;
  /** Subtle warm orange accent inspired by the 1YR graphic */
  accentColor?: string;
  /** Show or hide the sweeping finishing flourish underline */
  showAccentStroke?: boolean;
  /** Enable a calm recurring replay after a longer hold pause */
  loop?: boolean;
  /** Pause duration in ms after completion before gently replaying */
  pauseBeforeRedrawMs?: number;
  /** Accessible label read by screen readers */
  ariaLabel?: string;
  /** External counter increment to manually trigger a replay */
  replayToken?: number;
  /** Drawing speed multiplier (default 1.85x faster for crisp pacing) */
  speed?: number;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Smooth organic pen-writing ease: carries natural fluid momentum through the middle
 * of each curve while gently settling into starts and endings.
 */
function easePen(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const smoothstep = clamped * clamped * (3 - 2 * clamped);
  return 0.62 * smoothstep + 0.38 * clamped;
}

export function HandwrittenSignature({
  className = '',
  showCaption = true,
  caption = 'PERSONAL SIGNATURE',
  inkColor = '#18181B',
  accentColor = '#EA580C',
  showAccentStroke = true,
  loop = true,
  pauseBeforeRedrawMs = 8500,
  ariaLabel = 'Handwritten signature of Rishi Srivastav',
  replayToken = 0,
  speed = 1.85,
}: HandwrittenSignatureProps) {
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLElement | null>(null);
  const svgWrapperRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLElement | null>(null);
  const completionGlowRef = useRef<SVGGElement | null>(null);
  const tipGroupRef = useRef<SVGGElement | null>(null);
  const tipOuterRef = useRef<SVGCircleElement | null>(null);
  const tipMidRef = useRef<SVGCircleElement | null>(null);
  const tipCoreRef = useRef<SVGCircleElement | null>(null);

  const maskPathRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const trailOuterRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const trailCoreRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const pathLengthCache = useRef<Map<string, number>>(new Map());

  const prefersReducedMotion = usePrefersReducedMotion();
  const [isInView, setIsInView] = useState(false);
  const [runId, setRunId] = useState(0);
  const lastReplayTokenRef = useRef(replayToken);
  const hasStartedOnceRef = useRef(false);

  const visibleStrokes = useMemo(
    () => (showAccentStroke ? SIGNATURE_STROKES : SIGNATURE_STROKES.filter((s) => !s.isAccent)),
    [showAccentStroke]
  );

  const totalDrawSec = useMemo(
    () => Math.max(...visibleStrokes.map((s) => s.startSec + s.durationSec), TOTAL_DRAW_SECONDS),
    [visibleStrokes]
  );

  // Trigger writing only when entering the viewport
  useEffect(() => {
    if (prefersReducedMotion) return;

    const node = containerRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      {threshold: 0.25, rootMargin: '0px 0px -30px 0px'}
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  // Manual replay trigger
  useEffect(() => {
    if (replayToken !== lastReplayTokenRef.current) {
      lastReplayTokenRef.current = replayToken;
      if (!prefersReducedMotion) {
        hasStartedOnceRef.current = true;
        setRunId((n) => n + 1);
      }
    }
  }, [replayToken, prefersReducedMotion]);

  // First-time viewport trigger
  useEffect(() => {
    if (prefersReducedMotion) return;
    if (isInView && !hasStartedOnceRef.current) {
      hasStartedOnceRef.current = true;
      setRunId((n) => n + 1);
    }
  }, [isInView, prefersReducedMotion]);

  // High-precision rAF light-pen writing, trail, tip glow, completion pulse, and calm hold/replay
  useEffect(() => {
    const maskPaths = maskPathRefs.current;
    const trailOuters = trailOuterRefs.current;
    const trailCores = trailCoreRefs.current;
    const lengths = pathLengthCache.current;

    // Measure exact native SVG centerline lengths once per stroke
    lengths.clear();
    for (const stroke of visibleStrokes) {
      const el = maskPaths.get(stroke.id);
      if (el) {
        lengths.set(stroke.id, el.getTotalLength());
      }
    }

    // Immediate static completed render when reduced motion is enabled
    const applyCompletedStaticState = () => {
      for (const stroke of visibleStrokes) {
        const len = lengths.get(stroke.id) ?? 1;
        const maskEl = maskPaths.get(stroke.id);
        if (maskEl) {
          maskEl.setAttribute('stroke-dasharray', `${len}`);
          maskEl.setAttribute('stroke-dashoffset', '0');
        }
        const outer = trailOuters.get(stroke.id);
        const core = trailCores.get(stroke.id);
        if (outer) outer.setAttribute('opacity', '0');
        if (core) core.setAttribute('opacity', '0');
      }
      if (tipGroupRef.current) tipGroupRef.current.setAttribute('opacity', '0');
      if (completionGlowRef.current) completionGlowRef.current.setAttribute('opacity', '0.06');
      if (svgWrapperRef.current) svgWrapperRef.current.style.opacity = '1';
      if (captionRef.current) captionRef.current.style.opacity = '1';
    };

    if (prefersReducedMotion) {
      applyCompletedStaticState();
      return;
    }

    // Before first viewport entry, keep signature primed cleanly invisible (no flash)
    if (!hasStartedOnceRef.current || runId === 0) {
      for (const stroke of visibleStrokes) {
        const len = lengths.get(stroke.id) ?? 1;
        const maskEl = maskPaths.get(stroke.id);
        if (maskEl) {
          maskEl.setAttribute('stroke-dasharray', `${len}`);
          maskEl.setAttribute('stroke-dashoffset', `${len}`);
        }
        const outer = trailOuters.get(stroke.id);
        const core = trailCores.get(stroke.id);
        if (outer) outer.setAttribute('opacity', '0');
        if (core) core.setAttribute('opacity', '0');
      }
      if (tipGroupRef.current) tipGroupRef.current.setAttribute('opacity', '0');
      if (completionGlowRef.current) completionGlowRef.current.setAttribute('opacity', '0');
      if (svgWrapperRef.current) svgWrapperRef.current.style.opacity = '0';
      if (captionRef.current) captionRef.current.style.opacity = '0';
      return;
    }

    const pulseDurSec = 1.65;
    const holdSec = pauseBeforeRedrawMs / 1000;
    const fadeSec = 0.75;
    const endOfPulseSec = totalDrawSec + pulseDurSec;
    const endOfHoldSec = totalDrawSec + holdSec;
    const endOfCycleSec = endOfHoldSec + fadeSec;

    let rafId = 0;
    let startTime = performance.now();
    let isCancelled = false;

    const frame = (now: number) => {
      if (isCancelled) return;
      const elapsedSec = ((now - startTime) / 1000) * speed;

      // Subtle overall fade before gentle replay
      if (elapsedSec <= endOfHoldSec) {
        if (svgWrapperRef.current) svgWrapperRef.current.style.opacity = '1';
      } else if (loop && isInView && elapsedSec < endOfCycleSec) {
        const fadeT = (elapsedSec - endOfHoldSec) / fadeSec;
        const smoothFade = 1 - fadeT * fadeT * (3 - 2 * fadeT);
        if (svgWrapperRef.current) svgWrapperRef.current.style.opacity = smoothFade.toFixed(3);
        if (captionRef.current) captionRef.current.style.opacity = Math.max(0.2, smoothFade).toFixed(3);
      } else if (loop && isInView && elapsedSec >= endOfCycleSec) {
        // Restart smoothly
        startTime = now;
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      // Caption gentle settle
      if (captionRef.current && elapsedSec <= endOfHoldSec) {
        const capProgress = Math.min(1, elapsedSec / (totalDrawSec * 0.9));
        const capOpacity = 0.35 + 0.65 * (capProgress * capProgress * (3 - 2 * capProgress));
        captionRef.current.style.opacity = capOpacity.toFixed(3);
      }

      // Track active writing tip across all strokes
      let tipActive = false;
      let tipX = 0;
      let tipY = 0;
      let tipOpacity = 0;
      let tipScale = 1;

      for (const stroke of visibleStrokes) {
        const len = lengths.get(stroke.id) ?? 1;
        const maskEl = maskPaths.get(stroke.id);
        const outerTrail = trailOuters.get(stroke.id);
        const coreTrail = trailCores.get(stroke.id);

        const localElapsed = elapsedSec - stroke.startSec;
        const rawP = localElapsed / stroke.durationSec;

        if (rawP <= 0) {
          // Stroke has not started yet
          if (maskEl) {
            maskEl.setAttribute('stroke-dasharray', `${len}`);
            maskEl.setAttribute('stroke-dashoffset', `${len}`);
          }
          if (outerTrail) outerTrail.setAttribute('opacity', '0');
          if (coreTrail) coreTrail.setAttribute('opacity', '0');
        } else if (rawP < 1) {
          // Stroke is actively being drawn by the light pen
          const easedP = easePen(rawP);
          const drawnLen = len * easedP;
          const dashOffset = Math.max(0, len - drawnLen);

          if (maskEl) {
            maskEl.setAttribute('stroke-dasharray', `${len}`);
            maskEl.setAttribute('stroke-dashoffset', `${dashOffset.toFixed(2)}`);
          }

          // Trailing warm highlight following right behind the pen nib
          const trailLen = Math.max(10, Math.min(64, len * stroke.trailFraction));
          const trailOffset = trailLen - drawnLen;
          const endEnvelope = rawP < 0.08 ? rawP / 0.08 : rawP > 0.88 ? (1 - rawP) / 0.12 : 1;
          const trailFade = Math.max(0, Math.min(1, endEnvelope)) * stroke.glowWeight;

          if (outerTrail) {
            outerTrail.setAttribute('stroke-dasharray', `${trailLen.toFixed(2)} ${(len + trailLen).toFixed(2)}`);
            outerTrail.setAttribute('stroke-dashoffset', `${trailOffset.toFixed(2)}`);
            outerTrail.setAttribute('opacity', (0.62 * trailFade).toFixed(3));
          }
          if (coreTrail) {
            const coreLen = trailLen * 0.56;
            coreTrail.setAttribute('stroke-dasharray', `${coreLen.toFixed(2)} ${(len + coreLen).toFixed(2)}`);
            coreTrail.setAttribute('stroke-dashoffset', `${(coreLen - drawnLen).toFixed(2)}`);
            coreTrail.setAttribute('opacity', (0.78 * trailFade).toFixed(3));
          }

          // Exact live writing tip coordinates on the SVG curve
          if (maskEl) {
            const pt = maskEl.getPointAtLength(Math.min(len, Math.max(0, drawnLen)));
            tipActive = true;
            tipX = pt.x;
            tipY = pt.y;
            tipOpacity = endEnvelope;
            tipScale = stroke.glowWeight;
          }
        } else {
          // Stroke finished drawing — keep ink fully crisp and trail smoothly dissolved
          if (maskEl) {
            maskEl.setAttribute('stroke-dasharray', `${len}`);
            maskEl.setAttribute('stroke-dashoffset', '0');
          }

          const postSec = localElapsed - stroke.durationSec;
          const afterGlowDur = 0.55;
          if (postSec < afterGlowDur) {
            const k = 1 - postSec / afterGlowDur;
            const trailLen = Math.max(10, Math.min(54, len * stroke.trailFraction));
            const easeOut = k * k;
            if (outerTrail) {
              outerTrail.setAttribute('stroke-dasharray', `${trailLen.toFixed(2)} ${(len + trailLen).toFixed(2)}`);
              outerTrail.setAttribute('stroke-dashoffset', `${(trailLen - len).toFixed(2)}`);
              outerTrail.setAttribute('opacity', (0.42 * easeOut * stroke.glowWeight).toFixed(3));
            }
            if (coreTrail) {
              const coreLen = trailLen * 0.5;
              coreTrail.setAttribute('stroke-dasharray', `${coreLen.toFixed(2)} ${(len + coreLen).toFixed(2)}`);
              coreTrail.setAttribute('stroke-dashoffset', `${(coreLen - len).toFixed(2)}`);
              coreTrail.setAttribute('opacity', (0.5 * easeOut * stroke.glowWeight).toFixed(3));
            }
          } else {
            if (outerTrail) outerTrail.setAttribute('opacity', '0');
            if (coreTrail) coreTrail.setAttribute('opacity', '0');
          }
        }
      }

      // Position and softly bloom the luminous writing tip
      if (tipGroupRef.current) {
        if (tipActive && tipOpacity > 0.01) {
          tipGroupRef.current.setAttribute('transform', `translate(${tipX.toFixed(2)}, ${tipY.toFixed(2)})`);
          tipGroupRef.current.setAttribute('opacity', tipOpacity.toFixed(3));
          const rOuter = (18 * tipScale).toFixed(1);
          const rMid = (8.2 * tipScale).toFixed(1);
          const rCore = (2.35 * Math.min(1.15, Math.max(0.85, tipScale))).toFixed(2);
          if (tipOuterRef.current) tipOuterRef.current.setAttribute('r', rOuter);
          if (tipMidRef.current) tipMidRef.current.setAttribute('r', rMid);
          if (tipCoreRef.current) tipCoreRef.current.setAttribute('r', rCore);
        } else {
          tipGroupRef.current.setAttribute('opacity', '0');
        }
      }

      // Subtle single warm glow pulse when the complete signature finishes
      if (completionGlowRef.current) {
        if (elapsedSec < totalDrawSec - 0.1) {
          completionGlowRef.current.setAttribute('opacity', '0');
        } else if (elapsedSec < endOfPulseSec) {
          const p = (elapsedSec - (totalDrawSec - 0.1)) / (pulseDurSec + 0.1);
          // Smooth bell curve peaking gently at ~0.26, settling into subtle ~0.07 ambient warmth
          const bell = Math.sin(Math.min(1, p) * Math.PI);
          const resting = Math.min(1, p * 1.4) * 0.07;
          const opacity = Math.max(resting, bell * 0.28);
          completionGlowRef.current.setAttribute('opacity', opacity.toFixed(3));
        } else {
          completionGlowRef.current.setAttribute('opacity', '0.07');
        }
      }

      // Continue animation loop while drawing, pulsing, or holding with loop enabled
      if (elapsedSec < endOfPulseSec || (loop && isInView)) {
        rafId = window.requestAnimationFrame(frame);
      } else if (elapsedSec >= endOfPulseSec) {
        if (tipGroupRef.current) tipGroupRef.current.setAttribute('opacity', '0');
        if (completionGlowRef.current) completionGlowRef.current.setAttribute('opacity', '0.07');
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      isCancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [runId, visibleStrokes, totalDrawSec, loop, isInView, pauseBeforeRedrawMs, prefersReducedMotion, speed]);

  const filterTrailId = `sig-trail-glow-${uid}`;
  const filterPulseId = `sig-pulse-glow-${uid}`;
  const flourishGradId = `sig-flourish-grad-${uid}`;
  const tipAuraGradId = `sig-tip-aura-${uid}`;
  const tipMidGradId = `sig-tip-mid-${uid}`;

  const widthClasses = className || 'max-w-[460px]';

  return (
    <figure
      ref={containerRef}
      className={`w-full select-none ${widthClasses}`}
      style={{ width: '100%', margin: 0, userSelect: 'none' }}
      aria-label={ariaLabel}
    >
      <div
        ref={svgWrapperRef}
        className={`w-full signature-depth-resting transition-opacity duration-200 ${
          prefersReducedMotion || runId > 0 ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ width: '100%', transition: 'opacity 200ms ease' }}
      >
        <svg
          viewBox={SIGNATURE_VIEWBOX}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={ariaLabel}
          className="block w-full h-auto aspect-[940/220] overflow-visible"
          style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }}
        >
          <title>Rishi Srivastav</title>

          <defs>
            {/* Delicate soft warm glow for active light trail (no harsh neon bloom) */}
            <filter
              id={filterTrailId}
              x="-40"
              y="-40"
              width={SIGNATURE_WIDTH + 80}
              height={SIGNATURE_HEIGHT + 80}
              filterUnits="userSpaceOnUse"
            >
              <feGaussianBlur stdDeviation="2.6" result="softBlur" />
              <feMerge>
                <feMergeNode in="softBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Whisper-soft ambient halo for completion glow pulse */}
            <filter
              id={filterPulseId}
              x="-40"
              y="-40"
              width={SIGNATURE_WIDTH + 80}
              height={SIGNATURE_HEIGHT + 80}
              filterUnits="userSpaceOnUse"
            >
              <feGaussianBlur stdDeviation="4.4" />
            </filter>

            {/* Refined charcoal-to-warm-orange gradient along the finishing flourish */}
            <linearGradient
              id={flourishGradId}
              x1="136"
              y1="192"
              x2="904"
              y2="138"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={inkColor} stopOpacity="0.82" />
              <stop offset="32%" stopColor={inkColor} stopOpacity="0.9" />
              <stop offset="68%" stopColor={accentColor} stopOpacity="0.88" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0.96" />
            </linearGradient>

            {/* Soft luminous outer aura around the light-pen tip */}
            <radialGradient id={tipAuraGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.34" />
              <stop offset="48%" stopColor="#FDBA74" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFF7ED" stopOpacity="0" />
            </radialGradient>

            {/* Focused warm-amber inner glow around the writing nib */}
            <radialGradient id={tipMidGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
              <stop offset="42%" stopColor="#FED7AA" stopOpacity="0.58" />
              <stop offset="78%" stopColor="#F97316" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>

            {/* Per-stroke progressive reveal masks */}
            {visibleStrokes.map((stroke) => {
              const maskId = `sig-mask-${uid}-${stroke.id}`;
              return (
                <mask
                  key={maskId}
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x="-30"
                  y="-30"
                  width={SIGNATURE_WIDTH + 60}
                  height={SIGNATURE_HEIGHT + 60}
                >
                  <path
                    ref={(el) => {
                      if (el) maskPathRefs.current.set(stroke.id, el);
                      else maskPathRefs.current.delete(stroke.id);
                    }}
                    d={stroke.centerlinePath}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={stroke.maskStrokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </mask>
              );
            })}
          </defs>

          {/* Layer 1: Subtle warm ambient completion pulse (settles quietly after draw) */}
          <g
            ref={completionGlowRef}
            className="signature-glow-layer"
            filter={`url(#${filterPulseId})`}
            opacity="0"
            aria-hidden="true"
          >
            {visibleStrokes.map((stroke) => (
              <path
                key={`pulse-${stroke.id}`}
                d={stroke.outlinePath}
                fill={stroke.isAccent ? accentColor : '#F97316'}
              />
            ))}
          </g>

          {/* Layer 2: Crisp variable-width calligraphic ink revealed progressively */}
          <g>
            {visibleStrokes.map((stroke) => {
              const maskId = `sig-mask-${uid}-${stroke.id}`;
              const fillValue = stroke.isFlourish
                ? `url(#${flourishGradId})`
                : stroke.isAccent
                  ? accentColor
                  : inkColor;
              return (
                <path
                  key={stroke.id}
                  d={stroke.outlinePath}
                  fill={fillValue}
                  fillOpacity={stroke.opacity ?? 1}
                  mask={`url(#${maskId})`}
                />
              );
            })}
          </g>

          {/* Layer 3: Delicate warm light trail fading gracefully right behind the pen nib */}
          <g
            className="signature-trail-layer"
            filter={`url(#${filterTrailId})`}
            aria-hidden="true"
          >
            {visibleStrokes.map((stroke) => (
              <g key={`trail-${stroke.id}`}>
                <path
                  ref={(el) => {
                    if (el) trailOuterRefs.current.set(stroke.id, el);
                    else trailOuterRefs.current.delete(stroke.id);
                  }}
                  d={stroke.centerlinePath}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth={stroke.isFlourish ? 3.2 : 3.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0"
                />
                <path
                  ref={(el) => {
                    if (el) trailCoreRefs.current.set(stroke.id, el);
                    else trailCoreRefs.current.delete(stroke.id);
                  }}
                  d={stroke.centerlinePath}
                  fill="none"
                  stroke="#FFFBF5"
                  strokeWidth={stroke.isFlourish ? 1.35 : 1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0"
                />
              </g>
            ))}
          </g>

          {/* Layer 4: Luminous writing tip gliding precisely along each active SVG curve */}
          <g
            ref={tipGroupRef}
            className="signature-tip-layer"
            opacity="0"
            aria-hidden="true"
          >
            <circle ref={tipOuterRef} cx="0" cy="0" r="18" fill={`url(#${tipAuraGradId})`} />
            <circle ref={tipMidRef} cx="0" cy="0" r="8.2" fill={`url(#${tipMidGradId})`} />
            <circle
              ref={tipCoreRef}
              cx="0"
              cy="0"
              r="2.35"
              fill="#FFFDF9"
              stroke={accentColor}
              strokeWidth="0.45"
              strokeOpacity="0.65"
            />
          </g>
        </svg>
      </div>

      {showCaption && (
        <figcaption
          ref={captionRef}
          className="mt-2.5 pl-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-zinc-400 transition-opacity duration-300 sm:text-[11px]"
          style={{
            marginTop: '10px',
            paddingLeft: '6px',
            fontSize: '11px',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.26em',
            color: '#9ca3af',
            transition: 'opacity 300ms ease',
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export default HandwrittenSignature;
