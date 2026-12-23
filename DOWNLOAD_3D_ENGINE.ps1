$ErrorActionPreference = 'Stop'
$ProjectRoot = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$TargetFolder = Join-Path $ProjectRoot 'assets\js'
$Target = Join-Path $TargetFolder 'three.module.js'
New-Item -ItemType Directory -Path $TargetFolder -Force | Out-Null
if ((Test-Path $Target) -and (Get-Item $Target).Length -gt 400000) {
    Write-Host 'Three.js 3D engine is already installed.' -ForegroundColor Green
    exit 0
}
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Sources = @(
    'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',
    'https://unpkg.com/three@0.160.1/build/three.module.js'
)
$Downloaded = $false
foreach ($Url in $Sources) {
    try {
        Write-Host "Downloading 3D engine from $Url" -ForegroundColor Cyan
        Invoke-WebRequest -Uri $Url -OutFile $Target -Headers @{ 'User-Agent' = 'Mozilla/5.0' } -MaximumRedirection 8 -TimeoutSec 90
        if ((Get-Item $Target).Length -lt 400000) { throw 'The downloaded Three.js file is unexpectedly small.' }
        $Downloaded = $true
        break
    } catch {
        Write-Warning "This source did not work: $($_.Exception.Message)"
        if (Test-Path $Target) { Remove-Item $Target -Force }
    }
}
if (-not $Downloaded) { throw 'Could not download Three.js. Check your internet connection and run DOWNLOAD_3D_ENGINE.ps1 again.' }
Write-Host "Three.js installed locally: $Target" -ForegroundColor Green
