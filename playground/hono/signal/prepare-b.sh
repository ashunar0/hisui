#!/bin/sh
# asahi の実験ブランチ experiment/jsx-signal-additive を一時フォルダに取り出してビルドし、node_modules/hono-b から読めるようにする。
# 取り出し元のリポジトリは変更しない。HONO_REPO で場所を変えられる
set -eu
cd "$(dirname "$0")/.."
repo="${HONO_REPO:-$HOME/dev/hono/hono-jsx-run-once}"
out="$(mktemp -d)/hono-b"
mkdir -p "$out"
git -C "$repo" archive 7c3b89a2 | tar x -C "$out"
(cd "$out" && pnpm install --frozen-lockfile --ignore-scripts && pnpm build)
ln -sfn "$out" node_modules/hono-b
echo "node_modules/hono-b -> $out"
