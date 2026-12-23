$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }
$ProjectRoot = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$ImageFolder = Join-Path $ProjectRoot 'assets\images'
New-Item -ItemType Directory -Path $ImageFolder -Force | Out-Null
$Images = @(
    @{ Name = 'winter-village.jpg'; Url = 'https://images.unsplash.com/photo-1575096644764-7219277185bd?fm=jpg&fit=crop&w=2200&q=85' },
    @{ Name = 'red-tree.jpg'; Url = 'https://images.unsplash.com/photo-1768073009936-2dc3d6a2bb71?fm=jpg&fit=crop&w=2200&q=85' },
    @{ Name = 'red-gifts.jpg'; Url = 'https://images.unsplash.com/photo-1795370649588-c5a393f5a0fb?fm=jpg&fit=crop&w=2000&q=85' },
    @{ Name = 'red-bauble.jpg'; Url = 'https://images.unsplash.com/photo-1763728208493-ccba8f3cda21?fm=jpg&fit=crop&w=1800&q=85' },
    @{ Name = 'pine-lights.jpg'; Url = 'https://images.unsplash.com/photo-1768298498182-932d93b71475?fm=jpg&fit=crop&w=2000&q=85' },
    @{ Name = 'red-lights.jpg'; Url = 'https://images.unsplash.com/photo-1766521006659-99a408da3443?fm=jpg&fit=crop&w=1800&q=85' },
    @{ Name = 'pine-branches.jpg'; Url = 'https://images.unsplash.com/photo-1764948106027-e3248db8eb2b?fm=jpg&fit=crop&w=1800&q=85' },
    @{ Name = 'snowy-tree.jpg'; Url = 'https://images.unsplash.com/photo-1640240355174-cfe9b25679c1?fm=jpg&fit=crop&w=2000&q=85' },
    @{ Name = 'bauble-detail.jpg'; Url = 'https://images.unsplash.com/photo-1544179217-b84013f7f5be?fm=jpg&fit=crop&w=1800&q=85' }
)
Write-Host "`nDownloading real Christmas photographs..." -ForegroundColor Cyan
foreach ($Image in $Images) {
    $Target = Join-Path $ImageFolder $Image.Name
    if ((Test-Path $Target) -and (Get-Item $Target).Length -gt 15000) { Write-Host "Already downloaded: $($Image.Name)" -ForegroundColor DarkGray; continue }
    try {
        Invoke-WebRequest -Uri $Image.Url -OutFile $Target -Headers @{ 'User-Agent' = 'Mozilla/5.0' } -MaximumRedirection 8 -TimeoutSec 90
        if ((Get-Item $Target).Length -lt 15000) { throw 'Downloaded image is too small.' }
        Write-Host "Downloaded: $($Image.Name)" -ForegroundColor Green
    } catch { if (Test-Path $Target) { Remove-Item $Target -Force }; Write-Warning "Could not download $($Image.Name): $($_.Exception.Message)" }
}
$Required = @('winter-village.jpg','red-tree.jpg','red-gifts.jpg','red-bauble.jpg','pine-lights.jpg','snowy-tree.jpg','red-lights.jpg','pine-branches.jpg','bauble-detail.jpg')
$Missing = @($Required | Where-Object { -not (Test-Path (Join-Path $ImageFolder $_)) })
if ($Missing.Count -gt 0) { throw "Some Christmas photos are missing: $($Missing -join ', '). Check your internet connection and run this script again." }
Write-Host "`nChristmas photographs are ready in $ImageFolder" -ForegroundColor Green
& (Join-Path $ProjectRoot 'DOWNLOAD_3D_ENGINE.ps1')
