# Packet Schooner — Visual Refactoring Plan
## From Digital Vector to Handcrafted Paper-Cut Storybook

---

## 1. Artistic Direction

### Core Aesthetic: "Illustrated Diary"
The website should feel like pages from a traveler's hand-illustrated journal — sketches made with pencil and ink on textured paper, brought to life through stop-motion animation. Every element should have the warm imperfection of human craft.

### Reference Analysis
The provided images show:
- **Thick, confident ink outlines** (2-4px) with slight wobble
- **Minimal, expressive faces** — dot eyes, simple curved mouths, blushing cheeks
- **Paper-cut white borders** around characters creating depth
- **Limited, warm color palette** — mostly monochrome with single accent colors
- **Casual, relatable character designs** — everyday clothing, slouchy postures
- **Speech bubbles** with handwritten text for personality
- **Slight sketch lines** visible — construction lines not fully erased

### Mood Keywords
Handmade · Playful · Charming · Whimsical · Organic · Cozy · Story-driven · Imperfect · Warm

---

## 2. Color System

### Paper & Surface
| Token | Value | Usage |
|-------|-------|-------|
| `paper` | `#F5F0E8` | Main background, canvas base |
| `paper-dark` | `#E8DDD0` | Secondary paper, shadows |
| `paper-texture` | `url(...)` | Grain overlay at 8% opacity |
| `ink` | `#1E1E1E` | Primary outlines, text |
| `ink-light` | `#4A4A4A` | Secondary lines, sketch marks |
| `pencil` | `#8B8680` | Construction lines, subtle details |

### Environment
| Token | Value | Usage |
|-------|-------|-------|
| `ocean` | `#5A8A9A` | Water fill (muted teal) |
| `ocean-dark` | `#3D5A66` | Water shadows, depth |
| `ocean-foam` | `#F5F0E8` | Wave crests, foam |
| `sky-day` | `#E8DDD0` | Warm gray-beige sky |
| `sky-sunset` | `#D4A843` → `#D4846A` | Golden hour gradient |
| `sky-storm` | `#6B6B7B` | Storm clouds |
| `sand` | `#D4C5A9` | Harbor, beach |
| `wood` | `#8B6F47` | Dock, boat hull |
| `wood-dark` | `#5C4033` | Wood grain, shadows |

### Character & Accents
| Token | Value | Usage |
|-------|-------|-------|
| `skin` | `#F5D5C0` | Character face, hands |
| `skin-dark` | `#E8C4A8` | Skin shadows |
| `shirt` | `#F0E6D2` | Character shirt (off-white) |
| `shirt-accent` | `#D4846A` | Coral accent on clothing |
| `hat` | `#D4A843` | Mustard yellow captain's hat |
| `blush` | `#E8A090` | Cheeks, warmth |

---

## 3. Typography

### Font Stack
```css
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Patrick+Hand&display=swap');
```
- **Headlines / Speed Numbers:** `Caveat, cursive` — bold, handwritten, slightly irregular
- **UI Labels / Speech Bubbles:** `Patrick Hand, cursive` — clean, readable handwriting
- **Body / Technical:** `Patrick Hand` at larger sizes, system sans-serif fallback

### Treatment
- Slight rotation on headers (-1° to 1°) for casual feel
- Underlines drawn as wavy hand-drawn lines, not CSS borders
- Numbers have that "written with a marker" weight

---

## 4. Texture & Material System

### Paper Texture
- **Base layer:** Warm off-white canvas background
- **Overlay:** Subtle paper grain at 6-10% opacity (seamless PNG or generated noise)
- **Edge effect:** Very subtle vignette darkening at canvas edges
- **Coffee stain:** Optional faint ring stain near corner for "travel journal" feel

### Ink & Line Quality
- **Primary strokes:** 2.5-3.5px, `#1E1E1E`, rounded caps
- **Secondary strokes:** 1.5-2px, `#4A4A4A`
- **Sketch lines:** 0.5-1px, `#8B8680`, dashed or faint
- **Wobble:** Every line has ±1.5px random offset (seeded per frame for stop-motion consistency)
- **Cross-hatching:** Used for shadows instead of gradients

