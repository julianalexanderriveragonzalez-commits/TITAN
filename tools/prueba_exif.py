"""Lectura EXIF y cruce con la huella real sin publicar las coordenadas de ensayo."""
from PIL import Image, TiffImagePlugin
from unittest.mock import patch
from tempfile import TemporaryDirectory
from pathlib import Path
from fachadas import catalogar

q=TiffImagePlugin.IFDRational
def dms(v):
    d=int(v)
    m=int((v-d)*60)
    return (q(d),q(m),q(round(((v-d)*3600-m*60)*100000),100000))
with TemporaryDirectory() as tmp, patch('PIL.Image.open') as mock:
    path=Path(tmp)/'ensayo.jpg'
    path.touch()
    for ref in ('T','M'):
        e=Image.Exif()
        e[34853]={1:'N',2:dms(5.825946428505963),3:'W',4:dms(73.04553149455484),16:ref,17:q(35938,100)}
        t=Image.Exif()
        t.load(e.tobytes())
        mock.return_value.__enter__.return_value.getexif.return_value=t
        f,=catalogar(Path(tmp))
        assert f['activa']==(ref=='T')
        if ref=='T':
            assert f['osm']=='w960923150' and f['cara']=='Sur'
print('EXIF verdadero y magnético verificados')
