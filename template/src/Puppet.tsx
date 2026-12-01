// A puppet in three looks: "clay" (plasticine, 12 poses a second with a little boil), "paper" (flat cut-out with a
// white border) and "cartoon" (toon shading with a dark outline). Units: cm of a tabletop set; feet at y = 0, face to +z.
import React, { useMemo } from "react";
import * as THREE from "three";

export type Look = "clay" | "paper" | "cartoon";
export type PuppetPose = {
  x: number; z: number; rotY?: number; scale?: number;
  mouth?: number;            // 0 closed … 1 wide open (use talking() below)
  armUp?: number;            // 0 down … 1 raised (right arm)
  skin?: string; shirt?: string; legs?: string; hair?: string;
  bun?: boolean;             // hair in a bun (mothers, grandmothers)
};

// ------------------------------------------------------------------ materials
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** bump map with soft lumps and fingerprints: this is what makes it look like plasticine */
let clayBump: THREE.Texture | null = null;
const bump = () => {
  if (clayBump) return clayBump;
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 140; i++) {
    const x = rnd(i) * S, y = rnd(i + 99) * S, r = 4 + rnd(i + 7) * 20, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd(i + 3) > 0.5 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.12)"); gr.addColorStop(1, "rgba(128,128,128,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 8; i++) {   // fingerprints: little concentric arcs
    g.save(); g.translate(rnd(i + 40) * S, rnd(i + 50) * S); g.rotate(rnd(i + 60) * 3);
    for (let k = 1; k < 8; k++) { g.strokeStyle = k % 2 ? "rgba(0,0,0,.12)" : "rgba(255,255,255,.1)"; g.beginPath(); g.ellipse(0, 0, k * 3, k * 2, 0, -2.3, 2.3); g.stroke(); }
    g.restore();
  }
  clayBump = new THREE.CanvasTexture(c); clayBump.wrapS = clayBump.wrapT = THREE.RepeatWrapping; return clayBump;
};
const cache = new Map<string, THREE.Material>();
export const material = (look: Look, color: string): THREE.Material => {
  const k = look + color; const m0 = cache.get(k); if (m0) return m0;
  const m = look === "clay" ? new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, bumpMap: bump(), bumpScale: 1.5, sheen: 0.5, sheenColor: new THREE.Color("#fff4e6") })
    : look === "cartoon" ? new THREE.MeshToonMaterial({ color })
    : new THREE.MeshLambertMaterial({ color });
  cache.set(k, m); return m;
};
const ink = (look: Look) => cache.get("ink" + look) ?? (cache.set("ink" + look, new THREE.MeshBasicMaterial({ color: look === "paper" ? "#fbf6ea" : "#2a1630", side: THREE.BackSide })), cache.get("ink" + look)!);

// ------------------------------------------------------------------ geometry
const sphere = new THREE.SphereGeometry(1, 40, 28);
const caps = new Map<string, THREE.BufferGeometry>();
const capsule = (r: number, l: number) => { const k = r + "|" + l; let g = caps.get(k); if (!g) { g = new THREE.CapsuleGeometry(r, l, 8, 20); caps.set(k, g); } return g; };

/** one part; cartoon and paper get an outline (a slightly bigger copy drawn from the inside) */
const Part: React.FC<{ g: THREE.BufferGeometry; look: Look; color: string; p?: [number, number, number]; s?: [number, number, number] | number; r?: [number, number, number] }> = ({ g, look, color, p, s, r }) => {
  const sc = (typeof s === "number" ? [s, s, s] : s ?? [1, 1, 1]) as [number, number, number];
  const ol = look === "clay" ? 0 : look === "paper" ? 1.08 : 1.05;
  return (<group position={p} rotation={r}>
    <mesh geometry={g} material={material(look, color)} scale={sc} castShadow receiveShadow />
    {ol > 0 && <mesh geometry={g} material={ink(look)} scale={[sc[0] * ol, sc[1] * ol, sc[2] * ol]} />}
  </group>);
};

/** the mouth opens and closes while a word is being said */
export const talking = (frame: number, words: { s: number; e: number; who?: string }[], who: string, fps = 30) => {
  const t = frame / fps, w = words.find((x) => x.who === who && t >= x.s && t < x.e);
  return w ? 0.3 + 0.6 * Math.abs(Math.sin(frame * 0.9)) : 0;
};

export const Puppet: React.FC<{ look: Look; pose: PuppetPose; frame: number }> = ({ look, pose, frame }) => {
  // clay moves "on twos" (12 poses a second) and boils a little between poses; paper wobbles; cartoon is smooth
  const f = look === "clay" ? Math.floor(frame / 2) * 2 : frame;
  const boil = look === "clay" ? (rnd(Math.floor(frame / 2) + pose.x) - 0.5) * 0.5 : 0;
  const sway = Math.sin(f * 0.05 + pose.x) * (look === "paper" ? 0.06 : 0.03);
  const skin = pose.skin ?? "#ffd23a", shirt = pose.shirt ?? "#3fb062", legs = pose.legs ?? "#33415e", hair = pose.hair ?? "#1c1614";
  const flat = look === "paper" ? 0.22 : 1;     // paper cut-outs are thin
  const mouth = pose.mouth ?? 0, arm = pose.armUp ?? 0;
  const R = 21;
  const head = useMemo(() => [0, 98, 0] as [number, number, number], []);
  return (
    <group position={[pose.x + boil, 0, pose.z]} rotation={[0, pose.rotY ?? 0, sway]} scale={[pose.scale ?? 1, pose.scale ?? 1, (pose.scale ?? 1) * flat]}>
      {[-1, 1].map((l) => <Part key={l} g={capsule(6, 28)} look={look} color={legs} p={[l * 6.5, 20, 0]} />)}
      {[-1, 1].map((l) => <Part key={"f" + l} g={sphere} look={look} color="#5a3a22" p={[l * 6.5, 3, 4]} s={[5.5, 3, 8]} />)}
      <Part g={capsule(15, 18)} look={look} color={shirt} p={[0, 60, 0]} s={[1, 1, 0.75]} />
      <Part g={capsule(4.5, 22)} look={look} color={shirt} p={[-18, 60, 0]} r={[0, 0, -0.15]} />
      <group position={[18, 72, 0]} rotation={[0, 0, 0.15 + arm * 2.4]}>
        <Part g={capsule(4.5, 22)} look={look} color={shirt} p={[0, -12, 0]} />
        <Part g={sphere} look={look} color={skin} p={[0, -27, 0]} s={5.5} />
      </group>
      <Part g={sphere} look={look} color={skin} p={[-19, 45, 0]} s={5.5} />
      <Part g={sphere} look={look} color={skin} p={head} s={[R, R * 0.96, R * 0.92]} />
      <Part g={sphere} look={look} color={hair} p={[0, head[1] + 7, -4]} s={[R * 1.02, R * 0.72, R * 0.86]} />
      {pose.bun && <Part g={sphere} look={look} color={hair} p={[0, head[1] + 4, -R]} s={9} />}
      {[-1, 1].map((l) => <Part key={"e" + l} g={sphere} look={look} color="#141014" p={[l * 7, head[1] + 3, R * 0.85]} s={[2.6, 3, 1.4]} />)}
      <Part g={sphere} look={look} color="#5a1616" p={[0, head[1] - 8, R * 0.84]} s={[4.5, 1.2 + 4 * mouth, 1.6]} />
    </group>
  );
};
