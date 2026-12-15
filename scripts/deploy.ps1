param(
  [Parameter(Mandatory = $true)]
  [string]$Destination
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$destinationPath = [System.IO.Path]::GetFullPath($Destination)

Push-Location $repositoryRoot
try {
  npm run build
  if ($LASTEXITCODE -ne 0) {
    throw "Build failed with exit code $LASTEXITCODE."
  }

  New-Item -ItemType Directory -Path $destinationPath -Force | Out-Null
  Copy-Item -Path (Join-Path $repositoryRoot 'dist\*') -Destination $destinationPath -Recurse -Force
}
finally {
  Pop-Location
}
