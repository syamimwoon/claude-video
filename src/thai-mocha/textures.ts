// Pixel-art textures drawn on canvases (no image files, nothing from any game).
import * as THREE from "three";
import { C, Member } from "./team";

const G = 16; // 16x16 pixel grid
const S = 8; // canvas pixels per grid pixel

function canvas(w = G * S, h = G * S) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function tex(c: HTMLCanvasElement, nearest = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (nearest) {
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
  }
  t.needsUpdate = true;
  return t;
}

function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return "#" + c.getHexString();
}

function grid(fill: string) {
  const c = canvas();
  const g = c.getContext("2d")!;
  g.fillStyle = fill;
  g.fillRect(0, 0, c.width, c.height);
  const p = (x: number, y: number, w: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(x * S, y * S, w * S, h * S);
  };
  return { c, g, p };
}

// ---------- people ----------
export function faceTexture(m: Member, sparkle = false) {
  const { c, p } = grid(m.skin);
  const hair = m.hairColor;
  if (m.hair === "hijab") {
    // grey cloth around an oval face
    p(0, 0, 16, 3, hair);
    p(0, 0, 3, 16, hair);
    p(13, 0, 3, 16, hair);
    p(0, 14, 16, 2, hair);
    p(3, 3, 1, 1, hair);
    p(12, 3, 1, 1, hair);
    p(3, 13, 2, 1, hair);
    p(11, 13, 2, 1, hair);
    p(0, 2, 16, 1, shade(hair, 0.85));
  } else if (m.hair === "short") {
    p(0, 0, 16, 3, hair);
    p(0, 3, 2, 3, hair);
    p(14, 3, 2, 3, hair);
  } else if (m.hair === "messy") {
    p(0, 0, 16, 3, hair);
    p(1, 3, 3, 2, hair);
    p(6, 3, 2, 1, hair);
    p(10, 3, 3, 2, hair);
    p(0, 3, 1, 5, hair);
    p(15, 3, 1, 5, hair);
  } else if (m.hair === "bob") {
    p(0, 0, 16, 3, hair);
    p(2, 3, 5, 2, hair);
    p(9, 3, 4, 1, hair);
    p(0, 3, 2, 12, hair);
    p(14, 3, 2, 12, hair);
    p(2, 13, 1, 2, hair);
    p(13, 13, 1, 2, hair);
  } else if (m.hair === "long") {
    p(0, 0, 16, 3, hair);
    p(0, 3, 3, 13, hair);
    p(13, 3, 3, 13, hair);
    p(3, 3, 3, 1, hair);
  }
  // eyes
  const eye = sparkle ? C.accent : "#1a1420";
  p(4, 7, 2, 2, eye);
  p(10, 7, 2, 2, eye);
  if (sparkle) {
    p(4, 6, 2, 1, "#fff6c2");
    p(10, 6, 2, 1, "#fff6c2");
    p(3, 7, 1, 1, "#fff6c2");
    p(12, 7, 1, 1, "#fff6c2");
  } else {
    p(4, 7, 1, 1, "#ffffff");
    p(10, 7, 1, 1, "#ffffff");
  }
  if (m.glasses) {
    const f = "#2a2530";
    p(3, 6, 4, 1, f);
    p(3, 9, 4, 1, f);
    p(3, 6, 1, 4, f);
    p(6, 6, 1, 4, f);
    p(9, 6, 4, 1, f);
    p(9, 9, 4, 1, f);
    p(9, 6, 1, 4, f);
    p(12, 6, 1, 4, f);
    p(7, 7, 2, 1, f);
  }
  // cheeks + big smile
  p(3, 10, 2, 1, shade(m.skin, 0.88));
  p(11, 10, 2, 1, shade(m.skin, 0.88));
  p(5, 11, 6, 1, "#5a1f22");
  p(6, 12, 4, 1, "#5a1f22");
  p(6, 11, 4, 1, "#ffffff");
  return tex(c);
}

export function headSideTexture(m: Member, back = false) {
  const { c, p } = grid(m.skin);
  const hair = m.hairColor;
  if (m.hair === "hijab") {
    p(0, 0, 16, 16, hair);
    p(0, 4, 16, 1, shade(hair, 0.88));
    return tex(c);
  }
  const depth = back ? 16 : m.hair === "long" || m.hair === "bob" ? 13 : 6;
  p(0, 0, 16, back ? (m.hair === "long" || m.hair === "bob" ? 16 : 11) : 4, hair);
  if (!back) {
    p(0, 4, 16 - 6, depth - 4, hair);
    p(10, 4, 1, 3, shade(m.skin, 0.85)); // ear
  }
  return tex(c);
}

export function hairTopTexture(m: Member) {
  const { c, p } = grid(m.hairColor);
  p(3, 4, 4, 1, shade(m.hairColor, 1.4));
  p(9, 9, 3, 1, shade(m.hairColor, 1.4));
  return tex(c);
}

