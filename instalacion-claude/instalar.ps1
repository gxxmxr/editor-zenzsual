# Copia las skills, subagentes, tarea programada y memorias de este repositorio a la carpeta de Claude.
# Correr desde la carpeta mi-editor:  powershell -ExecutionPolicy Bypass -File instalacion-claude\instalar.ps1
# No reemplaza archivos que ya existan.
$ErrorActionPreference = 'Stop'
$aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
$claude = Join-Path $HOME '.claude'
# Las memorias se guardaban en la carpeta de proyecto de "Editor" (la carpeta que contiene mi-editor).
$editor = Split-Path -Parent (Split-Path -Parent $aqui)
$memoria = Join-Path $claude ('projects\' + ($editor -replace '[:\\/]', '-') + '\memory')

function Copiar-SinReemplazar($origen, $destino) {
    Get-ChildItem -Path $origen -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($origen.Length).TrimStart('\')
        $obj = Join-Path $destino $rel
        if (Test-Path $obj) { Write-Host "ya existe, no se toca: $obj" }
        else {
            New-Item -ItemType Directory -Force -Path (Split-Path -Parent $obj) | Out-Null
            Copy-Item $_.FullName $obj
        }
    }
}

Copiar-SinReemplazar (Join-Path $aqui 'skills') (Join-Path $claude 'skills')
Copiar-SinReemplazar (Join-Path $aqui 'agents') (Join-Path $claude 'agents')
Copiar-SinReemplazar (Join-Path $aqui 'scheduled-tasks') (Join-Path $claude 'scheduled-tasks')
Copiar-SinReemplazar (Join-Path $aqui 'memoria') $memoria
Write-Host "Listo. Memorias en: $memoria"
Write-Host "Revisa las rutas C:/Users/GIOMAR/... si tu usuario de Windows es otro (ver REPLICAR.md)."
