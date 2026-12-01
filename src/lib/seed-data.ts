import type {
  Category,
  PlatformStats,
  PromptWithCategory,
  SiteSettings
} from "@/types/database";

const BASE_TIME = "2026-12-01T00:00:00.000Z";

export const SEED_CATEGORIES: Category[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "Portrait Photography",
    slug: "portrait-photography",
    description:
      "Editorial portrait prompts focused on natural facial identity, crisp skin texture, and directional lighting.",
    thumbnail_url: "/demo/cinematic-night-portrait.jpg",
    display_order: 1,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Cinematic Photography",
    slug: "cinematic-photography",
    description:
      "Atmospheric film-inspired stills with dramatic shadow depth and balanced colour grading.",
    thumbnail_url: "/demo/golden-hour-editorial.jpg",
    display_order: 2,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    name: "Fashion",
    slug: "fashion",
    description:
      "Editorial streetwear and luxury wardrobe photography prompts with authentic fabric textures.",
    thumbnail_url: "/demo/urban-streetwear-editorial.jpg",
    display_order: 3,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    name: "Street Photography",
    slug: "street-photography",
    description:
      "Candid urban scenes, wet reflections, and ambient night street lighting.",
    thumbnail_url: "/demo/cinematic-night-portrait.jpg",
    display_order: 4,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    name: "Couple Photography",
    slug: "couple-photography",
    description:
      "Intimate, natural editorial couple compositions across daylight and golden hour.",
    thumbnail_url: "/demo/golden-hour-editorial.jpg",
    display_order: 5,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    name: "Travel",
    slug: "travel",
    description:
      "Editorial travel photography prompts combining architecture, atmosphere, and authentic human presence.",
    thumbnail_url: "/demo/cinematic-travel-portrait.jpg",
    display_order: 6,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    name: "Lifestyle",
    slug: "lifestyle",
    description:
      "Warm, minimal everyday scenes in modern interiors and outdoor spaces.",
    thumbnail_url: "/demo/minimal-luxury-cafe.jpg",
    display_order: 7,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    name: "AI Video",
    slug: "ai-video",
    description:
      "Image-to-video motion prompts engineered for natural 9:16 movement without anatomical warping.",
    thumbnail_url: "/demo/cinematic-portrait-motion-poster.jpg",
    display_order: 8,
    created_at: BASE_TIME
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    name: "Aesthetic Edits",
    slug: "aesthetic-edits",
    description:
      "Tactile film toning, monochrome studies, and minimal darkroom colour treatments.",
    thumbnail_url: "/demo/urban-streetwear-editorial.jpg",
    display_order: 9,
    created_at: BASE_TIME
  }
];

function cat(slug: string) {
  const found = SEED_CATEGORIES.find((c) => c.slug === slug) ?? SEED_CATEGORIES[0];
  return { id: found.id, name: found.name, slug: found.slug };
}

