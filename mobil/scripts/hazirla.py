"""Web uygulamasını (../esma-zikir) telefon uygulaması için www/ klasörüne hazırlar.
Kullanım: python3 scripts/hazirla.py   (sonra: npx cap sync)"""
import os, re, shutil, sys
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(KOK, '..', 'esma-zikir')
OUT = os.path.join(KOK, 'www')

shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(WEB, OUT, ignore=shutil.ignore_patterns('sw.js', 'manifest.webmanifest', '.*'))
shutil.copytree(os.path.join(KOK, 'kaynak', 'fonts'), os.path.join(OUT, 'fonts'))
shutil.copy(os.path.join(KOK, 'kaynak', 'native.js'), OUT)

p = os.path.join(OUT, 'index.html')
s = open(p, encoding='utf8').read()
def rep(old, new, regex=False):
    global s
    n = len(re.findall(old, s, re.S)) if regex else s.count(old)
    if n == 0: sys.exit('Bulunamadı: ' + old[:60])
    s = re.sub(old, new, s, flags=re.S) if regex else s.replace(old, new)

# 1) Yazı tipleri uygulamanın içine gömülü (internetsiz de çalışır)
rep(r'<link rel="preconnect"[^>]*>\s*', '', True)
rep(r'<link href="https://fonts\.googleapis\.com[^>]*>', '<link rel="stylesheet" href="fonts/fonts.css">', True)
# 2) PWA'ya özel parçalar çıkar
rep('<link rel="manifest" href="manifest.webmanifest">', '')
rep(r'<script>if\(\'serviceWorker\' in navigator[^<]*</script>\s*', '', True)
# 3) "Premium · Yakında" kartı mağaza sürümünde yok (Apple "yakında" özellikleri reddedebiliyor)
rep(r'<div class="card mt" style="text-align:center;border-color:rgba\(201,160,74,\.55\)">.*?İlk duyan sen ol</a></div>', '', True)
# 4) "Telefonuna ekle" kartı uygulamada gereksiz
rep('</style>', '#install-card{display:none!important}\n</style>')
# 5) Uygulama köprüsü (app.js'ten sonra yüklenir)
rep('</body>', '<script src="native.js"></script>\n</body>')
open(p, 'w', encoding='utf8').write(s)
print('www/ hazır:', len(os.listdir(OUT)), 'öğe')
