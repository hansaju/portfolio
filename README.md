# Muhammed Sajad, Cloud & DevOps engineer

A one-screen portfolio: a 3D ID badge on a lanyard you can drag and flip.
The front is blue and the back is green, after the blue/green releases he ships. Flipping the badge moves the traffic over.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `out/`.

## Change the content

All text lives in `lib/profile.json`. The badge faces are images drawn from it, so redraw them after an edit:

```bash
npm i --no-save playwright && npx playwright install chromium
npm run badge
```

The portrait is `art/portrait.png`, a 100×85 pixel sprite on a transparent background. The badge script scales it up.
