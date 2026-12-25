# Laver katalog/dele-vN.json (delnumre, navne, billeder) ud fra Rebrickables API. Hent først alle sider til rb/ (parts, minifigs, colors; page_size=1000, 1 kald/sek.).
# Kør i mappen, hvor rb/ ligger. Nyt katalog: ny fil dele-v2.json + ret KATALOG i js/data.js.
import json,glob,gzip,collections
P='https://cdn.rebrickable.com/media/'
dele=[];figs=[];seen=set();udenbl=0;st=collections.Counter()
for f in sorted(glob.glob('rb/parts-*.json')):
    for p in json.load(open(f))['results']:
        if p['part_cat_id'] in (58,66,78): continue
        bl=p['external_ids'].get('BrickLink') or []
        rb=p['part_num']
        if bl: nr=rb if rb in bl else bl[0]
        else: nr=rb; udenbl+=1
        u=(p['part_img_url'] or '').replace(P,'')
        st[u.split('/')[1] if u else 'ingen']+=1
        if u.startswith('parts/ldraw/'): u=''
        elif u.startswith('parts/photos/'): u='f'+u[13:]
        elif u.startswith('parts/elements/'): u='e'+u[15:]
        dele.append('\t'.join([nr,'' if rb==nr else rb,p['name'].replace('\t',' '),u]).rstrip('\t'))
for f in sorted(glob.glob('rb/minifigs-*.json')):
    for m in json.load(open(f))['results']:
        u=(m['set_img_url'] or '').rsplit('/',1)[-1]
        figs.append('\t'.join([m['set_num'],m['name'].replace('\t',' '),u]).rstrip('\t'))
far=json.load(open('rb/colors.json'))['results']; fm={}
for c in far:
    for i in ((c['external_ids'].get('BrickLink') or {}).get('ext_ids') or []):
        if i is not None: fm.setdefault(i,c['id'])
o=json.dumps({'dele':'\n'.join(dele),'figurer':'\n'.join(figs),'farver':fm},ensure_ascii=False,separators=(',',':'))
open('dele-katalog.json','w').write(o)
print(len(dele),len(figs),'uden BL',udenbl,st,len(o)/1e6,len(gzip.compress(o.encode()))/1e6)
print([d for d in dele if d.split('\t')[2] in('Plate 1 x 6','Brick 2 x 4')], figs[:2])
