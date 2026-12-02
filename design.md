---
version: alpha
name: Stripe Clean Infrastructure
description: A bright, minimal, high-trust financial platform system with bold accent color and airy editorial typography.
colors:
  primary: "#533AFD"
  secondary: "#061B31"
  tertiary: "#B9B9F9"
  neutral: "#FFFFFF"
  surface: "#FFFFFF"
  on-surface: "#061B31"
  background: "#FFFFFF"
  text: "#061B31"
  border: "#E5EDF5"
  muted: "#6E7B8C"
  accent: "#FF7A00"
  error: "#D73A31"
typography:
  headline-display:
    fontFamily: "sohne-var"
    fontSize: "48px"
    fontWeight: 300
    lineHeight: "55.2px"
    letterSpacing: "-0.96px"
  headline-lg:
    fontFamily: "sohne-var"
    fontSize: "32px"
    fontWeight: 300
    lineHeight: "35.2px"
    letterSpacing: "-0.64px"
  headline-md:
    fontFamily: "sohne-var"
    fontSize: "26px"
    fontWeight: 300
    lineHeight: "29.12px"
    letterSpacing: "-0.26px"
  headline-sm:
    fontFamily: "sohne-var"
    fontSize: "16px"
    fontWeight: 300
    lineHeight: "22.4px"
    letterSpacing: "0px"
  body-lg:
    fontFamily: "sohne-var"
    fontSize: "18px"
    fontWeight: 300
    lineHeight: "28px"
    letterSpacing: "-0.24px"
  body-md:
    fontFamily: "sohne-var"
    fontSize: "14px"
    fontWeight: 300
    lineHeight: "24px"
    letterSpacing: "-0.32px"
  body-sm:
    fontFamily: "sohne-var"
    fontSize: "12px"
    fontWeight: 300
    lineHeight: "18px"
    letterSpacing: "0px"
  label-lg:
    fontFamily: "sohne-var"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "22px"
    letterSpacing: "0px"
  label-md:
    fontFamily: "sohne-var"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "0px"
  label-sm:
    fontFamily: "sohne-var"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "0px"
  code:
    fontFamily: "Source Code Pro"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
    letterSpacing: "0px"
rounded:
  none: "0px"
  sm: "4px"
  md: "6px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "32px"
  lg: "48px"
  xl: "80px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "16px 24px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "16px 24px"
    height: "48px"
  button-link:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.none}"
    padding: "0px"
    height: "auto"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "20px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "8px 12px"
---

# Stripe Clean Infrastructure

## Overview
Stripe’s visual language feels modern, confident, and highly restrained, with a strong emphasis on trust and clarity rather than ornament. The page is spacious and editorial, using large open areas, thin rules, and soft gradients to keep the experience light even when the content is dense. The tone is professional and premium, but the accent color and hero artwork add enough energy to keep it feeling current and ambitious.

