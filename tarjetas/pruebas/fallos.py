import json,sys
R=json.load(open(sys.argv[1])); res=(len(sys.argv)>2 and sys.argv[2]=='reserva')
for x in R:
    if x.get('n',0)>0 and x['reserva']==res and x['v']!='ok':
        print('%-7s %-9s %-4s | %-52s | e=%-16s got=%-12s %s'%(x['tarjeta'],x['tipo'][:9],x['v'][:4],x['q'][:52],x['e'],x['got'],x['t'][:70].replace('\n',' ')))
