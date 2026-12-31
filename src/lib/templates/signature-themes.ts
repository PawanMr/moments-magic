export interface SignatureWeddingTheme {
  slug: string;
  label: string;
  eyebrow: string;
  heroImage: string;
  bg: string;
  cardBg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  border: string;
  entranceStyle: "kandyan-walk" | "royal-bespoke" | "wax-envelope";
  showOrchidCorners?: boolean;
}

export const SIGNATURE_WEDDING_THEMES: Record<string, SignatureWeddingTheme> = {
  "kandyan-mandala-crest": {
    slug: "kandyan-mandala-crest",
    label: "Kandyan Mandala Crest",
    eyebrow: "Traditional Kandyan Celebration",
    heroImage: "/images/wedding/templates/kandyan-mandala-crest.jpg",
    bg: "#FFFBF6",
    cardBg: "#FFFFFF",
    primary: "#7A1E34",
    accent: "#C6A15B",
    text: "#2D1E22",
    muted: "#7A6A6D",
    border: "#E6D5BE",
    entranceStyle: "kandyan-walk",
  },
  "royal-crimson-poruwa": {
    slug: "royal-crimson-poruwa",
    label: "Royal Crimson Poruwa",
    eyebrow: "Sri Suba Mangalam",
    heroImage: "/images/wedding/templates/royal-crimson-poruwa.jpg",
    bg: "#FBF3EA",
    cardBg: "#FFFDF9",
    primary: "#8A1C24",
    accent: "#C99A45",
    text: "#2B1B1B",
    muted: "#77615D",
    border: "#E3CFAF",
    entranceStyle: "royal-bespoke",
  },
  "olive-linen-envelope": {
    slug: "olive-linen-envelope",
    label: "Olive & Gold Wax Seal",
    eyebrow: "You Are Cordially Invited",
    heroImage: "/images/wedding/templates/olive-linen-envelope.jpg",
    bg: "#F4F1EB",
    cardBg: "#FFFDF9",
    primary: "#4B5843",
    accent: "#B89A63",
    text: "#2A3027",
    muted: "#6F746A",
    border: "#D8D3C6",
    entranceStyle: "wax-envelope",
  },
  "watercolor-couple-walk": {
    slug: "watercolor-couple-walk",
    label: "Watercolor Forever Walk",
    eyebrow: "Two Hearts, One Journey",
    heroImage: "/images/wedding/templates/watercolor-couple-walk.jpg",
    bg: "#F8F7F5",
    cardBg: "#FFFFFF",
    primary: "#9E4A26",
    accent: "#5B768B",
    text: "#2C2B2B",
    muted: "#737375",
    border: "#E2DCD5",
    entranceStyle: "kandyan-walk",
  },
  "emerald-garden-rings": {
    slug: "emerald-garden-rings",
    label: "Emerald Garden & Rings",
    eyebrow: "Together Forever",
    heroImage: "/images/wedding/templates/emerald-garden-rings.jpg",
    bg: "#EEF2EE",
    cardBg: "#FAF8F4",
    primary: "#1F3D2E",
    accent: "#C9A45C",
    text: "#1B2922",
    muted: "#5D6B63",
    border: "#CED8CE",
    entranceStyle: "wax-envelope",
  },
  "black-gold-nilame": {
    slug: "black-gold-nilame",
    label: "Black & Gold Nilame Suite",
    eyebrow: "A Royal Kandyan Union",
    heroImage: "/images/wedding/templates/black-gold-nilame.jpg",
    bg: "#F6F2EB",
    cardBg: "#FFFDF8",
    primary: "#201C1B",
    accent: "#C9A048",
    text: "#201C1B",
    muted: "#6D655F",
    border: "#DFD3BC",
    entranceStyle: "kandyan-walk",
  },
  "royal-sunset-vintage-car": {
    slug: "royal-sunset-vintage-car",
    label: "Sunset Vintage Car Cinema",
    eyebrow: "Royal Bespoke Suite",
    heroImage: "/images/wedding/poruwa-pavilion.png",
    bg: "#FDF3EC",
    cardBg: "#FFFBF6",
    primary: "#8D3155",
    accent: "#D49654",
    text: "#30232A",
    muted: "#81727A",
    border: "#E9D2C4",
    entranceStyle: "royal-bespoke",
    showOrchidCorners: true,
  },
  "kandyan-poruwa-watercolor": {
    slug: "kandyan-poruwa-watercolor",
    label: "Ivory Poruwa Watercolor",
    eyebrow: "Together With Our Families",
    heroImage: "/images/wedding/poruwa-pavilion.png",
    bg: "#FAF0EE",
    cardBg: "#FFFCF8",
    primary: "#C6537B",
    accent: "#C6A15B",
    text: "#30232A",
    muted: "#81727A",
    border: "#E2CEBF",
    entranceStyle: "kandyan-walk",
    showOrchidCorners: true,
  },
};

export function getSignatureTheme(designSlug?: string): SignatureWeddingTheme | null {
  if (!designSlug) return null;
  return SIGNATURE_WEDDING_THEMES[designSlug] || null;
}
