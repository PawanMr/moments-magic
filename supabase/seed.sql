-- ==============================================================================
-- MOMENTS & MAGIC - SEED DATA (DEMO & INITIAL CATALOG)
-- Note: Demo invitations and sample content are clearly labeled as demo examples.
-- ==============================================================================

-- 1. CATEGORIES
INSERT INTO public.categories (slug, name_en, name_si, description_en, description_si, cover_image, display_order)
VALUES
  ('birthday', 'Birthday', 'උපන්දින ආරාධනා', 'Animated milestone birthdays, surprise soirées, and magical celebrations.', 'සජීවී උපන්දින සැමරුම් සහ අලංකාර ආරාධනා පත්‍ර.', '/images/cat-birthday.svg', 1),
  ('wedding', 'Wedding', 'මංගල ආරාධනා', 'Luxury interactive wedding suites with floral reveals, timelines, and RSVPs.', 'සජීවී මල් සැරසිලි සහ RSVP පහසුකම් සහිත සුඛෝපභෝගී මංගල ආරාධනා.', '/images/cat-wedding.svg', 2),
  ('anniversary', 'Anniversary', 'සංවත්සර ආරාධනා', 'Romantic milestone anniversary experiences celebrating years of love.', 'ආදරණීය විවාහ සංවත්සර සැමරුම් සඳහා රොමැන්ටික ඩිජිටල් ආරාධනා.', '/images/cat-anniversary.svg', 3),
  ('baby-shower', 'Baby Shower', 'බේබි ෂවර් ආරාධනා', 'Dreamy pastel invitations with floating clouds, stars, and warm wishes.', 'මෘදු වර්ණ සහ අලංකාර සජීවීකරණ සහිත බේබි ෂවර් ආරාධනා.', '/images/cat-baby-shower.svg', 4),
  ('graduation', 'Graduation', 'උපාධි උත්සව ආරාධනා', 'Refined academic milestone announcements and celebration dinner invites.', 'උපාධි ප්‍රදානෝත්සව සහ සැමරුම් රාත්‍රී භෝජන සංග්‍රහ ආරාධනා.', '/images/cat-graduation.svg', 5),
  ('engagement', 'Engagement', 'විවාහ ගිවිස ගැනීම්', 'Heirloom-inspired engagement announcements and save-the-date experiences.', 'විවාහ ගිවිස ගැනීමේ උත්සව සඳහා අලංකාර ආරාධනා.', '/images/cat-engagement.svg', 6),
  ('greeting-cards', 'Greeting Cards', 'සුභ පැතුම් පත්', 'Bespoke animated greeting cards for seasons, Eid, Avurudu, and milestones.', 'උත්සව සහ විශේෂ අවස්ථා සඳහා සජීවී ඩිජිටල් සුභ පැතුම් පත්.', '/images/cat-greeting.svg', 7)
ON CONFLICT (slug) DO NOTHING;

