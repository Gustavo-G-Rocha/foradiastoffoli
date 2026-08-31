# Gera os icones do site (favicons, apple-touch, android-chrome) a partir de um
# marca-texto desenhado em codigo, na mesma paleta vermelha da campanha.
# Uso:  powershell -ExecutionPolicy Bypass -File tools/gerar-icones.ps1
Add-Type -AssemblyName System.Drawing

$saida = Join-Path $PSScriptRoot "..\public"

# Escolhe o maior corpo de fonte que ainda cabe na largura pedida.
function Get-FonteQueCabe {
    param([System.Drawing.Graphics]$G, [string]$Texto, [double]$LarguraMax, [double]$CorpoInicial)

    $corpo = $CorpoInicial
    while ($corpo -gt 4) {
        $f = New-Object System.Drawing.Font("Arial Black", $corpo, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
        $largura = $G.MeasureString($Texto, $f).Width
        if ($largura -le $LarguraMax) { return $f }
        $f.Dispose()
        $corpo = $corpo - 1
    }
    return New-Object System.Drawing.Font("Arial Black", 4, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
}

function New-Icone {
    param([int]$Tamanho, [string]$Arquivo)

    $bmp = New-Object System.Drawing.Bitmap($Tamanho, $Tamanho, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

    # Fundo: quadrado arredondado com degrade vermelho.
    $raio = [Math]::Max(2, [int]($Tamanho * 0.18))
    $caminho = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $raio * 2
    $caminho.AddArc(0, 0, $d, $d, 180, 90)
    $caminho.AddArc($Tamanho - $d, 0, $d, $d, 270, 90)
    $caminho.AddArc($Tamanho - $d, $Tamanho - $d, $d, $d, 0, 90)
    $caminho.AddArc(0, $Tamanho - $d, $d, $d, 90, 90)
    $caminho.CloseFigure()

    $degrade = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.Point(0, 0)),
        (New-Object System.Drawing.Point(0, $Tamanho)),
        [System.Drawing.Color]::FromArgb(255, 200, 12, 12),
        [System.Drawing.Color]::FromArgb(255, 122, 0, 0))
    $g.FillPath($degrade, $caminho)

    $branco = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $formato = New-Object System.Drawing.StringFormat
    $formato.Alignment = [System.Drawing.StringAlignment]::Center
    $formato.LineAlignment = [System.Drawing.StringAlignment]::Center
    $formato.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap

    if ($Tamanho -ge 128) {
        # Tamanhos grandes: cabe a marca completa "FORA / TOFFOLI".
        $util = $Tamanho * 0.80
        $fonteA = Get-FonteQueCabe -G $g -Texto "FORA" -LarguraMax $util -CorpoInicial ($Tamanho * 0.30)
        $fonteB = Get-FonteQueCabe -G $g -Texto "TOFFOLI" -LarguraMax $util -CorpoInicial ($Tamanho * 0.155)
        $retA = New-Object System.Drawing.RectangleF(0, ($Tamanho * 0.19), $Tamanho, ($Tamanho * 0.34))
        $retB = New-Object System.Drawing.RectangleF(0, ($Tamanho * 0.56), $Tamanho, ($Tamanho * 0.24))
        $g.DrawString("FORA", $fonteA, $branco, $retA, $formato)
        $g.DrawString("TOFFOLI", $fonteB, $branco, $retB, $formato)
        $fonteA.Dispose(); $fonteB.Dispose()
    } else {
        # Tamanhos pequenos: so as iniciais, que continuam legiveis a 16px.
        $fonte = Get-FonteQueCabe -G $g -Texto "FT" -LarguraMax ($Tamanho * 0.82) -CorpoInicial ($Tamanho * 0.60)
        $ret = New-Object System.Drawing.RectangleF(0, ($Tamanho * 0.02), $Tamanho, $Tamanho)
        $g.DrawString("FT", $fonte, $branco, $ret, $formato)
        $fonte.Dispose()
    }

    $destino = Join-Path $saida $Arquivo
    $bmp.Save($destino, [System.Drawing.Imaging.ImageFormat]::Png)

    $branco.Dispose(); $degrade.Dispose(); $caminho.Dispose(); $g.Dispose(); $bmp.Dispose()
    Write-Host "gerado: $Arquivo ($Tamanho px)"
}

New-Icone -Tamanho 16  -Arquivo "favicon-16x16.png"
New-Icone -Tamanho 32  -Arquivo "favicon-32x32.png"
New-Icone -Tamanho 48  -Arquivo "favicon-48x48.png"
New-Icone -Tamanho 180 -Arquivo "apple-touch-icon.png"
New-Icone -Tamanho 192 -Arquivo "android-chrome-192x192.png"
New-Icone -Tamanho 512 -Arquivo "android-chrome-512x512.png"
