# AI BAITHAK ARCADE

A 3D neon arcade lounge browser game built for the **AI Baithak** community (`@ai_baithak`), presented by **Kamran Sikandar**.  
*"Come, Build, Together!"*

## Features
- **3D Neon Arcade Lounge (Three.js + UnrealBloomPass):** Dark brick walls, hanging neon ring lights, purple confetti carpet, central rotating **BAITHAK CUP** hub sign, **INFORMATION** desk with Byte the 3D robot mascot, animated arcade cabinets, and 9 community NPCs with floating tags.
- **4 Pillar Mini-Games + Final Cup:**
  1. **LEARN — AI or Not?:** Tap Left (Fixed Rules) or Right (Pattern-Based AI) on everyday tech.
  2. **BUILD — Spot the Lie:** Two AI answer lines appear; tap the hallucination/bluff before time runs out.
  3. **CONNECT — Link Up:** Memory-match tech & AI icons against the clock.
  4. **GROW — Level Climb:** One-button jump & glide runner with coyote time and input buffering.
  5. **FINAL — Baithak Cup:** Unlocks after earning all 4 badges — a 4-round remix with a persistent leaderboard.
- **Procedural Web Audio:** Chiptune SFX, combo pitch-shifting, and ambient arcade hum with instant mute (`M`).
- **LocalStorage Persistence:** Saves earned badges, best scores, star ratings, and Baithak Cup leaderboard.
- **Desktop & Mobile Ready:** `WASD`/Arrows + `E` + `Space` + `M` + `Esc`, plus responsive touch virtual joystick.

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Keep the default Vite settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.
