"""Generează fișierele publice de catalog din sursa editabilă."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'catalog' / 'produse.json'
DEST = ROOT / 'dist' / 'data'
ASSETS = ROOT / 'dist' / 'assets'


def save(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


def build():
    data = json.loads(SOURCE.read_text(encoding='utf-8'))
    categories = {c['id']: c['name'] for c in data['categories']}
    if len(categories) != len(data['categories']):
        raise ValueError('Categorii duplicate')
    details = {}
    index = []
    ids = set()
    for p in data['products']:
        key = p['id']
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', key) or key in ids:
            raise ValueError(f'Identificator invalid sau duplicat: {key}')
        ids.add(key)
        if p['status'] not in ('published', 'demo', 'draft', 'archived'):
            raise ValueError(f'Stare invalidă: {key}')
        if p['status'] in ('draft', 'archived'):
            continue
        if p['category'] not in categories:
            raise ValueError(f'Categorie necunoscută: {key}')
        if Path(p['image']).name != p['image'] or not (ASSETS / p['image']).is_file():
            raise ValueError(f'Imagine indisponibilă: {key}')
        index.append({k: p[k] for k in ('id','name','material','color','image','alt','category','status')})
        details[key] = {'description': p['description']}
    DEST.mkdir(exist_ok=True)
    save(DEST / 'catalog.json', {'categories': data['categories'], 'products': index})
    details_dir = DEST / 'produse'
    details_dir.mkdir(exist_ok=True)
    for key, item in details.items():
        save(details_dir / (key + '.json'), item)
    for path in details_dir.glob('*.json'):
        if path.stem not in details:
            path.unlink()


if __name__ == '__main__':
    build()
