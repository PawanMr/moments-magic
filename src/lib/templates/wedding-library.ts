export type WeddingLibraryCategory =
  | "traditional-sri-lankan"
  | "modern-elegant"
  | "luxury-royal"
  | "floral-romantic"
  | "minimalist"
  | "beach-wedding"
  | "catholic-church"
  | "muslim-nikah"
  | "cultural-wedding"
  | "animated-cinematic";

export type WeddingOpeningExperience =
  | "kandyan-walk"
  | "royal-bespoke"
  | "wax-envelope"
  | "floral-curtain"
  | "gate-opening"
  | "scroll-reveal"
  | "floating-floral"
  | "luxury-card";

export type FrameStyle = "arch" | "double-gold" | "scallop" | "botanical" | "geometric" | "classic";

export type WeddingPackageTier = "essential" | "signature" | "royal-luxe";

export interface WeddingTemplateDesign {
  id: string;
  slug: string;
  name: string;
  category: WeddingLibraryCategory;
  categoryLabel: string;
  packageTier: WeddingPackageTier;
  packageLabel: string;
  palette: {
    bg: string;
    card: string;
    primary: string;
    accent: string;
    text: string;
  };
  fontStyle: "serif-classic" | "serif-italic" | "editorial-caps";
  frameStyle: FrameStyle;
  openingStyle: WeddingOpeningExperience;
  openingLabel: string;
  featured?: boolean;
  requiresRoyalBespoke?: boolean;
  artwork?: string;
}

export const WEDDING_CATEGORIES: { slug: WeddingLibraryCategory; label: string; tagline: string }[] = [
  { slug: "traditional-sri-lankan", label: "Traditional Sri Lankan", tagline: "Kandyan heritage, Poruwa motifs & brass lamp warmth" },
  { slug: "modern-elegant", label: "Modern Elegant", tagline: "Refined editorial typography & timeless ivory balance" },
  { slug: "luxury-royal", label: "Luxury Royal", tagline: "Regal crests, gold foil borders & grand ballroom drama" },
  { slug: "floral-romantic", label: "Floral Romantic", tagline: "Soft watercolor blooms, blush petals & garden charm" },
  { slug: "minimalist", label: "Minimalist", tagline: "Quiet luxury, crisp negative space & architectural lines" },
  { slug: "beach-wedding", label: "Beach Wedding", tagline: "Sunlit coastal sand, seafoam & tropical breeze tones" },
  { slug: "catholic-church", label: "Catholic / Church", tagline: "Cathedral arches, pure ivory grace & hymn elegance" },
  { slug: "muslim-nikah", label: "Muslim / Nikah", tagline: "Emerald & gold geometry, crescent motifs & lantern glow" },
  { slug: "cultural-wedding", label: "Cultural Wedding", tagline: "Vibrant celebratory silks, paisley & sacred harmony" },
  { slug: "animated-cinematic", label: "Animated Cinematic", tagline: "Motion-first intros, walking couples & sunset car reveals" },
];

const OPENING_LABELS: Record<WeddingOpeningExperience, string> = {
  "kandyan-walk": "Bride & Groom Walk",
  "royal-bespoke": "Sunset Car Drive",
  "wax-envelope": "Wax Envelope",
  "floral-curtain": "Floral Curtain",
  "gate-opening": "Grand Gate Reveal",
  "scroll-reveal": "Scroll Parchment",
  "floating-floral": "Floating Petals",
  "luxury-card": "Animated Card",
};

interface CategorySeed {
  slug: WeddingLibraryCategory;
  label: string;
  names: string[];
  palettes: { bg: string; card: string; primary: string; accent: string; text: string }[];
  openings: WeddingOpeningExperience[];
  frames: FrameStyle[];
  artwork?: string;
}

