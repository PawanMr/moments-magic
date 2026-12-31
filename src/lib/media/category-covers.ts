const LUXURY_CATEGORY_COVERS: Record<string, string> = {
  birthday: "/images/categories/birthday.jpg",
  wedding: "/images/categories/wedding.jpg",
  anniversary: "/images/categories/anniversary.jpg",
  "baby-shower": "/images/categories/baby-shower.jpg",
  graduation: "/images/categories/graduation.jpg",
  engagement: "/images/categories/engagement.jpg",
  "greeting-cards": "/images/categories/greeting-cards.jpg",
  "greeting-card": "/images/categories/greeting-cards.jpg",
};

export function getLuxuryCategoryCover(slugOrType?: string | null, fallback?: string): string {
  if (slugOrType && LUXURY_CATEGORY_COVERS[slugOrType]) {
    return LUXURY_CATEGORY_COVERS[slugOrType];
  }
  return fallback || "/images/categories/wedding.jpg";
}
