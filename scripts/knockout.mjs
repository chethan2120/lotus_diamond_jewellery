import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = path.resolve("public/images");

function dist2(data, o, bg) {
  const dr = data[o] - bg[0];
  const dg = data[o + 1] - bg[1];
  const db = data[o + 2] - bg[2];
  return dr * dr + dg * dg + db * db;
}

async function knockout(input, output, mode) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const bg = [data[0], data[1], data[2]];
  const thresh = mode === "white" ? 26 : 16;
  const limit = thresh * thresh;
  const seen = new Uint8Array(width * height);
  const qx = new Int32Array(width * height);
  const qy = new Int32Array(width * height);
  let qe = 0;
  let qs = 0;

  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (seen[i]) return;
    if (dist2(data, i * 4, bg) > limit) return;
    seen[i] = 1;
    qx[qe] = x;
    qy[qe] = y;
    qe++;
  };

  const flood = (x, y) => {
    tryPush(x, y);
    while (qs < qe) {
      const cx = qx[qs];
      const cy = qy[qs];
      qs++;
      data[(cy * width + cx) * 4 + 3] = 0;
      tryPush(cx + 1, cy);
      tryPush(cx - 1, cy);
      tryPush(cx, cy + 1);
      tryPush(cx, cy - 1);
    }
  };

  for (let x = 0; x < width; x++) {
    flood(x, 0);
    flood(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    flood(0, y);
    flood(width - 1, y);
  }

  const flat = (x, y) => {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) return false;
        const i = yy * width + xx;
        if (seen[i]) continue;
        if (dist2(data, i * 4, bg) > limit) return false;
      }
    }
    return true;
  };

  for (let y = 2; y < height - 2; y += 3) {
    for (let x = 2; x < width - 2; x += 3) {
      const i = y * width + x;
      if (seen[i]) continue;
      if (dist2(data, i * 4, bg) > limit) continue;
      if (!flat(x, y)) continue;
      flood(x, y);
    }
  }

  await fs.promises.mkdir(path.dirname(output), { recursive: true });
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(output);
  console.log("wrote", path.relative(process.cwd(), output));
}

await knockout(path.join(root, "pieces/01-hero.webp"), path.join(root, "cut/01-hero.webp"), "white");
await knockout(path.join(root, "pieces/01-side.webp"), path.join(root, "cut/01-side.webp"), "white");
await knockout(path.join(root, "stills/07.webp"), path.join(root, "cut/07-still.webp"), "black");
