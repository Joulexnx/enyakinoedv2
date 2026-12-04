import type { GuideArt as Art } from '@/data/guides';

/*
 * Rehber adımları için sade çizimler (240×150). Renkler temadan gelir:
 * çizgi = metin rengi, vurgu = kırmızı, zemin = koyu/açık yüzey.
 */
const S = 'var(--text-secondary)';
const R = 'var(--accent-red)';
const P = { fill: 'none', stroke: S, strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const A = { ...P, stroke: R };

/** Sırt üstü yatan kişi (yan görünüş): baş solda */
const Lying = ({ y = 108 }: { y?: number }) => (
  <g>
    <line x1="20" y1={y + 14} x2="220" y2={y + 14} {...P} strokeWidth={3} opacity={0.4} />
    <circle cx="44" cy={y - 2} r="13" {...P} />
    <path d={`M58 ${y + 2} Q120 ${y - 16} 170 ${y + 2} L206 ${y + 6}`} {...P} />
    <path d={`M60 ${y + 10} L204 ${y + 10}`} {...P} strokeWidth={3} opacity={0.5} />
  </g>
);

/** Diz çökmüş kurtarıcı, kolları göğse uzanıyor */
const Rescuer = ({ handX = 104, handY = 92 }: { handX?: number; handY?: number }) => (
  <g>
    <circle cx={handX + 4} cy={handY - 66} r="12" {...P} />
    <path d={`M${handX + 4} ${handY - 52} L${handX + 10} ${handY - 14}`} {...P} />
    <path d={`M${handX + 10} ${handY - 14} L${handX + 42} ${handY - 6} L${handX + 44} ${handY + 22}`} {...P} />
    <path d={`M${handX + 6} ${handY - 44} L${handX} ${handY - 2}`} {...A} />
  </g>
);

function Scene({ art }: { art: Art }) {
  switch (art) {
    case 'check':
      return (
        <>
          <Lying />
          <Rescuer handX={70} handY={96} />
          <path d="M150 34 q14 -10 28 0 M146 22 q22 -16 44 0" {...A} />
          <text x="196" y="40" fill={R} fontSize="22" fontWeight="800">?</text>
        </>
      );
    case 'call':
      return (
        <>
          <rect x="88" y="16" width="64" height="118" rx="12" {...P} />
          <line x1="110" y1="26" x2="130" y2="26" {...P} strokeWidth={3} />
          <text x="120" y="88" textAnchor="middle" fill={R} fontSize="30" fontWeight="900">112</text>
          <path d="M170 50 q12 14 0 28 M182 40 q22 24 0 48" {...A} />
          <path d="M70 50 q-12 14 0 28 M58 40 q-22 24 0 48" {...A} />
        </>
      );
    case 'hands':
      return (
        <>
          <ellipse cx="120" cy="88" rx="70" ry="48" {...P} />
          <line x1="120" y1="48" x2="120" y2="122" {...P} strokeWidth={3} opacity={0.5} />
          <circle cx="120" cy="96" r="20" fill={R} opacity={0.18} />
          <path d="M100 98 h40 a8 8 0 0 0 0 -16 h-40 a8 8 0 0 0 0 16z" {...A} />
          <path d="M104 82 v-30 M120 82 v-34 M136 82 v-30" {...A} />
        </>
      );
    case 'push':
      return (
        <>
          <Lying />
          <Rescuer />
          <path d="M150 20 v40 M140 48 l10 12 l10 -12" {...A} />
          <text x="162" y="40" fill={R} fontSize="16" fontWeight="800">5–6 cm</text>
          <text x="162" y="58" fill={S} fontSize="12" fontWeight="700">100–120/dk</text>
        </>
      );
    case 'breath':
      return (
        <>
          <Lying />
          <circle cx="66" cy="70" r="12" {...P} />
          <path d="M60 82 L78 116" {...P} />
          <path d="M56 104 q-14 -10 -6 -26" {...A} />
          <text x="120" y="54" fill={R} fontSize="18" fontWeight="800">30 : 2</text>
        </>
      );
    case 'aed-open':
      return (
        <>
          <rect x="62" y="36" width="116" height="90" rx="16" {...P} />
          <path d="M120 58 l-10 22 h14 l-8 22" {...A} strokeWidth={5} />
          <circle cx="150" cy="104" r="9" fill={R} opacity={0.9} />
          <path d="M96 36 v-12 h48 v12" {...P} />
          <path d="M190 60 q10 10 0 22 M200 52 q18 18 0 38" {...A} />
        </>
      );
    case 'pads':
      return (
        <>
          <path d="M70 28 Q120 18 170 28 L178 136 H62 Z" {...P} />
          <line x1="120" y1="40" x2="120" y2="118" {...P} strokeWidth={3} opacity={0.4} />
          <rect x="82" y="44" width="30" height="22" rx="5" fill={R} opacity={0.85} />
          <rect x="146" y="88" width="22" height="32" rx="5" fill={R} opacity={0.85} transform="rotate(-14 157 104)" />
          <path d="M112 56 q30 -10 40 40" fill="none" stroke={R} strokeWidth={2} strokeDasharray="4 4" />
        </>
      );
    case 'clear':
      return (
        <>
          <Lying />
          <rect x="150" y="70" width="40" height="30" rx="6" {...A} />
          <path d="M60 40 h40 M88 30 l12 10 l-12 10" {...A} />
          <path d="M180 40 h-40 M152 30 l-12 10 l12 10" {...A} />
          <text x="120" y="24" textAnchor="middle" fill={R} fontSize="14" fontWeight="800">DOKUNMAYIN</text>
        </>
      );
    case 'shock':
      return (
        <>
          <rect x="70" y="30" width="100" height="96" rx="16" {...P} />
          <circle cx="120" cy="82" r="26" fill={R} />
          <path d="M124 66 l-12 18 h12 l-8 16" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 82 h12 M184 82 h12 M58 46 l9 8 M182 46 l-9 8" {...A} />
        </>
      );
    case 'continue':
      return (
        <>
          <Lying />
          <Rescuer />
          <path d="M184 36 a22 22 0 1 1 -8 -16" {...A} />
          <path d="M176 10 v12 h12" {...A} />
          <text x="170" y="42" textAnchor="middle" fill={S} fontSize="11" fontWeight="800">2 dk</text>
        </>
      );
    case 'infant-check':
      return (
        <>
          <line x1="40" y1="120" x2="200" y2="120" {...P} strokeWidth={3} opacity={0.4} />
          <circle cx="80" cy="102" r="12" {...P} />
          <path d="M92 104 Q120 92 150 104 L166 110" {...P} />
          <path d="M176 104 q10 0 10 10" {...A} />
          <path d="M170 74 q8 -8 16 0 M166 64 q14 -14 28 0" {...A} />
        </>
      );
    case 'infant-breath':
      return (
        <>
          <line x1="40" y1="122" x2="200" y2="122" {...P} strokeWidth={3} opacity={0.4} />
          <circle cx="80" cy="106" r="12" {...P} />
          <path d="M92 108 Q120 96 150 108 L166 114" {...P} />
          <circle cx="80" cy="64" r="13" {...P} />
          <path d="M76 78 q4 10 4 16" {...A} />
          <text x="130" y="60" fill={R} fontSize="18" fontWeight="800">5 nefes</text>
        </>
      );
    case 'infant-fingers':
      return (
        <>
          <ellipse cx="120" cy="96" rx="48" ry="34" {...P} />
          <line x1="120" y1="68" x2="120" y2="122" {...P} strokeWidth={3} opacity={0.5} />
          {/* iki el göğsü çevreler, iki başparmak göğüs kemiğinde yan yana */}
          <path d="M70 76 q-12 20 0 40 M170 76 q12 20 0 40" {...A} strokeWidth={7} />
          <path d="M72 104 h40 M168 104 h-40" {...A} strokeWidth={7} />
          <circle cx="114" cy="104" r="6" fill={R} />
          <circle cx="126" cy="104" r="6" fill={R} />
          <path d="M150 42 v24 M142 58 l8 8 l8 -8" {...A} />
          <text x="164" y="58" fill={R} fontSize="15" fontWeight="800">~4 cm</text>
        </>
      );
    case 'child-hand':
      return (
        <>
          <ellipse cx="120" cy="96" rx="58" ry="40" {...P} />
          <line x1="120" y1="62" x2="120" y2="128" {...P} strokeWidth={3} opacity={0.5} />
          <path d="M104 100 h32 a7 7 0 0 0 0 -14 h-32 a7 7 0 0 0 0 14z" {...A} />
          <path d="M120 86 v-46" {...A} />
          <text x="150" y="50" fill={R} fontSize="15" fontWeight="800">~5 cm</text>
        </>
      );
    case 'cough':
      return (
        <>
          <circle cx="110" cy="44" r="16" {...P} />
          <path d="M110 60 v50 M110 76 l-22 22 M110 76 l22 18 M110 110 l-16 30 M110 110 l16 30" {...P} />
          <path d="M132 40 q12 -2 18 -10 M134 50 q16 0 24 -6 M132 58 q12 4 20 2" {...A} />
        </>
      );
    case 'back-blows':
      return (
        <>
          <circle cx="94" cy="48" r="15" {...P} />
          <path d="M100 62 Q118 84 116 118 M108 76 l-24 18 M116 118 l-12 26 M116 118 l14 26" {...P} />
          <path d="M150 48 l-20 22" {...A} />
          <path d="M126 58 l10 4 M128 72 l12 0 M124 84 l10 -4" {...A} strokeWidth={3} />
          <text x="156" y="44" fill={R} fontSize="18" fontWeight="800">5×</text>
        </>
      );
    case 'thrust':
      return (
        <>
          <circle cx="104" cy="36" r="14" {...P} />
          <path d="M104 50 v60 M104 110 l-14 32 M104 110 l14 32" {...P} />
          <circle cx="146" cy="40" r="14" {...P} opacity={0.6} />
          <path d="M146 54 v56" {...P} opacity={0.6} />
          <path d="M146 70 Q124 80 110 84" {...A} />
          <circle cx="108" cy="84" r="7" fill={R} />
          <path d="M84 98 q-6 -16 6 -28 M82 74 l8 -4 l2 9" {...A} />
          <text x="160" y="92" fill={R} fontSize="18" fontWeight="800">5×</text>
        </>
      );
    case 'infant-back':
      return (
        <>
          <path d="M50 108 Q120 92 190 104" {...P} />
          <circle cx="76" cy="92" r="11" {...P} />
          <path d="M88 92 Q116 82 146 90" {...P} />
          <path d="M120 52 l-6 26" {...A} />
          <text x="132" y="58" fill={R} fontSize="15" fontWeight="800">5 vuruş</text>
          <text x="120" y="140" textAnchor="middle" fill={S} fontSize="13" fontWeight="700">sonra 5 göğüs basısı</text>
        </>
      );
    case 'collapse':
      return (
        <>
          <Lying />
          <text x="150" y="58" textAnchor="middle" fill={R} fontSize="26" fontWeight="900">112</text>
          <path d="M100 40 h20 M190 40 h10" {...A} />
        </>
      );
  }
}

export function GuideArt({ art, label }: { art: Art; label: string }) {
  return (
    <svg viewBox="0 0 240 150" role="img" aria-label={label} className="h-auto w-full rounded-2xl bg-[var(--bg-sunken)]">
      <Scene art={art} />
    </svg>
  );
}
