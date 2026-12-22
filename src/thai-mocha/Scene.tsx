import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Alien, Avatar } from "./chars";
import { TEAM, C } from "./team";
import * as T from "./textures";
import { BEAT, avatarState, cameraAt, rocketState, seg, lerp, PYR, eOut, back } from "./timeline";

// seeded random
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const CameraRig: React.FC<{ f: number }> = ({ f }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { pos, look } = cameraAt(f);
  cam.position.set(pos[0], pos[1], pos[2]);
  cam.lookAt(look[0], look[1], look[2]);
  cam.updateProjectionMatrix();
  return null;
};

const Ground: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const W = 70, D = 56, X0 = -35, Z0 = -42;
  useLayoutEffect(() => {
    const m = ref.current!;
    const r = rng(42);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    let k = 0;
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        const wx = X0 + x + 0.5, wz = Z0 + z + 0.5;
        const flat = Math.abs(wx) < 13 && wz > -11;
        let h = 1;
        if (!flat) {
          const n = Math.sin(wx * 0.35) * Math.cos(wz * 0.3) + Math.sin(wx * 0.11 + wz * 0.17);
          h = 1 + Math.max(0, Math.round(n * 1.6 + r() * 0.8));
          if (wz < -24) h += Math.round(r() * 2 + Math.max(0, (-24 - wz) * 0.25));
        } else if (r() < 0.03 && Math.abs(wx) > 4) h = 2;
        o.position.set(wx, h / 2 - 1, wz);
        o.scale.set(1, h, 1);
        o.updateMatrix();
        m.setMatrixAt(k, o.matrix);
        const g = 0.36 + r() * 0.1;
        col.setRGB(g * 1.02, g * 0.98, g * 1.12);
        m.setColorAt(k, col);
        k++;
      }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, W * D]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.95} />
    </instancedMesh>
  );
};

const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const r = rng(7);
    const p: number[] = [];
    for (let i = 0; i < 900; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(r() * 0.95);
      const R = 85;
      p.push(R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph) - 5, R * Math.sin(ph) * Math.sin(th));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#ffffff" size={3} sizeAttenuation={false} />
    </points>
  );
};

const Sky: React.FC<{ f: number }> = ({ f }) => {
  const neb = useMemo(() => T.nebulaTexture(), []);
  const planet = useMemo(() => T.planetTexture(), []);
  return (
    <>
      <mesh position={[0, 30, -92]}>
        <planeGeometry args={[240, 200]} />
        <meshBasicMaterial map={neb} depthWrite={false} />
      </mesh>
      <Stars />
      <group position={[15, 21, -56]}>
        <mesh rotation={[0.3, f * 0.002, 0.2]}>
          <sphereGeometry args={[13, 14, 10]} />
          <meshStandardMaterial map={planet} flatShading emissive="#0b2a66" emissiveIntensity={0.6} />
        </mesh>
        <mesh>
          <sphereGeometry args={[14, 24, 16]} />
          <meshBasicMaterial color="#5fb0ff" transparent opacity={0.12} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
    </>
  );
};

const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; e?: string; basic?: boolean; m?: number }> = ({ p, s, c, e, basic, m = 0.2 }) => (
  <mesh position={p}>
    <boxGeometry args={s} />
    {basic ? <meshBasicMaterial color={c} /> : <meshStandardMaterial color={c} emissive={e ?? "#000"} metalness={m} roughness={0.5} />}
  </mesh>
);

