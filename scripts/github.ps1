# GitHub'ga ulash va README.md ni yuborish
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$Owner = "mamarasulovjavakhir04-pixel"
$Repo = "Hilol-nashr"
$Email = "mamarasulovjavakhir04@gmail.com"
$RepoUrl = "https://github.com/$Owner/$Repo.git"

$log = Join-Path $PSScriptRoot "github-log.txt"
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
  foreach ($p in @("$env:ProgramFiles\GitHub CLI", "$env:ProgramFiles\Git\cmd", "$env:LOCALAPPDATA\Microsoft\WinGet\Links")) {
    if ((Test-Path $p) -and ($env:Path -notlike "*$p*")) { $env:Path = "$env:Path;$p" }
  }
}

function Fail($m) {
  Log "XATO: $m"
  "=== TUGADI: XATO ===" | Out-File $log -Append
  exit 1
}

Refresh-Path

# 1. GitHub CLI
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  Log "[1/6] GitHub CLI o'rnatilmoqda..."
  Run "winget install -e --id GitHub.cli --accept-source-agreements --accept-package-agreements --silent" | Out-Null
  Refresh-Path
  if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Fail "GitHub CLI o'rnatilmadi" }
} else {
  Log "[1/6] GitHub CLI allaqachon bor"
}
Run "gh --version" | Out-Null

# 2. Git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Log "[2/6] Git o'rnatilmoqda..."
  Run "winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements --silent" | Out-Null
  Refresh-Path
  if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Fail "Git o'rnatilmadi" }
} else {
  Log "[2/6] Git allaqachon bor"
}
Run "git --version" | Out-Null

# 3. GitHub akkauntiga kirish
cmd /c "gh auth status >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
  Log "[3/6] GitHub akkauntiga kirish kerak."
  Log "Brauzer ochiladi. Pastda chiqadigan 8 belgili kodni o'sha sahifaga kiriting va 'Authorize' tugmasini bosing."
  Start-Process "https://github.com/login/device"
  $code = Run "gh auth login --hostname github.com --git-protocol https --web --skip-ssh-key < nul"
  if ($code -ne 0) { Fail "GitHub'ga kirib bo'lmadi" }
} else {
  Log "[3/6] GitHub akkauntiga allaqachon kirilgan"
}
Run "gh auth setup-git" | Out-Null
$login = (cmd /c "gh api user --jq .login 2>nul" | Out-String).Trim()
Log "Akkaunt: $login"
"LOGIN=$login" | Out-File $log -Append

# 4. Repo tekshiruvi
Log "[4/6] Repo tekshirilmoqda: $Owner/$Repo"
$json = (cmd /c "gh repo view $Owner/$Repo --json isEmpty,defaultBranchRef,viewerPermission 2>&1" | Out-String)
$json | Out-File $log -Append
try { $info = $json | ConvertFrom-Json } catch { Fail "Repo topilmadi yoki unga kirish huquqi yo'q" }
if (@("ADMIN", "MAINTAIN", "WRITE") -notcontains $info.viewerPermission) {
  Fail "Bu akkauntda ($login) repoga yozish huquqi yo'q (huquq: $($info.viewerPermission))"
}
$branch = $info.defaultBranchRef.name
if (-not $branch) { $branch = "main" }

# 5. Mahalliy git sozlamalari
Log "[5/6] Papka repoga ulanmoqda (branch: $branch)"
if (-not (Test-Path ".git")) {
  Run "git init -b $branch" | Out-Null
}
Run "git config user.email $Email" | Out-Null
Run "git config user.name $login" | Out-Null
cmd /c "git remote get-url origin >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
  Run "git remote add origin $RepoUrl" | Out-Null
} else {
  Run "git remote set-url origin $RepoUrl" | Out-Null
}

if (-not $info.isEmpty) {
  $code = Run "git fetch origin $branch"
  if ($code -ne 0) { Fail "Repodan ma'lumot olib bo'lmadi" }
  cmd /c "git rev-parse --verify HEAD >nul 2>&1"
  if ($LASTEXITCODE -ne 0) {
    # Mahalliy tarix yo'q: repodagi holatni asos qilib olamiz (fayllarga tegmaydi)
    Run "git reset origin/$branch" | Out-Null
  }
}

# 6. Faqat README.md ni yuborish (.env va boshqa fayllar yuborilmaydi)
Log "[6/6] README.md yuborilmoqda..."
Run "git add README.md" | Out-Null
Run "git commit -m ""README.md qo'shildi""" | Out-Null
$code = Run "git push -u origin $branch"
if ($code -ne 0) { Fail "Push muvaffaqiyatsiz" }

$check = (cmd /c "gh api repos/$Owner/$Repo/contents/README.md --jq .html_url 2>&1" | Out-String).Trim()
Log "Tekshiruv: $check"
Log "TAYYOR! README.md GitHub'ga yuborildi."
"=== TUGADI: OK ===" | Out-File $log -Append
