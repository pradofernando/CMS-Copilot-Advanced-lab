$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    npm.cmd --prefix web run format
    if ($LASTEXITCODE) { throw 'Web formatting failed.' }
    npm.cmd --prefix web run format:java
    if ($LASTEXITCODE) { throw 'Java formatting failed.' }
    if (Test-Path -LiteralPath '.venv\Scripts\python.exe') {
        & '.\.venv\Scripts\python.exe' -m ruff format api-python
        if ($LASTEXITCODE) { throw 'Python formatting failed.' }
    } else {
        Write-Host 'Python formatting skipped: set up the optional root .venv to include it.'
    }
} finally {
    Pop-Location
}
