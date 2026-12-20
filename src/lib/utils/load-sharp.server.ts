import { createRequire } from "node:module";
import path from "node:path";
import type Sharp from "sharp";

type SharpModule = typeof Sharp;

let cachedSharp: SharpModule | undefined;

/**
 * Load sharp from node_modules on disk instead of the bundle.
 *
 * sharp picks its native addon (@img/sharp-<platform>/sharp.node) with a
 * computed require, so `bun build --compile` cannot embed it. Resolving from
 * the working directory works the same under `bun server.ts`, Vite dev, and
 * the compiled executable (which ships node_modules/sharp beside it).
 */
export function loadSharp(): SharpModule {
  cachedSharp ??= createRequire(path.join(process.cwd(), "package.json"))(
    "sharp",
  ) as SharpModule;
  return cachedSharp;
}
