import { Composition, Folder, registerRoot } from "remotion";
import { Film } from "./Film";
import { BottleneckScene, RevealScene } from "./scenes/Act1Opening";
import { LiveSurfaceShot } from "./scenes/Act2LiveFlow";
import { EcosystemScene, SecurityScene } from "./scenes/Act3And4Engineering";
import { DefenseEndCard, ImpactScene } from "./scenes/Act5ImpactAndClose";

registerRoot(() => (
  <>
    <Composition
      id="TheEnrollmentRecord"
      component={Film}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={5040}
    />
    <Folder name="Scenes">
      <Composition
        id="Act1A-PaperBottleneck"
        component={BottleneckScene}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={731}
      />
      <Composition
        id="Act1B-Reveal"
        component={RevealScene}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={428}
      />
      <Composition
        id="Act2-StudentLiveUI"
        component={LiveSurfaceShot}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={371}
        defaultProps={{ shot: "student" }}
      />
      <Composition
        id="Act3A-WorkersAIChat"
        component={LiveSurfaceShot}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={419}
        defaultProps={{ shot: "chat" }}
      />
      <Composition
        id="Act3B-Ecosystem"
        component={EcosystemScene}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={418}
      />
      <Composition
        id="Act4-SecurityConcurrency"
        component={SecurityScene}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={593}
      />
      <Composition
        id="Act5A-ImpactBenefits"
        component={ImpactScene}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={503}
      />
      <Composition
        id="Act5B-DefenseEndCard"
        component={DefenseEndCard}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={360}
      />
    </Folder>
  </>
));
