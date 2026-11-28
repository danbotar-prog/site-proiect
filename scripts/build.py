"""Pregătește fișierul worker pentru publicare."""
from pathlib import Path
from shutil import copyfile

root = Path(__file__).resolve().parents[1]
target = root / "dist/server/index.js"
target.parent.mkdir(parents=True, exist_ok=True)
copyfile(root / "worker/index.js", target)
