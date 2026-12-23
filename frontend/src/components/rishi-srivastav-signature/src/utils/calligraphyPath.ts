export interface Point {
  x: number;
  y: number;
}

export interface SampledPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  dx: number;
  dy: number;
  t: number; // 0..1 normalized arc position
}

/**
 * Generates a smooth open Catmull-Rom spline converted to cubic Bezier segments.
 * Preserves sharp corners better when tension is kept balanced (0.45 - 0.5).
 */
export function pointsToSmoothBezierPath(points: Point[], tension = 0.5): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : points.length - 1];

    const cp1x = p1.x + ((p2.x - p0.x) * tension) / 3;
    const cp1y = p1.y + ((p2.y - p0.y) * tension) / 3;
    const cp2x = p2.x - ((p3.x - p1.x) * tension) / 3;
    const cp2y = p2.y - ((p3.y - p1.y) * tension) / 3;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return d;
}

function evalCubic(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t;
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
}

function sampleCatmullRomPoints(points: Point[], samplesPerSeg = 14, tension = 0.5): Point[] {
  if (points.length < 2) return points;
  const result: Point[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : points.length - 1];

    const cp1x = p1.x + ((p2.x - p0.x) * tension) / 3;
    const cp1y = p1.y + ((p2.y - p0.y) * tension) / 3;
    const cp2x = p2.x - ((p3.x - p1.x) * tension) / 3;
    const cp2y = p2.y - ((p3.y - p1.y) * tension) / 3;

    const startStep = i === 0 ? 0 : 1;
    for (let s = startStep; s <= samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      result.push({
        x: evalCubic(p1.x, cp1x, cp2x, p2.x, t),
        y: evalCubic(p1.y, cp1y, cp2y, p2.y, t),
      });
    }
  }

  return result;
}

/**
 * Builds a variable-width calligraphic ink silhouette path around a smooth centerline.
 * Downstrokes naturally widen (fountain pen nib pressure), upstrokes thin to hairlines,
 * and both ends taper gracefully to sharp realistic pen tips.
 */
export function buildCalligraphyOutline(
  controlPoints: Point[],
  options: {
    baseWidth?: number;
    minWidth?: number;
    maxWidth?: number;
    taperStart?: number;
    taperEnd?: number;
    tension?: number;
    samplesPerSeg?: number;
    nibAngleDeg?: number;
    uniformTaper?: boolean;
  } = {}
): {
  outlinePath: string;
  centerlinePath: string;
  maxStrokeWidth: number;
  lengthEstimate: number;
} {
  const {
    baseWidth = 3.0,
    minWidth = 1.45,
    maxWidth = 4.5,
    taperStart = 0.06,
    taperEnd = 0.08,
    tension = 0.5,
    samplesPerSeg = 14,
    nibAngleDeg = 35,
    uniformTaper = false,
  } = options;

  const centerlinePath = pointsToSmoothBezierPath(controlPoints, tension);
  const raw = sampleCatmullRomPoints(controlPoints, samplesPerSeg, tension);

  if (raw.length < 2) {
    return {outlinePath: centerlinePath, centerlinePath, maxStrokeWidth: maxWidth, lengthEstimate: 0};
  }

  // Compute cumulative arc length
  const cumLen: number[] = [0];
  let totalLen = 0;
  for (let i = 1; i < raw.length; i++) {
    const seg = Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
    totalLen += seg;
    cumLen.push(totalLen);
  }
  const safeTotal = totalLen || 1;

  // Compute smooth tangents and normals
  const nibRad = (nibAngleDeg * Math.PI) / 180;
  const nibX = Math.cos(nibRad);
  const nibY = Math.sin(nibRad);

  const sampled: SampledPoint[] = raw.map((pt, i) => {
    const prev = raw[Math.max(0, i - 1)];
    const next = raw[Math.min(raw.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    const dx = tx / len;
    const dy = ty / len;
    return {
      x: pt.x,
      y: pt.y,
      dx,
      dy,
      nx: -dy,
      ny: dx,
      t: cumLen[i] / safeTotal,
    };
  });

  // Compute smoothed pressure widths
  const rawWidths = sampled.map((s) => {
    let w: number;
    if (uniformTaper) {
      w = baseWidth;
    } else {
      // Combine vertical pen-pressure (dy > 0 = downstroke = thicker) + subtle nib orientation
      const downPressure = Math.max(-1, Math.min(1, s.dy));
      const nibCross = Math.abs(s.dx * nibY - s.dy * nibX);
      const pressureFactor = (downPressure + 1) * 0.5; // 0 upstroke .. 1 downstroke
      w = minWidth + (maxWidth - minWidth) * (0.68 * pressureFactor + 0.32 * nibCross);
    }

    // Smooth entry/exit taper
    let taper = 1;
    if (taperStart > 0 && s.t < taperStart) {
      const k = s.t / taperStart;
      taper *= 0.18 + 0.82 * Math.sin((k * Math.PI) / 2);
    }
    if (taperEnd > 0 && s.t > 1 - taperEnd) {
      const k = (1 - s.t) / taperEnd;
      taper *= 0.14 + 0.86 * Math.sin((k * Math.PI) / 2);
    }

    return Math.max(0.35, w * taper);
  });

  // Light smoothing pass on widths to eliminate abrupt kinks
  const smoothWidths = rawWidths.map((_, i) => {
    let sum = 0;
    let count = 0;
    for (let k = -2; k <= 2; k++) {
      const idx = i + k;
      if (idx >= 0 && idx < rawWidths.length) {
        const weight = 3 - Math.abs(k);
        sum += rawWidths[idx] * weight;
        count += weight;
      }
    }
    return sum / count;
  });

  const leftPts: Point[] = [];
  const rightPts: Point[] = [];
  let maxObservedWidth = 0;

  for (let i = 0; i < sampled.length; i++) {
    const s = sampled[i];
    const hw = smoothWidths[i] / 2;
    if (smoothWidths[i] > maxObservedWidth) maxObservedWidth = smoothWidths[i];
    leftPts.push({x: s.x + s.nx * hw, y: s.y + s.ny * hw});
    rightPts.push({x: s.x - s.nx * hw, y: s.y - s.ny * hw});
  }

  // Construct closed polygon outline with smooth rounded pen caps
  const allLeft = leftPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  const allRight = [...rightPts].reverse().map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`);

  const outlinePath = `M ${allLeft[0]} L ${allLeft.slice(1).join(' L ')} L ${allRight.join(' L ')} Z`;

  return {
    outlinePath,
    centerlinePath,
    maxStrokeWidth: maxObservedWidth,
    lengthEstimate: totalLen,
  };
}
