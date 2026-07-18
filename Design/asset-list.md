# Sailing Trivia Premium - Design Asset Inventory

This document serves as the definitive inventory of design assets for the Sailing Trivia Premium application, based on the approved visual style established in `image_12.png`.

**Design Principles:** Professional, friendly, adventurous, elegant, mobile-first, minimal, high readability.
**Visual Style:** Clean UI elements, distinct card system, integrated iconography, nautical-inspired backgrounds.
**Color Palette:** Deep Navy, Gold, White, Sand/Off-White, Turquoise accents.
**Typography:** Clean, sans-serif fonts. Large headers, excellent spacing for readability.
**Iconography:** Uniform, line-art vector style with rounded edges. Minimalist and consistent across all categories and actions.

---

## 1. Core UI Icons (Line Art)

These icons are used across all screens for navigation, actions, and game mechanics. They must maintain the precise line-weight and rounded style seen in `image_12.png`.

| Icon Name | Description | Usage |
| :--- | :--- | :--- |
| `action_settings` | Ship's wheel (helm) | Top Bar Action |
| `action_search` | Magnifying glass | Top Bar Action |
| `game_correct` | Simple checkmark (V) | Answer Feedback (Correct) |
| `game_timer` | Hourglass | Question Header |
| `nav_home` | House silhouette | Bottom Navigation |
| `nav_groups` | User group silhouette | Bottom Navigation |
| `nav_profile` | Single user silhouette | Bottom Navigation |
| `nav_leaderboard`| Trophy | Bottom Navigation |

---

## 2. Category Icons (Vector)

These icons represent specific trivia categories. They are integrated into the category cards with the same line-art style as the Core UI icons.

| Icon Name | Description | Usage |
| :--- | :--- | :--- |
| `cat_navigation` | Compass rose | Category Card |
| `cat_weather` | Stylized wind/waves | Category Card |
| `cat_nautical_rules` | Lighthouse silhouette | Category Card |
| `cat_maritime_history`| Classic sailboat silhouette | Category Card |

---

## 3. Background Assets

Backgrounds are designed to be subtle and non-distracting, providing a premium nautical feel.

| Asset Name | Description | Usage |
| :--- | :--- | :--- |
| `bg_app_textured` | Off-white background with a very subtle, debossed contour line pattern (as seen in `image_12.png`). | All Screens (Under-layer) |
| `bg_card_light` | Solid white with soft shadow. | Category Cards, Question Card, Answer Cards |
| `bg_card_deep` | Deep Navy background (solid or subtle gradient). | "Sailing Master Class" Premium Card |

---

## 4. Decorative & Illustrative Elements

These elements enhance the premium and thematic experience.

| Asset Name | Description | Usage |
| :--- | :--- | :--- |
| `illus_premium_badge` | Detailed gold anchor emblem within the "Sailing Master Class" card. | Premium Card |
| `progress_star` | Gold outlined star. Used as a visual divider/marker. | Category Grid Section |
| `avatar_placeholder` | (Implicit) Standard profile silhouette. | Bottom Navigation |

---

## 5. UI Components

These reusable components define the structure of the screens.

*   **Header (Home):** "Ahoy, Captain!" (Large Font), Action Icons (Settings, Search).
*   **Header (Question):** Hourglass, Score, Question Text Card.
*   **Premium Card:** Deep Navy card with Gold text and Anchor illustration.
*   **Category Card:** Uniform white cards with rounded corners, centered icon, and title below.
*   **Answer Card:** Uniform white cards with rounded corners, letter (A, B, C, D), answer text, and correct checkmark (if applicable).
*   **Selected State:** Answer card highlighted with a sand-colored background glow.
*   **Bottom Navigation:** Fixed bar with four active/inactive line-art icons.

---
*End of Asset List - Version 1.0*