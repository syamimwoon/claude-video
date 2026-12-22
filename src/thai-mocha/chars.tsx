import React, { useMemo } from "react";
import * as THREE from "three";
import { C, Member } from "./team";
import * as T from "./textures";

export type Limb = { x?: number; z?: number };
export type Pose = { armL?: Limb; armR?: Limb; legL?: number; legR?: number; crouch?: boolean; tilt?: number; peace?: boolean };

const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });

function Shadow({ r = 0.6 }: { r?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <circleGeometry args={[r, 16]} />
      <meshBasicMaterial color="#000" transparent opacity={0.35} depthWrite={false} />
    </mesh>
  );
}

// ---------- Thai Mocha cup ----------
export const Cup: React.FC<{ s?: number }> = ({ s = 1 }) => {
  const label = useMemo(() => T.cupLabelTexture(), []);
  if (s <= 0.001) return null;
  return (
    <group scale={s}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.19, 0.15, 0.46, 12]} />
        <meshStandardMaterial map={label} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 12]} />
        <meshStandardMaterial color="#f1e3cc" />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.45} roughness={0.2} />
      </mesh>
      <mesh position={[0.05, 0.72, 0]} rotation={[0, 0, -0.15]}>
        <boxGeometry args={[0.04, 0.5, 0.04]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  );
};

// cup held in the hand of an arm, kept roughly upright
function HandCup({ arm, s }: { arm: Limb; s: number }) {
  return (
    <group position={[0, -1.02, 0.12]} rotation={[-(arm.x ?? 0), 0, -(arm.z ?? 0)]}>
      <group position={[0, -0.2, 0]}>
        <Cup s={s} />
      </group>
    </group>
  );
}

// ---------- team avatar ----------
type AvatarProps = {
  m: Member;
  pose?: Pose;
  sparkle?: boolean;
  cup?: number;
  position?: [number, number, number];
  rotY?: number;
  squash?: number;
  scale?: number;
};

