"""Validează catalogul și împachetează resursele pentru publicare."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STORE = ROOT / "store"
DEST = ROOT / "dist/server/index.js"
TYPES = {".webp": "image/webp", ".woff": "font/woff"}


def build():
    catalog = json.loads((ROOT / "catalog/produse.json").read_text())
    categories = {row["id"] for row in catalog["categories"]}
    assert len(categories) == len(catalog["categories"]), "Categorii duplicate"
    ids = set()
    products = []
    names = {"sculptura.webp", "dm-400.woff", "dm-700.woff"}
    for product in catalog["products"]:
        key = product["id"]
        if key in ids or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", key):
            raise ValueError(f"ID invalid sau duplicat: {key}")
        ids.add(key)
        if product["status"] in {"draft", "archived"}:
            continue
        if product["status"] not in {"demo", "published"} or product["category"] not in categories:
            raise ValueError(f"Stare sau categorie invalidă: {key}")
        if type(product["price"]) is not int or not 1 <= product["price"] <= 1000000:
            raise ValueError(f"Prețul în bani trebuie să fie pozitiv: {key}")
        image = product["image"]
        if Path(image).name != image or Path(image).suffix != ".webp":
            raise ValueError(f"Imagine WebP invalidă: {key}")
        names.add(image)
        products.append({k: product[k] for k in (
            "id", "name", "category", "material", "color", "image", "alt",
            "description", "status", "price"
        )})

    assets = {"/": ["text/html; charset=utf-8", (STORE / "index.html").read_text()]}
    for path, mimetype in [("stil.css", "text/css"), ("magazin.js", "text/javascript")]:
        assets["/" + path] = [mimetype + "; charset=utf-8", (STORE / path).read_text()]
    for name in sorted(names):
        path = STORE / "assets" / name
        assets["/media/" + name] = [TYPES[path.suffix], base64.b64encode(path.read_bytes()).decode()]
    data = {"categories": catalog["categories"], "products": products}
    source = (ROOT / "worker/index.js").read_text()
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text("const catalog = " + json.dumps(data, ensure_ascii=False) + ";\n"
                    "const assets = " + json.dumps(assets, ensure_ascii=False) + ";\n" + source)


if __name__ == "__main__":
    build()
