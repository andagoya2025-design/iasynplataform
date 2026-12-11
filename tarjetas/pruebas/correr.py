# -*- coding: utf-8 -*-
"""Corredor de la batería de voz. Uso: python3 correr.py RAIZ_TARJETAS ETIQUETA [m=0|1] [salida.json]
RAIZ_TARJETAS = carpeta tarjetas/ (la vieja o la nueva). Sirve la carpeta padre por http y abre pruebas/arnes.html."""
import sys, json, re, threading, http.server, socketserver, os, functools
from playwright.sync_api import sync_playwright
raiz, etiqueta = sys.argv[1], sys.argv[2]
m = sys.argv[3] if len(sys.argv) > 3 else 'm=1'
salida = sys.argv[4] if len(sys.argv) > 4 else '/home/claude/sim/res_%s.json' % etiqueta
base = os.path.join(os.path.dirname(os.path.abspath(raiz)), 'srv_' + etiqueta)
if os.path.islink(base): os.unlink(base)
os.symlink(os.path.abspath(raiz), base)
import atexit; atexit.register(lambda: os.path.islink(base) and os.remove(base))  # no deja el enlace temporal en el repo  # /srv_x -> carpeta; se sirve la carpeta padre de 'tarjetas'
os.makedirs(os.path.join(base, '..'), exist_ok=True)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(os.path.abspath(raiz)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.path.abspath(raiz)))
srv.allow_reuse_address = True
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
B = json.load(open('/home/claude/iasynplataform/tarjetas/pruebas/preguntas.json'))
RELOJ = """(()=>{const R=Date;const f=new R('2026-12-11T10:30:00-05:00').getTime();class D extends R{constructor(...a){if(a.length===0)super(f);else super(...a);}static now(){return f;}}window.Date=D;})();"""
DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
def dia_en(t):
    for i, d in enumerate(DIAS):
        if re.search(r'\b' + d + r'\b', t, re.I) or re.search(r'\b' + d.replace('é', 'e').replace('á', 'a') + r'\b', t, re.I): return i
    if re.search(r'^Mañana', t): return 6
    if re.search(r'^Hoy', t): return 5
    return None
def clasifica(r, card):
    """Para la versión anterior (sin ids): deduce el tema a partir del texto."""
    if r.get('id'): return r['id']
    t = r.get('t', '')
    S = [s[0] for s in (card.get('servicios') or [])]
    def serv():
        for k, s in enumerate(S):
            if s.lower() in t.lower(): return k
        return None
    if t.startswith('¿Te refieres a esto?'): return 'dudas'
    if t.startswith('Esa respuesta no está en mi tarjeta'): return 'nose'
    if t.startswith('Hola, bienvenido') or t.startswith('Hola, soy '): return 'saludo'
    if t.startswith('¡A ti!'): return 'gracias'
    if t.startswith('Somos ') or 'Te puedo contar nuestros servicios' in t or 'Te puedo dar el horario' in t: return 'quien'
    if 'Nuestro horario es' in t or 'no está en mi tarjeta, pero te lo confirman' in t or re.match(r'^(Hoy|Mañana|El \w+) (no )?atendemos', t):
        d = dia_en(t.split(' ')[0] + ' ' + (t.split(' ')[1] if len(t.split(' ')) > 1 else '')) if re.match(r'^(Hoy|Mañana|El \w+) (no )?atendemos', t) else None
        return 'horario' + (':%d' % d if d is not None else '')
    if t.startswith('Estamos en') or t.startswith('Aquí tienes nuestra ubicación') or t.startswith('Atendemos sin local'): return 'ubicacion'
    if t.startswith('Ofrecemos ') or t.startswith('Para conocer todo lo que ofrecemos'): return 'servicios'
    if t.startswith('Los precios dependen'): return 'precio'
    if t.startswith('Perfecto, agendemos'): return 'cita:%s' % serv()
    if t.startswith('Sí, ofrecemos'): return 'servicio:%s' % serv()
    if t.startswith('El precio de') or re.match(r'^[^:]+: .*\.$', t) and serv() is not None: return 'precio:%s' % serv()
    if t.startswith('Nos escribes') or t.startswith('Escríbenos por nuestras redes'): return 'contacto'
    if t.startswith('Claro, toca el botón para llamar') or t.startswith('No tengo un número'): return 'llamar'
    if t.startswith('Con gusto. Te dejo el mensaje listo'): return 'cita'
    if t.startswith('Nuestro correo') or t.startswith('No tengo correo'): return 'correo'
    if t.startswith('Síguenos') or t.startswith('Por ahora nos encuentras'): return 'redes'
    if t.startswith('Toca el botón y guarda'): return 'guardar'
    if t.startswith('Gracias por recomendarnos'): return 'compartir'
    if t.startswith('Gira la tarjeta'): return 'qr'
    return 'otro'
def fam(x): return x.split(':')[0]
def ids(x): return set(fam(p) for p in x.split('+'))
def ok1(alt, got):
    if '+' in alt: return set(got.split('+')) == set(fam(p) for p in alt.split('+')) or ids(got) == ids(alt)
    if ':' in alt: return got == alt
    return fam(got) == alt
