import subprocess,time,json
from playwright.sync_api import sync_playwright
R='/home/claude/trabajo/iasynplataform'; srv=subprocess.Popen(['python3','-m','http.server','8821','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.8)
res=[]
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H in [(320,568),(360,640),(390,844),(414,896),(768,1024),(1024,768),(1280,720),(1366,768),(1920,1080)]:
   for modo in ['normal','noche+grande']:
    pg=b.new_page(viewport={'width':W,'height':H}); E=[]; pg.on('pageerror',lambda e:E.append(str(e)))
    pg.goto('http://localhost:8821/asistente/?ahora'); pg.wait_for_timeout(1800)
    if modo!='normal':
      for t in ['modo noche','letra grande']: pg.fill('#entrada',t); pg.press('#entrada','Enter'); pg.wait_for_timeout(400)
    for t in ['qué puedes hacer','qué tengo esta semana','mis cosas']: pg.fill('#entrada',t); pg.press('#entrada','Enter'); pg.wait_for_timeout(700)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    o=pg.evaluate("""(()=>{var W=innerWidth,bad=[];document.querySelectorAll('body *').forEach(function(e){var r=e.getBoundingClientRect();if(r.width>0&&r.right>W+2&&getComputedStyle(e).position!=='fixed'){var p=e.parentElement,clip=false;while(p){var s=getComputedStyle(p);if(/(auto|scroll|hidden)/.test(s.overflowX)){clip=true;break}p=p.parentElement}if(!clip)bad.push(e.tagName+'.'+(e.className||'').toString().slice(0,20)+' '+Math.round(r.right))}});
      var tiny=[...document.querySelectorAll('button,a')].filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<28)&&e.offsetParent}).length;
      var cs=[...document.querySelectorAll('#chat *')].filter(e=>e.children.length===0&&e.textContent.trim()).map(e=>parseFloat(getComputedStyle(e).fontSize));
      return {docW:document.documentElement.scrollWidth,bad:bad.slice(0,4),tiny:tiny,minFont:Math.min.apply(null,cs)}})()""")
    if modo=='normal' and W in (390,1366): pg.screenshot(path='an_%d.png'%W)
    res.append((W,modo,o,E[:2])); pg.close()
  # sin internet (service worker)
  ctx=b.new_context(); pg=ctx.new_page(); pg.goto('http://localhost:8821/asistente/?ahora'); pg.wait_for_timeout(3000); pg.reload(); pg.wait_for_timeout(2000)
  ctx.set_offline(True); 
  try: pg.reload(); pg.wait_for_timeout(2000); res.append(('offline',pg.inner_text('body')[:80].replace('\n',' ')))
  except Exception as e: res.append(('offline-ERROR',str(e)[:100]))
  b.close()
finally: srv.kill()
for r in res: print(r)