### Stop-Motion Frame Rate
- **Primary animation:** 12fps (hold each frame for 5 canvas frames at 60fps)
- **Secondary animation:** 8fps (hold for 7-8 frames)
- **Jitter:** Positions have ±2px random offset updated every 3-4 frames
- **Squash & stretch:** Exaggerated on character reactions (scaleY 0.85-1.15)

---

## 5. Character Design: The Boat Man

### Base Design
- **Proportions:** Slightly chibi — big head, small body for expressiveness
- **Face:** Two dot eyes, small curved line mouth, round blush circles on cheeks
- **Hair:** Messy scribbled lines, sticks out slightly
- **Outfit:** Striped shirt (reference image 1), loose pants, simple shoes
- **Hat:** Soft captain's hat that can be held onto during wind
- **Pose:** Usually sitting or leaning on boat edge, one hand on boat, one free

### Emotional States & Triggers

| State | Trigger | Visual Cues |
|-------|---------|-------------|
| **Idle/Calm** | Low speed, low latency | Gentle smile, relaxed posture, slight sway |
| **Happy** | Speed increasing | Big smile, eyes closed in joy, slight bounce |
| **Surprised** | Sudden speed jump | Wide eyes, O-shaped mouth, hands up |
| **Worried** | High latency / storm | Frown, sweat drop, gripping boat edge |
| **Excited** | Very high speed | Huge grin, hair blowing back, pointing forward |
| **Nervous** | Jitter / packet loss | Shaky lines around body, biting lip, looking around |
| **Sleepy** | Long idle / very low speed | Closed eyes, Z's floating up, head drooping |
| **Confused** | Test error / anomaly | Question mark above head, tilted head, squint |
| **Proud** | Test complete | Hands on hips, chin up, confident smirk |
| **Sick** | Extreme packet loss | Green face, wavy mouth, holding stomach |

### Speech Bubble System
- **Style:** Hand-drawn oval with slight irregularity, tail pointing to character
- **Border:** 2px ink line, not perfectly smooth
- **Background:** Paper color with slight shadow (offset 2px, blur 0 — paper cut look)
- **Text:** Patrick Hand font, slightly rotated (-0.5° to 0.5°)
- **Timing:** Appear for 3-5 seconds, then fade with a "pop" animation
- **Content examples:**
  - "Here we go! ⚓" (test start)
  - "Wheee! 🌊" (speeding up)
  - "Hold my hat! 🎩" (high speed)
  - "Is it supposed to rain? 🌧️" (high latency)
  - "Did we lose something? 🤔" (packet loss)
  - "Made it! ☕" (test complete)
  - "Zzz..." (idle)

---

## 6. Environment Redesign

### Ocean
- **Waves:** Drawn as overlapping scalloped lines, not smooth curves
- **Foam:** White paper-cut shapes with ink outlines, scattered on wave crests
- **Movement:** Stop-motion — waves hold position then jump to next frame
- **Depth:** 3 layers of waves with parallax, each drawn with slightly different line weight
- **Reflection:** Faint, sketchy mirror of boat on calm water (cross-hatched)

### Sky & Clouds
- **Clouds:** Puffy, hand-drawn cotton-ball shapes with thick outlines
- **Movement:** Slow drift with jitter — clouds don't glide, they "jump" slightly
- **Sun/Moon:** Simple circle with radiating sketch lines, slight wobble
- **Stars:** Hand-drawn crosses and dots, twinkling via opacity jumps (not smooth fade)

### Lighthouse
- **Structure:** Cylindrical tower drawn with slightly uneven vertical lines
- **Top:** Simple cone roof with cross-hatched shadow
- **Light beam:** Cone shape with dashed lines, rotating in visible "steps"
- **Keeper:** Tiny character visible in window occasionally

### Harbor / Dock
- **Planks:** Individual wood strips with visible nail heads (small circles)
- **Ropes:** Wavy lines with frayed ends
- **Barrels:** Simple cylinders with two curved lines for bands
- **Lantern:** Glow drawn as radiating lines + soft yellow circle

