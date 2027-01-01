"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, ImagePlus, Loader2, Lock, Sparkles, Trash2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { AuthSession, Category, Package, Template } from "@/types/database";

const OrderFormSchema = z.object({
  customerName: z.string().min(2, "Please enter your full name"),
  customerEmail: z.string().email("Please enter a valid email address"),
  contactNumber: z.string().min(6, "Please enter a contact / WhatsApp number"),
  country: z.string().min(2, "Please select your country"),
  preferredLanguage: z.enum(["en", "si"]),
  eventType: z.string().min(2, "Please select an event type"),
  templateId: z.string().optional(),
  packageId: z.string().min(1, "Please select a package"),
  eventPersonName: z.string().min(2, "Please enter the celebrant or couple name"),
  partnerName: z.string().optional(),
  eventDate: z.string().min(4, "Please choose the event date"),
  eventTime: z.string().min(2, "Please enter the event time"),
  eventVenue: z.string().min(3, "Please enter the event venue"),
  googleMapsUrl: z.string().optional(),
  invitationMessage: z.string().min(10, "Please share a short invitation message (10+ characters)"),
  preferredColors: z.string().optional(),
  additionalInstructions: z.string().optional(),
});

type OrderFormValues = z.infer<typeof OrderFormSchema>;

interface UploadedImage {
  fileName: string;
  fileUrl: string;
  storagePath: string;
  mimeType: string;
  fileSize: number;
}

interface OrderFormClientProps {
  categories: Category[];
  templates: Template[];
  packages: Package[];
  session: AuthSession | null;
  initialFullName?: string;
  initialPhone?: string;
  initialCountry?: string;
  initialLanguage?: "en" | "si";
  initialTemplateSlug?: string;
  initialPackageSlug?: string;
  initialCategorySlug?: string;
}

