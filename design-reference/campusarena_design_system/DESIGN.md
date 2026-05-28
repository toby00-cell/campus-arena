---
name: CampusArena Design System
colors:
  surface: '#f7faf5'
  surface-dim: '#d8dbd6'
  surface-bright: '#f7faf5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4ef'
  surface-container: '#ecefe9'
  surface-container-high: '#e6e9e4'
  surface-container-highest: '#e0e3de'
  on-surface: '#191d19'
  on-surface-variant: '#404942'
  inverse-surface: '#2d312e'
  inverse-on-surface: '#eff2ec'
  outline: '#707972'
  outline-variant: '#bfc9c0'
  surface-tint: '#206b47'
  primary: '#004328'
  on-primary: '#ffffff'
  primary-container: '#0a5c3a'
  on-primary-container: '#89d2a7'
  inverse-primary: '#8dd6ab'
  secondary: '#835500'
  on-secondary: '#ffffff'
  secondary-container: '#feae2c'
  on-secondary-container: '#6b4500'
  tertiary: '#632526'
  on-tertiary: '#ffffff'
  tertiary-container: '#803b3b'
  on-tertiary-container: '#ffaeab'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#a8f3c5'
  primary-fixed-dim: '#8dd6ab'
  on-primary-fixed: '#002111'
  on-primary-fixed-variant: '#005232'
  secondary-fixed: '#ffddb4'
  secondary-fixed-dim: '#ffb955'
  on-secondary-fixed: '#291800'
  on-secondary-fixed-variant: '#633f00'
  tertiary-fixed: '#ffdad8'
  tertiary-fixed-dim: '#ffb3b1'
  on-tertiary-fixed: '#3c070b'
  on-tertiary-fixed-variant: '#743232'
  background: '#f7faf5'
  on-background: '#191d19'
  surface-variant: '#e0e3de'
typography:
  display-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  data-lg:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
  data-sm:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-caps:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '800'
    lineHeight: 16px
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 20px
  margin-mobile: 16px
  margin-desktop: 40px
---

## Brand & Style
The design system is built for the high-stakes, high-energy world of Nigerian collegiate esports. It captures a "Nigerian-pride" aesthetic by blending the structural authority of a professional sports scoreboard with the vibrant, social energy of a modern campus portal.

The style is **Bold and High-Contrast**, leaning into **Neo-Brutalism**. It utilizes heavy outlines, aggressive typography, and a "stadium-ready" visual language. The UI should evoke a sense of competition, prestige, and academic community. Layouts are dense but highly legible, prioritizing the "thrill of the win" and the clarity of the rank.

## Colors
The palette is rooted in the Nigerian national identity, using **Deep Nigerian Green** as the anchor for authority and heritage. **Campus Gold** acts as the high-energy accent, reserved for calls-to-action, winners, and critical highlights.

- **Primary (#0A5C3A):** Used for headers, primary buttons, and structural navigation.
- **Secondary (#F5A623):** Used for "Champion" states, currency, and interactive highlights.
- **Surface:** A warm **Cream (#FFF8EC)** provides a grounded, academic feel in light mode, while a deep **Slate Black (#0D1117)** provides the "gamer" aesthetic for dark mode.
- **Functional:** Success and Error colors are mapped to "Win" and "Loss" states respectively. Warning is utilized for "Live" match indicators.

## Typography
The typography system uses a hierarchical approach to separate identity from information:
- **Headlines:** Use Plus Jakarta Sans with extra-bold weights to mimic the architectural feel of stadium signage.
- **Body:** Standardized on Plus Jakarta Sans for a clean, modern, and tech-friendly reading experience.
- **Data & Stats:** JetBrains Mono is used exclusively for ELO ratings, scores, rankings, and countdown timers to provide a technical, "engineered" precision that differentiates player stats from standard text.
- **Casing:** Use uppercase for `label-caps` to denote categories, section headers, and "LIVE" tags.

## Layout & Spacing
The layout follows a **12-column fluid grid** for desktop and a **4-column grid** for mobile. The design system uses a strict 8px rhythmic scale.

- **Desktop:** 40px outer margins with 24px gutters. Content should be grouped in high-contrast blocks to simulate scoreboard modules.
- **Mobile:** 16px outer margins. Cards should span the full width to maximize readability of stats.
- **Density:** High information density is encouraged for leaderboard views, using tight vertical padding (sm) to allow more rows to be visible above the fold.

## Elevation & Depth
This design system rejects soft ambient shadows in favor of **Bold Borders and Tonal Layering**. 

- **Depth via Borders:** Instead of shadows, depth is communicated through 2px or 3px solid borders (#1A1A1A). 
- **Hard-Shadows:** For high-priority elements like "Join Tournament" buttons, use a "Hard Shadow" (offset 4px/4px) in the Primary Green or Neutral color to create a tactile, physical lift.
- **Interactive States:** On hover, elements should shift their hard-shadow offset to 0px/0px, simulating a physical "press" into the page.

## Shapes
Shapes are **Soft but Structural**. A consistent 4px (0.25rem) radius is used for most UI components to maintain a clean, professional look that doesn't feel overly "bubbly."

- **Cards:** 0.5rem (rounded-lg) for the container, but headers within cards remain sharp-bottomed to sit flush against the content area.
- **Avatars:** Strictly circular (pill-shaped) to provide a soft contrast against the otherwise rectangular, boxy UI.

## Components
- **Stadium Cards:** Card headers should have a contrasting background (Primary Green) with the title in white or gold. Use a "clipped corner" or thick bottom border (4px) to separate the header from the body.
- **Ranked Avatars:** Player profile photos must be wrapped in a 3px solid border indicating their tier:
    - *Bronze:* #CD7F32
    - *Silver:* #C0C0C0
    - *Gold:* #F5A623 (Secondary)
    - *Legend:* #9333EA (Vibrant Purple)
- **Scoreboard Rows:** Alternating background shades for rows. Use JetBrains Mono for the rank number and ELO. Include a small "Trend" indicator (Up/Down arrow) next to the rank.
- **Buttons:** 2px solid black border. Use Primary Green for main actions and Gold for "Premium/Win" actions.
- **Live Match Pulse:** Elements marked as "Live" should feature a 2px outer glow or a subtle rhythmic scale animation (1.0 to 1.02) using the Warning color.
- **Input Fields:** Thick 2px borders that change to Primary Green on focus. Use JetBrains Mono for entered numerical data.