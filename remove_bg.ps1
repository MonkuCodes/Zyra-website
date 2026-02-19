Add-Type -AssemblyName System.Drawing

$inputPath = Resolve-Path "logo_raw.png"
$outputPath = "$PWD\logo.png"

Write-Host "Processing $inputPath..."

try {
    $image = [System.Drawing.Bitmap]::FromFile($inputPath)
    $newImage = New-Object System.Drawing.Bitmap($image.Width, $image.Height)

    for ($x = 0; $x -lt $image.Width; $x++) {
        for ($y = 0; $y -lt $image.Height; $y++) {
            $pixel = $image.GetPixel($x, $y)
            # Check for white or near-white pixels
            if ($pixel.R -gt 220 -and $pixel.G -gt 220 -and $pixel.B -gt 220) {
                # Make transparent
                $newImage.SetPixel($x, $y, [System.Drawing.Color]::Transparent)
            } else {
                $newImage.SetPixel($x, $y, $pixel)
            }
        }
    }

    $newImage.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Host "Successfully saved to $outputPath"
} catch {
    Write-Error "Failed to process image: $_"
} finally {
    if ($image) { $image.Dispose() }
    if ($newImage) { $newImage.Dispose() }
}
