# Tornsidan med före och efter ur tools/out/omritning → kontrolltorn/app/rapporter/bramblegate-guild-omritning/
#   python tools/omritning-sida.py "<läget, en mening>"
import os, sys, glob
from PIL import Image
SRC = 'tools/out/omritning'; UT = 'D:/GamesProjects/kontrolltorn/app/rapporter/bramblegate-guild-omritning'
LAGE = sys.argv[1] if len(sys.argv) > 1 else ''
DEL = [('salen', 'Gillesalen', 'Stenväggar, plankgolv, tavla, brasa och dörr i nya material. Knappraden och listorna är också nya.', [('salen', 'Salen'), ('salen-hemma', 'En grupp är hemma'), ('salen-lyktfest', 'Frostlyktefesten'), ('salen-varfest', 'Vårfesten')]),
 ('kartor', 'Kartorna', 'Hemlandet och Frostfjällen är målade från grunden.', [('karta', 'Hemlandet'), ('karta-frost', 'Frostfjällen')]),
 ('strider', 'Striderna', 'Fem landskap i flera lager och femton nya monster.', [('strid-vale', 'Björnbärsdalen'), ('strid-vale-ut', 'På väg ut'), ('strid-mist', 'Dimskogen, troll'), ('strid-mist-spoken', 'Dimskogen, spöken'), ('strid-salt', 'Saltkusten'), ('strid-ash', 'Askbergen'), ('strid-ash-eld', 'Askbergen, lavagolem'), ('strid-frost', 'Frostfjällen'), ('strid-hem', 'Hemma med kistan')]),
 ('skarmar', 'Skärmarna', 'Ny träram, nya knappar, plankväggar och porträtt.', [('hjaltar', 'Hjältarna'), ('butik', 'Butiken'), ('vanner', 'Vänner')]),
 ('rutor', 'Rutorna', 'Alla rutor har träram med mässingshörn och tygband.', [('ruta-uppdrag', 'Uppdraget'), ('ruta-kistan', 'Kistan'), ('ruta-hjalte', 'Hjälten'), ('ruta-odjur', 'Veckans odjur'), ('ruta-varva', 'Värva'), ('ruta-bygg', 'Uppgraderingar'), ('ruta-logg', 'Loggen'), ('ruta-gava', 'Dagens gåva'), ('ruta-dagens', 'Dagens uppgifter'), ('ruta-kuriosa', 'Kuriosahyllan'), ('ruta-utseende', 'Utseende'), ('ruta-prestationer', 'Prestationer'), ('ruta-fest', 'Festen'), ('ruta-festpass', 'Festpasset'), ('ruta-omrade', 'Området'), ('ruta-mer', 'Mer'), ('ruta-sprak', 'Språk'), ('ruta-guide', 'Så spelar du'), ('ruta-smedja', 'Smedjan')]),
 ('ark', 'Figurer och ikoner', 'Alla figurer, monster, ikoner och saker för sig.', [('ark-hjaltar', 'Hjältarna'), ('ark-smafigurer', 'Små figurer'), ('ark-monster', 'Monstren'), ('ark-monster-omraden', 'Monstren per område'), ('ark-ikoner', 'Ikonerna'), ('ark-saker', 'Sakerna')])]
os.makedirs(UT + '/b', exist_ok=True)
antal = 0; ut = []; saknas = []
def spara(im, namn): im.convert('RGB').save(f'{UT}/b/{namn}.jpg', quality=88)
for did, rub, txt, vyer in DEL:
    par = []
    for v, namn in vyer:
        f, e = f'{SRC}/{v}-fore.png', f'{SRC}/{v}-efter.png'
        if not (os.path.exists(f) and os.path.exists(e)): saknas.append(v); continue
        spara(Image.open(f), v + '-fore'); spara(Image.open(e), v + '-efter'); antal += 1
        par.append(f'<div class="par"><h3>{namn}</h3><figure><img loading="lazy" src="b/{v}-fore.jpg" alt="{namn} före"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{v}-efter.jpg" alt="{namn} efter"><figcaption class="e">Efter</figcaption></figure></div>')
    ut.append(f'<section id="{did}"><h2>{rub}</h2><p class="t">{txt}</p><div class="rutnat">{"".join(par)}</div></section>')