def veredicto(e, got):
    alts = e.split('|')
    if any(ok1(a, got) for a in alts): return 'ok'
    NOA = {'nose', 'fuera', 'dudas', 'menu'}
    if fam(got) in NOA or got == 'otro': return 'perdida'
    for a in alts:
        if '+' in a and any(fam(got) == fam(p) for p in a.split('+')): return 'parcial'
    return 'equivocada'
def inventado(r, card, tiempos):
    t = r.get('t', '') + ' ' + ' '.join(x.get('t', '') for x in (r.get('a') or []) if x)
    if re.search(r'undefined|NaN|\bnull\b|\[object', t): return ['valor vacío: ' + t[:60]]
    permitido = set(re.findall(r'\d+', json.dumps(card, ensure_ascii=False))) | tiempos
    w = re.sub(r'\D', '', card.get('whatsapp', '') or '')
    if w: permitido |= {w[0:3], w[3:6], w[6:], w[1:3], w[3:], '593', w[1:]}
    malos = [n for n in re.findall(r'\d+', r.get('t', '')) if n not in permitido]
    return malos
def main():
    res = []
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = br.new_context(timezone_id='America/Guayaquil', locale='es-EC', viewport={'width': 390, 'height': 800}, service_workers='block')
        ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
        def pagina(tarj):
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script(RELOJ)
            pg.add_init_script('window.DATOS=' + json.dumps(B['tarjetas'][tarj], ensure_ascii=False) + ';')
            pg.goto('http://127.0.0.1:%d/pruebas/arnes.html?%s' % (port, 'm=0' if m == 'm=0' else 'm=1'))
            pg.wait_for_function('window.ARNES_LISTO===true && window.__tarjetaVoz', timeout=15000)
            return pg, errs
        paginas = {}
        def pedir(pg, q):
            return pg.evaluate("""(q)=>{const t0=performance.now();const r=window.__tarjetaVoz.resp(q);const dt=performance.now()-t0;return {r:JSON.parse(JSON.stringify(r||{})),dt}}""", q)
        def tiempos(pg):
            return set(pg.evaluate("""()=>{const d=window.DATOS;const H=window.__tarjetaVoz.leerHorario(d.horario);const o=[];(H||[]).forEach(h=>h.tramos.forEach(t=>t.forEach(mn=>{o.push(String(Math.floor(mn/60)%24));o.push(String(mn%60).padStart(2,'0'))})));return o}"""))
        for c in B['casos']:
            tarj = c['tarjeta']; card = B['tarjetas'][tarj]
            turnos = c['conv'] if 'conv' in c else [dict(n=c['n'], q=c['q'], e=c['e'])]
            pg, errs = pagina(tarj)  # página nueva = memoria en blanco
            tm = tiempos(pg)
            for t in turnos:
                o = pedir(pg, t['q']); r = o['r']
                got = clasifica(r, card)
                v = veredicto(t['e'], got)
                inv = inventado(r, card, tm) if card.get('plan') != 'basica' or True else []
                sig = bool((r.get('a') or []) and any(r.get('a'))) 
                res.append(dict(n=t['n'], tarjeta=tarj, tipo=c['tipo'], seg='conv' in c, reserva=c.get('reserva', False), q=t['q'], e=t['e'], got=got, v=v, inv=inv, siguiente=sig, ms=round(o['dt'], 2), t=r.get('t', '')[:160]))
            if errs: res.append(dict(n=-1, tarjeta=tarj, error=errs))
            pg.close()
        br.close()
    json.dump(res, open(salida, 'w'), ensure_ascii=False, indent=1)
    informe(res)
def pct(a, b): return '%5.1f%%' % (100.0 * a / b) if b else '  n/a '
def informe(res):
    R = [x for x in res if x.get('n', 0) > 0]
    def bloque(nom, L):
        if not L: return
        ok = sum(1 for x in L if x['v'] == 'ok'); eq = sum(1 for x in L if x['v'] == 'equivocada'); pe = sum(1 for x in L if x['v'] == 'perdida'); pa = sum(1 for x in L if x['v'] == 'parcial')
        ns = [x for x in L if set(x['e'].split('|')) <= {'nose', 'fuera'} or x['e'] in ('nose', 'fuera', 'nose|fuera', 'fuera|nose')]
        nsok = sum(1 for x in ns if x['v'] == 'ok')
        inv = sum(1 for x in L if x['inv']); sg = sum(1 for x in L if x['siguiente']); ms = max(x['ms'] for x in L)
        print('%-22s n=%3d  acierto %s  equivocadas %s  perdidas %s  parciales %s | «no sé» correcto %s (%d/%d) | datos inventados %d | con botón siguiente %s | máx %.1f ms' % (nom, len(L), pct(ok, len(L)), pct(eq, len(L)), pct(pe, len(L)), pct(pa, len(L)), pct(nsok, len(ns)), nsok, len(ns), inv, pct(sg, len(L)), ms))
    bloque('TOTAL', R); bloque('  afinado (dev)', [x for x in R if not x['reserva']]); bloque('  RESERVA (no tocada)', [x for x in R if x['reserva']])
    for t in sorted(set(x['tipo'] for x in R)): bloque('  ' + t, [x for x in R if x['tipo'] == t])
    errs = [x for x in res if x.get('n') == -1]
    print('errores JS:', len(errs), errs[:2])
if __name__ == '__main__': main()
