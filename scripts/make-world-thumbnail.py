import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
GEO_CANDIDATES = [
    Path.home() / "AppData/Local/Temp/world-map-src/ne_50m_admin_0_countries.geojson",
    ROOT / "scripts" / "ne_50m_admin_0_countries.geojson",
]
GEO = next(path for path in GEO_CANDIDATES if path.exists())
OUT = ROOT / "public" / "thumbnail" / "world.png"

W, H = 560, 560
MARGIN = 10
CENTER_LON = 140
CUT_SHIFT = 180
img = Image.new("RGB", (W, H), "#CAEEFB")
draw = ImageDraw.Draw(img)

SCALE = (W - MARGIN * 2) / (2 * math.pi)
TX = W / 2
TY = H * (460 / 720)


def mercator_y(lat):
    lat = max(min(lat, 85), -85)
    return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


def shift_lon(lon):
    return ((lon - CENTER_LON + 180) % 360) - 180


def project_shifted(shifted, lat):
    x = TX + SCALE * math.radians(shifted)
    y = TY - SCALE * mercator_y(lat)
    return x, y


def interpolate_lat(x0, y0, x1, y1, x):
    if x1 == x0:
        return y0
    t = (x - x0) / (x1 - x0)
    return y0 + (y1 - y0) * t


def split_ring(ring):
    pts = [(shift_lon(lon), lat) for lon, lat, *_ in ring]
    if len(pts) < 3:
        return []
    if pts[0] != pts[-1]:
        pts.append(pts[0])

    pieces = []
    current = [pts[0]]
    for i in range(1, len(pts)):
        x0, y0 = pts[i - 1]
        x1, y1 = pts[i]
        dx = x1 - x0
        if abs(dx) > 180:
            if x0 > 0:
                x1_unwrap = x1 + 360
                lat_cut = interpolate_lat(x0, y0, x1_unwrap, y1, CUT_SHIFT)
                current.append((CUT_SHIFT, lat_cut))
                if len(current) >= 3:
                    pieces.append(current)
                current = [(-CUT_SHIFT, lat_cut), (x1, y1)]
            else:
                x1_unwrap = x1 - 360
                lat_cut = interpolate_lat(x0, y0, x1_unwrap, y1, -CUT_SHIFT)
                current.append((-CUT_SHIFT, lat_cut))
                if len(current) >= 3:
                    pieces.append(current)
                current = [(CUT_SHIFT, lat_cut), (x1, y1)]
        else:
            current.append((x1, y1))
    if len(current) >= 3:
        pieces.append(current)
    return pieces


def rings(geom):
    if geom["type"] == "Polygon":
        yield geom["coordinates"][0]
    elif geom["type"] == "MultiPolygon":
        for poly in geom["coordinates"]:
            yield poly[0]


geo = json.loads(GEO.read_text(encoding="utf-8"))
for feature in geo["features"]:
    code = feature["properties"].get("ADM0_A3") or feature["properties"].get("ISO_A3")
    if code == "ATA":
        continue
    for ring in rings(feature["geometry"]):
        for piece in split_ring(ring):
            pts = [project_shifted(shifted, lat) for shifted, lat in piece]
            if len(pts) >= 3:
                draw.polygon(pts, fill="#7dcea0", outline="#ffffff")

img.save(OUT, "PNG")
print(f"wrote {OUT}")
