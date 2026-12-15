# GitHub 배포 스크립트 (Raibos's RNG)

if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "오류: Git이 설치되어 있지 않습니다. https://git-scm.com/ 에서 설치해주세요." -ForegroundColor Red
    Start-Sleep -Seconds 5
    exit 1
}

$userName = git config user.name
$userEmail = git config user.email
if ([string]::IsNullOrWhiteSpace($userName)) {
    $userName = Read-Host "Git 커밋자 이름(Name)을 입력하세요"
    git config --global user.name "$userName"
}
if ([string]::IsNullOrWhiteSpace($userEmail)) {
    $userEmail = Read-Host "Git 커밋자 이메일(Email)을 입력하세요"
    git config --global user.email "$userEmail"
}

if (!(Test-Path ".git")) {
    git init
    git branch -M main
}

$originUrl = git remote get-url origin 2>$null
if ([string]::IsNullOrWhiteSpace($originUrl)) {
    $defaultUrl = "https://github.com/iamtyrantbs-dotcom/raibos-rng.git"
    $repoUrl = Read-Host "새로 만든 GitHub Repository URL을 입력하세요 (엔터 시 기본값: $defaultUrl)"
    if ([string]::IsNullOrWhiteSpace($repoUrl)) {
        $repoUrl = $defaultUrl
    }
    git remote add origin $repoUrl
}

Write-Host "변경사항을 확인하고 커밋합니다..." -ForegroundColor Cyan
git add -A
$commitMessage = "Deploy update: " + (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
$commitOutput = git commit -m $commitMessage 2>&1
if ($commitOutput -match "nothing to commit") {
    Write-Host "새로운 변경사항이 없습니다." -ForegroundColor Yellow
} else {
    Write-Host $commitOutput -ForegroundColor Gray
}

Write-Host "GitHub(main 브랜치)로 푸시합니다..." -ForegroundColor Green
git branch -M main
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n완료! 코드가 GitHub에 정상적으로 올라갔습니다." -ForegroundColor Green
} else {
    Write-Host "`n푸시에 실패했습니다. GitHub에 저장소가 생성되어 있는지, 로그인 권한이 있는지 확인해주세요." -ForegroundColor Red
}
Start-Sleep -Seconds 3
