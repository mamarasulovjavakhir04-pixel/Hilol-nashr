# Pizza loyihasi: ishga tushirish skripti (tunnel + backend + mini app + admin panel)
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
foreach ($p in @("$env:ProgramFiles\nodejs", "${env:ProgramFiles(x86)}\cloudflared", "$env:LOCALAPPDATA\Microsoft\WinGet\Links")) {
  if ((Test-Path $p) -and ($env:Path -notlike "*$p*")) { $env:Path = "$env:Path;$p" }
}

$status = Join-Path $PSScriptRoot "holat.txt"
$tunnelErr = Join-Path $PSScriptRoot "tunnel-log.txt"
$tunnelOut = Join-Path $PSScriptRoot "tunnel-out.txt"
$serverLog = Join-Path $PSScriptRoot "server-log.txt"
"BOSHLANDI $(Get-Date)" | Out-File $status

# Oldingi ishga tushirishlardan qolgan jarayonlarni to'xtatamiz
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
foreach ($port in 3000, 5173, 5174) {
  Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
    ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}

$envPath = Join-Path $root ".env"

# Yangi admin paroli (bir martalik fayl orqali)
$pwFile = Join-Path $PSScriptRoot "yangi-parol.txt"
if (Test-Path $pwFile) {
  $newPw = (Get-Content $pwFile -Raw).Trim()
  if ($newPw) {
    $c = [IO.File]::ReadAllText($envPath)
    if ($c -match "(?m)^ADMIN_PASSWORD=.*$") {
      $c = [regex]::Replace($c, "(?m)^ADMIN_PASSWORD=.*$", "ADMIN_PASSWORD=`"$newPw`"")
    } else {
      $c = $c.TrimEnd() + "`r`nADMIN_PASSWORD=`"$newPw`"`r`n"
    }
    [IO.File]::WriteAllText($envPath, $c, (New-Object Text.UTF8Encoding($false)))
    Write-Host "Admin paroli yangilandi" -ForegroundColor Green
  }
  Remove-Item $pwFile -Force
}

# Baza tuzilmasini yangilash (yangi migratsiyalar bo'lsa)
Write-Host "Baza tekshirilmoqda..." -ForegroundColor Cyan
cmd /c "npx prisma migrate deploy 2>&1" | Out-File -FilePath (Join-Path $PSScriptRoot "migrate-log.txt")
cmd /c "npx prisma generate 2>&1" | Out-File -FilePath (Join-Path $PSScriptRoot "migrate-log.txt") -Append

$cf = Get-Command cloudflared -ErrorAction SilentlyContinue
if (-not $cf) {
  Write-Host "cloudflared topilmadi. Avval 1-ORNATISH.bat ni ishga tushiring." -ForegroundColor Red
  "XATO: cloudflared topilmadi" | Out-File $status -Append
  exit 1
}

Write-Host "Tunnel ochilmoqda..." -ForegroundColor Cyan
Remove-Item $tunnelErr, $tunnelOut -ErrorAction SilentlyContinue
$tunnel = Start-Process -FilePath $cf.Source `
  -ArgumentList @("tunnel", "--no-autoupdate", "--url", "http://localhost:5173") `
  -RedirectStandardError $tunnelErr -RedirectStandardOutput $tunnelOut `
  -WindowStyle Hidden -PassThru

$url = $null
for ($i = 0; $i -lt 60 -and -not $url; $i++) {
  Start-Sleep -Seconds 1
  if (Test-Path $tunnelErr) {
    $m = Select-String -Path $tunnelErr -Pattern "https://[a-z0-9-]+\.trycloudflare\.com" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($m) { $url = $m.Matches[0].Value }
  }
}

if (-not $url) {
  Write-Host "Tunnel manzilini olib bo'lmadi. Internetni tekshiring." -ForegroundColor Red
  "XATO: tunnel manzili yo'q" | Out-File $status -Append
  exit 1
}

# .env dagi WEBAPP_URL ni yangilaymiz
$content = [IO.File]::ReadAllText($envPath)
if ($content -match "(?m)^WEBAPP_URL=.*$") {
  $content = [regex]::Replace($content, "(?m)^WEBAPP_URL=.*$", "WEBAPP_URL=`"$url`"")
} else {
  $content = $content.TrimEnd() + "`r`nWEBAPP_URL=`"$url`"`r`n"
}
[IO.File]::WriteAllText($envPath, $content, (New-Object Text.UTF8Encoding($false)))

"WEBAPP_URL=$url" | Out-File $status -Append
Write-Host ""
Write-Host "Mini App manzili: $url" -ForegroundColor Green
Write-Host "Admin Panel:      http://localhost:5174" -ForegroundColor Green
Write-Host "To'xtatish uchun shu oynani yoping." -ForegroundColor Yellow
Write-Host ""

try {
  cmd /c "npm run dev:all 2>&1" | Tee-Object -FilePath $serverLog
} finally {
  Stop-Process -Id $tunnel.Id -Force -ErrorAction SilentlyContinue
}
