#!/bin/sh
# Build bản web chỉ có phần câu hỏi ôn tập vào dist/ (dùng cho Cloudflare Pages).
# Không copy video hay dữ liệu crawler.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
OUT_DIR="$ROOT_DIR/dist"

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR/data/questions"

cp "$ROOT_DIR/app.js" "$ROOT_DIR/styles.css" "$OUT_DIR/"
cp "$ROOT_DIR"/data/questions/*.js "$OUT_DIR/data/questions/"

# Bật chế độ chỉ có câu hỏi, bỏ script dữ liệu video, sửa chữ chú thích ở footer.
sed \
  -e 's|<html lang="vi">|<html lang="vi" data-mode="questions">|' \
  -e '\|<script src="data/videos-data.js"|d' \
  -e 's|<footer class="site-footer">.*</footer>|<footer class="site-footer"><p>Câu hỏi: Enter đánh dấu đã làm · Space xem đáp án · ← → chuyển câu</p></footer>|' \
  "$ROOT_DIR/index.html" > "$OUT_DIR/index.html"

grep -q 'data-mode="questions"' "$OUT_DIR/index.html" || { echo "Lỗi: không gắn được data-mode vào index.html" >&2; exit 1; }

echo "Đã build vào $OUT_DIR ($(du -sh "$OUT_DIR" | cut -f1))"
