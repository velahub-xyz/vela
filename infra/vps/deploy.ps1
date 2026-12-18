# Ships the current source to the VPS and runs setup.sh there (install, build, restart).
#   .\infra\vps\deploy.ps1 -HostName 54.x.x.x -Key C:\path\to\aws-key.pem
#   .\infra\vps\deploy.ps1 -HostName 54.x.x.x -Key ...pem -Site velahub.xyz   # with a domain and HTTPS
# Local .env files, node_modules, .next and .tasks never leave this computer.
param(
  [Parameter(Mandatory = $true)][string]$HostName,
  [Parameter(Mandatory = $true)][string]$Key,
  [string]$User = "ubuntu",
  [string]$Site = ""
)
$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$tgz = Join-Path $env:TEMP "vela-$stamp.tgz"
$ssh = @("-i", $Key, "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=accept-new")

Write-Host "==> packing source"
tar -czf $tgz -C $root --exclude=node_modules --exclude=.next --exclude=.tasks --exclude=.claude --exclude=".env*" --exclude=tsconfig.tsbuildinfo `
  app components lib public infra package.json package-lock.json next.config.ts tsconfig.json
if (-not (Test-Path $tgz)) { throw "packing failed" }

Write-Host "==> uploading to $User@$HostName"
# Windows PowerShell turns anything a native program writes to stderr (npm warnings, build progress)
# into an error record; with "Stop" that aborts the script mid-build. Judge ssh/scp by exit code instead.
$ErrorActionPreference = "Continue"
scp @ssh $tgz (Join-Path $PSScriptRoot "setup.sh") "${User}@${HostName}:/tmp/"
if ($LASTEXITCODE -ne 0) { throw "upload failed" }
$sudo = if ($User -eq "root") { "" } else { "sudo " }
ssh @ssh -o ServerAliveInterval=30 "$User@$HostName" "${sudo}bash /tmp/setup.sh /tmp/vela-$stamp.tgz '$Site' 2>&1; rc=`$?; rm -f /tmp/vela-$stamp.tgz /tmp/setup.sh; exit `$rc" | ForEach-Object { "$_" }
if ($LASTEXITCODE -ne 0) { throw "setup failed on the server" }
$ErrorActionPreference = "Stop"
Remove-Item $tgz
$url = if ($Site) { "https://$Site" } else { "http://${HostName}:8081" }
Write-Host "==> live at $url"
