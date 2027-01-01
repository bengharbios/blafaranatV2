import json, math, os, time, urllib.parse, urllib.request
D = 'tools/tlemcen'
def get(url, data=None, h=None, raw=False):
    rq = urllib.request.Request(url, data=data, headers={'User-Agent': 'blafaranat/1.0', **(h or {})})
    for i in range(4):
        try:
            with urllib.request.urlopen(rq, timeout=120) as r:
                return r.read() if raw else json.load(r)
        except Exception as e:
            err = e; time.sleep(8 * (i + 1))
    raise err
def dist(a, b):
    return 6371000 * math.hypot(math.radians(b[0]-a[0]) * math.cos(math.radians(a[1])), math.radians(b[1]-a[1]))
line = json.load(open('tools/mapillary/coverage.geojson'))['features'][0]['geometry']['coordinates']
pts, s = [], 0.0   # نقطة كل 25 م من الكيلومتر 9.2 إلى 19.3
nxt = 9200.0
for a, b in zip(line, line[1:]):
    d = dist(a, b)
    while d and nxt <= s + d and nxt <= 19300:
        t = (nxt - s) / d
        pts.append([a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t]); nxt += 25
    s += d
ele = []
for i in range(0, len(pts), 100):
    q = '|'.join(f'{y:.6f},{x:.6f}' for x, y in pts[i:i+100])
    ele += [r['elevation'] for r in get('https://api.opentopodata.org/v1/srtm30m?locations=' + q)['results']]
    time.sleep(1.2)
xs, ys = [p[0] for p in pts], [p[1] for p in pts]
box = f'{min(ys)-.003},{min(xs)-.003},{max(ys)+.003},{max(xs)+.003}'
ql = f'[out:json][timeout:90];(way[building]({box});way[natural~"wood|water|cliff|scrub"]({box});way[landuse~"forest|orchard|residential"]({box});way[bridge]({box});way[tunnel]({box});way[waterway]({box});node[natural~"tree|peak"]({box});node[waterway=waterfall]({box});way[highway]({box}););out tags geom;'
osm = get('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': ql}).encode())['elements']
json.dump({'points': pts, 'ele': ele, 'osm': osm}, open(D + '/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
os.makedirs(D + '/img', exist_ok=True)
H = {'Authorization': 'OAuth ' + os.environ['MAPILLARY_TOKEN']}
meta = []
for i in range(0, len(pts), 8):
    x, y = pts[i]
    r = get(f'https://graph.mapillary.com/images?bbox={x-.0004},{y-.0004},{x+.0004},{y+.0004}&limit=20&fields=id,captured_at,thumb_1024_url,creator', h=H).get('data', [])
    if not r: continue
    m = max(r, key=lambda v: v.get('captured_at', 0))
    open(f'{D}/img/{i*25//100:03d}.jpg', 'wb').write(get(m['thumb_1024_url'], raw=True))
    meta.append({'km': round(9.2 + i*.025, 1), 'id': m['id'], 'by': m.get('creator', {}).get('username'), 'at': m.get('captured_at')})
json.dump(meta, open(D + '/img/credits.json', 'w'))
print(len(pts), 'points', len(osm), 'osm', len(meta), 'images', min(ele), max(ele))
