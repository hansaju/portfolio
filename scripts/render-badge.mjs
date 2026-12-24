// Draws the badge from lib/profile.json and art/portrait.png into /public (faces are 1024x1440, the card's ratio):
//   card-front.webp, card-back.webp                 desktop badge: blue front, green back
//   card-front-mobile.webp, card-back-mobile.webp   phone badge: holds everything, rows on it are tappable
//   band.png                                        one tile of the strap
//   og.jpg, app/icon.png                            link preview and tab icon
// and writes lib/card-links.json: where each tappable row sits on the phone badge, so taps and art never drift apart.
// Edit lib/profile.json, then run:  npm run badge
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = (f) => join(root, "public", f);
const font = (f) => `data:font/woff2;base64,${readFileSync(join(root, "node_modules/geist/dist/fonts", f)).toString("base64")}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const profile = JSON.parse(readFileSync(join(root, "lib/profile.json"), "utf8"));
const linkedin = profile.contact.find((c) => c.name === "LinkedIn");
const email = profile.contact.find((c) => c.name === "Email");

const W = 1024;
const H = 1440;
// Keep in step with --blue and --green in app/globals.css.
const BLUE = "#8db8e8";
const GREEN = "#86d3a2";
const INK = "#10152a"; // the suit
const PAPER = "#f3f7fb"; // the shirt

const portrait = `data:image/png;base64,${readFileSync(join(root, "art/portrait.png")).toString("base64")}`;
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const arrow = svg(`<path d="M17 7 7 17"/><path d="M8 7h9v9"/>`);
const plus = svg(`<path d="M12 5v14"/><path d="M5 12h14"/>`);

const head = `<style>
@font-face{font-family:Pixel;src:url(${font("geist-pixel/GeistPixel-Square.woff2")})}
@font-face{font-family:Geist;src:url(${font("geist-sans/Geist-Variable.woff2")});font-weight:100 900}
@font-face{font-family:Mono;src:url(${font("geist-mono/GeistMono-Variable.woff2")});font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Geist;color:${INK};-webkit-font-smoothing:antialiased}
.abs{position:absolute}
.top{left:80px;right:80px;top:64px;display:flex;justify-content:space-between;font:500 34px/44px Pixel}
</style>`;

// The slot is punched through the top centre (about x 395-630, y 55-112), so nothing sits there.
const top = (side) => `<div class="abs top"><span>${esc(profile.place)}</span><span>${side}</span></div>`;

/* ---------- Front: the name, with the portrait under it ---------- */

const front = (extra) => `<!DOCTYPE html><html><head>${head}<style>
body{background:${BLUE}}
.given{left:78px;top:150px;font:500 78px/1 Pixel}
.family{left:0;width:1024px;top:222px;font:500 300px/1 Pixel;letter-spacing:-.02em;text-align:center;white-space:nowrap}
canvas{left:0;top:0}
.role{right:80px;top:146px;text-align:right;font:500 40px/1.15 Geist;letter-spacing:-.015em}
${extra.css}
</style></head><body>
${top("blue")}
<p class="abs given">${esc(profile.given)}</p>
<h1 class="abs family">${esc(profile.family.toUpperCase())}</h1>
<canvas class="abs" width="${W}" height="${H}"></canvas>
<p class="abs role">${esc(profile.role).replace(" engineer", "<br>engineer")}</p>
${extra.html}
<script>
window.ready = (async () => {
  const img = new Image();
  img.src = "${portrait}";
  await img.decode();
  const { naturalWidth: w, naturalHeight: h } = img;
  const art = new OffscreenCanvas(w, h).getContext("2d");
  art.drawImage(img, 0, 0);
  const alpha = art.getImageData(0, 0, w, h).data;
  const ctx = document.querySelector("canvas").getContext("2d");
  const PX = 12; // one pixel of the portrait, on the card
  const left = ${W} / 2 - 50.5 * PX; // his face is centered on column 50.5
  const top = ${H} - h * PX;

  // His outline in bigger pixels, one step to the side: the standby copy every blue/green release keeps.
  const BLOCK = 3, SHIFT = 6;
  ctx.fillStyle = "${GREEN}";
  for (let y = h - BLOCK; y > -BLOCK; y -= BLOCK) for (let x = 0; x < w; x += BLOCK) {
    let solid = 0;
    for (let j = 0; j < BLOCK; j++) for (let i = 0; i < BLOCK; i++)
      if (y + j >= 0 && x + i < w && alpha[((y + j) * w + x + i) * 4 + 3]) solid++;
    if (solid > BLOCK * BLOCK / 2) ctx.fillRect(left + (x - SHIFT) * PX, top + y * PX, BLOCK * PX, BLOCK * PX);
  }

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, left, top, w * PX, h * PX);
})();
</script>
</body></html>`;

const desktopFront = front({ css: "", html: "" });

const mobileFront = front({
  css: `.chip{right:64px;bottom:60px;display:flex;align-items:center;gap:14px;height:96px;padding:0 28px 0 34px;border-radius:999px;background:${GREEN};color:${INK};font:500 44px/1 Geist;white-space:nowrap}
