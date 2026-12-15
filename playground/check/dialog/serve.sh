#!/bin/sh
# 使い方: sh dialog/serve.sh <ポート> <src のフォルダ>
# 変更前の src は git worktree か git archive で取り出し、その隣に node_modules を置く（リンクでよい）
set -eu
PORT="$1"
SRC="$(cd "$2" && pwd)"
export PORT SRC NODE_ENV=development
cd "$(dirname "$0")"
vite=../../../node_modules/.bin/vite
"$vite" build --config vite.config.mjs --mode development
exec "$vite" preview --config vite.config.mjs
