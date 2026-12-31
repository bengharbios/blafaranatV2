#!/usr/bin/env python3
"""Patch the yemen (wilaya) engine bundles to accept the 19 BlaFranat cars.

- real-JHhUnF3_.js : pe vehicle file map + exclude dz-* from the preload list Y
- game-C78W_8aj.js : we (allow list + garage buttons), $n (names), Vc (photos),
                     Ys (garage stats), u8 (default paints), g1 (style choice), Yt (physics)
Idempotent: skips when dz-golf75r is already present.
"""
import json
import sys

A = "tekhyat/yemen-simulator/play/v15-spqcuqq/assets"
REAL = f"{A}/real-JHhUnF3_.js"
GAME = f"{A}/game-C78W_8aj.js"

AR_NAMES = {
    "golf75r": "غولف 7.5 R", "golf85r": "غولف 8.5 R", "golf7": "غولف 7.5",
    "clio4-gtline": "كليو 4", "ibiza-fr": "إيبيزا FR", "peugeot-208-gtline": "بيجو 208",
    "polo-mk6": "بولو", "leon-fr": "ليون FR", "cupra": "كوبرا 300",
    "audi-rs3": "أودي RS3", "audi-a3-8v": "أودي A3", "renault-symbol": "سمبول",
    "picanto-gtline": "بيكانتو", "doblo-2025": "دولو 2025", "renault-master": "رينو ماستر",
    "geely-coolray": "كولراي", "mg5": "MG 5", "hatch-ace": "آس 1.4", "hatch-milano": "ميلانو 95",
}

DZ_ORDER = list(AR_NAMES)  # نفس ترتيب h في محرك بلا فرانات


def js_str(s):
    return json.dumps(s, ensure_ascii=False)


def main():
    meta = {m["id"]: m for m in json.load(open("/tmp/bla2yem/dz_meta.json"))}
    specs = json.load(open("/tmp/bla2yem/bla_specs.json"))
    dz = ["dz-" + c for c in DZ_ORDER]

    # ---------- real chunk ----------
    d = open(REAL, encoding="utf-8").read()
    if '"dz-golf75r"' not in d:
        old = 'truck:[Le,Ee],bike:[Pe,Re]},Y=Object.keys(pe);'
        assert d.count(old) == 1, "pe anchor not found"
        entries = ",".join(f'"{v}":[new URL("{v}-0.bin",import.meta.url).href,new URL("{v}-0.bin",import.meta.url).href]' for v in dz)
        new = 'truck:[Le,Ee],bike:[Pe,Re],' + entries + '},Y=Object.keys(pe).filter(e=>!e.startsWith("dz-"));'
        d = d.replace(old, new)
        open(REAL, "w", encoding="utf-8").write(d)
        print(f"real: pe +{len(dz)} vehicles, preload list excludes dz-*")
    else:
        print("real: already patched")

    # ---------- game chunk ----------
    d = open(GAME, encoding="utf-8").read()
    if '"dz-golf75r"' in d:
        print("game: already patched")
        return

    def patch(old, new, label):
        nonlocal d
        assert d.count(old) == 1, f"anchor missing: {label}"
        d = d.replace(old, new)
        print("game:", label)

    # we — قائمة السماح + أزرار الكراج
    patch('we=[...$2,"wagon","alpine","patrol","hiace","truck",mn]',
          'we=[...$2,"wagon","alpine","patrol","hiace","truck",mn,' +
          ",".join(js_str(v) for v in dz) + "]", "we")

    # $n — الأسماء العربية
    old = 'shas:"غمارة 2026"}'
    add = ",".join(f'{js_str("dz-"+c)}:{js_str(AR_NAMES[c])}' for c in DZ_ORDER)
    patch(old, 'shas:"غمارة 2026",' + add + "}", "$n")

    # Vc — صور أزرار الكراج (لقطات الكراج الحقيقية من لعبتنا)
    old = "Vc={hilux:F4,bike:P4,wagon:E4,alpine:R4,patrol:C4,hiace:_4,truck:T4,shas:A4}"
    add = ",".join(f'{js_str("dz-"+c)}:{js_str(f"/img/cars/car{specs[c]["index"]}.png")}' for c in DZ_ORDER)
    patch(old, old[:-1] + "," + add + "}", "Vc")

    # Ys — إحصائيات الكراج
    stats = []
    for c in DZ_ORDER:
        s = specs[c]
        speed = int(round(s["topSpeedKmh"]))
        brakes = int(min(100, max(40, 40 + s["grip"] * 35)))
        handling = int(min(100, max(40, 45 + s["agility"] * 4.5)))
        stats.append(f'"{ "dz-" + c }":{{speed:{speed},brakes:{brakes},handling:{handling}}}')
    patch("Ys={hilux:{speed:145,brakes:80,handling:80}",
          "Ys={hilux:{speed:145,brakes:80,handling:80}," + ",".join(stats),
          "Ys")

    # u8 — اللون الافتراضي لكل سيارة
    add = ",".join(f'{js_str("dz-"+c)}:[{specs[c]["paintColor"]}]' for c in DZ_ORDER)
    patch("u8={wagon:[14600096,15920864,11574905]", "u8={wagon:[14600096,15920864,11574905]," + add, "u8")

    # g1 — اختيار الهيئة
    add = ",".join(f'{js_str("dz-"+c)}:{{label:"الهيئة",choices:["أصلي"]}}' for c in DZ_ORDER)
    patch('shas:{label:"تجهيز الحوض",choices:["رالي","فارغ","رحلات"]}',
          'shas:{label:"تجهيز الحوض",choices:["رالي","فارغ","رحلات"]},' + add, "g1")

    # Yt — الفيزياء
    yt = []
    for c in DZ_ORDER:
        m = meta["dz-" + c]
        s = specs[c]
        length = s["length"] or m["length"]
        width = s["width"] or (m["info"]["track"] * 2)
        axle, track, radius = m["info"]["axle"], m["info"]["track"], m["info"]["radius"]
        overhang = max(0.3, (length - 2 * axle) / 2)
        mass = int(s["mass"] or m["mass"])
        centre = s["cgHeight"] or m["cg"]
        bias = round((s["frontWeight"] or 0.5) - 0.5, 3)
        sag = 0.1 if mass > 2500 else 0.08
        gy = [round(length * 0.28, 3), round(length * 0.30, 3), round(width * 0.37, 3)]
        yt.append(f'"{ "dz-" + c }":{{halfWidth:{round(width/2,3)},front:{round(overhang,3)},'
                  f'rear:{round(overhang,3)},axle:{axle},track:{track},radius:{radius},'
                  f'mass:{mass},centre:{centre},bias:{bias},sag:{sag},gyration:[{gy[0]},{gy[1]},{gy[2]}]}}')
    patch("gyration:[1.39,1.48,.7]}},ui=", "gyration:[1.39,1.48,.7]}," + ",".join(yt) + "},ui=", "Yt")

    open(GAME, "w", encoding="utf-8").write(d)


if __name__ == "__main__":
    main()