.chip svg{width:40px;height:40px}`,
  html: `<a class="abs chip" data-url="${esc(email.url)}" data-label="Email">Email me${arrow}</a>`,
});

/* ---------- Desktop back ---------- */

const qr = QRCode.create(linkedin.url, { errorCorrectionLevel: "M" });
const n = qr.modules.size;
const cell = 14;
const quiet = 3;
let modules = "";
for (let y = 0; y < n; y++)
  for (let x = 0; x < n; x++)
    if (qr.modules.get(x, y)) modules += `<rect x="${(x + quiet) * cell}" y="${(y + quiet) * cell}" width="${cell}" height="${cell}"/>`;
const qrSize = (n + quiet * 2) * cell;

// Short names only, spread over the height of the QR code whatever their number.
const cardStack = profile.stack.filter((s) => s.length <= 10).slice(0, 10);
const stackGap = (503 - 34 * cardStack.length) / (cardStack.length - 1);

const desktopBack = `<!DOCTYPE html><html><head>${head}<style>
body{background:${GREEN}}
.lead{left:80px;top:184px;font:500 44px/1 Geist}
.mail{left:76px;top:252px;font:500 76px/1 Pixel;letter-spacing:-.02em;white-space:nowrap}
.qr{left:80px;top:410px;background:${PAPER};border-radius:24px}
.qr svg{display:block}
.scan{left:80px;top:${410 + qrSize + 26}px;font:500 34px/1 Geist}
.stack{left:${80 + qrSize + 48}px;top:414px;font:500 34px/1 Mono;display:grid;gap:${stackGap}px}
.creds{left:80px;right:80px;bottom:88px;display:grid}
.creds p{display:flex;justify-content:space-between;align-items:center;height:92px;border-top:3px solid ${INK};font:500 40px/1 Geist;letter-spacing:-.02em}
.creds b{font:500 38px/1 Pixel}
</style></head><body>
${top("green")}
<p class="abs lead">If found, roll back to</p>
<p class="abs mail">${esc(email.meta)}</p>
<div class="abs qr"><svg width="${qrSize}" height="${qrSize}" viewBox="0 0 ${qrSize} ${qrSize}" fill="${INK}">${modules}</svg></div>
<p class="abs scan">Scan for LinkedIn</p>
<div class="abs stack">${cardStack.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
<div class="abs creds">${profile.credentials.map((c) => `<p><span>${esc(c.name)}</span><b>${esc(c.meta)}</b></p>`).join("")}</div>
</body></html>`;

/* ---------- Phone back: work, contact and credentials ---------- */

const data = (item) => (item.note ? `data-note="${esc(item.note)}"` : `data-url="${esc(item.url)}"`);
const row = (item) => `<a class="row" ${data(item)} data-label="${esc(item.name)}">
  <span class="name">${esc(item.name)}</span><span class="meta">${esc(item.meta)}</span>${item.note ? plus : arrow}
</a>`;

const mobileBack = `<!DOCTYPE html><html><head>${head}<style>
body{background:${GREEN}}
main{position:absolute;left:72px;right:72px;top:158px}
h2{font:500 38px/1 Pixel;margin-bottom:18px}
h2:not(:first-child){margin-top:42px}
.row{display:grid;grid-template-columns:1fr auto 42px;align-items:center;gap:20px;height:92px;border-top:2.5px solid rgba(16,21,42,.32)}
.name{font:500 50px/1 Geist;letter-spacing:-.02em;white-space:nowrap}
.meta{font:500 40px/1 Mono;letter-spacing:-.03em;white-space:nowrap}
.row svg{width:42px;height:42px}
.cred{display:flex;justify-content:space-between;align-items:center;height:68px;font:500 42px/1 Geist;letter-spacing:-.015em;white-space:nowrap}
.cred b{font:500 40px/1 Mono}
</style></head><body>
${top("green")}
<main>
  <h2>Work</h2>
  <div>${profile.work.map(row).join("")}</div>
  <h2>Contact</h2>
  <div>${profile.contact.map(row).join("")}</div>
  <h2>Credentials</h2>
  <div>${profile.credentials.map((c) => `<p class="cred"><span>${esc(c.name)}</span><b>${esc(c.meta)}</b></p>`).join("")}</div>
</main>
</body></html>`;

/* ---------- Strap: one seamless tile; the component repeats it along the band ---------- */

const band = `<!DOCTYPE html><html><head>${head}<style>
body{width:auto;height:192px;display:inline-flex;background:${BLUE}}
.tile{height:192px;display:flex;align-items:center;gap:52px;padding:0 26px;position:relative}
.tile::before,.tile::after{content:"";position:absolute;left:0;right:0;height:14px}
.tile::before{top:0;background:${GREEN}}.tile::after{bottom:0;background:${GREEN}}
.t{font:500 84px/1 Pixel;color:${INK};white-space:nowrap}
.sq{display:flex}.sq i{width:24px;height:24px;background:${INK}}.sq i+i{background:${GREEN}}
</style></head><body><div class="tile"><span class="t">${esc(profile.name.toUpperCase())}</span><span class="sq"><i></i><i></i></span></div></body></html>`;

/* ---------- Link preview and tab icon ---------- */

const og = (card) => `<!DOCTYPE html><html><head>${head}<style>
body{width:1200px;height:630px;background:#0a0c13;color:#e9eef6}
h1{left:72px;top:72px;font:500 92px/.98 Pixel}
p{left:76px;top:282px;width:520px;font:500 36px/1.3 Geist}
.sq{left:76px;bottom:76px;display:flex}.sq i{width:36px;height:36px;background:${BLUE}}.sq i+i{background:${GREEN}}
img{right:80px;top:52px;width:510px;border-radius:40px;transform:rotate(4deg)}
</style></head><body><h1 class="abs">${esc(profile.given)}<br>${esc(profile.family)}</h1><p class="abs">${esc(profile.role)}</p>
<div class="abs sq"><i></i><i></i></div><img class="abs" src="data:image/webp;base64,${card}"></body></html>`;

const icon = `<!DOCTYPE html><html><head>${head}<style>
body{width:128px;height:128px;background:linear-gradient(90deg,${BLUE} 50%,${GREEN} 50%)}
b{left:0;width:128px;text-align:center;top:6px;font:500 116px/1 Pixel}
</style></head><body><b class="abs">${esc(profile.family[0])}</b></body></html>`;

/* ---------- Render ---------- */

const measure = (face) =>
  [...document.querySelectorAll("[data-url],[data-note]")].map((el) => {
    const r = el.getBoundingClientRect();
    const round = (v) => Math.round(v * 10000) / 10000;
    return {
      face,
      label: el.dataset.label,
      ...(el.dataset.url ? { url: el.dataset.url } : { note: el.dataset.note }),
      x: round(r.left / document.body.clientWidth),
      y: round(r.top / document.body.clientHeight),
      w: round(r.width / document.body.clientWidth),
      h: round(r.height / document.body.clientHeight),
    };
  });

// Encodes a PNG screenshot as WebP with the browser's own encoder, so no image library is needed.
const toWebp = async (page, png) =>
  Buffer.from(
    await page.evaluate(async (b64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${b64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d").drawImage(image, 0, 0);
      return canvas.toDataURL("image/webp", 0.92).split(",")[1];
    }, png.toString("base64")),
    "base64",
  );

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const show = async (html) => {
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(async () => {
    await window.ready;
    await document.fonts.ready;
  });
};

const links = [];
const faces = [
  ["card-front.webp", desktopFront],
  ["card-back.webp", desktopBack],
  ["card-front-mobile.webp", mobileFront, "front"],
  ["card-back-mobile.webp", mobileBack, "back"],
];
for (const [file, html, face] of faces) {
  await show(html);
  if (face) links.push(...(await page.evaluate(measure, face)));
  writeFileSync(pub(file), await toWebp(page, await page.screenshot({ type: "png" })));
}
await show(band);
writeFileSync(pub("band.png"), await page.locator(".tile").screenshot({ type: "png" }));

await page.setViewportSize({ width: 1200, height: 630 });
await show(og(readFileSync(pub("card-front.webp")).toString("base64")));
writeFileSync(pub("og.jpg"), await page.screenshot({ type: "jpeg", quality: 88 }));

await page.setViewportSize({ width: 128, height: 128 });
await show(icon);
writeFileSync(join(root, "app/icon.png"), await page.screenshot({ type: "png" }));
await browser.close();

writeFileSync(join(root, "lib/card-links.json"), JSON.stringify(links, null, 2) + "\n");
console.log(`Wrote ${faces.length} card faces, band.png, og.jpg, icon.png and ${links.length} card links`);
