$path = "style.css"
$content = Get-Content -Path $path -Raw -Encoding UTF8

# 1. Update #cutscene-overlay base style to be transparent and have a ::before layer
$oldBase = '#cutscene-overlay \{[\s\S]*?background: black;[\s\S]*?z-index: 100;[\s\S]*?transition: opacity 0.5s;\s*\}'
$newBase = '#cutscene-overlay {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  z-index: 10000;
  display: none;
  justify-content: center;
  align-items: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.8s ease-in-out;
  overflow: hidden;
}

#cutscene-overlay.active {
  opacity: 1;
  pointer-events: all;
  display: flex !important;
}

#cutscene-overlay::before {
  content: "";
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: #000;
  z-index: -1;
  transition: all 1.5s;
}'
$content = $content -replace $oldBase, $newBase

# 2. Fix specificity for all .bg-xxx classes to prevent ID override
# And move them to ::before to prevent blurring child text
$content = $content -replace '\.bg-([a-z-]+)\s*\{', '#cutscene-overlay.bg-$1::before {'
$content = $content -replace '\.bg-([a-z-]+)::after', '#cutscene-overlay.bg-$1::after'
$content = $content -replace '\.bg-([a-z-]+)::before', '#cutscene-overlay.bg-$1::before'

# 3. Fix non-standard distort filter
$content = $content -replace 'filter: distort\(10px\)', 'filter: blur(10px)'

Set-Content -Path $path -Value $content -Encoding UTF8

# 4. main.js Fix for class application
$path2 = "main.js"
$content2 = Get-Content -Path $path2 -Raw -Encoding UTF8
$content2 = $content2 -replace "overlay.style.display = 'flex';\s*overlay.style.opacity = '1';\s*overlay.className = '';", "overlay.style.display = 'flex';`n  overlay.className = 'active';"
Set-Content -Path $path2 -Value $content2 -Encoding UTF8

Write-Host "Visuals and Text clarity fix applied successfully!"
