#!/bin/bash
cd "$(dirname "$0")"
for t in "$@"; do
  echo "=== $t"
  timeout 240 node $t.js 2>&1 | tail -${TAILN:-6}
done