-- 2. PACKAGES
INSERT INTO public.packages (slug, name_en, name_si, description_en, description_si, features_en, features_si, price_lkr, price_usd, discount_percent, is_popular, display_order)
VALUES
  (
    'essential-elegance',
    'Essential Elegance',
    'අත්‍යවශ්‍ය අලංකාරය',
    'Perfect for intimate birthdays, showers, and personal greetings with interactive reveal.',
    'කුඩා උපන්දින සහ සුභ පැතුම් සඳහා වඩාත් සුදුසුයි.',
    '["Animated envelope opening", "Personalized event details & countdown", "Google Maps venue link", "English or Sinhala localization", "Standard RSVP form (up to 75 guests)"]'::jsonb,
    '["සජීවී ලියුම් කවර විවෘත කිරීම", "පෞද්ගලික විස්තර සහ ගණන් කිරීමේ ඔරලෝසුව", "Google Maps ස්ථාන සබැඳිය", "ඉංග්‍රීසි හෝ සිංහල භාෂා සහාය", "RSVP පෝරමය (අමුත්තන් 75 දක්වා)"]'::jsonb,
    4500, 19, 0, FALSE, 1
  ),
  (
    'signature-experience',
    'Signature Experience',
    'විශේෂිත අත්දැකීම',
    'Our most-loved interactive suite with photo gallery, background music, and custom colors.',
    'ඡායාරූප ගැලරිය, පසුබිම් සංගීතය සහ වර්ණ තේරීම් සහිත ජනප්‍රියම පැකේජය.',
    '["Everything in Essential", "Custom color palette & typography", "Curated background music player", "Up to 8-photo gallery showcase", "Unlimited RSVP tracking & CSV export", "1 complimentary design revision"]'::jsonb,
    '["Essential හි සියලුම පහසුකම්", "වර්ණ සහ අකුරු රටා අභිරුචිකරණය", "පසුබිම් සංගීත පාලකය", "ඡායාරූප 8 ක් දක්වා ගැලරිය", "සීමා රහිත RSVP සහ CSV බාගත කිරීම", "නොමිලේ සංශෝධන 1 ක්"]'::jsonb,
    8500, 35, 0, TRUE, 2
  ),
  (
    'royal-bespoke-suite',
    'Royal Bespoke Suite',
    'රාජකීය විශේෂ පැකේජය',
    'Full bilingual luxury suite designed for weddings & grand international celebrations.',
    'මංගල උත්සව සහ මහා සැමරුම් සඳහා ද්විභාෂා සුඛෝපභෝගී පැකේජය.',
    '["Full bilingual English + Sinhala toggle", "Ceremony & Reception dual schedules", "Up to 15-photo editorial gallery", "Custom slug URL (e.g. /i/your-names)", "Priority 24-hour delivery", "3 complimentary revisions + concierge support"]'::jsonb,
    '["ඉංග්‍රීසි සහ සිංහල ද්විභාෂා මාරුව", "උත්සව සහ පිළිගැනීමේ කාලසටහන්", "ඡායාරූප 15 ක් දක්වා ගැලරිය", "විශේෂ URL ලිපිනය", "පැය 24 ක ප්‍රමුඛතා සේවාව", "නොමිලේ සංශෝධන 3 ක්"]'::jsonb,
    14500, 59, 10, FALSE, 3
  )
ON CONFLICT (slug) DO NOTHING;

