# indrasenareddy.vercel.app

My personal site. React + Vite + Tailwind CSS v4, no backend. The contact form sends through EmailJS.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # outputs to dist/
```

## Editing content

Almost everything on the page (experience, projects, skills, links) lives in [`src/data.ts`](src/data.ts),
so updating the site usually means editing that one file. The résumé PDF and portrait are in `src/assets/`.

The 3D architecture diagrams are described as plain data in [`src/systems.ts`](src/systems.ts): nodes with a
position on the floor, edges between them, and the steps that walk through each flow. They're rendered with
react-three-fiber, and that code is lazy-loaded only when the Systems section scrolls into view.

Colours are CSS variables at the top of [`src/index.css`](src/index.css); the dark theme just swaps them.

## Contact

Balapanuru Indra Sena Reddy · [indrasenareddy279@gmail.com](mailto:indrasenareddy279@gmail.com) ·
[LinkedIn](https://www.linkedin.com/in/balapanuru-indrasena/) ·
[GitHub](https://github.com/indrareddy93) · [Substack](https://indrasenareddy1.substack.com/)
