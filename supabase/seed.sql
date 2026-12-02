-- ==============================================================================
-- OS7 x promptly — seed.sql
-- Seeds initial 9 categories, 8 original demonstration prompts, and site settings
-- ==============================================================================

insert into public.categories (name, slug, description, display_order)
values
  ('Portrait Photography', 'portrait-photography', 'Editorial portrait prompts focused on natural facial identity, crisp skin texture, and directional lighting.', 1),
  ('Cinematic Photography', 'cinematic-photography', 'Atmospheric film-inspired stills with dramatic shadow depth and balanced colour grading.', 2),
  ('Fashion', 'fashion', 'Editorial streetwear and luxury wardrobe photography prompts with authentic fabric textures.', 3),
  ('Street Photography', 'street-photography', 'Candid urban scenes, wet reflections, and ambient night street lighting.', 4),
  ('Couple Photography', 'couple-photography', 'Intimate, natural editorial couple compositions across daylight and golden hour.', 5),
  ('Travel', 'travel', 'Editorial travel photography prompts combining architecture, atmosphere, and authentic human presence.', 6),
  ('Lifestyle', 'lifestyle', 'Warm, minimal everyday scenes in modern interiors and outdoor spaces.', 7),
  ('AI Video', 'ai-video', 'Image-to-video motion prompts engineered for natural 9:16 movement without anatomical warping.', 8),
  ('Aesthetic Edits', 'aesthetic-edits', 'Tactile film toning, monochrome studies, and minimal darkroom colour treatments.', 9)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  display_order = excluded.display_order;

