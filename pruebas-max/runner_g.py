# GUARDIÁN Max · azar fijo (Math.random con semilla) para comparar exacto · Uso: python3 runner.py <raiz_repo> <frases.json> <salida.json> [modo=prueba|muestra] [ancho=390]
import sys, json, subprocess, time, re, datetime, random
from playwright.sync_api import sync_playwright
RAIZ, FR, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
MODO = sys.argv[4] if len(sys.argv) > 4 else 'prueba'; ANCHO = int(sys.argv[5]) if len(sys.argv) > 5 else 390
PORT = 8700 + random.randint(0, 250)
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', RAIZ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
F = json.load(open(FR, encoding='utf-8'))
import os
ahora = datetime.datetime(*map(int, os.environ.get('FECHA', '2026-12-07').split('-')), int(os.environ.get("HH", "15")), int(os.environ.get("MM", "0")), 0)
SEMILLA = {"v": 1, "cfg": {"asis": "Max", "nombre": "Carlos", "levanta": "06:00", "entra": "08:00", "sale": "17:00", "color": "#1f2a44", "voz": "no", "creado": int(ahora.timestamp() * 1000) - 86400000, "whatsapp": ""},
           "rec": [], "notas": [], "avisados": {}, "stats": {"avisos": 0, "creados": 0}, "entrevista": "no", "uso": "trabajo"}
res = []; errs = []; fallas = 0
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': ANCHO, 'height': 800})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.clock.install(time=ahora)
    pg.add_init_script("(function(){var s=12345;Math.random=function(){s=(s*1103515245+12345)%2147483648;return s/2147483648;};})();")
    pg.add_init_script("try{speechSynthesis.speak=function(){};}catch(e){}")
    import os
    if os.environ.get('PAIS'): pg.add_init_script("localStorage.setItem('asis_pais','%s')" % os.environ['PAIS'])
    if MODO == 'prueba':
      pg.add_init_script("if(!localStorage.getItem('sem_ok')){localStorage.setItem('iasyn_asistente_prueba_v1', %s);localStorage.setItem('asis_hablar_v1','1');localStorage.setItem('sem_ok','1');}" % json.dumps(json.dumps(SEMILLA)))
      pg.goto('http://localhost:%d/asistente/' % PORT)
    else:
      pg.goto('http://localhost:%d/asistente/?ahora' % PORT)
    pg.wait_for_timeout(2500)
    pg.evaluate("document.querySelectorAll('.hoja,.modal,[role=dialog]').forEach(function(x){if(!x.hidden&&x.id!=='app')x.hidden=true})")
    for it in F:
      f, si, no = it[0], (it[1] if len(it) > 1 else None), (it[2] if len(it) > 2 else None)
      pg.evaluate("document.querySelectorAll('#chat .globo').forEach(function(x){x.dataset.v='1'})")
      pg.fill('#entrada', f); pg.press('#entrada', 'Enter'); pg.wait_for_timeout(260)
      r = pg.evaluate("Array.prototype.map.call(document.querySelectorAll('#chat .globo:not([data-v])'),function(x){return x.innerText.replace(/\\n/g,' | ')}).join(' || ')") or '(sin respuesta)'
      ok = True
      if si and not re.search(si, r): ok = False
      if no and re.search(no, r): ok = False
      if not ok: fallas += 1
      res.append({'f': f, 'r': r, 'ok': ok})
    ancho = pg.evaluate("document.documentElement.scrollWidth")
    b.close()
finally: srv.kill()
json.dump({'res': res, 'errs': errs, 'fallas': fallas, 'desborde': ancho > ANCHO}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('frases', len(res), '· fallas', fallas, '· errores JS', len(errs), '· desborde', ancho > ANCHO)
for x in res:
  if not x['ok']: print('  ✗', x['f'], '→', x['r'][:160])
for e in errs[:5]: print('  JS:', e[:200])