export function shirtFrontTexture() {
  const { c, p } = grid(C.shirt);
  p(0, 0, 2, 16, C.trim);
  p(14, 0, 2, 16, C.trim);
  // lanyard V and card
  for (let i = 0; i < 5; i++) {
    p(4 + i, i * 1.4, 1, 2, C.lanyard);
    p(11 - i, i * 1.4, 1, 2, C.lanyard);
  }
  p(6, 7, 4, 3, "#f4f4f4");
  p(6, 7, 4, 1, C.trim);
  p(10, 3, 3, 1, "#9a9aa5"); // logo
  return tex(c);
}

export function shirtSideTexture() {
  const { c, p } = grid(C.shirt);
  p(5, 0, 6, 16, C.trim);
  return tex(c);
}

export function plaidTexture() {
  const { c, p } = grid("#26407a");
  for (let i = 0; i < 16; i += 4) {
    p(i, 0, 1, 16, "#14224a");
    p(0, i, 16, 1, "#14224a");
    p(i + 2, 0, 1, 16, "#3b5fa8");
  }
  return tex(c);
}

// ---------- aliens ----------
export function alienFaceTexture(kind: "smile" | "wink" | "shades") {
  const { c, p } = grid(C.alien);
  const eye = "#0b0b12";
  if (kind === "shades") {
    p(1, 5, 14, 4, eye);
    p(2, 5, 4, 1, "#4b4b66");
    p(10, 5, 4, 1, "#4b4b66");
  } else {
    p(2, 4, 5, 6, eye);
    p(1, 5, 1, 4, eye);
    if (kind === "wink") {
      p(9, 7, 5, 1, eye);
      p(13, 6, 1, 1, eye);
    } else {
      p(9, 4, 5, 6, eye);
      p(14, 5, 1, 4, eye);
      p(10, 5, 2, 2, "#ffffff");
    }
    p(3, 5, 2, 2, "#ffffff");
  }
  p(5, 12, 6, 1, "#4a7a22");
  p(4, 11, 1, 1, "#4a7a22");
  p(11, 11, 1, 1, "#4a7a22");
  p(1, 1, 3, 1, shade(C.alien, 1.15));
  return tex(c);
}

export function plainTexture(col: string, spots?: string) {
  const { c, p } = grid(col);
  if (spots) {
    p(3, 3, 2, 2, spots);
    p(10, 8, 3, 2, spots);
    p(6, 12, 2, 1, spots);
  }
  return tex(c);
}

// ---------- props ----------
export function cupLabelTexture() {
  const c = canvas(256, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = "#6b3a1e";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#8a5230";
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 6);
  g.fillStyle = "#fff8ec";
  g.textAlign = "center";
  g.font = "italic 900 64px Inter";
  g.fillText("Thai", 128, 112);
  g.fillText("Mocha", 128, 176);
  return tex(c, false);
}

export function signTexture() {
  const c = canvas(1024, 384);
  const g = c.getContext("2d")!;
  g.fillStyle = "#1a0d14";
  g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = "#ff8a2a";
  g.lineWidth = 10;
  g.shadowColor = "#ff9a3a";
  g.shadowBlur = 30;
  g.strokeRect(24, 24, 976, 336);
  g.fillStyle = "#ffd38a";
  g.textAlign = "center";
  g.font = "italic 900 150px Inter";
  g.shadowBlur = 40;
  g.fillText("Thai", 470, 175);
  g.fillText("Mocha", 470, 320);
  // leaf
  g.fillStyle = "#ffd38a";
  g.beginPath();
  g.ellipse(840, 110, 40, 70, 0.7, 0, Math.PI * 2);
  g.fill();
  return tex(c, false);
}

export function planetTexture() {
  const c = canvas(512, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = "#1f4fae";
  g.fillRect(0, 0, 512, 256);
  let s = 7;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = r() > 0.5 ? "#e9f1ff" : "#5f8fe0";
    const x = Math.floor(r() * 32) * 16, y = Math.floor(r() * 16) * 16;
    g.fillRect(x, y, 16 * (1 + Math.floor(r() * 4)), 16 * (1 + Math.floor(r() * 2)));
  }
  return tex(c);
}

export function nebulaTexture() {
  const c = canvas(512, 1024);
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, "#07051a");
  gr.addColorStop(0.45, "#241048");
  gr.addColorStop(0.7, "#3a1a6a");
  gr.addColorStop(1, "#120a2c");
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 1024);
  const blob = (x: number, y: number, rad: number, col: string) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, col);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 512, 1024);
  };
  blob(140, 380, 260, "rgba(150,70,220,0.45)");
  blob(400, 560, 240, "rgba(60,120,255,0.35)");
  blob(260, 200, 200, "rgba(255,90,200,0.18)");
  return tex(c, false);
}
