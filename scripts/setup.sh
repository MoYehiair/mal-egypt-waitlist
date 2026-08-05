#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

npm install

if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "Created .env.local from .env.example (local JSON store)."
fi

mkdir -p data
if [ ! -f data/waitlist.json ]; then
  echo "[]" > data/waitlist.json
fi

echo "Starting Mal Egypt waitlist at http://localhost:3000"
npm run dev
