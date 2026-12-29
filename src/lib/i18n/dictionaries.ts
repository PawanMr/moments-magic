import type { Language } from "@/types/database";

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
  };
  nav: {
    home: string;
    gallery: string;
    categories: string;
    packages: string;
    order: string;
    dashboard: string;
    admin: string;
    login: string;
    register: string;
    logout: string;
    demoInvitation: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    exploreBtn: string;
    createBtn: string;
    previewLabel: string;
  };
  sections: {
    categoriesTitle: string;
    categoriesSubtitle: string;
    popularTitle: string;
    popularSubtitle: string;
    interactiveDemoTitle: string;
    interactiveDemoSubtitle: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    packagesTitle: string;
    packagesSubtitle: string;
    testimonialsTitle: string;
    testimonialsNotice: string;
    faqTitle: string;
    faqSubtitle: string;
    contactTitle: string;
    contactSubtitle: string;
  };
  steps: {
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
  };
  actions: {
    viewDemo: string;
    customize: string;
    selectPackage: string;
    openInvitation: string;
    copyLink: string;
    copied: string;
    submitOrder: string;
    requestRevision: string;
    submitRsvp: string;
    saveChanges: string;
    publish: string;
    unpublish: string;
    exportCsv: string;
    searchPlaceholder: string;
    allCategories: string;
  };
  orderForm: {
    title: string;
    subtitle: string;
    customerName: string;
    email: string;
    contactNumber: string;
    country: string;
    preferredLanguage: string;
    eventType: string;
    selectedTemplate: string;
    selectedPackage: string;
    personName: string;
    partnerName: string;
    eventDate: string;
    eventTime: string;
    eventVenue: string;
    googleMapsUrl: string;
    invitationMessage: string;
    preferredColors: string;
    additionalInstructions: string;
    photoUpload: string;
    currencyLabel: string;
    submitting: string;
  };
  rsvp: {
    heading: string;
    subheading: string;
    guestName: string;
    guestEmail: string;
    attendance: string;
    yes: string;
    no: string;
    maybe: string;
    attendeeCount: string;
    message: string;
    thankYou: string;
  };
  auth: {
    loginTitle: string;
    registerTitle: string;
    forgotTitle: string;
    resetTitle: string;
    email: string;
    password: string;
    fullName: string;
    phone: string;
    country: string;
    signIn: string;
    createAccount: string;
    forgotLink: string;
  };
  footer: {
    rights: string;
    markets: string;
  };
}

