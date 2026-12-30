#!/usr/bin/env bash
# 推送 grade-calculators 到 GitHub 并发布到 npm
# 用法：在 grade-kit 目录下运行 bash push-to-github.sh
# 前置：先在 GitHub 网页建好空 repo https://github.com/wqynl/grade-calculators
#       （不勾选 Add README / .gitignore / license）

set -e
cd "$(dirname "$0")"

echo "=== 1/4 检查本地状态 ==="
git status --short
npm test 2>&1 | tail -1

echo ""
echo "=== 2/4 连接 GitHub 远程 ==="
if git remote get-url origin >/dev/null 2>&1; then
  echo "远程已存在，跳过"
else
  git remote add origin https://github.com/wqynl/grade-calculators.git
  echo "已添加 origin"
fi
git remote -v

echo ""
echo "=== 3/4 推送 ==="
git branch -M main
git push -u origin main
echo "推送完成 → https://github.com/wqynl/grade-calculators"

echo ""
echo "=== 4/4 发布到 npm ==="
echo "如果还没登录过，先运行: npm login"
npm whoami
npm publish
echo ""
echo "完成："
echo "  GitHub: https://github.com/wqynl/grade-calculators"
echo "  npm:    https://www.npmjs.com/package/grade-calculators"
