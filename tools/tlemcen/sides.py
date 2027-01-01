import json, math, time, urllib.request
F = 'tools/tlemcen/data.json'
d = json.load(open(F)); p = d['points']; ll = []
for i in range(0, len(p), 2):
    a, b = p[max(0, i-1)], p[min(len(p)-1, i+1)]
    k = math.cos(math.radians(p[i][1])); tx, ty = (b[0]-a[0])*k, b[1]-a[1]; n = math.hypot(tx, ty) or 1
    for off in (-220, -70, -30, 30, 70, 220):   # سالب = يسار
        ll.append((p[i][1] + tx/n*-off/111320, p[i][0] - ty/n*-off/111320/k))
out = []
for i in range(0, len(ll), 100):
    q = '|'.join(f'{y:.6f},{x:.6f}' for y, x in ll[i:i+100])
    rq = urllib.request.Request('https://api.opentopodata.org/v1/srtm30m?locations=' + q, headers={'User-Agent': 'blafaranat/1.0'})
    out += [r['elevation'] for r in json.load(urllib.request.urlopen(rq, timeout=90))['results']]
    time.sleep(1.3)
d['sides'] = [out[i:i+6] for i in range(0, len(out), 6)]
json.dump(d, open(F, 'w'), ensure_ascii=False, separators=(',', ':'))
