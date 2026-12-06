# Скачивает файлы NVIDIA для DLSS (около 70 МБ) с собственного GitHub NVIDIA
# (github.com/NVIDIA-RTX/Streamline, выпуск v2.14.16) в %LOCALAPPDATA%\VIctory\nvidia-sdk.
# Это файлы NVIDIA под лицензиями NVIDIA (они сохраняются рядом, прочтите их); в архиве билда их нет
# и быть не может - каждый получает их у NVIDIA сам. Нужны один раз на компьютер.
# Саму загрузку делает сценарий авторов основы, scripts\get-nvidia-sdks.ps1 (он берёт из архива
# NVIDIA только восемь нужных библиотек, не скачивая остальные 190 МБ).
#   Скачать DLSS (один раз).cmd
#   Скачать DLSS (один раз).cmd -Dry      ничего не скачивает, только печатает
param(
    [string]$To = "$env:LOCALAPPDATA\VIctory\nvidia-sdk",
    [switch]$Dry
)
$bin = Join-Path $To "Streamline\bin\x64"
$dlls = 'sl.interposer.dll', 'sl.common.dll', 'sl.dlss.dll', 'sl.dlss_g.dll', 'sl.reflex.dll', 'sl.pcl.dll', 'nvngx_dlss.dll', 'nvngx_dlssg.dll'
$have = @($dlls | Where-Object { Test-Path -LiteralPath (Join-Path $bin $_) })
if ($Dry) {
    Write-Host "ПРОВЕРКА БЕЗ ЗАПУСКА (-Dry): ничего не скачивается."
    Write-Host "  куда:     $bin"
    Write-Host "  откуда:   https://github.com/NVIDIA-RTX/Streamline/releases (v2.14.16), около 70 МБ"
    Write-Host "  на месте: $($have.Count) из $($dlls.Count) файлов"
    exit 0
}
if ($have.Count -eq $dlls.Count) {
    Write-Host "Файлы NVIDIA уже на месте: $bin" -ForegroundColor Green
    Write-Host "DLSS включится сам при следующем запуске <Играть.cmd>."
    exit 0
}
Write-Host "Скачиваю файлы NVIDIA для DLSS (около 70 МБ) с github.com/NVIDIA-RTX/Streamline в:"
Write-Host "  $To"
Write-Host "Это файлы NVIDIA под её лицензиями (license.txt и *.license.txt лягут рядом)."
try {
    & (Join-Path $PSScriptRoot "get-nvidia-sdks.ps1") -To $To
} catch {
    Write-Host "Не получилось: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Игра работает и без DLSS; попробуйте позже или проверьте доступ к github.com."
    exit 1
}
# Подписи: каждая библиотека должна быть подписана NVIDIA.
$bad = @()
foreach ($d in $dlls) {
    $sig = Get-AuthenticodeSignature -LiteralPath (Join-Path $bin $d)
    if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch 'NVIDIA') { $bad += $d }
}
if ($bad.Count -gt 0) {
    Write-Host "У этих файлов нет действительной подписи NVIDIA, DLSS с ними лучше не включать: $($bad -join ', ')" -ForegroundColor Red
    exit 1
}
Write-Host "Готово: все $($dlls.Count) библиотек на месте и подписаны NVIDIA." -ForegroundColor Green
Write-Host "DLSS включится сам при следующем запуске <Играть.cmd>."
exit 0
