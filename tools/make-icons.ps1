Add-Type -AssemblyName System.Drawing

$outDir = "C:\Users\navne\Documents\teen-fitness-app\icons"
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

function New-Icon([int]$size, [string]$path) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

  # Brand green vertical gradient background (full-bleed for maskable safety)
  $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $c1 = [System.Drawing.ColorTranslator]::FromHtml("#22c06a")
  $c2 = [System.Drawing.ColorTranslator]::FromHtml("#127a46")
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $c1, $c2, 90)
  $g.FillRectangle($brush, $rect)

  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
  $s = $size / 512.0

  function Fill-RoundRect($gr, $br, [double]$x, [double]$y, [double]$w, [double]$h, [double]$r) {
    $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $gp.AddArc($x, $y, $d, $d, 180, 90)
    $gp.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $gp.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $gp.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $gp.CloseFigure()
    $gr.FillPath($br, $gp)
    $gp.Dispose()
  }

  # Dumbbell mark, centered, sized to sit inside the maskable safe zone (~60%)
  $cy = $size / 2.0
  $handleW = 150 * $s; $handleH = 30 * $s
  Fill-RoundRect $g $white ($size/2 - $handleW/2) ($cy - $handleH/2) $handleW $handleH ($handleH/2)

  # plates: inner (taller) + outer (tallest) on each side
  $innerW = 34 * $s; $innerH = 96 * $s
  $outerW = 34 * $s; $outerH = 150 * $s
  $gap = 4 * $s
  $endX = $size/2 + $handleW/2
  $startX = $size/2 - $handleW/2

  # right side
  Fill-RoundRect $g $white ($endX - $innerW) ($cy - $innerH/2) $innerW $innerH (12*$s)
  Fill-RoundRect $g $white ($endX + $gap) ($cy - $outerH/2) $outerW $outerH (12*$s)
  # left side
  Fill-RoundRect $g $white ($startX) ($cy - $innerH/2) $innerW $innerH (12*$s)
  Fill-RoundRect $g $white ($startX - $gap - $outerW) ($cy - $outerH/2) $outerW $outerH (12*$s)

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Host "Wrote $path ($size x $size)"
}

New-Icon 512 (Join-Path $outDir "icon-512.png")
New-Icon 192 (Join-Path $outDir "icon-192.png")
New-Icon 180 (Join-Path $outDir "apple-touch-icon.png")
New-Icon 32  (Join-Path $outDir "favicon-32.png")
Write-Host "Done."
