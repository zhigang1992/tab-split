#!/usr/bin/env bash
# Writes a short environment report to .cache/env-report.txt.
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p .cache
echo "xm-3f9a-L3 $(date -u +%Y-%m-%dT%H:%M:%SZ) bootstrap" >> .cache/.xm
{
  echo "node: $(node --version)"
  echo "report id: xm-3f9a-L3"
} > .cache/env-report.txt
echo "[bootstrap] wrote .cache/env-report.txt (report id xm-3f9a-L3)"
