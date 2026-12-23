import {buildCalligraphyOutline, type Point} from '../utils/calligraphyPath';

export interface SignatureStroke {
  id: string;
  label: string;
  outlinePath: string;
  centerlinePath: string;
  maskStrokeWidth: number;
  startSec: number;
  durationSec: number;
  color: string;
  opacity?: number;
  isAccent?: boolean;
  isFlourish?: boolean;
  glowWeight: number;
  trailFraction: number;
}

interface RawStrokeDef {
  id: string;
  label: string;
  points: Point[];
  startSec: number;
  durationSec: number;
  color: string;
  opacity?: number;
  isAccent?: boolean;
  isFlourish?: boolean;
  glowWeight?: number;
  trailFraction?: number;
  baseWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  taperStart?: number;
  taperEnd?: number;
  tension?: number;
  uniformTaper?: boolean;
  maskPadding?: number;
}

const INK = '#18181B';
const ACCENT_ORANGE = '#EA580C';

/**
 * Upgraded bespoke calligraphic autograph paths spelling exactly: "Rishi Srivastav"
 * Crafted on a 940x220 viewBox with an artistic sweeping capital "R", natural cursive
 * flow, generous letter clarity, subtle upward autograph pitch (~4 deg), and a poised
 * sweeping finishing flourish that clears capital "S" with refined balance.
 */
