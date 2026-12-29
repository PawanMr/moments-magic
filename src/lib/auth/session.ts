import crypto from "crypto";
import { cookies } from "next/headers";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import {
  hashPassword,
  mutateLocalDb,
  readLocalDb,
  verifyPassword,
} from "@/lib/db/local-store";
import { dispatchNotification } from "@/lib/notifications/service";
import type { AuthSession, Language, Profile } from "@/types/database";

const SESSION_COOKIE_NAME = "mm_session";

let warnedDefaultSecret = false;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production" && !warnedDefaultSecret) {
      warnedDefaultSecret = true;
      console.warn(
        "[Moments & Magic] SESSION_SECRET is not set; using development fallback secret. Set SESSION_SECRET in production!"
      );
    }
    return "moments-magic-dev-session-secret-change-in-production";
  }
  return secret;
}

export function signOrderAccessToken(orderId: string): string {
  return signToken({
    orderId,
    scope: "order_checkout",
    exp: Date.now() + 1000 * 60 * 60 * 24, // 24 hours
  });
}

export function verifyOrderAccessToken(token: string | null | undefined, orderId: string): boolean {
  if (!token) return false;
  const decoded = verifyToken<{ orderId?: string; scope?: string }>(token);
  return decoded?.scope === "order_checkout" && decoded?.orderId === orderId;
}

function signToken(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken<T>(token: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as T & { exp?: number };
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const adminClient = createSupabaseAdminClient() || supabase;
    const { data: profile } = await adminClient
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single<Profile>();

    const { data: adminRow } = await adminClient
      .from("admin_users")
      .select("id, is_active")
      .eq("profile_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    const isAdmin = Boolean(adminRow && profile?.role === "admin");

    return {
      userId: user.id,
      email: profile?.email || user.email || "",
      fullName:
        profile?.full_name ||
        (user.user_metadata?.full_name as string) ||
        "Valued Guest",
      role: isAdmin ? "admin" : "customer",
      preferredLanguage: profile?.preferred_language || "en",
      country: profile?.country || "Sri Lanka",
      mode: "supabase",
    };
  }

  // Local persistent store session
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const decoded = verifyToken<{ userId: string; exp: number }>(raw);
  if (!decoded?.userId) return null;

  const db = readLocalDb();
  const profile = db.profiles.find((p) => p.id === decoded.userId);
  if (!profile) return null;

  const isAdmin =
    profile.role === "admin" &&
    db.admin_users.some((a) => a.profile_id === profile.id && a.is_active);

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: isAdmin ? "admin" : "customer",
    preferredLanguage: profile.preferred_language,
    country: profile.country,
    mode: "local",
  };
}

export async function requireAuthenticatedSession(): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function requireAdminSession(): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) throw new Error("UNAUTHORIZED");
  if (session.role !== "admin") throw new Error("FORBIDDEN");
  return session;
}

