Add-Type -AssemblyName System.Drawing
$parts=@()
foreach($size in 16,20,24,32,40,48,64,128,256,512){
 $bmp=[Drawing.Bitmap]::new($size,$size)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.SmoothingMode='AntiAlias'
 $g.ScaleTransform($size/512,$size/512)
 $shape=[Drawing.Drawing2D.GraphicsPath]::new()
 $shape.AddArc(0,0,156,156,180,90);$shape.AddArc(356,0,156,156,270,90)
 $shape.AddArc(356,356,156,156,0,90);$shape.AddArc(0,356,156,156,90,90)
 $shape.CloseFigure()
 $g.FillPath([Drawing.Brushes]::Black,$shape)
 $brush=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(250,248,240))
 $pen=[Drawing.Pen]::new($brush,[math]::Max(7,650/$size))
 $pen.StartCap='Round';$pen.EndCap='Round'
 if($size -lt 128){$g.TranslateTransform(-24,0);$g.ScaleTransform(1.1,1.17)}
 $m=[Drawing.Drawing2D.GraphicsPath]::new()
 $m.AddLine(87,348,87,127);$m.AddBezier(87,127,87,101,107,98,122,114)
 $m.AddLine(122,114,230,222);$m.AddBezier(230,222,240,233,251,233,262,222)
 $m.AddLine(262,222,371,113);$m.AddBezier(371,113,388,96,399,107,399,127)
 $m.AddLine(399,127,399,292);$m.AddLine(399,292,422,311)
 $g.DrawPath($pen,$m)
 $g.FillPolygon($brush,[Drawing.Point[]]@('409,295','454,322','438,325','448,344','438,349','428,329','418,341'))
 if($size -ge 128){
 $font=[Drawing.Font]::new('Segoe UI Semibold',37,[Drawing.GraphicsUnit]::Pixel)
 $x=49
 foreach($letter in 'ARQ STUDIO'.ToCharArray()){$g.DrawString([string]$letter,$font,$brush,$x,391);$x+=40}
 }
 $stream=[IO.MemoryStream]::new()
 $bmp.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
 if($size -eq 512){[IO.File]::WriteAllBytes("$PWD/arq.png",$stream.ToArray())}else{$parts+=,@($size,$stream.ToArray())}
 $g.Dispose();$bmp.Dispose()
}
$w=[IO.BinaryWriter]::new([IO.File]::Create("$PWD/arq.ico"))
$w.Write([uint16]0);$w.Write([uint16]1);$w.Write([uint16]$parts.Count)
$offset=6+16*$parts.Count
foreach($part in $parts){
 $w.Write([byte]($part[0]%256));$w.Write([byte]($part[0]%256));$w.Write([uint16]0)
 $w.Write([uint16]1);$w.Write([uint16]32);$w.Write([int]$part[1].Length);$w.Write([int]$offset)
 $offset+=$part[1].Length
}
foreach($part in $parts){$w.Write([byte[]]$part[1])}
$w.Close()
