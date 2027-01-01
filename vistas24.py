"""python vistas24.py carpeta_de_capturas. Pillow y numpy. Cuadriláteros medidos en originales 691x1536."""
import sys, json, math
from pathlib import Path
from PIL import Image
import numpy as np
root=Path(__file__).parent/'public-jl/static'
folder='/static/fotos_barrio/reales_streetview/'
out=root/'fotos_barrio/reales_streetview'
out.mkdir(exist_ok=True,parents=True)
cat=root/'datos/fachadas_trianguladas.json'
data=json.loads(cat.read_text())
m=json.loads((root/'datos/barrio_boyaca_mapa.json').read_text())
def gps(x,z):
    c,s=m['ejeX']
    lat,lon=m['centro']
    w=math.sqrt(1-.00669437999014*math.sin(math.radians(lat))**2)
    x-=m['offsetJL'][0];z-=m['offsetJL'][1]
    return dict(lat=round(lat+math.degrees((s*x-c*z)*w**3/6335439.3273),7),lon=round(lon+math.degrees((c*x+s*z)*w/(6378137*math.cos(math.radians(lat)))),7))
def rumbo(im):
    # Ajustar la flecha blanca por coincidencia de máscaras, norte arriba
    y,x=np.mgrid[-19:20,-19:20]
    pix=np.array(im.crop((325,977,364,1016)))[:,:,:3].min(2)>190
    def error(i):
        a=math.radians(i)
        u=x*math.sin(a)-y*math.cos(a)
        v=abs(x*math.cos(a)+y*math.sin(a))
        return np.count_nonzero(pix^((u<=15-2*v)&(u>=-5-.55*v)))
    return min(range(360),key=error)
atlas=Image.new('RGB',(1024,1024))
def rect(im,q,n):
    A=[]
    for (x,y),(u,v) in zip([(0,0),(240,0),(240,240),(0,240)],np.array(q).reshape(4,2)):
        A.extend([[x,y,1,0,0,0,-x*u,-y*u],[0,0,0,x,y,1,-x*v,-y*v]])
    h=np.linalg.solve(A,q)
    p=im.transform((240,240),Image.Transform.PERSPECTIVE,h,Image.Resampling.BICUBIC)
    atlas.paste(Image.fromarray(np.pad(np.asarray(p),((8,8),(8,8),(0,0)),mode='edge')),(n%4*256,n//4*256))
records=[
(74,'31 Cra. 9',-20,-77,'Gradas y campanario',[[121,369,304,344,304,490,121,479],[316,345,403,374,403,477,316,490],[111,216,164,234,157,338,106,348]]),
(73,'3a1 Cra. 9',-20.6,-40,'Esquina blanca de Calle 3A',[[84,306,195,304,195,396,84,401]]),
(72,'3a53 Cra. 9',-21.3,-5,'Kike’s y casas de ladrillo',[[527,206,669,133,669,359,527,349]]),
(71,'92 Cl. 4',-36,14,'Vista hacia el cruce',[[584,414,690,402,690,490,584,478]]),
(70,'92 Cl. 4',-36,14,'Mural longitudinal',[[419,391,686,472,686,614,419,420]]),
(69,'8138 Cl. 4',-14,14,'Sombrillas de la esquina',[[338,387,480,380,480,498,338,507]]),
(68,'8138 Cl. 4',-14,14,'Esquina amarilla y azul',[[626,181,689,138,689,351,626,357]]),
(67,'8139 Cl. 4',-5,6,'Locales frente a JL',[[132,327,184,330,184,449,132,450],[240,347,335,352,335,431,240,437]]),
(66,'8139 Cl. 4',-5,6,'Separador y antena',[[622,398,690,391,690,500,622,498]]),
(64,'8139 Cl. 4',-5,6,'Casas vecinas a Calle 4 # 8-139',[[1,155,162,178,162,487,1,533],[217,157,399,214,399,432,217,472],[441,216,546,258,546,373,441,391]])]
data.update(fuenteVistas='Google Street View · capturas aportadas · posición aproximada en ejes JL, azimut estimado por flecha del minimapa, norte supuesto arriba',atlas=folder+'atlas24.webp',vistas=[])
n=0
for i,(id,d,x,z,nombre,qs) in enumerate(records,1):
    f=next(Path(sys.argv[1]).glob('10010058%d.*'%id))
    im=Image.open(f).convert('RGB')
    assert im.size==(691,1536)
    name=f.stem+'.webp'
    view=im.crop((0,155,691,617))
    view.thumbnail((1024,1024));view.save(out/name,quality=89)
    a=rumbo(im)
    print(id,a)
    data['vistas'].append(dict(id='sv%02d'%i,direccion=d,descripcion=nombre,fecha='2024-01' if 68<=id<=71 else '2023-12',ruta=folder+name,x=x,z=z,**gps(x,z),azimut=a,precision='estimada',paneles=list(range(n,n+len(qs)))))
    for q in qs:
        rect(im,q,n);n+=1
atlas.save(out/'atlas24.webp',quality=91)
cat.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