export const Avatar: React.FC<AvatarProps> = ({ m, pose = {}, sparkle = false, cup = 0, position = [0, 0, 0], rotY = 0, squash = 1, scale = 1 }) => {
  const mats = useMemo(() => {
    const side = std({ map: T.headSideTexture(m) });
    const back = std({ map: T.headSideTexture(m, true) });
    const top = std({ map: m.hair === "hijab" ? T.plainTexture(m.hairColor) : T.hairTopTexture(m) });
    const bottom = std({ color: m.skin });
    const face = std({ map: T.faceTexture(m) });
    const faceS = std({ map: T.faceTexture(m, true), emissive: new THREE.Color("#3a2a00") });
    const shirtF = std({ map: T.shirtFrontTexture() });
    const shirtS = std({ map: T.shirtSideTexture() });
    const shirt = std({ color: C.shirt });
    const sleeve = m.sleeves === "plaid" ? std({ map: T.plaidTexture() }) : std({ color: C.shirt });
    return {
      head: [side, side, top, bottom, face, back],
      headS: [side, side, top, bottom, faceS, back],
      torso: [shirtS, shirtS, shirt, shirt, shirtF, shirt],
      sleeve,
      trim: std({ color: C.trim }),
      skin: std({ color: m.skin }),
      pants: std({ color: m.pants }),
      shoes: std({ color: m.shoes }),
      stripe: std({ color: m.shoeStripe ?? m.shoes }),
      hair: std({ color: m.hairColor }),
      watch: std({ color: "#1c1c22" }),
    };
  }, [m]);

  const armL = pose.armL ?? {};
  const armR = pose.armR ?? {};
  const crouch = pose.crouch;
  const hipY = crouch ? 0.32 : 1;
  const legRot = crouch ? -1.45 : 0;
  const sleeveLen = m.sleeves === "short" ? 0.36 : 0.86;

  const arm = (side: 1 | -1, a: Limb, withCup: boolean) => (
    <group position={[side * 0.725, hipY + 1, 0]} rotation={[a.x ?? 0, 0, a.z ?? 0]}>
      <mesh position={[0, -sleeveLen / 2, 0]} material={mats.sleeve}>
        <boxGeometry args={[0.46, sleeveLen, 0.46]} />
      </mesh>
      {m.sleeves === "short" && (
        <mesh position={[0, -sleeveLen + 0.03, 0]} material={mats.trim}>
          <boxGeometry args={[0.48, 0.06, 0.48]} />
        </mesh>
      )}
      <mesh position={[0, -sleeveLen - (1 - sleeveLen) / 2, 0]} material={mats.skin}>
        <boxGeometry args={[0.44, 1 - sleeveLen, 0.44]} />
      </mesh>
      {m.watch && side === 1 && (
        <mesh position={[0, -0.82, 0]} material={mats.watch}>
          <boxGeometry args={[0.47, 0.08, 0.47]} />
        </mesh>
      )}
      {pose.peace && side === 1 && (
        <>
          <mesh position={[-0.08, -1.12, 0]} rotation={[0, 0, 0.2]} material={mats.skin}>
            <boxGeometry args={[0.1, 0.3, 0.1]} />
          </mesh>
          <mesh position={[0.09, -1.12, 0]} rotation={[0, 0, -0.2]} material={mats.skin}>
            <boxGeometry args={[0.1, 0.3, 0.1]} />
          </mesh>
        </>
      )}
      {withCup && <HandCup arm={a} s={cup} />}
    </group>
  );

  const leg = (side: 1 | -1, r: number) => (
    <group position={[side * 0.25, hipY, 0]} rotation={[r + legRot, 0, 0]}>
      <mesh position={[0, -0.42, 0]} material={mats.pants}>
        <boxGeometry args={[0.49, 0.84, 0.49]} />
      </mesh>
      <mesh position={[0, -0.9, 0.04]} material={mats.shoes}>
        <boxGeometry args={[0.5, 0.2, 0.58]} />
      </mesh>
      {m.shoeStripe && (
        <mesh position={[0, -0.9, 0.04]} material={mats.stripe}>
          <boxGeometry args={[0.52, 0.06, 0.4]} />
        </mesh>
      )}
    </group>
  );

  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[scale * (2 - squash) ** 0.5, scale * squash, scale * (2 - squash) ** 0.5]}>
      <Shadow />
      {leg(1, pose.legL ?? 0)}
      {leg(-1, pose.legR ?? 0)}
      <group position={[0, hipY, 0]} rotation={[0, 0, pose.tilt ?? 0]}>
        <group position={[0, -hipY, 0]}>
          <mesh position={[0, hipY + 0.5, 0]} material={mats.torso}>
            <boxGeometry args={[1, 1, 0.5]} />
          </mesh>
          <mesh position={[0, hipY + 1.46, 0]} material={sparkle ? mats.headS : mats.head}>
            <boxGeometry args={[0.92, 0.92, 0.92]} />
          </mesh>
          {(m.hair === "long" || m.hair === "bob") && (
            <mesh position={[0, hipY + (m.hair === "long" ? 0.78 : 1.02), -0.33]} material={mats.hair}>
              <boxGeometry args={[0.96, m.hair === "long" ? 0.9 : 0.4, 0.2]} />
            </mesh>
          )}
          {m.hair === "hijab" && (
            <mesh position={[0, hipY + 0.94, 0]} material={mats.hair}>
              <boxGeometry args={[1.04, 0.22, 0.58]} />
            </mesh>
          )}
          {m.hair === "messy" && (
            <mesh position={[0.12, hipY + 1.96, 0.05]} rotation={[0, 0, 0.3]} material={mats.hair}>
              <boxGeometry args={[0.5, 0.12, 0.6]} />
            </mesh>
          )}
          {arm(1, armL, false)}
          {arm(-1, armR, cup > 0)}
        </group>
      </group>
    </group>
  );
};

// ---------- alien ----------
type AlienProps = {
  kind?: "smile" | "wink" | "shades";
  pose?: Pose;
  cup?: number;
  position?: [number, number, number];
  rotY?: number;
  headTilt?: number;
  squash?: number;
};

