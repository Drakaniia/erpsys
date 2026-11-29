import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BottleneckScene, RevealScene } from "./scenes/Act1Opening";
import { LiveSurfaceShot } from "./scenes/Act2LiveFlow";
import { EcosystemScene, SecurityScene } from "./scenes/Act3And4Engineering";
import { DefenseEndCard, ImpactScene } from "./scenes/Act5ImpactAndClose";
import { GOLD, INK } from "./scenes/theme";
import { VOICEOVER_FILE } from "./voiceover-meta";
import "./film.css";

function FolioTurn() {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 8, 16], [-102, 0, 102], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: GOLD,
        translate: `${x}% 0%`,
        clipPath: "polygon(2% 0, 100% 0, 98% 100%, 0 100%)",
      }}
    />
  );
}

// Exact frame cuts synced to Lyan's ElevenLabs narration (165.56s voiceover -> 168.0s / 5040f @ 30fps)
const TRANSITION_CUTS = [731, 1159, 1882, 2747, 3584, 4177, 4680] as const;

const CLICK_FRAMES = [1328, 1414, 1608, 1696, 2200, 2272, 2665, 2839] as const;
const STAMP_FRAMES = [1758, 2356] as const;
const CHIME_FRAMES = [1900, 2362, 3037, 4912] as const;

export function Film() {
  // Automatically ducks the instrumental score beneath the ElevenLabs voiceover.
  const scoreVolume = VOICEOVER_FILE ? 0.2 : 0.85;
  const sfxScale = VOICEOVER_FILE ? 0.48 : 0.85;

  return (
    <AbsoluteFill style={{ background: INK }}>
      {/* Background procedural 168-second 5-act stereo keynote score */}
      <Audio src={staticFile("record-score.wav")} volume={scoreVolume} />

      {/* ElevenLabs narration track (auto-staged from apps/web/film/ElevenLabs_*.mp3) */}
      {VOICEOVER_FILE ? (
        <Sequence name="Voiceover · Lyan ElevenLabs narration" from={0}>
          <Audio src={staticFile(VOICEOVER_FILE)} volume={1} />
        </Sequence>
      ) : null}

      {/* ACT 1 · Cold Open: The Paper Bottleneck & ERPSYS Reveal (00:00.0 – 00:38.6) */}
      <Sequence
        name="Act 1A · The Paper Bottleneck"
        from={0}
        durationInFrames={731}
      >
        <BottleneckScene />
      </Sequence>
      <Sequence
        name="Act 1B · Introducing ERPSYS"
        from={731}
        durationInFrames={428}
      >
        <RevealScene />
      </Sequence>

      {/* ACT 2 · The 6-Step Real-UI Flow (00:38.6 – 01:31.6) */}
      <Sequence
        name="Act 2A · Student Portal (/student)"
        from={1159}
        durationInFrames={371}
      >
        <LiveSurfaceShot shot="student" />
      </Sequence>
      <Sequence
        name="Act 2B · SBO Officer Review & Stamp (/officer)"
        from={1530}
        durationInFrames={352}
      >
        <LiveSurfaceShot shot="officer" />
      </Sequence>
      <Sequence
        name="Act 2C · Live Faculty Queue (/queue)"
        from={1882}
        durationInFrames={262}
      >
        <LiveSurfaceShot shot="queue" />
      </Sequence>
      <Sequence
        name="Act 2D · Adviser Serve & Enroll (/instructor)"
        from={2144}
        durationInFrames={306}
      >
        <LiveSurfaceShot shot="instructor" />
      </Sequence>
      <Sequence
        name="Act 2E · Admin Overview & Reports (/admin)"
        from={2450}
        durationInFrames={297}
      >
        <LiveSurfaceShot shot="admin" />
      </Sequence>

      {/* ACT 3 · Built-in Intelligence & Connected Integrations (01:31.6 – 01:59.5) */}
      <Sequence
        name="Act 3A · Live Student AI Chatbot (/student?tab=chat)"
        from={2747}
        durationInFrames={419}
      >
        <LiveSurfaceShot shot="chat" />
      </Sequence>
      <Sequence
        name="Act 3B · Connected Campus Ecosystem"
        from={3166}
        durationInFrames={418}
      >
        <EcosystemScene />
      </Sequence>

      {/* ACT 4 · Security, Concurrency & Auditability (01:59.5 – 02:19.2) */}
      <Sequence
        name="Act 4 · Security, Concurrency & Auditability"
        from={3584}
        durationInFrames={593}
      >
        <SecurityScene />
      </Sequence>

      {/* ACT 5 · Impact, Benefits & Defense Close (02:19.2 – 02:48.0) */}
      <Sequence
        name="Act 5A · Impact & Stakeholder Benefits"
        from={4177}
        durationInFrames={503}
      >
        <ImpactScene />
      </Sequence>
      <Sequence
        name="Act 5B · Defense End Card"
        from={4680}
        durationInFrames={360}
      >
        <DefenseEndCard />
      </Sequence>

      {/* Diagonal gold folio transitions + soft transition whoosh SFX */}
      {TRANSITION_CUTS.map((cut) => (
        <Sequence
          key={`turn-${cut}`}
          from={cut - 8}
          durationInFrames={17}
          name="Folio turn"
        >
          <FolioTurn />
          <Audio src={staticFile("sfx-whoosh.wav")} volume={0.3 * sfxScale} />
        </Sequence>
      ))}

      {/* Tactile UI SFX synced to real button clicks, verification stamps, and chimes */}
      {CLICK_FRAMES.map((at) => (
        <Sequence
          key={`click-${at}`}
          from={at}
          durationInFrames={10}
          name="SFX · UI Click"
        >
          <Audio src={staticFile("sfx-click.wav")} volume={0.5 * sfxScale} />
        </Sequence>
      ))}
      {STAMP_FRAMES.map((at) => (
        <Sequence
          key={`stamp-${at}`}
          from={at}
          durationInFrames={20}
          name="SFX · Digital Stamp"
        >
          <Audio src={staticFile("sfx-stamp.wav")} volume={0.68 * sfxScale} />
        </Sequence>
      ))}
      {CHIME_FRAMES.map((at) => (
        <Sequence
          key={`chime-${at}`}
          from={at}
          durationInFrames={24}
          name="SFX · Confirmation Chime"
        >
          <Audio src={staticFile("sfx-chime.wav")} volume={0.52 * sfxScale} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
