#!/usr/bin/env python3
"""Append the 8 yemen (wilaya) vehicles to the BlaFranat car list (h array).

Idempotent: skips if `yem-hilux` already present.
"""
import sys

ENGINE = "tekhyat/game/assets/index-BKADp_PW.js"

# id, name, blurb, mass, powerKW, powerRpm, torqueNm, torqueRpm, redline, idle, gears,
# top, wheelbase, length, width, height, frontWeight, cg, grip, agility, stiffness,
# roll, pitch, steer, turbo, diesel, cylinders, engine, gearbox, pipes, plateClass, awd
CARS = [
    ("yem-hilux", "غمارتين", "بيك أب دبل كاب · ديزل يشد على الغمة",
     1650, 110, 3600, 240, 1800, 4500, 800, 5, 145, 2.85, 5.08, 1.70, 1.81,
     .52, .66, 1.0, 6.0, 12.0, 3.4, 2.6, 3.4, False, True, 4, "2.5 D", "manual",
     [[-.55, .3]], 3, False),
    ("yem-bike", "المتر", "دراجة توصيل رشيقة · تدخل بين السيارات",
     205, 11, 7500, 11, 6500, 9000, 1400, 5, 120, 1.31, 2.07, 0.66, 1.74,
     .53, .54, .92, 9.5, 13.0, 1.0, 1.2, 4.6, False, False, 1, "125 cc", "manual",
     [[0, .18]], 1, False),
    ("yem-wagon", "العائلية", "سيدان واسعة بعتاد السقف · لعائلة كاملة",
     2130, 96, 3800, 235, 1800, 4500, 800, 5, 135, 2.73, 4.81, 1.83, 2.77,
     .51, .72, .98, 5.5, 11.5, 4.2, 3.0, 3.2, False, True, 4, "2.5 D", "manual",
     [[-.5, .32]], 1, False),
    ("yem-alpine", "دفع رباعي", "4×4 جبلي بلهجة هضاب الجزائر",
     1850, 130, 5200, 240, 2000, 5200, 850, 5, 150, 2.71, 4.87, 1.87, 2.55,
     .52, .70, 1.05, 7.0, 12.5, 3.6, 2.6, 3.5, False, True, 4, "2.8 D", "manual",
     [[-.55, .35]], 1, True),
    ("yem-patrol", "الرحّالة", "SUV كبير · دبّة بنزين وشبك سقف",
     2390, 150, 5200, 280, 2200, 5400, 850, 5, 160, 2.97, 5.19, 1.91, 2.86,
     .53, .75, 1.02, 5.5, 11.5, 4.0, 2.9, 3.3, False, True, 6, "4.0 D", "manual",
     [[-.6, .38]], 1, True),
    ("yem-hiace", "باص ركاب", "نقل جماعي · خط لودر ومكيراس وعنابة",
     2250, 85, 3800, 220, 1800, 4400, 800, 5, 115, 2.57, 4.75, 1.76, 3.00,
     .51, .73, .95, 4.5, 11.0, 4.8, 3.4, 3.1, False, True, 4, "2.5 D", "manual",
     [[-.5, .3]], 3, False),
    ("yem-truck", "شاحنة نقل", "حمولة بضائع أو وايت ماء · ثقيلة وصبورة",
     5200, 130, 3200, 500, 1400, 3800, 700, 6, 100, 3.46, 6.18, 2.15, 3.49,
     .50, .91, .92, 3.5, 10.5, 5.2, 4.0, 3.0, False, True, 6, "5.9 D", "manual",
     [[-.6, .4]], 3, False),
    ("yem-shas", "غمارة 2026", "بيك أب سنجل كاب جديد · أسرع غمارة في الولايات",
     1980, 170, 5300, 350, 2000, 5800, 850, 6, 180, 3.06, 5.25, 1.80, 1.90,
     .53, .70, 1.08, 7.5, 13.0, 3.2, 2.2, 3.6, True, False, 4, "2.0 Turbo", "manual",
     [[-.55, .32]], 3, False),
]

PAINTS = {
    "yem-hilux": "[m.white,m.black,m.silver,m.grey,m.beige]",
    "yem-bike": "[m.red,m.black,m.white,m.blue,m.yellow]",
    "yem-wagon": "[m.white,m.beige,m.silver,m.black,m.grey]",
    "yem-alpine": "[m.green,m.white,m.black,m.grey,m.beige]",
    "yem-patrol": "[m.white,m.black,m.silver,m.blue,m.grey]",
    "yem-hiace": "[m.white,m.beige,m.blue,m.silver,m.black]",
    "yem-truck": "[m.blue,m.white,m.beige,m.grey,m.green]",
    "yem-shas": "[m.white,m.black,m.red,m.grey,m.blue]",
}

JS_TRUE = "true"
JS_FALSE = "false"


def spec(c):
    (cid, name, blurb, mass, pkw, prpm, tnm, trpm, red, idle, gears, top, wb,
     length, width, height, fw, cg, grip, agi, stiff, roll, pitch, steer,
     turbo, diesel, cyl, eng, gbox, pipes, pclass, awd) = c
    pipes_js = "[" + ",".join(f"[{x},{y}]" for x, y in pipes) + "]"
    return (
        f"{{id:`{cid}`,name:`{name}`,blurb:`{blurb}`,mass:{mass},"
        f"powerKW:{pkw},powerRpm:{prpm},torqueNm:{tnm},torqueRpm:{trpm},"
        f"redline:{red},idle:{idle},gears:{gears},topSpeedKmh:{top},"
        f"wheelbase:{wb},length:{length},width:{width},height:{height},"
        f"frontWeight:{fw},cgHeight:{cg},grip:{grip},agility:{agi},"
        f"corneringStiffness:{stiff},rollDeg:{roll},pitchDeg:{pitch},"
        f"steerRate:{steer},turbo:{JS_TRUE if turbo else JS_FALSE},"
        f"diesel:{JS_TRUE if diesel else JS_FALSE},cylinders:{cyl},"
        f"engine:`{eng}`,gearbox:`{gbox}`,pipes:{pipes_js},"
        f"plateClass:{pclass},yearFrom:2015,yearTo:2026,"
        f"paints:{PAINTS[cid]},releaseSafe:!0"
        + (",awd:!0" if awd else "")
        + "}"
    )


def main():
    with open(ENGINE, encoding="utf-8") as f:
        d = f.read()
    if "`yem-hilux`" in d:
        print("already patched — nothing to do")
        return
    # نهاية المصفوفة h: آخر سيارة hatch-milano ثم }]،g={
    anchor = "],releaseSafe:!0}],g={"
    if d.count(anchor) != 1:
        print(f"!! anchor found {d.count(anchor)} times", file=sys.stderr)
        sys.exit(1)
    add = "," + ",".join(spec(c) for c in CARS)
    d = d.replace(anchor, "],releaseSafe:!0}" + add + "],g={")
    with open(ENGINE, "w", encoding="utf-8") as f:
        f.write(d)
    print(f"appended {len(CARS)} wilaya vehicles to the h array")


if __name__ == "__main__":
    main()
