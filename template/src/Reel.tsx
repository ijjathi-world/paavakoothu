// The reel: a 3D set (background image from Gemini or a plain wall), two puppets that talk when their voice speaks,
// a camera that is always moving, the voice track and word-by-word Manglish subtitles.
// Change LOOK to "clay", "paper" or "cartoon". Put your Gemini background in public/bg.png (optional).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getStaticFiles } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { Puppet, talking, material, Look } from "./Puppet";
import data from "./words.json";

export const LOOK: Look = "clay";
const words = data.words as { word: string; who: string; s: number; e: number }[];
const hasBg = () => getStaticFiles().some((f) => f.name === "bg.png");

const Camera: React.FC = () => {
  const f = useCurrentFrame(), { durationInFrames } = useVideoConfig(), { camera } = useThree();
  const k = f / durationInFrames, step = LOOK === "clay" ? Math.floor(f / 2) * 2 / durationInFrames : k;
  camera.position.set(Math.sin(step * 3) * 25, 120, 430 - step * 70);   // slow push in with a gentle drift
  camera.lookAt(0, 70, 0);
  return null;
};
const Background: React.FC = () => {
  const tex = useLoader(THREE.TextureLoader, staticFile("bg.png"));
  tex.colorSpace = THREE.SRGBColorSpace;
  return <mesh position={[0, 110, -90]}><planeGeometry args={[330, 220]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>;
};
const Set: React.FC = () => {
  const f = useCurrentFrame();
  return (<>
    <Camera />
    <color attach="background" args={["#e9dcc0"]} />
    <ambientLight intensity={0.5} /><hemisphereLight args={["#fff6e8", "#6a4a30", 0.5]} />
    <directionalLight castShadow position={[-150, 260, 220]} intensity={2} shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-250} shadow-camera-right={250} shadow-camera-top={250} shadow-camera-bottom={-250} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={material(LOOK, "#a0523a")}><planeGeometry args={[600, 400]} /></mesh>
    {hasBg() ? <React.Suspense fallback={null}><Background /></React.Suspense>
      : <mesh position={[0, 110, -90]} material={material(LOOK, "#cfd6a8")} receiveShadow><planeGeometry args={[600, 220]} /></mesh>}
    <Puppet look={LOOK} frame={f} pose={{ x: -40, z: 0, rotY: 0.3, shirt: "#2f67a3", hair: "#1c1614", bun: true, mouth: talking(f, words, "sobhana") }} />
    <Puppet look={LOOK} frame={f} pose={{ x: 40, z: 10, rotY: -0.3, mouth: talking(f, words, "midhun"), armUp: talking(f, words, "midhun") > 0 ? 0.5 : 0 }} />
  </>);
};

/** word-by-word subtitles, low on the screen (above Instagram's buttons) */
const Subtitles: React.FC = () => {
  const t = useCurrentFrame() / 30, w = words.find((x) => t >= x.s && t < x.e + 0.15);
  if (!w) return null;
  return (
    <div style={{ position: "absolute", top: 1380, width: "100%", textAlign: "center", fontFamily: "sans-serif", fontWeight: 900, fontSize: 92,
      color: "#fff", WebkitTextStroke: "10px #1a1014", paintOrder: "stroke" }}>{w.word}</div>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: "#1a1410" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 1, far: 3000, position: [0, 115, 260] }}>
      <Set />
    </ThreeCanvas>
    <Audio src={staticFile("voice.mp3")} />
    <Subtitles />
  </AbsoluteFill>
);