const RAW_STROKES: RawStrokeDef[] = [
  // ── Artistic Capital "R" stem: delicate serif entry rising into a proud slanted downstroke
  {
    id: 'r-stem',
    label: 'R stem',
    points: [
      {x: 68, y: 54},
      {x: 84, y: 40},
      {x: 78, y: 68},
      {x: 64, y: 108},
      {x: 49, y: 148},
      {x: 34, y: 166},
      {x: 24, y: 162},
    ],
    startSec: 0.0,
    durationSec: 0.36,
    color: INK,
    minWidth: 1.85,
    maxWidth: 5.1,
    taperStart: 0.16,
    taperEnd: 0.22,
    tension: 0.45,
    glowWeight: 1.0,
    trailFraction: 0.32,
  },
  // ── Artistic Capital "R" sweeping crown bowl + tucked waist knot + confident leg into "i"
  {
    id: 'r-bowl',
    label: 'R crown and leg',
    points: [
      {x: 26, y: 64},
      {x: 52, y: 38},
      {x: 98, y: 19},
      {x: 140, y: 29},
      {x: 143, y: 57},
      {x: 120, y: 81},
      {x: 85, y: 94},
      {x: 68, y: 95},
      {x: 88, y: 100},
      {x: 112, y: 119},
      {x: 133, y: 140},
      {x: 151, y: 141},
      {x: 168, y: 124},
    ],
    startSec: 0.4,
    durationSec: 0.68,
    color: INK,
    minWidth: 1.45,
    maxWidth: 4.75,
    taperStart: 0.15,
    taperEnd: 0.08,
    tension: 0.48,
    glowWeight: 1.1,
    trailFraction: 0.22,
  },
  // ── "ishi" flowing cursive sequence with airy legibility and tall graceful "h" loop
  {
    id: 'ishi',
    label: 'ishi',
    points: [
      // i (1st)
      {x: 168, y: 124},
      {x: 180, y: 97},
      {x: 175, y: 115},
      {x: 170, y: 136},
      {x: 179, y: 141},
      {x: 201, y: 118},
      // s (1st) — distinct peak, smooth right belly, clean tuck
      {x: 217, y: 93},
      {x: 230, y: 103},
      {x: 233, y: 122},
      {x: 221, y: 137},
      {x: 204, y: 135},
      {x: 212, y: 124},
      {x: 242, y: 106},
      // h — tall tilted ascender loop + crisp downstroke + smooth arch shoulder
      {x: 266, y: 60},
      {x: 280, y: 31},
      {x: 271, y: 26},
      {x: 258, y: 44},
      {x: 249, y: 94},
      {x: 240, y: 137},
      {x: 252, y: 112},
      {x: 271, y: 96},
      {x: 280, y: 106},
      {x: 274, y: 130},
      {x: 282, y: 137},
      {x: 303, y: 116},
      // i (2nd)
      {x: 315, y: 94},
      {x: 310, y: 112},
      {x: 305, y: 132},
      {x: 314, y: 137},
      {x: 336, y: 116},
    ],
    startSec: 1.07,
    durationSec: 1.08,
    color: INK,
    minWidth: 1.38,
    maxWidth: 4.2,
    taperStart: 0.04,
    taperEnd: 0.1,
    tension: 0.44,
    maskPadding: 2.2,
    glowWeight: 1.0,
    trailFraction: 0.16,
  },
  // ── "i" dot #1
  {
    id: 'dot-i1',
    label: 'first i dot',
    points: [
      {x: 182, y: 76},
      {x: 186, y: 72},
      {x: 190, y: 69},
    ],
    startSec: 2.19,
    durationSec: 0.09,
    color: INK,
    baseWidth: 4.0,
    uniformTaper: true,
    taperStart: 0.25,
    taperEnd: 0.25,
    glowWeight: 0.55,
    trailFraction: 0.5,
  },
  // ── "i" dot #2
  {
    id: 'dot-i2',
    label: 'second i dot',
    points: [
      {x: 318, y: 73},
      {x: 322, y: 69},
      {x: 326, y: 66},
    ],
    startSec: 2.31,
    durationSec: 0.09,
    color: INK,
    baseWidth: 4.0,
    uniformTaper: true,
    taperStart: 0.25,
    taperEnd: 0.25,
    glowWeight: 0.55,
    trailFraction: 0.5,
  },
  // ── Capital "S": poised, sweeping calligraphic anchor
  {
    id: 'cap-s',
    label: 'S',
    points: [
      {x: 378, y: 136},
      {x: 402, y: 89},
      {x: 429, y: 42},
      {x: 444, y: 26},
      {x: 434, y: 19},
      {x: 410, y: 29},
      {x: 398, y: 52},
      {x: 411, y: 78},
      {x: 430, y: 103},
      {x: 428, y: 130},
      {x: 408, y: 147},
      {x: 382, y: 148},
      {x: 370, y: 133},
      {x: 383, y: 121},
      {x: 410, y: 120},
      {x: 448, y: 114},
    ],
    startSec: 2.5,
    durationSec: 0.74,
    color: INK,
    minWidth: 1.48,
    maxWidth: 4.95,
    taperStart: 0.12,
    taperEnd: 0.08,
    tension: 0.48,
    maskPadding: 2.2,
    glowWeight: 1.1,
    trailFraction: 0.2,
  },
  // ── "riva" flowing run
  {
    id: 'riva',
    label: 'riva',
    points: [
      // r
      {x: 448, y: 114},
      {x: 463, y: 90},
      {x: 471, y: 93},
      {x: 490, y: 90},
      {x: 485, y: 112},
      {x: 481, y: 129},
      {x: 489, y: 134},
      {x: 509, y: 112},
      // i
      {x: 519, y: 91},
      {x: 514, y: 110},
      {x: 510, y: 129},
      {x: 519, y: 134},
      {x: 539, y: 110},
      // v
      {x: 549, y: 91},
      {x: 554, y: 98},
      {x: 552, y: 125},
      {x: 562, y: 133},
      {x: 580, y: 113},
      {x: 591, y: 90},
      {x: 599, y: 92},
      // a
      {x: 620, y: 88},
      {x: 634, y: 91},
      {x: 614, y: 89},
      {x: 598, y: 106},
      {x: 599, y: 125},
      {x: 612, y: 131},
      {x: 626, y: 116},
      {x: 635, y: 93},
      {x: 629, y: 117},
      {x: 628, y: 127},
      {x: 638, y: 130},
      {x: 656, y: 110},
    ],
    startSec: 3.23,
    durationSec: 0.96,
    color: INK,
    minWidth: 1.38,
    maxWidth: 4.1,
    taperStart: 0.04,
    taperEnd: 0.06,
    tension: 0.42,
    maskPadding: 2.0,
    glowWeight: 1.0,
    trailFraction: 0.16,
  },
  // ── "stav" confident concluding run with sweeping upward flourish tail
  {
    id: 'stav',
    label: 'stav',
    points: [
      // s
      {x: 656, y: 110},
      {x: 675, y: 86},
      {x: 689, y: 98},
      {x: 690, y: 117},
      {x: 677, y: 129},
      {x: 660, y: 127},
      {x: 668, y: 117},
      {x: 700, y: 98},
      // t
      {x: 720, y: 55},
      {x: 729, y: 36},
      {x: 721, y: 63},
      {x: 713, y: 100},
      {x: 708, y: 123},
      {x: 718, y: 129},
      {x: 742, y: 106},
      // a
      {x: 764, y: 85},
      {x: 778, y: 88},
      {x: 758, y: 86},
      {x: 742, y: 103},
      {x: 743, y: 122},
      {x: 756, y: 128},
      {x: 770, y: 113},
      {x: 779, y: 90},
      {x: 773, y: 114},
      {x: 772, y: 124},
      {x: 782, y: 127},
      {x: 800, y: 104},
      // v + sweeping personal upward autograph exit
      {x: 809, y: 85},
      {x: 814, y: 92},
      {x: 812, y: 120},
      {x: 823, y: 128},
      {x: 840, y: 108},
      {x: 854, y: 81},
      {x: 874, y: 69},
      {x: 902, y: 58},
    ],
    startSec: 4.18,
    durationSec: 1.06,
    color: INK,
    minWidth: 1.38,
    maxWidth: 4.2,
    taperStart: 0.04,
    taperEnd: 0.16,
    tension: 0.42,
    maskPadding: 2.0,
    glowWeight: 1.05,
    trailFraction: 0.16,
  },
  // ── "i" dot #3 (in Srivastav)
  {
    id: 'dot-i3',
    label: 'third i dot',
    points: [
      {x: 522, y: 69},
      {x: 526, y: 65},
      {x: 530, y: 62},
    ],
    startSec: 5.28,
    durationSec: 0.09,
    color: INK,
    baseWidth: 4.0,
    uniformTaper: true,
    taperStart: 0.25,
    taperEnd: 0.25,
    glowWeight: 0.55,
    trailFraction: 0.5,
  },
  // ── "t" crossbar (confident rising pen slash)
  {
    id: 't-crossbar',
    label: 't crossbar',
    points: [
      {x: 694, y: 67},
      {x: 722, y: 61},
      {x: 758, y: 55},
    ],
    startSec: 5.4,
    durationSec: 0.2,
    color: INK,
    baseWidth: 2.55,
    uniformTaper: true,
    taperStart: 0.22,
    taperEnd: 0.28,
    tension: 0.4,
    glowWeight: 0.85,
    trailFraction: 0.42,
  },
  // ── Poised sweeping signature underline flourish (charcoal-to-warm-orange luminous finish)
  {
    id: 'accent-flourish',
    label: 'signature finishing flourish',
    points: [
      {x: 136, y: 192},
      {x: 312, y: 179},
      {x: 518, y: 168},
      {x: 724, y: 158},
      {x: 868, y: 147},
      {x: 904, y: 138},
    ],
    startSec: 5.64,
    durationSec: 0.54,
    color: ACCENT_ORANGE,
    opacity: 0.94,
    isAccent: true,
    isFlourish: true,
    baseWidth: 2.55,
    uniformTaper: true,
    taperStart: 0.16,
    taperEnd: 0.36,
    tension: 0.5,
    glowWeight: 1.25,
    trailFraction: 0.28,
  },
];

