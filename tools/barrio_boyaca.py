"""python tools/barrio_boyaca.py [map.json]. Python 3.11+, shapely>=2, pyproj>=3."""
import json, math, sys, subprocess, re, hashlib
from pathlib import Path
from collections import Counter
from pyproj import Transformer
from shapely import Point, LineString, Polygon, box, union_all, make_valid
from shapely.ops import polygonize
from shapely.affinity import translate

LAT,LON,R=5.8263041,-73.0455308,400
URL='https://api.openstreetmap.org/api/0.6/map.json?bbox=-73.0504,5.8215,-73.0406,5.8311'
# map devuelve también nodos y relaciones. Una descarga para todas las capas.
raw=Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else subprocess.check_output(
    ['curl','-fLsS','--retry','2','--max-time','90','-A','DuitamaJL/18 GIS snapshot',URL])
items=json.loads(raw)['elements']
project=Transformer.from_crs(4326,f'+proj=aeqd +lat_0={LAT} +lon_0={LON} +datum=WGS84',always_xy=True)
# Eje X paralelo a la Avenida Calle 4. El origen del archivo no se desplaza.
c=1/math.sqrt(1+.5**2)
def local(n):
    e,north=project.transform(n['lon'],n['lat'])
    return c*(-e+.5*north),c*(.5*e+north)
nodes={n['id']:local(n) for n in items if n['type']=='node'}
ways={n['id']:LineString([nodes[k] for k in n['nodes']]) for n in items if n['type']=='way' and len(n['nodes'])>=2}
origin=Point(0,0)
disk=origin.buffer(R,quad_segs=256)
# Punto común de la calzada sur y Carrera 9. Ancla de la versión 17.
inter=ways[442959578].intersection(ways[441850420])
dx,dz=-21.8-inter.x,5-inter.y
def hero(x,y,u,v):return translate(box(x,y,u,v),-dx,-dz)
reserva=union_all([hero(-14.2,-10.35,7.25,.05),hero(-14.2,-16,-13.8,0),
    hero(7.2,-5.2,39.4,.04),hero(-63.3,-5.2,-26.7,.04),hero(-40.7,-10.6,-26.7,0),
    hero(9,26.45,40,32.1),hero(-59,26.7,-30,32.25)])
def parts(g,kind='Polygon'):
    if g.is_empty:return
    if g.geom_type==kind:yield g
    elif hasattr(g,'geoms'):
        for p in g.geoms:yield from parts(p,kind)
def coords(r):
    return [[round(x,2),round(z,2)] for x,z in r.coords]
def rings(p):return [coords(r)[:-1] for r in [p.exterior,*p.interiors]]
def polygons(g,minimum=.005):
    return [rings(p) for p in parts(g) if p.area>minimum]
def area(n):
    if n['type']=='way':
        l=ways.get(n['id'])
        return make_valid(Polygon(l)) if l and l.is_closed else Polygon()
    def join(inner):
        members=[ways[m['ref']] for m in n['members'] if m['type']=='way' and (m['role']=='inner')==inner]
        return union_all(list(polygonize(members)))
    return join(False).difference(join(True))
widths={'secondary':7.2,'tertiary':7,'residential':5.6,'track':3.1,'service':3.3,'footway':1.45,'pedestrian':2.6,'steps':1.4,'path':1.4}
roads=[];buildings=[];parks=[];blocks=[];green=[];paving=[];raised=[];side=[];stats=Counter()
codes=set()
for n in items:
    a=n.get('tags',{});i=n['id']
    if n['type']=='node':continue
    if 'highway' in a and i in ways and n['type']=='way':
        l=ways[i];kind=a['highway']
        if l.distance(origin)>R:continue
        tag=a.get('width','')
        measured=bool(re.fullmatch(r'[0-9]+(?:\.[0-9]+)?(?: m)?',tag))
        width=float(tag.split()[0]) if measured else widths.get(kind,5.6)
        if not measured and a.get('lanes','').isdigit():width=max(width,3.15*int(a['lanes']))
        path=kind in ('footway','steps','path','pedestrian')
        for line in parts(l.intersection(disk),'LineString'):
            roads.append([i,a.get('name',''),kind,width,int(measured),coords(line),a.get('oneway',''),a.get('lane_markings','')])
        if path:side.append(l.buffer(width/2,quad_segs=3))
        else:
            paving.append(l.buffer(width/2,quad_segs=4))
            if kind not in ('track','service') and a.get('sidewalk')!='no':
                raised.append(l.buffer(width/2+(1.75 if kind in ('secondary','tertiary') else 1.35),quad_segs=4))
    if not ('building'in a or a.get('leisure')=='park' or a.get('place')=='city_block' or a.get('landuse') in ('grass','meadow','farmland')):continue
    g=area(n)
    if g.is_empty or g.distance(origin)>R:continue
    ident=('r' if n['type']=='relation' else 'w')+str(i)
    if 'building' in a and a['building']!='no':
        floors=a.get('building:levels','')
        levels=int(floors) if floors.isdigit() else 0
        visual=min(4,levels or (1 if g.area<45 else 2))
        if 'catastro:codigo'in a:codes.add(a['catastro:codigo'])
        stats['pisos_osm' if levels else 'pisos_estimados']+=1
        if levels>4:stats['limitados_a_4']+=1
        edit=g.intersection(reserva).area>.00001
        visible=polygons(g.difference(reserva) if edit else g)
        stats['personalizadas' if not visible else 'recortadas' if edit else 'completas']+=1
        buildings.append([ident,levels,visual,polygons(g),visible if edit else None])
    elif a.get('leisure')=='park':parks.append([ident,a.get('name',''),polygons(g.intersection(disk))])
    elif a.get('place')=='city_block':blocks.append([ident,polygons(g.intersection(disk))])
    else:green.extend(polygons(g.intersection(disk)))
# Calzadas abiertas sobre el asfalto continuo. Reservar el corredor de tráfico existente.
paving.extend([hero(-84,2.78,84,9.74),hero(-84,12,84,22.9),hero(-25.3,-40,-17.8,30)])
roadsurface=union_all(paving).intersection(disk)
land=disk.difference(roadsurface)
walk=union_all(raised+side).intersection(land).difference(hero(-14,-.01,20,2.78)).simplify(.048)
lots=land.difference(walk).simplify(.06)
stats.update(huellas=len(buildings),predios_con_codigo=len(codes),vias_osm=len(set(r[0] for r in roads)),nombres=len(set(r[1] for r in roads if r[1])),calles=len(set(r[1] for r in roads if r[1] and r[2] not in ('steps','footway','pedestrian','path','track','service'))),parques=len(parks),manzanas_osm=len(blocks),anchos_osm=sum(r[4] for r in roads))
out=dict(centro=[LAT,LON],radio=R,fuente=URL,licencia='© OpenStreetMap contributors · ODbL 1.0',sha256=hashlib.sha256(raw).hexdigest(),ejeX=[-c,.5*c],offsetJL=[round(dx,3),round(dz,3)],cruce=coords(inter)[0],conteos=stats,vias=roads,edificios=buildings,parques=parks,verdes=green,manzanas=blocks,suelos=polygons(lots,.1),andenes=polygons(walk,.02))
file=Path(__file__).resolve().parents[1]/'public-jl/static/datos/barrio_boyaca_mapa.json'
file.parent.mkdir(parents=True,exist_ok=True)
file.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')
print(stats,out['offsetJL'],len(out['suelos']),len(out['andenes']),file.stat().st_size)
