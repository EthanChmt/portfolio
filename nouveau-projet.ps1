# Usage : .\nouveau-projet.ps1 -Slug projet-4 -Titre "Mon projet" -Theme paper -Cat "data fh"
param([Parameter(Mandatory)][string]$Slug, [Parameter(Mandatory)][string]$Titre, [string]$Theme = "neon", [string]$Cat = "data")
$p = Join-Path $PSScriptRoot "projets"
Copy-Item (Join-Path $p "_modele") (Join-Path $p $Slug) -Recurse
$f = Join-Path $p "$Slug/index.html"
$h = (Get-Content $f -Raw -Encoding UTF8).Replace("Titre du projet", $Titre) -replace 'data-theme="[^"]*"', "data-theme=`"$Theme`""
[IO.File]::WriteAllText($f, $h, [Text.UTF8Encoding]::new($false))
$i = Join-Path $p "index.html"
$card = "<a class=`"card tilt reveal`" data-cat=`"$Cat`" href=`"$Slug/index.html`"><img src=`"$Slug/img/cover.svg`" alt=`"`"><h3>$Titre</h3><p>Impact chiffré</p></a>`n<!--CARDS-->"
[IO.File]::WriteAllText($i, (Get-Content $i -Raw -Encoding UTF8).Replace("<!--CARDS-->", $card), [Text.UTF8Encoding]::new($false))
Write-Host "Projet créé : projets/$Slug (carte ajoutée à projets/index.html)" -ForegroundColor Green