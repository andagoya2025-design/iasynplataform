# GUARDIÁN ANTIRREGRESIÓN de Max · Uso: python3 guardian.py <raiz_repo> oro|comparar [carpeta_oro]
# oro      = guarda las respuestas de la versión buena (la protegida)
# comparar = corre todo en la versión nueva y muestra CADA respuesta que cambió (y fallas/errores JS)
import sys, os, json, subprocess
from concurrent.futures import ThreadPoolExecutor
RAIZ, ACC = sys.argv[1], sys.argv[2]; ORO = sys.argv[3] if len(sys.argv) > 3 else 'oro'
AQUI = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(AQUI, ORO), exist_ok=True)
J = []  # (nombre, archivo, modo, ancho, env)
for m, w in [('prueba', 390), ('prueba', 1280), ('prueba', 320), ('muestra', 390)]: J.append(('regresion_%s%d' % (m, w), 'regresion.json', m, w, {}))
for f in ['corpus', 'nuevas', 'dueno', 'conv', 'f150', 'fjunk', 'f2', 'f3', 'f21', 'f22b', 'f23', 'f24', 'f25', 'f26', 'f26b', 'f27', 'f27b', 'f27c', 'f27d', 'f31', 'fes', 'fflujo', 'ffin', 'fbug']:
  if os.path.exists(os.path.join(AQUI, f + '.json')): J.append((f, f + '.json', 'prueba', 390, {}))
J += [('f22_noche_muestra', 'f22.json', 'muestra', 390, {'HH': '22'}), ('f25us', 'f25us.json', 'prueba', 390, {'PAIS': 'US'}),
      ('f150_15dic', 'f150.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '13'}), ('dias1_muestra', 'fdias1.json', 'muestra', 390, {'FECHA': '2026-12-15', 'HH': '13'}),
      ('dias2', 'fdias2.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '13'}), ('conv_1280', 'conv.json', 'prueba', 1280, {}), ('dueno_muestra', 'dueno.json', 'muestra', 390, {}),
      ('vehiculo', 'fvehiculo.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '14'}), ('vehiculo2', 'fvehiculo2.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '16'}), ('modulos', 'fmodulos.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '14'}), ('hoy_tarde_muestra', 'fhoy.json', 'muestra', 390, {'FECHA': '2026-12-15', 'HH': '14', 'MM': '20'}), ('chao_placa', 'fchao.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '16'}), ('areas4', 'f4areas.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '10'}), ('areas4_1280', 'f4areas.json', 'prueba', 1280, {'FECHA': '2026-12-15', 'HH': '10'}), ('estudios2', 'festudios2.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '10'}), ('placa', 'fplaca.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '17', 'MM': '40'}), ('corregir', 'fcorregir.json', 'prueba', 390, {'FECHA': '2026-12-15', 'HH': '18'}), ('auditoria', 'faud.json', 'prueba', 390, {'FECHA': '2026-12-17', 'HH': '8', 'MM': '10'}), ('repeticiones', 'frep.json', 'prueba', 390, {'FECHA': '2026-12-17', 'HH': '8'}), ('bordes_fin_anio', 'fbordes.json', 'prueba', 390, {'FECHA': '2026-12-31', 'HH': '23', 'MM': '30'}), ('bordes_bisiesto', 'fbordes.json', 'prueba', 390, {'FECHA': '2028-02-29', 'HH': '9'})]
def correr(j):
  n, f, m, w, env = j; out = '/tmp/g_%s_%s.json' % (ACC, n); e = dict(os.environ, PLAYWRIGHT_BROWSERS_PATH='/opt/pw-browsers', **env)
  subprocess.run(['python3', os.path.join(AQUI, 'runner_g.py'), RAIZ, os.path.join(AQUI, f), out, m, str(w)], env=e, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)
  return n, json.load(open(out))
with ThreadPoolExecutor(2) as ex: R = list(ex.map(correr, J))
import re
ASYNC = re.compile(r'Paso [23] de 3|Eso es Max|es hora de:|Max se actualizó')
def partes(r):  # mensajes de la frase, sin los que llegan por reloj (alarmas, guía): esos se cuentan aparte
  P = [re.sub(r' · ya pasó', '', m) for m in r.split(' || ')]
  return [m for m in P if not ASYNC.search(m)], sorted(m for m in P if ASYNC.search(m))
total = 0
for n, b in R:
  po = os.path.join(AQUI, ORO, n + '.json')
  if ACC == 'oro': json.dump(b, open(po, 'w'), ensure_ascii=False, indent=0); print('oro', n, len(b['res']), 'frases · fallas', b['fallas'], '· JS', len(b['errs'])); continue
  if not os.path.exists(po): print('%-22s (grupo nuevo, sin oro todavía) · fallas %d · JS %d' % (n, b['fallas'], len(b['errs']))); continue
  a = json.load(open(po)); k = 0; ax, bx = [], []
  for x, y in zip(a['res'], b['res']):
    pa, qa = partes(x['r']); pb, qb = partes(y['r']); ax += qa; bx += qb
    if pa != pb: k += 1; print('≠ [%s] %s\n    ANTES: %s\n    AHORA: %s' % (n, x['f'], x['r'][:260], y['r'][:260]))
  if sorted(ax) != sorted(bx): k += 1; print('≠ [%s] mensajes por reloj (alarmas/guía) distintos: %d → %d' % (n, len(ax), len(bx)))
  extra = '' if (b['fallas'] <= a['fallas'] and len(b['errs']) <= len(a['errs']) and not b['desborde']) else '  ⚠️ fallas %d→%d · JS %d→%d · desborde %s' % (a['fallas'], b['fallas'], len(a['errs']), len(b['errs']), b['desborde'])
  print('%-22s cambios %d de %d%s' % (n, k, len(b['res']), extra)); total += k + (1 if extra else 0)
if ACC != 'oro': print('TOTAL de cambios a revisar:', total)
