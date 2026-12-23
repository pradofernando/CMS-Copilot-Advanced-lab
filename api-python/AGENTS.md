# Folder map

- `main.py` - FastAPI application and routes
- `cases.py` - requests, history and SQLite
- `feed.py`, `kit.py` - vendor feed and kit tracker
- `tests/` - API, migration, feed and kit tests
- `../db/migrations/` - shared SQL and sample data
- `../feeds/` - vendor export and schema
- `../.venv/` - Python virtual environment

## Commands from `api-python/`

| Task | Windows PowerShell | macOS / Linux |
| --- | --- | --- |
| Install | `..\.venv\Scripts\python.exe -m pip install -r requirements.txt` | `../.venv/bin/python -m pip install -r requirements.txt` |
| Build | `..\.venv\Scripts\python.exe -m compileall -q .` | `../.venv/bin/python -m compileall -q .` |
| Test | `..\.venv\Scripts\python.exe -m pytest -q` | `../.venv/bin/python -m pytest -q` |
| Run | `..\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000` | `../.venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000` |
