import subprocess,time,datetime,json
from playwright.sync_api import sync_playwright
R='/home/claude/trabajo/iasynplataform'; srv=subprocess.Popen(['python3','-m','http.server','8805','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.8)
ID='AKfycbFAKEFAKEFAKEFAKEFAKE123456'; TOK='a'*36
CFG={"asis":"Max","nombre":"Anibal","levanta":"06:00","entra":"08:00","sale":"17:00","color":"#1f2a44","voz":"no","creado":int(datetime.datetime(2026,12,1).timestamp()*1000),"whatsapp":""}
DB={'rec':{}, 'notas':{}}; COLS=['id','texto','cuando','rep','hecho','anulado']   # como el script: solo sus columnas (sin «hasta»)
LOG=[]
def datos(): return {"ok":True,"version":"1.3.0","cfg":CFG,"rec":[v for v in DB['rec'].values() if not v.get('anulado')],"notas":list(DB['notas'].values()),"gastos":[],"listas":[],"personas":[],"mod":{},"ense":[]}
def handle(route, req):
  if 'script.google.com' not in req.url: return route.continue_()
  if req.method=='POST':
    b=json.loads(req.post_data or '{}'); a=b.get('accion')
    if a=='sincronizar':
      for c in b.get('cambios',[]):
        LOG.append((c['t'],c['op'],(c.get('o') or {}).get('texto','')))
        if c['t']=='rec':
          o=c.get('o') or {}
          if c['op']=='guardar': DB['rec'][o['id']]={k:o.get(k) for k in COLS if k in o}
          elif c['op'] in ('borrar','anular'): DB['rec'].pop(o.get('id'),None)
      return route.fulfill(status=200,content_type='application/json',body=json.dumps(datos()))
    return route.fulfill(status=200,content_type='application/json',body=json.dumps(dict(datos(),token=TOK)))
  return route.fulfill(status=200,content_type='application/json',body=json.dumps({"ok":True,"estado":"vigente","color":"verde"}))
D={"v":1,"modo":"drive","s":ID,"token":TOK,"cfg":CFG,"rec":[],"notas":[],"cola":[],"avisados":{},"stats":{"avisos":0,"creados":0},"verServ":"1.3.0"}
try:
 with sync_playwright() as p:
  b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':760}); ctx.route('**/*',handle); pg=ctx.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)))
  pg.clock.install(time=datetime.datetime(2026,12,15,10,0))
  pg.add_init_script("if(!localStorage.getItem('s')){localStorage.setItem('iasyn_asistente_drive_v1',%s);localStorage.setItem('asis_hablar_v1','1');localStorage.setItem('s','1')}"%json.dumps(json.dumps(D)))
  pg.goto('http://localhost:8805/asistente/?s='+ID); pg.wait_for_timeout(2500)
  def di(t): pg.fill('#entrada',t); pg.press('#entrada','Enter'); pg.wait_for_timeout(500); pg.clock.run_for(1500); pg.wait_for_timeout(400)
  for t in ['recuérdame pagar el internet el 20 a las 9','repítelo cada mes','recuérdame la reunión con el banco el viernes a las 10','avísame también un día antes','recuérdame llamar a Pedro mañana a las 5','cámbiale el nombre a llamar a Juan','no, el jueves','recuérdame las vacaciones del 10 al 15 de enero','recuérdame pagar la luz mañana','ya pagué la luz']: di(t)
  pg.clock.run_for(5000); pg.wait_for_timeout(800)
  print('Servidor guardó:'); [print('  ',json.dumps(v,ensure_ascii=False)[:150]) for v in DB['rec'].values()]
  # teléfono nuevo: mismo Drive, sin datos locales
  pg2=ctx.new_page(); pg2.clock.install(time=datetime.datetime(2026,12,15,10,5))
  D2=dict(D); pg2.add_init_script("localStorage.clear();localStorage.setItem('iasyn_asistente_drive_v1',%s);localStorage.setItem('asis_hablar_v1','1')"%json.dumps(json.dumps(D2)))
  pg2.goto('http://localhost:8805/asistente/?s='+ID); pg2.wait_for_timeout(3000)
  for q in ['qué tengo el 12 de enero','qué tengo el 20 de enero','qué tengo el jueves','qué tengo mañana']:
    pg2.evaluate("t=>window.__asis.procesar(t)",q); pg2.wait_for_timeout(300)
    print('2.º teléfono »',q,'→',pg2.inner_text('#chat').split('\n')[-12:][:6])
  print('errores',E); b.close()
finally: srv.kill()
