"""Builds public/maps/mundo-50m.json, the country mesh of the Exportação world map.

Input: countries-50m.json from world-atlas 2 (Natural Earth 1:50m, ISC), e.g.
`npm pack world-atlas@2` and untar it. The 110m version looked jagged at the
map's 8x zoom: each border turned into a few long straight segments.

Steps: decode the TopoJSON (no dependency needed), drop Antarctica and features
without an ISO code, round to 0.01° (~1 km, a quarter pixel at 8x), drop
repeated points and rings left with fewer than 4 points.

IMPORTANT: world-atlas stitches polygons across the antimeridian (Russia, Fiji,
the Aleutians...), so a ring may jump from 179° to -179°. d3-geo draws on the
sphere and does not care, but ECharts draws a flat lon/lat plane and would
streak those rings across the whole map. Each crossing ring is unwrapped into
continuous longitudes and shifted east, past 180°; a country that ends up past
180° (Fiji) brings its islands just west of -180° along, so it stays in one
piece on the flat map.

Usage:
    python3 scripts/build_world_mesh.py \
        world-atlas/package/countries-50m.json public/maps/mundo-50m.json
"""

import json
import sys

ANTARCTICA = "010"


def decode_arcs(topology):
    """Absolute lon/lat for every arc (quantized, delta-encoded in the file)."""
    (sx, sy), (tx, ty) = topology["transform"]["scale"], topology["transform"]["translate"]
    arcs = []
    for arc in topology["arcs"]:
        x = y = 0
        points = []
        for dx, dy in arc:
            x, y = x + dx, y + dy
            points.append([x * sx + tx, y * sy + ty])
        arcs.append(points)
    return arcs


def ring_points(arcs, indexes):
    """Joins the ring's arcs; ~i means arc i reversed. Arcs share end points."""
    points = []
    for index in indexes:
        arc = arcs[index] if index >= 0 else arcs[~index][::-1]
        points.extend(arc if not points else arc[1:])
    return points


def unwrap(ring):
    """Continuous longitudes across the antimeridian, shifted to end past 180°."""
    out = [ring[0][:]]
    for lon, lat in ring[1:]:
        previous = out[-1][0]
        while lon - previous > 180:
            lon -= 360
        while lon - previous < -180:
            lon += 360
        out.append([lon, lat])
    if min(lon for lon, _ in out) < -180:
        out = [[lon + 360, lat] for lon, lat in out]
    return out


def clean(ring):
    """Rounded, without repeated points; None when too short to draw."""
    out = []
    for lon, lat in unwrap(ring):
        point = [round(lon, 2), round(lat, 2)]
        if not out or out[-1] != point:
            out.append(point)
    if out[0] != out[-1]:
        out.append(out[0])

    # d3-geo crashes on rings with fewer than 4 points (see worldMapItems.test.ts).
    return out if len(out) >= 4 else None


def polygon(arcs, rings):
    cleaned = [clean(ring_points(arcs, ring)) for ring in rings]

    # A polygon whose outer ring vanished has nothing left to draw.
    if cleaned[0] is None:
        return None
    return [ring for ring in cleaned if ring is not None]


def keep_together(polygons):
    """Shifts east the polygons near -180° of a country already past 180°."""
    if max(lon for p in polygons for lon, _ in p[0]) <= 180:
        return polygons
    return [
        [[[lon + 360, lat] for lon, lat in ring] for ring in p] if near_west_edge(p) else p
        for p in polygons
    ]


def near_west_edge(polygon_rings):
    return max(lon for lon, _ in polygon_rings[0]) < -170


def geometry(arcs, item):
    polygons = [item["arcs"]] if item["type"] == "Polygon" else item["arcs"]
    kept = keep_together([p for p in (polygon(arcs, rings) for rings in polygons) if p])
    if not kept:
        return None
    if len(kept) == 1:
        return {"type": "Polygon", "coordinates": kept[0]}
    return {"type": "MultiPolygon", "coordinates": kept}


source, output = sys.argv[1:3]

with open(source) as file:
    topology = json.load(file)

arcs = decode_arcs(topology)
features = []
for item in topology["objects"]["countries"]["geometries"]:
    iso = item.get("id")
    shape = geometry(arcs, item) if iso and iso != ANTARCTICA else None
    if shape is None:
        continue

    # ECharts and the panel match countries by properties.name: the ISO
    # numeric code ("076"), as SECEX gives it. `nome` is for humans only.
    features.append(
        {
            "type": "Feature",
            "properties": {"name": iso, "nome": item["properties"]["name"]},
            "geometry": shape,
        }
    )

print(f"países: {len(features)}")

with open(output, "w") as file:
    json.dump(
        {"type": "FeatureCollection", "features": features},
        file,
        separators=(",", ":"),
        ensure_ascii=False,
    )
