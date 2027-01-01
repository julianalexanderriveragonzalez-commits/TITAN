"""Catálogo fuera del servidor. Python 3.11+, Pillow y Node 24."""
import argparse, json, math, subprocess, sys
from pathlib import Path
from urllib.parse import urlencode, urlparse
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT/'public-jl/static'
FOTOS = STATIC/'fotos_barrio'
DATOS = STATIC/'datos'
MAPA = json.loads((DATOS/'barrio_boyaca_mapa.json').read_text())
LAT,LON = MAPA['centro']

def exif(path):
    with Image.open(path) as im:
        gps = im.getexif().get_ifd(34853)
        def coord(i):
            if not gps.get(i) or not gps.get(i-1):
                return None
            v = sum(float(a)/b for a,b in zip(gps[i],(1,60,3600)))
            return -v if str(gps[i-1]).upper() in ('S','W') else v
        return dict(lat=coord(2),lon=coord(4),
                    rumbo=float(gps[17]) if 17 in gps and gps.get(16)=='T' else None)

def recibir(url, imagen=False):
    if urlparse(url).scheme!='https':
        raise ValueError('URL sin HTTPS')
    raw=subprocess.check_output(['curl','--proto','=https','-fsSL','--max-time','20',
        '--max-filesize',str(12000000 if imagen else 4000000),'-A',
        'JL-Duitama/1.0 (https://jl-realismo-2.onrender.com/)',url])
    if imagen:
        return raw
    obj=json.loads(raw)
    if 'error' in obj or obj.get('status',{}).get('httpCode',200)!=200:
        raise ValueError(str(obj.get('error',obj.get('status')))[:180])
    return obj

def commons():
    base='https://commons.wikimedia.org/w/api.php?action=query&format=json&'
    query=f'generator=geosearch&ggsnamespace=6&ggsradius=400&ggscoord={LAT}%7C{LON}&ggslimit=50&prop=imageinfo&iiprop=url%7Cextmetadata'
    obj=recibir(base+query)
    for page in obj.get('query',{}).get('pages',{}).values():
        info=page['imageinfo'][0]
        meta={k:v['value'] for k,v in info.get('extmetadata',{}).items()}
        yield dict(id=page['pageid'],fuente='Commons',url=info['url'],origen=info['descriptionurl'],
                   autor=meta.get('Artist'),licencia=meta.get('LicenseShortName'),lat=meta.get('GPSLatitude'),
                   lon=meta.get('GPSLongitude'),rumbo=meta.get('GPSImgDirection'))

def karta():
    obj=recibir(f'https://api.kartaview.org/2.0/photo/?lat={LAT}&lng={LON}&radius=400&itemsPerPage=100')
    for f in obj['result']['data']:
        yield dict(id=f['id'],fuente='KartaView',url=f.get('imageProcUrl') or f.get('imageThUrl'),
                   origen=f'https://kartaview.org/details/{f["sequenceId"]}/{f["sequenceIndex"]}',
                   autor=f.get('username'),licencia=f.get('license'),lat=f['lat'],lon=f['lng'],rumbo=f.get('heading'))

def descargar():
    carpeta=ROOT/'.candidatas-jl'
    carpeta.mkdir(exist_ok=True)
    for fuente in (commons,karta):
        total=0
        try:
            for f in fuente():
                try:
                    if not f['url'] or not str(f['id']).isdigit():continue
                    raw=recibir(f['url'],True)
                    tmp=carpeta/'descarga.tmp'
                    tmp.write_bytes(raw)
                    datos=exif(tmp)
                    for k in ('lat','lon','rumbo'):
                        f[k]=datos[k] if datos[k] is not None else float(f[k]) if f[k] is not None else None
                    if math.hypot((f['lat']-LAT)*110587,(f['lon']-LON)*110748)>400:continue
                    with Image.open(tmp) as im:
                        if im.format not in ('JPEG','WEBP'):continue
                        path=carpeta/(f['fuente']+'-'+str(f['id'])+('.jpg' if im.format=='JPEG' else '.webp'))
                    tmp.replace(path)
                    path.with_name(path.name+'.json').write_text(json.dumps(f,ensure_ascii=False,indent=2))
                    total+=1
                except Exception as error:
                    print('Revisar',f.get('id'),error,file=sys.stderr)
            print(fuente.__name__,total,'descargas')
        except Exception as error:
            print('Consulta incompleta',fuente.__name__,error,file=sys.stderr)
    (carpeta/'descarga.tmp').unlink(missing_ok=True)

def catalogar(carpeta=FOTOS):
    fotos=[]
    for path in sorted(carpeta.iterdir()):
        if path.suffix.lower() not in ('.jpg','.jpeg','.webp') or path.is_symlink():continue
        try:
            meta=exif(path)
            side=path.with_name(path.name+'.json')
            if side.is_file() and not side.is_symlink():
                meta.update(json.loads(side.read_text()))
            for k in ('lat','lon','rumbo'):
                if meta.get(k) is not None:
                    meta[k]=float(meta[k])
                    if not math.isfinite(meta[k]):raise ValueError(k)
            meta.setdefault('fuente','local')
            if meta['fuente']!='local' and not all(meta.get(k) for k in ('autor','licencia','origen')):
                meta['aprobada']=False
            fotos.append({**meta,'archivo':path.name})
        except Exception as error:
            print('EXIF inválido',path.name,error,file=sys.stderr)
            fotos.append(dict(archivo=path.name,lat=None,lon=None,rumbo=None))
    return json.loads(subprocess.check_output(['node',str(ROOT/'tools/asignar.mjs')],
        input=json.dumps(dict(mapa=MAPA,fotos=fotos)).encode()))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--abiertas',action='store_true')
    if p.parse_args().abiertas:descargar()
    fotos=catalogar()
    out=DATOS/'fachadas_trianguladas.json'
    catalogo=json.loads(out.read_text()) if out.exists() else {}
    catalogo.update(centro=MAPA['centro'], radio=400, fotos=fotos)
    catalogo.setdefault('anclajes',[])
    out.write_text(json.dumps(catalogo,indent=2,ensure_ascii=False)+'\n')
    print(len(fotos),'fotos,',sum(f['activa'] for f in fotos),'activas')
