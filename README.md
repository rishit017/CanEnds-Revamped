# CanEnds Revamped

A modern redesign of the Can Ends Group website, combining cinematic 3D product animations with an interactive industrial product catalogue.

The project explores how an otherwise conventional manufacturing website can be transformed into an immersive digital product experience while keeping product information easy to access.

**Live Demo:** [CanEnds Revamped](https://canends-revamped.onrender.com)

## Features

- Scroll-driven 3D can rotation, exploded views and reassembly.
- Cinematic transitions highlighting individual components and product families.
- Interactive animations for product subtypes.
- Searchable catalogue covering 11 product families and 94 model listings.
- Product-specific technical specifications and enquiry links.
- Responsive layouts for desktop, tablet and mobile.
- Reduced-motion support and fallback visuals for devices without WebGL.
- Company information, certificates, careers and contact pages.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Component-based UI |
| TypeScript | Application logic and type safety |
| Three.js | Real-time 3D rendering and product models |
| GSAP & ScrollTrigger | Scroll-driven animations and transitions |
| CSS | Responsive styling and visual effects |
| Vite | Development server and production build |
| Render | Static site hosting |

## How It Works

The 3D models are created using procedural geometry in Three.js. GSAP connects the animation timeline to the user's scroll position, allowing the entire product presentation to play forward or backward naturally.

The product catalogue uses structured data derived from the company's existing website, keeping technical specifications separate from the visual presentation.

## Getting Started

```bash
git clone https://github.com/rishit017/CanEnds-Revamped.git
cd CanEnds-Revamped
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
npm run preview
```

The production build is generated in the `dist` directory.

## Testing

The project includes browser-based tests for catalogue navigation, responsive layouts, scroll behaviour and animation performance. Detailed verification notes are available in [`audit/QA.md`](audit/QA.md).

## Disclaimer

This is an independent website redesign and demonstration project based on the existing Can Ends Group website. Product models are illustrative reconstructions, not engineering CAD models. Product branding and reference materials belong to their respective owners.

## Developer

**Rishit Rajput**

[GitHub](https://github.com/rishit017) | [LinkedIn](https://www.linkedin.com/in/rishit017/)
