# Run-MDX-roses.ps1 — Edge с CDP-портом для ветки qwen-coder-roses-v2-1
# Профиль отдельный: C:\Users\An\serv6675\Edge_test_v21 — закладок, входов в аккаунты
# и куки профиля main в нём нет. Память комбайна при этом в своём пространстве имён
# (localStorage с префиксом mdxc:roses:), поэтому с main не пересекается.
# Нужен общий профиль — запускать с параметром: -ProfileDir "C:\Users\An\serv6675\Edge_test_mdx-combine"
#Requires -Version 7.0

param(
    [string]$ProfileDir = "C:\Users\An\serv6675\Edge_test_v21",
    [int]$Port = 9230,
    [string]$ProjectRoot = "C:\astro-projects\mdx-combine",
    # Куда уходит продукт при открытом порте (без диалога «С этим именем сохранять?»).
    [string]$PostsDir = "C:/astro-projects/astro-theme-retypeset/src/content/posts"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$EdgeCandidates = @(
    "${env:ProgramFiles}\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramW6432}\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
)
$EdgePath = $EdgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $EdgePath -or -not (Test-Path $EdgePath)) {
    Write-Error "Не найден Edge ни в одном из путей:`n$($EdgeCandidates -join ', ')"; exit 1
}

if (-not (Test-Path $ProfileDir)) {
    New-Item -ItemType Directory -Path $ProfileDir -Force | Out-Null
    Write-Host "[INFO] Создан новый профиль: $ProfileDir" -ForegroundColor Yellow
}

foreach ($cache in @("Cache", "Code Cache", "GPUCache", "ShaderCache")) {
    $path = Join-Path $ProfileDir "Default\$cache"
    if (Test-Path $path) {
        Remove-Item -Recurse -Force -LiteralPath $path -ErrorAction SilentlyContinue
    }
}

$edgeArgs = @(
    "--user-data-dir=$ProfileDir",
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-component-update',
    '--start-maximized',
    '--disk-cache-size=1',
    '--media-cache-size=1',
    '--aggressive-cache-discard',
    '--disable-features=BackForwardCache',
    '--disable-session-crashed-bubble',
    "--remote-debugging-port=$Port",
    "file:///$ProjectRoot/src/mdx-combine.html"
)

Write-Host "`nЗапущен чистый профиль MDX-комбайна:"
Write-Host "- Порт CDP: localhost:$Port" -ForegroundColor Green
Write-Host "- Папка профиля: $ProfileDir" -ForegroundColor DarkGray
Start-Process -FilePath $EdgePath -ArgumentList $edgeArgs

# --- Маршрут продукта: через CDP направить загрузки в posts/ и убрать диалог ---
# Не критично: если не удастся, загрузки пойдут по настройкам профиля, комбайн работает.
try {
    $ver = $null
    for ($i = 0; $i -lt 40; $i++) {
        try { $ver = Invoke-RestMethod "http://127.0.0.1:$Port/json/version" -TimeoutSec 2; break }
        catch { Start-Sleep -Milliseconds 300 }
    }
    if ($ver -and $ver.webSocketDebuggerUrl) {
        if (-not (Test-Path $PostsDir)) { New-Item -ItemType Directory -Path $PostsDir -Force | Out-Null }
        $ws = [System.Net.WebSockets.ClientWebSocket]::new()
        $cts = [System.Threading.CancellationTokenSource]::new(6000)
        $ws.ConnectAsync([Uri]$ver.webSocketDebuggerUrl, $cts.Token).GetAwaiter().GetResult()
        # JSON собираем через ConvertTo-Json: ручная склейка строки с кавычками —
        # источник невалидного запроса, который порт молча отклоняет.
        $payload = @{
            id     = 1
            method = 'Browser.setDownloadBehavior'
            params = @{
                behavior      = 'allow'
                downloadPath  = $PostsDir
                eventsEnabled = $true
            }
        } | ConvertTo-Json -Depth 5 -Compress

        $ws = [System.Net.WebSockets.ClientWebSocket]::new()
        $cts = [System.Threading.CancellationTokenSource]::new(6000)
        $ws.ConnectAsync([Uri]$ver.webSocketDebuggerUrl, $cts.Token).GetAwaiter().GetResult()
        $seg = [ArraySegment[byte]]::new([Text.Encoding]::UTF8.GetBytes($payload))
        $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).GetAwaiter().GetResult()

        # Ответ читаем целиком и проверяем на error: раньше ответ не разбирался,
        # и скрипт печатал «маршрут настроен» даже когда порт команду отклонил.
        $buffer = [byte[]]::new(8192)
        $sb = [Text.StringBuilder]::new()
        do {
            $rseg = [ArraySegment[byte]]::new($buffer)
            $res = $ws.ReceiveAsync($rseg, $cts.Token).GetAwaiter().GetResult()
            [void]$sb.Append([Text.Encoding]::UTF8.GetString($buffer, 0, $res.Count))
        } while (-not $res.EndOfMessage)
        $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "ok", $cts.Token).GetAwaiter().GetResult()

        $reply = $sb.ToString() | ConvertFrom-Json
        if ($reply.error) {
            Write-Host "[WARN] Порт отклонил маршрут: $($reply.error.message). Файл уйдёт в загрузки Edge." -ForegroundColor Yellow
        } else {
            Write-Host "[INFO] Маршрут продукта настроен: $PostsDir" -ForegroundColor Green
            Write-Host "       (это папка блога astro-theme-retypeset, НЕ mdx-combine)" -ForegroundColor DarkGray
        }
    } else {
        Write-Host "[WARN] CDP не ответил — маршрут по настройкам профиля." -ForegroundColor Yellow
    }
} catch {
    Write-Host "[WARN] Не удалось настроить маршрут через CDP: $($_.Exception.Message). Загрузки пойдут по настройкам профиля." -ForegroundColor Yellow
}