export const Alien: React.FC<AlienProps> = ({ kind = "smile", pose = {}, cup = 1, position = [0, 0, 0], rotY = 0, headTilt = 0, squash = 1 }) => {
  const mats = useMemo(() => {
    const skin = std({ color: C.alien });
    const face = std({ map: T.alienFaceTexture(kind) });
    return {
      head: [skin, skin, skin, skin, face, skin],
      skin,
      suit: std({ color: C.suit, metalness: 0.35, roughness: 0.35 }),
      dark: std({ color: "#6d7184", metalness: 0.3, roughness: 0.4 }),
      glow: new THREE.MeshBasicMaterial({ color: "#59e3ff" }),
      badge: std({ color: "#2f66d8", emissive: new THREE.Color("#10265a") }),
    };
  }, [kind]);
  const armL = pose.armL ?? {};
  const armR = pose.armR ?? {};
  const crouch = pose.crouch;
  const hipY = crouch ? 0.28 : 0.72;
  const legRot = crouch ? -1.45 : 0;
  const top = hipY + 0.9;

  const arm = (side: 1 | -1, a: Limb, withCup: boolean) => (
    <group position={[side * 0.62, top - 0.05, 0]} rotation={[a.x ?? 0, 0, a.z ?? 0]}>
      <mesh position={[0, -0.33, 0]} material={mats.suit}>
        <boxGeometry args={[0.36, 0.66, 0.36]} />
      </mesh>
      <mesh position={[0, -0.6, 0]} material={mats.glow}>
        <boxGeometry args={[0.38, 0.05, 0.38]} />
      </mesh>
      <mesh position={[0, -0.76, 0]} material={mats.skin}>
        <boxGeometry args={[0.3, 0.26, 0.3]} />
      </mesh>
      {pose.peace && side === 1 && (
        <>
          <mesh position={[-0.06, -0.98, 0]} rotation={[0, 0, 0.25]} material={mats.skin}>
            <boxGeometry args={[0.08, 0.26, 0.08]} />
          </mesh>
          <mesh position={[0.07, -0.98, 0]} rotation={[0, 0, -0.25]} material={mats.skin}>
            <boxGeometry args={[0.08, 0.26, 0.08]} />
          </mesh>
        </>
      )}
      {withCup && (
        <group position={[0, -0.8, 0.12]} rotation={[-(a.x ?? 0), 0, -(a.z ?? 0)]}>
          <group position={[0, -0.18, 0]}>
            <Cup s={cup * 0.85} />
          </group>
        </group>
      )}
    </group>
  );
  const leg = (side: 1 | -1, r: number) => (
    <group position={[side * 0.22, hipY, 0]} rotation={[r + legRot, 0, 0]}>
      <mesh position={[0, -0.3, 0]} material={mats.suit}>
        <boxGeometry args={[0.4, 0.6, 0.4]} />
      </mesh>
      <mesh position={[0, -0.62, 0.05]} material={mats.dark}>
        <boxGeometry args={[0.44, 0.2, 0.52]} />
      </mesh>
      <mesh position={[0, -0.62, 0.32]} material={mats.glow}>
        <boxGeometry args={[0.3, 0.06, 0.02]} />
      </mesh>
    </group>
  );
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[(2 - squash) ** 0.5, squash, (2 - squash) ** 0.5]}>
      <Shadow r={0.55} />
      {leg(1, pose.legL ?? 0)}
      {leg(-1, pose.legR ?? 0)}
      <mesh position={[0, hipY + 0.45, 0]} material={mats.suit}>
        <boxGeometry args={[0.88, 0.9, 0.56]} />
      </mesh>
      <mesh position={[0.18, hipY + 0.6, 0.29]} material={mats.badge}>
        <boxGeometry args={[0.3, 0.22, 0.03]} />
      </mesh>
      <mesh position={[0, hipY + 0.92, 0]} material={mats.dark}>
        <boxGeometry args={[0.7, 0.1, 0.46]} />
      </mesh>
      <group position={[0, top + 0.05, 0]} rotation={[0, 0, headTilt]}>
        <mesh position={[0, 0.62, 0]} material={mats.head}>
          <boxGeometry args={[1.22, 1.12, 1.08]} />
        </mesh>
        {[1, -1].map((s) => (
          <group key={s} position={[s * 0.3, 1.18, 0]} rotation={[0, 0, -s * 0.35]}>
            <mesh position={[0, 0.25, 0]} material={mats.skin}>
              <boxGeometry args={[0.07, 0.5, 0.07]} />
            </mesh>
            <mesh position={[0, 0.54, 0]} material={mats.skin}>
              <boxGeometry args={[0.16, 0.16, 0.16]} />
            </mesh>
          </group>
        ))}
      </group>
      {arm(1, armL, false)}
      {arm(-1, armR, cup > 0)}
    </group>
  );
};
