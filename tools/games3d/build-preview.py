import subprocess,base64,re
subprocess.run('npx esbuild game.js --bundle --minify --format=iife --outfile=g.js --log-level=error --charset=utf8',shell=True,check=True)
h=open('../ركلات-الترجيح.html',encoding='utf-8').read();f=lambda n:base64.b64encode(open(f'../balloon/{n}.woff2','rb').read()).decode()
ff=''.join("@font-face{font-family:'Baloo Bhaijaan 2';font-weight:400 800;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(f(n),u) for n,u in(('arabic','U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC'),('latin','U+0000-00FF,U+2000-200B,U+2212')))
h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>','',h).replace('<style>','<style>'+ff,1)
h=h.replace(".closest('.gm-intro')",".closest(gmQ.hush?'.gm-intro':'.gm-intro,.gm-q-free')")
assert 'GM_RUN="gmRunQuiz"' in h;h=h.replace('GM_RUN="gmRunQuiz"','GM_RUN="gmRunPenalty"')
h=h.replace('</body></html>','<script>'+open('g.js',encoding='utf-8').read().replace('</script','<\\/script')+'</script><script>(function(){var old=gmRunPenalty;gmRunPenalty=function(q){try{if(gmRunPenalty3D(q))return}catch(e){console.error(e)}old(q)};window.gmRunPenalty=gmRunPenalty})();</script></body></html>')
open('../ركلات-٣D.html','w',encoding='utf-8').write(h);print(len(h)//1024,'ك')
