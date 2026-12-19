# Flappy Papugai

A full-screen tropical Flappy Bird clone inspired by [kubowania/flappy-birds-react-native](https://github.com/kubowania/flappy-birds-react-native). Guide a scarlet macaw parrot through layered rainforest bamboo trunks, collect glowing exotic fruit for bonus points, unlock five parrot skins, and chase Bronze-to-Platinum medals right in the browser.

---

## Languages & Technologies

<p align="left">
  <img src="docs/icons/typescript.svg" alt="TypeScript" width="44" height="44" />
  <img src="docs/icons/react.svg" alt="React" width="44" height="44" />
  <img src="docs/icons/tailwindcss.svg" alt="Tailwind CSS" width="44" height="44" />
  <img src="docs/icons/vite.svg" alt="Vite" width="44" height="44" />
  <img src="docs/icons/html5.svg" alt="HTML5" width="44" height="44" />
  <img src="docs/icons/css3.svg" alt="CSS3" width="44" height="44" />
  <img src="docs/icons/svg.svg" alt="SVG" width="44" height="44" />
  <img src="docs/icons/webaudio.svg" alt="Web Audio API" width="44" height="44" />
</p>

| Technology | Role in Flappy Papugai |
| :--- | :--- |
| **TypeScript** | Strong typing for game states, parrot skins, fruit bonuses, physics presets, and saved progress |
| **React 19** | Component architecture (`GameStage`, `Bird`, `Obstacles`, `FruitItem`, `JungleBackdrop`) and hooks |
| **Tailwind CSS 4** | Full-viewport layout, modals, HUD styling, and responsive typography |
| **Vite 8** | Fast development server and optimized production builds |
| **HTML5 & `localStorage`** | Semantic container, keyboard/pointer events, and persistent scores, medals, fruits, and skins |
| **CSS3 Keyframes** | GPU-friendly compositor-only animations (`transform` and `opacity`) for parallax layers, bobbing fruit, popups, and impact shake |
| **Inline SVG** | Crisp resolution-independent parrot skins, bamboo trunks, tropical fruits, layered rainforest hills, and scrolling turf |
| **Web Audio API** | Synthesized arcade sound effects (flap, pipe score, fruit arpeggio, bamboo hit, unlock chime) with zero external MP3 files |

---

## Gameplay Video

Below is a live recording captured directly from the running app showing the parrot dodging bamboo trunks, grabbing tropical fruit, dropping feather particles, reaching a new personal best (Score 23, Silver Medal), and ending at the Game Over screen.

![Flappy Papugai Gameplay Preview](docs/gameplay.gif)

- **Watch / download HD MP4:** [`docs/gameplay.mp4`](docs/gameplay.mp4)

<video src="docs/gameplay.mp4" controls muted loop width="720">
  Your browser does not support embedded video playback. View the animated preview above or open <a href="docs/gameplay.mp4">docs/gameplay.mp4</a>.
</video>

---

## Screenshots & Explanations

### 1. Title Screen
![Flappy Papugai Title Screen](docs/title-screen.png)

The full-screen tropical opening view powered by `GameStage.tsx` and `JungleBackdrop.tsx`. The Scarlet Macaw gently hovers in place using a sine wave (`Math.sin(now * 0.0048) * 11`) in front of slanted golden sunbeams, drifting clouds, misty rainforest hills, and scrolling palms. The top-left HUD displays your saved **Best Score** (`18`) and **Total Fruit** (`22`), while the compact center controls let you jump straight into play or open **Skins** and **Medals & Scores**.

### 2. Active Gameplay
![Flappy Papugai Active Gameplay](docs/active-gameplay.png)

Mid-flight action at **Score 23** with **7 fruits collected** in the current run. Segmented bamboo trunks (`Obstacles.tsx`) scroll from right to left at a smooth delta-normalized speed while glowing mangoes (`+1`), passion berries (`+2`), and a golden pineapple (`+3`) bob inside the gaps (`FruitItem.tsx`). Notice the live feather trail fluttering behind the parrot after a flap and the top-right **Pause** and **Mute** affordances.

### 3. Parrot Skins Wardrobe
![Flappy Papugai Skins Modal](docs/skins-modal.png)

Opened right over the live jungle canvas without leaving the game. All five parrot palettes (**Scarlet Macaw**, **Blue & Gold**, **Emerald Amazon**, **Sun Conure**, and **Hyacinth Royal**) are rendered using the exact same reusable `ParrotSvg` component from `Bird.tsx`. Locked skins display their requirement (total fruit collected or target score) and unlock automatically when reached.

### 4. Medals & Top Local Scores
![Flappy Papugai Medals and Scores](docs/medals-scores.png)

Displays the four medal tiers (**Bronze 5+**, **Silver 12+**, **Gold 25+**, **Platinum 40+**) alongside the top five local runs stored in `localStorage`. Each leaderboard row records the score, fruit count, and the parrot skin icon used during that run.

### 5. Game Over Scorecard
![Flappy Papugai Game Over Screen](docs/game-over.png)

Triggered immediately after hitting a bamboo trunk or the mossy forest floor. Shows the brief post-crash tumble in the background, earned **Silver Medal**, **New Personal Best** badge, **Score (23)**, **Fruit (7)**, and **Best (23)**. Players can hit **Play Again** (or press `Space`) to restart instantly, swap skins, or return to the title screen.

---

## Simple Game Coding Analysis

### Project Structure

```text
src/
├── App.tsx                  # Loads/saves progress in localStorage and renders GameStage
├── index.css                # Tailwind v4 setup + compositor-only CSS keyframes
├── types/
│   └── game.ts              # Types, physics presets, 5 parrot skins, 3 fruits, 4 medals
├── utils/
│   ├── sound.ts             # Web Audio API sound synthesizer (no audio assets needed)
│   └── storage.ts           # localStorage load/save helpers + skin unlock detection
└── components/
    ├── GameStage.tsx        # Core game loop, physics, collision, particles, and HUD/modals
    ├── Bird.tsx             # Reusable multi-skin parrot SVG sprite with flap animation
    ├── Obstacles.tsx        # Segmented bamboo trunks with rim caps and leaf tufts
    ├── FruitItem.tsx        # Collectible Mango, Passion Berry, and Golden Pineapple SVGs
    └── JungleBackdrop.tsx   # Multi-layer parallax rainforest backdrop and scrolling floor
```

### 1. Game State Machine

A four-state union keeps every screen transition predictable and prevents orphaned timers:

```ts
export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
```

- **`TITLE_MENU`**: Hovering parrot, moving parallax backdrop, modals allowed.
- **`PLAYING`**: Gravity, bamboo scrolling, fruit spawning, collision detection, and scoring active.
- **`PAUSED`**: Freezes physics cleanly while preserving exact pipe, fruit, and bird coordinates.
- **`GAME_OVER`**: Plays impact shake, flash, feather burst, and tumbling drop while showing the scorecard.

### 2. Delta-Normalized 60fps Game Loop

Instead of `setInterval` (which drifts on busy devices or different monitor refresh rates), the loop uses `requestAnimationFrame` normalized to a 60 Hz frame step:

```ts
const rawDtMs = Math.min(40, now - lastTime); // clamp prevents teleporting after tab switch
lastTime = now;
const dt = rawDtMs / 16.6667; // 1.0 on a 60fps display
```

All movement (gravity, pipe scrolling, particle drift, and rotation) multiplies by `dt`, so the game feels equally snappy on 60 Hz laptops and 120 Hz phones.

### 3. Gravity, Flap Impulse & Rotation

Every frame pulls the parrot downward using simple Euler integration, while flapping applies an instant upward velocity impulse and a subtle squash-and-stretch kick:

```ts
// Gravity update each frame
velocityRef.current = Math.min(12.2, velocityRef.current + cfg.gravity * dt);
birdYRef.current += velocityRef.current * dt;

// On flap (Space / Click / Tap)
velocityRef.current = -cfg.jumpVelocity; // upward impulse
squashRef.current = 1.16;                // brief stretch eased back to 1.0
```

The parrot tilts naturally based on velocity:

```ts
const rotation = Math.max(-28, Math.min(72, velocityRef.current * 5.6));
```

### 4. Forgiving AABB Pipe Collision & Radial Fruit Pickup

Because the parrot SVG has decorative tail feathers and a curved crest sticking slightly outside its core body, collision checks apply `hitboxForgiveness` (5 px padding on each side in Classic mode) so near-misses feel fair:

```ts
const pad = cfg.hitboxForgiveness;
const bLeft = bX + pad;
const bRight = bX + BIRD_WIDTH - pad;
const bTop = birdYRef.current + pad;
const bBottom = birdYRef.current + BIRD_HEIGHT - pad;

const overlapsX = bRight > pipe.x && bLeft < pipe.x + cfg.pipeWidth;
if (overlapsX && (bTop < pipe.gapTop || bBottom > pipe.gapTop + gap)) {
  collided = true;
}
```

Fruit pickups use Euclidean distance (`Math.hypot`) with a generous radius so grabbing a Mango, Berry, or Pineapple mid-dive feels rewarding:

```ts
const dist = Math.hypot(fruit.x - bCenterX, fruit.y - bCenterY);
if (dist < FRUIT_SIZE * 0.92 + 12) {
  scoreRef.current += FRUIT_CONFIGS[fruit.kind].bonus;
  runFruitsRef.current += 1;
}
```

### 5. Visual Juice & Web Audio Synthesis

- **Feathers & Sparkles**: Each flap spawns 3 matching parrot feathers with gentle gravity and horizontal sway; crashing bursts 16 feathers outward. Grabbing fruit bursts diamond sparkles.
- **Floating Popups & Shake**: Collecting fruit triggers `+1`, `+2`, or `+3` rising text popups (plus a micro-shake on Golden Pineapples), and crashing fires a white flash and quick camera shake (`prefers-reduced-motion` compliant).
- **Procedural Audio (`sound.ts`)**: Uses Web Audio API oscillators (`triangle`, `sine`, `square`, `sawtooth`) with frequency ramps and gain envelopes so every sound plays instantly with zero file downloads.

### 6. Local Progress Persistence

`utils/storage.ts` saves everything under a single `localStorage` key (`flappy_papugai_progress_v1`):

- Highest score (`bestScore`) and Top 5 runs (`highScores`)
- Cumulative fruit count (`totalFruits`)
- Equipped parrot skin (`selectedSkin`)
- Earned medal IDs (`unlockedMedals`)

---

## Controls & Reference

### Controls

| Input | Action |
| :--- | :--- |
| `Space` / `↑` / `W` / Click / Tap | Start game, flap wings, or restart after Game Over |
| `P` / `Esc` | Pause or resume active run (also closes open modals) |
| `M` | Mute or unmute synthesized sound effects |

### Tropical Fruits

| Fruit | Bonus Points | Spawn Chance |
| :--- | :---: | :---: |
| **Mango** | `+1` | 55% |
| **Passion Berry** | `+2` | 29% |
| **Golden Pineapple** | `+3` | 16% |

### Parrot Skins

| Skin | Unlock Requirement |
| :--- | :--- |
| **Scarlet Macaw** | Unlocked by default |
| **Blue & Gold** | Collect 10 total fruits |
| **Emerald Amazon** | Reach a score of 10 |
| **Sun Conure** | Collect 30 total fruits |
| **Hyacinth Royal** | Reach a score of 25 |

### Medals

| Medal | Score Required |
| :--- | :---: |
| **Bronze** | `5+` |
| **Silver** | `12+` |
| **Gold** | `25+` |
| **Platinum** | `40+` |

---

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:3000`). To create a production build:

```bash
npm run build
npm run preview
```

---

## Credits

Game concept inspired by [Ania Kubów's `flappy-birds-react-native`](https://github.com/kubowania/flappy-birds-react-native). Reimagined for the web with a tropical rainforest theme, parrot skins, fruit collectibles, synthesized sound effects, and local progression.
