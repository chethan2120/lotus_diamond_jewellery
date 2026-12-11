import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = path.resolve("public/images");

async function cut(input, output) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const bg = [data[0], data[1], data[2]];
  const thresh = 18;
  const limit = thresh * thresh;
  const varLimit = 36;
  const luma = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    luma[i] = data[o] * 0.3 + data[o + 1] * 0.59 + data[o + 2] * 0.11;
  }
  const variance = (x, y) => {
    let sum = 0;
    let sum2 = 0;
    let n = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const v = luma[yy * width + xx];
        sum += v;
        sum2 += v * v;
        n++;
      }
    }
    const mean = sum / n;
    return sum2 / n - mean * mean;
  };
  const seen = new Uint8Array(width * height);
  const qx = new Int32Array(width * height);
  const qy = new Int32Array(width * height);
  let qs = 0;
  let qe = 0;
  const removable = (x, y) => {
    const i = y * width + x;
    const o = i * 4;
    const dr = data[o] - bg[0];
    const dg = data[o + 1] - bg[1];
    const db = data[o + 2] - bg[2];
    if (dr * dr + dg * dg + db * db > limit) return false;
    return variance(x, y) <= varLimit;
  };
  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (seen[i] || !removable(x, y)) return;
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
  for (let y = 2; y < height - 2; y += 4) {
    for (let x = 2; x < width - 2; x += 4) {
      if (!seen[y * width + x] && removable(x, y)) flood(x, y);
    }
  }

  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3] > 0 ? 1 : 0;
  const radius = 11;
  const r2 = radius * radius;
  const dil = new Uint8Array(alpha.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let on = 0;
      for (let dy = -radius; dy <= radius && !on; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        const row = yy * width;
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          if (alpha[row + xx]) {
            on = 1;
            break;
          }
        }
      }
      dil[y * width + x] = on;
    }
  }
  const closed = new Uint8Array(alpha.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let hole = 0;
      for (let dy = -radius; dy <= radius && !hole; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        const row = yy * width;
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          if (!dil[row + xx]) {
            hole = 1;
            break;
          }
        }
      }
      closed[y * width + x] = hole ? 0 : 1;
    }
  }

  const original = await sharp(input).ensureAlpha().raw().toBuffer();
  for (let i = 0; i < closed.length; i++) original[i * 4 + 3] = closed[i] ? 255 : 0;
  await fs.promises.mkdir(path.dirname(output), { recursive: true });
  await sharp(original, { raw: { width, height, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(output);
  const preview = output.replace(".webp", "-preview.jpg");
  await sharp({ create: { width, height, channels: 3, background: "#e6d5c0" } })
    .composite([{ input: output }])
    .jpeg({ quality: 80 })
    .toFile(preview);
  console.log("wrote", output);
}

await cut(path.join(root, "pieces/01-hero.webp"), path.join(root, "cut/01-hero.webp"));
await cut(path.join(root, "pieces/01-side.webp"), path.join(root, "cut/01-side.webp"));
