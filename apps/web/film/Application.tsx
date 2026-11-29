import { useLayoutEffect, useRef } from "react";
import { MemoryRouter } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { Easing, interpolate } from "remotion";
import Header from "../src/components/Header";
import { StudentPage } from "../src/app/student-page";
import { OfficerPage } from "../src/app/officer-page";
import { InstructorPage } from "../src/app/instructor-page";
import { QueuePage } from "../src/app/queue-page";
import { AdminPage } from "../src/app/admin-page";
import { SceneData, type StudentTabMode, type Surface } from "./session";
import { queryClient } from "./api";

const page = {
  student: StudentPage,
  officer: OfficerPage,
  instructor: InstructorPage,
  admin: AdminPage,
  queue: QueuePage,
};

type Cue = { from: number; hit: number; label: string };
type CueKey = Surface | "chat";

// Pointer cues timed directly to Lyan's ElevenLabs narration beats
const cues: Record<CueKey, Cue[]> = {
  student: [
    { from: 118, hit: 169, label: "Profiling" },
    { from: 202, hit: 255, label: "Check submission" },
  ],
  chat: [{ from: 46, hit: 92, label: "Done step 5, what's next?" }],
  officer: [
    { from: 32, hit: 78, label: "Review" },
    { from: 120, hit: 166, label: "Stamp as verified" },
    { from: 184, hit: 228, label: "Stamp" },
  ],
  instructor: [
    { from: 16, hit: 56, label: "Serve" },
    { from: 86, hit: 128, label: "Validate" },
    { from: 168, hit: 212, label: "Confirm Enrollment" },
  ],
  admin: [{ from: 172, hit: 215, label: "Reports" }],
  queue: [],
};

// Measure the real DOM control in app coordinates, including any responsive tab scrolling.
function Pointer({
  surface,
  studentTab,
  frame,
}: {
  surface: Surface;
  studentTab: StudentTabMode;
  frame: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cueKey: CueKey =
    surface === "student" && studentTab === "chat" ? "chat" : surface;

  useLayoutEffect(() => {
    const cursor = ref.current;
    const ring = ringRef.current;
    const host = cursor?.parentElement;
    if (!cursor || !host) return;

    if (surface === "admin") {
      const scroller = host.querySelector<HTMLElement>(
        '[aria-label="Admin sections"] .apple-scrollbar',
      );
      const report = host.querySelector<HTMLElement>("#admin-tab-reports");
      if (scroller && report) {
        scroller.scrollLeft = interpolate(
          frame,
          [158, 186],
          [0, Math.max(0, report.offsetLeft - scroller.clientWidth + 180)],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
      }
      const main = host.querySelector("main");
      if (main) {
        main.scrollTop =
          frame >= 216
            ? 0
            : interpolate(frame, [46, 148], [0, 250], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.25, 0.75, 0.25, 1),
              });
      }
    }

    const activeCues = cues[cueKey];
    const cue = activeCues.find((c) => frame >= c.from && frame <= c.hit + 10);
    if (!cue) {
      cursor.style.display = "none";
      if (ring) ring.style.display = "none";
      return;
    }

    const buttons = Array.from(
      host.querySelectorAll<HTMLElement>('button,[role="tab"]'),
    );
    const button = buttons.find(
      (b) =>
        b.getBoundingClientRect().width > 0 &&
        (b.innerText.trim() === cue.label ||
          (cue.label === "Profiling" &&
            b.classList.contains("step-card") &&
            b.innerText.includes("Profiling")) ||
          (cue.label === "Reports" && b.innerText.includes("Reports")) ||
          b.innerText.includes(cue.label)),
    );

    if (!button) {
      cursor.style.display = "none";
      if (ring) ring.style.display = "none";
      return;
    }

    const rect = button.getBoundingClientRect();
    const root = host.getBoundingClientRect();
    const zoom = root.width / host.clientWidth;
    const x = (rect.left - root.left + rect.width * 0.52) / zoom;
    const y = (rect.top - root.top + rect.height * 0.56) / zoom;

    const k = interpolate(frame, [cue.from, cue.hit - 7], [0, 1], {
      easing: Easing.bezier(0.22, 0.72, 0.2, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const fadeIn = Math.min(1, (frame - cue.from + 1) / 6);
    const fadeOut =
      frame > cue.hit ? Math.max(0, 1 - (frame - cue.hit) / 10) : 1;

    cursor.style.display = "block";
    cursor.style.left = `${x + 110 * (1 - k)}px`;
    cursor.style.top = `${y + 64 * (1 - k)}px`;
    cursor.style.opacity = String(fadeIn * fadeOut);
    cursor.style.scale =
      frame >= cue.hit - 3 && frame <= cue.hit + 2 ? "0.84" : "1";

    if (ring) {
      if (frame >= cue.hit - 2 && frame <= cue.hit + 12) {
        const p = (frame - (cue.hit - 2)) / 14;
        ring.style.display = "block";
        ring.style.left = `${x}px`;
        ring.style.top = `${y}px`;
        ring.style.scale = String(0.4 + p * 1.9);
        ring.style.opacity = String(Math.max(0, 1 - p));
      } else {
        ring.style.display = "none";
      }
    }
  }, [surface, cueKey, frame]);

  return (
    <>
      <div
        ref={ringRef}
        style={{
          display: "none",
          position: "absolute",
          zIndex: 119,
          width: 34,
          height: 34,
          marginLeft: -17,
          marginTop: -17,
          borderRadius: "9999px",
          border: "3px solid #f5a623",
          background: "rgba(245, 166, 35, 0.18)",
          pointerEvents: "none",
        }}
      />
      <div
        ref={ref}
        style={{
          display: "none",
          position: "absolute",
          zIndex: 120,
          pointerEvents: "none",
          transformOrigin: "0 0",
        }}
      >
        <svg
          width="30"
          height="36"
          viewBox="0 0 28 34"
          style={{ filter: "drop-shadow(0px 3px 5px #0006)" }}
        >
          <path
            d="M2 2L24 17L14 19L9 30Z"
            fill="#071f37"
            stroke="#ffffff"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
}

export function Application({
  surface,
  frame,
  studentTab = "progress",
}: {
  surface: Surface;
  frame: number;
  studentTab?: StudentTabMode;
}) {
  const Page = page[surface];
  const route =
    surface === "admin" && frame >= 216
      ? "/admin?tab=reports&report=enrollment-summary"
      : surface === "student" && studentTab === "chat"
        ? "/student?tab=chat"
        : `/${surface}`;

  return (
    <div
      className="film-app bg-surface text-ink"
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        transform: "translateZ(0)",
        fontFamily: "var(--font-sans)",
        fontSize: 16,
        lineHeight: 1.5,
        letterSpacing: "normal",
      }}
    >
      <SceneData.Provider value={{ surface, frame, studentTab }}>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter key={route} initialEntries={[route]}>
            <div className="relative grid h-full grid-rows-[auto_1fr]">
              <Header />
              <div className="min-h-0 overflow-hidden">
                <Page />
              </div>
            </div>
          </MemoryRouter>
        </QueryClientProvider>
      </SceneData.Provider>
      <Pointer surface={surface} studentTab={studentTab} frame={frame} />
    </div>
  );
}
