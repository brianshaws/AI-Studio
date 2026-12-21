# Changelog

All notable changes to **Jewel Pop Boutique** are documented in this file.

## [1.2.0] - 2026-12-21

### Added
- **Boy & Girl Doll Switcher**: Added quick **Girl / Boy** toggle and **Look** customizer controls beside the 3D doll at the top of the screen.
- **Per-Character Saved Profiles**: Boy and girl dolls now maintain independent saved outfits and appearances (`equippedByGender` and `appearanceByGender`) while sharing coins and unlocked wardrobe items, with automatic `localStorage` migration from v1 saves.
- **Doll Customizer & Presets**:
  - 8 quick-pick illustrated buddy presets (4 girl: Maya, Amara, Chloe, Sofia; 4 boy: Leo, Kai, Mateo, Sam).
  - 6 selectable skin tones, 6 hair colors, and 5 eye colors rendered live on the 3D doll.
- **Expanded All-Kids Wardrobe**: Added boy-friendly and gender-inclusive 3D outfits, hairstyles, hats, glasses, back gear, and handheld props (including Star Tee & Jeans, Super Hero, Dino Explorer, Astronaut Suit, Royal Knight, Spiky Crop, Cool Swoop, Sporty Cap, Dino Hood, Cool Shades, Hero Cape, Rocket Pack, Soccer Ball, and Toy Rocket).

### Changed
- **All-Kids 3D Stage & HUD Theme**: Refreshed the 3D sky backdrop, turntable pedestal, puzzle board tray, Android `theme-color`, and HUD accents to a bright sky-blue, sunshine, and rainbow palette suited for all children.
- **3D Facial & Outfit Geometry**: Updated `DollRig` to render distinct girl/boy facial details and full 3D pants, tunics, capes, and jetpacks alongside dresses and wings.

## [1.1.0] - 2026-12-21

### Added
- **Educational Alphabet & Number Matching**:
  - Added **ABC** (`A–Z`), **Big & Small** (`Aa` uppercase/lowercase matching), and **Numbers** (`1–10`) learning modes.
  - Added 7 progressive 6-symbol tile sets (`A–F`, `G–L`, `M–R`, `S–X`, `U–Z`, `1–6`, and `5–10`).
- **3D Letter & Number Medallions**: Upgraded sculpted 3D gems with high-contrast glossy enamel letter/number medallions and visual counting dots for numbers 1–10.
- **Phonics & Counting Speech**: Integrated Web Speech Synthesis readout for letters, phonics words, and numbers when tapping or matching tiles.
- **Target Prompts & Star Chart**: Added the doll's "Find +15" target symbol prompt for bonus coins and Gold Stars, plus an interactive **Learn** drawer with a Gold Star Sticker Chart.

## [1.0.0] - 2026-12-21

### Added
- **3D Portrait Match-3 Gameplay**: Built a 6×6 sliding gem puzzle with 6 sculpted 3D gem types, touch swipe and tap-to-swap controls, match cascades, idle hints, and coin rewards per match.
- **Interactive 3D Dress-Up Doll**: Added a rotating 3D doll stage above the puzzle board with celebration animations and a slide-up **Shop** drawer for buying and equipping dresses, hair, hats, glasses, wings, and handheld props.
- **Procedural Audio & Local Persistence**: Added a procedural Web Audio marimba/chime sound synthesizer and automatic progress saving via `localStorage`.
