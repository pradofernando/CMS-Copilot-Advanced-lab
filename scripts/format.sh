#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."

npm --prefix web run format
npm --prefix web run format:java
if [ -x .venv/bin/python ]; then
  .venv/bin/python -m ruff format api-python
elif [ -x .venv/Scripts/python.exe ]; then
  .venv/Scripts/python.exe -m ruff format api-python
else
  printf '%s\n' 'Python formatting skipped: set up the optional root .venv to include it.'
fi
