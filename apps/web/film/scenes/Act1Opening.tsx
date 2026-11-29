import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  CORAL,
  GOLD,
  GOLD_DARK,
  GOLD_SOFT,
  GridBackdrop,
  INK,
  INK_SOFT,
  MONO,
  MUTED_DARK,
  MUTED_LIGHT,
  PAPER,
  PAPER_CARD,
  SANS,
  SERIF,
  SealDial,
  TopBar,
  ramp,
} from "./theme";

const SIX_STEPS = [
  "01  Assessment",
  "02  Social Media",
  "03  Profiling",
  "04  Mugshot",
  "05  Consent / Medical",
  "06  Enrollment",
] as const;

const PAIN_POINTS = [
  {
    tag: "PAPER SLIPS",
    title: "Lost sheets, lost proof",
    body: "A single misplaced printout erases earlier officer approvals and forces students to restart.",
    enterAt: 220, // ~7.3s: "One lost slip erases earlier approvals."
  },
  {
    tag: "AVAILABILITY",
    title: "Repeat office trips",
    body: "Students wait in hallways whenever an assigned officer or adviser steps out.",
    enterAt: 382, // ~12.7s: "Unavailable desks mean repeat trips,"
  },
  {
    tag: "NO VISIBILITY",
    title: "Blind queues & tallies",
    body: "No live queue order, no step-by-step bottleneck view, and hours spent compiling counts.",
    enterAt: 446, // ~14.9s: "blind queues, and hours of manual tallying."
  },
] as const;