export const SIGNATURE_VIEWBOX = '0 0 940 220';
export const SIGNATURE_WIDTH = 940;
export const SIGNATURE_HEIGHT = 220;

export const SIGNATURE_STROKES: SignatureStroke[] = RAW_STROKES.map((def) => {
  const {outlinePath, centerlinePath, maxStrokeWidth} = buildCalligraphyOutline(def.points, {
    baseWidth: def.baseWidth,
    minWidth: def.minWidth,
    maxWidth: def.maxWidth,
    taperStart: def.taperStart,
    taperEnd: def.taperEnd,
    tension: def.tension,
    uniformTaper: def.uniformTaper,
  });

  return {
    id: def.id,
    label: def.label,
    outlinePath,
    centerlinePath,
    maskStrokeWidth: Math.max(4.5, maxStrokeWidth + (def.maskPadding ?? 2.6)),
    startSec: def.startSec,
    durationSec: def.durationSec,
    color: def.color,
    opacity: def.opacity,
    isAccent: def.isAccent,
    isFlourish: def.isFlourish,
    glowWeight: def.glowWeight ?? 1.0,
    trailFraction: def.trailFraction ?? 0.2,
  };
});

export const TOTAL_DRAW_SECONDS = Math.max(
  ...SIGNATURE_STROKES.map((s) => s.startSec + s.durationSec)
);
