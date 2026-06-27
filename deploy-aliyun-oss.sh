#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIST_DIR="$ROOT_DIR/.aliyun-dist"

if ! command -v ossutil >/dev/null 2>&1; then
  echo "缺少 ossutil。请先安装并配置阿里云 OSS 上传工具。"
  exit 1
fi

if [[ -z "${ALIYUN_OSS_BUCKET:-}" ]]; then
  echo "缺少 ALIYUN_OSS_BUCKET，例如：export ALIYUN_OSS_BUCKET=v8-editor-demo"
  exit 1
fi

PREFIX="${ALIYUN_OSS_PREFIX:-}"
TARGET="oss://${ALIYUN_OSS_BUCKET}"
if [[ -n "$PREFIX" ]]; then
  PREFIX="${PREFIX#/}"
  PREFIX="${PREFIX%/}"
  TARGET="$TARGET/$PREFIX"
fi

rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"
cp "$ROOT_DIR/index.html" "$DIST_DIR/index.html"
cp "$ROOT_DIR/styles.css" "$DIST_DIR/styles.css"
cp "$ROOT_DIR/app.js" "$DIST_DIR/app.js"

ossutil cp -r "$DIST_DIR/" "$TARGET/" --update --force

cat <<EOF
已上传到：$TARGET/

如果这是新的 OSS Bucket，请在阿里云控制台开启：
1. 静态网站托管
2. 默认首页 index.html
3. 公共读或绑定 CDN/自定义域名后的访问策略
EOF
