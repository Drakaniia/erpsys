import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

export const INK = "#071f37";
export const INK_MID = "#133658";
export const INK_SOFT = "#234563";
export const PAPER = "#f7f6f3";
export const PAPER_CARD = "#ffffff";
export const GOLD = "#f5a623";
export const GOLD_SOFT = "#f8cc7c";
export const GOLD_DARK = "#8a5a08";
export const MUTED_DARK = "#c3d2df";
export const MUTED_LIGHT = "#44576b";
export const TEAL = "#0f766e";
export const CORAL = "#b91c1c";

export const MONO = "Consolas, 'Cascadia Mono', monospace";
export const SANS = "'Segoe UI', system-ui, -apple-system, Arial, sans-serif";
export const SERIF = "Georgia, 'Times New Roman', serif";

export const ramp = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 0.78, 0.18, 1),
  });

export function GridBackdrop({ dark = false }: { dark?: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: dark ? 0.11 : 0.36,
        backgroundImage: dark
          ? "linear-gradient(#94a9bc 1px, transparent 1px), linear-gradient(90deg, #94a9bc 1px, transparent 1px)"
          : "linear-gradient(#071f3714 1px, transparent 1px), linear-gradient(90deg, #071f3714 1px, transparent 1px)",
        backgroundSize: "88px 88px",
        maskImage: dark
          ? "radial-gradient(ellipse at 72% 46%, #000 18%, transparent 78%)"
          : "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0.12))",
      }}
    />
  );
}

export function TopBar({
  dark = false,
  left = "BUKSU  ·  COT–SBO  /  ERPSYS",
  right = "PROJECT PRESENTATION",
}: {
  dark?: boolean;
  left?: string;
  right?: string;
}) {
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 38,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 18,
          letterSpacing: "0.1em",
          fontWeight: 600,
          color: dark ? PAPER : INK,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              width: 12,
              height: 12,
              background: GOLD,
              display: "inline-block",
              borderRadius: 2,
            }}
          />
          <span>{left}</span>
        </div>
        <span style={{ color: dark ? MUTED_DARK : MUTED_LIGHT }}>{right}</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 84,
          left: 84,
          right: 84,
          height: 1,
          background: dark ? "#ffffff28" : "#071f371f",
        }}
      />
    </>
  );
}

export function SealDial({
  size = 640,
  top = 210,
  left = 1140,
  settle = false,
}: {
  size?: number;
  top?: number;
  left?: number;
  settle?: boolean;
}) {
  const frame = useCurrentFrame();
  const reveal = ramp(frame, 0, 28);
  const scale = settle ? 1 : 0.94 + ramp(frame, 0, 110) * 0.07;
  const cx = size / 2;
  const rOuter = Math.round(size * 0.455);
  const rInner = Math.round(size * 0.415);
  const sealSize = Math.round(size * 0.59);
  const sealPad = Math.round((size - sealSize) / 2);

  return (
    <div
      style={{
        position: "absolute",
        width: size,
        height: size,
        top,
        left,
        scale: String(scale),
        translate: `${(1 - reveal) * 56}px 0px`,
        opacity: 0.25 + 0.75 * reveal,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <circle
          cx={cx}
          cy={cx}
          r={rOuter}
          fill="none"
          stroke="#96a8b9"
          strokeOpacity="0.38"
        />
        <circle
          cx={cx}
          cy={cx}
          r={rInner}
          fill="none"
          stroke={GOLD}
          strokeWidth="2"
          strokeDasharray="2 12"
        />
        {Array.from({ length: 72 }, (_, i) => (
          <path
            key={i}
            d={`M${cx} ${i % 6 === 0 ? 14 : 21}V31`}
            stroke={i % 6 === 0 ? GOLD : "#7f96ac"}
            strokeWidth={i % 6 === 0 ? 3 : 1}
            transform={`rotate(${i * 5 + frame * 0.07} ${cx} ${cx})`}
          />
        ))}
        <g transform={`rotate(${-90 + frame * 0.28} ${cx} ${cx})`}>
          <circle
            cx={cx}
            cy={cx}
            r={rOuter}
            fill="none"
            stroke={GOLD}
            strokeWidth="4"
            strokeDasharray={`${320 * reveal} 2200`}
          />
        </g>
      </svg>
      <Img
        src={staticFile("seal.webp")}
        style={{
          position: "absolute",
          width: sealSize,
          height: sealSize,
          top: sealPad,
          left: sealPad,
          filter: "drop-shadow(0 20px 36px rgba(0, 0, 0, 0.45))",
        }}
      />
    </div>
  );
}
