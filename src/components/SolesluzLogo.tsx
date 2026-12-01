interface SolesluzLogoProps {
  tone?: 'dark' | 'light' | 'auto-hero';
  className?: string;
  showSubtext?: boolean;
  spinningRays?: boolean;
  compact?: boolean;
}

const SUN_RAY_PATHS = [
  { x1: 58, y1: 11, x2: 58, y2: 22 },
  { x1: 71, y1: 14, x2: 67, y2: 24 },
  { x1: 83, y1: 21, x2: 76, y2: 30 },
  { x1: 92, y1: 31, x2: 83, y2: 37 },
  { x1: 84, y1: 72, x2: 94, y2: 78 },
  { x1: 77, y1: 83, x2: 85, y2: 92 },
  { x1: 68, y1: 91, x2: 73, y2: 101 },
  { x1: 58, y1: 95, x2: 58, y2: 106 },
  { x1: 47, y1: 93, x2: 43, y2: 103 },
  { x1: 36, y1: 87, x2: 29, y2: 96 },
  { x1: 27, y1: 77, x2: 18, y2: 84 },
  { x1: 21, y1: 66, x2: 11, y2: 70 },
  { x1: 19, y1: 54, x2: 8, y2: 54 },
  { x1: 22, y1: 41, x2: 12, y2: 36 },
  { x1: 29, y1: 29, x2: 21, y2: 20 },
  { x1: 40, y1: 19, x2: 35, y2: 10 },
  { x1: 50, y1: 14, x2: 48, y2: 24 },
];

export function SolesluzLogo({
  tone = 'dark',
  className = '',
  showSubtext = true,
  spinningRays = true,
  compact = false,
}: SolesluzLogoProps) {
  const luzFill = tone === 'light' || tone === 'auto-hero' ? '#FFFFFF' : '#111111';
  const subFill = tone === 'light' || tone === 'auto-hero' ? '#E5E5E5' : '#262626';

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <svg
        viewBox={compact ? '0 0 330 112' : '0 0 342 116'}
        className={compact ? 'h-9 sm:h-10 w-auto' : 'h-12 sm:h-14 w-auto'}
        role="img"
        aria-label="Solesluz Soluciones Solares SL"
      >
        {/* Rayos orgánicos dibujados a mano en naranja sol #F9A210 */}
        <g
          className={spinningRays ? 'animate-sun-spin-slow origin-[58px_58px]' : ''}
          style={{ transformOrigin: '58px 58px' }}
        >
          {SUN_RAY_PATHS.map((r, idx) => (
            <line
              key={idx}
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              stroke="#F9A210"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Espiral C doble naranja característica de Solesluz */}
        <path
          d="M 85 37 C 76 26, 52 24, 37 37 C 21 51, 24 80, 46 89 C 67 97, 83 83, 88 71"
          fill="none"
          stroke="#F9A210"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M 82 43 C 68 35, 48 40, 42 54 C 37 68, 49 82, 69 82 C 77 82, 83 76, 86 70"
          fill="none"
          stroke="#F9A210"
          strokeWidth="4.4"
          strokeLinecap="round"
        />

        {/* Texto SOLES en naranja + LUZ en negro/blanco */}
        <text
          x="74"
          y="67"
          fontFamily="Montserrat, system-ui, sans-serif"
          fontWeight="800"
          fontSize="37"
          letterSpacing="-0.5"
        >
          <tspan fill="#F9A210">SOLES</tspan>
          <tspan fill={luzFill}>LUZ</tspan>
        </text>

        {showSubtext && (
          <text
            x="166"
            y="84"
            fontFamily="Inter, system-ui, sans-serif"
            fontWeight="600"
            fontSize="10.2"
            letterSpacing="3.4"
            fill={subFill}
          >
            SOLUCIONES SOLARES
          </text>
        )}
      </svg>
    </span>
  );
}
