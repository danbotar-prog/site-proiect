"""Construiește workerul autonom, cu fișierele statice servite la URL-uri proprii."""
from pathlib import Path
import base64
import json
import mimetypes

root = Path(__file__).resolve().parents[1]
assets = {}
for path in sorted((root / "public").rglob("*")):
    if path.is_file() and path.suffix != ".txt":
        route = "/" + path.relative_to(root / "public").as_posix()
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        assets[route] = [mime, base64.b64encode(path.read_bytes()).decode("ascii")]
target = root / "dist/server/index.js"
target.parent.mkdir(parents=True, exist_ok=True)
catalog = (root / "data/catalog.json").read_text()
target.write_text("const catalog = " + catalog + ";\nconst assets = " +
                  json.dumps(assets, separators=(",", ":")) + ";\n" +
                  (root / "worker/index.js").read_text())
