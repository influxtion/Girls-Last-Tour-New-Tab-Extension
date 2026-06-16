# make-sprite.ps1 — author the two girls + sled sprite as a PNG.
# Deliberately simple: two feminine silhouettes (long hair, skirt), NO faces.
# Yuuri = blonde, Chito = black hair. Native art 48x42, facing right.
# Re-run to regenerate assets/kettenkrad.png.
#
# Palette letters are case-insensitive-unique (PowerShell hash keys ignore case):
#   x outline  o olive  m mid  s steel  a amber  w snow  f skin
#   y blonde hair  h black hair
#   g coat-Yuuri  b coat-Chito  j skirt-Yuuri  n skirt-Chito

Add-Type -AssemblyName System.Drawing

$W = 48; $H = 42
$bmp = New-Object System.Drawing.Bitmap($W, $H)

$col = @{
  x = [System.Drawing.Color]::FromArgb(255, 26, 27, 22)
  o = [System.Drawing.Color]::FromArgb(255, 58, 61, 51)
  m = [System.Drawing.Color]::FromArgb(255, 46, 49, 41)
  s = [System.Drawing.Color]::FromArgb(255, 74, 78, 68)
  a = [System.Drawing.Color]::FromArgb(255, 201, 143, 71)
  w = [System.Drawing.Color]::FromArgb(255, 196, 200, 202)
  f = [System.Drawing.Color]::FromArgb(255, 184, 161, 132)
  y = [System.Drawing.Color]::FromArgb(255, 205, 183, 128)  # blonde
  h = [System.Drawing.Color]::FromArgb(255, 35, 33, 30)     # black hair
  g = [System.Drawing.Color]::FromArgb(255, 108, 112, 89)   # Yuuri coat (khaki)
  b = [System.Drawing.Color]::FromArgb(255, 111, 94, 76)    # Chito coat (brown)
  j = [System.Drawing.Color]::FromArgb(255, 86, 90, 71)     # Yuuri skirt
  n = [System.Drawing.Color]::FromArgb(255, 87, 74, 60)     # Chito skirt
}

function Dot($x, $y, $key) {
  if ($x -lt 0 -or $x -ge $W -or $y -lt 0 -or $y -ge $H) { return }
  if ($key -eq '.') { return }
  $bmp.SetPixel([int]$x, [int]$y, $col[$key])
}
function Clr($x, $y) {
  if ($x -lt 0 -or $x -ge $W -or $y -lt 0 -or $y -ge $H) { return }
  $bmp.SetPixel([int]$x, [int]$y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
}
# params $ww/$hh, NOT $w/$h — those would shadow the global bounds $W/$H.
function Rect($x, $y, $ww, $hh, $key) {
  for ($yy = $y; $yy -lt $y + $hh; $yy++) { for ($xx = $x; $xx -lt $x + $ww; $xx++) { Dot $xx $yy $key } }
}
function Brect($x, $y, $ww, $hh, $key) {
  Rect ($x-1) ($y-1) ($ww+2) ($hh+2) 'x'
  Rect $x $y $ww $hh $key
}

# A girl: long hair to the shoulders + an A-line skirt = reads feminine.
# No facial features by request. $gcx = horizontal centre, seated on y=30.
function DrawGirl($gcx, $hairKey, $coatKey, $skirtKey) {
  # hair behind the head (so it frames the face area)
  Rect ($gcx-4) 7 8 4 $hairKey          # crown
  Rect ($gcx-4) 10 2 9 $hairKey         # left lock to shoulder
  Rect ($gcx+2) 10 2 9 $hairKey         # right lock to shoulder
  # head (skin, no features)
  Brect ($gcx-2) 10 4 5 'f'
  Rect ($gcx-3) 9 6 1 $hairKey          # fringe across the brow
  # coat torso
  Brect ($gcx-3) 15 6 8 $coatKey
  Rect ($gcx-4) 16 1 6 $coatKey         # left arm
  Rect ($gcx+3) 16 1 6 $coatKey         # right arm
  # A-line skirt, flaring to the hem
  Rect ($gcx-3) 23 6 2 $skirtKey
  Rect ($gcx-4) 25 8 2 $skirtKey
  Rect ($gcx-5) 27 10 2 $skirtKey
  Rect ($gcx-6) 29 12 1 $skirtKey
  Brect ($gcx-6) 29 12 1 'x'            # hem shadow line
  # little boots peeking below the hem
  Rect ($gcx-2) 30 2 2 'x'
  Rect ($gcx+1) 30 2 2 'x'
  # snow settling on hair
  Dot ($gcx-2) 7 'w'; Dot ($gcx+1) 7 'w'
}

# ── the sled / Kettenkrad (drawn first, girls sit on top) ──────────────
Brect 8 30 28 4 'o'                     # body / seat
Rect 8 30 28 1 's'                      # top highlight
Rect 30 31 6 3 'm'                      # front cowl

# left tracked section
Brect 7 34 18 4 'x'
foreach ($wx in 9,13,17,21) { Rect $wx 34 3 3 'x'; Rect ($wx+1) 35 1 1 's' }

# front wheel (rounded, connected to the body)
Rect 34 26 2 8 'm'                      # fork
Brect 30 24 8 2 'o'                     # handlebar
Rect 30 24 1 2 'x'; Rect 37 24 1 2 'x'  # grips
Rect 38 27 2 3 'a'                      # headlamp
Brect 32 33 7 7 'x'
Clr 31 32; Clr 39 32; Clr 31 39; Clr 39 39
Clr 32 33; Clr 38 33; Clr 32 38; Clr 38 38
Rect 34 35 3 3 's'                      # hub

# ── the two girls ──────────────────────────────────────────────────────
DrawGirl 16 'y' 'g' 'j'                 # Yuuri — blonde
DrawGirl 30 'h' 'b' 'n'                 # Chito — black hair

$out = Join-Path (Split-Path $PSScriptRoot -Parent) 'assets\kettenkrad.png'
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
"saved $out"