---

## 7. Boat Redesign

### Construction
- **Hull:** Simple curved shape, wood color fill, visible plank lines
- **Mast:** Straight but slightly imperfect line, rope rigging as thin sketch lines
- **Sail:** Paper-white with fold lines, billows based on speed
- **Flag:** Small triangular pennant on mast top
- **Anchor:** Visible at bow, drawn with chain links

### Speed Tier Visuals
Instead of changing the whole boat, the **boat upgrades visually** while keeping the character:
- **< 5 Mbps:** Simple rowboat, character rowing with oars
- **5–25 Mbps:** Small sailboat with one sail
- **25–100 Mbps:** Larger sailboat with two sails, character leaning back
- **100–500 Mbps:** Speedboat with small motor, character wearing goggles
- **500+ Mbps:** Rocket-boat hybrid, character's hair straight back, flame trail

### Transitions
- Boat morphs via paper-cut swap: old boat slides off-screen left, new boat slides in from right with a "whoosh" sketch effect
- Character "jumps" between boats mid-transition
- Smoke/cloud puff covers the swap (hand-drawn spiral lines)

---

## 8. Weather System Redesign

### Calm (Low Latency)
- Glassy water with detailed reflection sketch
- Soft clouds, warm sky
- Character smiling, maybe holding a tiny cup of coffee

### Breezy (Medium Latency)
- Small wave caps drawn as individual foam shapes
- Clouds move slightly faster
- Character's shirt flutters (drawn as wavy lines)

### Stormy (High Latency)
- **Clouds:** Dark, scribbled, overlapping — drawn with angry hatching
- **Rain:** Individual diagonal lines, drawn in "sheets" that jump across screen
- **Lightning:** Jagged hand-drawn bolt + full-screen white flash (1 frame)
- **Waves:** Large, peaked, with spray particles (small paper-cut droplets)
- **Character:** Holding hat with both hands, worried expression, rain drops drawn on face

### Transition Style
Weather doesn't fade — it "draws itself in" over 6-12 frames:
1. Sketch lines appear (construction)
2. Ink outlines draw on top
3. Color fills in (slightly imperfect, going outside lines)
4. Old weather elements "erase" via scribble-out animation

---

## 9. UI Component Redesign

### Buttons
- **Shape:** Rounded rectangle with slightly uneven corners
- **Border:** 2.5px ink line, hand-drawn look
- **Fill:** Paper color, shifts to accent on hover
- **Shadow:** Offset 3px down, 2px right, hard shadow (no blur — paper cut style)
- **Press:** Shadow disappears, button shifts down 3px (physical feel)
- **Text:** Patrick Hand, slightly rotated

### Progress / Speed Display
- **Instead of bar:** A "rope" that uncoils or a "map path" that gets drawn
- **Numbers:** Large handwritten digits that "write themselves" (stroke animation)
- **Compass:** Hand-drawn circle with N/S/E/W labels, needle is a sketchy arrow

### Panels / Cards
- **Border:** Thick ink line with slight wobble
- **Corner accents:** Small hand-drawn brackets or paper tape corners
- **Background:** Paper texture with slight shadow (lifted off page feel)
- **Results:** Presented as a "postcard" from the voyage

### Loading / Idle States
- Character fishing with a simple line and hook
- Fish occasionally jumps (simple V shape)
- "Set Sail" button pulses with hand-drawn radiating lines

---

## 10. Animation Principles

### Stop-Motion Timing
```typescript
// Hold frames for stop-motion feel
const STOP_MOTION_FPS = 12;
const FRAMES_PER_HOLD = Math.floor(60 / STOP_MOTION_FPS); // 5

function shouldUpdateFrame(frameCount: number): boolean {
  return frameCount % FRAMES_PER_HOLD === 0;
}
```

### Jitter Application
```typescript
function applyJitter(x: number, y: number, seed: number, intensity: number = 2): [number, number] {
  const jitterX = (Math.sin(seed * 12.9898) * intensity);
  const jitterY = (Math.cos(seed * 78.233) * intensity);
  return [x + jitterX, y + jitterY];
}
```

