import subprocess,base64,re,sys
# python3 mk2.py <ملف المصدر> <الملف الأساسي> <اسم المحرّك> <الناتج>
src,base,eng,dst=sys.argv[1:5]
subprocess.run(f'npx esbuild {src} --bundle --minify --format=iife --outfile=g-{eng}.js --log-level=error --charset=utf8 --loader:.glb=binary',shell=True,check=True)
h=open(base,encoding='utf-8').read();f=lambda n:base64.b64encode(open(f'../balloon/{n}.woff2','rb').read()).decode()
ff=''.join("@font-face{font-family:'Baloo Bhaijaan 2';font-weight:400 800;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(f(n),u) for n,u in(('arabic','U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC'),('latin','U+0000-00FF,U+2000-200B,U+2212')))
h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>','',h).replace('<style>','<style>'+ff,1)
h=h.replace(".closest('.gm-intro')",".closest(gmQ.hush?'.gm-intro':'.gm-intro,.gm-q-free')").replace('GM_RUN="gmRunQuiz"',f'GM_RUN="{eng}"')
h=h.replace('</body></html>','<script>'+open(f'g-{eng}.js',encoding='utf-8').read().replace('</script','<\\/script')+'</script><script>(function(){var old=%s;%s=function(q){try{if(%s3D(q))return}catch(e){console.error(e)}old(q)};window.%s=%s})();</script></body></html>'%((eng,)*5))
if eng=='gmRunTug':
    old='فريقان، وشاشةٌ واحدة، وحبلٌ في المنتصف! أوّل فريقٍ يضغط الإجابة الصحيحة يشدّ الحبل نحوه — وأربع شدّات تعني الفوز.';assert old in h
    h=h.replace(old,'يختار كل فريق إجابته سرّاً، ثم تُكشفان معاً، والصحيحة تشدّ الحبل. الشدّة المضاعفة بقوّتين، لكنها ترتدّ على من يخطئ.')
h=h.replace('اثنان فقط يجيبان، والبقية يشجّعون بلا صوت','واحد من كل فريق يجيب، والبقية يشجّعون بلا صوت')
if eng=='gmRunRace':
    h=h.replace('سباق الفريقين','سباق الفرق')
    h,k=re.subn('GM_HOWTO="[^"]*"','GM_HOWTO="الإشارة حمراء: نفكّر، ثم يختار كل فريق حرف إجابته سرّاً. والصحيحة تقدّم السيارة خطوة، والنيترو خطوتين، لكنه يؤخّر من يخطئ."',h);assert k==1
open(dst,'w',encoding='utf-8').write(h);print(len(h)//1024,'ك')