export const SEED_PROMPTS: PromptWithCategory[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    title: "Cinematic Night Portrait",
    slug: "cinematic-night-portrait",
    description:
      "Transform an ordinary portrait into a dramatic cinematic night photograph with atmospheric lighting.",
    prompt_content:
      "Use the uploaded photograph as the primary identity reference. Preserve the person's actual facial features, skin tone, hairstyle and natural identity. Transform the environment into a cinematic nighttime urban street with subtle reflections, atmospheric shadows and warm streetlights. Add realistic photographic depth, natural skin texture, balanced contrast and professional colour grading. Create an authentic editorial photograph rather than an artificial-looking render. Maintain realistic proportions and natural facial details.",
    media_type: "photo",
    media_url: "/demo/cinematic-night-portrait.jpg",
    thumbnail_url: "/demo/cinematic-night-portrait.jpg",
    category_id: cat("portrait-photography").id,
    category: cat("portrait-photography"),
    ai_tools: ["ChatGPT"],
    aspect_ratio: "4:5",
    instructions:
      "Image Editing: Upload your reference photograph to ChatGPT, paste the prompt, and generate your result. Keep source lighting even for best facial preservation.",
    tags: ["night", "cinematic", "portrait", "streetlights", "editorial"],
    status: "published",
    is_featured: true,
    seo_title: "Cinematic Night Portrait — AI Photography Prompt",
    seo_description:
      "Transform an ordinary portrait into a dramatic cinematic night photograph with atmospheric lighting using ChatGPT.",
    og_image_url: "/demo/cinematic-night-portrait.jpg",
    canonical_url: null,
    published_at: "2026-11-30T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    title: "Golden Hour Editorial Portrait",
    slug: "golden-hour-editorial-portrait",
    description:
      "Create a warm, premium editorial portrait with natural golden-hour lighting.",
    prompt_content:
      "Use the uploaded photograph as the identity reference. Preserve the person's facial structure and natural appearance. Place the subject in a beautiful outdoor environment during golden hour. Introduce soft directional sunlight, subtle highlights, natural shadows and a warm cinematic colour palette. Use realistic photographic depth, refined composition and professional editorial photography aesthetics. Avoid excessive skin smoothing and artificial facial changes.",
    media_type: "photo",
    media_url: "/demo/golden-hour-editorial.jpg",
    thumbnail_url: "/demo/golden-hour-editorial.jpg",
    category_id: cat("portrait-photography").id,
    category: cat("portrait-photography"),
    ai_tools: ["ChatGPT"],
    aspect_ratio: "4:5",
    instructions:
      "Image Editing: Upload a clear front-facing photograph to ChatGPT, paste the complete prompt, and generate.",
    tags: ["golden hour", "editorial", "portrait", "sunlight"],
    status: "published",
    is_featured: true,
    seo_title: "Golden Hour Editorial Portrait — AI Photography Prompt",
    seo_description:
      "Create a warm, premium editorial portrait with natural golden-hour lighting in ChatGPT.",
    og_image_url: "/demo/golden-hour-editorial.jpg",
    canonical_url: null,
    published_at: "2026-11-29T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    title: "Urban Streetwear Editorial",
    slug: "urban-streetwear-editorial",
    description:
      "Turn a simple photograph into a premium urban fashion editorial.",
    prompt_content:
      "Preserve the identity and natural facial characteristics of the person in the uploaded image. Create a sophisticated urban streetwear editorial scene with contemporary architecture, subtle environmental textures and natural directional lighting. Emphasise realistic clothing materials, accurate fabric folds, balanced proportions and professional fashion photography composition. Use restrained cinematic colour grading and authentic editorial styling.",
    media_type: "photo",
    media_url: "/demo/urban-streetwear-editorial.jpg",
    thumbnail_url: "/demo/urban-streetwear-editorial.jpg",
    category_id: cat("fashion").id,
    category: cat("fashion"),
    ai_tools: ["ChatGPT"],
    aspect_ratio: "4:5",
    instructions:
      "Image Editing: Upload your photograph to ChatGPT, paste the prompt, and optionally specify garment materials or colour palette.",
    tags: ["fashion", "streetwear", "editorial", "architecture"],
    status: "published",
    is_featured: true,
    seo_title: "Urban Streetwear Editorial — AI Fashion Prompt",
    seo_description:
      "Turn a simple photograph into a premium urban fashion editorial with natural directional lighting.",
    og_image_url: "/demo/urban-streetwear-editorial.jpg",
    canonical_url: null,
    published_at: "2026-11-28T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    title: "Minimal Luxury Cafe Portrait",
    slug: "minimal-luxury-cafe-portrait",
    description:
      "A premium lifestyle photograph in a beautifully designed modern cafe.",
    prompt_content:
      "Maintain the original person's identity and natural appearance. Place the subject in a refined modern cafe with warm ambient lighting, carefully composed furniture, subtle architectural details and realistic environmental depth. Create a premium lifestyle editorial photograph with soft highlights, natural skin texture and understated cinematic colour grading. Ensure the subject looks naturally integrated into the scene.",
    media_type: "photo",
    media_url: "/demo/minimal-luxury-cafe.jpg",
    thumbnail_url: "/demo/minimal-luxury-cafe.jpg",
    category_id: cat("lifestyle").id,
    category: cat("lifestyle"),
    ai_tools: ["ChatGPT"],
    aspect_ratio: "4:5",
    instructions:
      "Image Editing: Upload a waist-up or portrait photo to ChatGPT and paste the prompt for warm ambient indoor integration.",
    tags: ["lifestyle", "cafe", "minimal", "ambient lighting"],
    status: "published",
    is_featured: false,
    seo_title: "Minimal Luxury Cafe Portrait — AI Lifestyle Prompt",
    seo_description:
      "A premium lifestyle portrait prompt set in a minimal modern cafe with warm ambient lighting.",
    og_image_url: "/demo/minimal-luxury-cafe.jpg",
    canonical_url: null,
    published_at: "2026-11-27T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    title: "Cinematic Travel Portrait",
    slug: "cinematic-travel-portrait",
    description:
      "Create an atmospheric travel photograph with professional editorial composition.",
    prompt_content:
      "Use the uploaded photograph as the identity reference. Preserve the person's actual facial characteristics. Place the subject in a visually compelling travel destination with realistic architecture and natural environmental details. Introduce cinematic daylight, realistic atmospheric depth, natural shadows and professional travel photography composition. The final result should feel like a photograph captured by a professional travel photographer.",
    media_type: "photo",
    media_url: "/demo/cinematic-travel-portrait.jpg",
    thumbnail_url: "/demo/cinematic-travel-portrait.jpg",
    category_id: cat("travel").id,
    category: cat("travel"),
    ai_tools: ["ChatGPT"],
    aspect_ratio: "4:5",
    instructions:
      "Image Editing: Upload your reference photograph to ChatGPT and optionally replace the destination description with a specific city or architectural style.",
    tags: ["travel", "architecture", "daylight", "editorial"],
    status: "published",
    is_featured: true,
    seo_title: "Cinematic Travel Portrait — AI Travel Prompt",
    seo_description:
      "Create an atmospheric travel photograph with professional editorial composition.",
    og_image_url: "/demo/cinematic-travel-portrait.jpg",
    canonical_url: null,
    published_at: "2026-11-26T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    title: "Cinematic Portrait Motion",
    slug: "cinematic-portrait-motion",
    description:
      "Transform a still portrait into a subtle cinematic moving portrait.",
    prompt_content:
      "Animate the supplied portrait into a realistic cinematic video. Preserve the person's identity and facial appearance. Introduce subtle natural head movement, gentle blinking and realistic breathing. Add a very slow cinematic camera push-in. Maintain consistent lighting, realistic facial movement and stable background details. Avoid facial distortion, unnatural movements and sudden camera transitions.",
    media_type: "video",
    media_url: "/demo/cinematic-portrait-motion.webm",
    thumbnail_url: "/demo/cinematic-portrait-motion-poster.jpg",
    category_id: cat("ai-video").id,
    category: cat("ai-video"),
    ai_tools: ["Gemini", "Other"],
    aspect_ratio: "9:16",
    instructions:
      "Video Generation (Image-to-Video): Upload a still portrait frame in Gemini or a compatible video model, paste this prompt, and generate a subtle 9:16 clip.",
    tags: ["video", "motion", "portrait", "9:16"],
    status: "published",
    is_featured: true,
    seo_title: "Cinematic Portrait Motion — AI Video Prompt",
    seo_description:
      "Transform a still portrait into a subtle cinematic moving portrait at 9:16 aspect ratio.",
    og_image_url: "/demo/cinematic-portrait-motion-poster.jpg",
    canonical_url: null,
    published_at: "2026-11-25T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222207",
    title: "Atmospheric Rainy Street Scene",
    slug: "atmospheric-rainy-street-scene",
    description:
      "Create a cinematic rainy urban scene with atmospheric environmental movement.",
    prompt_content:
      "Animate the supplied reference image into a cinematic nighttime street scene. Introduce naturally falling rain, subtle reflections on the wet road, gentle movement in environmental lighting and realistic atmospheric depth. Keep the primary subject consistent with the reference image. Use a slow cinematic camera movement and natural motion. Avoid warping, flickering and sudden scene changes.",
    media_type: "video",
    media_url: "/demo/atmospheric-rainy-street-scene.webm",
    thumbnail_url: "/demo/atmospheric-rainy-street-scene-poster.jpg",
    category_id: cat("ai-video").id,
    category: cat("ai-video"),
    ai_tools: ["Other"],
    aspect_ratio: "9:16",
    instructions:
      "Video Generation (Image-to-Video): Supply a nighttime urban still image in a compatible image-to-video model and paste this prompt.",
    tags: ["video", "rain", "night", "urban", "9:16"],
    status: "published",
    is_featured: false,
    seo_title: "Atmospheric Rainy Street Scene — AI Video Prompt",
    seo_description:
      "Create a cinematic rainy nighttime urban scene with realistic environmental motion.",
    og_image_url: "/demo/atmospheric-rainy-street-scene-poster.jpg",
    canonical_url: null,
    published_at: "2026-11-24T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222208",
    title: "Golden Hour Cinematic Motion",
    slug: "golden-hour-cinematic-motion",
    description:
      "Give a still outdoor portrait a subtle golden-hour cinematic animation.",
    prompt_content:
      "Transform the reference photograph into a realistic short cinematic video. Preserve the subject's identity, face, clothing and original composition. Add gentle movement in the background, a subtle breeze and naturally shifting sunlight. Use a slow camera push-in with smooth motion. Maintain realistic skin texture, stable anatomy and consistent environmental details. Avoid exaggerated movements or artificial transitions.",
    media_type: "video",
    media_url: "/demo/golden-hour-cinematic-motion.webm",
    thumbnail_url: "/demo/golden-hour-cinematic-motion-poster.jpg",
    category_id: cat("ai-video").id,
    category: cat("ai-video"),
    ai_tools: ["Other"],
    aspect_ratio: "9:16",
    instructions:
      "Video Generation (Image-to-Video): Upload a golden-hour outdoor portrait into a compatible image-to-video tool and paste the prompt.",
    tags: ["video", "golden hour", "breeze", "9:16"],
    status: "published",
    is_featured: false,
    seo_title: "Golden Hour Cinematic Motion — AI Video Prompt",
    seo_description:
      "Give a still outdoor portrait subtle golden-hour sunlight and breeze motion.",
    og_image_url: "/demo/golden-hour-cinematic-motion-poster.jpg",
    canonical_url: null,
    published_at: "2026-11-23T10:00:00.000Z",
    created_at: BASE_TIME,
    updated_at: BASE_TIME,
    views_count: 0,
    copies_count: 0,
    shares_count: 0
  }
];