// cafe with a real doorway the team walks out of
const Cafe: React.FC<{ f: number }> = ({ f }) => {
  const sign = useMemo(() => T.signTexture(), []);
  const flick = f < 20 ? (f % 6 < 3 ? 0.4 : 1) : 1; // neon flickers on
  const wall = "#8c86a6";
  return (
    <group>
      <Box p={[-6, 3, -6]} s={[8, 6, 5.2]} c={wall} />
      <Box p={[-6, 6.2, -5.3]} s={[8.4, 0.4, 6.6]} c="#6c6688" m={0.5} />
      {/* front wall with door gap x -7..-5, height 3.2 */}
      <Box p={[-8.5, 3, -2.3]} s={[3, 6, 0.6]} c={wall} />
      <Box p={[-3.5, 3, -2.3]} s={[3, 6, 0.6]} c={wall} />
      <Box p={[-6, 4.6, -2.3]} s={[2, 2.8, 0.6]} c={wall} />
      {/* warm interior behind the door */}
      <Box p={[-6, 1.6, -3.35]} s={[2, 3.2, 0.1]} c="#ffb35c" basic />
      <Box p={[-7.05, 1.6, -3]} s={[0.1, 3.2, 1.2]} c="#c97a3a" basic />
      <Box p={[-4.95, 1.6, -3]} s={[0.1, 3.2, 1.2]} c="#c97a3a" basic />
      {/* windows */}
      <Box p={[-8.6, 1.8, -1.98]} s={[1.8, 1.4, 0.05]} c="#ffc070" basic />
      <Box p={[-3.4, 1.8, -1.98]} s={[1.8, 1.4, 0.05]} c="#ffc070" basic />
      {/* neon trims */}
      <Box p={[-6, 6.45, -1.98]} s={[8.4, 0.12, 0.08]} c="#5ee6ff" basic />
      <Box p={[-6, 0.1, -1.97]} s={[8, 0.1, 0.08]} c="#5ee6ff" basic />
      <mesh position={[-6, 4.55, -1.96]}>
        <planeGeometry args={[4.6, 1.75]} />
        <meshBasicMaterial map={sign} color={new THREE.Color(flick, flick, flick)} />
      </mesh>
      <pointLight position={[-6, 4.2, 0.5]} color={C.neon} intensity={45 * flick} distance={16} decay={2} />
      <pointLight position={[-6, 1.5, -1]} color="#ffb35c" intensity={18} distance={7} decay={2} />
    </group>
  );
};

const House: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 1.4, 0]} s={[3, 2.8, 3]} c="#5f5a7c" />
    <Box p={[0, 3, 0]} s={[3.4, 0.4, 3.4]} c="#48436a" />
    <Box p={[0, 3.6, 0]} s={[1.6, 0.8, 1.6]} c="#3f3a60" />
    <Box p={[0, 1.6, 1.52]} s={[1, 0.8, 0.05]} c="#1b2140" />
    <Box p={[0, 0.7, 1.52]} s={[0.8, 1.4, 0.05]} c="#2b2846" />
  </group>
);

