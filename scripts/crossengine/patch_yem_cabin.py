#!/usr/bin/env python3
"""إكمال جداول محرك الولايات لسيارات dz: الأعطال Js، ارتفاع الكاميرا Fd،
كاميرا القمرة ld، ومصانع القمرة af. كلها تُقرأ في مسار اللاعب."""
import sys

GAME = "tekhyat/yemen-simulator/play/v15-spqcuqq/assets/game-C78W_8aj.js"

DZ = ["golf75r", "golf85r", "golf7", "clio4-gtline", "ibiza-fr",
      "peugeot-208-gtline", "polo-mk6", "leon-fr", "cupra", "audi-rs3",
      "audi-a3-8v", "renault-symbol", "picanto-gtline", "doblo-2025",
      "renault-master", "geely-coolray", "mg5", "hatch-ace", "hatch-milano"]

# ارتفاع ريج الكاميرا (بوصة تقريبية مثل الجدول الأصلي)
FD = {
    "golf75r": .84, "golf85r": .84, "golf7": .84, "clio4-gtline": .8,
    "ibiza-fr": .8, "peugeot-208-gtline": .8, "polo-mk6": .8, "leon-fr": .85,
    "cupra": .85, "audi-rs3": .84, "audi-a3-8v": .85, "renault-symbol": .8,
    "picanto-gtline": .78, "doblo-2025": .9, "renault-master": .95,
    "geely-coolray": .86, "mg5": .84, "hatch-ace": .78, "hatch-milano": .76,
}

# قالب قمرة سيدان (wagon) وقالب فان (hiace)
LD_SEDAN = "{start:-2.18,end:2.383,belt:1.112,cap:1.861,rake:.403,back:.081,front:-1.065,posts:[.046,1.117],inset:.115}"
LD_VAN = "{start:-2.189,end:2.344,belt:1.086,cap:2.065,rake:.448,back:.073,front:-2.208,posts:[-.995,.196,1.353],inset:.068}"
LD = {c: (LD_VAN if c in ("doblo-2025", "renault-master") else LD_SEDAN) for c in DZ}

# مصنع القمرة: سيدان صغيرة=ef(wagon) · رياضية=tf(shas) · ديزل=K5(hilux) · فان=of(hiace) · ماستر=rf(truck)
AF = {
    "golf75r": "tf", "golf85r": "tf", "cupra": "tf", "audi-rs3": "tf",
    "geely-coolray": "tf", "mg5": "tf",
    "golf7": "K5", "leon-fr": "K5", "audi-a3-8v": "K5", "clio4-gtline": "K5",
    "ibiza-fr": "ef", "peugeot-208-gtline": "ef", "polo-mk6": "ef",
    "renault-symbol": "ef", "picanto-gtline": "ef", "hatch-ace": "ef",
    "hatch-milano": "ef",
    "doblo-2025": "of", "renault-master": "rf",
}


def main():
    d = open(GAME, encoding="utf-8").read()
    if '"dz-golf75r":ui' in d:
        print("already patched")
        return

    def patch(old, new, label):
        nonlocal d
        assert d.count(old) == 1, f"anchor missing: {label}"
        d = d.replace(old, new)
        print("patched:", label)

    # Js — قيم ui الافتراضية لكل سيارات dz
    js_entries = ",".join(f'"{ "dz-" + c }":ui' for c in DZ)
    patch("shear:14,hub:11}}", "shear:14,hub:11}," + js_entries + "}", "Js")

    # Fd — ارتفاع الكاميرا
    fd_entries = ",".join(f'"{ "dz-" + c }":{FD[c]}' for c in DZ)
    patch("Fd={bike:.945,hilux:.752,wagon:.842,alpine:.876,patrol:.832,hiace:.876,truck:.972,shas:.98}",
          "Fd={bike:.945,hilux:.752,wagon:.842,alpine:.876,patrol:.832,hiace:.876,truck:.972,shas:.98," + fd_entries + "}",
          "Fd")

    # ld — كاميرا القمرة
    ld_entries = ",".join(f'"{ "dz-" + c }":{LD[c]}' for c in DZ)
    patch("ld={wagon:{", "ld={" + ld_entries + ",wagon:{", "ld")

    # af — مصنع القمرة
    af_entries = ",".join(f'"{ "dz-" + c }":{AF[c]}' for c in DZ)
    patch("af={hilux:K5,shas:tf,wagon:ef,alpine:nf,patrol:sf,hiace:of,truck:rf}",
          "af={hilux:K5,shas:tf,wagon:ef,alpine:nf,patrol:sf,hiace:of,truck:rf," + af_entries + "}",
          "af")

    open(GAME, "w", encoding="utf-8").write(d)


if __name__ == "__main__":
    main()
