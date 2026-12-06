# LinkoArts build, тестовый билд 0.22. Запуск игры на раннере из папки runner (сборка Darner, нового имени
# VIctory-NVIDIA, с местными правками; исходники и перечень правок - в папке sources). Настройки - те,
# что измерены 28.11.2026 на Ryzen 5 7500F + RTX 4060 8 ГБ: профиль Series S, без лишних проходов.
#
#   Играть.cmd                     как измерено
#   Играть.cmd -Dry                ничего не запускает: печатает, что нашёл и с чем запустил бы
#   Играть.cmd -Dlss performance   режим DLSS: off, quality, balanced (по умолчанию), performance
#   Играть.cmd -FrameGen           генерация кадров DLSS x2 включена сразу
#   Играть.cmd -FrameGenKeys       генерация <готова, выключена>: F6 включает её на ходу, F5 выключает
#                                  (без этого ключа F5 и F6 пишут NOT READY: готовая генерация ведёт показ
#                                  кадров через библиотеку NVIDIA и стоит кадров, даже выключенная)
#   Играть.cmd -Fps 30             потолок 30 кадров/с, как у самой игры (по умолчанию потолка нет)
#   Играть.cmd -NoMouse            без захвата мыши (например, с геймпадом); -Mouse - то же, что по умолчанию
#   Играть.cmd -Skinning -Rays     вернуть отключённые проходы (медленнее)
#   Играть.cmd -LessShadows        не рисовать второй и третий квадрат карты теней солнца (быстрее на 1,5-2 кадра/с)
#   Играть.cmd -Detail low         настройки графики самой игры: high, medium, low, potato (по умолчанию - как в игре)
#   Играть.cmd -Memory ram         экономия памяти (с 0.22): ram - оперативной, all - ещё и видеопамяти
#   Играть.cmd -NoPanel            без панели с цифрами (F3 всё равно её показывает)
#   Играть.cmd -Game "D:\...\game_scarlett_master.exe"
#
# Что отключено и почему (хэши шейдеров игры сборки 1.0.2.1):
#   - два прохода, отключённые авторами сборки: дефрагментация кучи декалей и марево;
#   - 41 программа bvh_skinning: готовит геометрию для трассировки лучей, которую этот раннер не
#     строит, - её результат никто не читает;
#   - 5 программ, которые пускают и сортируют лучи: без структур трассировки каждый луч промахивается.
# В игре на RTX 4060 с этими настройками: 23-24 кадра/с в лёгких сценах, 16-17 в самых тяжёлых.
param(
    [string]$Game = "",
    [string]$Cache = "$env:LOCALAPPDATA\VIctory\cache-victory-nvidia-b7",
    [string]$Data = "$env:LOCALAPPDATA\VIctory\data-coolfox",
    [string]$Log = "$env:TEMP\victory-nvidia.log",
    # DLSS вместо собственного апскейлера игры (нужны файлы NVIDIA: <Скачать DLSS (один раз).cmd>).
    # quality: кадр 1280x720, balanced: 1114x626, performance: 960x540; выводится всегда 1920x1080.
    [ValidateSet('off', 'quality', 'balanced', 'performance')][string]$Dlss = 'balanced',
    [string]$Nvidia = "$env:LOCALAPPDATA\VIctory\nvidia-sdk\Streamline\bin\x64",
    # Генерация кадров DLSS: на каждый настоящий кадр показывается два (RTX 40 и новее, нужен DLSS).
    # Работает, только пока окно игры активно. Настоящих кадров с ней на 0-15 % меньше. Ниже 12-13
    # настоящих кадров/с библиотека NVIDIA сбрасывает её и не показывает ни одного своего кадра.
    # -FrameGenKeys: игра стартует с генерацией <готова, выключена>, её включают и выключают клавиши
    # F6 (x2) и F5 (выключить); больше двух кадров (RTX 50) - в меню F1, с билда 0.12 клавиша F7 у основы своя. По умолчанию (с билда 0.9) генерация
    # не готовится вовсе: так делает и основа с 28.11.2026.
    [switch]$FrameGen,
    [switch]$FrameGenKeys,
    # (Ключ билдов 0.4-0.8; теперь так по умолчанию. Принимается, чтобы старые ярлыки не ломались.)
    [switch]$NoFrameGenKeys,
    [switch]$Skinning,
    [switch]$Rays,
    # Карта теней солнца - четыре квадрата (каскада) по дальности; на второй и третий уходит треть всех
    # отрисовок кадра. Без них на причале 19,8-21,3 кадра/с против 17,3-20,0 (две серии замеров); ближние
    # тени (первый квадрат) остаются, тени на средней дальности пропадают.
    [switch]$LessShadows,
    # С билда 0.21: настройки графики самой игры (дальность детальных моделей, мелкие объекты, машины,
    # тени, объёмный свет, деревья, трава), ставятся в памяти при запуске, файлы игры не меняются.
    # Значения - шаги "detail" из linkoarts.json (пресеты lobomfz/VIctory-xmem). Пусто - как в игре.
    [ValidateSet('', 'high', 'medium', 'low', 'potato')][string]$Detail = '',
    # С билда 0.22: экономия памяти - шаги "memory" из linkoarts.json, как их ставит лаунчер.
    # ram: собранные заранее графические конвейеры, которые игра ещё не просила, освобождаются и
    #      при первой просьбе загружаются из библиотеки (для ПК с 16 ГБ ОЗУ; пока не измерено).
    # all: то же и меньше видеопамяти под текстуры (70 % бюджета, текстуры от 2048 - вдвое меньше);
    #      для карт на 8 ГБ со старым процессором или PCIe 3.0. Пусто - как раньше.
    [ValidateSet('', 'ram', 'all')][string]$Memory = '',
    [switch]$Mouse,
    [ValidateRange(0, 1000)][int]$Fps = 0,
    [switch]$NoPanel,
    [switch]$NoStartKey,
    [hashtable]$More = @{},
    [switch]$NoMouse,
    [switch]$Dry
)
. (Join-Path $PSScriptRoot "common.ps1")
if (-not (Test-Path -LiteralPath $RunnerExe)) { Write-Host "Нет файла $RunnerExe - распакуйте архив целиком." -ForegroundColor Red; exit 1 }
$gamePath = Find-Game $Game
if (-not $gamePath) { Say-NoGame; exit 1 }

