# Script to delete unused page files
$filesToDelete = @(
    "src\pages\LoginPage.tsx",
    "src\pages\RegisterPage.tsx",
    "src\pages\CoursesPage.tsx",
    "src\pages\DashboardPage.tsx"
)

foreach ($file in $filesToDelete) {
    $fullPath = Join-Path $PSScriptRoot $file
    if (Test-Path $fullPath) {
        Remove-Item $fullPath -Force
        Write-Host "Deleted: $file" -ForegroundColor Green
    } else {
        Write-Host "File not found: $file" -ForegroundColor Yellow
    }
}

Write-Host "`nCleanup complete!" -ForegroundColor Cyan
