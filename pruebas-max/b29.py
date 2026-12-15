import subprocess,time,datetime,json
from playwright.sync_api import sync_playwright
R='/home/claude/trabajo/iasynplataform'; srv=subprocess.Popen(['python3','-m','http.server','8810','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.8)
def iso(h,m): return datetime.datetime(2026,12,15,h,m).astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:00.000Z')
J=["Pero ¿cómo te voy a decir enséñate","No tengo que pagar de luz","O sea, no entiendo cuándo tengo que pagar la luz","No, yo te estoy preguntando que cuándo tengo que pagar la luz","O sea, te estoy preguntando cuándo tengo que pagar la luz"]
rec=[{"id":"j%d"%i,"texto":t,"cuando":iso(9,58),"rep":None,"hecho":False,"creado":1} for i,t in enumerate(J)]+[{"id":"ok1","texto":"Reunión con el contador","cuando":iso(10,30),"rep":None,"hecho":False,"creado":1}]
SEM={"v":1,"cfg":{"asis":"Max","nombre":"Anibal","levanta":"06:00","entra":"08:00","sale":"17:00","color":"#1f2a44","voz":"no","creado":int(datetime.datetime(2026,12,14).timestamp()*1000),"whatsapp":""},"rec":rec,"notas":[],"avisados":{},"stats":{"avisos":0,"creados":0},"entrevista":"no"}
try:
 with sync_playwright() as p:
  b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':760}); E=[]; H=[]; pg.on('pageerror',lambda e:E.append(str(e)))
  pg.expose_function('logH', lambda t: H.append(t)); pg.add_init_script("speechSynthesis.speak=function(u){window.logH(u.text)};")
  pg.clock.install(time=datetime.datetime(2026,12,15,9,50))
  pg.add_init_script("if(!localStorage.getItem('s')){localStorage.setItem('iasyn_asistente_prueba_v1',%s);localStorage.setItem('asis_hablar_v1','1');localStorage.setItem('s','1')}"%json.dumps(json.dumps(SEM)))
  pg.goto('http://localhost:8810/asistente/'); pg.wait_for_timeout(1500); pg.clock.run_for(6000); pg.wait_for_timeout(500)
  print(pg.inner_text('#chat')[:700]); print('---')
  def di(t): n0=len(pg.inner_text('#chat')); pg.fill('#entrada',t); pg.press('#entrada','Enter'); pg.wait_for_timeout(700); print('»',t,'→',pg.inner_text('#chat')[n0:].strip().replace('\n',' / ')[:230])
  for t in ['hola hola','hola hola','qué tengo hoy','qué chucha es eso']: di(t)
  pg.click('#menuBtn'); pg.wait_for_timeout(200); print('menú abierto:', not pg.evaluate("document.getElementById('menu').hidden"), '· botón volver:', pg.locator('#menu .menuVolver').count())
  pg.click('#menu .menuVolver'); pg.wait_for_timeout(200); print('cerró con Volver:', pg.evaluate("document.getElementById('menu').hidden"))
  pg.click('#menuBtn'); pg.wait_for_timeout(200); pg.mouse.click(200,400); pg.wait_for_timeout(200); print('cerró tocando fuera:', pg.evaluate("document.getElementById('menu').hidden"))
  pg.click('#menuBtn'); pg.wait_for_timeout(200); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); print('cerró con Esc:', pg.evaluate("document.getElementById('menu').hidden"))
  pg.reload(); pg.wait_for_timeout(1500); pg.clock.run_for(5000); print('2.ª apertura:', pg.inner_text('#chat')[:200].replace('\n',' / '))
  print('voz 1.ª:', [h for h in H if 'automático' in h][:1]); print('errores',E); b.close()
finally: srv.kill()
