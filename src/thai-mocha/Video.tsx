import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Scene } from "./Scene";
import { C } from "./team";
import { BEAT, back, eOut, seg } from "./timeline";

const FONT = "Inter, 'Noto Color Emoji', sans-serif";
const outline = "0 6px 0 #000, 4px 0 0 #000, -4px 0 0 #000, 0 -4px 0 #000, 4px 6px 0 #000, -4px 6px 0 #000, 8px 12px 0 rgba(0,0,0,.45)";

// lyric captions: each word pops in on its frame. Inside the 9:16 safe zone (top 250, bottom 400 px).
type Word = { t: string; at: number; hot?: boolean };
type Line = { a: number; b: number; words: Word[] };
const LINES: Line[] = [
  { a: 12, b: 118, words: [{ t: "IN", at: 12 }, { t: "THIS", at: 18 }, { t: "TOWN,", at: 24 }] },
  { a: 60, b: 118, words: [{ t: "SEMUA", at: 60 }, { t: "DAH", at: 68 }, { t: "LENA…", at: 76 }] },
  { a: 132, b: 210, words: [{ t: "HUSH", at: 132, hot: true }, { t: "HUSH", at: 156, hot: true }, { t: "HUSH 🤫", at: 180, hot: true }] },
  { a: 216, b: 330, words: [{ t: "TAPI", at: 216 }, { t: "THAI", at: 224, hot: true }, { t: "MOCHA", at: 230, hot: true }] },
  { a: 262, b: 330, words: [{ t: "TAK", at: 262 }, { t: "PERNAH", at: 270 }, { t: "REDA!", at: 280 }] },
  { a: 336, b: 390, words: [{ t: "ENAM KAWAN,", at: 336 }, { t: "SATU ROKET,", at: 352 }, { t: "SATU MISI!", at: 368, hot: true }] },
  { a: 454, b: 522, words: [{ t: "FLIGHT", at: 456 }, { t: "TO", at: 466 }, { t: "VICTORY!", at: 474, hot: true }, { t: "🚀", at: 486 }] },
];

const Pop: React.FC<{ f: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, at, children, style }) => {
  const t = seg(f, at, at + 9);
  if (t <= 0) return null;
  const s = 0.4 + 0.6 * back(t);
  return <span style={{ display: "inline-block", transform: `scale(${s}) translateY(${(1 - eOut(t)) * 30}px)`, opacity: Math.min(1, t * 3), margin: "0 14px", ...style }}>{children}</span>;
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const live = LINES.filter((l) => f >= l.a && f < l.b);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1170 }}>
      {live.map((l, k) => {
        const out = seg(f, l.b - 6, l.b);
        return (
          <div key={k} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#fff", textShadow: outline, textAlign: "center", lineHeight: 1.18, width: 980, opacity: 1 - out, transform: `translateY(${out * 20}px)` }}>
            {l.words.map((w, j) => (
              <Pop key={j} f={f} at={w.at} style={w.hot ? { color: C.accent } : undefined}>
                {w.t}
              </Pop>
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Countdown: React.FC<{ f: number }> = ({ f }) => {
  const n = f >= 432 ? "1" : f >= 412 ? "2" : f >= 392 ? "3" : null;
  if (!n || f >= BEAT.launch) return null;
  const at = n === "3" ? 392 : n === "2" ? 412 : 432;
  const t = seg(f, at, at + 14);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 500 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 420, color: n === "1" ? C.accent : "#fff", textShadow: outline, transform: `scale(${1.6 - 0.6 * eOut(t)})`, opacity: 1 - seg(f, at + 14, at + 20) * 0.6 }}>{n}</div>
    </AbsoluteFill>
  );
};

const Zzz: React.FC<{ f: number }> = ({ f }) => {
  if (f >= BEAT.hush) return null;
  const z = (x: number, y: number, d: number) => {
    const p = ((f + d) % 60) / 60;
    return <div key={x + d} style={{ position: "absolute", left: x + p * 40, top: y - p * 120, fontFamily: FONT, fontWeight: 900, fontSize: 54 + p * 30, color: "#cfc8ff", opacity: Math.sin(p * Math.PI) * 0.9, textShadow: outline }}>z</div>;
  };
  return <AbsoluteFill>{[z(90, 860, 0), z(140, 820, 30), z(880, 880, 15), z(930, 840, 45)]}</AbsoluteFill>;
};

const Finale: React.FC<{ f: number }> = ({ f }) => {
  if (f < BEAT.finale + 30) return null;
  const a = BEAT.finale + 30;
  return (
    <AbsoluteFill style={{ alignItems: "center", fontFamily: FONT, fontWeight: 900, textAlign: "center" }}>
      <div style={{ marginTop: 270, fontSize: 150, lineHeight: 1, color: C.accent, textShadow: outline, letterSpacing: 4 }}>
        <Pop f={f} at={a}>THAI</Pop>
        <Pop f={f} at={a + 4}>MOCHA</Pop>
      </div>
      <div style={{ marginTop: 18, fontSize: 64, color: "#fff", textShadow: outline }}>
        <Pop f={f} at={a + 10}>FLIGHT TO VICTORY 🚀</Pop>
      </div>
      <div style={{ position: "absolute", top: 1330, fontSize: 84, color: "#fff", textShadow: outline }}>
        <Pop f={f} at={a + 16}>hush hush hush 🤫</Pop>
      </div>
    </AbsoluteFill>
  );
};

export const ThaiMocha: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const flash = f >= 512 && f < 545 ? (f < BEAT.finale ? seg(f, 512, BEAT.finale) : 1 - seg(f, BEAT.finale, 545)) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.night }}>
      <ThreeCanvas width={width} height={height} flat camera={{ fov: 62, near: 0.1, far: 400, position: [0, 4, 14] }}>
        <Scene f={f} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(5,2,20,.55) 100%)" }} />
      <Zzz f={f} />
      <Captions f={f} />
      <Countdown f={f} />
      <Finale f={f} />
      {flash > 0 && <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
