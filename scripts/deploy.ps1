# ============================================================
# This is tomato — Windows 本地部署脚本 (PowerShell)
# 用法:
#   本地构建并导出 tar:  .\scripts\deploy.ps1 -Version "v1.0.0"
#   上传到 ECS:          .\scripts\deploy.ps1 -Version "v1.0.0" -ServerIP "你的ECS公网IP"
#
# 前提: 已安装 Docker Desktop
# ============================================================

param(
    [string]$Version = "latest",
    [string]$ServerIP = "",
    [string]$ServerUser = "root"
)

$ErrorActionPreference = "Stop"

Write-Host "=== This is tomato 部署 (版本: $Version) ===" -ForegroundColor Cyan

# 1. 构建镜像
Write-Host ""
Write-Host "[1/5] 构建 Docker 镜像..." -ForegroundColor Yellow
docker build -t this-is-tomato-app:$Version -f Dockerfile .
Write-Host "  ✅ 构建完成" -ForegroundColor Green

# 2. 导出 tar
Write-Host ""
Write-Host "[2/5] 导出镜像 tar..." -ForegroundColor Yellow
docker save -o this-is-tomato-app-$Version.tar this-is-tomato-app:$Version
Write-Host "  ✅ 导出完成" -ForegroundColor Green

# 3. 上传到服务器
if ($ServerIP) {
    Write-Host ""
    Write-Host "[3/5] 上传到 ECS ($ServerIP)..." -ForegroundColor Yellow

    # 确保服务器目录存在
    ssh "${ServerUser}@${ServerIP}" "mkdir -p ~/this-is-tomato/nginx"

    # SCP 上传
    scp "this-is-tomato-app-$Version.tar" "${ServerUser}@${ServerIP}:~/this-is-tomato/"
    scp "docker-compose.yml" "${ServerUser}@${ServerIP}:~/this-is-tomato/"
    scp "nginx\nginx.conf" "${ServerUser}@${ServerIP}:~/this-is-tomato/nginx/"
    Write-Host "  ✅ 上传完成" -ForegroundColor Green

    # 4. 服务器端加载镜像
    Write-Host ""
    Write-Host "[4/5] 服务器加载镜像..." -ForegroundColor Yellow
    ssh "${ServerUser}@${ServerIP}" @"
cd ~/this-is-tomato
docker load -i this-is-tomato-app-$Version.tar
"@
    Write-Host "  ✅ 加载完成" -ForegroundColor Green

    # 5. 启动
    Write-Host ""
    Write-Host "[5/5] 启动服务..." -ForegroundColor Yellow
    ssh "${ServerUser}@${ServerIP}" @"
cd ~/this-is-tomato
docker compose up -d
echo ""
echo '查看日志: docker compose logs -f'
"@
    Write-Host "  ✅ 启动完成" -ForegroundColor Green

} else {
    Write-Host ""
    Write-Host "[3/5] 上传 — 请手动执行:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  scp this-is-tomato-app-$Version.tar $ServerUser@<你的ECS_IP>:~/this-is-tomato/"
    Write-Host "  scp docker-compose.yml $ServerUser@<你的ECS_IP>:~/this-is-tomato/"
    Write-Host "  scp nginx\nginx.conf $ServerUser@<你的ECS_IP>:~/this-is-tomato/nginx/"
    Write-Host ""
    Write-Host "[4/5] 服务器端加载镜像:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  ssh $ServerUser@<你的ECS_IP>"
    Write-Host "  cd ~/this-is-tomato"
    Write-Host "  docker load -i this-is-tomato-app-$Version.tar"
    Write-Host ""
    Write-Host "[5/5] 启动服务:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  docker compose up -d"
    Write-Host "  docker compose logs -f"
}

# 清理本地 tar（可选）
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host "是否删除本地 tar 文件? (y/n): " -NoNewline -ForegroundColor DarkGray
$response = Read-Host
if ($response -eq "y") {
    Remove-Item "this-is-tomato-app-$Version.tar" -ErrorAction SilentlyContinue
    Write-Host "  已删除" -ForegroundColor Gray
}

Write-Host ""
Write-Host "=== 完成 ===" -ForegroundColor Cyan
Write-Host "访问: http://${ServerIP}" -ForegroundColor Cyan
