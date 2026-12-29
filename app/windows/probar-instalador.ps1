# Instala TramiteSGD, lo abre, lo actualiza estando abierto y lo desinstala.
#
#     pwsh app/windows/probar-instalador.ps1 <instalador.exe> <carpeta para las capturas>
#
# Modifica el equipo donde se ejecuta: está pensado para las máquinas de GitHub.
param([Parameter(Mandatory)][string]$Instalador, [Parameter(Mandatory)][string]$Capturas)
$ErrorActionPreference = 'Stop'

$conf = Get-Content "$PSScriptRoot/../tauri.conf.json" -Raw | ConvertFrom-Json
$carpeta = "$env:LOCALAPPDATA\Programs\TramiteSGD"
$exe = "$carpeta\tramitesgd.exe"
$menu = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\TramiteSGD.lnk"
$registro = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\TramiteSGD'
$protocolo = 'HKCU:\Software\Classes\tramitedoc\shell\open\command'
$datos = "$env:APPDATA\TramiteSGD", "$env:LOCALAPPDATA\$($conf.identifier)", "$env:APPDATA\$($conf.identifier)"
$script:fallas = 0

function Comprobar([string]$que, [bool]$bien) {
    if ($bien) { Write-Host "bien   $que" } else { Write-Host "FALLA  $que"; $script:fallas++ }
}

