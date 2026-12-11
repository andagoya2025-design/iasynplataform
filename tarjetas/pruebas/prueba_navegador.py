import json, threading, http.server, socketserver, functools, re
from playwright.sync_api import sync_playwright
SITE='/home/claude/iasynplataform'; NEW=SITE+'/tarjetas'
B=json.load(open(NEW+'/pruebas/preguntas.json',encoding='utf-8'))
RELOJ=open('/home/claude/sim/correr.py',encoding='utf-8').read().split('RELOJ = """')[1].split('"""')[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE)); port=s.server_address[1]
threading.Thread(target=s.serve_forever,daemon=True).start()
errs=[]; out={}
UA_IG='Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 320.0.0.12.108'
UA_WA_AND='Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UP1A) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0 Mobile Safari/537.36 FB_IAB/FB4A;FBAV/450.0'
dato=dict(B['tarjetas']['dental']); dato['id']='sonrisa'
resp={'ok':True,'id':'sonrisa','plan':'elite','estado':'activa','datos':dato}
def ruta_script(r):
    u=r.request.url
    if 'script.google.com' in u: r.fulfill(body=json.dumps(resp),content_type='application/json',headers={'access-control-allow-origin':'*'})
    elif u.startswith('http://127.0.0.1'): r.continue_()
    else: r.abort()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    # 1) enlace corto /t/sonrisa (Cloudflare lo reescribe a /tarjetas/t/ y deja la URL)
    ctx=br.new_context(viewport={'width':390,'height':800},timezone_id='America/Guayaquil',service_workers='block'); pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    html=open(NEW+'/t/index.html',encoding='utf-8').read()
    def r2(r):
        u=r.request.url
        if re.search(r':\d+/t/sonrisa$',u): r.fulfill(body=html,content_type='text/html')
        else: ruta_script(r)
    pg.route('**/*',r2); pg.add_init_script(RELOJ)
    pg.goto(f'http://127.0.0.1:{port}/t/sonrisa'); pg.wait_for_timeout(2500)
    out['corto_url']=pg.url; out['corto_titulo']=pg.title(); out['corto_voz']=pg.evaluate("!!document.getElementById('orbe')||!!document.querySelector('.tv')")
    pg.screenshot(path='/home/claude/sim/final/corto.png'); 
    out['corto_nombre']=pg.evaluate("document.body.innerText.includes('Clínica Dental Sonrisa')")
    # ?id= sigue funcionando
    pg.goto(f'http://127.0.0.1:{port}/tarjetas/t/?id=sonrisa'); pg.wait_for_timeout(2000); out['id_ok']=pg.evaluate("document.body.innerText.includes('Clínica Dental Sonrisa')")
    ctx.close()
    # 2) github.io -> iasyndigital.fyi
    ctx=br.new_context(); pg=ctx.new_page(); vistos=[]
    def gh(r):
        u=r.request.url
        if 'iasyndigital.fyi' in u: vistos.append(u); r.abort()
        elif 'github.io' in u: r.fulfill(body=open(NEW+'/crear/index.html',encoding='utf-8').read(),content_type='text/html')
        else: r.abort()
    pg.route('**/*',gh)
    for u in ['https://andagoya2025-design.github.io/iasynplataform/tarjetas/crear/?plan=pro&d=voz#x','https://andagoya2025-design.github.io/tarjetas/t/?id=sonrisa']:
        vistos.clear()
        try: pg.goto(u,wait_until='commit',timeout=8000)
        except Exception as e: pass
        pg.wait_for_timeout(800); out['gh '+u[-40:]]=list(vistos)[:1]
    ctx.close()
    # 3) aviso navegador integrado
    for nombre,ua in (('instagram_iphone',UA_IG),('facebook_android',UA_WA_AND),('normal',None)):
        kw=dict(viewport={'width':390,'height':800},reduced_motion='reduce',service_workers='block',timezone_id='America/Guayaquil')
        if ua: kw['user_agent']=ua
        ctx=br.new_context(**kw); pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',r2); pg.add_init_script(RELOJ)
        pg.goto(f'http://127.0.0.1:{port}/tarjetas/t/?id=sonrisa'); pg.wait_for_timeout(2000)
        antes=pg.evaluate("document.body.innerText.includes('navegador')")
        try:
            el=pg.query_selector('#bEsc,.b.esc,#bMic,#orbe'); el.click(); pg.wait_for_timeout(700)
        except Exception as e: out[nombre+'_click']=str(e)[:80]
        txt=pg.evaluate("(()=>{const e=[...document.querySelectorAll('*')].find(x=>/Copiar enlace/.test(x.textContent)&&x.children.length<8);return e?e.innerText:''})()")
        href=pg.evaluate("(()=>{const a=document.querySelector('a[href^=\"intent:\"]');return a?a.href.slice(0,90):''})()")
        out['aviso_'+nombre]={'antes_del_toque':antes,'texto':txt[:160],'intent':href}
        pg.screenshot(path=f'/home/claude/sim/final/aviso_{nombre}.png'); ctx.close()
    # 4) conversaciones de ejemplo
    ctx=br.new_context(viewport={'width':390,'height':800},reduced_motion='reduce',service_workers='block',timezone_id='America/Guayaquil'); pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',r2); pg.add_init_script(RELOJ); pg.goto(f'http://127.0.0.1:{port}/tarjetas/t/?id=sonrisa'); pg.wait_for_timeout(2000)
    for q in ['Buenas tardes','abren el sabado?','cuanto cuesta la limpieza','quiero ese','como llego','hay parqueo','gracias']:
        r=pg.evaluate("q=>{const r=window.__tarjetaVoz.resp(q);return r&&{id:r.id,t:r.t}}",q); out.setdefault('conv',[]).append((q,(r or {}).get('t','')[:110]))
    ctx.close(); br.close()
for k,v in out.items(): print(k,':',v)
print('errores JS',errs)