const Crate: React.FC<{ p: [number, number, number]; r?: number }> = ({ p, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box p={[0, 0.55, 0]} s={[1.6, 1.1, 1.1]} c="#3a3a4c" m={0.5} />
    <Box p={[0, 0.75, 0.56]} s={[1.1, 0.14, 0.02]} c="#59e3ff" basic />
    <Box p={[0, 0.4, 0.56]} s={[0.5, 0.1, 0.02]} c="#59e3ff" basic />
  </group>
);

const Rocket: React.FC<{ f: number }> = ({ f }) => {
  const r = rocketState(f);
  const fl = 1 + 0.25 * Math.sin(f * 1.9) + 0.15 * Math.sin(f * 3.7);
  const white = "#eef0f6";
  if (f >= BEAT.finale) return null;
  const smoke = seg(f, 446, BEAT.finale);
  return (
    <group position={[7, 0, -2]}>
      <group position={[0, r.y, 0]} scale={[1 / Math.sqrt(r.sy), r.sy, 1 / Math.sqrt(r.sy)]}>
        <Box p={[0, 3.4, 0]} s={[1.7, 6, 1.7]} c={white} m={0.3} />
        <Box p={[0, 1.3, 0]} s={[1.76, 0.36, 1.76]} c={C.trim} />
        <Box p={[0, 5.0, 0]} s={[1.76, 0.36, 1.76]} c={C.trim} />
        <Box p={[0, 5.9, 0]} s={[1.76, 0.2, 1.76]} c="#17171c" />
        <Box p={[0, 6.7, 0]} s={[1.3, 0.6, 1.3]} c={C.trim} />
        <Box p={[0, 7.25, 0]} s={[0.9, 0.5, 0.9]} c={C.trim} />
        <Box p={[0, 7.7, 0]} s={[0.45, 0.45, 0.45]} c={C.lanyard} />
        <Box p={[0, 4.1, 0.86]} s={[0.7, 0.7, 0.05]} c="#6fd8ff" basic />
        <Box p={[0, 2.3, 0.86]} s={[0.9, 1.2, 0.05]} c="#26263a" />
        {[0, 1, 2, 3].map((k) => (
          <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
            <Box p={[0, 0.9, 1.05]} s={[0.3, 1.6, 0.8]} c={C.trim} />
          </group>
        ))}
        {r.flame && (
          <group position={[0, 0.3, 0]} scale={[1, fl * (f < BEAT.launch ? 0.4 : 1), 1]}>
            <mesh position={[0, -1.1, 0]} rotation={[Math.PI, Math.PI / 4, 0]}>
              <coneGeometry args={[0.9, 2.4, 4]} />
              <meshBasicMaterial color="#ff8a1f" />
            </mesh>
            <mesh position={[0, -0.8, 0]} rotation={[Math.PI, Math.PI / 4, 0]}>
              <coneGeometry args={[0.5, 1.5, 4]} />
              <meshBasicMaterial color="#fff2a8" />
            </mesh>
            <pointLight position={[0, -1.2, 0.8]} color="#ff9a3a" intensity={80} distance={18} decay={2} />
          </group>
        )}
      </group>
      {smoke > 0 &&
        Array.from({ length: 16 }).map((_, k) => {
          const a = (k / 16) * Math.PI * 2;
          const d = 0.8 + smoke * (3 + (k % 3));
          const s = 0.6 + smoke * 1.6;
          return (
            <mesh key={k} position={[Math.cos(a) * d, 0.3 + smoke * (k % 4) * 0.4, Math.sin(a) * d]} scale={s}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#d9d6e6" transparent opacity={0.85 * (1 - smoke)} />
            </mesh>
          );
        })}
    </group>
  );
};

const Ufo: React.FC<{ p: [number, number, number]; f: number; s?: number }> = ({ p, f, s = 1 }) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.09) * 0.25, p[2]]} rotation={[0.12, f * 0.04, 0]} scale={s}>
    <mesh>
      <cylinderGeometry args={[1.9, 2.3, 0.4, 16]} />
      <meshStandardMaterial color="#c9ccd8" metalness={0.5} roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.3, 0]}>
      <cylinderGeometry args={[1.0, 0.7, 0.3, 16]} />
      <meshBasicMaterial color="#59e3ff" />
    </mesh>
    {Array.from({ length: 10 }).map((_, k) => (
      <mesh key={k} position={[Math.cos((k / 10) * Math.PI * 2) * 2.1, 0, Math.sin((k / 10) * Math.PI * 2) * 2.1]}>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshBasicMaterial color={k % 2 ? "#ff6be0" : "#59e3ff"} />
      </mesh>
    ))}
    <mesh position={[0, 0.25, 0]}>
      <sphereGeometry args={[1.05, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#9fe8ff" transparent opacity={0.35} roughness={0.1} />
    </mesh>
    <mesh position={[0, 0.6, 0]}>
      <boxGeometry args={[0.6, 0.55, 0.55]} />
      <meshStandardMaterial color={C.alien} />
    </mesh>
  </group>
);

export const Scene: React.FC<{ f: number }> = ({ f }) => {
  const finale = f >= BEAT.finale;
  const awake = f >= BEAT.mocha;
  const sparkle = Math.max(0, Math.sin(seg(f, 296, 336) * Math.PI));
  const rocket = rocketState(f);
  // UFO: chases the rocket in beat 5, hovers top-left in the finale like the photo
  let ufo: [number, number, number] | null = null;
  if (f >= BEAT.launch && f < BEAT.finale) {
    const t = eOut(seg(f, BEAT.launch + 10, BEAT.finale));
    ufo = [lerp(-8, 3.4, t), lerp(14, 6 + rocket.y * 0.95, t), lerp(-10, -3, t)];
  } else if (finale) ufo = [-1.7, 8.1, -3.2];
  const finalPop = back(seg(f, BEAT.finale + 30, BEAT.finale + 42));

  return (
    <>
      <CameraRig f={f} />
      <color attach="background" args={[C.night]} />
      <ambientLight color="#7a6ab8" intensity={0.55} />
      <hemisphereLight args={["#9b8cff", "#2a2440", 0.6]} />
      <directionalLight position={[-6, 12, 9]} color="#fff1e0" intensity={1.8} />
      <directionalLight position={[7, 8, -10]} color="#59d0ff" intensity={1.2} />
      {sparkle > 0 && <pointLight position={[0, 3, 4]} color={C.accent} intensity={30 * sparkle} distance={12} decay={2} />}
      <Sky f={f} />
      <Ground />
      <Cafe f={f} />
      <House p={[-15, 0, -6]} />
      <House p={[-12, 0, -11]} />
      <House p={[12.5, 0, -7]} />
      <House p={[16, 0, -12]} />
      <Crate p={[-10.5, 0, 0.6]} r={0.3} />
      <Crate p={[3.4, 0, -6]} />
      <Crate p={[11.5, 0, -0.5]} r={-0.4} />
      <Rocket f={f} />
      {ufo && <Ufo p={ufo} f={f} />}

      {/* sleeping aliens by the houses (beat 1-2) */}
      {!awake && (
        <>
          <Alien kind="wink" position={[-12.5, 0, -2.6]} rotY={0.4} headTilt={0.35 + Math.sin(f * 0.08) * 0.04} cup={0} pose={{ crouch: true, armL: { z: 0.2 }, armR: { z: -0.2 } }} />
          <Alien kind="wink" position={[12, 0, -3.2]} rotY={-0.5} headTilt={-0.35 + Math.sin(f * 0.08 + 1) * 0.04} cup={0} pose={{ crouch: true, armL: { z: 0.2 }, armR: { z: -0.2 } }} />
        </>
      )}

      {/* beat 3: aliens hand out Thai Mocha */}
      {awake && !finale && f < BEAT.launch && (
        <>
          <Alien kind="shades" position={[-3.7, 0, 0.3]} rotY={0.5} pose={{ armR: { x: lerp(-0.4, -1.2, eOut(seg(f, 225, 240))) }, armL: { z: 0.15 } }} />
          <Alien kind="smile" position={[3.7, 0, 0.3]} rotY={-0.5} pose={{ armR: { x: lerp(-0.4, -1.2, eOut(seg(f, 230, 245))) }, armL: { z: 0.15 } }} />
        </>
      )}

      {/* finale: pedestal steps + aliens around the pyramid, as in the team photo */}
      {finale && (
        <>
          {PYR.map((p, k) =>
            p.pos[1] > 0 ? <Box key={k} p={[p.pos[0], p.pos[1] / 2, p.pos[2]]} s={[k === 3 ? 1.6 : 1.1, p.pos[1], 0.9]} c="#55506e" /> : null
          )}
          <Alien kind="smile" position={[-2.7, 0, 2.0]} rotY={0.35} cup={finalPop} pose={{ crouch: true, peace: true, armL: { z: 2.7, x: -0.3 }, armR: { x: -1.0 } }} />
          <Alien kind="wink" position={[2.75, 0, 2.0]} rotY={-0.35} cup={finalPop} pose={{ crouch: true, armR: { x: -1.0 }, armL: { z: 0.2 } }} />
          <Alien kind="smile" position={[-3.1, 0, -0.4]} rotY={0.4} cup={finalPop} pose={{ armR: { x: -1.1 }, armL: { z: 0.3 } }} />
          <Alien kind="shades" position={[3.1, 0, -0.2]} rotY={-0.4} cup={finalPop} pose={{ armR: { x: -1.3, z: -0.4 }, armL: { z: 0.2 } }} />
        </>
      )}

      {TEAM.map((m, i) => {
        const s = avatarState(i, f);
        if (!s.visible || s.scale <= 0.01) return null;
        return <Avatar key={m.id} m={m} pose={s.pose} sparkle={s.sparkle} cup={s.cup} position={s.pos} rotY={s.rotY} squash={s.squash} scale={s.scale} />;
      })}
    </>
  );
};