### Squash & Stretch
```typescript
// On emotional reactions
const squash = 1 + Math.sin(time * 0.1) * 0.15;
const stretch = 1 - Math.sin(time * 0.1) * 0.1;
// Apply to character transform
```

### Hand-Drawn Line Rendering
```typescript
function drawSketchyLine(ctx, x1, y1, x2, y2, segments = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 2;
    const y = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 2;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
}
```

---

## 11. Implementation Phases

### Phase A: Foundation
1. Update global styles (paper texture, fonts, colors)
2. Build `SketchRenderer` — canvas wrapper with paper texture and stop-motion timing
3. Build `SketchUtils` — hand-drawn line primitives, jitter, wobble
4. Test with simple shapes

### Phase B: Character
1. Design and build `BoatMan` character system
2. Implement emotion state machine
3. Add speech bubble system
4. Connect emotions to speed test states

### Phase C: Environment
1. Redraw ocean with sketchy waves
2. Redraw sky, clouds, sun with hand-drawn style
3. Redraw lighthouse and harbor
4. Add parallax with stop-motion jumps

### Phase D: Boat & Action
1. Redraw boat in sketch style
2. Implement speed-tier visual changes
3. Add wake, spray, trail effects (hand-drawn)
4. Connect character reactions to boat movement

### Phase E: Weather
1. Redraw weather states with sketch style
2. Implement weather transition animations
3. Add rain, lightning, storm effects
4. Connect to latency/jitter data

### Phase F: UI & Polish
1. Redraw all UI components
2. Add sound design (optional)
3. Implement share card with sketch style
4. Add easter eggs and idle animations
5. Performance optimization

---

## 12. File Structure Changes

```
src/
├── style/
│   ├── DesignTokens.ts          # Colors, fonts, timing constants
│   └── PaperTexture.ts          # Canvas texture generation
├── canvas/
│   ├── SketchRenderer.ts        # Main canvas with paper/ink setup
│   ├── SketchUtils.ts           # drawSketchyLine, drawWobblyCircle, etc.
│   ├── Scene.ts                 # Scene composition and parallax
│   ├── BoatMan.ts               # Character system + emotions
│   ├── SpeechBubble.ts          # Comic bubble rendering
│   ├── Boat.ts                  # Boat in sketch style
│   ├── Ocean.ts                 # Sketchy waves and foam
│   ├── Sky.ts                   # Clouds, sun, stars
│   ├── Weather.ts               # Weather effects
│   ├── Lighthouse.ts            # Hand-drawn lighthouse
│   ├── Harbor.ts                # Dock and props
│   └── Particles.ts             # Wake, spray, debris
├── hooks/
│   ├── useSpeedTest.ts          # (preserve existing logic)
│   ├── useLatencyTest.ts        # (preserve existing logic)
│   ├── useAnimationFrame.ts     # (update for stop-motion timing)
│   └── useCharacterState.ts     # NEW: emotion state management
├── components/
│   ├── OceanCanvas.tsx           # Updated canvas component
│   ├── UIOverlay.tsx             # Redesigned UI
│   ├── ResultsCard.tsx           # Postcard-style results
│   └── StartScreen.tsx           # NEW: illustrated intro
└── types/
    └── index.ts                  # Add CharacterEmotion, SpeechBubble types
```

---

## 13. Quality Checklist

- [ ] Every line looks hand-drawn (wobble, not perfect curves)
- [ ] Character expresses appropriate emotion for network state
- [ ] Speech bubbles appear naturally, not spammy
- [ ] Stop-motion feel is noticeable but not jarring
- [ ] Paper texture is visible but not distracting
- [ ] Colors are warm and cohesive
- [ ] Typography feels handwritten, not just a font
- [ ] Mobile: character and boat remain readable at small sizes
- [ ] Performance: 60fps maintained (stop-motion reduces actual draw calls)
- [ ] Accessibility: reduced-motion mode disables jitter and stop-motion
