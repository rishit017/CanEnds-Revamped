"""Compile the site mirror. No conversions, inferred forces or nominal/outer substitutions."""
from fetch import root,base
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import quote
import shutil,re,json
from PIL import Image
out=Path('public/assets')
out.mkdir(parents=True,exist_ok=True)
Path('src').mkdir(exist_ok=True)
issues=[]
assets={}
def doc(name):
 return BeautifulSoup((root/name).read_text(encoding='utf-8-sig'),'lxml')
def clean(el):return ' '.join(el.get_text(" ",strip=True).split())
def photo(src,name='',keep=False):
 if not src:return ''
 p=root/src
 if not p.exists():
  issues.append('Missing asset '+src)
  return ''
 if src in assets:return assets[src]
 name=name or p.stem
 dest=out/(name+(p.suffix.lower() if keep else '.webp'))
 if keep:shutil.copyfile(p,dest)
 else:
  im=Image.open(p);im.thumbnail((1280,1200));im.save(dest,quality=89)
 assets[src]='/assets/'+dest.name
 return assets[src]
def spec(table,title,cols=None):
 # Preserve every cell, including missing trailing fields and publisher's abbreviations.
 rows=[[clean(c) for c in tr.select('td')] for tr in table.select('tr') if tr.td]
 heads=[clean(h) for h in table.select('th')]
 if cols is None:
  if 'Ring' in heads or 'Functional Specification' in heads:
   a,b=heads[-2:]
   cols=[a,'Value',b,'Value']
  elif len(rows[0])==4:
   cols=['Dimension','Value']
   rows=[r[i:i+2] for r in rows for i in range(0,len(r),2)]
  else:cols=heads[-2:]
 assert all(len(r)<=len(cols) for r in rows),(title,rows,cols)
 return dict(title=title,columns=cols,rows=rows)
result=[]
for slug,page,types in [
 ('easy','easy-open-ends',['Round full aperture','Rectangle full aperture','Oval full aperture','Pour aperture','Aluminium full aperture','Aluminium pour aperture']),
 ('peel','peel-off-ends',['Peel Off Ends']),
 ('beverage','bev-ends',['Ring Pull Tab','Stay On Tab']),
 ('lever','penny-lever-ends',['Penny Lever Ends']),
 ('sanitary','sanitary-ends',['Sanitary Ends'])]:
 s=doc(page+'.php')
 groups={}
 for el in s.select('.proBor'):
  head=clean(el.find_previous('h1'))
  typ=groups.setdefault(head,types[len(groups)] if head not in groups else groups[head])
  model,size=re.match(r'(\S+)\s*\((.+)\)',clean(el.p)).groups()
  key=slug+'-'+str(types.index(typ)+1)+'-'+model.lower()
  link=el.a.get('href') or ''
  specs=[];warn=''
  if link:
   specdoc=doc(link)
   for table in specdoc.select('table'):
    specs.append(spec(table,clean(table.find_previous('h1'))))
   assert specs,link
  if slug=='sanitary' and model=='305':warn='The size list gives 80.5mm and the linked sheet says 80mm. Please confirm the nominal size before ordering.'
  if link and model in ['202W','206N']:warn='The linked specification omits the letter suffix. Confirm the exact variant with Can Ends.'
  if model=='401S':warn='The photo label says aluminium. The specification page lists Tinplate and TFS. Confirm the material before ordering.'
  src=el.img['src']
  if key=='easy-1-401':src=el.img['data-zoom-image']
  material=' / '.join(dict.fromkeys(x['title'].split()[0] for x in specs if x['title'].split()[0] in ('Tinplate','TFS','Aluminium')))
  if not material:
   material={'sanitary':'Tinplate / TFS (family)','beverage':'Aluminium (family)'}.get(slug,'')
   if slug=='easy':material='Aluminium' if typ.startswith('Aluminium') else ('Tinplate (photo label)' if 'Tinplate' in el.img.get('alt','') else '')
  result.append(dict(id=key,family=slug,type=typ,model=model,size=size,material=material,photo=photo(src,key),source=base+(link or page+'.php'),listing=base+page+'.php',tables=specs,note=warn))
 assert list(groups.values())==types
assert len(result)==86
for i,p in enumerate(doc('beverage-can.php').select('.panel-default')):
 title=clean(p.h4)
 can=i<4
 typ='Beverage Cans' if can else 'Beverage packaging sheets'
 value=title.split(':')[-1].strip()
 key=('drink' if can else 'opening')+'-'+str(i+1)
 link=base+'beverage-can.php'
 note='Check the original units, capacities and inch tolerances with Can Ends before use. Values are shown as published.' if can else 'The source does not specify units for every field. Confirm these with Can Ends.'
 result.append(dict(id=key,family='drink' if can else 'beverage',type=typ,model=value.split()[0] if can else value,size=value.split(' X ',1)[-1] if can else '',material='' if can else 'Aluminium (family)',photo=photo(p.img['src'],key) if p.img else '',source=link+'#'+p.find(class_='panel-collapse')['id'],listing=link,tables=[spec(p.table,title,[clean(h) for h in p.table.select('th')])],note=note))
assert len(result)==94
for name,file in {'logo':'CanEnds_Open logo-02.png','favicon':'favicon.png','brochure':'cebrochure.pdf','iso':'CANENDS - ISO 9001.jpg','haccp':'CANENDS - HACCP.jpg','fssc':'CANENDS - FSSC 22000.jpg'}.items():photo('images/'+file,name,True)
for name,file in {'easy':'eoe02.jpg','peel':'poe01_1.jpg','beverage':'be02.jpg','lever':'ple01_1.jpg','sanitary':'se01_1.jpg','irregular':'allEoe.png','general':'canImg01.jpg','fish':'2pcFish.jpg','dingey':'dingleyCans.png','round':'roundedCans.jpg','drink':'bev-can.jpg','company':'aboutUs.jpg','products':'abTintree.jpg','packaging':'canPackaging.jpg'}.items():photo('images/'+file,name)
for i in range(3,9):photo('images/materialImage%02d.jpg'%i,'material'+str(i))
gallery=[]
for name in ['news-events','media']:
 for i,el in enumerate(doc(name+'.php').select('img')[1:]):
  head=el.find_previous(['h1','h2','h3'])
  if not head:continue
  gallery.append(dict(title=clean(head),page=name,photo=photo(el['src'],name+str(i))))
for dest,data in [('src/catalogue',result),('src/gallery',gallery),('audit/assets',{v:base+quote(k) for k,v in assets.items()})]:
 Path(dest+'.json').write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding='utf8')
for p in result:
 if not p['tables']:issues.append(p['id']+' – no linked sheet')
 if p['note']:issues.append(p['id']+' – '+p['note'])
Path('audit/gaps.txt').write_text('\n'.join(issues),encoding='utf8')
print(len(result),'entries',sum(len(e['tables']) for e in result),'tables',len(assets),'files',len(gallery),'archive photos')
print([g for g in issues if g.startswith('Missing')])

