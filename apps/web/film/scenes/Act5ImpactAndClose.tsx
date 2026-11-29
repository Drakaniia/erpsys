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
  TEAL,
  TopBar,
  ramp,
} from "./theme";

const METRICS = [
  { value: "~1,500", label: "COT students served", enterAt: 22 }, // "Across 1,500 students,"
  { value: "6", label: "Unified clearance steps", enterAt: 76 }, // "six unified steps,"
  { value: "4", label: "Role-scoped consoles", enterAt: 124 }, // "and four dedicated consoles,"
  { value: "0", label: "Paper slips to lose", enterAt: 194 }, // "eliminates lost clearance sheets,"
] as const;

const STAKEHOLDERS = [
  {
    role: "STUDENTS",
    accent: "#1d4ed8",
    outcome: "ZERO LOST CLEARANCES",
    enterAt: 368, // "to students,"
    points: [
      "Track all 6 steps live from any device",
      "24/7 SBO-grounded AI process guidance",
      "Fair, visible FIFO department queues",
    ],
  },
  {
    role: "SBO OFFICERS",
    accent: GOLD_DARK,
    outcome: "100% ATTRIBUTABLE",
    enterAt: 396, // "officers,"
    points: [
      "Review synced forms & evidence online",
      "Apply named, timestamped digital stamps",
      "Return incomplete items with clear notes",
    ],
  },
  {
    role: "ENROLLMENT ADVISERS",
    accent: TEAL,
    outcome: "CONFLICT-FREE QUEUES",
    enterAt: 422, // "advisers,"
    points: [
      "Serve department queues in fair order",
      "Validate all 5 stamps in one view",
      "Confirm enrollment onto live rosters",
    ],
  },
  {
    role: "ADMINISTRATION",
    accent: INK,
    outcome: "INSTANT VISIBILITY",
    enterAt: 448, // "and leadership alike."
    points: [
      "Spot live clearance bottlenecks per step",
      "Safe academic-year & role controls",
      "Export completion PDFs in one click",
    ],
  },
] as const;