-- Seed 8 Original Prompts (5 Photo + 3 Video)
with cat_map as (
  select id, slug from public.categories
)
insert into public.prompts (
  title, slug, description, prompt_content, media_type, media_url, thumbnail_url,
  category_id, ai_tools, aspect_ratio, instructions, tags, status, is_featured,
  seo_title, seo_description, og_image_url, published_at
)
values
  (
    'Cinematic Night Portrait',
    'cinematic-night-portrait',
    'Transform an ordinary portrait into a dramatic cinematic night photograph with atmospheric lighting.',
    $$Use the uploaded photograph as the primary identity reference. Preserve the person's actual facial features, skin tone, hairstyle and natural identity. Transform the environment into a cinematic nighttime urban street with subtle reflections, atmospheric shadows and warm streetlights. Add realistic photographic depth, natural skin texture, balanced contrast and professional colour grading. Create an authentic editorial photograph rather than an artificial-looking render. Maintain realistic proportions and natural facial details.$$,
    'photo',
    '/demo/cinematic-night-portrait.jpg',
    '/demo/cinematic-night-portrait.jpg',
    (select id from cat_map where slug = 'portrait-photography'),
    array['ChatGPT'],
    '4:5',
    'Image Editing: Upload your reference photograph to ChatGPT, paste the prompt, and generate your result. Keep source lighting even for best facial preservation.',
    array['night', 'cinematic', 'portrait', 'streetlights', 'editorial'],
    'published',
    true,
    'Cinematic Night Portrait — AI Photography Prompt',
    'Transform an ordinary portrait into a dramatic cinematic night photograph with atmospheric lighting using ChatGPT.',
    '/demo/cinematic-night-portrait.jpg',
    now() - interval '1 day'
  ),
  (
    'Golden Hour Editorial Portrait',
    'golden-hour-editorial-portrait',
    'Create a warm, premium editorial portrait with natural golden-hour lighting.',
    $$Use the uploaded photograph as the identity reference. Preserve the person's facial structure and natural appearance. Place the subject in a beautiful outdoor environment during golden hour. Introduce soft directional sunlight, subtle highlights, natural shadows and a warm cinematic colour palette. Use realistic photographic depth, refined composition and professional editorial photography aesthetics. Avoid excessive skin smoothing and artificial facial changes.$$,
    'photo',
    '/demo/golden-hour-editorial.jpg',
    '/demo/golden-hour-editorial.jpg',
    (select id from cat_map where slug = 'portrait-photography'),
    array['ChatGPT'],
    '4:5',
    'Image Editing: Upload a clear front-facing photograph to ChatGPT, paste the complete prompt, and generate.',
    array['golden hour', 'editorial', 'portrait', 'sunlight'],
    'published',
    true,
    'Golden Hour Editorial Portrait — AI Photography Prompt',
    'Create a warm, premium editorial portrait with natural golden-hour lighting in ChatGPT.',
    '/demo/golden-hour-editorial.jpg',
    now() - interval '2 days'
  ),
  (
    'Urban Streetwear Editorial',
    'urban-streetwear-editorial',
    'Turn a simple photograph into a premium urban fashion editorial.',
    $$Preserve the identity and natural facial characteristics of the person in the uploaded image. Create a sophisticated urban streetwear editorial scene with contemporary architecture, subtle environmental textures and natural directional lighting. Emphasise realistic clothing materials, accurate fabric folds, balanced proportions and professional fashion photography composition. Use restrained cinematic colour grading and authentic editorial styling.$$,
    'photo',
    '/demo/urban-streetwear-editorial.jpg',
    '/demo/urban-streetwear-editorial.jpg',
    (select id from cat_map where slug = 'fashion'),
    array['ChatGPT'],
    '4:5',
    'Image Editing: Upload your photograph to ChatGPT, paste the prompt, and optionally specify garment materials or colour palette.',
    array['fashion', 'streetwear', 'editorial', 'architecture'],
    'published',
    true,
    'Urban Streetwear Editorial — AI Fashion Prompt',
    'Turn a simple photograph into a premium urban fashion editorial with natural directional lighting.',
    '/demo/urban-streetwear-editorial.jpg',
    now() - interval '3 days'
  ),
  (
    'Minimal Luxury Cafe Portrait',
    'minimal-luxury-cafe-portrait',
    'A premium lifestyle photograph in a beautifully designed modern cafe.',
    $$Maintain the original person's identity and natural appearance. Place the subject in a refined modern cafe with warm ambient lighting, carefully composed furniture, subtle architectural details and realistic environmental depth. Create a premium lifestyle editorial photograph with soft highlights, natural skin texture and understated cinematic colour grading. Ensure the subject looks naturally integrated into the scene.$$,
    'photo',
    '/demo/minimal-luxury-cafe.jpg',
    '/demo/minimal-luxury-cafe.jpg',
    (select id from cat_map where slug = 'lifestyle'),
    array['ChatGPT'],
    '4:5',
    'Image Editing: Upload a waist-up or portrait photo to ChatGPT and paste the prompt for warm ambient indoor integration.',
    array['lifestyle', 'cafe', 'minimal', 'ambient lighting'],
    'published',
    false,
    'Minimal Luxury Cafe Portrait — AI Lifestyle Prompt',
    'A premium lifestyle portrait prompt set in a minimal modern cafe with warm ambient lighting.',
    '/demo/minimal-luxury-cafe.jpg',
    now() - interval '4 days'
  ),
  (
    'Cinematic Travel Portrait',
    'cinematic-travel-portrait',
    'Create an atmospheric travel photograph with professional editorial composition.',
    $$Use the uploaded photograph as the identity reference. Preserve the person's actual facial characteristics. Place the subject in a visually compelling travel destination with realistic architecture and natural environmental details. Introduce cinematic daylight, realistic atmospheric depth, natural shadows and professional travel photography composition. The final result should feel like a photograph captured by a professional travel photographer.$$,
    'photo',
    '/demo/cinematic-travel-portrait.jpg',
    '/demo/cinematic-travel-portrait.jpg',
    (select id from cat_map where slug = 'travel'),
    array['ChatGPT'],
    '4:5',
    'Image Editing: Upload your reference photograph to ChatGPT and optionally replace the destination description with a specific city or architecture style.',
    array['travel', 'architecture', 'daylight', 'editorial'],
    'published',
    true,
    'Cinematic Travel Portrait — AI Travel Prompt',
    'Create an atmospheric travel photograph with professional editorial composition.',
    '/demo/cinematic-travel-portrait.jpg',
    now() - interval '5 days'
  ),
  (
    'Cinematic Portrait Motion',
    'cinematic-portrait-motion',
    'Transform a still portrait into a subtle cinematic moving portrait.',
    $$Animate the supplied portrait into a realistic cinematic video. Preserve the person's identity and facial appearance. Introduce subtle natural head movement, gentle blinking and realistic breathing. Add a very slow cinematic camera push-in. Maintain consistent lighting, realistic facial movement and stable background details. Avoid facial distortion, unnatural movements and sudden camera transitions.$$,
    'video',
    '/demo/cinematic-portrait-motion.webm',
    '/demo/cinematic-portrait-motion-poster.jpg',
    (select id from cat_map where slug = 'ai-video'),
    array['Gemini', 'Other'],
    '9:16',
    'Video Generation (Image-to-Video): Upload a still portrait frame in Gemini or a compatible video model, paste this prompt, and generate a subtle 9:16 clip.',
    array['video', 'motion', 'portrait', '9:16'],
    'published',
    true,
    'Cinematic Portrait Motion — AI Video Prompt',
    'Transform a still portrait into a subtle cinematic moving portrait at 9:16 aspect ratio.',
    '/demo/cinematic-portrait-motion-poster.jpg',
    now() - interval '6 days'
  ),
  (
    'Atmospheric Rainy Street Scene',
    'atmospheric-rainy-street-scene',
    'Create a cinematic rainy urban scene with atmospheric environmental movement.',
    $$Animate the supplied reference image into a cinematic nighttime street scene. Introduce naturally falling rain, subtle reflections on the wet road, gentle movement in environmental lighting and realistic atmospheric depth. Keep the primary subject consistent with the reference image. Use a slow cinematic camera movement and natural motion. Avoid warping, flickering and sudden scene changes.$$,
    'video',
    '/demo/atmospheric-rainy-street-scene.webm',
    '/demo/atmospheric-rainy-street-scene-poster.jpg',
    (select id from cat_map where slug = 'ai-video'),
    array['Other'],
    '9:16',
    'Video Generation (Image-to-Video): Supply a nighttime urban still image in a compatible image-to-video model and paste this prompt.',
    array['video', 'rain', 'night', 'urban', '9:16'],
    'published',
    false,
    'Atmospheric Rainy Street Scene — AI Video Prompt',
    'Create a cinematic rainy nighttime urban scene with realistic environmental motion.',
    '/demo/atmospheric-rainy-street-scene-poster.jpg',
    now() - interval '7 days'
  ),
  (
    'Golden Hour Cinematic Motion',
    'golden-hour-cinematic-motion',
    'Give a still outdoor portrait a subtle golden-hour cinematic animation.',
    $$Transform the reference photograph into a realistic short cinematic video. Preserve the subject's identity, face, clothing and original composition. Add gentle movement in the background, a subtle breeze and naturally shifting sunlight. Use a slow camera push-in with smooth motion. Maintain realistic skin texture, stable anatomy and consistent environmental details. Avoid exaggerated movements or artificial transitions.$$,
    'video',
    '/demo/golden-hour-cinematic-motion.webm',
    '/demo/golden-hour-cinematic-motion-poster.jpg',
    (select id from cat_map where slug = 'ai-video'),
    array['Other'],
    '9:16',
    'Video Generation (Image-to-Video): Upload a golden-hour outdoor portrait into a compatible image-to-video tool and paste the prompt.',
    array['video', 'golden hour', 'breeze', '9:16'],
    'published',
    false,
    'Golden Hour Cinematic Motion — AI Video Prompt',
    'Give a still outdoor portrait subtle golden-hour sunlight and breeze motion.',
    '/demo/golden-hour-cinematic-motion-poster.jpg',
    now() - interval '8 days'
  )
on conflict (slug) do nothing;

-- Seed default Website Settings (editable in Admin -> Website Settings)
insert into public.site_settings (
  id, site_name, brand_lockup, tagline, instagram_handle, instagram_url,
  contact_email, about_content, privacy_content, terms_content
)
values (
  1,
  'Promptly',
  'OS7 × promptly',
  'AI Creative Prompt Library',
  '@promptly.os7',
  'https://instagram.com',
  '',
  'Promptly is an independent AI photography and video prompt publication by OS7. Every entry pairs tested visual framing with copy-ready instructions for ChatGPT, Gemini, and compatible creative models.',
  'Promptly collects minimal aggregate view, copy, and share event counts to surface popular styles without storing personally identifiable visitor profiles. Uploaded reference photographs remain strictly inside your chosen AI tool.',
  'All prompts published on Promptly are provided for creative exploration. Generated outputs depend on your chosen AI model and reference image. Please review your AI provider terms before commercial use.'
)
on conflict (id) do nothing;

-- Auto-link owner admin profile if omrajpure3@gmail.com exists in auth.users
insert into public.admin_profiles (user_id, role)
select id, 'owner'
from auth.users
where lower(email) = 'omrajpure3@gmail.com'
on conflict (user_id) do update set role = 'owner';
