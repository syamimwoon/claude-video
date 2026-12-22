// The six Thai Mocha members, read from the team photo: only what is visible (hair, glasses, hijab, sleeves).
// Order = place in the final pyramid, top to bottom.
export type Member = {
  id: string;
  skin: string;
  hair: "short" | "messy" | "bob" | "long" | "hijab";
  hairColor: string;
  glasses: boolean;
  sleeves: "short" | "long" | "plaid";
  pants: string;
  shoes: string;
  shoeStripe?: string;
  watch?: boolean;
};

export const TEAM: Member[] = [
  { id: "top", skin: "#a86f4c", hair: "short", hairColor: "#1b1512", glasses: false, sleeves: "plaid", pants: "#1d1f27", shoes: "#2a2a30" },
  { id: "left", skin: "#c99a74", hair: "messy", hairColor: "#141010", glasses: false, sleeves: "long", pants: "#2c3a55", shoes: "#2a2a30" },
  { id: "right", skin: "#8a5a3c", hair: "short", hairColor: "#120e0c", glasses: false, sleeves: "short", pants: "#1d1f27", shoes: "#2a2a30" },
  { id: "middle", skin: "#e2bf9e", hair: "bob", hairColor: "#3a2a20", glasses: true, sleeves: "short", pants: "#33415c", shoes: "#e8e8ec" },
  { id: "hijab", skin: "#e0b896", hair: "hijab", hairColor: "#8d8f96", glasses: true, sleeves: "long", pants: "#1d1f27", shoes: "#2a2a30" },
  { id: "front", skin: "#ecc7a5", hair: "long", hairColor: "#3b2a1f", glasses: false, sleeves: "short", pants: "#5d7fb0", shoes: "#f1f1f3", shoeStripe: "#3d5fa8", watch: true },
];

// Brand
export const C = {
  night: "#0b0722",
  shirt: "#17171c",
  trim: "#d7262e",
  lanyard: "#f2d21b",
  neon: "#ffb347",
  accent: "#ffcf4a",
  alien: "#9fd35a",
  suit: "#c7cbd8",
};