export function ImpactScene() {
  const frame = useCurrentFrame();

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
        left="ACT 05  /  IMPACT & CAMPUS BENEFITS"
        right="GROUNDED OPERATIONAL VALUE"
      />

      {/* Title */}
      <div style={{ position: "absolute", left: 84, right: 84, top: 108 }}>
        <Interactive.Div
          name="Impact headline"
          style={{
            fontFamily: SERIF,
            fontSize: 66,
            lineHeight: 1.06,
            letterSpacing: "-0.04em",
            color: INK,
          }}
        >
          From paper friction to{" "}
          <span style={{ fontStyle: "italic", color: GOLD_DARK }}>
            one trusted workflow.
          </span>
        </Interactive.Div>
      </div>

      {/* 4 Grounded Keystone Stats */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 204,
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 22,
        }}
      >
        {METRICS.map((m) => {
          const p = ramp(frame, m.enterAt, m.enterAt + 24);
          return (
            <div
              key={m.label}
              style={{
                background: INK,
                color: PAPER,
                borderRadius: 18,
                padding: "22px 26px",
                borderBottom: `4px solid ${GOLD}`,
                boxShadow: "0 14px 32px rgba(7, 31, 55, 0.14)",
                opacity: p,
                translate: `0px ${(1 - p) * 20}px`,
              }}
            >
              <div
                style={{
                  fontFamily: SERIF,
                  fontSize: 58,
                  lineHeight: 1,
                  color: GOLD_SOFT,
                  letterSpacing: "-0.03em",
                  marginBottom: 8,
                }}
              >
                {m.value}
              </div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 16,
                  letterSpacing: "0.06em",
                  color: MUTED_DARK,
                  textTransform: "uppercase",
                }}
              >
                {m.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Before vs After Ribbon */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 378,
          display: "grid",
          gridTemplateColumns: "1fr 72px 1fr",
          alignItems: "center",
          gap: 16,
          opacity: ramp(frame, 188, 220),
          translate: `0px ${(1 - ramp(frame, 188, 220)) * 16}px`,
        }}
      >
        <div
          style={{
            background: "rgba(185, 28, 28, 0.06)",
            border: "1px solid rgba(185, 28, 28, 0.22)",
            borderRadius: 14,
            padding: "18px 26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: CORAL,
            }}
          >
            BEFORE
          </span>
          <span style={{ fontSize: 21, color: INK, fontWeight: 500 }}>
            Printed slips · Repeat visits · Blind lines · Manual tallies
          </span>
        </div>

        <div
          style={{
            width: 56,
            height: 56,
            margin: "0 auto",
            borderRadius: "50%",
            background: GOLD,
            color: INK,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          →
        </div>

        <div
          style={{
            background: "rgba(15, 118, 110, 0.08)",
            border: "1px solid rgba(15, 118, 110, 0.28)",
            borderRadius: 14,
            padding: "18px 26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: TEAL,
            }}
          >
            WITH ERPSYS
          </span>
          <span style={{ fontSize: 21, color: INK, fontWeight: 600 }}>
            Online evidence · Named stamps · Live queues · Instant reports
          </span>
        </div>
      </div>

      {/* 4 Stakeholder Benefit Cards */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 486,
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 22,
        }}
      >
        {STAKEHOLDERS.map((s, i) => {
          const p = ramp(frame, s.enterAt, s.enterAt + 24);
          return (
            <div
              key={s.role}
              style={{
                background: PAPER_CARD,
                borderRadius: 20,
                border: "1px solid #071f3718",
                borderTop: `6px solid ${s.accent}`,
                padding: "28px 26px 32px",
                boxShadow: "0 16px 36px rgba(7, 31, 55, 0.07)",
                opacity: p,
                translate: `0px ${(1 - p) * 26}px`,
                minHeight: 492,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 16,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: s.accent,
                    marginBottom: 18,
                  }}
                >
                  0{i + 1} · {s.role}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                  {s.points.map((pt) => (
                    <div
                      key={pt}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                        fontSize: 24,
                        lineHeight: 1.35,
                        color: INK,
                        fontWeight: 500,
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          background: GOLD,
                          marginTop: 11,
                          flexShrink: 0,
                        }}
                      />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  alignSelf: "flex-start",
                  fontFamily: MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: "0.09em",
                  color: s.accent,
                  background: "rgba(7, 31, 55, 0.05)",
                  padding: "8px 14px",
                  borderRadius: 8,
                }}
              >
                {s.outcome}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

const TEAM_MEMBERS = [
  "Alistair Ybanez",
  "John Paul Digal",
  "Miershan Cantiver",
  "Melvis Alfonse Palmares",
] as const;

export function DefenseEndCard() {
  const frame = useCurrentFrame();
  // Voiceover sync (Act 5B: 360f):
  // f=4 ("One record."), f=40 ("Every handoff."), f=82 ("ERPSYS — built for Bukidnon State University's..."),
  // f=232 ("Let's walk through the live system.")
  const ctaPulse = interpolate(
    frame,
    [240, 272, 304, 336, 358],
    [1, 1.035, 1, 1.035, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 79% 48%, ${INK_SOFT}, ${INK} 64%)`,
        color: PAPER,
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <GridBackdrop dark />
      <TopBar
        dark
        left="BUKIDNON STATE UNIVERSITY  ·  COLLEGE OF TECHNOLOGIES"
        right="COT–SBO"
      />
      <SealDial size={640} top={210} left={1150} settle />

      <div style={{ position: "absolute", left: 84, top: 196, width: 1020 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: GOLD,
            marginBottom: 24,
            opacity: ramp(frame, 2, 20),
          }}
        >
          RECORD COMPLETE  ·  READY FOR CAMPUS
        </div>

        <div style={{ overflow: "hidden" }}>
          <Interactive.Div
            name="Closing headline line 1"
            style={{
              fontFamily: SERIF,
              fontSize: 118,
              letterSpacing: "-0.055em",
              lineHeight: 1.03,
              translate: interpolate(frame, [4, 28], ["0px 105px", "0px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.22, 0.78, 0.18, 1),
              }),
            }}
          >
            One record.
          </Interactive.Div>
        </div>

        <div style={{ overflow: "hidden" }}>
          <Interactive.Div
            name="Closing headline line 2"
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 118,
              letterSpacing: "-0.055em",
              lineHeight: 1.12,
              color: GOLD_SOFT,
              translate: interpolate(
                frame,
                [40, 66],
                ["0px 124px", "0px 0px"],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.22, 0.78, 0.18, 1),
                },
              ),
            }}
          >
            Every handoff.
          </Interactive.Div>
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 32,
            fontWeight: 500,
            color: PAPER,
            opacity: ramp(frame, 80, 106),
          }}
        >
          ERPSYS · Enrollment Requirements Processing System
        </div>

        {/* Team credits */}
        <div
          style={{
            marginTop: 32,
            opacity: ramp(frame, 130, 160),
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 15,
              letterSpacing: "0.14em",
              color: GOLD_SOFT,
              marginBottom: 10,
            }}
          >
            PRESENTED BY
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto auto",
              gap: "10px 44px",
              justifyContent: "start",
              fontSize: 25,
              color: PAPER,
              fontWeight: 500,
            }}
          >
            {TEAM_MEMBERS.map((name) => (
              <span
                key={name}
                style={{ display: "inline-flex", alignItems: "center", gap: 12 }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: GOLD,
                    display: "inline-block",
                  }}
                />
                <span>{name}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Live Demonstration Next CTA pill synced to "Let's walk through the live system." */}
        <div
          style={{
            marginTop: 42,
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            background: GOLD,
            color: INK,
            borderRadius: 999,
            padding: "16px 32px",
            fontFamily: MONO,
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: "0.1em",
            boxShadow: "0 14px 36px rgba(245, 166, 35, 0.35)",
            opacity: ramp(frame, 230, 254),
            scale: String(ctaPulse),
          }}
        >
          <span>LIVE DEMONSTRATION NEXT</span>
          <span>→</span>
        </div>
      </div>

      {/* Footer line */}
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
        <span>INFORMATION TECHNOLOGY DEPARTMENT</span>
        <span>AY 2026–2027 · BUKIDNON STATE UNIVERSITY</span>
      </div>
    </AbsoluteFill>
  );
}