$skinningList = '81dc252c4d183e30', '6b39336022e5e663', 'ced45910ad577dcb', '207bf7d2f14a87e6', '2cb480030989538a', 'c7aef9c89f12051f',
    '3cf39f4495b908d0', '9db486cee396e315', '96d1ef386a0ddcfb', 'cb90a66c7fe122aa', 'd28b4922384831fe', '822e62ded676ef45',
    'ca2c77616107b128', 'c7213dc64c67638b', 'cd34b8dd52ee5c0c', '60b09004fef7f2f1', '9ffcaff533995118', '827b309e779552d7',
    '82a2ad6d07417d36', '90a0692af4320129', 'b8e420aac4197681', '904e7a51e3fab26c', 'dd24ff46af3ae6ee', '71ab19b0a4669299',
    '8f9eb68d0c6dd5cf', 'c968414adaaeb93d', '77edaab306206e9a', 'd3022ba8427bc72c', '4518151afe8c6c09', 'e06a21f3cea46973',
    'b5a672a450b321e2', '878933b499cfa14d', 'f16876929fa64f9f', '023439f44041b689', '75bd00da58a1615c', 'a567b9ef845fb680',
    'aff8936db59182b7', '409e2cddc90b6d0d', '1a77e876755eff12', '952fd529dd779b27', '64fe9fa3cb71d57f'
$raysList = '6d7fe7745ab9c6d8', 'f22a76fcb967ee59', 'dd411d22d78b3625', 'cb6adcc6da2613ff', 'ffdb43445541c981'
$out = @('02384a60fda6f2d0', '731a39171b568298')
if (-not $Skinning) { $out += $skinningList }
if (-not $Rays) { $out += $raysList }

