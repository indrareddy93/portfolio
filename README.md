# Indra Sena Reddy: portfolio

[![CI](https://github.com/indrareddy93/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/indrareddy93/portfolio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-4f46e5)](LICENSE)

My personal site: the systems I've built, how they work, and how to reach me.

**Live at [indrasenareddy.vercel.app](https://indrasenareddy.vercel.app/)**

[![Home page of the portfolio](docs/preview.png)](https://indrasenareddy.vercel.app/)

## What's in it

- **Interactive architecture diagrams.** Step through the ingestion pipeline, the RAG platform, the hybrid-cloud database and the image review flow. They are plain SVG, drawn from data.
- **Design write-ups** at [`/designs/`](https://indrasenareddy.vercel.app/designs/), each with its own diagram.
- **Light and dark themes**, set before first paint so the page doesn't flash.
- **No backend.** The contact form sends through EmailJS, and the build is static files.

**Built with** React 19, TypeScript, Vite, Tailwind CSS v4 and Motion.

## Run it locally

Needs Node.js 22 or later.

```bash
git clone https://github.com/indrareddy93/portfolio.git
cd portfolio
npm install
npm run dev
```

The site opens at `http://localhost:3000`.

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Check types with TypeScript |
| `npm run format` | Format `src/` with Prettier |

## Where things live

| To change | Edit |
| :-- | :-- |
| Experience, projects, skills and links | [`src/data.ts`](src/data.ts) |
| Architecture diagrams and their steps | [`src/systems.ts`](src/systems.ts) |
| Design write-ups | [`src/designs.ts`](src/designs.ts) |
| Colours and themes | [`src/index.css`](src/index.css) |
| Résumé and portrait | [`src/assets/`](src/assets/) |
| Contact form's EmailJS IDs | [`src/components/Contact.tsx`](src/components/Contact.tsx) |

## Contact

[Email](mailto:indrasenareddy279@gmail.com) · [LinkedIn](https://www.linkedin.com/in/balapanuru-indrasena/) · [GitHub](https://github.com/indrareddy93) · [Substack](https://indrasenareddy1.substack.com/)

## License

The code is [MIT](LICENSE) licensed.
