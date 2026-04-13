import type { BadgeCategory } from "./badge.model";

export const BADGE_CATEGORIES: BadgeCategory[] = [
  {
    name: "Aspect",
    exclusive: true,
    badges: [
      { label: "9:16", prompt: "Generate this video in strict vertical 9:16 portrait aspect ratio. Frame the subject centered vertically with headroom at top. All action must stay within the tall narrow frame. Compose for a phone held upright." },
      { label: "16:9", prompt: "Generate this video in widescreen 16:9 landscape aspect ratio. Use the full horizontal width for cinematic composition. Place the subject using rule of thirds with breathing room on both sides. Compose for a wide monitor or TV." },
      { label: "1:1", prompt: "Generate this video in square 1:1 aspect ratio. Center the subject symmetrically. Keep all important elements within the square frame. Compose for social media feed display." },
      { label: "4:5", prompt: "Generate this video in 4:5 portrait aspect ratio. Frame slightly taller than wide. Position the subject in the upper two-thirds of the frame with context below. Optimized for Instagram feed posts." },
      { label: "4:3", prompt: "Generate this video in classic 4:3 aspect ratio. Use traditional television-style framing. Center the subject with even spacing on all sides. Compose with classic broadcast sensibility." },
    ],
  },
  {
    name: "Platform",
    exclusive: true,
    badges: [
      { label: "TikTok", prompt: "Optimize for TikTok consumption: start with an immediate visual hook in the first 0.5 seconds, use punchy fast cuts, center the subject in frame for vertical viewing, high contrast and saturated colors to stand out in a feed, dynamic movement that holds short attention spans." },
      { label: "Reels", prompt: "Optimize for Instagram Reels: polished and aesthetically refined, smooth transitions between moments, lifestyle-quality color grading with warm highlights and soft shadows, clean composition that looks professional on a phone screen, visually pleasing from first frame." },
      { label: "Shorts", prompt: "Optimize for YouTube Shorts: bold and clear subject placement, high contrast with vivid colors, text-safe zones at top and bottom of frame, immediate engaging action from the first second, crisp detail that reads well on small screens." },
      { label: "Cinema", prompt: "Optimize for theatrical cinematic presentation: add subtle black letterbox bars top and bottom for a 2.39:1 widescreen feel, use anamorphic lens characteristics like horizontal flare and oval bokeh, shoot at 24fps cadence, compose every frame like a movie still, the video should feel like it belongs on a theater screen." },
    ],
  },
  {
    name: "Camera",
    exclusive: false,
    badges: [
      { label: "Hollywood", prompt: "Camera: shot on Arri Alexa 65 with Panavision C-Series anamorphic lens at T2.0 for extremely shallow depth of field. Use motivated practical lighting only — no flat fill light. Camera movement is precise dolly and crane work on tracks, never handheld. Film grain visible at 800 ISO. Color science: warm skin tones, controlled highlights rolling off naturally, rich shadow detail. Every shot composed like a $200M feature film." },
      { label: "Netflix", prompt: "Camera: shot on RED V-Raptor 8K with Zeiss Supreme Prime lenses. Clean digital image with minimal grain. Camera movement: smooth motorized gimbal with precise controlled speed. Lighting: soft diffused key light with subtle edge lighting for depth. Color: controlled desaturated palette, teal-and-orange grading, skin tones accurate but muted. Everything looks expensive, polished, and production-ready." },
      { label: "Vlog", prompt: "Camera: shot on a wide-angle lens (16mm equivalent), handheld with natural micro-shake and breathing motion. Available light only — windows, overhead fixtures, whatever is in the scene. Slightly overexposed highlights, true-to-life colors with no heavy grading. The camera feels like it's held by a real person walking through the scene. Intimate, raw, and authentic." },
      { label: "Drone", prompt: "Camera: aerial drone shot from 50-200 feet altitude, smooth gimbal-stabilized with zero vibration. Slowly sweeping lateral or forward movement revealing the landscape below. Wide-angle lens capturing expansive geography. Golden or blue-hour natural light casting long shadows across terrain. The perspective makes everything below look miniature and grand simultaneously." },
      { label: "POV", prompt: "Camera: first-person point of view, the camera IS the character's eyes. Slight natural head-bob movement when walking, eye-level height (5.5 feet), looking at hands/objects when interacting. Peripheral motion blur on quick head turns. The viewer should feel physically present in the scene, seeing exactly what the character sees." },
      { label: "Steadicam", prompt: "Camera: Steadicam floating tracking shot following the subject from behind or beside at walking pace. The camera glides 3 feet off the ground with zero bounce, creating an ethereal hovering sensation. Long unbroken take with no cuts. The movement is impossibly smooth, like the camera is on an invisible rail following the character." },
      { label: "Slow-Mo", prompt: "Camera: slow motion at 240fps played back at 24fps (10x slower than real time). Every micro-movement is stretched and visible — hair strands floating, fabric rippling, droplets suspended in air. Shallow depth of field isolates the subject. Dramatic weight and gravity to every gesture. Time feels thick and heavy." },
      { label: "Orbit", prompt: "Camera: smooth 360-degree orbit circling the subject at chest height, completing a quarter to half revolution over the clip duration. The subject stays center-frame and still while the entire background rotates around them. Gimbal-stabilized, constant speed, hypnotic circular motion." },
      { label: "Crane", prompt: "Camera: vertical crane shot starting low at ground level and rising smoothly to 30 feet high, revealing the full scene from above. OR descending from high to low, pushing into the subject. Smooth motorized jib movement with no wobble. The vertical axis shift creates dramatic scale change." },
    ],
  },
  {
    name: "Style",
    exclusive: false,
    badges: [
      { label: "Ultra Real", prompt: "Visual style: 8K photorealistic footage indistinguishable from a real camera recording. Natural skin pores and texture visible in close-ups, real-world physics on all materials (fabric weight, hair gravity, liquid viscosity), accurate environmental reflections, natural lens aberrations at frame edges, subsurface skin scattering under strong light. No artificial smoothing, no AI plastic look." },
      { label: "Film Noir", prompt: "Visual style: classic 1940s film noir. Convert to high-contrast black and white with deep pure blacks and blown-out whites. Hard directional light creating sharp shadows — venetian blind stripe patterns on walls, single overhead lamp pools, rim-lit silhouettes. Smoke or fog diffusing light beams. Dutch angle compositions. Every frame looks like a Raymond Chandler detective story." },
      { label: "Cyberpunk", prompt: "Visual style: cyberpunk neon dystopia. Perpetual night, rain-slicked asphalt reflecting neon signs in magenta, cyan, and electric blue. Holographic advertisements flickering in the background. Volumetric fog catching colored light beams. Chrome and glass surfaces creating infinite reflections. Dense urban layering — overpasses, wires, signs stacked vertically. Blade Runner 2049 meets Ghost in the Shell." },
      { label: "Golden Hour", prompt: "Visual style: magic hour / golden hour. The sun is 5 degrees above the horizon casting deep warm amber light horizontally across the scene. Long dramatic shadows stretching across the ground. Lens flare streaking across the frame when shooting toward the light. Everything bathed in a warm orange-gold glow. Highlights wrap softly around faces. The air itself looks golden with visible dust motes." },
      { label: "Anime", prompt: "Visual style: Japanese anime / cel-shaded animation. Bold black outlines on all characters, flat color fills with limited gradients, vibrant oversaturated palette (deep blues, hot pinks, electric greens). Expressive exaggerated facial features with large detailed eyes. Dynamic speed lines during motion. Wind-blown hair and clothing with exaggerated physics. Dramatic lighting with sharp shadow cutoffs. Studio Ghibli meets Makoto Shinkai." },
      { label: "Cartoon", prompt: "Visual style: 3D Pixar/DreamWorks animated feature. Stylized character proportions (slightly large heads, expressive hands), smooth subsurface-scattered skin, vibrant saturated environment colors. Exaggerated squash-and-stretch on movements. Perfectly clean rendering with global illumination. Playful dramatic lighting with colored rim lights. Every frame could be a poster from an animated feature film." },
      { label: "Vintage", prompt: "Visual style: degraded vintage film stock from the 1970s. Heavy visible grain dancing across every frame. Color shifted toward warm yellows and faded reds, crushed muted greens. Random light leaks bleeding orange from frame edges. Subtle gate weave — the frame drifts slightly up and down. Occasional soft focus moments. Rounded highlight rolloff. Film scratches and dust particles drifting across the image. Looks like it was shot on expired Kodak Ektachrome." },
      { label: "Dark Moody", prompt: "Visual style: dark psychological atmosphere. Severely underexposed — most of the frame is in shadow with only essential elements lit. Desaturated color palette: cold teal shadows, steel grey midtones, minimal warm tones. Heavy atmospheric fog or haze softening background detail. Pool-of-light compositions where the subject emerges from darkness. Motivated by a single practical source — a window, a lamp, a screen glow. Oppressive, claustrophobic, tense." },
      { label: "Pastel", prompt: "Visual style: soft pastel aesthetic. Muted washed-out colors — pale pink, lavender, baby blue, mint green, cream. Flat diffused lighting with no harsh shadows. Slightly overexposed with milky highlights. Clean minimal backgrounds. Everything feels soft, gentle, and airy. Like a Wes Anderson film crossed with a fashion editorial." },
      { label: "HDR Vivid", prompt: "Visual style: extreme HDR with hyper-vivid colors pushed to maximum saturation. Deep rich blacks and brilliant whites with enormous dynamic range. Every color is intensified — skies are impossibly blue, greens are electric, reds are fiery. Micro-contrast enhanced so every texture pops. The image looks almost more real than reality, like seeing the world with superhuman eyes." },
    ],
  },
  {
    name: "Mood",
    exclusive: false,
    badges: [
      { label: "Epic", prompt: "Mood: epic and monumental. Sweeping wide-angle compositions showing massive scale — the subject small against a vast environment. Camera moves are grand and slow: rising crane shots, long dolly pushes. Dramatic rim lighting and god rays. The viewer should feel awe, grandeur, and the weight of something important unfolding. Every frame has the gravity of a movie trailer's climactic moment." },
      { label: "Intimate", prompt: "Mood: deeply intimate and personal. Close-up and extreme close-up framing — eyes, hands, subtle expressions. Shallow depth of field isolating the subject, background dissolved into soft shapes. Quiet camera movement, almost still. Warm soft lighting wrapping gently around the face. The viewer feels like they're witnessing a private, vulnerable moment not meant for anyone else." },
      { label: "Suspense", prompt: "Mood: high tension and suspense. Claustrophobic tight framing with negative space creating unease. Slow deliberate camera push-in building pressure. Dutch angle tilts making the world feel wrong. Hard shadows hiding threats at frame edges. Cool desaturated palette with occasional sharp red or amber accents. Everything in the frame suggests something is about to happen. The viewer holds their breath." },
      { label: "Dreamy", prompt: "Mood: dreamlike and surreal. Soft pro-mist filter glow around all light sources. Slow, floating, weightless camera movement. Slightly over-cranked (slow motion at 1.5x). Pastel color wash with lifted shadows. Particles or petals drifting through the air. Soft focus edges with sharp center. The scene feels like a half-remembered memory — beautiful, fragile, and not quite real." },
      { label: "Melancholy", prompt: "Mood: quiet melancholy and bittersweet emotion. Muted desaturated palette with cool blue shadows and occasional warm amber accents. Slow contemplative camera movements. Overcast flat lighting with soft directionless quality. Isolated single figures in large empty spaces. Long held shots that let silence and stillness speak. The beauty is in the sadness — not dramatic grief, but the quiet ache of something lost." },
      { label: "Energetic", prompt: "Mood: high energy and explosive dynamism. Rapid camera movements — whip pans, crash zooms, handheld shake. Fast cutting rhythm even within a single shot (implied by rapid subject movement). High contrast with saturated punchy colors. Dramatic diagonal compositions with strong leading lines. Motion blur on fast actions. The frame vibrates with kinetic force — nothing is still, everything moves." },
    ],
  },
];