# Настройки запускателя самой сборки (scripts\play-foxhound.ps1 -SeriesS -Dlss off) и то, что добавлено.
$settings = [ordered]@{
    VICTORY_THIN = '1'; VICTORY_JOIN_PARTS = '8'; VICTORY_RELAY = '2'; VICTORY_RELAY_COPY = '1'; VICTORY_WIDE_BACK = '1'
    VICTORY_CARD_REHASH_RUNS = '1'; VICTORY_JOIN_COPIES = '1'; VICTORY_CARD_STEPS = '2'
    # У основы здесь 1: отдельная очередь 500 раз в секунду гоняет на карте пустой расчёт, чтобы та не
    # сбрасывала частоты. На RTX 4060 это отнимает кадры: в одном прогоне, попеременно по 20 с, 17,6
    # кадра/с с ним против 20,9 без него у причала и 13,9 против 14,8 в тяжёлом виде (28.11.2026).
    VICTORY_CARD_AWAKE = '0'
    VICTORY_CARD_BUFFERS_MIN_KB = '64'; VICTORY_INDIRECT_WINDOW = '1'; VICTORY_INDIRECT_BATCH = '2'
    VICTORY_UPLOAD_AHEAD = '1'; VICTORY_SHOW_AFTER = '1'; VICTORY_MAP_THREADS = '1'
    VICTORY_WC_NO_BACK = '1'; VICTORY_WC_NO_BACK_MIN_KB = '1024'
    VICTORY_SOFT_VIEWS = 'copies'
    VICTORY_TEXTURE_POOL = '1'; VICTORY_RIPE_BLOCKS = '0'; VICTORY_TEXTURE_NO_WAIT = '1'; VICTORY_TEXTURE_CATCHUP = '1'
    VICTORY_TEXTURE_STAGE_MS = '16'; VICTORY_LEVELS_ON_DEMAND = '0'
    VICTORY_PRELUDE_UPLOADS = '1'; VICTORY_SHOW_NEW_LATER = '1'; VICTORY_POOL_SMALL = 'auto'; VICTORY_TABLED_REREAD = '1'
    VICTORY_QUEUE_HOST_TEXTURES = '0'
    VICTORY_HEAP_SYNC_FIRST = '1'; VICTORY_SYNC_IN_PLACE = '1'; VICTORY_SPANS_QUICK = '1'; VICTORY_SYNC_FINE = '1'
    VICTORY_HEAP_SYNC_AT_SUBMIT = '1'
    # (С билда 0.20 без VICTORY_AMBIENT_SPECULAR: у основы с ним машины целиком становились зелёными
    # или фиолетовыми, она его выключила.)
    VICTORY_AMBIENT = '0.8'; VICTORY_AMBIENT_AIR = '1.5'
    VICTORY_EARLY_DEPTH = '1'
    # С билда 0.14 - настройки, которые авторы основы включили у себя по умолчанию в выпусках 30.11.2026.
    # Замерены здесь 01.12.2026 (RTX 4060, причал, одна сессия Windows, обычный вид):
    #  - на скорость (восемь строк): 24,2-24,8 кадра/с в трёх прогонах против 22,7-24,0 в четырёх без них;
    # (С билда 0.20 без VICTORY_UAV_FOLD: основа его выключила, с ним через несколько минут игры
    # не закрывался список команд, 0x80070057, её issue 4081.)
    VICTORY_CARD_ALL = '1'; VICTORY_LAZY_COMPARE_MB = '64'; VICTORY_LAZY_NARROW = '1'
    VICTORY_TABLE_SAME = '1'; VICTORY_QUIET_WAITS = '1'; VICTORY_WAIT_SHARE = '1'; VICTORY_HELPER_PRIORITY = '1'
    #  - на память (семь строк): кадров столько же (23,5 в двух прогонах), общая память видеокарты
    #    6,5 ГБ вместо 7,3-7,6, выделенная память процесса меньше примерно на 1 ГБ.
    VICTORY_ALLOCATOR_TRIM = '1'; VICTORY_BUDGET_PACK = '1'; VICTORY_SLOT_EVICT = '1'; VICTORY_TEXTURE_SOFT_MB = '3000'
    VICTORY_CARD_CPU_FILE = '1'; VICTORY_PASSES_HOT = '1'; VICTORY_TEXSPK_PASS_MS = '8'
    # С билда 0.16: пока у ПК свободно меньше 4 ГБ памяти, раннер отдаёт Windows страницы, которые игра
    # тронула один раз при загрузке (из Leila и VIctory-Turing). Замер 02.12.2026, причал: один раз за
    # прогон, 1,3 ГБ, кадров столько же (24,4 против 24,1-24,6).
    VICTORY_TRIM_BELOW_MB = '4096'
    # С билда 0.18: спрятанный курсор после каждого замера возвращается в центр окна. Без этого он за
    # полсекунды-секунду доезжал до края окна, и камера переставала поворачиваться (игроки, 02.12.2026).
    VICTORY_MOUSE_WARP = '1'
    # С билда 0.18, из foxhound 0.8.3: давление памяти по размерам этого ПК, вершинные потоки до
    # следующей текстуры, окна свободной памяти под общим замком, хвосты окон, прежняя текстура в слоте.
    VICTORY_PRESSURE_RELATIVE = '1'; VICTORY_STREAM_BOUND = '1'; VICTORY_LOOSE_READ = '1'
    VICTORY_WINDOW_TAILS = '1'; VICTORY_KEEP_SHOWN = '2'
    VICTORY_LEAVE_OUT = ($out -join ',')
    VICTORY_PIPELINE_BOOK = '1'
    VICTORY_MENU_CONSOLE = 'series-s'
    # С билда 0.20 - основа Darner (новое имя VIctory-NVIDIA) и её настройки запуска (apps\darner\src\play.rs):
    #  - текстуры, которым нет места на карте, целиком <паркуются> в памяти ПК, без мелких копий;
    #  - окна памяти игры держатся постранично (минус 2,7-2,9 ГБ памяти и около 2 ГБ общей памяти карты);
    #  - графическая куча игры с двойником в памяти карты, константы по 256 байт, известные места записи:
    #    у авторов +15 % (RTX 5070, 1440p, 16,3 кадра/с против 14,1);
    #  - адреса игры придерживаются, пока грузится DLSS (вылеты при старте с <no room>).
    VICTORY_TEX_PARK = '1'; VICTORY_PAGE_BUFFERS = '3'; VICTORY_ASK_JOIN_COST = '1'
    VICTORY_HEAP_TWIN = '1'; VICTORY_CBV_ALIGN = '1'; VICTORY_WRITE_SITES = 'auto'
    VICTORY_TITLE_PRIORITY_MAX = '0'; VICTORY_TITLE_AFFINITY = 'free'; VICTORY_NONCOHERENT_NO_BACK = '1'
    VICTORY_BVH_MISS = '1'; VICTORY_NAN_SCRUB = '1'; VICTORY_SAMPLED_MARKS = '0'; VICTORY_SAMPLED_EVICT = '0'
    VICTORY_EXACT64 = '71883e40620a567a+7168dd781ca7efb9'; VICTORY_DLSS_WINDOW_HOLD = '1'
}
# Память видеокарты на 8 ГБ (замеры 28.11.2026, RTX 4060, одна сцена, прогоны одной серии):
#  - <окна> памяти игры (вершины, индексы, константы вне буферов игры, около 3 ГБ) основа кладёт на карту
#    только при бюджете от 8 ГиБ; у карты на 8 ГБ бюджет 7,2, и каждая отрисовка читала их из оперативной
#    памяти через шину. 1024 МБ самых ранних окон на карте: 21,1-21,5 кадра/с против 19,5-20,4, карта занята
#    42 мс кадра вместо 51. Больше (2048, 3072) кадров не добавляет и вытесняет текстуры.
#  - резерв под цели отрисовки (3072 МБ минус уже созданные) в профиле Series S не освобождался никогда:
#    целей там 1,07 ГБ, а резерв отпускается от половины (1536). 1,97 ГБ карты пустовали, текстуры ждали места.
$memory = [ordered]@{ VICTORY_CARD_WINDOWS_MB = '1024'; VICTORY_CARD_ROOM_FOR_TARGETS_MB = '1536'; VICTORY_TEXTURE_ROOM_PERCENT = '84' }
$settings.VICTORY_FRAME_INTERVAL_US = if ($Fps -gt 0) { [string][int][math]::Round(1000000 / $Fps) } else { '1000' }
if (-not $NoPanel) { $settings.VICTORY_PANEL = '1' }
# С билда 0.20 мышь захватывается всегда: без этого она не поворачивает камеру, а играют без геймпада.
# F9 в игре отпускает и снова захватывает её; -NoMouse - без захвата (например, с геймпадом).
if (-not $NoMouse) { $settings.VICTORY_MOUSE_CAPTURE = '1' }
if ($LessShadows) { $settings.VICTORY_NO_CASCADES = '1,2' }
if ($Detail) {
    $table = Join-Path $PSScriptRoot '..\linkoarts.json'
    $step = if (Test-Path -LiteralPath $table) { (Get-Content -LiteralPath $table -Raw -Encoding UTF8 | ConvertFrom-Json).steps | Where-Object { $_.when.detail -eq $Detail } | Select-Object -First 1 }
    if ($step) { foreach ($p in $step.set.PSObject.Properties) { $settings[$p.Name] = [string]$p.Value } }
    else { Write-Host "Нет шага detail=$Detail в $table - графика как в игре." -ForegroundColor Yellow }
}
# DLSS: только если файлы NVIDIA на месте; иначе игра идёт со своим апскейлером, как раньше.
$dlssNote = 'выключен'
if ($Dlss -ne 'off') {
    if (Test-Path -LiteralPath (Join-Path $Nvidia 'sl.interposer.dll')) {
        $settings.VICTORY_DLSS = '1'; $settings.VICTORY_DLSS_MODE = $Dlss
        $settings.VICTORY_STREAMLINE_DIR = $Nvidia
        # (До билда 0.8 здесь стоял VICTORY_STREAMLINE_PRESENT=1, чтобы библиотека NVIDIA не писала раз за
        # запуск в журнал, что не видит вывод кадров. Он ведёт показ каждого кадра через её крючок:
        # 21,7 кадра/с против 23,6 без него у причала, 28.11.2026. Одна строка ERROR в журнале безвредна.)
        # DLSS нужна своя видеопамять, а раннер по умолчанию заполняет карту текстурами до 90 % бюджета:
        # на 8 ГБ через 20 минут игры занято было 6806 МБ при бюджете 6671, и библиотека NVIDIA
        # сообщала о нехватке памяти на каждом кадре. С DLSS текстурам оставлено 80 %.
        $memory.VICTORY_TEXTURE_ROOM_PERCENT = '80'
        $dlssNote = $Dlss
        if ($FrameGen) {
            # Генерации нужно ещё 0,5-1,5 ГБ карты: текстурам 80 % (так делает и запускатель основы).
            # С этим на 8 ГБ за 9 минут игры занято было 5890 МБ из 6760, предупреждений о памяти не было.
            # Этот запуск держит прежнюю, проверенную с генерацией раскладку памяти карты: без окон на
            # карте и с резервом под цели отрисовки (с ними занято 6,4-6,8 ГБ из 7, генерации не хватит).
            $settings.VICTORY_FRAMEGEN = '1'; $settings.VICTORY_FRAMEGEN_X = '2'
            $memory = [ordered]@{ VICTORY_TEXTURE_ROOM_PERCENT = '80' }
            # С билда 0.20, как у основы: место под генерацию и под то, что ляжет на карту после текстур
            # загрузки мира. Без этого у основы карты на 8 ГБ с генерацией x2 переставали класть текстуры
            # на 3 ГБ из 6,7, а общая память росла до 13 ГБ (четыре отчёта игроков, 03.12.2026).
            $settings.VICTORY_FRAMEGEN_ROOM_RESERVE = '1'; $settings.VICTORY_TEX_PARK_LESS_MB = '2300'
            $settings.VICTORY_TEX_PARK_LESS_SETTLE = '1'
            $settings.Remove('VICTORY_STREAMLINE_PRESENT')   # с генерацией вывод и так идёт через библиотеку NVIDIA
            $dlssNote = "$Dlss + генерация кадров x2 (F5 выключает, F6 включает)"
        } elseif ($FrameGenKeys) {
            # Готова, выключена: вывод кадров с первого кадра идёт через библиотеку NVIDIA, поэтому
            # генерацию можно включить на ходу. Память карты - как без неё: включённой на ходу генерации
            # может не хватить видеопамяти (кадры пойдут неровно); для игры с генерацией есть свой запуск.
            # Только по ключу: показ через библиотеку NVIDIA придерживается драйвером (режим низкой задержки
            # Reflex, без него генерация не работает), и первый запуск каждого нового раннера с ней основа
            # видела на 14 кадрах/с. VICTORY_REFLEX_ALWAYS=0 (местная правка): Reflex включается вместе с
            # генерацией по F6 и выключается по F5; у причала 21,8 кадра/с против 19,9 с Reflex с самого
            # старта (без готовой генерации 22,5-23,6).
            $settings.VICTORY_FRAMEGEN = '1'; $settings.VICTORY_FRAMEGEN_X = '0'; $settings.VICTORY_REFLEX_ALWAYS = '0'
            $settings.VICTORY_FRAMEGEN_ROOM_RESERVE = '1'
            $settings.Remove('VICTORY_STREAMLINE_PRESENT')
            $dlssNote = "$Dlss; генерация кадров выключена (F6 - включить x2, F5 - выключить)"
        }
    } else {
        $dlssNote = 'нет файлов NVIDIA'
    }
}
foreach ($k in $memory.Keys) { $settings[$k] = $memory[$k] }
# С билда 0.21: карта не NVIDIA (AMD, Intel) - шаги "vendor" из linkoarts.json, как их ставит лаунчер.
# AMD на 8 ГБ отдаёт игре около 5,7 ГБ: настройки памяти под NVIDIA переполняли её через несколько минут.
$names = @(Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Name) $($_.AdapterCompatibility)" })
$vendor = if ($names -match 'NVIDIA') { 'nvidia' } elseif ($names -match 'AMD|Radeon|Advanced Micro') { 'amd' } elseif ($names -match 'Intel') { 'intel' } else { 'unknown' }
if ($vendor -ne 'nvidia') {
    $table = Join-Path $PSScriptRoot '..\linkoarts.json'
    if (Test-Path -LiteralPath $table) {
        foreach ($step in ((Get-Content -LiteralPath $table -Raw -Encoding UTF8 | ConvertFrom-Json).steps | Where-Object { $_.when.vendor -and @($_.when.vendor) -contains $vendor })) {
            foreach ($n in @($step.unset)) { if ($n) { $settings.Remove($n) } }
            foreach ($p in $step.set.PSObject.Properties) { $settings[$p.Name] = [string]$p.Value }
        }
    }
}
# С билда 0.22: экономия памяти (-Memory ram|all) - шаги "memory" из linkoarts.json, после шагов карты.
if ($Memory) {
    $table = Join-Path $PSScriptRoot '..\linkoarts.json'
    if (Test-Path -LiteralPath $table) {
        foreach ($step in ((Get-Content -LiteralPath $table -Raw -Encoding UTF8 | ConvertFrom-Json).steps | Where-Object { $_.when.memory -and @($_.when.memory) -contains $Memory })) {
            foreach ($n in @($step.unset)) { if ($n) { $settings.Remove($n) } }
            foreach ($p in $step.set.PSObject.Properties) { $settings[$p.Name] = [string]$p.Value }
        }
    }
}
# Тяжёлые сцены (10-12 тысяч отрисовок): без остановок подачи команд на 30 мс за кадр.
#  - игра копирует на карте 32-560 байт и тут же читает их как константы следующих отрисовок; раннер
#    читал такие константы заранее и поэтому ждал видеокарту. Теперь они читаются на месте
#    (VICTORY_PLACED_CONSTANTS, местная правка), а подача с такой копией режется за ней, если читатель
#    в следующем списке (VICTORY_PLACED_ORDER, выключатель основы; её запуск play-gta6-framegen его ставит).
#    Сцена в зарослях, 11 тысяч отрисовок: 14,2-16,0 кадра/с в девяти прогонах против 11,7-16,2.
$settings.VICTORY_PLACED_CONSTANTS = '1'; $settings.VICTORY_PLACED_ORDER = '1'
# Константы отрисовок (11-12 тысяч мелких копий за кадр у причала) раннер читал <через карту>: шейдеры в
# полёте объявлены пишущими во всю кучу игры (174 МБ), где лежат и эти константы, и на планирование таких
# шагов уходило 9 мс из 43 мс кадра. Два выключателя основы (у неё выключены): мелкая копия читается
# сразу, если запись шейдера не приходила в её страницу 600 кадров (VICTORY_FILL_TITLE), а копия за
# <копией на месте в списке> читается на карте там же, где её берёт та копия (VICTORY_PLACED_READS).
# Причал: 23,6 кадра/с против 22,9, широкий вид 17,7 против 16,1 (28.11.2026). Что может пойти не так, по
# словам авторов: константа, которую шейдер пишет в страницу впервые, один кадр читается старой.
$settings.VICTORY_FILL_TITLE = '1'; $settings.VICTORY_PLACED_READS = '1'
# (С билда 0.10.) Раннер следит за записями игры в её память, защищая блоки по 64 КБ от записи: первая
# запись в блок вызывает сбой страницы, блок открывается, а потом защищается снова - около тысячи смен
# защиты за кадр. Два выключателя основы (у неё выключены): memcpy/memset игры и одиночные записи
# выполняются <мимо защиты> через второй вид той же памяти, блок остаётся защищённым. Причал: 22,5-23,0
# кадра/с против 21,7-22,7 в шести прогонах, поток подачи 31,5 мс работы на кадр вместо 34 (28.11.2026).
$settings.VICTORY_COPY_BESIDE = '1'; $settings.VICTORY_STORE_BESIDE = '1'
# (До билда 0.19 здесь стоял VICTORY_TEXTURE_HASH_EVERY=24: текстуры в общей памяти перечитывались
# целиком раз в 24 кадра. Основа Darner делает это раз в 64 кадра сама.)
# Кнопка A на стартовом экране: раннер нажимает её сам (секунды от запуска).
if (-not $NoStartKey) { $settings.VICTORY_KEYS = '12:Enter,15:Enter,18:Enter,21:Enter,24:Enter,27:Enter,30:Enter' }
foreach ($k in $More.Keys) { $settings[$k] = $More[$k] }

