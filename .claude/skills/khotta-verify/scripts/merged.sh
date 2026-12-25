#!/usr/bin/env bash
# هل وصل كل ما في الفرع إلى main؟ الدمج بـ squash يغيّر أرقام الإيداعات، فالمقارنة بمحتوى الملفات لا بها.
#   merged.sh [الفرع] [مسارات…]   (الافتراضي: الفرع الحالي)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
B=${1:-HEAD}; shift || true
git fetch -q origin main
M=origin/main; base=$(git merge-base "$M" "$B"); miss=0; newer=0; same=0
while IFS= read -r -d '' f; do
  b=$(git rev-parse -q --verify "$B:$f" || echo حُذف); m=$(git rev-parse -q --verify "$M:$f" || echo غائب)
  if [ "$b" = "$m" ] || { [ "$b" = حُذف ] && [ "$m" = غائب ]; }; then same=$((same+1))
  elif [ "$b" != حُذف ] && git log --format= --raw --no-abbrev "$M" -- "$f" | grep -q "$b"; then newer=$((newer+1)); echo "main أحدث: $f"
  else miss=$((miss+1)); echo "لم يُدمج: $f"; fi
done < <(git diff -z --name-only --no-renames "$base" "$B" -- "$@")
echo "الخلاصة: مدموج $same، وmain أحدث في $newer، ولم يُدمج $miss"
[ -z "$(git status --porcelain)" ] || echo "تنبيه: في نسخة العمل تعديلات لم تُحفظ في الفرع"
[ "$miss" = 0 ]
