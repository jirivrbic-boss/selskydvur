#!/usr/bin/env node
import { execSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

function killDevServers() {
  const patterns = [
    "next dev",
    "next-server",
    "node.*\\.next",
    "npx next dev",
  ];
  for (const pattern of patterns) {
    try {
      execSync(`pkill -f '${pattern}' 2>/dev/null || true`, { stdio: "ignore", shell: true });
    } catch {
      /* ignore */
    }
  }
}

killDevServers();
// Počkat, až procesy skutečně skončí (jinak se .next maže za běhu)
execSync("sleep 2", { stdio: "ignore", shell: true });
killDevServers();

rmSync(resolve(root, ".next"), { recursive: true, force: true });

console.log("Cache .next smazána. Spouštím dev server…\n");

const child = spawn("npx", ["next", "dev"], {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code) => process.exit(code ?? 0));
