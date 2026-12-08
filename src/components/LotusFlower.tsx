import React, { useMemo } from 'react';

interface GradientStop {
  offset: string;
  color: string;
  opacity?: number;
}

interface PetalSpec {
  id: string;
  bx: number;
  by: number;
  tx: number;
  ty: number;
  width: number;
  bellyT?: number;   // axial position (0..1) of widest curve control (default 0.40)
  tipT?: number;     // axial position (0..1) of upper control toward tip (default 0.84)
  tipSpread?: number; // width ratio at tipT for rounder vs sharper apex (default 0.46)
  stops: GradientStop[];
  opacity?: number;
  shadow?: boolean;
}

/**
 * Generates a completely smooth, kink-free organic lotus petal path using
 * one continuous cubic Bezier per side from base (bx, by) to tip (tx, ty).
 */
function buildSmoothPetalPath(
  bx: number,
  by: number,
  tx: number,
  ty: number,
  width: number,
  bellyT = 0.40,
  tipT = 0.84,
  tipSpread = 0.46
): string {
  const dx = tx - bx;
  const dy = ty - by;
  const len = Math.hypot(dx, dy);
  if (len === 0) return '';

  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  // Scale half-width slightly by 1.32 so cubic Bezier hull reaches target visual width
  const hw = width * 0.66;

  const pt = (t: number, w: number) => [
    bx + ux * (len * t) + nx * (hw * w),
    by + uy * (len * t) + ny * (hw * w),
  ];

  const [c1Lx, c1Ly] = pt(bellyT, 1.0);
  const [c2Lx, c2Ly] = pt(tipT, tipSpread);
  const [c2Rx, c2Ry] = pt(tipT, -tipSpread);
  const [c1Rx, c1Ry] = pt(bellyT, -1.0);

  return [
    `M ${bx.toFixed(1)} ${by.toFixed(1)}`,
    `C ${c1Lx.toFixed(1)} ${c1Ly.toFixed(1)}, ${c2Lx.toFixed(1)} ${c2Ly.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
    `C ${c2Rx.toFixed(1)} ${c2Ry.toFixed(1)}, ${c1Rx.toFixed(1)} ${c1Ry.toFixed(1)}, ${bx.toFixed(1)} ${by.toFixed(1)}`,
    'Z',
  ].join(' ');
}

function pair(
  idPrefix: string,
  bx: number,
  by: number,
  tx: number,
  ty: number,
  width: number,
  stops: GradientStop[],
  opts: Partial<PetalSpec> = {}
): PetalSpec[] {
  const cx = 256;
  return [
    {
      id: `${idPrefix}-l`,
      bx,
      by,
      tx,
      ty,
      width,
      stops,
      ...opts,
    },
    {
      id: `${idPrefix}-r`,
      bx: cx + (cx - bx),
      by,
      tx: cx + (cx - tx),
      ty,
      width,
      stops,
      ...opts,
    },
  ];
}

export const LotusFlower: React.FC = () => {
  const petals = useMemo<PetalSpec[]>(() => {
    const CX = 256;
    const CY = 486;

    // Color gradients closely calibrated to the reference image's pixel values
    const gradBottomFade: GradientStop[] = [
      { offset: '0%', color: '#000148', opacity: 0.45 },
      { offset: '50%', color: '#010468', opacity: 0.72 },
      { offset: '85%', color: '#011088', opacity: 0.85 },
      { offset: '100%', color: '#021c96', opacity: 0.55 },
    ];

    const gradWaveLower: GradientStop[] = [
      { offset: '0%', color: '#000650', opacity: 0.78 },
      { offset: '45%', color: '#001e74', opacity: 0.9 },
      { offset: '84%', color: '#0245a0', opacity: 0.96 },
      { offset: '100%', color: '#065ab5', opacity: 0.9 },
    ];

    const gradWaveMid: GradientStop[] = [
      { offset: '0%', color: '#000e68', opacity: 0.84 },
      { offset: '45%', color: '#002c8e', opacity: 0.94 },
      { offset: '84%', color: '#0255b8', opacity: 0.98 },
      { offset: '100%', color: '#0666c9', opacity: 0.94 },
    ];

    const gradOuterTop: GradientStop[] = [
      { offset: '0%', color: '#000a64', opacity: 0.88 },
      { offset: '52%', color: '#00249c', opacity: 0.96 },
      { offset: '86%', color: '#0442cc', opacity: 1 },
      { offset: '100%', color: '#0d56dd', opacity: 0.98 },
    ];

    const gradOuterSide: GradientStop[] = [
      { offset: '0%', color: '#001280', opacity: 0.88 },
      { offset: '52%', color: '#0032bc', opacity: 0.95 },
      { offset: '86%', color: '#025de0', opacity: 0.98 },
      { offset: '100%', color: '#0e74eb', opacity: 0.96 },
    ];

    const gradMidRoyal: GradientStop[] = [
      { offset: '0%', color: '#001ca0', opacity: 0.9 },
      { offset: '48%', color: '#0142d8', opacity: 0.96 },
      { offset: '85%', color: '#146bf8', opacity: 1 },
      { offset: '100%', color: '#3282ff', opacity: 1 },
    ];

    const gradMidBottom: GradientStop[] = [
      { offset: '0%', color: '#001088', opacity: 0.9 },
      { offset: '52%', color: '#012ec0', opacity: 0.95 },
      { offset: '86%', color: '#0c56eb', opacity: 0.99 },
      { offset: '100%', color: '#2474fb', opacity: 0.98 },
    ];

    const gradElectricRing: GradientStop[] = [
      { offset: '0%', color: '#0126c8', opacity: 0.88 },
      { offset: '46%', color: '#064ef2', opacity: 0.95 },
      { offset: '84%', color: '#2b7eff', opacity: 0.99 },
      { offset: '100%', color: '#56a0ff', opacity: 1 },
    ];

    const gradSkyOuterCore: GradientStop[] = [
      { offset: '0%', color: '#0432e2', opacity: 0.72 },
      { offset: '42%', color: '#1d62fc', opacity: 0.88 },
      { offset: '82%', color: '#589eff', opacity: 0.96 },
      { offset: '100%', color: '#8ac2ff', opacity: 0.98 },
    ];

    const gradPeriwinkleWing: GradientStop[] = [
      { offset: '0%', color: '#1a42f4', opacity: 0.52 },
      { offset: '40%', color: '#5274fe', opacity: 0.74 },
      { offset: '80%', color: '#94b2ff', opacity: 0.92 },
      { offset: '100%', color: '#c4dcff', opacity: 0.97 },
    ];

    const gradLowerGlass: GradientStop[] = [
      { offset: '0%', color: '#062ce2', opacity: 0.5 },
      { offset: '42%', color: '#2662fa', opacity: 0.76 },
      { offset: '82%', color: '#64a0ff', opacity: 0.92 },
      { offset: '100%', color: '#8ec2ff', opacity: 0.97 },
    ];

    const gradHeroTop: GradientStop[] = [
      { offset: '0%', color: '#2442f4', opacity: 0.4 },
      { offset: '30%', color: '#6d78fe', opacity: 0.74 },
      { offset: '68%', color: '#a8b4ff', opacity: 0.92 },
      { offset: '92%', color: '#c2daff', opacity: 0.98 },
      { offset: '100%', color: '#ddeeff', opacity: 1 },
    ];

    const gradInnerTranslucent: GradientStop[] = [
      { offset: '0%', color: '#1c3ef2', opacity: 0.24 },
      { offset: '42%', color: '#6b7cff', opacity: 0.56 },
      { offset: '82%', color: '#b4c6ff', opacity: 0.82 },
      { offset: '100%', color: '#d8e9ff', opacity: 0.92 },
    ];

    return [
      // === LAYER 1: Deep Background Outer Scallops & Soft Bottom Navy Petals ===
      {
        id: 'bg-bot-center',
        bx: CX,
        by: 760,
        tx: CX,
        ty: 1022,
        width: 190,
        bellyT: 0.42,
        tipT: 0.85,
        tipSpread: 0.48,
        stops: gradBottomFade,
        shadow: true,
      },
      ...pair('bg-bot-flank', CX - 14, 710, 128, 968, 175, gradBottomFade, {
        bellyT: 0.42,
        tipT: 0.84,
        tipSpread: 0.52,
        shadow: true,
      }),

      // Soft descending cerulean-cobalt side scallops (smooth rounded curves fading softly)
      ...pair('wave-e', CX, 660, 12, 888, 225, gradWaveLower, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.48, shadow: true }),
      ...pair('wave-d', CX, 595, -14, 785, 230, gradWaveLower, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.48, shadow: true }),
      ...pair('wave-c', CX, 540, -28, 685, 224, gradWaveMid, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.48, shadow: true }),
      ...pair('wave-b', CX, 495, -32, 585, 218, gradWaveMid, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.48, shadow: true }),
      ...pair('wave-a', CX, 460, -26, 480, 208, gradOuterSide, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.48, shadow: true }),

      // === LAYER 2: Far Outer Top & Upper-Side Dark Cobalt Petals ===
      ...pair('top-far-flank', CX, 380, 152, 28, 162, gradOuterTop, { bellyT: 0.45, tipT: 0.86, tipSpread: 0.56, shadow: true }),
      {
        id: 'top-outermost-center',
        bx: CX,
        by: 360,
        tx: CX,
        ty: 4,
        width: 164,
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.56,
        stops: gradOuterTop,
        shadow: true,
      },
      ...pair('upper-sh-1', CX, 400, 72, 92, 174, gradOuterTop, { bellyT: 0.45, tipT: 0.86, tipSpread: 0.56, shadow: true }),
      ...pair('upper-sh-2', CX, 428, 10, 176, 186, gradOuterSide, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.56, shadow: true }),
      ...pair('upper-sh-3', CX, 452, -20, 274, 192, gradOuterSide, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.54, shadow: true }),
      ...pair('upper-sh-4', CX, 470, -26, 378, 188, gradOuterSide, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.54, shadow: true }),

      // === LAYER 3: Outer-Mid Vibrant Royal Blue Ring ===
      {
        id: 'bot-mid-dark-center',
        bx: CX,
        by: 620,
        tx: CX,
        ty: 944,
        width: 152,
        bellyT: 0.44,
        tipT: 0.86,
        tipSpread: 0.52,
        stops: [
          { offset: '0%', color: '#00065c', opacity: 0.78 },
          { offset: '55%', color: '#001696', opacity: 0.86 },
          { offset: '90%', color: '#042cb4', opacity: 0.88 },
          { offset: '100%', color: '#0b3ec4', opacity: 0.72 },
        ],
        shadow: true,
      },
      ...pair('bot-mid-flank', CX, 545, 182, 824, 162, gradMidBottom, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.62, shadow: true }),
      ...pair('lower-mid-wing', CX, 520, 110, 706, 168, gradMidBottom, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.58, shadow: true }),
      ...pair('lower-lat-wing', CX, 498, 40, 594, 174, gradMidRoyal, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.56, shadow: true }),

      {
        id: 'top-2nd-center',
        bx: CX,
        by: 390,
        tx: CX,
        ty: 104,
        width: 154,
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.58,
        stops: gradMidRoyal,
        shadow: true,
      },
      ...pair('upper-mid-flank', CX, 430, 152, 154, 154, gradMidRoyal, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.58, shadow: true }),
      ...pair('upper-mid-wing', CX, 456, 80, 234, 168, gradMidRoyal, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.58, shadow: true }),
      ...pair('upper-lat-wing', CX, 474, 26, 342, 174, gradMidRoyal, { bellyT: 0.46, tipT: 0.86, tipSpread: 0.56, shadow: true }),

      // === LAYER 4: Mid-Inner Saturated Electric Blue Frame ===
      ...pair('inner-top-shoulders', CX, 464, 188, 168, 120, gradElectricRing, { bellyT: 0.45, tipT: 0.86, tipSpread: 0.56, shadow: true }),
      {
        id: 'top-3rd-center',
        bx: CX,
        by: 472,
        tx: CX,
        ty: 204,
        width: 138,
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.56,
        stops: gradElectricRing,
        shadow: true,
      },
      ...pair('frame-upper-diag', CX, 480, 108, 282, 140, gradElectricRing, { bellyT: 0.45, tipT: 0.86, tipSpread: 0.56, shadow: true }),
      ...pair('frame-mid-horiz', CX, 484, 14, 428, 144, gradSkyOuterCore, { bellyT: 0.45, tipT: 0.86, tipSpread: 0.56, shadow: true }),
      ...pair('frame-lower-lat', CX, 488, 26, 534, 140, gradElectricRing, { bellyT: 0.45, tipT: 0.86, tipSpread: 0.56, shadow: true }),
      ...pair('frame-lower-diag', CX, 490, 122, 668, 138, gradElectricRing, { bellyT: 0.45, tipT: 0.86, tipSpread: 0.58, shadow: true }),
      {
        id: 'bot-2nd-center',
        bx: CX,
        by: 492,
        tx: CX,
        ty: 696,
        width: 140,
        bellyT: 0.46,
        tipT: 0.86,
        tipSpread: 0.56,
        stops: [
          { offset: '0%', color: '#022cd6', opacity: 0.88 },
          { offset: '46%', color: '#105cf6', opacity: 0.95 },
          { offset: '86%', color: '#4290ff', opacity: 0.99 },
          { offset: '100%', color: '#74b6ff', opacity: 1 },
        ],
        shadow: true,
      },

      // === LAYER 5: Translucent Sky/Periwinkle Hero Rosette ===
      {
        id: 'hero-bot-center',
        bx: CX,
        by: CY,
        tx: CX,
        ty: 602,
        width: 100,
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.56,
        stops: gradLowerGlass,
      },
      ...pair('hero-lower-flank', CX, CY, 152, 590, 96, gradLowerGlass, {
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.56,
      }),
      ...pair('hero-lower-side', CX, CY, 114, 512, 96, gradSkyOuterCore, {
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.56,
      }),
      ...pair('hero-upper-side', CX, CY, 102, 358, 106, gradPeriwinkleWing, {
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.56,
      }),
      ...pair('hero-upper-inner', CX, CY, 194, 332, 92, gradPeriwinkleWing, {
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.56,
      }),

      // === LAYER 6: Innermost Glowing Lavender-White Core Petals ===
      {
        id: 'core-bot-mini',
        bx: CX,
        by: CY,
        tx: CX,
        ty: 562,
        width: 54,
        bellyT: 0.44,
        tipT: 0.86,
        tipSpread: 0.54,
        stops: [
          { offset: '0%', color: '#0a36ea', opacity: 0.28 },
          { offset: '55%', color: '#4280ff', opacity: 0.68 },
          { offset: '100%', color: '#86beff', opacity: 0.9 },
        ],
      },
      ...pair('core-bot-diag', CX, CY, 200, 546, 54, [
        { offset: '0%', color: '#1240ee', opacity: 0.28 },
        { offset: '55%', color: '#5088ff', opacity: 0.7 },
        { offset: '100%', color: '#92c4ff', opacity: 0.9 },
      ], { bellyT: 0.44, tipT: 0.86, tipSpread: 0.54 }),
      ...pair('core-mid-side', CX, CY, 166, 456, 60, [
        { offset: '0%', color: '#204cf4', opacity: 0.3 },
        { offset: '55%', color: '#6494ff', opacity: 0.72 },
        { offset: '100%', color: '#aad0ff', opacity: 0.92 },
      ], { bellyT: 0.44, tipT: 0.86, tipSpread: 0.56 }),
      ...pair('core-upper-diag', CX, CY, 190, 382, 68, gradInnerTranslucent, {
        bellyT: 0.44,
        tipT: 0.86,
        tipSpread: 0.56,
      }),

      // Hero Top-Center Brightest Upright Petal (lush rounded lotus oval-egg)
      {
        id: 'hero-top-brightest',
        bx: CX,
        by: CY,
        tx: CX,
        ty: 298,
        width: 112,
        bellyT: 0.48,
        tipT: 0.87,
        tipSpread: 0.62,
        stops: gradHeroTop,
        shadow: true,
      },

      // Symmetrical inner translucent petals crossing inside the bright upright heart at y~392
      ...pair('jewel-inner-cross', CX, CY, 224, 376, 58, gradInnerTranslucent, {
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.54,
        opacity: 0.78,
      }),
      ...pair('jewel-inner-wing', CX, CY, 196, 412, 50, gradInnerTranslucent, {
        bellyT: 0.45,
        tipT: 0.86,
        tipSpread: 0.54,
        opacity: 0.76,
      }),
    ];
  }, []);

  return (
    <svg
      className="lotus-svg"
      viewBox="0 0 512 1024"
      preserveAspectRatio="xMidYMid meet"
      overflow="visible"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Layered blue lotus artwork"
      role="img"
    >
      <defs>
        {/* Full-bleed background vertical gradient matching corners (#00015e -> #010042) */}
        <linearGradient id="bg-vertical" x1="256" y1="0" x2="256" y2="1024" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00015e" />
          <stop offset="28%" stopColor="#000a7c" />
          <stop offset="52%" stopColor="#01169a" />
          <stop offset="80%" stopColor="#000560" />
          <stop offset="100%" stopColor="#010042" />
        </linearGradient>

        {/* Central luminous sapphire aura behind the core flower */}
        <radialGradient id="core-aura" cx="256" cy="472" r="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5898ff" stopOpacity="0.65" />
          <stop offset="35%" stopColor="#1458f8" stopOpacity="0.42" />
          <stop offset="70%" stopColor="#0022a8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000560" stopOpacity="0" />
        </radialGradient>

        {/* Soft center convergence depth */}
        <radialGradient id="center-pinpoint" cx="256" cy="486" r="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0016c8" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#0836e8" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#2858f8" stopOpacity="0" />
        </radialGradient>

        {/* Gentle, wide ambient shadow for silky 3D depth without harsh edges */}
        <filter id="petal-shadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#000442" floodOpacity="0.42" />
        </filter>

        {/* Per-petal axial gradients */}
        {petals.map((p) => (
          <linearGradient
            key={`grad-${p.id}`}
            id={`grad-${p.id}`}
            x1={p.bx}
            y1={p.by}
            x2={p.tx}
            y2={p.ty}
            gradientUnits="userSpaceOnUse"
          >
            {p.stops.map((s, idx) => (
              <stop
                key={idx}
                offset={s.offset}
                stopColor={s.color}
                stopOpacity={s.opacity ?? 1}
              />
            ))}
          </linearGradient>
        ))}
      </defs>

      {/* Oversized backdrop rectangle so wide/tall screens never reveal hard edges */}
      <rect x="-800" y="-800" width="2112" height="2624" fill="url(#bg-vertical)" />
      <circle className="lotus-aura" cx="256" cy="472" r="340" fill="url(#core-aura)" />

      {/* Render all petals from back to front with concentric bloom animation */}
      <g>
        {petals.map((p) => {
          const d = buildSmoothPetalPath(
            p.bx,
            p.by,
            p.tx,
            p.ty,
            p.width,
            p.bellyT,
            p.tipT,
            p.tipSpread
          );

          // Mirror sway symmetrically around x = 256 and ripple outward from core
          const dx = p.tx - 256;
          const dy = p.ty - 486;
          const dist = Math.hypot(dx, dy);
          const normDist = Math.min(1, dist / 480);
          const side = Math.abs(dx) < 1 ? 0 : Math.sign(dx);

          // Inner petals breathe slightly deeper; outer petals ripple later in the cycle
          const swayMax = side * (2.8 - normDist * 1.3);
          const swayMin = -side * (0.9 - normDist * 0.4);
          const bloomScale = 1.055 - normDist * 0.025;
          const delay = -6.4 + normDist * 2.1;

          const animStyle = {
            transformOrigin: `${p.bx}px ${p.by}px`,
            '--rot-min': `${swayMin.toFixed(2)}deg`,
            '--rot-max': `${swayMax.toFixed(2)}deg`,
            '--bloom-scale': bloomScale.toFixed(3),
            '--delay': `${delay.toFixed(2)}s`,
            '--dur': '6.4s',
          } as React.CSSProperties;

          return (
            <path
              key={p.id}
              className="lotus-petal"
              d={d}
              fill={`url(#grad-${p.id})`}
              opacity={p.opacity ?? 1}
              filter={p.shadow ? 'url(#petal-shadow)' : undefined}
              style={animStyle}
            />
          );
        })}
      </g>

      {/* Subtle deep cobalt eye where all central petals converge */}
      <circle cx="256" cy="488" r="22" fill="url(#center-pinpoint)" />
    </svg>
  );
};