if ($Dry) {
    Write-Host "ПРОВЕРКА БЕЗ ЗАПУСКА (-Dry): ничего не запускается и не создаётся."
    Write-Host "  раннер:      $RunnerExe ($((Get-Item -LiteralPath $RunnerExe).Length) байт)"
    Write-Host "  игра:        $gamePath"
    Write-Host "  сохранения:  $Data  [$(if (Test-Path -LiteralPath $Data) { 'есть' } else { 'будут созданы' })]"
    Write-Host "  кэш:         $Cache  [$(if (Test-Path -LiteralPath (Join-Path $Cache 'shaders')) { 'есть' } else { 'пуст: сначала <Подготовка шейдеров (один раз).cmd>' })]"
    Write-Host "  журнал:      $Log"
    Write-Host "  DLSS:        $dlssNote  [файлы NVIDIA: $(if (Test-Path -LiteralPath (Join-Path $Nvidia 'sl.interposer.dll')) { 'есть' } else { 'нет - <Скачать DLSS (один раз).cmd>' }) в $Nvidia]"
    Write-Host "  команда:    `"$RunnerExe`" run `"$gamePath`" --console series-s --execute"
    Write-Host "  отключено проходов: $($out.Count); настроек: $($settings.Count)"
    foreach ($k in $settings.Keys) { $v = [string]$settings[$k]; if ($v.Length -gt 70) { $v = $v.Substring(0, 67) + '...' }; Write-Host ("    {0}={1}" -f $k, $v) }
    exit 0
}

