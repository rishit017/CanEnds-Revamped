"""Mirror only public Can Ends product pages, images and published documents for local audit."""
from bs4 import BeautifulSoup
from pathlib import Path
import concurrent.futures as cf,requests,re,time
from urllib.parse import urljoin,unquote,urlparse
base='https://www.canends.com/'
root=Path('audit/pages')
root.mkdir(parents=True,exist_ok=True)
def links(p):
 soup=BeautifulSoup(p.read_text(encoding="utf-8-sig"),'html.parser')
 for el in soup.select('a[href],img[src],link[href],embed[src],object[data]'):
  ref=el.get('href',el.get('src',el.get('data','')))
  u=urlparse(urljoin(base+p.relative_to(root).as_posix(),ref.strip()))
  if u.hostname in ('www.canends.com','canends.com'):
   path=unquote(u.path.lstrip('/'))
   if '..' not in path and not re.search(r'[\\:*?"<>|]',path):yield path
def fetch(name):
 p=root/name
 if p.is_file() and p.stat().st_size>50:return
 if root.resolve() not in p.resolve().parents:return
 for i in range(2):
  try:
   r=requests.get(base+name,timeout=20)
   if r.status_code==404:print('404',name,flush=True);return
   r.raise_for_status()
   if b'Please wait while your request' in r.content or (not name.endswith('php') and b'<html' in r.content[:200]):raise ValueError("unavailable")
   p.parent.mkdir(exist_ok=True,parents=True)
   p.write_bytes(r.content)
   return
  except Exception as e:
   if i: print(name,str(e)[:160],flush=True)
   else: time.sleep(1)
if __name__=='__main__':
 with cf.ThreadPoolExecutor(5) as pool:
  seen=set()
  # The 401 thumbnail repeats the 315 image. Keep the published zoom target.
  todo={'components.php','css/indexStyle.css','images/eoeAll/tin_401_99_1.jpg'}
  for depth in range(6):
   print(depth,len(todo),flush=True)
   list(pool.map(fetch,sorted(todo)))
   seen|=todo
   todo={name for page in root.rglob('*.php') for name in links(page) if re.search(r'\.(php|png|jpe?g|pdf|gif)$',name,re.I)}-seen
   if not todo:break