export const SEED_SITE_SETTINGS: SiteSettings = {
  id: 1,
  site_name: "Promptly",
  brand_lockup: "OS7 × promptly",
  tagline: "AI Creative Prompt Library",
  instagram_handle: "@promptly.os7",
  instagram_url: "https://instagram.com",
  contact_email: "",
  about_content:
    "Promptly is an independent AI photography and video prompt publication by OS7. Every entry pairs tested visual framing with copy-ready instructions for ChatGPT, Gemini, and compatible creative models.",
  privacy_content:
    "Promptly collects minimal aggregate view, copy, and share event counts to surface popular styles without storing personally identifiable visitor profiles. Uploaded reference photographs remain strictly inside your chosen AI tool.",
  terms_content:
    "All prompts published on Promptly are provided for creative exploration. Generated outputs depend on your chosen AI model and reference image. Please review your AI provider terms before commercial use.",
  updated_at: BASE_TIME
};

export const SEED_STATS: PlatformStats = {
  total_prompts: SEED_PROMPTS.length,
  photo_prompts: SEED_PROMPTS.filter((p) => p.media_type === "photo").length,
  video_prompts: SEED_PROMPTS.filter((p) => p.media_type === "video").length,
  total_copies: 0,
  total_views: 0,
  is_database_connected: false
};
