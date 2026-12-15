import json,sys,re
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
def limpio(t): return re.sub(r' \| (✏️ Cambiar|🗺️ Ver en el mapa)','',t)
print('antes: fallas',a['fallas'],'errores',len(a['errs']),'| ahora: fallas',b['fallas'],'errores',len(b['errs']),'desborde',b['desborde'])
for e in b['errs'][:5]: print('  JS:',e[:200])
k=0
for x,y in zip(a['res'],b['res']):
  if limpio(x['r'])!=limpio(y['r']):
    k+=1; print('≠',x['f'],'\n   ANTES:',x['r'][:170],'\n   AHORA:',y['r'][:170])
print('cambios:',k,'de',len(a['res']))