-- 3. TEMPLATES (14 Templates across all 7 categories)
INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'champagne-soiree-birthday', 'Champagne Soirée', 'ෂැම්පේන් උපන්දින සැමරුම', 'Golden confetti, animated birthday cake, and wax-sealed envelope reveal.', 'රන්වන් සැරසිලි, සජීවී කේක් සහ ලියුම් කවර විවෘත කිරීම.', 'birthday', '/images/cat-birthday.svg', 'envelope-confetti', 5500, 24, TRUE
FROM public.categories WHERE slug = 'birthday' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'rose-velvet-25th', 'Rose Velvet Milestone', 'රෝස් වෙල්වට් උපන්දින', 'Floating dusty rose balloons, candle glow, and milestone photo story.', 'රෝස පැහැති බැලූන සහ ඡායාරූප ගැලරිය.', 'birthday', '/images/birthday-demo-1.svg', 'balloon-float', 6500, 29, TRUE
FROM public.categories WHERE slug = 'birthday' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'starlight-garden-birthday', 'Starlight Garden Party', 'තාරකා උද්‍යාන උපන්දින', 'Botanical twilight sparkles with interactive gift & RSVP experience.', 'තාරකා ආලෝකය සහිත අලංකාර උද්‍යාන උපන්දින ආරාධනාව.', 'birthday', '/images/cat-birthday.svg', 'sparkle-reveal', 4500, 19, FALSE
FROM public.categories WHERE slug = 'birthday' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'ivory-peony-wedding', 'Ivory Peony Atelier', 'අයිවරි පියෝනි මංගල', 'Signature wax-sealed wedding suite with blooming florals and dual ceremony timeline.', 'මල් සැරසිලි සහ උත්සව කාලසටහන සහිත මංගල ආරාධනාව.', 'wedding', '/images/cat-wedding.svg', 'floral-envelope', 12500, 49, TRUE
FROM public.categories WHERE slug = 'wedding' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'kandyan-gold-royal', 'Ceylon Gold Heritage', 'ලංකා රන් උරුම මංගල', 'Sri Lankan luxury heritage motifs blended with modern ivory minimalism.', 'ශ්‍රී ලාංකේය සාම්ප්‍රදායික රන් රටා සහ නවීන මංගල ආරාධනාව.', 'wedding', '/images/hero-celebration.svg', 'royal-crest', 14500, 59, TRUE
FROM public.categories WHERE slug = 'wedding' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'blush-silk-monogram', 'Blush Silk Monogram', 'බ්ලෂ් සිල්ක් මංගල', 'Romantic monogrammed crest, couple gallery, and champagne gold accents.', 'රොමැන්ටික මොනොග්‍රෑම් සහ යුවල ඡායාරූප ගැලරිය.', 'wedding', '/images/couple-demo-1.svg', 'silk-reveal', 11500, 45, FALSE
FROM public.categories WHERE slug = 'wedding' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'candlelight-vows-anniversary', 'Candlelight Vows', 'ඉටිපන්දම් සංවත්සර', 'Floating hearts, warm bokeh, and an intimate timeline of shared memories.', 'පාවෙන හදවත් සහ ආදරණීය මතක සටහන් ගැලරිය.', 'anniversary', '/images/cat-anniversary.svg', 'hearts-glow', 7500, 32, TRUE
FROM public.categories WHERE slug = 'anniversary' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'golden-jubilee-rose', 'Golden Jubilee Rose', 'රන් ජුබිලි සංවත්සර', 'Timeless champagne and deep rose editorial suite for 25th & 50th milestones.', '25 වන සහ 50 වන සංවත්සර සඳහා සුඛෝපභෝගී ආරාධනාව.', 'anniversary', '/images/couple-demo-1.svg', 'gold-shimmer', 8500, 35, FALSE
FROM public.categories WHERE slug = 'anniversary' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'cloud-nine-baby-shower', 'Cloud Nine Whisper', 'වලාකුළු බේබි ෂවර්', 'Soft drifting pastel clouds, twinkling stars, and gentle lullaby atmosphere.', 'පාවෙන වලාකුළු සහ දිලිසෙන තරු සහිත බේබි ෂවර් ආරාධනාව.', 'baby-shower', '/images/cat-baby-shower.svg', 'clouds-stars', 5500, 24, TRUE
FROM public.categories WHERE slug = 'baby-shower' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'little-moonbeam-shower', 'Little Moonbeam', 'පුංචි සඳ එළිය', 'Warm ivory crescent moon and botanical wreath for modern baby celebrations.', 'පුංචි සඳ සහ මල් වඩම සහිත අලංකාර ආරාධනාව.', 'baby-shower', '/images/cat-baby-shower.svg', 'moon-gentle', 5500, 24, FALSE
FROM public.categories WHERE slug = 'baby-shower' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'laurel-crest-graduation', 'Laurel Crest Honors', 'ගෞරව උපාධි ආරාධනාව', 'Gold laurel wreath crest and celebratory confetti for university graduates.', 'රන්වන් ලෝරල් සලකුණ සහිත උපාධි උත්සව ආරාධනාව.', 'graduation', '/images/cat-graduation.svg', 'crest-confetti', 5500, 24, FALSE
FROM public.categories WHERE slug = 'graduation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'velvet-ring-engagement', 'Velvet Promise', 'වෙල්වට් ගිවිස ගැනීම', 'Dusty rose ring box motif, romantic countdown, and dual-family welcome.', 'රෝස වෙල්වට් සහ යුවලගේ පිළිගැනීමේ පණිවිඩය.', 'engagement', '/images/cat-engagement.svg', 'floral-envelope', 8500, 35, TRUE
FROM public.categories WHERE slug = 'engagement' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'botanical-gold-greeting', 'Botanical Gold Wishes', 'රන් මල් සුභ පැතුම', 'Animated keepsake greeting card for Sinhala & Tamil New Year, Eid, or Christmas.', 'අලුත් අවුරුදු, නත්තල් සහ විශේෂ දින සඳහා සුභ පැතුම් පත.', 'greeting-card', '/images/cat-greeting.svg', 'envelope-reveal', 3500, 15, FALSE
FROM public.categories WHERE slug = 'greeting-cards' ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.templates (category_id, slug, name_en, name_si, description_en, description_si, template_type, cover_image, animation_style, price_lkr, price_usd, is_featured)
SELECT id, 'warm-gratitude-card', 'Warm Gratitude Note', 'කෘතඥතා සුභ පැතුම', 'Heartfelt animated thank-you and milestone wishes card with custom music.', 'සංගීතය සහිත හදවතේ සුභ පැතුම් පත.', 'greeting-card', '/images/hero-celebration.svg', 'sparkle-reveal', 3500, 15, FALSE
FROM public.categories WHERE slug = 'greeting-cards' ON CONFLICT (slug) DO NOTHING;

