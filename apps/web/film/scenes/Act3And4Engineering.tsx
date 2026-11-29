import {
  AbsoluteFill,
  Img,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  GOLD,
  GOLD_DARK,
  GOLD_SOFT,
  GridBackdrop,
  INK,
  INK_MID,
  INK_SOFT,
  MONO,
  MUTED_DARK,
  MUTED_LIGHT,
  PAPER,
  PAPER_CARD,
  SANS,
  SERIF,
  TEAL,
  TopBar,
  ramp,
} from "./theme";

const INTEGRATIONS = [
  {
    code: "GOOGLE FORMS API",
    title: "Live Profiling Sync",
    body: "Pulls student profiling answers directly into the Officer review sheet — zero manual re-entry.",
    accent: "#1a73e8",
    pos: { left: 84, top: 280 },
    lineEnd: { x: 644, y: 385 },
    enterAt: 48, // "connects Google Forms for profiling,"
  },
  {
    code: "GOOGLE CALENDAR API",
    title: "Office Hours Mirror",
    body: "Publishes department advising schedules to students and mirrors blocks to adviser calendars.",
    accent: TEAL,
    pos: { left: 1276, top: 280 },
    lineEnd: { x: 1276, y: 385 },
    enterAt: 124, // "Google Calendar for adviser office hours,"
  },
  {
    code: "CLOUDFLARE R2",
    title: "Private Evidence Vault",
    body: "Stores receipts, mugshots, and consent forms privately — every file view is server-authorized.",
    accent: GOLD_DARK,
    pos: { left: 84, top: 616 },
    lineEnd: { x: 644, y: 720 },
    enterAt: 204, // "private Cloudflare R2 for student evidence,"
  },
  {
    code: "CLOUDFLARE WORKERS AI",
    title: "24/7 Student Assistant",
    body: "Streams SBO-grounded answers around the clock, protected by a built-in daily Neuron guard.",
    accent: "#d97706",
    pos: { left: 1276, top: 616 },
    lineEnd: { x: 1276, y: 720 },
    enterAt: 288, // "and Workers AI —"
  },
] as const;

