import json, threading, http.server, socketserver, functools, sys, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
NEW='/home/claude/iasynplataform/tarjetas'; OLD='/home/claude/sim/old_tarjetas'
B=json.load(open(NEW+'/pruebas/preguntas.json',encoding='utf-8'))
RELOJ=B and open('/home/claude/sim/correr.py',encoding='utf-8').read().split('RELOJ = """')[1].split('"""')[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def serve(root):
    h=functools.partial(Q,directory=root); s=socketserver.TCPServer(('127.0.0.1',0),h); threading.Thread(target=s.serve_forever,daemon=True).start(); return s.server_address[1], s
pn,sn=serve(NEW); po,so=serve(OLD)
errs=[]
def doc(d, voz):
    j=json.dumps(d,ensure_ascii=False).replace('<','\\u003c')
    if voz:
        return f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.DATOS={j};</script><link rel="stylesheet" href="../assets/tarjeta-voz.css?v=1.0.5"><style>.tv{{padding-bottom:100px}}</style></head><body><script src="../assets/asis-motor.js?v=1.0.1"></script><script src="../assets/asis-voz.js?v=1.2.6"></script>{{MENTE}}<script src="../assets/tarjeta-voz.js"></script></body></html>'
    return f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.DATOS={j};</script><link rel="stylesheet" href="../assets/tarjeta.css"><style>.tc{{padding-bottom:100px}}</style></head><body><script src="../assets/tarjeta.js"></script></body></html>'
def abrir(br,port,d,voz,w,nuevo,ruta='/crear/_vr.html'):
    ctx=br.new_context(timezone_id='America/Guayaquil',locale='es-EC',viewport={'width':w,'height':900},reduced_motion='reduce',service_workers='block')
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    h=doc(d,voz).replace('{MENTE}','<script src="../assets/tarjeta-mente.js"></script>' if nuevo else '')
    pg.route('**/*',lambda r: r.fulfill(body=h,content_type='text/html') if r.request.url.endswith('/_vr.html') else (r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort()))
    pg.add_init_script(RELOJ); pg.goto(f'http://127.0.0.1:{port}{ruta}',wait_until='load'); pg.wait_for_timeout(1200)
    return ctx,pg
base=dict(B['tarjetas']['dental']); 
res=[]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    disenos=['ejecutiva','elegante','minimal','portada','vibrante','voz']
    for dis in disenos:
        for plan in (['elite'] if dis=='voz' else ['basica','pro']):
            for w in [320,390,768,1280]:
                d=dict(base); d['diseno']=dis; d['plan']=plan
                if plan=='basica': d.pop('servicios',None); d['servicios']=[]
                a,b=[],[]
                for nuevo,port,lst in ((0,po,a),(1,pn,b)):
                    ctx,pg=abrir(br,port,d,dis=='voz',w,nuevo); png=f'/home/claude/sim/final/{dis}_{plan}_{w}_{"n" if nuevo else "v"}.png'
                    pg.screenshot(path=png,full_page=True); lst.append(png); ctx.close()
                ia=Image.open(a[0]).convert('RGB'); ib=Image.open(b[0]).convert('RGB')
                if ia.size!=ib.size: res.append((dis,plan,w,'TAMAÑO',ia.size,ib.size)); continue
                df=ImageChops.difference(ia,ib).getbbox()
                res.append((dis,plan,w,'IGUAL' if df is None else 'DIF '+str(df)))
    for r in res: print(*r)
    print('IGUALES',sum(1 for r in res if r[3]=='IGUAL'),'de',len(res))
    br.close()
print('errores JS',errs)
