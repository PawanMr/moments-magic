import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5] flex items-center justify-center p-6">
      <div className="max-w-lg w-full luxury-card rounded-3xl p-10 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-[#C5A46D] to-[#A66C72] flex items-center justify-center text-[#FFFCF8]">
          <Sparkles className="w-6 h-6" />
        </div>
        <span className="block text-xs uppercase tracking-[0.25em] text-[#A66C72] font-semibold">
          404 • Page Not Found
        </span>
        <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#352923]">
          We Couldn&apos;t Find This Moment
        </h1>
        <p className="text-sm text-[#76645B] leading-relaxed">
          This invitation link may have been unpublished, moved, or mistyped. Explore our curated
          collections or return home.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#352923] text-[#FFFCF8] px-6 py-3 text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C5A46D]" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/gallery"
            className="rounded-full border border-[#C5A46D] bg-[#FFFCF8] text-[#352923] px-6 py-3 text-xs font-semibold hover:bg-[#F6EDE5]"
          >
            Explore Designs
          </Link>
        </div>
      </div>
    </div>
  );
}