# ikonen, startbilden och Game Center: före ur tools/out/fore-src (master), efter ur arbetsmappen
F = 'tools/out/fore-src/'
def finns(p): return p if os.path.exists(p) else None
ik = []
for p, namn, n in [('assets/ui/appicon.png', 'Appikonen', 'appikon'), ('assets/ui/splash.png', 'Startbilden', 'start')]:
    if finns(F + p):
        for s, q in (('fore', F + p), ('efter', p)): spara(Image.open(q).resize((512, 512), Image.LANCZOS), f'{n}-{s}')
        ik.append(f'<div class="par kv"><h3>{namn}</h3><figure><img src="b/{n}-fore.jpg" alt="före"><figcaption>Före</figcaption></figure><figure><img src="b/{n}-efter.jpg" alt="efter"><figcaption class="e">Efter</figcaption></figure></div>')
def ark(rot, namn):
    g = sorted(glob.glob(rot + 'app/store/gamecenter/*.png'))
    if not g: return False
    o = Image.new('RGB', (4 * 200, 4 * 200))
    for i, f in enumerate(g[:16]): o.paste(Image.open(f).convert('RGB').resize((200, 200), Image.LANCZOS), ((i % 4) * 200, (i // 4) * 200))
    spara(o, namn); return True
if ark(F, 'gc-fore') and ark('', 'gc-efter'): ik.append('<div class="par kv"><h3>Game Center</h3><figure><img src="b/gc-fore.jpg" alt="före"><figcaption>Före</figcaption></figure><figure><img src="b/gc-efter.jpg" alt="efter"><figcaption class="e">Efter</figcaption></figure></div>')
butik = sorted(glob.glob('app/store/skarmbilder/sv/iphone69-*.png'))
bt = ''
for i, f in enumerate(butik): im = Image.open(f); spara(im.resize((440, 956), Image.LANCZOS), f'butik-{i+1}'); bt += f'<figure><img loading="lazy" src="b/butik-{i+1}.jpg" alt="App Store-bild {i+1}"></figure>'
ut.append(f'<section id="butik"><h2>Ikonen och App Store</h2><p class="t">Nya bilder på 15 språk. Här är de svenska.</p><div class="rutnat">{"".join(ik)}</div><div class="rad">{bt}</div></section>')
nav = ' '.join(f'<a href="#{d[0]}">{d[1]}</a>' for d in DEL) + ' <a href="#butik">Ikonen och App Store</a>'
css = '''body{margin:0;background:#2a1d2e;color:#fff8ec;font:16px/1.5 system-ui,sans-serif}header{background:#56321e;padding:18px 20px;border-bottom:3px solid #f6d050}h1{margin:0 0 4px;font-size:22px}header p{margin:0;color:#f2e0b8}
nav{position:sticky;top:0;background:#2a1d2eee;padding:10px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #54405a}nav a{color:#f6d050;text-decoration:none;margin-right:14px;font-size:15px;display:inline-block;padding:8px 0}
main{max-width:1500px;margin:0 auto;padding:12px}section{margin:0 0 30px;scroll-margin-top:60px}h2{font-size:20px;margin:0;border-bottom:2px solid #7c4a2a;padding-bottom:4px}.t{color:#e0c890;margin:6px 0 10px}
.rutnat{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr));gap:12px}.par{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#3c2a3e;padding:10px;border-radius:12px;align-content:start}.par h3{grid-column:1/-1;margin:0;font-size:15px}figure{margin:0}img{width:100%;height:auto;border-radius:8px;display:block}figcaption{font-size:13px;color:#c8a468}figcaption.e{color:#a8d65a}
.rad{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px}'''
html = f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hero Guild Manager – omritningen, före och efter</title><style>{css}</style></head><body><header><h1>Hero Guild Manager – omritningen</h1><p>{antal} vyer, före till vänster och efter till höger. {LAGE}</p></header><nav>{nav}</nav><main>{"".join(ut)}</main></body></html>'
open(UT + '/index.html', 'w', encoding='utf8').write(html)
print(antal, 'vyer, saknas:', saknas or 'inga', len(ik), 'ikonpar', len(butik), 'butiksbilder')
