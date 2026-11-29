import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { Application } from "../Application";
import type { StudentTabMode, Surface } from "../session";
import {
  GOLD,
  GOLD_DARK,
  GOLD_SOFT,
  GridBackdrop,
  INK,
  MONO,
  MUTED_DARK,
  MUTED_LIGHT,
  PAPER,
  SANS,
  SERIF,
  ramp,
} from "./theme";

export type LiveShotId =
  | "student"
  | "officer"
  | "queue"
  | "instructor"
  | "admin"
  | "chat";

type ShotSpec = {
  surface: Surface;
  studentTab: StudentTabMode;
  actTag: string;
  headline: string;
  caption: string;
  routeLabel: string;
  recordTag: string;
  stepProgress: number; // 1..6 (0 hides tracker)
  dark?: boolean;
  baseZoom: number;
};

const SHOT_SPECS: Record<LiveShotId, ShotSpec> = {
  student: {
    surface: "student",
    studentTab: "progress",
    actTag: "ACT 02  ·  01 / STUDENT PORTAL",
    headline: "Submit online. Track every step.",
    caption:
      "Mara has 4 clearances verified. She opens Profiling and submits her form response.",
    routeLabel: "erpsys.buksu.edu.ph /student",
    recordTag: "MARA REYES · #2601041 · 4/5",
    stepProgress: 4,
    baseZoom: 1.18,
  },
  officer: {
    surface: "officer",
    studentTab: "progress",
    actTag: "ACT 02  ·  02 / SBO OFFICER",
    headline: "Review evidence. Stamp with attribution.",
    caption:
      "Officer Lia Cruz inspects Mara's live form answers and applies her digital stamp.",
    routeLabel: "erpsys.buksu.edu.ph /officer",
    recordTag: "STAMPED BY LIA CRUZ · 5/5 CLEARED",
    stepProgress: 5,
    baseZoom: 1.18,
  },
  queue: {
    surface: "queue",
    studentTab: "progress",
    actTag: "ACT 02  ·  03 / FACULTY QUEUE",
    headline: "Five stamps cleared. First in line.",
    caption:
      "Completing pre-enrollment automatically unlocks Mara's live BSIT department queue ticket.",
    routeLabel: "erpsys.buksu.edu.ph /queue",
    recordTag: "BSIT QUEUE · TICKET NO. 001",
    stepProgress: 5,
    dark: true,
    baseZoom: 1.48,
  },
  instructor: {
    surface: "instructor",
    studentTab: "progress",
    actTag: "ACT 02  ·  04 / ENROLLMENT ADVISER",
    headline: "Serve in order. Confirm on the spot.",
    caption:
      "Adviser Noel Santos serves Mara, checks all 5 stamps, and confirms her on the Enrolled Roster.",
    routeLabel: "erpsys.buksu.edu.ph /instructor",
    recordTag: "STEP 6 / 6 · OFFICIALLY ENROLLED",
    stepProgress: 6,
    baseZoom: 1.18,
  },
  admin: {
    surface: "admin",
    studentTab: "progress",
    actTag: "ACT 02  ·  05 / ADMINISTRATION",
    headline: "Live bottlenecks. Instant term reports.",
    caption:
      "Leadership monitors clearance backlogs by department and generates completion reports in one click.",
    routeLabel: "erpsys.buksu.edu.ph /admin",
    recordTag: "AY 2026–2027 · LIVE TELEMETRY",
    stepProgress: 6,
    baseZoom: 1.18,
  },
  chat: {
    surface: "student",
    studentTab: "chat",
    actTag: "ACT 03  ·  24/7 AI ASSISTANT",
    headline: "Instant answers, grounded in SBO rules.",
    caption:
      "Powered by Cloudflare Workers AI — students get step-by-step guidance anytime without lining up.",
    routeLabel: "erpsys.buksu.edu.ph /student?tab=chat",
    recordTag: "CLOUDFLARE WORKERS AI · LIVE STREAM",
    stepProgress: 0,
    baseZoom: 1.24,
  },
};

