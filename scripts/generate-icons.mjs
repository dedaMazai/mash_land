/**
 * Генерация фавиконок и иконок PWA из вордмарка PDP.
 * Источник формы — src/shared/assets/brand/mark.json. Запуск: yarn generate-icons
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const pub = (name) => path.join(root, 'public', name);
const mark = JSON.parse(await readFile(path.join(root, 'src/shared/assets/brand/mark.json'), 'utf8'));

// Монохром PDP: белые буквы на чёрной плашке — читаются и на светлой, и на тёмной панели браузера
const BLACK = '#000000';
const WHITE = '#FFFFFF';

const [vx, vy, vw, vh] = mark.viewBox;

/**
 * Квадратная иконка: чёрная плашка, белый вордмарк по центру.
 * markRatio — ширина вордмарка относительно стороны, radius — скругление фона (0 — во весь квадрат).
 */
function iconSvg({ size = 512, markRatio = 0.6, radius = 0.22 } = {}) {
  const w = size * markRatio;
  const s = w / vw;
  const h = vh * s;
  const tx = (size - w) / 2 - vx * s;
  const ty = (size - h) / 2 - vy * s;
  const r = size * radius;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="${BLACK}"/>
  <g fill="${WHITE}" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(5)})">
    ${mark.letters.map((d) => `<path d="${d}"/>`).join('\n    ')}
  </g>
</svg>
`;
}

const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** ICO-контейнер из PNG-кадров (поддерживается всеми современными браузерами) */
function ico(frames) {
  const header = Buffer.alloc(6 + frames.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = header.length;
  frames.forEach(({ size, data }, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt8(0, e + 2);
    header.writeUInt8(0, e + 3);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...frames.map((f) => f.data)]);
}

// Для мелких размеров буквы крупнее — иначе не читаются
const small = iconSvg({ markRatio: 0.86, radius: 0.2 });
const regular = iconSvg({ markRatio: 0.78, radius: 0.22 });
// Маскируемая и apple-иконка — фон во весь квадрат, вордмарк в безопасной зоне
const fullBleed = iconSvg({ markRatio: 0.68, radius: 0 });
const maskable = iconSvg({ markRatio: 0.56, radius: 0 });

await writeFile(pub('favicon.svg'), regular);
const icoFrames = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(small, size) })));
await writeFile(pub('favicon.ico'), ico(icoFrames));
await writeFile(pub('favicon-32.png'), await png(small, 32));
await writeFile(pub('apple-touch-icon.png'), await png(fullBleed, 180));
await writeFile(pub('icon-192.png'), await png(regular, 192));
await writeFile(pub('icon-512.png'), await png(regular, 512));
await writeFile(pub('icon-maskable-512.png'), await png(maskable, 512));
await writeFile(pub('mstile-150.png'), await png(fullBleed, 150));
await rm(pub('favicon.png'), { force: true });

console.log('Icons generated in public/');
