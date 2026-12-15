import subprocess,time,json,datetime
from playwright.sync_api import sync_playwright
R='/home/claude/trabajo/iasynplataform'; srv=subprocess.Popen(['python3','-m','http.server','8793','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.8)
ok=[]
def chk(n,c): ok.append(bool(c)); print(('✔' if c else '✗'),n)
SEM={"v":1,"cfg":{"asis":"Max","nombre":"Anibal","levanta":"06:00","entra":"08:00","sale":"17:00","color":"#1f2a44","voz":"no","creado":int(datetime.datetime(2026,12,6).timestamp()*1000),"whatsapp":""},"rec":[],"notas":[],"avisados":{},"stats":{"avisos":0,"creados":3},"entrevista":"no"}
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H in ((320,560),(390,700),(1280,800)):
   pg=b.new_page(viewport={'width':W,'height':H}); E=[]; pg.on('pageerror',lambda e:E.append(str(e)))
   pg.clock.install(time=datetime.datetime(2026,12,7,17,5))
   pg.add_init_script("if(!localStorage.getItem('s')){localStorage.setItem('iasyn_asistente_prueba_v1',%s);localStorage.setItem('asis_hablar_v1','1');localStorage.setItem('s','1')}"%json.dumps(json.dumps(SEM)))
   pg.goto('http://localhost:8793/asistente/'); pg.wait_for_timeout(3500)
   chk(f'{W}: versión arriba', 'v3.2' in pg.inner_text('#tSub'))
   chk(f'{W}: aviso «Max se actualizó a la 2.0»', 'se actualizó a la 3.2' in pg.inner_text('#chat'))
   chk(f'{W}: saludo sin lo que ya pasó', 'Anibal' in pg.inner_text('#chat'))
   pg.click('#menuBtn'); pg.wait_for_timeout(200)
   info=pg.evaluate("(()=>{var m=document.getElementById('menu');var cs=getComputedStyle(m);var r=m.getBoundingClientRect();m.scrollTop=9999;var v=m.querySelector('.menuVer');return {ov:cs.overflowY,bottom:r.bottom,vh:innerHeight,scroll:m.scrollTop,ver:v?v.textContent:''}})()")
   chk(f'{W}: menú cabe en la pantalla y se desliza ({info["ov"]})', info['bottom']<=info['vh']+1 and info['ov'] in ('auto','scroll'))
   chk(f'{W}: versión al final del menú', 'Versión 3.2' in info['ver'])
   pg.evaluate("document.getElementById('nuevaVer').hidden=false")
   r=pg.evaluate("document.getElementById('nuevaVer').getBoundingClientRect().top")
   chk(f'{W}: aviso de versión nueva arriba', r < 80)
   chk(f'{W}: sin desborde', pg.evaluate('document.documentElement.scrollWidth')<=W)
   chk(f'{W}: sin errores JS', not E); pg.close()
  b.close()
finally: srv.kill()
print('TOTAL',sum(ok),'/',len(ok))