const SEEDS: CategorySeed[] = [
  {
    slug: "traditional-sri-lankan",
    label: "Traditional Sri Lankan",
    artwork: "/images/wedding/poruwa-pavilion.png",
    names: [
      "Kandy Royal Poruwa", "Ceylon Ivory Nilame", "Osariya Blossom", "Peradeniya Heritage",
      "Golden Pahana Glow", "Maligawa Courtyard", "Saffron Lotus Vow", "Temple Silk Heirloom",
      "Sigiriya Dusk Elegance", "Galle Fort Kandyan", "Jasmine Garland Suite", "Hill Country Blessing",
    ],
    palettes: [
      { bg: "#FFF8F0", card: "#FFFFFF", primary: "#8D3155", accent: "#C6A15B", text: "#30232A" },
      { bg: "#FBF3E8", card: "#FFFDF9", primary: "#7D2E2E", accent: "#C99F52", text: "#2E221F" },
      { bg: "#F9F2EC", card: "#FFFFFF", primary: "#A66C72", accent: "#C5A46D", text: "#352923" },
      { bg: "#FCF6EE", card: "#FFFFFF", primary: "#6D3535", accent: "#D1A95A", text: "#2F241F" },
    ],
    openings: ["kandyan-walk", "scroll-reveal", "wax-envelope", "gate-opening"],
    frames: ["arch", "double-gold", "classic", "botanical"],
  },
  {
    slug: "modern-elegant",
    label: "Modern Elegant",
    names: [
      "Champagne Atelier", "Noir & Pearl Editorial", "Velvet Ribbon Suite", "Atelier Vogue",
      "Ivory Silk Minimal", "Rosewater Letterpress", "Monogram Gallery", "Whisper Serif",
      "Cashmere Vows", "Gallery Archway", "Parisian Crest", "Modern Heirloom",
    ],
    palettes: [
      { bg: "#FFF9F8", card: "#FFFFFF", primary: "#C6537B", accent: "#C6A15B", text: "#30232A" },
      { bg: "#F7F3F0", card: "#FFFFFF", primary: "#4A3A3A", accent: "#B99A69", text: "#262020" },
      { bg: "#FBF5F7", card: "#FFFFFF", primary: "#9B4063", accent: "#D0AB6B", text: "#2E2228" },
      { bg: "#FAF6F1", card: "#FFFFFF", primary: "#5F464B", accent: "#C5A46D", text: "#2B2223" },
    ],
    openings: ["wax-envelope", "luxury-card", "gate-opening", "floating-floral"],
    frames: ["double-gold", "classic", "arch", "geometric"],
  },
  {
    slug: "luxury-royal",
    label: "Luxury Royal",
    names: [
      "Imperial Gold Crest", "Maharani Rose", "Grand Ballroom Gold", "Palace Courtyard",
      "Gilded Crown Suite", "Velvet Burgundy Gala", "Sovereign Pearl", "Majestic Arch",
      "Champagne Tiara", "Regal Filigree", "Bespoke Gold Leaf", "Dynasty Ivory",
    ],
    palettes: [
      { bg: "#F9EEF2", card: "#FFFFFF", primary: "#8D3155", accent: "#C6A15B", text: "#2C1D24" },
      { bg: "#FBF5E9", card: "#FFFDF8", primary: "#6D233E", accent: "#C89E4A", text: "#2B1E1A" },
      { bg: "#F6ECF0", card: "#FFFFFF", primary: "#7A2848", accent: "#CFA65A", text: "#2B1E23" },
      { bg: "#FAF2EB", card: "#FFFFFF", primary: "#592234", accent: "#C5A15D", text: "#281D20" },
    ],
    openings: ["gate-opening", "royal-bespoke", "wax-envelope", "luxury-card"],
    frames: ["double-gold", "scallop", "arch", "geometric"],
  },
  {
    slug: "floral-romantic",
    label: "Floral Romantic",
    artwork: "/images/wedding/watercolor-orchid-corner.png",
    names: [
      "Blush Orchid Dream", "Peony Garden Whisper", "Rosebud Conservatory", "Magnolia Morning",
      "Camellia Watercolor", "Botanical Love Letter", "Wisteria Bliss", "Cherry Petal Drift",
      "English Rose Suite", "Sweet Pea Ivory", "Lotus Blush", "Wildflower Poetics",
    ],
    palettes: [
      { bg: "#FDF3F6", card: "#FFFFFF", primary: "#C6537B", accent: "#E8A0B5", text: "#30232A" },
      { bg: "#FFF7F4", card: "#FFFFFF", primary: "#BA6C7A", accent: "#C6A15B", text: "#34272A" },
      { bg: "#FAF0F3", card: "#FFFFFF", primary: "#A83D65", accent: "#D99AA9", text: "#2E2127" },
      { bg: "#FDF6F2", card: "#FFFFFF", primary: "#C1747E", accent: "#C9A875", text: "#352829" },
    ],
    openings: ["floral-curtain", "floating-floral", "wax-envelope", "luxury-card"],
    frames: ["botanical", "arch", "scallop", "classic"],
  },
  {
    slug: "minimalist",
    label: "Minimalist",
    names: [
      "Pure Linen Note", "Fine Line Vow", "Single Stem Serif", "Warm Alabaster",
      "Soft Stone Minimal", "Editorial Margin", "Quiet Promise", "Clean Arc",
      "Bare Blush Card", "Timeless Initial", "Sandpaper Ivory", "Monochrome Silk",
    ],
    palettes: [
      { bg: "#FFFFFF", card: "#FFFDFB", primary: "#30232A", accent: "#C6A15B", text: "#30232A" },
      { bg: "#FAF8F6", card: "#FFFFFF", primary: "#6D5B62", accent: "#D8A6B4", text: "#2B2427" },
      { bg: "#FDFBFA", card: "#FFFFFF", primary: "#8D3155", accent: "#E2C4CE", text: "#2E2428" },
      { bg: "#F7F5F2", card: "#FFFFFF", primary: "#3A3235", accent: "#BFA270", text: "#2A2426" },
    ],
    openings: ["luxury-card", "wax-envelope", "scroll-reveal", "floating-floral"],
    frames: ["classic", "double-gold", "geometric", "arch"],
  },
  {
    slug: "beach-wedding",
    label: "Beach Wedding",
    names: [
      "Bentota Sunset Sand", "Mirissa Horizon", "Tropical Palm Vow", "Coral Shell Romance",
      "Golden Tide Atelier", "Coconut Grove Breeze", "Weligama Dusk", "Seashell Ivory",
      "Ocean Pearl Arch", "Lagoon Mist Suite", "Sunlit Shore", "Island Serenade",
    ],
    palettes: [
      { bg: "#FBF7F1", card: "#FFFFFF", primary: "#B77C5C", accent: "#C6A15B", text: "#332924" },
      { bg: "#F5F9F7", card: "#FFFFFF", primary: "#5B877E", accent: "#D1AE72", text: "#253330" },
      { bg: "#FDF4EE", card: "#FFFFFF", primary: "#C87D6A", accent: "#E0B489", text: "#342724" },
      { bg: "#F8F6F1", card: "#FFFFFF", primary: "#6B8B84", accent: "#C8A46B", text: "#283331" },
    ],
    openings: ["floating-floral", "luxury-card", "wax-envelope", "floral-curtain"],
    frames: ["arch", "botanical", "scallop", "classic"],
  },
  {
    slug: "catholic-church",
    label: "Catholic / Church",
    names: [
      "Cathedral Archway", "St. Lucia Ivory", "Sacred Hymn Suite", "White Lily Grace",
      "Chapel Rose Window", "Eternal Covenant", "Grace & Gold Crest", "Sanctuary Light",
      "Dove & Olive Branch", "Holy Matrimony Pearl", "Candlelight Vows", "Classic Chapel Lace",
    ],
    palettes: [
      { bg: "#FFFCF8", card: "#FFFFFF", primary: "#8D3155", accent: "#C6A15B", text: "#30232A" },
      { bg: "#FAF6F1", card: "#FFFFFF", primary: "#6F5544", accent: "#C7A468", text: "#2F2620" },
      { bg: "#FCF8F9", card: "#FFFFFF", primary: "#A85470", accent: "#D2B075", text: "#32242A" },
      { bg: "#F8F6F3", card: "#FFFFFF", primary: "#5D4B4F", accent: "#C5A15D", text: "#2B2224" },
    ],
    openings: ["gate-opening", "wax-envelope", "floral-curtain", "scroll-reveal"],
    frames: ["arch", "double-gold", "classic", "scallop"],
  },
  {
    slug: "muslim-nikah",
    label: "Muslim / Nikah",
    names: [
      "Emerald Nikah Arch", "Crescent Gold Blessing", "Lantern Glow Walima", "Arabesque Ivory",
      "Royal Jannah Suite", "Mecca Gold Geometry", "Sage & Gold Nikah", "Bismillah Grace",
      "Maroon Velvet Nikah", "Damask Pearl Walima", "Starlight Mosque Arch", "Dusk Lantern Romance",
    ],
    palettes: [
      { bg: "#F5F8F6", card: "#FFFFFF", primary: "#1F5A49", accent: "#C6A15B", text: "#1F2F2A" },
      { bg: "#FAF4EC", card: "#FFFFFF", primary: "#6E233A", accent: "#C9A155", text: "#2C1E22" },
      { bg: "#F4F6F4", card: "#FFFFFF", primary: "#295C4C", accent: "#D0AC63", text: "#22302B" },
      { bg: "#FBF7F0", card: "#FFFFFF", primary: "#7F5934", accent: "#C89F52", text: "#2D251E" },
    ],
    openings: ["gate-opening", "scroll-reveal", "wax-envelope", "luxury-card"],
    frames: ["geometric", "arch", "double-gold", "scallop"],
  },
  {
    slug: "cultural-wedding",
    label: "Cultural Wedding",
    names: [
      "Marigold Silk Harmony", "Lotus Mandap Gold", "Ruby Saree Celebration", "Heritage Paisley",
      "Vermilion & Ivory", "Kanchipuram Glow", "Sacred Garland Arch", "Bangle Gold Suite",
      "Festive Diya Charm", "Jasmine Temple Vow", "Rosewater Thali", "Velvet Sindoor",
    ],
    palettes: [
      { bg: "#FDF3EE", card: "#FFFFFF", primary: "#9B2F4A", accent: "#D1A24F", text: "#301F23" },
      { bg: "#FCF6EA", card: "#FFFFFF", primary: "#8A3B28", accent: "#CF9F48", text: "#31231E" },
      { bg: "#FAF0F3", card: "#FFFFFF", primary: "#A83D65", accent: "#C6A15B", text: "#30232A" },
      { bg: "#FDF5EC", card: "#FFFFFF", primary: "#7A2D3E", accent: "#D4A653", text: "#2E2023" },
    ],
    openings: ["floral-curtain", "scroll-reveal", "gate-opening", "wax-envelope"],
    frames: ["scallop", "double-gold", "arch", "botanical"],
  },
  {
    slug: "animated-cinematic",
    label: "Animated Cinematic",
    artwork: "/images/wedding/royal-sunset-bg.jpg",
    names: [
      "Sunset Vintage Car", "Kandyan Walk Romance", "Golden Hour Drive", "Petals In Motion",
      "Velvet Curtain Reveal", "Cinema Ivory Premiere", "Love Story Scroll", "Moonlight Drive Vow",
      "Butterfly Garden Film", "Royal Gate Opening", "Champagne Sparkle Intro", "Forever In Frames",
    ],
    palettes: [
      { bg: "#FDF2EE", card: "#FFFFFF", primary: "#8D3155", accent: "#C6A15B", text: "#30232A" },
      { bg: "#FBF3F6", card: "#FFFFFF", primary: "#C6537B", accent: "#C6A15B", text: "#30232A" },
      { bg: "#FAF1EC", card: "#FFFFFF", primary: "#9C415E", accent: "#D4A85B", text: "#2E2126" },
      { bg: "#FFF7F1", card: "#FFFFFF", primary: "#7D3049", accent: "#C9A155", text: "#2D2125" },
    ],
    openings: ["royal-bespoke", "kandyan-walk", "floral-curtain", "gate-opening"],
    frames: ["arch", "double-gold", "botanical", "classic"],
  },
];

