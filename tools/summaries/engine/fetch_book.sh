#!/bin/bash
# تنزيل صور صفحات كتابٍ من مكتبة المنصّة: fetch_book.sh <manual-id> <مجلد_الخرج>
# مثال: fetch_book.sh manual-a488f14ea2 /tmp/.../book   (كتاب الطالب كيمياء ٩ ف١؛ و-ab كتاب النشاط)
R=https://files.khotati.com/library-files/books/$1; mkdir -p "$2"; cd "$2" || exit 1
for p in $(seq 1 400); do c=$(curl -s -o p$p.jpg -w "%{http_code}" $R/p$p.jpg); [ "$c" != 200 ] && { rm -f p$p.jpg; echo "pages: $((p-1))"; break; }; done