-- 4. FAQS
INSERT INTO public.faqs (question_en, question_si, answer_en, answer_si, category, display_order)
VALUES
  (
    'How quickly will I receive my personalized invitation link?',
    'මගේ පෞද්ගලික ආරාධනා සබැඳිය කොපමණ ඉක්මනින් ලැබේද?',
    'Most Essential & Signature invitations are crafted and delivered within 24–48 hours after order confirmation. Royal Bespoke orders receive priority 24-hour concierge delivery.',
    'බොහෝ ආරාධනා ඇණවුම් තහවුරු කිරීමෙන් පැය 24–48 ක් ඇතුළත ලබා දෙනු ලැබේ. Royal Bespoke සඳහා පැය 24 ක ප්‍රමුඛතා සේවාව හිමිවේ.',
    'delivery', 1
  ),
  (
    'Can guests view the invitation on any phone without installing an app?',
    'අමුත්තන්ට කිසිදු App එකක් ස්ථාපනය නොකර දුරකථනයෙන් මෙය බැලිය හැකිද?',
    'Yes! Every invitation opens directly in WhatsApp, Instagram, Safari, Chrome, or any modern browser on iPhone, Android, tablet, and desktop with zero downloads.',
    'ඔව්! ඕනෑම iPhone, Android, ටැබ්ලට් හෝ පරිගණක බ්‍රවුසරයකින් කිසිදු App එකක් නොමැතිව WhatsApp හරහා කෙලින්ම විවෘත කළ හැක.',
    'experience', 2
  ),
  (
    'Do you support both English and Sinhala invitations?',
    'ඉංග්‍රීසි සහ සිංහල භාෂා දෙකෙන්ම ආරාධනා සාදා ගත හැකිද?',
    'Absolutely. You can order your invitation in English, Sinhala, or both with an instant bilingual language switch for international and Sri Lankan guests.',
    'අනිවාර්යයෙන්ම. ඔබට ඉංග්‍රීසි, සිංහල හෝ භාෂා දෙකම මාරු කළ හැකි ද්විභාෂා ආරාධනා ලෙස ඇණවුම් කළ හැක.',
    'languages', 3
  ),
  (
    'How does the RSVP tracking work?',
    'RSVP පහසුකම ක්‍රියාත්මක වන්නේ කෙසේද?',
    'Guests confirm their attendance and party size directly inside your invitation. Confirmed guest counts and messages appear securely in our dashboard with CSV export.',
    'අමුත්තන්ට ආරාධනාව තුළින්ම පැමිණීම තහවුරු කළ හැකි අතර සියලු විස්තර CSV ලෙස බාගත කළ හැක.',
    'rsvp', 4
  ),
  (
    'Which payment methods are supported for Sri Lanka and international orders?',
    'ශ්‍රී ලංකාව සහ විදේශීය ඇණවුම් සඳහා ගෙවීම් ක්‍රම මොනවාද?',
    'Sri Lankan customers can pay in LKR via PayHere / local cards & bank transfer verification, while international clients in the US, UK, Canada, and Australia can pay securely in USD via Stripe.',
    'ශ්‍රී ලංකාව සඳහා LKR මගින් PayHere හරහාද, විදේශීය ගනුදෙනුකරුවන් සඳහා USD මගින් Stripe හරහාද ආරක්ෂිතව ගෙවීම් කළ හැක.',
    'payments', 5
  )
