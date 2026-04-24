#!/usr/bin/env python3
"""
Elimina la línea rara de la cabeza y (opcional) ojos/nariz/boca: clona la
textura de la frente sobre esas zonas. Solo se preserva el contorno NEGRO
(OUTLINE_MAX_LUM=85); la línea gris interior se pinta sobre.
Requiere: pip install Pillow

Siempre lee desde iterated_peep_backup.png y guarda en iterated_peep.png.
Si el resultado sigue mal (cabeza cortada o línea visible): sustituye
iterated_peep_backup.png por el PNG original del juego y vuelve a ejecutar.
"""
import json
import os
import shutil

try:
    from PIL import Image
except ImportError:
    print("Instala Pillow: pip install Pillow")
    raise

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(SCRIPT_DIR, "..", "assets", "iterated")
JSON_PATH = os.path.join(ASSETS_DIR, "iterated_peep.json")
PNG_PATH = os.path.join(ASSETS_DIR, "iterated_peep.png")
BACKUP_PATH = os.path.join(ASSETS_DIR, "iterated_peep_backup.png")

# Dentro de cada frame 302x402: rectángulo que contiene la zona de la cara (ojos, nariz, boca)
FACE_RECT = (95, 220, 112, 72)   # x, y, ancho, alto dentro del frame
# Línea del fondo del círculo: zona amplia para no fallar (toda la mitad inferior de la cabeza)
BOTTOM_LINE_RECT = (60, 185, 182, 70)   # banda ancha en la parte inferior de la cabeza
BOTTOM_LINE_ELLIPSE_RX = 70
BOTTOM_LINE_ELLIPSE_RY = 32
CLONE_OFFSET_Y_BOTTOM = -55
# Zona antigua parte superior (desactivada: la línea está abajo)
LINE_RECT = (65, 142, 172, 72)
LINE_ELLIPSE_RX = 62
LINE_ELLIPSE_RY = 28
LINE2_OFFSET_X = -22
LINE2_OFFSET_Y = 0
LINE2_ELLIPSE_RX = 38
LINE2_ELLIPSE_RY = 22
CLONE_OFFSET_Y_LINE = -50
# Solo editamos dentro de una elipse (cabeza redonda), no un rectángulo que aplane la cabeza
USE_ELLIPSE = True
ELLIPSE_RX = 56   # radio X (cubre toda la zona de ojos/boca)
ELLIPSE_RY = 36   # radio Y
# Desplazamiento para clonar: desde la frente (cabeza clara), no muy arriba o sale oscuro
CLONE_OFFSET_Y = -45   # píxeles arriba: frente del personaje
# Difuminado en los bordes (más en zona línea para transición suave)
FEATHER_PX = 14
FEATHER_PX_LINE = 18
# Al mezclar borde, muestrear cabeza bien arriba (frente), no justo encima (ahí puede ir contorno oscuro)
EDGE_SAMPLE_OFFSET = -18

# Contorno = trazo GRUESO (varios píxeles). Línea interior = trazo FINO (1-2 px).
OUTLINE_MAX_LUM = 100   # píxel "oscuro" para contar
MIN_DARK_NEIGHBORS = 4  # si tiene >= 4 vecinos oscuros de 8, es contorno (no tocar)
# Para el clon: si el origen es muy oscuro, usar blanco de cabeza
MIN_HEAD_LUM = 200
HEAD_WHITE = (255, 255, 255, 255)

def lum(p):
    return p[0] + p[1] + p[2]

def is_dark_pixel(p):
    return lum(p) < OUTLINE_MAX_LUM and (p[3] >= 128)

def is_outline_thick(pix, x, y, w, h):
    """
    Solo preservar si es parte del trazo GRUESO (contorno de la cabeza).
    La línea fina tiene pocos vecinos oscuros → la pintamos.
    """
    p = pix[x, y]
    if not is_dark_pixel(p):
        return False
    dark = 0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and is_dark_pixel(pix[nx, ny]):
                dark += 1
    return dark >= MIN_DARK_NEIGHBORS

def is_dark(p):
    r, g, b, a = p[0], p[1], p[2], p[3]
    return lum(p) < MIN_HEAD_LUM or (a < 128)

def to_head_if_dark(p):
    """Si el píxel es oscuro (contorno), devolver blanco de cabeza."""
    return HEAD_WHITE if is_dark(p) else p

def inside_ellipse(dx, dy, rw, rh, ellipse_rx, ellipse_ry):
    """True si (dx,dy) está dentro de la elipse centrada en (rw/2, rh/2)."""
    cx, cy = rw / 2.0, rh / 2.0
    return ((dx - cx) ** 2) / (ellipse_rx ** 2) + ((dy - cy) ** 2) / (ellipse_ry ** 2) <= 1.0