export function OrderFormClient({
  categories,
  templates,
  packages,
  session,
  initialFullName,
  initialPhone,
  initialCountry,
  initialLanguage,
  initialTemplateSlug,
  initialPackageSlug,
  initialCategorySlug,
}: OrderFormClientProps) {
  const { language, currency, setCurrency, t, formatPrice } = useI18n();
  const router = useRouter();

  const normalizedCategorySlug =
    initialCategorySlug === "greeting-card"
      ? "greeting-cards"
      : initialCategorySlug;

  const defaultTemplate =
    templates.find((tpl) => tpl.slug === initialTemplateSlug) ||
    templates.find(
      (tpl) =>
        tpl.template_type === initialCategorySlug ||
        (normalizedCategorySlug === "greeting-cards" && tpl.template_type === "greeting-card")
    ) ||
    templates[0];
  const defaultPackage =
    packages.find((p) => p.slug === initialPackageSlug) ||
    packages.find((p) => p.is_popular) ||
    packages[0];

  const isPackageLocked = Boolean(
    initialPackageSlug && packages.some((p) => p.slug === initialPackageSlug)
  );
  const isCategoryLocked = Boolean(
    normalizedCategorySlug &&
      categories.some((c) => c.slug === normalizedCategorySlug)
  );

  const [uploads, setUploads] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(OrderFormSchema),
    defaultValues: {
      customerName: initialFullName || session?.fullName || "",
      customerEmail: session?.email || "",
      contactNumber: initialPhone || "",
      country: initialCountry || session?.country || "Sri Lanka",
      preferredLanguage: initialLanguage || session?.preferredLanguage || language,
      eventType:
        normalizedCategorySlug ||
        (defaultTemplate?.template_type === "greeting-card"
          ? "greeting-cards"
          : defaultTemplate?.template_type) ||
        categories[0]?.slug ||
        "birthday",
      templateId: defaultTemplate?.id || "",
      packageId: defaultPackage?.id || "",
      eventPersonName: "",
      partnerName: "",
      eventDate: "",
      eventTime: "6:30 PM",
      eventVenue: "",
      googleMapsUrl: "",
      invitationMessage: "",
      preferredColors: "Warm Ivory, Champagne Gold & Dusty Rose",
      additionalInstructions: "",
    },
  });

  const selectedPkgId = watch("packageId");
  const selectedTplId = watch("templateId");
  const selectedPkg = useMemo(
    () => packages.find((p) => p.id === selectedPkgId) || defaultPackage,
    [packages, selectedPkgId, defaultPackage]
  );
  const selectedTpl = useMemo(
    () => templates.find((tpl) => tpl.id === selectedTplId),
    [templates, selectedTplId]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(fileList).forEach((file) => formData.append("files", file));

      const res = await fetch("/api/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Failed to upload photos.");
      } else {
        setUploads((prev) => [...prev, ...(data.uploads || [])]);
      }
    } catch {
      setUploadError("Network error while uploading images.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const onSubmit = async (values: OrderFormValues) => {
    setSubmitError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          templateId: values.templateId || null,
          packageId: values.packageId || null,
          currency,
          uploads,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit order.");
        return;
      }

      const tokenParam = data.orderToken
        ? `&token=${encodeURIComponent(data.orderToken)}`
        : "";
      router.push(
        `/order/confirmation?order=${encodeURIComponent(data.order.order_number)}&id=${encodeURIComponent(data.order.id)}${tokenParam}`
      );
    } catch {
      setSubmitError("Network error while creating your order.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-8 space-y-8">
        {submitError && (
          <div className="rounded-2xl bg-[#A66C72]/10 border border-[#A66C72]/40 px-5 py-4 text-sm text-[#A66C72]">
            {submitError}
          </div>
        )}

        {/* Section 1: Customer Details */}
        <section className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="font-serif-luxury text-2xl font-semibold border-b border-[#E7D8CB] pb-3">
            1. Your Contact Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.customerName} *
              </label>
              <input
                {...register("customerName")}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
              {errors.customerName && (
                <p className="text-xs text-[#A66C72] mt-1">{errors.customerName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.email} *
              </label>
              <input
                type="email"
                {...register("customerEmail")}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
              {errors.customerEmail && (
                <p className="text-xs text-[#A66C72] mt-1">{errors.customerEmail.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.contactNumber} *
              </label>
              <input
                {...register("contactNumber")}
                placeholder="+94 77 123 4567"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
              {errors.contactNumber && (
                <p className="text-xs text-[#A66C72] mt-1">{errors.contactNumber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.country} *
              </label>
              <select
                {...register("country")}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              >
                <option value="Sri Lanka">Sri Lanka</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Other">Other International Market</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section 2: Design & Package */}
        <section className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="font-serif-luxury text-2xl font-semibold border-b border-[#E7D8CB] pb-3">
            2. Design, Language &amp; Package
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                <span>{t.orderForm.eventType} *</span>
                {isCategoryLocked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F8E8ED] px-2 py-0.5 text-[10px] font-semibold text-[#8D3155] normal-case tracking-normal">
                    <Lock className="w-2.5 h-2.5" /> Locked
                  </span>
                )}
              </label>
              <select
                {...register("eventType")}
                disabled={isCategoryLocked}
                className={`w-full rounded-xl border border-[#E7D8CB] px-4 py-2.5 text-sm ${
                  isCategoryLocked ? "bg-[#F8E8ED]/55 text-[#30232A] cursor-not-allowed opacity-90" : "bg-[#FFFCF8]"
                }`}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {language === "si" ? cat.name_si : cat.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.preferredLanguage} *
              </label>
              <select
                {...register("preferredLanguage")}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              >
                <option value="en">English</option>
                <option value="si">Sinhala (සිංහල)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.selectedTemplate}
              </label>
              <select
                {...register("templateId")}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              >
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {language === "si" ? tpl.name_si : tpl.name_en} ({tpl.template_type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#76645B]">
              <span>{t.orderForm.selectedPackage} *</span>
              {isPackageLocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F8E8ED] border border-[#E8A0B5]/60 px-2.5 py-0.5 text-[10px] font-semibold text-[#8D3155] normal-case tracking-normal">
                  <Lock className="w-2.5 h-2.5" /> Locked to your selection
                </span>
              )}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {packages.map((pkg) => {
                const active = selectedPkgId === pkg.id;
                return (
                  <label
                    key={pkg.id}
                    className={`rounded-2xl border p-4 transition-all flex flex-col justify-between ${
                      isPackageLocked
                        ? active
                          ? "border-[#C6537B] bg-[#F8E8ED] shadow-sm cursor-default"
                          : "border-[#E7D8CB] bg-[#FFFCF8]/60 opacity-50 cursor-not-allowed"
                        : active
                          ? "cursor-pointer border-[#C6537B] bg-[#F8E8ED] shadow-sm"
                          : "cursor-pointer border-[#E7D8CB] bg-[#FFFCF8] hover:border-[#C6A15B]"
                    }`}
                  >
                    <input
                      type="radio"
                      value={pkg.id}
                      disabled={isPackageLocked && !active}
                      {...register("packageId")}
                      className="sr-only"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif-luxury font-semibold text-base">
                          {language === "si" ? pkg.name_si : pkg.name_en}
                        </span>
                        {active && <Check className="w-4 h-4 text-[#A66C72]" />}
                      </div>
                      <p className="text-xs text-[#76645B]">
                        {language === "si" ? pkg.description_si : pkg.description_en}
                      </p>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#A66C72]">
                      {formatPrice(pkg.price_lkr, pkg.price_usd, pkg.discount_percent)}
                    </p>
                  </label>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: Event Personalization */}
        <section className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="font-serif-luxury text-2xl font-semibold border-b border-[#E7D8CB] pb-3">
            3. Event Details &amp; Personalization
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.personName} *
              </label>
              <input
                {...register("eventPersonName")}
                placeholder="e.g. Emma Perera"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
              {errors.eventPersonName && (
                <p className="text-xs text-[#A66C72] mt-1">{errors.eventPersonName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.partnerName}
              </label>
              <input
                {...register("partnerName")}
                placeholder="For Weddings / Anniversaries"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.eventDate} *
              </label>
              <input
                type="date"
                {...register("eventDate")}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
              {errors.eventDate && (
                <p className="text-xs text-[#A66C72] mt-1">{errors.eventDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.eventTime} *
              </label>
              <input
                {...register("eventTime")}
                placeholder="e.g. 6:30 PM"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.eventVenue} *
              </label>
              <input
                {...register("eventVenue")}
                placeholder="e.g. Shangri-La Colombo, Grand Ballroom"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
              {errors.eventVenue && (
                <p className="text-xs text-[#A66C72] mt-1">{errors.eventVenue.message}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.googleMapsUrl}
              </label>
              <input
                type="url"
                {...register("googleMapsUrl")}
                placeholder="https://maps.google.com/?q=..."
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.invitationMessage} *
              </label>
              <textarea
                rows={4}
                {...register("invitationMessage")}
                placeholder="Write the heartfelt message you would like displayed to your guests..."
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
              {errors.invitationMessage && (
                <p className="text-xs text-[#A66C72] mt-1">{errors.invitationMessage.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.preferredColors}
              </label>
              <input
                {...register("preferredColors")}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
                {t.orderForm.additionalInstructions}
              </label>
              <input
                {...register("additionalInstructions")}
                placeholder="Dress code, music mood, custom URL request..."
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div className="pt-2 space-y-3">
            <label className="block text-xs uppercase tracking-wider text-[#76645B]">
              {t.orderForm.photoUpload}
            </label>
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DFCCB9] bg-[#F6EDE5]/40 p-6 cursor-pointer hover:border-[#C5A46D] transition-colors">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileChange}
                className="sr-only"
              />
              {uploading ? (
                <div className="flex items-center gap-2 text-sm text-[#A66C72]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading photos securely...</span>
                </div>
              ) : (
                <div className="text-center space-y-1">
                  <ImagePlus className="w-7 h-7 mx-auto text-[#A66C72]" />
                  <p className="text-sm font-medium text-[#352923]">
                    Click to upload couple or celebration photos
                  </p>
                  <p className="text-xs text-[#76645B]">
                    Up to 8 photos • JPG, PNG, WebP (max 5MB each)
                  </p>
                </div>
              )}
            </label>

            {uploadError && <p className="text-xs text-[#A66C72]">{uploadError}</p>}

            {uploads.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {uploads.map((up, idx) => (
                  <div
                    key={up.storagePath}
                    className="relative group rounded-xl overflow-hidden border border-[#E7D8CB] aspect-square bg-[#F6EDE5]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={up.fileUrl}
                      alt={up.fileName}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setUploads((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove uploaded image"
                      className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-[#352923]/80 text-[#FFFCF8]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Right Summary Sidebar */}
      <aside className="lg:col-span-4">
        <div className="sticky top-28 luxury-card rounded-3xl p-6 sm:p-7 space-y-6">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#A66C72] font-semibold">
            <Sparkles className="w-4 h-4 text-[#C5A46D]" />
            <span>Order Summary</span>
          </div>

          <div className="space-y-3 text-sm border-b border-[#E7D8CB] pb-5">
            <div className="flex justify-between gap-2">
              <span className="text-[#76645B]">Template</span>
              <span className="font-semibold text-right">
                {selectedTpl ? (language === "si" ? selectedTpl.name_si : selectedTpl.name_en) : "Custom"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#76645B]">Package</span>
              <span className="font-semibold text-right">
                {selectedPkg ? (language === "si" ? selectedPkg.name_si : selectedPkg.name_en) : "-"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="text-[#76645B]">{t.orderForm.currencyLabel}</span>
              <div className="inline-flex rounded-full border border-[#E7D8CB] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCurrency("LKR")}
                  className={`px-3 py-1 rounded-full ${
                    currency === "LKR" ? "bg-[#352923] text-[#FFFCF8]" : ""
                  }`}
                >
                  LKR
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`px-3 py-1 rounded-full ${
                    currency === "USD" ? "bg-[#352923] text-[#FFFCF8]" : ""
                  }`}
                >
                  USD
                </button>
              </div>
            </div>
          </div>

          {selectedPkg && (
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#76645B]">Estimated Total</span>
              <span className="font-serif-luxury text-3xl font-semibold text-[#352923]">
                {formatPrice(
                  selectedPkg.price_lkr,
                  selectedPkg.price_usd,
                  selectedPkg.discount_percent
                )}
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || uploading}
            className="w-full py-4 rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg hover:opacity-95 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isSubmitting ? t.orderForm.submitting : t.actions.submitOrder}</span>
          </button>

          <p className="text-[11px] text-[#76645B] leading-relaxed text-center">
            No card numbers are collected on this form. After order submission, you can proceed to
            PayHere (LKR) or Stripe (USD) on the confirmation screen.
          </p>
        </div>
      </aside>
    </form>
  );
}
