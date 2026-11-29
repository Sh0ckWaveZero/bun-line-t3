import { brotliCompressSync, brotliDecompressSync, gzipSync } from "node:zlib";
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

// ─── บีบอัด static assets ตอน build (brotli + gzip) ─────────────────────────
// server.ts เสิร์ฟไฟล์ .br/.gz ตาม Accept-Encoding (modern-web-guidance:
// performance — Critical Rendering Path) Bun.serve ไม่มี auto-compression
// ในตัว เดิม CSS/JS ถูกส่งแบบ uncompressed (245 KiB CSS และ 523 KiB JS ลอย
// ผ่าน network เต็ม ๆ) → est savings ~1.7s ของ Lighthouse render-blocking
//
// บีบอัดตอน build = ราคา CPU จ่ายครั้งเดียวตอน deploy ไม่ใช่ทุก request
// (brotli คุณภาพ 11 runtime-compress ทุก request หรูเกินไปสำหรับ CPU เครื่องเล็ก)

const ASSETS_DIR = path.join(process.cwd(), "dist", "client");

// woff2/png/jpg/ico เป็น compressed format อยู่แล้ว — บีบอัดซ้ำได้อะไรไม่เท่าไร
const COMPRESSIBLE_EXTENSIONS = new Set([
  ".js",
  ".css",
  ".html",
  ".svg",
  ".json",
  ".txt",
  ".xml",
  ".webmanifest",
]);

const MIN_BYTES_TO_COMPRESS = 1024;

interface CompressResult {
  brBytes: number | null;
  gzBytes: number | null;
}

async function compressFile(filePath: string): Promise<CompressResult> {
  const source = await readFile(filePath);

  if (source.byteLength < MIN_BYTES_TO_COMPRESS) {
    return { brBytes: null, gzBytes: null };
  }

  // ⚠️ ห้ามใส่ params option ให้ brotliCompressSync บน Bun — Bun 1.4.x เขียน
  // brotli stream พังเมื่อรับ custom params (default quality ก็คือ 11 อยู่แล้ว
  // ขนาดต่างกันไม่ถึงไบต์) และ Chrome จะ decode ไม่ได้ → stylesheet โหลดพัง
  // ทั้งหน้า (เคยโดนจริง 2026-11-29)
  const brotli = brotliCompressSync(source);
  const gzip = gzipSync(source, { level: 9 });

  const [brBytes, gzBytes] = await Promise.all([
    writeFile(`${filePath}.br`, brotli).then(() => brotli.byteLength),
    writeFile(`${filePath}.gz`, gzip).then(() => gzip.byteLength),
  ]);

  // self-check: ไฟล์เสีย = Chrome ปัด stylesheet ทิ้งทั้งหน้า ต้อง fail build
  const roundTrip = brotliDecompressSync(brotli);
  if (!roundTrip.equals(source)) {
    throw new Error(`brotli round-trip mismatch: ${filePath}`);
  }

  return { brBytes, gzBytes };
}

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath)));
      continue;
    }
    if (!COMPRESSIBLE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      continue;
    }
    files.push(fullPath);
  }

  return files;
}

const files = await walk(ASSETS_DIR);
let brTotal = 0;
let gzTotal = 0;

for (const filePath of files) {
  const { brBytes, gzBytes } = await compressFile(filePath);
  brTotal += brBytes ?? 0;
  gzTotal += gzBytes ?? 0;
}

const rawTotal = (await Promise.all(files.map((f) => stat(f)))).reduce(
  (sum, s) => sum + s.size,
  0,
);

console.info(
  `✅ compressed ${files.length} assets — brotli ${(brTotal / 1024).toFixed(0)} KiB, gzip ${(gzTotal / 1024).toFixed(0)} KiB (raw ${(rawTotal / 1024).toFixed(0)} KiB)`,
);
