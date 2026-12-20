// Entry point for the compiled production server (`bun run build:server`).
// The TanStack Start bundle is imported statically so `bun compile` embeds it;
// `bun server.ts` keeps loading dist/server/server.js from disk at runtime.
import serverEntry from "./dist/server/server.js";
import { startServer } from "./server";

await startServer(serverEntry);
