---
version: 1.0.0
name: Integrated Math 3 Design System
colors:
  primary: "#C73800"
  secondary: "#F1EAE3"
  accent: "#006D6E"
  background: "#FBFAF8"
  foreground: "#0D0604"
  muted: "#F4EFEA"
  destructive: "#D30046"
  border: "#D9D3CD"
  input: "#8B857F"
  chart-1: "#C73800"
  chart-2: "#00989A"
  chart-3: "#D30046"
  chart-4: "#DB9500"
  chart-5: "#008E3E"
typography:
  display-lg:
    fontFamily: "Lora, Charter, Cambria, Noto Serif, Times New Roman, serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.2
  display-md:
    fontFamily: "Lora, Charter, Cambria, Noto Serif, Times New Roman, serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.25
  body-lg:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.75
  body-md:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  label-mono:
    fontFamily: "Fira Code, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.2
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
---

# Integrated Math 3 Design System

## Overview
This design system is tailored for the **Integrated Math 3** educational platform. It emphasizes readability, academic warmth, and a focused learning environment. The theme uses a "warm academic orange" as its primary brand color, balanced by a "muted teal" accent and clean serif typography for textbook content.

## Colors

The system uses OKLCH colors for modern browser support and better perceptual uniformity.

- **Primary (#C73800):** `oklch(0.55 0.19 40)`. Used for branding, primary buttons, and active states. Represents academic energy and focus.
- **Secondary (#F1EAE3):** `oklch(0.94 0.012 70)`. A warm sand color used for large backgrounds and secondary surfaces.
- **Accent (#006D6E):** `oklch(0.47 0.11 195)`. A muted teal that complements the primary orange. Used for calls to action and highlighting.
- **Background (#FBFAF8):** `oklch(0.985 0.003 75)`. A barely warm white to reduce eye strain during long reading sessions.
- **Foreground (#0D0604):** `oklch(0.13 0.016 45)`. A warm near-black for high-contrast text.
- **Input (#8B857F):** `oklch(0.62 0.012 70)`. The outline of each field and answer box. It has a contrast of at least 3:1. Use **Border** for decorative lines only.

### Chart Colors
The chart palette is designed for distinctiveness in data visualization:
- **Chart 1:** Primary Orange (#C73800)
- **Chart 2:** Teal (#00989A)
- **Chart 3:** Destructive Red (#D30046)
- **Chart 4:** Golden Yellow (#DB9500)
- **Chart 5:** Green (#008E3E)

## Typography

The system employs a multi-font strategy to distinguish between different types of information.

- **Display (Lora):** A serif font used for lesson titles, headings, and textbook content to evoke a traditional academic feel.
- **Body (DM Sans):** A clean sans-serif used for UI elements, navigation, and instructions to ensure clarity.
- **Mono (Fira Code):** Used for mathematical notation (where appropriate) and technical labels.

The app does not contain the Lora, DM Sans, or Fira Code font files. A device without these fonts uses the fallback fonts.

### Typography Scale
- **Display LG:** 32px, Bold. For page headers and module titles.
- **Display MD:** 24px, Semi-bold. For section headers.
- **Body LG:** 18px, Regular. Optimized for textbook reading.
- **Body MD:** 16px, Regular. Standard UI text.
- **Label Mono:** 11px, Medium. For technical labels and metadata tags.

## Spacing

The spacing system follows a 4px/8px grid.

- **xs (4px):** Internal component padding.
- **sm (8px):** Component grouping.
- **md (16px):** Standard layout gaps and padding.
- **lg (24px):** Section spacing.
- **xl (32px):** Page-level container margins.

## Shape & Radius

Rounded corners are used to soften the UI while maintaining a professional appearance.

- **Small (4px):** Labels and small buttons.
- **Medium (6px):** Standard buttons and input fields.
- **Large (8px):** Cards and containers (`var(--radius)`).

## Elevation & Depth

The system uses subtle shadows to indicate elevation and interactive states.

- **Default Shadow:** `0 1px 4px oklch(0 0 0 / 0.06)`. Used for cards and secondary surfaces.
- **Hover Shadow:** `0 6px 20px oklch(var(--primary) / 0.12), 0 1px 4px oklch(0 0 0 / 0.08)`. Used to indicate interactive lift on hover.

## Components

### Buttons
Buttons use the `primary`, `secondary`, and `accent` color variants.
- **Default:** Primary orange with white text.
- **Outline:** Transparent with border.
- **Ghost:** Hover-only background for subtle actions.

### Course Cards
Course cards (`card-workbook`) feature a `3px` left border that changes to the `primary` color on hover, accompanied by a subtle lift effect (`translateY(-2px)`) and a deep shadow.

### Section Labels
Labels use `font-mono-num` with uppercase text and wide letter spacing (`0.12em`). They are typically rendered as pills with a light primary background.

## Dark Mode
The system includes a dark mode with adjusted OKLCH values to maintain perceptual consistency while reducing glare in low-light environments.

## Print Support
The design system includes a robust print stylesheet that:
- Hides non-essential UI (navigation, sidebars, buttons).
- Adjusts typography to point-based sizes (11pt body).
- Prevents page breaks inside content sections.
- Appends URLs to links for reference.

## Course Themes

The course layout sets `data-course`. The root colors in `app/globals.css` use the Integrated Math 3 palette.
The rules in `app/themes/courses.css` apply to the selected course.

| Course key | Palette | Theme block |
| --- | --- | --- |
| im1 | Orange and teal | `[data-course="im1"]` |
| im2 | Orange and teal | `[data-course="im2"]` |
| im3 | Orange and teal | `[data-course="im3"]` |
| precalc | Indigo and cyan | `[data-course="precalc"]` |