$running = @(Get-Process $RunnerName, victory -ErrorAction SilentlyContinue)
if ($running.Count -gt 0) { Write-Host "Игра уже запущена - сначала закройте её." -ForegroundColor Red; exit 1 }
New-Item -ItemType Directory -Force $Cache | Out-Null
New-Item -ItemType Directory -Force $Data | Out-Null
if (-not (Test-Path -LiteralPath (Join-Path $Cache 'shaders'))) {
    Write-Host "Кэш шейдеров пуст. Игра запустится, но первые минуты будет в рывках и без части предметов." -ForegroundColor Yellow
    Write-Host "Лучше закройте это окно и сначала запустите <Подготовка шейдеров (один раз).cmd> (2-5 минут)." -ForegroundColor Yellow
}
$os = Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue
if ($os -and ($os.FreePhysicalMemory / 1MB) -lt 20) {
    Write-Host ("Свободно только {0:N1} ГБ памяти, а игре нужно около 24 ГБ: закройте браузер и другие тяжёлые программы." -f ($os.FreePhysicalMemory / 1MB)) -ForegroundColor Yellow
}
if (Get-Process Discord -ErrorAction SilentlyContinue) {
    Write-Host "Запущен Discord. Пока он транслирует экран или показывает видео, он забирает часть видеокарты: кадров будет меньше." -ForegroundColor Yellow
}
Get-ChildItem Env:VICTORY_* -ErrorAction SilentlyContinue | ForEach-Object { Remove-Item "Env:$($_.Name)" }
foreach ($k in $settings.Keys) { Set-Item "Env:$k" ([string]$settings[$k]) }
$env:VICTORY_CACHE_DIR = $Cache
$env:VICTORY_DATA_DIR = $Data
Write-Host "Игра:       $gamePath"
Write-Host "Сохранения: $Data"
if ($dlssNote -eq 'нет файлов NVIDIA') {
    Write-Host "DLSS:       не включён - нет файлов NVIDIA. С ним на 2-3 кадра/с быстрее: закройте игру и запустите" -ForegroundColor Yellow
    Write-Host "            <Скачать DLSS (один раз).cmd> (около 70 МБ с GitHub NVIDIA)." -ForegroundColor Yellow
} else {
    Write-Host "DLSS:       $dlssNote"
    if ($settings.VICTORY_FRAMEGEN -eq '1') { Write-Host "            Генерация работает, только пока окно игры активно; в заголовке окна - <N fps (frame gen 2N fps)>." }
}
if ($FrameGen -and $settings.VICTORY_FRAMEGEN -ne '1') { Write-Host "Генерация кадров не включена: для неё нужен DLSS (см. выше)." -ForegroundColor Yellow }
Write-Host "Управление (как в GTA V на ПК): W A S D - движение; мышь - камера (F9 отпускает и снова захватывает мышь);"
Write-Host "            левая / правая кнопка мыши - огонь / прицел; Shift - бег; пробел - прыжок (за рулём ручник);"
Write-Host "            F - сесть в машину / выйти; E - действие (за рулём гудок); R - перезарядка; Q - укрытие;"
Write-Host "            Tab - круг оружия; Ctrl - скрытность; C - взгляд назад; V - карта; стрелки - крестовина; Esc или P - меню."
Write-Host "            F1 - меню настроек (там же клавиши), F3 - панель. Клавиши можно поменять в LinkoArts Launcher (Настройки)."
if ($settings.VICTORY_FRAMEGEN -eq '1') { Write-Host "            Генерация кадров: F5 - выключить, F6 - включить (x2); больше двух кадров (RTX 50) - в меню F1." }
if (-not $NoStartKey) { Write-Host "Кнопку A на стартовом экране раннер нажмёт сам в первые полминуты." }
Write-Host "Первые 10-20 секунд после загрузки идут в несколько кадров в секунду (драйвер готовит конвейеры) - это проходит."
Write-Host "Окно игры закрывается крестиком. Запускаю..."
Push-Location $Runner
try { & $RunnerExe run $gamePath --console series-s --execute 2>&1 | Out-File $Log -Encoding utf8 -Width 8192 } finally { Pop-Location }
$code = $LASTEXITCODE
$seen = @(Select-String -LiteralPath $Log -Pattern '(\d+(?:\.\d+)?) fps, (\d+(?:\.\d+)?) ms/frame.*?(\d+) draws/frame' |
    Where-Object { [int]$_.Matches[0].Groups[3].Value -ge 1000 } |
    ForEach-Object { [double]::Parse($_.Matches[0].Groups[1].Value, [cultureinfo]::InvariantCulture) })
if ($seen.Count -gt 0) {
    $sorted = @($seen | Sort-Object)
    Write-Host ("Кадров в секунду в мире: середина {0:N1}, самое малое {1:N1}, самое большое {2:N1} (секунд учтено: {3})" -f `
        $sorted[[int][math]::Floor(($sorted.Count - 1) / 2)], $sorted[0], $sorted[-1], $seen.Count)
}
Write-Host "Игра завершилась с кодом $code. Журнал: $Log"
exit $code
