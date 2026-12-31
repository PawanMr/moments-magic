import type { Metadata } from "next";
import { DM_Sans, Noto_Sans_Sinhala, Playfair_Display } from "next/font/google";
import { cookies } from "next/headers";
import { I18nProvider } from "@/lib/i18n/context";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import type { Currency, Language } from "@/types/database";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sinhala",
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Moments & Magic | Luxury Digital Invitation Experiences",
    template: "%s | Moments & Magic",
  },
  description:
    "Don't Just Send an Invitation. Send an Experience. Bespoke interactive birthday, wedding, anniversary, baby shower, and greeting invitations in English & Sinhala.",
  keywords: [
    "digital invitations",
    "animated wedding invitation Sri Lanka",
    "interactive birthday invitation",
    "Sinhala digital invitation",
    "Moments and Magic",
    "luxury e-vite",
  ],
  openGraph: {
    title: "Moments & Magic — Don’t Just Send an Invitation. Send an Experience.",
    description:
      "Bespoke interactive digital invitations with animated envelopes, curated music, live countdowns, and seamless RSVP tracking.",
    type: "website",
    locale: "en_US",
    alternateLocale: ["si_LK"],
    images: ["/images/hero-celebration.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const langCookie = cookieStore.get("mm_lang")?.value;
  const currCookie = cookieStore.get("mm_currency")?.value;
  const initialLanguage: Language = langCookie === "si" ? "si" : "en";
  const initialCurrency: Currency = currCookie === "USD" ? "USD" : "LKR";

  return (
    <html
      lang={initialLanguage}
      className={`${playfair.variable} ${dmSans.variable} ${notoSinhala.variable}`}
    >
      <body className="min-h-screen antialiased bg-[#FFFCF8] text-[#352923]">
        <I18nProvider
          initialLanguage={initialLanguage}
          initialCurrency={initialCurrency}
        >
          {children}
          <WhatsAppButton />
        </I18nProvider>
      </body>
    </html>
  );
}
