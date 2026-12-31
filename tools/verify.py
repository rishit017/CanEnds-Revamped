"""Run against the saved HTML mirror to catch altered, dropped or reassigned cells."""
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse
from bs4 import BeautifulSoup
import json
rows=json.loads(Path('src/catalogue.json').read_text(encoding='utf8'))
assets=json.loads(Path('audit/assets.json').read_text(encoding='utf8'))
entries=tables=fields=0
def plain(x):return ' '.join(x.get_text(' ',strip=True).split())
for item in rows:
 assert (Path('public')/item['photo'].lstrip('/')).exists()
 assert item['photo'] in assets
 if not item['tables']:continue
 u=urlparse(item['source'])
 page=BeautifulSoup(Path('audit/pages',u.path.lstrip('/')).read_text(encoding='utf8'),'html5lib')
 part=page.find(id=u.fragment) if u.fragment else page
 src=part.select('table')
 assert len(src)==len(item['tables']),item['id']
 for a,b in zip(src,item['tables']):
  text=[plain(x) for x in a.select("td")]
  actual=[x for row in b["rows"] for x in row]
  assert text==actual,(item["id"],text,actual)
  tables+=1
  fields+=len(text)
 entries+=1
assert len(rows)==94
print('Verified',fields,'data cells in',tables,'tables for',entries,'entries')
print('Listings by group',Counter(r['type'] for r in rows))

