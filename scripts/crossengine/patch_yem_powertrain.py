#!/usr/bin/env python3
"""Add To[] powertrain entries for the 19 dz cars + drop the Zt/at diagnostics."""
import json
import math
import sys

GAME = "tekhyat/yemen-simulator/play/v15-spqcuqq/assets/game-C78W_8aj.js"
DZ_ORDER = ["golf75r", "golf85r", "golf7", "clio4-gtline", "ibiza-fr",
            "peugeot-208-gtline", "polo-mk6", "leon-fr", "cupra", "audi-rs3",
            "audi-a3-8v", "renault-symbol", "picanto-gtline", "doblo-2025",
            "renault-master", "geely-coolray", "mg5", "hatch-ace", "hatch-milano"]


def torque_curve(spec):
    """منحنى العزم (نيوتن·متر) لكل 500 لفة/دقيقة."""
    redline = int(spec["redline"])
    idle = int(spec["idle"])
    peak_rpm = int(spec["torqueRpm"])
    peak = spec["torqueNm"]
    n = math.ceil(redline / 500) + 2
    out = []
    for i in range(n):
        rpm = i * 500
        if rpm < idle:
            out.append(0.0)
            continue
        if rpm <= peak_rpm:
            s = 0.62 + 0.38 * (rpm - idle) / max(1, peak_rpm - idle)
        else:
            s = max(0.35, 1 - 0.55 * (rpm - peak_rpm) / max(1, redline * 1.08 - peak_rpm))
        out.append(round(peak * s, 1))
    out[-1] = 0.0
    return out


def gear_ratios(spec):
    g = int(spec["gears"])
    top = 0.84 if spec["topSpeedKmh"] > 210 else 1.0 if spec["diesel"] else 0.95
    first = 4.35 if spec["diesel"] else 3.6
    r = first
    step = (first / top) ** (1 / (g - 1))
    ratios = []
    for i in range(g):
        ratios.append(round(r, 3))
        r /= step
    return ratios


def make_entry(cid, spec, radius):
    ratios = gear_ratios(spec)
    redline = int(spec["redline"])
    top_speed_ms = spec["topSpeedKmh"] / 3.6
    # reduction = (redline/60)*(2π*radius)/(ratio_top*topSpeed)
    reduction = (redline / 60) * (2 * math.pi * radius) / (ratios[-1] * top_speed_ms)
    reduction = round(min(7.5, max(2.8, reduction)), 2)
    drag = round(spec["torqueNm"] * 0.136, 1)
    return (f'"{cid}":{{idle:{int(spec["idle"])},redline:{redline},'
            f'launch:{int(spec["torqueRpm"])},reduction:{reduction},efficiency:.86,'
            f'ratio:[{",".join(str(r) for r in ratios)}],'
            f'reverse:{round(ratios[0] * 1.1, 2)},'
            f'curve:[{",".join(str(v) for v in torque_curve(spec))}],'
            f'up:{int(redline * 0.82)},down:{int(redline * 0.32)},'
            f'shiftTime:{0.2 if not spec["diesel"] else 0.3},drag:{drag}}}')


def main():
    specs = json.load(open("/tmp/bla2yem/bla_specs.json"))
    meta = {m["id"]: m for m in json.load(open("/tmp/bla2yem/dz_meta.json"))}
    d = open(GAME, encoding="utf-8").read()

    if '"dz-golf75r":{idle:' in d:
        print("To already patched")
    else:
        entries = []
        for c in DZ_ORDER:
            entries.append(make_entry("dz-" + c, specs[c], meta["dz-" + c]["info"]["radius"]))
        old = "shiftTime:.16,drag:1.85}},O8="
        assert d.count(old) == 1, "To anchor missing"
        new = "shiftTime:.16,drag:1.85}," + ",".join(entries) + "},O8="
        d = d.replace(old, new)
        print(f"To +{len(entries)} powertrains")

    # أزل أدوات التشخيص المؤقتة (نبقي تجاوز ready)
    diag_at = 'function at(O=!1){var Mt;console.log("BLFDBG at() N=",JSON.stringify(N),"st=",st,"ready=",h.ready(at));if(N){N.start=O;return}if(st||!h.ready(at))return;'
    clean_at = 'function at(O=!1){var Mt;if(N){N.start=O;return}if(st||!h.ready(at))return;'
    if diag_at in d:
        d = d.replace(diag_at, clean_at)
        print("at() diag removed")
    diag_zt = 'function Zt(O,et){try{console.log("BLFDBG zt1 dispose");g.dispose();console.log("BLFDBG zt2 new Ui");g=new Ui(c.map,Q.auto,O,Q.vehicle);console.log("BLFDBG zt3 traffic");g.traffic=new gu(O);console.log("BLFDBG zt4 prepare");k=!1,g.prepare();console.log("BLFDBG zt5 clear");c.clear();console.log("BLFDBG zt6 reset");_=0,T=void 0,d==="title"&&(u==null||u.startDrive());console.log("BLFDBG zt7 J drive");J("drive");console.log("BLFDBG zt8 introduce");Ct==null||Ct.introduce(),et&&J("pause");console.log("BLFDBG zt9 done")}catch(e){console.log("BLFDBG ZT THREW",(e&&e.message)||e),console.log((e&&e.stack)||"")}}'
    clean_zt = 'function Zt(O,et){g.dispose(),g=new Ui(c.map,Q.auto,O,Q.vehicle),g.traffic=new gu(O),k=!1,g.prepare(),c.clear(),_=0,T=void 0,d==="title"&&(u==null||u.startDrive()),J("drive"),Ct==null||Ct.introduce(),et&&J("pause")}'
    if diag_zt in d:
        d = d.replace(diag_zt, clean_zt)
        print("Zt diag removed")

    open(GAME, "w", encoding="utf-8").write(d)


if __name__ == "__main__":
    main()