export async function setLocalSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const token = signToken({
    userId,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearLocalSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function registerUser(input: {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  country?: string;
  preferredLanguage?: Language;
}): Promise<
  | { ok: true; session: AuthSession; requiresEmailConfirmation?: boolean }
  | { ok: false; error: string }
> {
  const email = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { ok: false, error: "Supabase client unavailable" };

    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName,
          phone: input.phone || null,
          country: input.country || "Sri Lanka",
          preferred_language: input.preferredLanguage || "en",
        },
      },
    });

    if (error || !data.user) {
      return { ok: false, error: error?.message || "Registration failed" };
    }

    return {
      ok: true,
      requiresEmailConfirmation: !data.session,
      session: {
        userId: data.user.id,
        email,
        fullName: input.fullName,
        role: "customer",
        preferredLanguage: input.preferredLanguage || "en",
        country: input.country || "Sri Lanka",
        mode: "supabase",
      },
    };
  }

  const created = await mutateLocalDb((db) => {
    if (db.credentials.some((c) => c.email.toLowerCase() === email)) {
      return { ok: false as const, error: "An account with this email already exists." };
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const lang = input.preferredLanguage === "si" ? "si" : "en";
    const country = input.country || "Sri Lanka";

    db.credentials.push({
      id: userId,
      email,
      passwordHash: hashPassword(input.password),
    });

    const profile: Profile = {
      id: userId,
      email,
      full_name: input.fullName,
      phone: input.phone || null,
      country,
      preferred_language: lang,
      role: "customer",
      created_at: now,
      updated_at: now,
    };
    db.profiles.push(profile);

    const existingCustomer = db.customers.find((c) => c.email.toLowerCase() === email);
    if (existingCustomer) {
      existingCustomer.profile_id = userId;
      existingCustomer.full_name = input.fullName;
      existingCustomer.phone = input.phone || existingCustomer.phone;
      existingCustomer.country = country;
      existingCustomer.preferred_language = lang;
      existingCustomer.updated_at = now;
    } else {
      db.customers.push({
        id: crypto.randomUUID(),
        profile_id: userId,
        full_name: input.fullName,
        email,
        phone: input.phone || null,
        country,
        preferred_language: lang,
        notes: null,
        created_at: now,
        updated_at: now,
      });
    }

    // Link any previous guest orders placed with same email
    for (const order of db.orders) {
      if (order.customer_email.toLowerCase() === email && !order.profile_id) {
        order.profile_id = userId;
      }
    }

    return { ok: true as const, profile };
  });

  if (!created.ok) return created;

  await setLocalSessionCookie(created.profile.id);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  void dispatchNotification({
    recipientRole: "customer",
    recipientId: created.profile.id,
    recipientEmail: created.profile.email,
    recipientName: created.profile.full_name,
    language: created.profile.preferred_language,
    type: "registration",
    dedupeKey: `reg-${created.profile.id}`,
    titleEn: "Welcome to Moments & Magic",
    titleSi: "Moments & Magic වෙත සාදරයෙන් පිළිගනිමු",
    bodyEn: "Your customer portal is active. Explore templates and manage your orders anytime.",
    bodySi: "ඔබගේ පාරිභෝගික ගිණුම සක්‍රීයයි. ආකෘති ගවේෂණය කර ඔබගේ ඇණවුම් කළමනාකරණය කරන්න.",
    emailEvent: {
      eventType: "registration",
      actionUrl: `${appUrl}/dashboard`,
    },
  });

  return {
    ok: true,
    session: {
      userId: created.profile.id,
      email: created.profile.email,
      fullName: created.profile.full_name,
      role: "customer",
      preferredLanguage: created.profile.preferred_language,
      country: created.profile.country,
      mode: "local",
    },
  };
}

export async function loginUser(
  emailInput: string,
  password: string
): Promise<{ ok: true; session: AuthSession } | { ok: false; error: string }> {
  const email = emailInput.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { ok: false, error: "Supabase client unavailable" };

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) {
      return { ok: false, error: error?.message || "Invalid email or password" };
    }

    const session = await getCurrentSession();
    if (!session) return { ok: false, error: "Unable to load profile" };
    return { ok: true, session };
  }

  const db = readLocalDb();
  const cred = db.credentials.find((c) => c.email.toLowerCase() === email);
  if (!cred || !verifyPassword(password, cred.passwordHash)) {
    return { ok: false, error: "Invalid email or password." };
  }

  const profile = db.profiles.find((p) => p.id === cred.id);
  if (!profile) {
    return { ok: false, error: "Profile not found." };
  }

  const isAdmin =
    profile.role === "admin" &&
    db.admin_users.some((a) => a.profile_id === profile.id && a.is_active);

  await setLocalSessionCookie(profile.id);
  return {
    ok: true,
    session: {
      userId: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      role: isAdmin ? "admin" : "customer",
      preferredLanguage: profile.preferred_language,
      country: profile.country,
      mode: "local",
    },
  };
}

export async function logoutUser(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();
  }
  await clearLocalSessionCookie();
}
