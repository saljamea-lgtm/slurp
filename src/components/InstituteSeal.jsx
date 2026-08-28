import { useId } from "react";

/**
 * The one bold, memorable element of the whole design — a rubber-stamp-style
 * institutional seal. Used small in the header, medium on the champion
 * badge, and large on the Methodology page. Everything else in the app is
 * kept deliberately quiet so this can do the work of a "brand mark."
 */
export default function InstituteSeal({ size = 56, stamped = false, title = "The Royal Society for Caffeine Research" }) {
  const uid = useId();
  const pathId = `seal-arc-${uid}`;
  const pathId2 = `seal-arc-inner-${uid}`;

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`institute-seal ${stamped ? "institute-seal--stamped" : ""}`}
      role="img"
      aria-label={title}
    >
      <defs>
        <path id={pathId} d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" />
        <path id={pathId2} d="M 100,100 m -78,0 a 78,78 0 1,0 156,0 a 78,78 0 1,0 -156,0" />
      </defs>

      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.9" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <circle cx="100" cy="100" r="58" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />

      <text fontSize="11.5" letterSpacing="2.6" fill="currentColor" fontFamily="var(--font-display)">
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          THE ROYAL SOCIETY FOR CAFFEINE RESEARCH
        </textPath>
      </text>
      <text fontSize="10" letterSpacing="3" fill="currentColor" fontFamily="var(--font-display)" opacity="0.85">
        <textPath href={`#${pathId2}`} startOffset="50%" textAnchor="middle">
          · MOUNTAIN VIEW · EST. LAST TUESDAY ·
        </textPath>
      </text>

      {/* Coffee cup + steam, center mark */}
      <g transform="translate(100,102)" stroke="currentColor" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M -22,-4 L 22,-4 a 2,2 0 0 1 2,2 c 0,15.5 -11.9,26 -26,26 s -26,-10.5 -26,-26 a 2,2 0 0 1 2,-2 z" />
        <path d="M 24,0 h 5 a 8.5,8.5 0 0 1 0,17 h -6" />
        <line x1="-24" y1="30" x2="10" y2="30" />
        <path d="M -13,-14 c 0,4 -4,4 -4,8" strokeWidth="3.5" opacity="0.85" />
        <path d="M -1,-14 c 0,4 -4,4 -4,8" strokeWidth="3.5" opacity="0.85" />
      </g>
    </svg>
  );
}