// Dynamic keynote camera framing synchronized to Lyan's narration beats.
function cameraFor(shot: LiveShotId, frame: number) {
  const ease = Easing.bezier(0.25, 0.72, 0.2, 1);
  if (shot === "student") {
    // Push in as Mara opens Profiling (170) & clicks Check submission (255), ease back for "No paper slip required."
    const push = interpolate(frame, [175, 224, 286, 336], [1, 1.09, 1.09, 1.01], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    const tx = interpolate(frame, [175, 224, 286, 336], [0, -48, -48, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    const ty = interpolate(frame, [175, 224, 286, 336], [0, -14, -14, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    return { scale: push, tx, ty, origin: "55% 42%" };
  }
  if (shot === "officer") {
    // Push in onto the Stamp confirmation dialog (167..229), ease back for "Every decision carries a name..."
    const push = interpolate(frame, [158, 196, 250, 298], [1, 1.12, 1.12, 1.02], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    const tx = interpolate(frame, [158, 196, 250, 298], [0, -14, -14, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    const ty = interpolate(frame, [158, 196, 250, 298], [0, -12, -12, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    return { scale: push, tx, ty, origin: "50% 45%" };
  }
  if (shot === "queue") {
    const push = interpolate(frame, [0, 190], [1, 1.06], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    return { scale: push, tx: 0, ty: 0, origin: "50% 56%" };
  }
  if (shot === "instructor") {
    // Push in on Validate modal (129..214), then settle on Enrolled Roster
    const push = interpolate(frame, [120, 158, 222, 266], [1, 1.11, 1.11, 1.01], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    return { scale: push, tx: 0, ty: -10 * (push - 1) * 5, origin: "50% 48%" };
  }
  if (shot === "chat") {
    // Gentle focus push as Workers AI streams its reply (93..290), then relax on final answer
    const push = interpolate(frame, [88, 148, 310, 365], [1, 1.08, 1.08, 1.01], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    const ty = interpolate(frame, [88, 148, 310, 365], [0, -16, -16, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    return { scale: push, tx: 0, ty, origin: "50% 48%" };
  }
  // admin: subtle settle after switching to Reports at f=216
  const push = interpolate(frame, [212, 248, 290], [1, 1.05, 1.01], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return { scale: push, tx: 0, ty: 0, origin: "50% 42%" };
}

export function LiveSurfaceShot({ shot }: { shot: LiveShotId }) {
  const frame = useCurrentFrame();
  const spec = SHOT_SPECS[shot];
  const dark = Boolean(spec.dark);
  const bg = dark ? INK : PAPER;
  const fg = dark ? PAPER : INK;
  const enter = ramp(frame, 0, 16);
  const cam = cameraFor(shot, frame);

  // Full-bleed elevated stage dimensions (cleanly below the 144px top ribbon)
  const stageW = 1752;
  const stageH = 824;
  const contentH = stageH - 46;

  return (
    <AbsoluteFill
      style={{
        background: dark
          ? `radial-gradient(ellipse at 50% 25%, #163b5e, ${INK} 70%)`
          : bg,
        color: fg,
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <GridBackdrop dark={dark} />

      {/* Top Keynote Ribbon: guaranteed non-overlapping 2-row header + right pill */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 24,
          height: 130,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 36,
          opacity: 0.35 + 0.65 * enter,
          translate: `0px ${(1 - enter) * -12}px`,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: dark ? GOLD_SOFT : GOLD_DARK,
              marginBottom: 6,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 2,
                background: GOLD,
                display: "inline-block",
              }}
            />
            <span>{spec.actTag}</span>
          </div>
          <Interactive.Div
            name={`Headline ${shot}`}
            style={{
              fontFamily: SERIF,
              fontSize: 48,
              lineHeight: 1.06,
              letterSpacing: "-0.04em",
              color: fg,
              whiteSpace: "nowrap",
            }}
          >
            {spec.headline}
          </Interactive.Div>
          <div
            style={{
              marginTop: 6,
              fontSize: 21,
              lineHeight: 1.25,
              color: dark ? MUTED_DARK : MUTED_LIGHT,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {spec.caption}
          </div>
        </div>

        {/* Live 6-step tracker pill (for Act 2 workflow scenes) */}
        {spec.stepProgress > 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 10,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: dark ? GOLD_SOFT : MUTED_LIGHT,
              }}
            >
              WORKFLOW PROGRESS · {spec.stepProgress} / 6
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              {[1, 2, 3, 4, 5, 6].map((n) => {
                const active = n <= spec.stepProgress;
                return (
                  <div
                    key={n}
                    style={{
                      width: 36,
                      height: 9,
                      borderRadius: 999,
                      background: active
                        ? GOLD
                        : dark
                          ? "#ffffff28"
                          : "#071f371e",
                    }}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          <div
            style={{
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: INK,
              background: GOLD_SOFT,
              padding: "11px 20px",
              borderRadius: 999,
              flexShrink: 0,
            }}
          >
            LIVE WORKERS AI UI
          </div>
        )}
      </div>

      {/* Full-bleed elevated browser stage mounting real production React pages */}
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 174,
          width: stageW,
          height: stageH,
          borderRadius: 20,
          overflow: "hidden",
          background: PAPER,
          boxShadow: dark
            ? "0 28px 80px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.16)"
            : "0 24px 70px rgba(7, 31, 55, 0.16), 0 0 0 1px rgba(7, 31, 55, 0.12)",
          translate: `0px ${(1 - enter) * 24}px`,
          opacity: 0.4 + 0.6 * enter,
        }}
      >
        {/* Sleek macOS/institutional window chrome */}
        <div
          style={{
            height: 46,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 22px",
            background: INK,
            color: PAPER,
            fontFamily: MONO,
            fontSize: 15,
            letterSpacing: "0.07em",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", gap: 7 }}>
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: "#f5a623",
                }}
              />
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: "#ffffff44",
                }}
              />
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: "#ffffff44",
                }}
              />
            </div>
            <span style={{ color: "#e8eff5" }}>{spec.routeLabel}</span>
          </div>
          <span style={{ color: GOLD_SOFT }}>{spec.recordTag}</span>
        </div>

        {/* Camera-controlled viewport rendering the live ERPSYS page */}
        <div
          style={{
            width: stageW,
            height: contentH,
            position: "relative",
            overflow: "hidden",
            background: PAPER,
          }}
        >
          <div
            style={{
              width: stageW,
              height: contentH,
              scale: String(cam.scale),
              translate: `${cam.tx}px ${cam.ty}px`,
              transformOrigin: cam.origin,
            }}
          >
            <div
              style={{
                width: stageW / spec.baseZoom,
                height: contentH / spec.baseZoom,
                transform: `scale(${spec.baseZoom})`,
                transformOrigin: "0 0",
              }}
            >
              <Application
                surface={spec.surface}
                studentTab={spec.studentTab}
                frame={frame}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle footer badge */}
      <div
        style={{
          position: "absolute",
          bottom: 26,
          left: 84,
          right: 84,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 15,
          letterSpacing: "0.09em",
          color: dark ? MUTED_DARK : MUTED_LIGHT,
        }}
      >
        <span>LIVE PRODUCTION REACT UI · ERPSYS</span>
        <span>COT–SBO · BUKIDNON STATE UNIVERSITY</span>
      </div>
    </AbsoluteFill>
  );
}
