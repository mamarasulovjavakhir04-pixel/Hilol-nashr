# Pizza loyihasi: bir martalik o'rnatish skripti
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$log = Join-Path $PSScriptRoot "ornatish-log.txt"
"=== BOSHLANDI: $(Get-Date) ===" | Out-File $log

function Log($m) {
  Write-Host ""
  Write-Host $m -ForegroundColor Cyan
  $m | Out-File $log -Append
}

function Run($cmd) {
  Log "> $cmd"
  cmd /c "$cmd 2>&1" | Tee-Object -FilePath $log -Append | Out-Host
  return $LASTEXITCODE
}

function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
  foreach ($p in @("$env:ProgramFiles\nodejs", "${env:ProgramFiles(x86)}\cloudflared", "$env:LOCALAPPDATA\Microsoft\WinGet\Links")) {
    if ((Test-Path $p) -and ($env:Path -notlike "*$p*")) { $env:Path = "$env:Path;$p" }
  }
}

function Fail($m) {
  Log "XATO: $m"
  "=== TUGADI: XATO ===" | Out-File $log -Append
  exit 1
}

Refresh-Path

# 1. Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { Fail "winget topilmadi. Node.js ni https://nodejs.org dan qo'lda o'rnating." }
  Log "[1/6] Node.js o'rnatilmoqda..."
  Run "winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements --silent" | Out-Null
  Refresh-Path
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fail "Node.js o'rnatilmadi." }
} else {
  Log "[1/6] Node.js allaqachon bor"
}
Run "node -v" | Out-Null

# 2. cloudflared
if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
  Log "[2/6] cloudflared o'rnatilmoqda..."
  Run "winget install -e --id Cloudflare.cloudflared --accept-source-agreements --accept-package-agreements --silent" | Out-Null
  Refresh-Path
  if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) { Log "OGOHLANTIRISH: cloudflared topilmadi" }
} else {
  Log "[2/6] cloudflared allaqachon bor"
}

# 3. .env fayli
Log "[3/6] .env sozlanmoqda"
if (Test-Path "env.txt") {
  if (-not (Test-Path ".env")) { Rename-Item "env.txt" ".env" } else { Remove-Item "env.txt" }
}
if (-not (Test-Path ".env")) { Fail ".env fayli topilmadi" }

# 4. Paketlar
Log "[4/6] Paketlar o'rnatilmoqda (bir necha daqiqa)..."
$code = Run "npm run install:all"
if ($code -ne 0) { Fail "npm install muvaffaqiyatsiz" }

# 5. Baza
Log "[5/6] Baza jadvallari yaratilmoqda..."
$code = Run "npx prisma migrate dev --name init"
if ($code -ne 0) {
  Log "migrate ishlamadi, db push bilan urinib ko'ramiz"
  $code = Run "npx prisma db push"
  if ($code -ne 0) { Fail "Bazaga ulanib bo'lmadi" }
}

# 6. Seed
Log "[6/6] Pizzalar bazaga yozilmoqda..."
$code = Run "npx prisma db seed"
if ($code -ne 0) { Fail "Seed muvaffaqiyatsiz" }

Log "TAYYOR! Endi 2-ISHGA-TUSHIRISH.bat faylini oching."
"=== TUGADI: OK ===" | Out-File $log -Append