ON CONFLICT DO NOTHING;

-- 5. SITE SETTINGS
INSERT INTO public.site_settings (key, value)
VALUES
  ('announcement_bar', '{"en": "Demo Showcase Ready — Custom Bilingual English & Sinhala Invitations Delivered Worldwide", "si": "ලොව පුරා ඉංග්‍රීසි සහ සිංහල සජීවී ඩිජිටල් ආරාධනා පැය 24–48 කින් ඔබේ අතට", "enabled": true}'::jsonb),
  ('hero', '{"headline_en": "Make Every Moment Unforgettable.", "headline_si": "සෑම මොහොතක්ම අමතක නොවන මතකයක් කරන්න.", "subheadline_en": "Bespoke animated digital invitations crafted with wax-seal elegance, curated music, live countdowns, and effortless RSVP tracking for Sri Lanka & worldwide celebrations.", "subheadline_si": "ශ්‍රී ලංකාව සහ ලොව පුරා සැමරුම් සඳහා සජීවී සංගීතය, ගණන් කිරීමේ ඔරලෝසු සහ RSVP සහිත අලංකාර ඩිජිටල් ආරාධනා."}'::jsonb),
  ('contact', '{"email": "conciergemomentsandmagic@gmail.com", "phone_lk": "+94 77 000 0000", "whatsapp": "+94 77 000 0000", "studio_hours": "Mon – Sat, 9:00 AM – 8:00 PM IST"}'::jsonb)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 6. DEMO PUBLISHED INVITATIONS (Clearly labeled as demo examples)
