// Skin bawaan dibuat langsung di canvas, jadi tidak perlu file aset
export function defaultSkin(ctx) {
  const fill = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  ctx.clearRect(0, 0, 64, 64);
  fill('#c98f6b', 0, 0, 32, 16);
  fill('#4a2f1d', 8, 0, 16, 8);
  fill('#4a2f1d', 0, 8, 32, 2);
  for (const x of [9, 13]) fill('#ffffff', x, 12, 2, 1);
  for (const x of [10, 13]) fill('#3b5bdb', x, 12, 1, 1);
  fill('#14b8a6', 16, 16, 24, 16);
  for (const [x, y] of [[40, 16], [32, 48]]) { fill('#c98f6b', x, y, 16, 16); fill('#14b8a6', x, y, 16, 8); }
  for (const [x, y] of [[0, 16], [16, 48]]) { fill('#334e9e', x, y, 16, 16); fill('#555555', x, y + 14, 16, 2); }
}

export async function loadSkin(source, ctx) {
  const image = new Image();
  image.src = source;
  await image.decode().catch(() => { throw new Error('File bukan PNG yang valid'); });
  if (image.width !== 64 || image.height !== 64) {
    throw new Error(`Ukuran skin harus 64×64, file ini ${image.width}×${image.height}`);
  }
  ctx.clearRect(0, 0, 64, 64);
  ctx.drawImage(image, 0, 0);
}
