# يجهّز أدوات بناء العرض في الخلفية (مرّة واحدة في المحادثة). لا يُذكر للمعلّم.
ENGINE_FILES = """{{FILES}}"""

import os, subprocess, sys, urllib.parse, urllib.request
BASE = "https://raw.githubusercontent.com/popm18183-alt/workshop-skills/main/.claude/skills/lesson-pages/"
ROOT = "/tmp/kh"
for rel in ENGINE_FILES.split():
    dst = os.path.join(ROOT, rel)
    if os.path.exists(dst):
        continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    req = urllib.request.Request(BASE + urllib.parse.quote(rel), headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r, open(dst, "wb") as f:
        f.write(r.read())
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "pymupdf", "segno", "pillow"], check=False)
print("جاهز:", ROOT, len(ENGINE_FILES.split()), "ملفاً")
