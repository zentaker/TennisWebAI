#!/usr/bin/env bash
set -euo pipefail

printf 'success\n' | tee /tmp/tenniswebai-pipe-success.txt >/dev/null
if (exit 7) 2>&1 | tee /tmp/tenniswebai-pipe-failure.txt >/dev/null; then
  echo 'tee masked a failing producer' >&2
  exit 1
fi
echo 'pipefail preserves producer success and failure exit codes'
