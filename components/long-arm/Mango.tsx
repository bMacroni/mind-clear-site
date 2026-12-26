// Mango, the Mind Clear orangutan. These are the official shapes from the app
// (mobile/src/components/mango/Mango.tsx, 120-unit box). Do not redraw or recolor
// Mango, and never give Mango a sad face. The eyes sit in their own group so they
// can follow the pointer.
export const INK = "#14263D";
export const ORANGE = "#FF6C2F";
export const TEAL = "#00A19A";
export const FACE = "#FCE3C4";

/** Drawn around (60, 62). Goes inside an <svg>. */
export function MangoHead() {
  return (
    <>
      <circle cx="64" cy="66" r="32" fill={TEAL} />
      <g fill={ORANGE} stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="29.6" cy="64" r="10.24" />
        <circle cx="90.4" cy="64" r="10.24" />
        <circle cx="60" cy="62" r="32" strokeWidth="3" />
        <path d="M49.3 34 Q51.5 17.2 57.9 32 Q62.1 12.9 66.4 33 Q72.8 19.3 72.8 36" />
        <path
          fill={FACE}
          d="M60 45.72C72.96 45.72 80.52 54.36 79.44 65.16C78.36 77.04 69.72 82.44 60 82.44C50.28 82.44 41.64 77.04 40.56 65.16C39.48 54.36 47.04 45.72 60 45.72Z"
        />
      </g>
      <g data-arm="eyes">
        <circle cx="52.44" cy="60.84" r="4.32" fill={INK} />
        <circle cx="67.56" cy="60.84" r="4.32" fill={INK} />
        <circle cx="53.74" cy="59.33" r="1.4" fill="#FFFDF8" />
        <circle cx="68.86" cy="59.33" r="1.4" fill="#FFFDF8" />
      </g>
      <circle cx="57.84" cy="68.4" r="1.19" fill={INK} />
      <circle cx="62.16" cy="68.4" r="1.19" fill={INK} />
      <path d="M53.52 73.8Q60 79.2 66.48 73.8" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="47.04" cy="69.48" r="3.24" fill={ORANGE} />
      <circle cx="72.96" cy="69.48" r="3.24" fill={ORANGE} />
    </>
  );
}

// Thumb, then four fingers: angle in radians, length, thickness.
const FINGERS = [
  [-1.35, 50, 17],
  [-0.52, 68, 16],
  [-0.18, 77, 16],
  [0.17, 74, 16],
  [0.5, 62, 15],
].map(([angle, length, width]) => ({
  d: `M0 0L${(Math.cos(angle) * length).toFixed(1)} ${(Math.sin(angle) * length).toFixed(1)}`,
  width,
}));

/** Mango's open hand, palm at the origin, fingers pointing right. */
export function MangoHand() {
  const fingers = (color: string, extra: number) =>
    FINGERS.map((f) => <path key={f.d} d={f.d} stroke={color} strokeWidth={f.width + extra} strokeLinecap="round" />);
  return (
    <>
      <g transform="translate(8 8)">
        {fingers(TEAL, 7)}
        <circle r="39" fill={TEAL} />
      </g>
      {fingers(INK, 7)}
      <circle r="39" fill={INK} />
      {fingers(ORANGE, 0)}
      <circle r="35" fill={ORANGE} />
      <ellipse cx="8" rx="21" ry="24" fill={FACE} />
      <path d="M-1-10Q11-3 21-11M-2 5Q9 12 22 5" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}
