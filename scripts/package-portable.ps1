<#
.SYNOPSIS
    Packages a clean Windows Portable release archive for The Pocket Info - Sales OS.
.DESCRIPTION
    Creates dist\SalesOS-Windows-Portable-v<Version>.zip and its .sha256 checksum
    from the verified runtime files while excluding development artifacts, logs,
    git metadata, secrets, and documentation bloat.
#>

[CmdletBinding()]
param(
    [string]$Version = "0.9.0",
    [string]$OutputDir = "dist"
)

$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$StageRoot = Join-Path $RepoRoot (Join-Path $OutputDir "stage-v$Version")
$StageApp = Join-Path $StageRoot "SalesOS"
$ZipName = "SalesOS-Windows-Portable-v$Version.zip"
$ZipPath = Join-Path $RepoRoot (Join-Path $OutputDir $ZipName)
$ShaPath = "$ZipPath.sha256"

# Verify required runtime files exist
$RequiredPaths = @(
    "SalesOS.exe",
    "ffmpeg.dll",
    "icudtl.dat",
    "resources.pak",
    "LICENSES.chromium.html",
    "LICENSE",
    "LICENSE.electron.txt",
    "THIRD-PARTY-NOTICES.md",
    "resources\app\main.js",
    "resources\app\package.json",
    "resources\app\icon.ico",
    "resources\app\server\server.js",
    "resources\app\server\package.json",
    "resources\app\server\db\custom.db",
    "resources\app\server\.next-salesos",
    "resources\app\server\node_modules",
    "mcp-server\core.mjs",
    "mcp-server\index.ts",
    "mcp-server\index.mjs"
)

foreach ($rel in $RequiredPaths) {
    $full = Join-Path $RepoRoot $rel
    if (-not (Test-Path $full)) {
        throw "Required portable runtime file or directory missing: $full"
    }
}

# Clean previous staging & output
if (Test-Path $StageRoot) { Remove-Item $StageRoot -Recurse -Force }
if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }
if (Test-Path $ShaPath) { Remove-Item $ShaPath -Force }
New-Item -ItemType Directory -Path $StageApp -Force | Out-Null

Write-Host "Staging clean Windows portable package in $StageApp ..."

# Copy Electron top-level runtime files
$TopFiles = @(
    "SalesOS.exe",
    "chrome_100_percent.pak",
    "chrome_200_percent.pak",
    "d3dcompiler_47.dll",
    "dxcompiler.dll",
    "electron_wer.dll",
    "ffmpeg.dll",
    "icudtl.dat",
    "LICENSE",
    "LICENSE.electron.txt",
    "LICENSES.chromium.html",
    "THIRD-PARTY-NOTICES.md",
    "resources.pak",
    "snapshot_blob.bin",
    "v8_context_snapshot.bin",
    "version",
    "vk_swiftshader.dll",
    "vk_swiftshader_icd.json",
    "vulkan-1.dll"
)

foreach ($f in $TopFiles) {
    $src = Join-Path $RepoRoot $f
    if (Test-Path $src) {
        Copy-Item $src -Destination (Join-Path $StageApp $f) -Force
    }
}

# Copy locales, resources, and bundled local MCP server
Copy-Item (Join-Path $RepoRoot "locales") -Destination (Join-Path $StageApp "locales") -Recurse -Force
Copy-Item (Join-Path $RepoRoot "resources") -Destination (Join-Path $StageApp "resources") -Recurse -Force
Copy-Item (Join-Path $RepoRoot "mcp-server") -Destination (Join-Path $StageApp "mcp-server") -Recurse -Force

# Remove any accidental secrets, logs, or temp DB files inside staged resources
Get-ChildItem -Path $StageApp -Recurse -Force -Include ".env", ".env.local", ".z-ai-config", "*.log", "*.tmp", "*.restore", "*.bak", "Thumbs.db", ".DS_Store" |
    Remove-Item -Force -ErrorAction SilentlyContinue

# Include config templates & concise QUICK-START guide
Copy-Item (Join-Path $RepoRoot ".env.example") -Destination (Join-Path $StageApp ".env.example") -Force
Copy-Item (Join-Path $RepoRoot ".z-ai-config.example") -Destination (Join-Path $StageApp ".z-ai-config.example") -Force

$QuickStart = @"
# The Pocket Info - Sales OS (Windows Portable v$Version)

1. Extract this entire folder to a writable directory (for example: C:\Apps\SalesOS\).
2. Double-click **SalesOS.exe** to launch the application.
   - On Windows SmartScreen ("Windows protected your PC"), click **More info -> Run anyway**.
3. Your CRM database is stored locally at:
   %APPDATA%\PocketInfoSalesOS\custom.db
4. On first launch, demo records are loaded so you can explore every module.
   To start fresh with your own business data, open **Settings -> Data -> Clear all CRM data**.
5. Optional AI Assistant requires placing a `.z-ai-config` file in `%USERPROFILE%\.z-ai-config`
   (see `.z-ai-config.example`). All core CRM features work 100% offline without it.

Website: https://thepocketinfo.com
Support independent development: https://buymeacoffee.com/thepocketinfo
License: GNU GPL-3.0 (see LICENSE and THIRD-PARTY-NOTICES.md)
"@
Set-Content -Path (Join-Path $StageApp "QUICK-START.md") -Value $QuickStart -Encoding UTF8

# Create ZIP archive
Write-Host "Compressing $ZipPath ..."
Compress-Archive -Path "$StageApp\*" -DestinationPath $ZipPath -CompressionLevel Optimal -Force

# Compute SHA-256 checksum
$Hash = (Get-FileHash -Path $ZipPath -Algorithm SHA256).Hash.ToLowerInvariant()
Set-Content -Path $ShaPath -Value "$Hash  $ZipName" -Encoding ASCII

# Clean staging folder
Remove-Item $StageRoot -Recurse -Force

Write-Host "Release package ready:"
Write-Host "  ZIP:     $ZipPath"
Write-Host "  SHA-256: $Hash"