INSERT INTO public.invitations (slug, title, template_type, language, status, is_demo, published_at, config)
VALUES
  (
    'emma-25th-birthday',
    'Emma’s 25th Champagne Soirée (Demo)',
    'birthday',
    'en',
    'published',
    TRUE,
    NOW(),
    '{
      "demoLabel": "Sample Demo Invitation",
      "eventTitle": "A Quarter Century of Grace",
      "eventTitleSi": "සුන්දර විසිපස්වන උපන්දින සැමරුම",
      "personName": "Emma Perera",
      "personNameSi": "එමා පෙරේරා",
      "ageOrMilestone": "25th Birthday",
      "eventDate": "2027-06-18",
      "eventTime": "7:00 PM",
      "venueName": "Galle Face Hotel — Regency Terrace",
      "venueAddress": "2 Galle Road, Colombo 03, Sri Lanka",
      "googleMapsUrl": "https://maps.google.com/?q=Galle+Face+Hotel+Colombo",
      "message": "Join us under the golden ocean twilight for champagne, candlelight, and a joyful toast to Emma turning twenty-five.",
      "messageSi": "එමාගේ 25 වන උපන්දින සැමරුම සඳහා ගාලු මුවදොර හෝටලයේදී අප හා එක්වන ලෙස ආදරයෙන් ආරාධනා කරමු.",
      "dressCode": "Champagne, Ivory & Dusty Rose",
      "palette": { "primary": "#C68F91", "accent": "#C5A46D", "background": "#FFFCF8", "text": "#352923" },
      "animationsEnabled": true,
      "countdownEnabled": true,
      "rsvpEnabled": true,
      "musicTrack": "champagne-waltz",
      "photos": ["/images/birthday-demo-1.svg", "/images/cat-birthday.svg", "/images/hero-celebration.svg"]
    }'::jsonb
  ),
  (
    'kavinda-and-nethmi-wedding',
    'Kavinda & Nethmi Wedding Suite (Demo)',
    'wedding',
    'en',
    'published',
    TRUE,
    NOW(),
    '{
      "demoLabel": "Sample Demo Invitation",
      "eventTitle": "The Wedding Celebration of",
      "eventTitleSi": "මංගල ආරාධනාව",
      "personName": "Kavinda",
      "partnerName": "Nethmi",
      "personNameSi": "කවින්ද",
      "partnerNameSi": "නෙත්මි",
      "eventDate": "2027-08-22",
      "eventTime": "9:30 AM",
      "venueName": "Shangri-La Colombo — Grand Ballroom",
      "venueAddress": "1 Galle Face, Colombo 02, Sri Lanka",
      "ceremonyDetails": "Poruwa Ceremony at 9:30 AM — Lotus Pavilion",
      "receptionDetails": "Evening Champagne Reception at 6:30 PM — Grand Ballroom",
      "googleMapsUrl": "https://maps.google.com/?q=Shangri-La+Colombo",
      "message": "With the blessings of our beloved families, we warmly invite you to witness our vows and celebrate the beginning of our forever.",
      "messageSi": "අප දෙමාපියන්ගේ ආශිර්වාදය මධ්‍යයේ අපගේ විවාහ මංගල උත්සවයට ඔබ සැමට ගෞරවයෙන් ආරාධනා කර සිටිමු.",
      "dressCode": "Formal / Traditional Ivory & Gold",
      "palette": { "primary": "#C5A46D", "accent": "#C68F91", "background": "#FFFCF8", "text": "#352923" },
      "animationsEnabled": true,
      "countdownEnabled": true,
      "rsvpEnabled": true,
      "musicTrack": "ivory-serenade",
      "photos": ["/images/couple-demo-1.svg", "/images/cat-wedding.svg", "/images/hero-celebration.svg"]
    }'::jsonb
  ),
  (
    'rohan-and-amaya-anniversary',
    'Rohan & Amaya 10th Anniversary (Demo)',
    'anniversary',
    'en',
    'published',
    TRUE,
    NOW(),
    '{
      "demoLabel": "Sample Demo Invitation",
      "eventTitle": "Ten Years of Love & Laughter",
      "eventTitleSi": "දස වසරක ආදරණීය සංවත්සරය",
      "personName": "Rohan",
      "partnerName": "Amaya",
      "ageOrMilestone": "10th Anniversary",
      "eventDate": "2027-05-14",
      "eventTime": "7:30 PM",
      "venueName": "Tintagel Colombo — Courtyard Garden",
      "venueAddress": "65 Rosmead Place, Colombo 07",
      "googleMapsUrl": "https://maps.google.com/?q=Tintagel+Colombo",
      "message": "A decade of shared mornings, distant horizons, and endless grace. Come raise a glass with us beneath the lanterns.",
      "messageSi": "දස වසරක ආදරණීය ගමන සමරන අපගේ රාත්‍රී භෝජන සංග්‍රහයට ඔබට ආදරයෙන් ආරාධනා.",
      "dressCode": "Romantic Cocktail Attire",
      "palette": { "primary": "#A66C72", "accent": "#C5A46D", "background": "#F6EDE5", "text": "#352923" },
      "animationsEnabled": true,
      "countdownEnabled": true,
      "rsvpEnabled": true,
      "musicTrack": "candlelight-nocturne",
      "photos": ["/images/cat-anniversary.svg", "/images/couple-demo-1.svg"]
    }'::jsonb
  ),
  (
    'baby-arav-shower',
    'Welcome Baby Arav Shower (Demo)',
    'baby-shower',
    'en',
    'published',
    TRUE,
    NOW(),
    '{
      "demoLabel": "Sample Demo Invitation",
      "eventTitle": "A Little Star Is On The Way",
      "eventTitleSi": "පුංචි තාරකාවක් පිළිගැනීමේ සැමරුම",
      "personName": "Dilani & Kasun",
      "ageOrMilestone": "Baby Shower",
      "eventDate": "2027-04-10",
      "eventTime": "3:30 PM",
      "venueName": "The Sooriya Village — Conservatory",
      "venueAddress": "49 Skelton Road, Colombo 05",
      "googleMapsUrl": "https://maps.google.com/?q=Colombo+05+Sri+Lanka",
      "message": "Join us for pastel afternoon tea, sweet wishes, and joyful anticipation as we prepare to welcome our little miracle.",
      "messageSi": "අපේ පුංචි කිරිකැටියා පිළිගැනීමේ සුන්දර සවස් යාමයට එක්වන්න.",
      "dressCode": "Soft Pastels, Cream & Sage",
      "palette": { "primary": "#C68F91", "accent": "#C5A46D", "background": "#FFFCF8", "text": "#352923" },
      "animationsEnabled": true,
      "countdownEnabled": true,
      "rsvpEnabled": true,
      "musicTrack": "starlight-lullaby",
      "photos": ["/images/cat-baby-shower.svg"]
    }'::jsonb
  ),
  (
    'nadia-graduation-2026',
    'Nadia’s Graduation Celebration (Demo)',
    'graduation',
    'en',
    'published',
    TRUE,
    NOW(),
    '{
      "demoLabel": "Sample Demo Invitation",
      "eventTitle": "Class of 2027 Honours Dinner",
      "eventTitleSi": "උපාධි උත්සව සැමරුම් රාත්‍රී භෝජන සංග්‍රහය",
      "personName": "Nadia Wijesinghe",
      "ageOrMilestone": "BSc Honours in Architecture",
      "eventDate": "2027-07-09",
      "eventTime": "6:30 PM",
      "venueName": "Mount Lavinia Hotel — Governor’s Terrace",
      "venueAddress": "100 Hotel Road, Dehiwala-Mount Lavinia",
      "googleMapsUrl": "https://maps.google.com/?q=Mount+Lavinia+Hotel",
      "message": "Late nights turned into bright horizons. Please join family and friends to celebrate Nadia’s graduation dinner by the sea.",
      "messageSi": "නාඩියාගේ උපාධි ජයග්‍රහණය සැමරීම සඳහා ගල්කිස්ස මහ හෝටලයේදී අප හා එක්වන්න.",
      "dressCode": "Smart Evening Attire",
      "palette": { "primary": "#C5A46D", "accent": "#352923", "background": "#FFFCF8", "text": "#352923" },
      "animationsEnabled": true,
      "countdownEnabled": true,
      "rsvpEnabled": true,
      "musicTrack": "champagne-waltz",
      "photos": ["/images/cat-graduation.svg"]
    }'::jsonb
  ),
  (
    'warm-wishes-greeting-card',
    'Warm Seasonal Wishes Greeting Card (Demo)',
    'greeting-card',
    'en',
    'published',
    TRUE,
    NOW(),
    '{
      "demoLabel": "Sample Demo Greeting Card",
      "eventTitle": "Thinking of You",
      "eventTitleSi": "ඔබ වෙනුවෙන් හදවතේ සුභ පැතුම්",
      "personName": "Dear Friend",
      "personNameSi": "ආදරණීය මිතුර",
      "ageOrMilestone": "Seasonal Keepsake Greeting",
      "eventDate": "2027-04-14",
      "eventTime": "With Love",
      "venueName": "From Colombo to Wherever You Are",
      "message": "Wishing you warmth, quiet joy, radiant health, and countless unforgettable moments in the season ahead.",
      "messageSi": "එළඹෙන නව වසර සෞභාග්‍යය, සතුට සහ සාමය පිරි සුන්දර වසරක් වේවායි හදවතින්ම සුභ පතමු.",
      "palette": { "primary": "#C68F91", "accent": "#C5A46D", "background": "#FFFCF8", "text": "#352923" },
      "animationsEnabled": true,
      "countdownEnabled": false,
      "rsvpEnabled": false,
      "musicTrack": "ivory-serenade",
      "photos": ["/images/cat-greeting.svg", "/images/hero-celebration.svg"]
    }'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;
