#!/usr/bin/env python3
"""Dump BlaFranat car specs (h array) to JSON for the yemen-side vehicle tables."""
import json
import re
import sys

ENGINE = "tekhyat/game/assets/index-BKADp_PW.js"


def main():
    d = open(ENGINE, encoding="utf-8").read()
    # palette m={white:{name, color:0x...},...}
    m = {}
    mi = re.search(r"m=\{white:\{", d)
    if mi:
        seg = d[mi.start():d.find("},h=[", mi.start())]
        for name, body in re.findall(r"(\w+):\{name:`[^`]*`,color:(0x[0-9a-f]+|\d+)", seg):
            m[name] = int(body, 0)
    # h array entries
    h0 = d.find("h=[{id:`golf75r`")
    h1 = d.find("}],g={", h0)
    arr = d[h0:h1]
    out = {}
    idx = 0
    for block in re.finditer(r"\{id:`([^`]+)`(.*?)(?=\},\{id:|\}$)", arr, re.S):
        cid, body = block.group(1), block.group(2)

        def num(field, default=None):
            mm = re.search(field + r":([0-9.]+)", body)
            return float(mm.group(1)) if mm else default

        name = re.search(r"name:`([^`]+)`", body)
        pm = re.search(r"paints:\[m\.(\w+)", body)
        out[cid] = {
            "index": idx,
            "name": name.group(1) if name else cid,
            "mass": num("mass"),
            "topSpeedKmh": num("topSpeedKmh"),
            "cgHeight": num("cgHeight"),
            "width": num("width"),
            "length": num("length"),
            "grip": num("grip"),
            "agility": num("agility"),
            "frontWeight": num("frontWeight"),
            "paintColor": m.get(pm.group(1), 16052970) if pm else 16052970,
            "redline": num("redline"),
            "idle": num("idle"),
            "torqueNm": num("torqueNm"),
            "torqueRpm": num("torqueRpm"),
            "gears": num("gears"),
            "diesel": "diesel:!0" in body,
        }
        idx += 1
    json.dump(out, open("/tmp/bla2yem/bla_specs.json", "w"), ensure_ascii=False, indent=1)
    print(f"dumped {len(out)} specs; palette {len(m)} colors")


if __name__ == "__main__":
    main()
