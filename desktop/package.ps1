param([string]$SourceCommit = "")
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$version = '2.2.0-rc.3'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path $compiler) -or !(Test-Path 'dist\MirandaARQ.exe')) {
    throw 'Gere dist\MirandaARQ.exe com PyInstaller e confira o compilador .NET Framework.'
}
& $compiler /nologo /codepage:65001 /platform:x64 /target:winexe /win32icon:arq.ico /win32manifest:setup.manifest /resource:dist\MirandaARQ.exe,studio /out:Instalar-MirandaARQ.exe Setup.cs
if ($LASTEXITCODE -ne 0) { throw 'Falha na compilação do instalador.' }
$test = Start-Process .\Instalar-MirandaARQ.exe -ArgumentList '--teste' -WindowStyle Hidden -Wait -PassThru
if ($test.ExitCode -ne 0) { throw "Teste do instalador falhou: $($test.ExitCode)" }
if (!$SourceCommit) {
    try { $SourceCommit = (& git rev-parse HEAD 2>$null) } catch {}
    if (!$SourceCommit) { $SourceCommit = 'cópia local sem commit confirmado' }
}
$stage = Join-Path $PWD 'build\package-rc3'
New-Item -ItemType Directory -Force $stage | Out-Null
Copy-Item Instalar-MirandaARQ.exe $stage -Force
Copy-Item ..\LICENSE.txt $stage -Force
Copy-Item LEIA-ME-WINDOWS.txt $stage -Force
$setupHash = (Get-FileHash Instalar-MirandaARQ.exe -Algorithm SHA256).Hash.ToLowerInvariant()
$appHash = (Get-FileHash dist\MirandaARQ.exe -Algorithm SHA256).Hash.ToLowerInvariant()
@("Versão: $version", "Código-fonte: https://github.com/Marcoferrera/MirandaARQ/commit/$SourceCommit", "Instalador (SHA-256): $setupHash", "Executável interno (SHA-256): $appHash", 'Assinatura digital: ausente (candidata de teste).') | Set-Content (Join-Path $stage 'SHA256.txt') -Encoding UTF8
New-Item -ItemType Directory -Force 'build\release' | Out-Null
$zip = "build\release\MirandaARQ-Desktop-$version-Windows-x64.zip"
Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zip -Force
"$((Get-FileHash $zip -Algorithm SHA256).Hash.ToLowerInvariant())  $([IO.Path]::GetFileName($zip))" | Set-Content "$zip.sha256" -Encoding ASCII
Write-Output 'Setup OK'
