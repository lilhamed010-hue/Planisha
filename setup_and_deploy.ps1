# Script to install Git, configure it, and push to GitHub Pages

Write-Host "=== Git Setup & GitHub Pages Deploy ===" -ForegroundColor Green

# Step 1: Download and install Git
Write-Host "`nStep 1: Installing Git..." -ForegroundColor Cyan
$gitInstaller = "$env:TEMP\GitInstaller.exe"
$gitUrl = "https://github.com/git-for-windows/git/releases/download/v2.42.0.windows.1/Git-2.42.0-64-bit.exe"

Write-Host "Downloading Git installer..." -ForegroundColor Yellow
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $gitUrl -OutFile $gitInstaller -ErrorAction Stop
    Write-Host "Download complete!" -ForegroundColor Green
} catch {
    Write-Host "Failed to download Git. Please download manually from: https://git-scm.com/download/win" -ForegroundColor Red
    exit 1
}

Write-Host "Installing Git (this may take a minute)..." -ForegroundColor Yellow
& $gitInstaller /SILENT /COMPONENTS="icons,ext\reg\shellhere,assoc,assoc_sh" | Out-Null
Start-Sleep -Seconds 3
Remove-Item $gitInstaller -Force

Write-Host "Git installation complete!" -ForegroundColor Green

# Add Git to PATH for current session
$env:Path = "C:\Program Files\Git\cmd;$env:Path"

# Step 2: Verify Git installation
Write-Host "`nStep 2: Verifying Git..." -ForegroundColor Cyan
try {
    $gitVersion = & git --version
    Write-Host "✓ Git installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "Git not found in PATH. Please restart PowerShell and run this script again." -ForegroundColor Red
    exit 1
}

# Step 3: Configure Git
Write-Host "`nStep 3: Configuring Git user..." -ForegroundColor Cyan
& git config --global user.name "lilhamed010-hue"
& git config --global user.email "lil.hamed@gmail.com"
Write-Host "✓ Git user configured" -ForegroundColor Green

# Step 4: Initialize repository
Write-Host "`nStep 4: Initializing Git repository..." -ForegroundColor Cyan
cd C:\Planisha
& git init
& git add .
& git commit -m "Initial commit: Ready for GitHub Pages deployment with Vite + React + RTL + Telegram WebApp"
& git branch -M main
Write-Host "✓ Repository initialized and committed" -ForegroundColor Green

# Step 5: Add remote and push
Write-Host "`nStep 5: Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "Remote URL: https://github.com/lilhamed010-hue/planisha.git" -ForegroundColor Yellow

try {
    & git remote add origin https://github.com/lilhamed010-hue/planisha.git
    & git push -u origin main
    Write-Host "✓ Successfully pushed to GitHub!" -ForegroundColor Green
} catch {
    Write-Host "Push failed. Make sure:" -ForegroundColor Red
    Write-Host "  1. Repository exists at: https://github.com/lilhamed010-hue/planisha" -ForegroundColor Yellow
    Write-Host "  2. You have permission to push to this repository" -ForegroundColor Yellow
    Write-Host "  3. Your GitHub credentials are set up" -ForegroundColor Yellow
    exit 1
}

# Step 6: Summary
Write-Host "`n=== Deployment Complete ===" -ForegroundColor Green
Write-Host "Your site will be available at: https://lilhamed010-hue.github.io/planisha/" -ForegroundColor Cyan
Write-Host "GitHub Actions will automatically build and deploy the site." -ForegroundColor Yellow
Write-Host "Check your GitHub Actions tab to monitor the deployment." -ForegroundColor Yellow
Write-Host "`nDone!" -ForegroundColor Green
