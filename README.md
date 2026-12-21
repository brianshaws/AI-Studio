# Jewel Pop Boutique

**Jewel Pop Boutique** is a colorful, portrait-oriented 3D educational match-3 puzzle and doll dress-up game for children, designed for Android touchscreens and mobile browsers. Kids slide 3D alphabet and number gems left, right, up, or down to match 3 or more in a row, hear phonics and counting prompts, earn Gold Stars and coins, and customize and dress up a 3D boy or girl doll at the top of the screen.

## Features

- **3D Sliding Match-3 Board**: Touch-friendly 6×6 gem board supporting both swipe gestures and tap-to-swap controls, cascading combos, coin bursts, and helpful idle hints.
- **Educational Learning Modes**:
  - **ABC (`A–Z`)**: Match uppercase letters across progressive 6-letter sets (`A–F` through `U–Z`) with spoken phonics and example words.
  - **Big & Small (`Aa`)**: Match uppercase and lowercase forms of the same letter together.
  - **Numbers (`1–10`)**: Match numbered gems featuring visual counting dots (`1–6` and `5–10`) with spoken number prompts.
- **Target Prompts & Star Chart**: Match the doll's requested letter or number for bonus coins and collect Gold Stars in the interactive **Learn** sticker chart.
- **Customizable 3D Boy & Girl Dolls**:
  - Switch between a **Girl** and **Boy** doll directly from the top of the screen—each saves its own outfit and look while sharing coins and unlocked items.
  - Pick from 8 ready-made buddy presets (4 girl, 4 boy) or customize 6 skin tones, 6 hair colors, and 5 eye colors.
  - Spend coins in the **Shop** on outfits (superhero suits, astronaut gear, dino explorers, royal knights, dresses, tutus), hairstyles, hats, glasses, back gear (capes, fairy wings, rocket packs), and handheld props.
- **100% Self-Contained & Offline-Friendly**: All 3D geometry, textures, and marimba/chime sound effects are procedurally generated with Three.js and the Web Audio API. Player progress saves automatically in browser `localStorage` with no backend or API keys required.

## Tech Stack

- **UI Framework**: React 19 + TypeScript
- **3D Rendering**: Three.js (WebGL PBR lighting & procedural 3D characters/gems)
- **Styling**: Tailwind CSS v4
- **Build Tool**: Vite 8
- **Audio & Speech**: Web Audio API + Web Speech Synthesis API

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v20 or later
- `npm` (included with Node.js)

### Install Dependencies

```bash
npm install
```

### Run Locally (Development)

```bash
npm run dev
```

Open `http://localhost:3000` in your browser. For the best preview on desktop, use browser DevTools device emulation in a portrait mobile viewport (e.g., 390×844 or 412×915).

### Type-Check & Compile for Web

```bash
# Type-check with TypeScript
npm run lint

# Compile production bundle into ./dist
npm run build

# Preview the compiled production build locally
npm run preview
```

## Compiling for Android (APK / AAB)

Because the app compiles to a self-contained static web bundle in `dist/`, you can package it into a native Android app with [Capacitor](https://capacitorjs.com/) and [Android Studio](https://developer.android.com/studio).

### Prerequisites for Android

- [Android Studio](https://developer.android.com/studio) with Android SDK & JDK 17+
- A physical Android device (with USB Debugging enabled) or an Android Virtual Device (AVD)

### Steps

1. **Build the web bundle**:
   ```bash
   npm run build
   ```

2. **Install Capacitor and add the Android platform**:
   ```bash
   npm install @capacitor/core @capacitor/android
   npm install -D @capacitor/cli
   npx cap init "Jewel Pop Boutique" com.example.jewelpopboutique --web-dir dist
   npx cap add android
   ```

3. **Sync the compiled bundle into the Android project**:
   ```bash
   npx cap sync android
   ```

4. **Lock portrait orientation (recommended)**:
   In `android/app/src/main/AndroidManifest.xml`, add `android:screenOrientation="portrait"` to the main `<activity>` element.

5. **Open and compile in Android Studio**:
   ```bash
   npx cap open android
   ```
   - To run on a connected phone or emulator, click **Run ▶**.
   - To compile an installable `.apk` or Google Play `.aab`, go to **Build → Build Bundle(s) / APK(s)** or **Build → Generate Signed Bundle / APK**.

> Whenever you edit files in `src/`, run `npm run build && npx cap sync android` before rebuilding in Android Studio.

## Project Structure

```text
├── index.html                  # Portrait mobile viewport & font setup
├── package.json                # Scripts and dependencies
├── vite.config.ts              # Vite + React + Tailwind configuration
├── tsconfig.json               # TypeScript compiler configuration
└── src/
    ├── main.tsx                # Application entry point
    ├── App.tsx                 # Top-level state, save migration & drawer wiring
    ├── index.css               # Tailwind import, fonts & animations
    ├── types/
    │   └── game.ts             # Shared game, learning & wardrobe types
    ├── data/
    │   ├── learning.ts         # A–Z phonics, 1–10 counting sets & modes
    │   └── wardrobe.ts         # Boy/girl presets, skin/hair/eye tones & shop catalog
    ├── game/
    │   └── match3Engine.ts     # 6×6 match-3 grid, cascade & hint logic
    ├── three/
    │   ├── GameSceneManager.ts # Three.js scene, camera, input & animations
    │   ├── dollBuilder.ts      # Procedural 3D boy & girl doll + clothing meshes
    │   └── gemBuilder.ts       # 3D sculpted gems with letter/number medallions
    ├── audio/
    │   └── soundEngine.ts      # Procedural Web Audio synth & phonics speech
    └── components/
        ├── GameHUD.tsx         # Coin counter, Boy/Girl switcher & target prompt
        ├── WardrobeDrawer.tsx  # Doll customizer & dress-up shop drawer
        └── LearningDrawer.tsx  # Mode picker, letter/number sets & Star Chart
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Serves the `dist/` build locally for testing |
| `npm run lint` | Runs `tsc --noEmit` to check TypeScript types |
| `npm run clean` | Removes build output (`dist/`) |