export function EcosystemScene() {
  const frame = useCurrentFrame();
  const hubIn = ramp(frame, 4, 28);
  const dashOffset = -(frame * 2.2);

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
        left="ACT 03  /  CONNECTED CAMPUS ECOSYSTEM"
        right="MODULAR INTEGRATIONS"
      />

      {/* Scene heading */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 112,
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <Interactive.Div
          name="Ecosystem headline"
          style={{
            fontFamily: SERIF,
            fontSize: 64,
            letterSpacing: "-0.04em",
            lineHeight: 1.08,
            color: INK,
          }}
        >
          Connected where it counts.{" "}
          <span style={{ fontStyle: "italic", color: GOLD_DARK }}>
            Toggleable anytime.
          </span>
        </Interactive.Div>
      </div>

      {/* Animated SVG signal connectors between ERPSYS Core hub and 4 integrations */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {INTEGRATIONS.map((item) => {
          const p = ramp(frame, item.enterAt, item.enterAt + 28);
          const hubX = 960;
          const hubY = 552;
          const midX = item.lineEnd.x < hubX ? 750 : 1170;
          const d = `M ${hubX} ${hubY} L ${midX} ${item.lineEnd.y} L ${item.lineEnd.x} ${item.lineEnd.y}`;
          return (
            <g key={item.code} opacity={p}>
              <path
                d={d}
                fill="none"
                stroke="#071f3722"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={d}
                fill="none"
                stroke={GOLD}
                strokeWidth="3"
                strokeDasharray="10 14"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={item.lineEnd.x} cy={item.lineEnd.y} r="7" fill={GOLD} />
            </g>
          );
        })}
      </svg>

      {/* Center ERPSYS Hub */}
      <div
        style={{
          position: "absolute",
          left: 960 - 150,
          top: 552 - 150,
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 30%, ${INK_SOFT}, ${INK} 72%)`,
          border: `3px solid ${GOLD}`,
          boxShadow: "0 24px 64px rgba(7, 31, 55, 0.28)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: PAPER,
          scale: String(0.82 + 0.18 * hubIn),
          opacity: hubIn,
        }}
      >
        <Img
          src={staticFile("seal.webp")}
          style={{ width: 112, height: 112, marginBottom: 14 }}
        />
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 36,
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          ERPSYS
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 13,
            letterSpacing: "0.14em",
            color: GOLD_SOFT,
            marginTop: 4,
          }}
        >
          EXPRESS + MONGODB
        </div>
      </div>

      {/* Four Integration Cards */}
      {INTEGRATIONS.map((item) => {
        const p = ramp(frame, item.enterAt, item.enterAt + 28);
        return (
          <div
            key={item.code}
            style={{
              position: "absolute",
              left: item.pos.left,
              top: item.pos.top,
              width: 560,
              background: PAPER_CARD,
              borderRadius: 20,
              border: "1px solid #071f3718",
              borderLeft: `6px solid ${item.accent}`,
              padding: "26px 28px",
              boxShadow: "0 16px 38px rgba(7, 31, 55, 0.08)",
              opacity: p,
              translate: `0px ${(1 - p) * 24}px`,
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: item.accent,
                marginBottom: 8,
              }}
            >
              {item.code}
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontSize: 34,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                color: INK,
                marginBottom: 10,
              }}
            >
              {item.title}
            </div>
            <div
              style={{
                fontSize: 21,
                lineHeight: 1.42,
                color: MUTED_LIGHT,
              }}
            >
              {item.body}
            </div>
          </div>
        );
      })}

      {/* Bottom engineering callout pill ("each toggleable with safe fallbacks") */}
      <div
        style={{
          position: "absolute",
          bottom: 44,
          left: 84,
          right: 84,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: INK,
          color: PAPER,
          borderRadius: 14,
          padding: "18px 30px",
          fontFamily: MONO,
          fontSize: 18,
          letterSpacing: "0.07em",
          opacity: ramp(frame, 336, 366),
        }}
      >
        <span style={{ color: GOLD_SOFT }}>RESILIENT BY DESIGN</span>
        <span>
          ENCRYPTED CREDENTIAL OVERRIDES  ·  PROVIDER PROBES  ·  SAFE FALLBACKS
        </span>
      </div>
    </AbsoluteFill>
  );
}

const SAFEGUARDS = [
  {
    num: "01",
    tag: "ACCESS & PRIVACY",
    title: "4-Role RBAC & Private Evidence",
    body: "Better Auth + Google OAuth + Cloudflare Turnstile. Every student photo, receipt, and consent PDF is access-checked on the server — never exposed as a public link.",
    badge: "ZERO PUBLIC BUCKETS",
    enterAt: 102, // "Four-role access control keeps evidence private..."
  },
  {
    num: "02",
    tag: "CONCURRENCY CONTROL",
    title: "Basic Timestamp Ordering",
    body: "Every /api/v1 write enforces timestamp ordering so concurrent officer reviews or simultaneous adviser queue serves never collide or silently overwrite.",
    badge: "CONFLICT-SAFE WRITES",
    enterAt: 248, // "Basic timestamp-ordering concurrency control..."
  },
  {
    num: "03",
    tag: "ADMIN PROTECTION",
    title: "3-Step Admin Step-Up Auth",
    body: "Sensitive integration or credential changes require PIN + emailed verification code + Authenticator TOTP before taking effect.",
    badge: "PIN + EMAIL + TOTP",
    enterAt: 424, // "while three-step admin confirmation..."
  },
  {
    num: "04",
    tag: "ACCOUNTABILITY",
    title: "Named Stamps & Audit Trail",
    body: "Every approval, return, revocation, queue action, and academic-year activation records exactly who acted and when.",
    badge: "FULL TRACEABILITY",
    enterAt: 486, // "...and full audit logs protect every sensitive change."
  },
] as const;

export function SecurityScene() {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 18% 15%, ${INK_SOFT}, ${INK} 68%)`,
        color: PAPER,
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <GridBackdrop dark />
      <TopBar
        dark
        left="ACT 04  /  SECURITY, CONCURRENCY & AUDITABILITY"
        right="BUILT FOR REAL CAMPUS LOAD"
      />

      {/* Hero header */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 112,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <div>
          <Interactive.Div
            name="Security headline"
            style={{
              fontFamily: SERIF,
              fontSize: 72,
              lineHeight: 1.04,
              letterSpacing: "-0.04em",
              color: PAPER,
            }}
          >
            Engineered for scale.{" "}
            <span style={{ fontStyle: "italic", color: GOLD_SOFT }}>
              Built for trust.
            </span>
          </Interactive.Div>
        </div>

        <div
          style={{
            fontFamily: MONO,
            fontSize: 17,
            letterSpacing: "0.09em",
            color: GOLD_SOFT,
            border: "1px solid rgba(245, 166, 35, 0.45)",
            background: "rgba(245, 166, 35, 0.1)",
            padding: "12px 20px",
            borderRadius: 999,
            opacity: ramp(frame, 14, 34),
          }}
        >
          SINGLE-ORIGIN REST · HATEOAS DISCOVERY
        </div>
      </div>

      {/* 2x2 Engineering Safeguard Cards */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 254,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 28,
        }}
      >
        {SAFEGUARDS.map((card) => {
          const p = ramp(frame, card.enterAt, card.enterAt + 30);
          const glow = interpolate(
            frame,
            [card.enterAt, card.enterAt + 42, card.enterAt + 130],
            [0, 1, 0.35],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          return (
            <div
              key={card.num}
              style={{
                background: `linear-gradient(155deg, ${INK_MID}, rgba(7, 31, 55, 0.88))`,
                borderRadius: 22,
                border: `1px solid rgba(245, 166, 35, ${0.18 + glow * 0.45})`,
                padding: "32px 34px 30px",
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.32)",
                opacity: p,
                translate: `0px ${(1 - p) * 28}px`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                minHeight: 332,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 18,
                  }}
                >
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 16,
                      fontWeight: 700,
                      letterSpacing: "0.11em",
                      color: GOLD,
                    }}
                  >
                    {card.num}  /  {card.tag}
                  </span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 14,
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      color: PAPER,
                      background: "rgba(255, 255, 255, 0.1)",
                      padding: "6px 12px",
                      borderRadius: 6,
                    }}
                  >
                    {card.badge}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: SERIF,
                    fontSize: 38,
                    lineHeight: 1.14,
                    letterSpacing: "-0.025em",
                    color: PAPER,
                    marginBottom: 14,
                  }}
                >
                  {card.title}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    lineHeight: 1.46,
                    color: MUTED_DARK,
                  }}
                >
                  {card.body}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom reassurance bar */}
      <div
        style={{
          position: "absolute",
          bottom: 42,
          left: 84,
          right: 84,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 17,
          letterSpacing: "0.09em",
          color: MUTED_DARK,
          opacity: ramp(frame, 515, 550),
        }}
      >
        <span>PRIVACY · INTEGRITY · CONCURRENCY · AUDITABILITY</span>
        <span style={{ color: GOLD_SOFT }}>SAFE FOR STUDENT RECORDS</span>
      </div>
    </AbsoluteFill>
  );
}
