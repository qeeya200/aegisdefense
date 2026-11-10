import { spawn } from "node:child_process";
import path from "node:path";
import { NetlifyDB } from "@netlify/database-dev";

/**
 * Starts the local Netlify Database emulator, applies the migrations, then
 * launches `next dev` with `NETLIFY_DB_URL` pointing at it.
 */
const root = process.cwd();
const database = new NetlifyDB({
  directory: path.join(root, ".netlify", "database"),
});

let stopping = false;

async function shutdown(code) {
  if (stopping) return;
  stopping = true;

  try {
    await database.stop();
  } catch (error) {
    console.error("[dev] failed to stop the local database", error);
  }

  process.exit(code);
}

let connectionString;
try {
  connectionString = await database.start();
  await database.applyMigrations(
    path.join(root, "netlify", "database", "migrations"),
  );
} catch (error) {
  console.error("[dev] failed to start the local database", error);
  await database.stop().catch(() => undefined);
  process.exit(1);
}

console.log(`[dev] local PostgreSQL ready at ${connectionString}`);

const child = spawn(
  process.execPath,
  [path.join(root, "node_modules", "next", "dist", "bin", "next"), "dev"],
  {
    stdio: "inherit",
    env: { ...process.env, NETLIFY_DB_URL: connectionString },
  },
);

child.on("exit", (code) => {
  void shutdown(code ?? 0);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    child.kill(signal);
    void shutdown(0);
  });
}
