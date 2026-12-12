# Beir Sheli - one-time setup for Windows
# Run in PowerShell:
#   irm https://raw.githubusercontent.com/omrimatar/omrimatar/claude/great-keller-0r8nrl/beir-sheli/setup-windows.ps1 | iex
# Another folder: first run  $Target = "D:\my-folder"  and then the line above.

$ErrorActionPreference = "Stop"
$Branch = "claude/great-keller-0r8nrl"
$Repo = "https://github.com/omrimatar/omrimatar.git"

# Default folder: <Desktop>\harel\beir-sheli-videos in Hebrew (built from char codes so it survives any encoding)
if (-not $Target) {
  $harel = -join [char[]](0x05D4,0x05E8,0x05D0,0x05DC)
  $videos = -join [char[]](0x05E1,0x05E8,0x05D8,0x05D5,0x05E0,0x05D9,0x20,0x05D1,0x05E2,0x05D9,0x05E8,0x20,0x05E9,0x05DC,0x05D9)
  $Target = Join-Path (Join-Path "$env:USERPROFILE\Desktop" $harel) $videos
}

function Refresh-Path { $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") }
function Need($cmd) { -not (Get-Command $cmd -ErrorAction SilentlyContinue) }
function WingetInstall($id) { Write-Host "Installing $id ..." -ForegroundColor Cyan; winget install --id $id -e --accept-source-agreements --accept-package-agreements --silent | Out-Host }

Write-Host "=== Beir Sheli setup ===" -ForegroundColor Yellow
Write-Host "Target folder: $Target"

# 1) Tools
if (Need "git")    { WingetInstall "Git.Git" }
if (Need "node")   { WingetInstall "OpenJS.NodeJS.LTS" }
if ((Need "py") -and (Need "python")) { WingetInstall "Python.Python.3.12" }
if (Need "ffmpeg") { WingetInstall "Gyan.FFmpeg" }
Refresh-Path

# 2) Get the project from GitHub
if (Test-Path (Join-Path $Target ".git")) {
  Write-Host "Folder already has the project - pulling updates" -ForegroundColor Cyan
  git -C "$Target" fetch origin $Branch
  git -C "$Target" checkout $Branch
  git -C "$Target" pull --ff-only origin $Branch
} else {
  New-Item -ItemType Directory -Force -Path (Split-Path $Target) | Out-Null
  git clone --branch $Branch $Repo "$Target"
}

# 3) Project dependencies
Set-Location (Join-Path $Target "beir-sheli")
npm install
npx playwright install chromium
$py = if (Get-Command "py" -ErrorAction SilentlyContinue) { "py" } else { "python" }
& $py -m pip install --upgrade pip
& $py -m pip install -r requirements.txt

# 4) Claude Code (to continue the conversation in the terminal)
if (Need "claude") {
  Write-Host "Installing Claude Code ..." -ForegroundColor Cyan
  irm https://claude.ai/install.ps1 | iex
  Refresh-Path
}

Write-Host ""
Write-Host "=== Done! ===" -ForegroundColor Green
Write-Host "Videos:        $Target\beir-sheli\out"
Write-Host "Instructions:  $Target\beir-sheli\WINDOWS.md"
Write-Host ""
Write-Host "Continue the same conversation in the terminal:" -ForegroundColor Yellow
Write-Host "  cd `"$Target`""
Write-Host "  claude auth login        (same claude.ai account)"
Write-Host "  claude --teleport        (pick the Beir Sheli session)"