# Espera hasta que se cumpla la condición; devuelve si se cumplió.
function Esperar([int]$segundos, [scriptblock]$condicion) {
    for ($i = 0; $i -lt $segundos * 2; $i++) {
        if (& $condicion) { return $true }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

# Sin -Wait: esperaría también a los programas que deja abiertos.
function Ejecutar([string]$programa, [string[]]$argumentos) {
    $p = Start-Process $programa -ArgumentList $argumentos -PassThru
    $null = $p.Handle # sin esto, ExitCode queda vacío
    if (-not $p.WaitForExit(120000)) { $p.Kill(); return 'no terminó' }
    return $p.ExitCode
}

function Abiertos { @(Get-Process tramitesgd -ErrorAction SilentlyContinue) }

Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type -Namespace Pruebas -Name Ventanas -MemberDefinition @'
[StructLayout(LayoutKind.Sequential)] public struct Marco { public int Izquierda, Arriba, Derecha, Abajo; }
[DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr ventana, out uint proceso);
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr ventana);
[DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr ventana, out Marco marco);
[DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr ventana, IntPtr destino, uint opciones);
'@

# Cierra la bienvenida que Windows muestra en el primer inicio de sesión: ocupa toda la
# pantalla y tapa las demás ventanas.
function CerrarBienvenida {
    for ($i = 0; $i -lt 5; $i++) {
        [uint32]$id = 0
        $null = [Pruebas.Ventanas]::GetWindowThreadProcessId([Pruebas.Ventanas]::GetForegroundWindow(), [ref]$id)
        $p = Get-Process -Id $id -ErrorAction SilentlyContinue
        Write-Host "Ventana activa: $($p.ProcessName) “$($p.MainWindowTitle)”"
        if ($p.ProcessName -notmatch '^(WWAHost|CloudExperienceHost.*|WebExperienceHost.*|UserOOBEBroker|ApplicationFrameHost)$') { return }
        Get-Process WWAHost, CloudExperienceHost*, WebExperienceHost*, UserOOBEBroker -ErrorAction SilentlyContinue |
            Stop-Process -Force -ErrorAction SilentlyContinue
        Start-Sleep 2
    }
}

# Guarda la pantalla completa y, aparte, la ventana sola, aunque algo la tape.
function Capturar([string]$nombre) {
    try {
        $null = New-Item -ItemType Directory -Force $Capturas
        $destino = (Resolve-Path $Capturas).Path
        $ventana = @(Abiertos | Where-Object MainWindowHandle -NE 0)[0].MainWindowHandle
        if ($ventana) {
            $null = [Pruebas.Ventanas]::SetForegroundWindow($ventana)
            Start-Sleep 2
            $m = [Pruebas.Ventanas+Marco]::new()
            $null = [Pruebas.Ventanas]::GetWindowRect($ventana, [ref]$m)
            $b = [System.Drawing.Bitmap]::new($m.Derecha - $m.Izquierda, $m.Abajo - $m.Arriba)
            $g = [System.Drawing.Graphics]::FromImage($b)
            $dc = $g.GetHdc()
            $null = [Pruebas.Ventanas]::PrintWindow($ventana, $dc, 2) # 2: incluye el contenido web
            $g.ReleaseHdc($dc)
            $b.Save("$destino\$nombre-ventana.png")
        }
        $r = [System.Windows.Forms.SystemInformation]::VirtualScreen
        $b = [System.Drawing.Bitmap]::new($r.Width, $r.Height)
        [System.Drawing.Graphics]::FromImage($b).CopyFromScreen($r.Location, [System.Drawing.Point]::Empty, $r.Size)
        $b.Save("$destino\$nombre.png")
    } catch { Write-Host "Sin captura: $_" }
}

# ---- instalar
$codigo = Ejecutar $Instalador '/S'
Comprobar "se instala (código $codigo)" ($codigo -eq 0)
Comprobar 'copia el programa' (Test-Path $exe)
if (-not (Test-Path $exe)) { exit 1 }
Comprobar 'copia las licencias' (Test-Path "$carpeta\LICENCIAS.md")
Comprobar 'crea el acceso del menú Inicio' (Test-Path $menu)
$r = Get-ItemProperty $registro -ErrorAction SilentlyContinue
Comprobar "aparece en Aplicaciones con la versión $($conf.version)" ($r.DisplayVersion -eq $conf.version)
$orden = (Get-Item $protocolo -ErrorAction SilentlyContinue)?.GetValue('')
Comprobar 'registra los enlaces del SGD' ($orden -eq "`"$exe`" `"%1`"")

# Procesador del programa, en la cabecera del ejecutable.
$b = [IO.File]::ReadAllBytes($exe)
$maquina = [BitConverter]::ToUInt16($b, [BitConverter]::ToInt32($b, 0x3C) + 4)
$esperada = if ([Runtime.InteropServices.RuntimeInformation]::OSArchitecture -eq 'Arm64') { 0xAA64 } else { 0x8664 }
Comprobar 'es para el procesador de este equipo' ($maquina -eq $esperada)

# ---- abrir
CerrarBienvenida
$null = Start-Process $exe -ArgumentList '--ajustes'
$ventana = Esperar 60 { (Abiertos).MainWindowTitle -contains 'Configuración de TramiteSGD' }
Comprobar 'abre la ventana de Configuración' $ventana
Start-Sleep 5
CerrarBienvenida
Capturar 'configuracion'
Comprobar 'sigue abierto' ((Abiertos).Count -gt 0)

# ---- trabajar con un SGD simulado, desde un enlace como los del navegador
try { [Console]::OutputEncoding = [Text.UTF8Encoding]::new() } catch { }
python "$PSScriptRoot/../../herramientas/probar-flujo.py" | Out-Host
Comprobar 'completa el trabajo con el SGD simulado' ($LASTEXITCODE -eq 0)
Comprobar 'sigue abierto después de trabajar' ((Abiertos).Count -gt 0)

# ---- actualizar con el programa abierto, como lo hace el actualizador
$antes = (Abiertos).Id
$codigo = Ejecutar $Instalador '/S', '/UPDATE', '/R'
Comprobar "se actualiza estando abierto (código $codigo)" ($codigo -eq 0)
$reabierto = Esperar 30 { @(Abiertos | Where-Object Id -NotIn $antes).Count -gt 0 }
Comprobar 'se vuelve a abrir después de actualizar' $reabierto
Comprobar 'cierra el programa anterior' (@(Abiertos | Where-Object Id -In $antes).Count -eq 0)

# El desinstalador lo borra: si algo falló, se muestra ahora.
if ($script:fallas) { Get-ChildItem "$env:APPDATA\TramiteSGD" -Recurse -Filter *.log -ErrorAction SilentlyContinue | Get-Content }

# ---- desinstalar, también con el programa abierto
$r = Get-ItemProperty $registro -ErrorAction SilentlyContinue
Comprobar 'registra cómo desinstalarse' ($r.QuietUninstallString -eq "`"$exe`" --desinstalar --silencio")
$codigo = Ejecutar $exe '--desinstalar', '--silencio'
Comprobar "se desinstala (código $codigo)" ($codigo -eq 0)
Comprobar 'cierra el programa' (Esperar 10 { (Abiertos).Count -eq 0 })
foreach ($resto in @($carpeta, $menu, $registro, 'HKCU:\Software\Classes\tramitedoc') + $datos) {
    Comprobar "no deja $resto" (-not (Test-Path $resto))
    if (Test-Path $resto) { Get-ChildItem $resto -Recurse -Force -ErrorAction SilentlyContinue | ForEach-Object FullName }
}
# Los documentos son del usuario.
Comprobar 'conserva los documentos' (Test-Path "$HOME\TDOCUMENTOS\conservar.txt")
$temporales = Esperar 40 { -not (Test-Path "$env:TEMP\TramiteSGD-*") }
Comprobar 'no deja carpetas temporales' $temporales

if ($script:fallas) { Write-Host "::error::Fallaron $($script:fallas) comprobaciones en Windows."; exit 1 }
