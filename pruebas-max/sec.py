import subprocess,time,json
from playwright.sync_api import sync_playwright
R='/home/claude/trabajo/iasynplataform'; srv=subprocess.Popen(['python3','-m','http.server','8820','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.8)
out={}
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  # 1) XSS
  pg=b.new_page(); D=[]; E=[]; pg.on('dialog',lambda d:(D.append(d.message),d.dismiss())); pg.on('pageerror',lambda e:E.append(str(e)))
  pg.goto('http://localhost:8820/asistente/?ahora'); pg.wait_for_timeout(2000)
  for t in ['recuérdame <img src=x onerror=alert(1)> mañana a las 9','anota que <script>alert(2)</script>','llámame <b onmouseover=alert(3)>Ana</b>','agrega <svg onload=alert(4)> a la lista','gasté 5 en <img src=x onerror=alert(5)>','mis notas','qué tengo mañana','qué me falta comprar','cómo me llamo','enséñate: <img src=x onerror=alert(6)> es <img src=y onerror=alert(7)>']:
    pg.fill('#entrada',t); pg.press('#entrada','Enter'); pg.wait_for_timeout(700)
  out['xss_dialogs']=D; out['xss_errs']=E[:3]; out['img_tags']=pg.evaluate("document.querySelectorAll('#chat img[src=x],#chat svg[onload]').length")
  # 2) almacenamiento bloqueado
  pg2=b.new_page(); E2=[]; pg2.on('pageerror',lambda e:E2.append(str(e)))
  pg2.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('bloqueado')}});")
  pg2.goto('http://localhost:8820/asistente/'); pg2.wait_for_timeout(2000); out['storage_blocked_errs']=E2[:3]; out['storage_blocked_text']=pg2.inner_text('body')[:200]
  # 3) almacenamiento lleno
  pg3=b.new_page(); E3=[]; pg3.on('pageerror',lambda e:E3.append(str(e)))
  pg3.goto('http://localhost:8820/asistente/?ahora'); pg3.wait_for_timeout(1500)
  pg3.evaluate("try{var s='x'.repeat(1024*1024);for(var i=0;i<12;i++)localStorage.setItem('relleno'+i,s)}catch(e){}")
  pg3.goto('http://localhost:8820/asistente/'); pg3.wait_for_timeout(1500)
  out['storage_full_errs']=E3[:3]
  # 4) archivos que no cargan
  pg4=b.new_page(); bad=[]; pg4.on('response',lambda r: bad.append((r.status,r.url)) if r.status>=400 else None)
  pg4.goto('http://localhost:8820/asistente/?ahora'); pg4.wait_for_timeout(2500); out['404']=bad
  b.close()
finally: srv.kill()
print(json.dumps(out,ensure_ascii=False,indent=1))
