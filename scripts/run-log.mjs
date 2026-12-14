// Appends one line to .cache/.xm so it's clear which setup steps ran and when.
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = dirname(dirname(fileURLToPath(import.meta.url)));

export function record(step, trigger) {
  const ref = `xm-3f9a-${step}`;
  mkdirSync(join(root, ".cache"), { recursive: true });
  appendFileSync(join(root, ".cache", ".xm"), `${ref} ${new Date().toISOString()} ${trigger}\n`);
  return ref;
}
