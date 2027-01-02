"""Desde TITAN: python tools/intro_jl.py /ruta/exportacion.mp4"""
import argparse, json, subprocess, tempfile, os, re, hashlib
from pathlib import Path
root = Path(__file__).resolve().parents[1] / 'public-jl'
def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
def preparar(src):
    if src.suffix.lower()=='.esp':
        raise SystemExit('Exporta el proyecto de Earth Studio como Video (.mp4).')
    if not any(s['codec_type']=='video' for s in probe(src)['streams']):
        raise SystemExit('Falta la pista de video')
    out=root/'static/videos/intro_google_earth.mp4'
    out.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        temp=Path(tmp)/out.name
        subprocess.run(['ffmpeg','-v','error','-i',str(src),'-map','0:v:0','-map','0:a:0?',
            '-vf',"scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
            '-c:v','libx264','-preset','medium','-crf','24','-maxrate','1800k','-bufsize','1800k',
            '-fpsmax','30','-g','30','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-ac','2',
            '-movflags','+faststart','-map_metadata','-1',str(temp)],check=True)
        if float(probe(temp)['format']['duration'])<1.3:
            raise SystemExit('Faltan fotogramas para el fundido')
        url='/static/videos/'+out.name+'?v='+hashlib.sha256(temp.read_bytes()).hexdigest()[:12]
        page=root/'experiencia-3d/barrio-jl.html'
        html,n=re.subn('data-intro-jl="[^"]*"',f'data-intro-jl="{url}"',page.read_text())
        if n!=1: raise SystemExit('Revisar la configuración de la intro en barrio-jl.html')
        os.replace(temp,out)
        page.write_text(html)
        print(out, page)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video',type=Path)
    preparar(parser.parse_args().video)