export function BottleneckScene() {
  const frame = useCurrentFrame();

  // Voiceover sync (Act 1A: 731f = 24.35s):
  // 0..209 ("Every enrollment period, nearly 1,500... six clearance steps...")
  // 220..563 (3 pain point cards enter on exact spoken phrases)
  // 572..731 ("What if every stamp, queue, and report lived in one verified record?")
  const count = Math.round(
    interpolate(frame, [18, 95], [0, 1500], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }),
  );

  const phase1Out = ramp(frame, 558, 578);
  const pivotIn = ramp(frame, 572, 600);

  return (
    <AbsoluteFill
      style={{
        background: PAPER,
        color: INK,
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <GridBackdrop />
      <TopBar
        left="ACT 01  /  THE CHALLENGE"
        right="COLLEGE OF TECHNOLOGIES  ·  BUKSU"
      />

      {/* Main problem canvas */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 1 - phase1Out,
          translate: `0px ${-phase1Out * 28}px`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            top: 128,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 48,
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: GOLD_DARK,
                marginBottom: 14,
              }}
            >
              EVERY ENROLLMENT PERIOD
            </div>
            <Interactive.Div
              name="Opening headline"
              style={{
                fontFamily: SERIF,
                fontSize: 92,
                lineHeight: 1.02,
                letterSpacing: "-0.045em",
                color: INK,
                opacity: interpolate(frame, [0, 20], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              ~{count.toLocaleString()} students.
            </Interactive.Div>
            <div
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 64,
                lineHeight: 1.15,
                letterSpacing: "-0.035em",
                color: MUTED_LIGHT,
                marginTop: 8,
                opacity: ramp(frame, 88, 118),
                translate: `0px ${(1 - ramp(frame, 88, 118)) * 20}px`,
              }}
            >
              Six clearance steps — tracked on paper.
            </div>
          </div>

          {/* Six paper step tags stagger in as she says "navigate six clearance steps" */}
          <div
            style={{
              width: 590,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              paddingBottom: 10,
            }}
          >
            {SIX_STEPS.map((label, i) => {
              const p = ramp(frame, 96 + i * 11, 118 + i * 11);
              return (
                <div
                  key={label}
                  style={{
                    background: PAPER_CARD,
                    border: "1px solid #071f371e",
                    borderLeft: `4px solid ${i === 5 ? GOLD : INK}`,
                    borderRadius: 10,
                    padding: "12px 16px",
                    fontFamily: MONO,
                    fontSize: 18,
                    fontWeight: 600,
                    color: INK,
                    boxShadow: "0 8px 20px rgba(7, 31, 55, 0.06)",
                    opacity: p,
                    translate: `0px ${(1 - p) * 16}px`,
                  }}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Three pain-point cards synced to spoken phrases */}
        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            top: 492,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 28,
          }}
        >
          {PAIN_POINTS.map((item, i) => {
            const p = ramp(frame, item.enterAt, item.enterAt + 28);
            return (
              <div
                key={item.tag}
                style={{
                  background: PAPER_CARD,
                  borderRadius: 20,
                  border: "1px solid #071f3718",
                  borderTop: `5px solid ${CORAL}`,
                  padding: "32px 32px 34px",
                  boxShadow: "0 18px 42px rgba(7, 31, 55, 0.08)",
                  opacity: p,
                  translate: `0px ${(1 - p) * 32}px`,
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    fontFamily: MONO,
                    fontSize: 16,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: CORAL,
                    background: "rgba(185, 28, 28, 0.08)",
                    padding: "6px 12px",
                    borderRadius: 6,
                    marginBottom: 20,
                  }}
                >
                  <span>0{i + 1}</span>
                  <span>/</span>
                  <span>{item.tag}</span>
                </div>
                <div
                  style={{
                    fontFamily: SERIF,
                    fontSize: 38,
                    lineHeight: 1.12,
                    letterSpacing: "-0.025em",
                    color: INK,
                    marginBottom: 14,
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: 23,
                    lineHeight: 1.45,
                    color: MUTED_LIGHT,
                  }}
                >
                  {item.body}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Centered pivot question synced to "What if every stamp, queue, and report..." */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 140px",
          textAlign: "center",
          opacity: pivotIn,
          scale: String(0.95 + pivotIn * 0.05),
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: GOLD_DARK,
            marginBottom: 24,
          }}
        >
          THE SHIFT
        </div>
        <Interactive.Div
          name="Pivot question"
          style={{
            fontFamily: SERIF,
            fontSize: 82,
            lineHeight: 1.12,
            letterSpacing: "-0.04em",
            color: INK,
          }}
        >
          What if every stamp, queue, and report lived in{" "}
          <span style={{ fontStyle: "italic", color: GOLD_DARK }}>
            one verified record?
          </span>
        </Interactive.Div>
      </div>
    </AbsoluteFill>
  );
}

const ROLES = [
  { label: "01 · Student", enterAt: 274 }, // "uniting students,"
  { label: "02 · SBO Officer", enterAt: 304 }, // "SBO officers,"
  { label: "03 · Enrollment Adviser", enterAt: 340 }, // "enrollment advisers,"
  { label: "04 · Administrator", enterAt: 376 }, // "and administration."
] as const;

export function RevealScene() {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 78% 48%, ${INK_SOFT}, ${INK} 64%)`,
        color: PAPER,
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <GridBackdrop dark />
      <TopBar
        dark
        left="COT–SBO  /  ENROLLMENT SYSTEMS"
        right="INTRODUCING ERPSYS"
      />
      <SealDial size={640} top={215} left={1150} />

      <div style={{ position: "absolute", left: 84, top: 205, width: 1020 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: GOLD,
            marginBottom: 26,
            opacity: ramp(frame, 4, 24),
          }}
        >
          MEET ERPSYS
        </div>

        <div style={{ overflow: "hidden" }}>
          <Interactive.Div
            name="Hero title line 1"
            style={{
              fontFamily: SERIF,
              fontSize: 122,
              letterSpacing: "-0.055em",
              lineHeight: 1.02,
              translate: interpolate(frame, [4, 34], ["0px 110px", "0px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.22, 0.78, 0.18, 1),
              }),
            }}
          >
            Enrollment,
          </Interactive.Div>
        </div>

        <div style={{ overflow: "hidden" }}>
          <Interactive.Div
            name="Hero title line 2"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 122,
              letterSpacing: "-0.055em",
              lineHeight: 1.12,
              color: GOLD_SOFT,
              translate: interpolate(
                frame,
                [14, 44],
                ["0px 128px", "0px 0px"],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.22, 0.78, 0.18, 1),
                },
              ),
            }}
          >
            on the record.
          </Interactive.Div>
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 31,
            lineHeight: 1.4,
            maxWidth: 860,
            color: MUTED_DARK,
            opacity: ramp(frame, 44, 78),
          }}
        >
          Enrollment Requirements Processing System — built for Bukidnon State
          University&apos;s College of Technologies.
        </div>

        {/* Four role pills light up exactly as each role is spoken */}
        <div
          style={{
            marginTop: 46,
            display: "flex",
            flexWrap: "wrap",
            gap: 14,
          }}
        >
          {ROLES.map((role) => {
            const p = ramp(frame, role.enterAt, role.enterAt + 22);
            return (
              <div
                key={role.label}
                style={{
                  fontFamily: MONO,
                  fontSize: 19,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: PAPER,
                  background: "rgba(255, 255, 255, 0.08)",
                  border: `1px solid rgba(245, 166, 35, ${0.25 + p * 0.55})`,
                  borderRadius: 999,
                  padding: "12px 22px",
                  opacity: p,
                  translate: `0px ${(1 - p) * 14}px`,
                }}
              >
                {role.label}
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 84,
          left: 84,
          right: 84,
          height: 1,
          background: "#ffffff2e",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 84,
          right: 84,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 18,
          letterSpacing: "0.09em",
          color: MUTED_DARK,
        }}
      >
        <span>NEXT: LIVE SYSTEM WALKTHROUGH</span>
        <span>REAL PRODUCTION REACT UI · NO MOCK SCREENSHOTS</span>
      </div>
    </AbsoluteFill>
  );
}
