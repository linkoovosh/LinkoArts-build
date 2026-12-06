# Общее для play.ps1 и shaders.ps1: где пакет, где раннер, где игра.
# (Файл сохранён в UTF-8 с меткой порядка байтов: Windows PowerShell 5.1 иначе читает его как ANSI.)
$script:Pkg = Split-Path -Parent $PSScriptRoot
$script:Runner = Join-Path $script:Pkg "runner"
# Раннер назван НЕ victory.exe нарочно (с билда 0.9): у драйвера NVIDIA есть готовый профиль чужой игры
# с таким именем файла, и под ним драйвер придерживает показ каждого кадра, пока карта не закончит его
# (у причала 8-10 мс кадра, 20 кадров/с вместо 22,5). Под своим именем профиля нет. Не переименовывайте.
$script:RunnerName = "LinkoArts-VI"
$script:RunnerExe = Join-Path $script:Runner "$($script:RunnerName).exe"
$script:GameName = "game_scarlett_master.exe"

# Путь к game_scarlett_master.exe: заданный явно; строка из game-path.txt; папка Game рядом с пакетом
# или уровнем выше. Возвращает путь или $null, а в
# $script:Looked - список мест, где искали.
function Find-Game([string]$given) {
    $script:Looked = @()
    $tries = @()
    if ($given) { $tries += $given }
    $file = Join-Path $script:Pkg "game-path.txt"
    if (Test-Path -LiteralPath $file) {
        foreach ($line in Get-Content -LiteralPath $file -Encoding UTF8) {
            $t = $line.Trim().Trim('"')
            if ($t -and -not $t.StartsWith('#')) { $tries += $t }
        }
    }
    $parent = Split-Path -Parent $script:Pkg
    $tries += (Join-Path $parent "Game")
    $tries += $parent
    if ($parent) { $above = Split-Path -Parent $parent; if ($above) { $tries += (Join-Path $above "Game") } }
    foreach ($t in $tries) {
        $candidate = if ($t -like "*.exe") { $t } else { Join-Path $t $script:GameName }
        $script:Looked += $candidate
        if (Test-Path -LiteralPath $candidate -PathType Leaf) { return (Resolve-Path -LiteralPath $candidate).Path }
    }
    return $null
}

function Say-NoGame {
    Write-Host "Игра не найдена. Искал здесь:" -ForegroundColor Red
    $script:Looked | Select-Object -Unique | ForEach-Object { Write-Host "    $_" }
    Write-Host "Что сделать: положите эту папку в папку игры, рядом с папкой Game. Или откройте Блокнотом файл"
    Write-Host "game-path.txt в этой папке и допишите одной строкой полный путь к $($script:GameName)."
}

# Видеокарта NVIDIA в системе (для неё шейдеры переводятся под волны в 32 полосы).
function Test-Nvidia {
    try { return [bool](Get-CimInstance Win32_VideoController -ErrorAction Stop | Where-Object { $_.Name -match 'NVIDIA' }) } catch { return $false }
}
