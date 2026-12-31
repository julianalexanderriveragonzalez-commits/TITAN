"""python tools/procesar_fachadas.py toma.mp4 [--esquinas x1 y1 x2 y2 x3 y3 x4 y4]
OpenCV y numpy. Esquinas en píxeles desde superior izquierda en sentido horario.
Sin puntos se estima el mayor cuadrilátero. Revisar los resultados antes de publicar.
"""
import cv2 as cv,numpy as np,argparse
from pathlib import Path

def frontal(img,puntos):
    gris=cv.cvtColor(img,cv.COLOR_BGR2GRAY)
    if puntos is None:
        contornos,_=cv.findContours(cv.Canny(gris,55,155),cv.RETR_LIST,cv.CHAIN_APPROX_SIMPLE)
        for c in sorted(contornos,key=cv.contourArea,reverse=True)[:20]:
            p=cv.approxPolyDP(c,.025*cv.arcLength(c,True),True)
            if len(p)==4 and cv.isContourConvex(p) and cv.contourArea(p)>.22*gris.size:
                p=p.reshape(4,2)
                if cv.contourArea(p,oriented=True)<0:p=p[::-1]
                puntos=np.roll(p,-np.argmin(p.sum(axis=1)),axis=0)
                break
    if puntos is None:
        h,w=gris.shape
        print('Sin cuadrilátero fiable, se conserva el encuadre')
        return cv.resize(img,(round(w*min(1,1024/max(w,h))),round(h*min(1,1024/max(w,h)))),interpolation=cv.INTER_AREA)
    p=np.float32(puntos).reshape(4,2)
    if not cv.isContourConvex(p):raise ValueError('Revisar orden de esquinas')
    lados=np.linalg.norm(p-np.roll(p,-1,axis=0),axis=1)
    w,h=np.maximum(lados[:2],lados[2:])
    w,h=np.maximum(2,np.rint([w*min(1,1024/max(w,h)),h*min(1,1024/max(w,h))])).astype(int)
    matriz=cv.getPerspectiveTransform(p,np.float32([[0,0],[w-1,0],[w-1,h-1],[0,h-1]]))
    return cv.warpPerspective(img,matriz,(int(w),int(h)))

def muestras(path):
    foto=cv.imread(str(path))
    if foto is not None:
        yield foto
        return
    video=cv.VideoCapture(str(path))
    if not video.isOpened():raise ValueError('Archivo ilegible')
    fps=max(1,int(video.get(cv.CAP_PROP_FPS) or 30))
    mejor=None
    for i in range(int(video.get(cv.CAP_PROP_FRAME_COUNT)) or 10**8):
        ok,img=video.read()
        if not ok:break
        if i%max(1,fps//5)==0:
            nitidez=cv.Laplacian(cv.cvtColor(img,cv.COLOR_BGR2GRAY),cv.CV_64F).var()
            if mejor is None or nitidez>mejor[0]:mejor=(nitidez,img)
        if (i+1)%(2*fps)==0:
            if mejor and mejor[0]>35:yield mejor[1]
            mejor=None
    if mejor and mejor[0]>35:yield mejor[1]
    video.release()

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('archivo',type=Path)
    ap.add_argument('--esquinas',type=float,nargs=8)
    ap.add_argument('--salida',type=Path,default=Path(__file__).resolve().parents[1]/'public-jl/static/fotos_barrio')
    args=ap.parse_args()
    args.salida.mkdir(parents=True,exist_ok=True)
    for i,img in enumerate(muestras(args.archivo)):
        dest=args.salida/f'{args.archivo.stem}_{i:03}.jpg'
        if dest.exists():raise FileExistsError(dest)
        if not cv.imwrite(str(dest),frontal(img,args.esquinas),[cv.IMWRITE_JPEG_QUALITY,87]):raise IOError(dest)
        print(dest)
