# Перевод всех шейдеров игры в кэш раннера до первого запуска: 2-5 минут, все ядра процессора.
# Нужен один раз на компьютер и ещё раз после замены раннера (runner\LinkoArts-VI.exe). Без него игра тоже
# запускается, но переводит шейдеры на ходу: рывки и на секунду пропадающие предметы в новых местах.
# Кадров в уже виденном месте это не прибавляет.
#   Подготовка шейдеров (один раз).cmd
#   Подготовка шейдеров (один раз).cmd -Dry      ничего не запускает, только печатает
param(
    [string]$Game = "",
    [string]$Cache = "$env:LOCALAPPDATA\VIctory\cache-victory-nvidia-b7",
    [switch]$Dry
)
. (Join-Path $PSScriptRoot "common.ps1")
if (-not (Test-Path -LiteralPath $RunnerExe)) { Write-Host "Нет файла $RunnerExe - распакуйте архив целиком." -ForegroundColor Red; exit 1 }
$gamePath = Find-Game $Game
if (-not $gamePath) { Say-NoGame; exit 1 }
$dir = Split-Path -Parent $gamePath
$files = @((Join-Path $dir "shaders.rpf"), $gamePath, (Join-Path $dir "XboxBvhBuilder.dll"), (Join-Path $dir "amd_fidelityfx_upscaler_xbox.dll"))
$missing = @($files | Where-Object { -not (Test-Path -LiteralPath $_) })
$nvidia = Test-Nvidia
if ($Dry) {
    Write-Host "ПРОВЕРКА БЕЗ ЗАПУСКА (-Dry): ничего не запускается и не создаётся."
    Write-Host "  раннер: $RunnerExe"
    Write-Host "  кэш:    $Cache"
    Write-Host "  видеокарта NVIDIA: $(if ($nvidia) { 'да (VICTORY_HOST_WAVE=32)' } else { 'нет (настройка волн не задаётся)' })"
    foreach ($f in $files) { Write-Host ("  {0}  [{1}]" -f $f, $(if (Test-Path -LiteralPath $f) { 'есть' } else { 'НЕТ' })) }
    exit 0
}
if ($missing.Count -gt 0) {
    Write-Host "В папке игры нет нужных файлов:" -ForegroundColor Red
    $missing | ForEach-Object { Write-Host "    $_" }
    exit 1
}
if (@(Get-Process $RunnerName, victory -ErrorAction SilentlyContinue).Count -gt 0) { Write-Host "Игра запущена - сначала закройте её." -ForegroundColor Red; exit 1 }
New-Item -ItemType Directory -Force $Cache | Out-Null
Get-ChildItem Env:VICTORY_* -ErrorAction SilentlyContinue | ForEach-Object { Remove-Item "Env:$($_.Name)" }
$env:VICTORY_CACHE_DIR = $Cache
# NVIDIA исполняет волны в 32 полосы; под них шейдеры переводятся иначе, и кэш должен совпасть с игрой.
if ($nvidia) { $env:VICTORY_HOST_WAVE = '32' }
# Настройки, которые меняют сам перевод шейдеров и входят в ключ кэша, - те же, что у Играть.cmd (play.ps1).
# Без них шейдеры переводились под другой ключ, и игра переводила их все заново прямо во время игры.
$env:VICTORY_EARLY_DEPTH = '1'; $env:VICTORY_NAN_SCRUB = '1'; $env:VICTORY_BVH_MISS = '1'; $env:VICTORY_SAMPLED_MARKS = '0'
$env:VICTORY_EXACT64 = '71883e40620a567a+7168dd781ca7efb9'
Write-Host "Перевожу шейдеры игры в кэш: $Cache"
Write-Host "Это займёт 2-5 минут, процессор будет загружен полностью. Каждая тысяча шейдеров - строка ниже."
$started = Get-Date
Push-Location $Runner
try { & $RunnerExe shaders $files[0] $files[1] $files[2] $files[3] 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match 'shaders in the cache|do not translate' } | ForEach-Object { Write-Host ("  " + ($_ -replace "\x1b\[[0-9;]*m", '')) } } finally { Pop-Location }
$code = $LASTEXITCODE
$took = [int]((Get-Date) - $started).TotalSeconds
if ($code -eq 0) {
    Write-Host "Готово за $took с. Нормальный конец - строка вида <25772 shaders in the cache, 213 do not translate> над этой:" -ForegroundColor Green
    Write-Host "около двухсот шейдеров не переводятся никогда, так и должно быть (точные числа зависят от билда). Теперь запускайте <Играть.cmd>."
} else {
    Write-Host "Подготовка завершилась с кодом $code (прошло $took с). Игру можно запускать и так, шейдеры переведутся на ходу." -ForegroundColor Yellow
}
exit $code
