"""Corrección local de cuatro esquinas. Uso y orden en PROJECT_SKILL.md."""
import argparse
from pathlib import Path
import cv2
import numpy as np

parser = argparse.ArgumentParser()
parser.add_argument('foto', type=Path)
parser.add_argument('puntos', type=float, nargs=8)
parser.add_argument('--alto', action='store_true', help='Salida de 2000 por 800')
args = parser.parse_args()
src = cv2.imread(str(args.foto))
if src is None:
    parser.error('No se puede leer la fotografía')
corners = np.float32(args.puntos).reshape(4, 2)
if (not np.isfinite(corners).all() or not cv2.isContourConvex(corners)
        or cv2.contourArea(corners, oriented=True) < 100
        or (corners < 0).any() or (corners >= src.shape[1::-1]).any()):
    parser.error('Revisa las cuatro esquinas en sentido horario desde arriba a la izquierda')
w, h = (2000, 800) if args.alto else (1000, 400)
dst = np.float32([[0,0],[w-1,0],[w-1,h-1],[0,h-1]])
transform = cv2.getPerspectiveTransform(corners, dst)
result = cv2.warpPerspective(src, transform, (w,h), flags=cv2.INTER_LANCZOS4)
path = Path(__file__).resolve().parents[1]/'public-jl/static/modelos/fachada_surtidora.jpg'
path.parent.mkdir(parents=True, exist_ok=True)
ok, buf = cv2.imencode('.jpg', result, [cv2.IMWRITE_JPEG_QUALITY, 88])
if not ok:
    raise ValueError('Error al codificar')
with path.open('xb') as out:
    out.write(buf.tobytes())
print(path)