def inside_ellipse2(dx, dy, lw, lh):
    """Segunda elipse (desplazada) para cubrir la línea si está a un lado."""
    cx = lw / 2.0 + LINE2_OFFSET_X
    cy = lh / 2.0 + LINE2_OFFSET_Y
    return ((dx - cx) ** 2) / (LINE2_ELLIPSE_RX ** 2) + ((dy - cy) ** 2) / (LINE2_ELLIPSE_RY ** 2) <= 1.0

def blend_pixel(a, b, t):
    """t=0 -> a, t=1 -> b. a y b son (r,g,b,a)."""
    t = max(0, min(1, t))
    return (
        int(a[0] * (1 - t) + b[0] * t),
        int(a[1] * (1 - t) + b[1] * t),
        int(a[2] * (1 - t) + b[2] * t),
        int(a[3] * (1 - t) + b[3] * t),
    )

def main():
    with open(JSON_PATH, "r", encoding="utf-8-sig") as f:
        data = json.load(f)
    frames = data.get("frames", {})
    if not frames:
        print("No se encontraron frames en el JSON")
        return

    if not os.path.isfile(PNG_PATH):
        print("No existe:", PNG_PATH)
        return

    if not os.path.isfile(BACKUP_PATH):
        shutil.copy2(PNG_PATH, BACKUP_PATH)
        print("Copia de seguridad guardada en:", BACKUP_PATH)
    else:
        print("Ya existe backup, no se sobrescribe")

    # Usar el PNG actual como origen (así el parche se aplica al archivo que ve el juego)
    img = Image.open(PNG_PATH).convert("RGBA")
    pix = img.load()
    w, h = img.size

    n = 0
    for key in sorted(frames.keys()):
        fr = frames[key].get("frame", {})
        fx = fr.get("x", 0)
        fy = fr.get("y", 0)

        # 1) Fondo del círculo: blanco puro (elimina la línea, fondo totalmente blanco)
        SKIN = (255, 255, 255, 255)
        blx, bly, blw, blh = BOTTOM_LINE_RECT
        bot_x1 = fx + blx
        bot_y1 = fy + bly
        bot_x2 = bot_x1 + blw
        bot_y2 = bot_y1 + blh
        if bot_x2 <= w and bot_y2 <= h:
            for dy in range(blh):
                for dx in range(blw):
                    if not inside_ellipse(dx, dy, blw, blh, BOTTOM_LINE_ELLIPSE_RX, BOTTOM_LINE_ELLIPSE_RY):
                        continue
                    dx_dst = bot_x1 + dx
                    dy_dst = bot_y1 + dy
                    if dx_dst >= w or dy_dst >= h:
                        continue
                    # Pintar todo el interior (no respetar contorno aquí = la línea desaparece)
                    pix[dx_dst, dy_dst] = SKIN

        # 2) Zona de la cara (ojos, nariz, boca)
        rx, ry, rw, rh = FACE_RECT
        face_x1 = fx + rx
        face_y1 = fy + ry
        face_x2 = face_x1 + rw
        face_y2 = face_y1 + rh
        src_y1 = face_y1 + CLONE_OFFSET_Y
        src_y2 = face_y2 + CLONE_OFFSET_Y
        if src_y1 < fy or face_x2 > w or face_y2 > h:
            n += 1
            continue
        for dy in range(rh):
            for dx in range(rw):
                if USE_ELLIPSE and not inside_ellipse(dx, dy, rw, rh, ELLIPSE_RX, ELLIPSE_RY):
                    continue
                dx_dst = face_x1 + dx
                dy_dst = face_y1 + dy
                if dx_dst >= w or dy_dst >= h:
                    continue
                dist_edge = min(dx, rw - 1 - dx, dy, rh - 1 - dy)
                t = dist_edge / FEATHER_PX if FEATHER_PX > 0 else 1.0
                t = min(1.0, t)
                clone_sx = face_x1 + dx
                clone_sy = src_y1 + dy
                if 0 <= clone_sy < h and 0 <= clone_sx < w:
                    clone_px = pix[clone_sx, clone_sy]
                else:
                    clone_px = pix[dx_dst, dy_dst]
                clone_px = to_head_if_dark(clone_px)
                if t < 1.0:
                    edge_x = dx_dst
                    edge_y = max(fy, face_y1 + EDGE_SAMPLE_OFFSET)
                    if 0 <= edge_x < w and 0 <= edge_y < h:
                        edge_px = to_head_if_dark(pix[edge_x, edge_y])
                        clone_px = blend_pixel(edge_px, clone_px, t)
                # No pintar solo sobre el contorno grueso de la cabeza
                if is_outline_thick(pix, dx_dst, dy_dst, w, h):
                    continue
                pix[dx_dst, dy_dst] = clone_px
        n += 1

    img.save(PNG_PATH)
    print("Listo. Se eliminó la línea del fondo del círculo (y cara) en", n, "frames.")
    print("Archivo guardado:", PNG_PATH)

if __name__ == "__main__":
    main()
