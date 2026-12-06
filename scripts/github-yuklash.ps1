# Butun loyihani GitHub'ga yuklash (.env va maxfiy fayllarsiz)
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
$log = Join-Path $PSScriptRoot "yuklash-log.txt"
"=== BOSHLANDI: $(Get-Date) ===" | Out-File $log

function Run($cmd) {
  Write-Host "> $cmd" -ForegroundColor Cyan
  "> $cmd" | Out-File $log -Append
  cmd /c "$cmd 2>&1" | Tee-Object -FilePath $log -Append | Out-Host
  return $LASTEXITCODE
}
function Fail($m) {
  Write-Host "XATO: $m" -ForegroundColor Red
  "XATO: $m" | Out-File $log -Append
  "=== TUGADI: XATO ===" | Out-File $log -Append
  exit 1
}

Run "git add -A" | Out-Null
$staged = cmd /c "git diff --cached --name-only 2>&1"
$secret = $staged | Where-Object { $_ -match '(^|/)\.env$' -or $_ -match 'vercel-env\.txt$' -or $_ -match '(^|/)env\.txt$' }
if ($secret) {
  Run "git reset" | Out-Null
  Fail "Maxfiy fayl yuborilishi mumkin edi: $secret. Hech narsa yuborilmadi."
}
"Yuboriladigan fayllar soni: $(@($staged).Count)" | Out-File $log -Append
Run "git commit -m ""Loyiha kodlari: Vercel uchun sozlandi""" | Out-Null
$code = Run "git push"
if ($code -ne 0) { Fail "Push muvaffaqiyatsiz" }
Write-Host "TAYYOR! Loyiha GitHub'ga yuklandi." -ForegroundColor Green
"=== TUGADI: OK ===" | Out-File $log -Append
