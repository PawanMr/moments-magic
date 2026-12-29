export function sanitizeText(value: string | null | undefined, maxLength = 1000): string {
  if (!value) return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function sanitizeSafeUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeImageUrl(value: string | null | undefined): string | null {
  const safe = sanitizeSafeUrl(value);
  if (!safe) return null;
  if (safe.startsWith("/images/") || safe.startsWith("/uploads/")) return safe;
  if (safe.startsWith("https://")) return safe;
  return null;
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  // Prevent CSV spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}
