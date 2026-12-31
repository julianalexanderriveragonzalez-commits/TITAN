"""Extraer nomenclatura y elementos OSM del entorno de JL sin consultas en juego."""
import json,math,subprocess,sys
from pathlib import Path
url='https://api.openstreetmap.org/api/0.6/map.json?bbox=-73.05015,5.82170,-73.04091,5.83091'
data=json.loads(Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else subprocess.check_output(['curl','-fsSL','--max-time','90',url]))
nodes={o['id']:o for o in data['elements'] if o['type']=='node'}
def xy(o):
 e,n=(o['lon']+73.0455308)*110748,(o['lat']-5.8263041)*110586
 return [round(22.62+(-2*e+n)/math.sqrt(5),2),round(-5.588+(e+2*n)/math.sqrt(5),2)]
def dentro(p):return math.hypot(p[0]-22.62,p[1]+5.588)<=500
vias={};puntos=[];niveles={}
for o in data['elements']:
 t=o.get('tags',{})
 if not t:continue
 ids=o.get('nodes',[o['id']] if o['type']=='node' else [])
 if len(ids)>1 and ids[0]==ids[-1]:ids=ids[:-1]
 ps=[xy(nodes[i]) for i in ids if i in nodes]
 if not ps:continue
 if 'highway' in t and 'name' in t and o['type']=='way':
  for i in ids:
   if dentro(xy(nodes[i])):vias.setdefault(i,set()).add(t['name'])
 p=[round(sum(a)/len(a),2) for a in zip(*ps)]
 if not dentro(p):continue
 key=o['type'][0]+str(o['id'])
 if 'building:levels' in t:niveles[key]=t['building:levels']
 tipo=t.get('shop') or t.get('amenity') or next((v for k,v in [('power','pole'),('natural','tree'),('leisure','park'),('highway','traffic_signals')] if t.get(k)==v),None)
 if tipo:puntos.append([key,*p,tipo,t.get('name','')])
out=dict(fuente='© OpenStreetMap contributors · ODbL',url=url,radio=500,calles=sorted(set().union(*vias.values())),esquinas=[[*xy(nodes[i]),*sorted(v)] for i,v in vias.items() if len(v)>1],puntos=puntos,niveles=niveles)
Path(__file__).resolve().parents[1].joinpath('public-jl/static/datos/entorno22.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(len(out['calles']),len(out['esquinas']),len(niveles),puntos)