const FONT_STYLES: WeddingTemplateDesign["fontStyle"][] = [
  "serif-classic",
  "serif-italic",
  "editorial-caps",
];

export const WEDDING_TEMPLATE_LIBRARY: WeddingTemplateDesign[] = SEEDS.flatMap(
  (seed, catIdx) =>
    seed.names.map((name, idx) => {
      const palette = seed.palettes[idx % seed.palettes.length];
      const openingStyle = seed.openings[idx % seed.openings.length];
      const frameStyle = seed.frames[idx % seed.frames.length];
      const fontStyle = FONT_STYLES[(catIdx + idx) % FONT_STYLES.length];
      const slug = `${seed.slug}-${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}`;

      const packageTier: WeddingPackageTier =
        openingStyle === "royal-bespoke" || openingStyle === "gate-opening"
          ? "royal-luxe"
          : openingStyle === "kandyan-walk" ||
              openingStyle === "floral-curtain" ||
              openingStyle === "floating-floral"
            ? "signature"
            : "essential";

      const packageLabel =
        packageTier === "royal-luxe"
          ? "Royal Luxe"
          : packageTier === "signature"
            ? "Signature"
            : "Essential";

      return {
        id: `wed-${catIdx + 1}-${idx + 1}`,
        slug,
        name,
        category: seed.slug,
        categoryLabel: seed.label,
        packageTier,
        packageLabel,
        palette,
        fontStyle,
        frameStyle,
        openingStyle,
        openingLabel: OPENING_LABELS[openingStyle],
        featured: idx < 2,
        requiresRoyalBespoke: packageTier === "royal-luxe",
        artwork: seed.artwork,
      };
    })
);
