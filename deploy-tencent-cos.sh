#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIST_DIR="$ROOT_DIR/.tencent-dist"

if [[ -z "${TENCENT_COS_BUCKET:-}" ]]; then
  echo "缺少 TENCENT_COS_BUCKET，例如：export TENCENT_COS_BUCKET=v8-editor-demo-1250000000"
  exit 1
fi

PREFIX="${TENCENT_COS_PREFIX:-}"
PREFIX="${PREFIX#/}"
PREFIX="${PREFIX%/}"

rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"
cp "$ROOT_DIR/index.html" "$DIST_DIR/index.html"
cp "$ROOT_DIR/styles.css" "$DIST_DIR/styles.css"
cp "$ROOT_DIR/app.js" "$DIST_DIR/app.js"

echo "正在准备上传到腾讯云 COS：$TENCENT_COS_BUCKET"

if command -v coscli >/dev/null 2>&1; then
  TARGET="cos://${TENCENT_COS_BUCKET}"
  if [[ -n "$PREFIX" ]]; then
    TARGET="$TARGET/$PREFIX"
  fi
  coscli cp -r "$DIST_DIR/" "$TARGET/"
elif command -v coscmd >/dev/null 2>&1; then
  TARGET="/"
  if [[ -n "$PREFIX" ]]; then
    TARGET="/$PREFIX/"
  fi
  coscmd upload -rfs --delete "$DIST_DIR/" "$TARGET"
else
  echo "未找到 coscli 或 coscmd。请先安装并配置腾讯云 COS 上传工具。"
  echo "配置完成后重新执行：./deploy-tencent-cos.sh"
  exit 1
fi

if [[ -n "${TENCENT_COS_DOMAIN:-}" ]]; then
  DOMAIN="${TENCENT_COS_DOMAIN%/}"
  if [[ -n "$PREFIX" ]]; then
    echo "浏览链接：$DOMAIN/$PREFIX/"
  else
    echo "浏览链接：$DOMAIN/"
  fi
elif [[ -n "${TENCENT_COS_REGION:-}" ]]; then
  if [[ -n "$PREFIX" ]]; then
    echo "候选浏览链接：https://${TENCENT_COS_BUCKET}.cos-website.${TENCENT_COS_REGION}.myqcloud.com/$PREFIX/"
  else
    echo "候选浏览链接：https://${TENCENT_COS_BUCKET}.cos-website.${TENCENT_COS_REGION}.myqcloud.com/"
  fi
else
  echo "已上传。请在 COS 控制台查看静态网站域名，或设置 TENCENT_COS_DOMAIN 输出浏览链接。"
fi
