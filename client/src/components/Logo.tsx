const LETTERS = [
  { x: 0, d: "M0,0 L26,0 L50,66 L74,0 L100,0 L63,100 L37,100 Z" },
  { x: 116, d: "M0,0 L90,0 L84,20 L26,20 L26,40 L76,40 L76,60 L26,60 L26,80 L90,80 L96,100 L0,100 Z" },
  { x: 228, d: "M0,0 L28,0 L50,40 L72,0 L100,0 L63,62 L63,100 L37,100 L37,62 Z" },
  { x: 344, d: "M0,0 L76,0 L98,20 L98,46 L80,62 L102,100 L74,100 L54,66 L26,66 L26,100 L0,100 Z M26,20 L66,20 L72,26 L72,40 L66,46 L26,46 Z" },
  { x: 462, d: "M24,0 L76,0 L100,24 L100,76 L76,100 L24,100 L0,76 L0,24 Z M30,22 L70,22 L76,28 L76,72 L70,78 L30,78 L24,72 L24,28 Z" },
];

const STROKE = "#0a0a0a";
const SHADOW = 6;

interface LogoProps {
  className?: string;
  variant?: "wordmark" | "mark";
}

export default function Logo({ className = "h-7", variant = "wordmark" }: LogoProps) {
  const items = variant === "mark" ? LETTERS.slice(0, 1) : LETTERS;
  const width = variant === "mark" ? 100 : 562;
  const pad = 8;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`${-pad} ${-pad} ${width + pad * 2 + SHADOW} ${100 + pad * 2 + SHADOW}`}
      className={`w-auto shrink-0 ${className}`}
      fill="none"
      role="img"
      aria-label="Veyro"
    >
      {items.map((item) => (
        <path
          key={`s${item.x}`}
          transform={`translate(${item.x + SHADOW},${SHADOW})`}
          d={item.d}
          fill={STROKE}
          stroke={STROKE}
          strokeWidth={5}
          strokeLinejoin="miter"
          fillRule="evenodd"
        />
      ))}
      {items.map((item) => (
        <path
          key={`f${item.x}`}
          transform={`translate(${item.x},0)`}
          d={item.d}
          fill="#ffffff"
          stroke={STROKE}
          strokeWidth={5}
          strokeLinejoin="miter"
          fillRule="evenodd"
        />
      ))}
    </svg>
  );
}