## Colors
- **Primary (#533AFD):** A vivid electric violet used for the main CTA, active links, and key emphasis. It gives the interface its most recognizable brand signature.
- **Secondary (#061B31):** A deep navy-ink used for navigation, headlines, and core text. It reads as authoritative and high-trust without feeling harsh black.
- **Tertiary (#B9B9F9):** A soft lavender tint used for borders and subtle supporting UI. It keeps secondary elements visible while staying delicate.
- **Neutral (#FFFFFF):** The dominant canvas color for the page. It preserves a clean, airy, high-contrast presentation.
- **Surface (#FFFFFF):** Cards, buttons, and panels sit on the same bright white base to maintain a flat, uncluttered system.
- **On-surface (#061B31):** The default readable text color on white surfaces. It is the primary workhorse for body copy and utility labels.
- **Border (#E5EDF5):** A very light blue-gray used for separators and structural lines. It suggests structure without visual heaviness.
- **Muted (#6E7B8C):** A restrained slate tone for secondary metadata and subdued copy. It supports hierarchy without competing for attention.
- **Accent (#FF7A00):** A warm orange-like accent that appears in the hero artwork and contributes energy and motion. It is expressive rather than functional.
- **Error (#D73A31):** A clear warning red reserved for validation and destructive states. It should stay visually distinct from the brand violet.

## Typography
The system is built on `sohne-var`, with `Source Code Pro` reserved for code-like or technical moments. Headlines are extremely light in weight at 300, which creates a refined, modern, almost editorial feel; the large hero line is the best example of this treatment. Body copy also stays light and open, with generous line height to support readability across long marketing sections.

Use `headline-display`, `headline-lg`, and `headline-md` for large marketing statements and section intros. Use `body-lg` and `body-md` for explanatory copy, product messaging, and supporting text. Use `label-lg`, `label-md`, and `label-sm` for buttons, nav items, and small metadata. Letter spacing is slightly tightened in larger headlines to preserve elegance, while labels stay neutral and un-caps-locked; the source does not rely on uppercase tracking conventions.

## Layout
The layout is centered around a wide, fluid marketing grid with large horizontal margins and a strong sense of breathing room. Content is visually anchored in a central column while decorative artwork spills into the right side, creating asymmetry without losing structure. Section spacing follows a clear rhythm: `xs` and `sm` for local gaps, `md` for component separation, and `lg` to `xl` for section breaks and major vertical transitions.

Use generous padding around hero sections and cards, with boundaries defined more by thin borders than by heavy containers. The page feels more like a polished editorial landing page than a dense application shell. Keep content widths moderate for readability, and avoid compressing text blocks too tightly.

## Elevation & Depth
The system is intentionally flat. Depth is created through contrast, spacing, and layered color rather than shadows, and the styleguide confirms that shadows are effectively absent. Cards and buttons rely on borders, fills, and positioning to distinguish themselves, which keeps the interface crisp and fast.

Where hierarchy is needed, prefer subtle borders like `Border (#E5EDF5)` and tonal variation rather than drop shadows. The hero artwork provides the strongest sense of depth through overlapping translucent ribbons and gradients. That layered visual treatment should remain decorative, not structural.

## Shapes
The shape language is restrained and practical, with small radii on interactive elements and slightly softer rounding on content containers. Buttons use `rounded.sm` for a compact, precise feel, while cards use `rounded.md` to feel a bit more open and contained. Overall, the system reads as architectural and minimal rather than pillowy or playful.

Avoid overly large corner radii except on chips or fully rounded badges. The visual signature should come from spacing, color, and typography rather than exaggerated curvature.

## Components
Buttons are the clearest interactive motif in the system. `button-primary` is the main action style: violet fill, white text, `48px` height, and `16px 24px` padding for a balanced, confident CTA. `button-secondary` inverts the treatment with a white fill and violet text, typically paired with a light border for contrast. `button-link` should be used for low-emphasis navigation or inline actions; it has no border, no fill, and no extra padding.

Primary buttons should feel decisive and stable, not oversized. Secondary buttons should remain clearly actionable but visually quieter than primary. Hover and focus states should be subtle: slightly stronger contrast, clear focus indication, and no heavy shadows.

Cards use a white background, `1px` border, `rounded.md`, and `20px` padding. They should feel clean and informational, with no deep elevation. Inputs should match the card language closely: white surface, light border, `rounded.sm`, and comfortable internal padding. Keep form controls visually aligned with the broader minimal aesthetic.

Chips should be compact and softly rounded, using `rounded.full` when used as filters, tags, or small status markers. Navigation and utility links should remain text-forward and understated. Any decorative or technical text can use the `code` style sparingly, but it should never dominate product UI.

## Do's and Don'ts
- Do keep layouts airy, with large margins and clear text blocks.
- Do use `sohne-var` for nearly all interface text, reserving the code font for technical details.
- Do rely on border color and spacing for hierarchy instead of shadows.
- Do make primary actions violet and visually prominent.
- Don't introduce heavy drop shadows or glassmorphism effects.
- Don't use strong rounded corners on large containers or navigation elements.
- Don't crowd the hero or section content with dense blocks of text.
- Don't replace the restrained navy text with pure black unless necessary for accessibility.