#!/usr/bin/env python3
"""
Reemplaza todo el sprite sheet por un solo mono: copia el frame 0
(peep simple sin cara) en todas las posiciones. Así el juego muestra
siempre el mismo personaje.
Requiere: pip install Pillow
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
BACKUP_PATH = os.path.join(ASSETS_DIR, "iterated_peep_one_backup.png")

def main():
    with open(JSON_PATH, "r", encoding="utf-8-sig") as f:
        data = json.load(f)
    frames = data.get("frames", {})
    meta = data.get("meta", {})
    if not frames:
        print("No se encontraron frames en el JSON")
        return

    if not os.path.isfile(PNG_PATH):
        print("No existe:", PNG_PATH)
        return

    # Backup antes de reemplazar todo
    if not os.path.isfile(BACKUP_PATH):
        shutil.copy2(PNG_PATH, BACKUP_PATH)
        print("Copia de seguridad:", BACKUP_PATH)

    img = Image.open(PNG_PATH).convert("RGBA")
    w, h = img.size

    # Tomar el frame 0 como "el único mono" (peep simple, ya sin cara)
    first_key = "iterated_peep0000"
    if first_key not in frames:
        first_key = sorted(frames.keys())[0]
    fr = frames[first_key].get("frame", {})
    fx0 = fr.get("x", 0)
    fy0 = fr.get("y", 0)
    fw = fr.get("w", 302)
    fh = fr.get("h", 402)
    mono = img.crop((fx0, fy0, fx0 + fw, fy0 + fh))

    # Pegar ese mismo mono en todas las posiciones de frame
    n = 0
    for key in sorted(frames.keys()):
        fr = frames[key].get("frame", {})
        fx = fr.get("x", 0)
        fy = fr.get("y", 0)
        if fx + fw > w or fy + fh > h:
            continue
        img.paste(mono, (fx, fy))
        n += 1

    img.save(PNG_PATH)
    print("Listo. Todo el sprite sheet usa ahora el mismo mono en", n, "frames.")
    print("Archivo guardado:", PNG_PATH)

if __name__ == "__main__":
    main()