export const DICTIONARIES: Record<Language, Dictionary> = {
  en: {
    brand: {
      name: "Moments & Magic",
      tagline: "Don’t Just Send an Invitation. Send an Experience.",
    },
    nav: {
      home: "Home",
      gallery: "Designs",
      categories: "Categories",
      packages: "Packages",
      order: "Order Now",
      dashboard: "My Account",
      admin: "Admin",
      login: "Sign In",
      register: "Register",
      logout: "Sign Out",
      demoInvitation: "Live Demo",
    },
    hero: {
      badge: "Sri Lanka & International Luxury Digital Invitations",
      headline: "Make Every Moment Unforgettable.",
      subheadline:
        "Bespoke animated digital invitations crafted with wax-seal elegance, curated ambient music, live countdowns, and effortless RSVP tracking — delivered as your own personal URL.",
      exploreBtn: "Explore Designs",
      createBtn: "Create Your Invitation",
      previewLabel: "Tap to experience Emma’s 25th Demo",
    },
    sections: {
      categoriesTitle: "Curated Celebration Collections",
      categoriesSubtitle: "Thoughtfully designed interactive suites for every cherished milestone.",
      popularTitle: "Signature Invitation Designs",
      popularSubtitle: "Preview live animations and customize any template for your event.",
      interactiveDemoTitle: "Experience the Magic Live",
      interactiveDemoSubtitle:
        "Open the wax-sealed envelope below to feel how your guests experience your invitation on mobile and desktop.",
      howItWorksTitle: "How Moments & Magic Works",
      howItWorksSubtitle: "Four effortless steps from design selection to sharing your personal invitation URL.",
      packagesTitle: "Tailored Packages & Pricing",
      packagesSubtitle: "Transparent pricing in Sri Lankan Rupees (LKR) and US Dollars (USD).",
      testimonialsTitle: "Client Stories & Sample Showcase",
      testimonialsNotice: "Illustrative sample feedback for showcase demonstration purposes.",
      faqTitle: "Frequently Asked Questions",
      faqSubtitle: "Everything you need to know about bilingual invitations, delivery, and RSVPs.",
      contactTitle: "Speak With Our Design Concierge",
      contactSubtitle: "Planning a destination wedding or custom celebration? Reach us anytime.",
    },
    steps: {
      step1Title: "1. Choose Your Design",
      step1Desc: "Browse animated birthday, wedding, anniversary, baby shower, and greeting templates.",
      step2Title: "2. Share Event Details",
      step2Desc: "Submit names, venue, map link, message, language, and favorite photos in minutes.",
      step3Title: "3. Bespoke Crafting",
      step3Desc: "Our studio personalizes animations, typography, music, and bilingual text with care.",
      step4Title: "4. Share Your Unique URL",
      step4Desc: "Send your custom link over WhatsApp or email and track guest RSVPs effortlessly.",
    },
    actions: {
      viewDemo: "View Demo",
      customize: "Customize",
      selectPackage: "Select Package",
      openInvitation: "Open Invitation",
      copyLink: "Copy Invitation Link",
      copied: "Copied!",
      submitOrder: "Submit Invitation Order",
      requestRevision: "Request Revision",
      submitRsvp: "Confirm RSVP",
      saveChanges: "Save Changes",
      publish: "Publish Invitation",
      unpublish: "Unpublish",
      exportCsv: "Export CSV",
      searchPlaceholder: "Search templates by name or style...",
      allCategories: "All Designs",
    },
    orderForm: {
      title: "Create Your Bespoke Invitation",
      subtitle: "Complete your event details below. Our design studio reviews every order within hours.",
      customerName: "Your Full Name",
      email: "Email Address",
      contactNumber: "WhatsApp / Contact Number",
      country: "Country",
      preferredLanguage: "Invitation Language",
      eventType: "Event Category",
      selectedTemplate: "Invitation Template",
      selectedPackage: "Selected Package",
      personName: "Celebrant / Bride or Groom Name",
      partnerName: "Partner’s Name (Optional)",
      eventDate: "Event Date",
      eventTime: "Event Time",
      eventVenue: "Venue Name & Address",
      googleMapsUrl: "Google Maps Link (Optional)",
      invitationMessage: "Personalized Invitation Message",
      preferredColors: "Preferred Color Palette (Optional)",
      additionalInstructions: "Special Notes or Music Preference",
      photoUpload: "Upload Photos (JPG, PNG, WebP — max 5MB each)",
      currencyLabel: "Billing Currency",
      submitting: "Submitting your order...",
    },
    rsvp: {
      heading: "Kindly Respond (RSVP)",
      subheading: "Please let us know if you will be able to join the celebration.",
      guestName: "Your Full Name",
      guestEmail: "Email Address (Optional)",
      attendance: "Will you attend?",
      yes: "Yes, I'll attend.",
      no: "Sorry, I can't attend.",
      maybe: "Maybe.",
      attendeeCount: "Number of Guests",
      message: "Warm Wishes or Dietary Notes (Optional)",
      thankYou: "Thank you! Your RSVP has been recorded.",
    },
    auth: {
      loginTitle: "Welcome Back",
      registerTitle: "Create Your Customer Account",
      forgotTitle: "Reset Your Password",
      resetTitle: "Choose a New Password",
      email: "Email Address",
      password: "Password",
      fullName: "Full Name",
      phone: "Contact Number",
      country: "Country",
      signIn: "Sign In",
      createAccount: "Create Account",
      forgotLink: "Forgot your password?",
    },
    footer: {
      rights: "Moments & Magic. Crafted with elegance.",
      markets: "Serving Sri Lanka, United States, United Kingdom, Canada, Australia & Worldwide.",
    },
  },
  si: {
    brand: {
      name: "Moments & Magic",
      tagline: "ආරාධනාවක් පමණක් නොව, සුන්දර අත්දැකීමක් යවන්න.",
    },
    nav: {
      home: "මුල් පිටුව",
      gallery: "නිර්මාණ",
      categories: "වර්ග",
      packages: "පැකේජ",
      order: "ඇණවුම් කරන්න",
      dashboard: "මගේ ගිණුම",
      admin: "පාලක පුවරුව",
      login: "පිවිසෙන්න",
      register: "ලියාපදිංචි වන්න",
      logout: "පිටවන්න",
      demoInvitation: "සජීවී ආදර්ශනය",
    },
    hero: {
      badge: "ශ්‍රී ලංකාව සහ ලොව පුරා සුඛෝපභෝගී ඩිජිටල් ආරාධනා",
      headline: "සෑම මොහොතක්ම අමතක නොවන මතකයක් කරන්න.",
      subheadline:
        "ලියුම් කවර සජීවීකරණ, පසුබිම් සංගීතය, ගණන් කිරීමේ ඔරලෝසු සහ RSVP පහසුකම් සහිත ඔබේම පෞද්ගලික ඩිජිටල් ආරාධනා සබැඳියක් ලබා ගන්න.",
      exploreBtn: "නිර්මාණ බලන්න",
      createBtn: "ආරාධනාව සාදන්න",
      previewLabel: "එමාගේ 25 වන උපන්දින ආදර්ශනය බලන්න",
    },
    sections: {
      categoriesTitle: "විශේෂ උත්සව එකතුව",
      categoriesSubtitle: "ඔබේ ජීවිතයේ සෑම සුන්දර අවස්ථාවක් සඳහාම අලංකාර ඩිජිටල් ආරාධනා.",
      popularTitle: "ජනප්‍රිය ආරාධනා නිර්මාණ",
      popularSubtitle: "සජීවී ආදර්ශන නරඹා ඔබේ උත්සවයට ගැලපෙන ලෙස සකස් කර ගන්න.",
      interactiveDemoTitle: "සජීවී අත්දැකීම අත්විඳින්න",
      interactiveDemoSubtitle:
        "පහත ලියුම් කවරය විවෘත කර ඔබේ අමුත්තන්ට ආරාධනාව දිස්වන ආකාරය අත්විඳින්න.",
      howItWorksTitle: "Moments & Magic ක්‍රියාත්මක වන ආකාරය",
      howItWorksSubtitle: "නිර්මාණය තේරීමේ සිට ඔබේම URL සබැඳිය බෙදාගැනීම දක්වා පියවර හතරක්.",
      packagesTitle: "පැකේජ සහ මිල ගණන්",
      packagesSubtitle: "ශ්‍රී ලංකා රුපියල් (LKR) සහ ඇමරිකානු ඩොලර් (USD) මගින් පැහැදිලි මිල ගණන්.",
      testimonialsTitle: "ආදර්ශන ප්‍රතිචාර",
      testimonialsNotice: "මෙම වෙබ් අඩවියේ ප්‍රදර්ශනය සඳහා යොදාගත් ආදර්ශන සටහන් වේ.",
      faqTitle: "නිතර අසන ප්‍රශ්න",
      faqSubtitle: "ද්විභාෂා ආරාධනා, බෙදාහැරීම සහ RSVP පිළිබඳ සියලු විස්තර.",
      contactTitle: "අපගේ නිර්මාණ උපදේශකයින් අමතන්න",
      contactSubtitle: "විශේෂ උත්සවයක් සැලසුම් කරනවාද? ඕනෑම වේලාවක අප හා සම්බන්ධ වන්න.",
    },
    steps: {
      step1Title: "1. නිර්මාණය තෝරන්න",
      step1Desc: "උපන්දින, මංගල, සංවත්සර, බේබි ෂවර් සහ සුභ පැතුම් ආකෘති තෝරා ගන්න.",
      step2Title: "2. උත්සව විස්තර ලබා දෙන්න",
      step2Desc: "නම්, ස්ථානය, සිතියම් සබැඳිය, පණිවිඩය සහ ඡායාරූප පහසුවෙන් ඇතුළත් කරන්න.",
      step3Title: "3. අලංකාර නිමාව",
      step3Desc: "අපගේ කණ්ඩායම ඔබේ වර්ණ, සංගීතය සහ සිංහල/ඉංග්‍රීසි පෙළ සකසා දෙයි.",
      step4Title: "4. ඔබේ URL සබැඳිය යවන්න",
      step4Desc: "WhatsApp හරහා අමුත්තන්ට යවා RSVP ප්‍රතිචාර පහසුවෙන් බලාගන්න.",
    },
    actions: {
      viewDemo: "ආදර්ශනය බලන්න",
      customize: "තෝරා ඇණවුම් කරන්න",
      selectPackage: "පැකේජය තෝරන්න",
      openInvitation: "ආරාධනාව විවෘත කරන්න",
      copyLink: "සබැඳිය පිටපත් කරන්න",
      copied: "පිටපත් විය!",
      submitOrder: "ඇණවුම යොමු කරන්න",
      requestRevision: "සංශෝධනයක් ඉල්ලන්න",
      submitRsvp: "RSVP තහවුරු කරන්න",
      saveChanges: "වෙනස්කම් සුරකින්න",
      publish: "ප්‍රකාශයට පත් කරන්න",
      unpublish: "ප්‍රකාශනය ඉවත් කරන්න",
      exportCsv: "CSV බාගත කරන්න",
      searchPlaceholder: "නිර්මාණයේ නමින් සොයන්න...",
      allCategories: "සියලුම නිර්මාණ",
    },
    orderForm: {
      title: "ඔබේ විශේෂ ආරාධනාව නිර්මාණය කරන්න",
      subtitle: "පහත විස්තර සම්පූර්ණ කරන්න. අපගේ නිර්මාණ ශිල්පීන් ඉක්මනින් ඔබේ ඇණවුම පරීක්ෂා කරනු ඇත.",
      customerName: "ඔබේ සම්පූර්ණ නම",
      email: "විද්‍යුත් තැපැල් ලිපිනය",
      contactNumber: "WhatsApp / දුරකථන අංකය",
      country: "රට",
      preferredLanguage: "ආරාධනාවේ භාෂාව",
      eventType: "උත්සව වර්ගය",
      selectedTemplate: "තෝරාගත් ආකෘතිය",
      selectedPackage: "තෝරාගත් පැකේජය",
      personName: "ප්‍රධාන අමුත්තාගේ / මනාලිය හෝ මනාලයාගේ නම",
      partnerName: "සහකරුගේ නම (විකල්ප)",
      eventDate: "උත්සව දිනය",
      eventTime: "උත්සව වේලාව",
      eventVenue: "ස්ථානය සහ ලිපිනය",
      googleMapsUrl: "Google Maps සබැඳිය (විකල්ප)",
      invitationMessage: "ආරාධනා පණිවිඩය",
      preferredColors: "කැමති වර්ණ (විකල්ප)",
      additionalInstructions: "විශේෂ උපදෙස් හෝ සංගීත තේරීම",
      photoUpload: "ඡායාරූප උඩුගත කරන්න (JPG, PNG, WebP — උපරිම 5MB)",
      currencyLabel: "මුදල් වර්ගය",
      submitting: "ඇණවුම යොමු වෙමින් පවතී...",
    },
    rsvp: {
      heading: "පැමිණීම තහවුරු කරන්න (RSVP)",
      subheading: "ඔබට මෙම සැමරුමට සහභාගී විය හැකිදැයි අපට දන්වන්න.",
      guestName: "ඔබේ සම්පූර්ණ නම",
      guestEmail: "විද්‍යුත් තැපෑල (විකල්ප)",
      attendance: "ඔබ සහභාගී වන්නේද?",
      yes: "ඔව්, මම සහභාගී වෙමි.",
      no: "කණගාටුයි, මට සහභාගී විය නොහැක.",
      maybe: "බොහෝ විට සහභාගී වෙමි.",
      attendeeCount: "සහභාගී වන පිරිස",
      message: "සුභ පැතුම් හෝ විශේෂ සටහන් (විකල්ප)",
      thankYou: "ස්තූතියි! ඔබේ RSVP ප්‍රතිචාරය සටහන් කර ගන්නා ලදී.",
    },
    auth: {
      loginTitle: "නැවත සාදරයෙන් පිළිගනිමු",
      registerTitle: "පාරිභෝගික ගිණුමක් සාදන්න",
      forgotTitle: "මුරපදය යළි සකසන්න",
      resetTitle: "නව මුරපදයක් ඇතුළත් කරන්න",
      email: "විද්‍යුත් තැපෑල",
      password: "මුරපදය",
      fullName: "සම්පූර්ණ නම",
      phone: "දුරකථන අංකය",
      country: "රට",
      signIn: "පිවිසෙන්න",
      createAccount: "ගිණුම සාදන්න",
      forgotLink: "මුරපදය අමතකද?",
    },
    footer: {
      rights: "Moments & Magic. අලංකාරයෙන් නිමවන ලදී.",
      markets: "ශ්‍රී ලංකාව, ඇමරිකාව, එක්සත් රාජධානිය, කැනඩාව, ඕස්ට්‍රේලියාව සහ ලොව පුරා සේවාවන්.",
    },
  },
};
