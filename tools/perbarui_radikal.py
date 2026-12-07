#!/usr/bin/env python3
"""Memperbarui contoh di menu 汉字 > 部首 (radikal) dengan kosakata HSK 1-6 yang sekarang ada di situs.

Data radikal (data/hanzi.json, kunci "rad") semula hanya memakai 1.200 kata HSK 1-4. Skrip ini menghitung ulang
contoh tiap radikal dari seluruh kosakata jalur HSK di index.html (level 1-4, 7 = HSK 5, 8 = HSK 6). Kosakata teknis
TIDAK dipakai: isi penuhnya dikunci di server n8n dan repo ini publik (lihat tools/pasang_teknis.py).

Aturan:
  - Contoh HSK 1-4 hasil kurasi sebelumnya (baris dengan level <= 4) dipertahankan apa adanya.
  - Contoh baru hanya dari huruf yang pertama kali muncul di HSK 5 atau HSK 6 (huruf yang sudah ada di HSK 1-4
    dianggap sudah dinilai oleh kurasi lama).
  - Contoh huruf (ex): radikal atau bentuk lainnya (vr) harus berperan sebagai penanda makna (semantic) pada huruf
    bertipe pictophonetic di kamus Make Me a Hanzi. Huruf yang memuat radikal hanya sebagai penanda bunyi, atau
    yang penjelasan asal-usulnya tidak pasti, tidak diambil. Satu kata hanya dipakai sekali. Total paling banyak 5.
    Kamus itu kadang keliru, jadi ada daftar pengecualian di bawah (KECUALI_HURUF dan seterusnya), tiap barisnya
    sudah diperiksa satu per satu.
  - Berdiri sebagai huruf (sd): kata HSK 5-6 yang memuat huruf radikal itu sendiri (kata yang sama persis diutamakan),
    total paling banyak 2.
  - Urutan pilihan: level lebih rendah, kata resmi sebelum kata tambahan buku (c[7]=1), kata satu huruf, kata lebih
    pendek, lalu urutan di D.
  - "hk" bernilai 1 bila radikal punya contoh (ex atau sd) di kosakata HSK 1-6.
Aman dijalankan ulang: baris level 5 dan 6 dibuang dulu, lalu dihitung lagi dari index.html.

Pakai:
  python3 tools/perbarui_radikal.py --kamus /jalur/makemeahanzi/dictionary.txt
Kamus: https://github.com/skishore/makemeahanzi (berkas dictionary.txt). Kamus hanya dipakai untuk menghitung dan
tidak ikut masuk repo.
"""
import argparse
import json
import sys

LEVEL_HSK = {1: 1, 2: 2, 3: 3, 4: 4, 7: 5, 8: 6}   # kode level di D -> nomor HSK yang ditampilkan
MAKS_EX = 5
MAKS_SD = 2
IDC = set("⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻？")

# Pengecualian hasil pemeriksaan manual (nomor radikal Kangxi seperti di data/hanzi.json).
# Huruf yang di kamus tercatat dengan penanda makna keliru, atau radikalnya hanya penanda bunyi / bagian lain:
KECUALI_HURUF = {
    ("一", "丛"), ("十", "华"),   # bukan penanda makna
    ("广", "扩"),                 # 扩: penanda maknanya 扌, bukan 广
    ("龙", "袭"),                 # 袭: penanda maknanya 衣, 龙 hanya bunyi
    ("户", "屏"),                 # 屏: tercatat di bawah 尸
    ("止", "卸"),                 # 卸: tercatat di bawah 卩
    ("彐", "寻"),                 # 寻: tercatat di bawah 寸
    ("艮", "艰"),                 # 艰: tercatat di bawah 又
}
# Bentuk yang sebenarnya milik radikal lain: 月 (bulan) bukan ⺼ (daging, milik 肉); 斗 (191, 鬥) memakai gambar yang
# sama dengan 斗 (68), dan 八 di 廾 (55) milik 八 (12).
KECUALI_BENTUK = {74: {"⺼"}, 191: {"斗"}, 55: {"八"}}
# 阝 dipakai dua radikal: 邑 ada di sisi kanan huruf, 阜 di sisi kiri.
POSISI = {163: "kanan", 170: "kiri"}
# Radikal yang gambarnya identik dengan radikal lain: tidak diberi contoh baru (contoh lama tetap).
TANPA_BARU = {191}


def baca_d(path):
    s = open(path, encoding="utf-8").read()
    a = s.index("const DATA=") + len("const DATA=")
    b = s.index("const D=DATA.D,CH=DATA.CH;")
    return json.loads(s[a:b].strip().rstrip(";"))["D"]


def baca_kamus(path):
    kamus = {}
    for baris in open(path, encoding="utf-8"):
        j = json.loads(baris)
        kamus[j["character"]] = j
    return kamus


def cjk(c):
    return "一" <= c <= "鿿" or "㐀" <= c <= "䶿"


def penanda_makna(kamus, c, bentuk, posisi=None):
    """True bila radikal (salah satu bentuknya) adalah penanda makna pada huruf c."""
    d = kamus.get(c)
    if not d:
        return False
    dec = d.get("decomposition", "")
    urut = [k for k in dec if k not in IDC and k != c]
    if not set(urut) & bentuk:
        return False
    if posisi:
        if not dec.startswith("⿰") or len(urut) != 2:
            return False
        if urut[-1 if posisi == "kanan" else 0] not in bentuk:
            return False
    et = d.get("etymology") or {}
    return et.get("type") == "pictophonetic" and et.get("semantic") in bentuk


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--kamus", required=True, help="dictionary.txt dari makemeahanzi (di luar repo)")
    ap.add_argument("--html", default="index.html")
    ap.add_argument("--hanzi", default="data/hanzi.json")
    ap.add_argument("--cek", action="store_true", help="hanya tampilkan ringkasan, jangan menulis berkas")
    a = ap.parse_args()

    D = baca_d(a.html)
    kamus = baca_kamus(a.kamus)
    kosakata = [(i, x) for i, x in enumerate(D) if x[3] in LEVEL_HSK and x[0]]
    print(f"kosakata jalur HSK: {len(kosakata)} kata", file=sys.stderr)

    # per huruf: level terendah dan daftar kata yang memuatnya
    kata_huruf = {}
    for i, x in kosakata:
        for c in dict.fromkeys(ch for ch in x[0] if cjk(ch)):      # urut kemunculan, supaya hasil selalu sama
            kata_huruf.setdefault(c, []).append((i, x))

    def kunci(i, x, c):
        tambahan = 1 if len(x) > 7 and x[7] == 1 else 0
        return (LEVEL_HSK[x[3]], tambahan, 0 if x[0] == c else 1, len(x[0]), i)

    level_min = {c: min(LEVEL_HSK[x[3]] for _, x in ws) for c, ws in kata_huruf.items()}

    hz = json.load(open(a.hanzi, encoding="utf-8"))
    ringkas = {"ex_baru": 0, "sd_baru": 0, "hk_naik": [], "tetap_jarang": []}
    for r in hz["rad"]:
        bentuk = ({r["h"], r["k"]} | {v[0] for v in r["vr"] if len(v[0]) == 1}) - KECUALI_BENTUK.get(r["n"], set())
        sendiri = {r["h"], r["k"]}
        baru_ok = r["n"] not in TANPA_BARU

        # ---- contoh huruf ----
        ex = [e for e in r["ex"] if e[4] <= 4]
        n_ex_lama = len(ex)
        dipakai = {e[1] for e in ex}
        calon = []
        for c, lv in level_min.items():
            if not baru_ok or lv < 5 or c in sendiri or c in {e[0] for e in ex}:
                continue
            if (r["h"], c) in KECUALI_HURUF or not penanda_makna(kamus, c, bentuk, POSISI.get(r["n"])):
                continue
            i, x = min(kata_huruf[c], key=lambda t: kunci(t[0], t[1], c))
            calon.append((kunci(i, x, c), c, x))
        calon.sort(key=lambda t: t[0])
        for _, c, x in calon:
            if len(ex) >= MAKS_EX:
                break
            if x[0] in dipakai:
                continue
            dipakai.add(x[0])
            ex.append([c, x[0], x[1], x[2], LEVEL_HSK[x[3]]])
            ringkas["ex_baru"] += 1

        # ---- berdiri sebagai huruf ----
        sd = [s for s in r["sd"] if s[3] <= 4]
        n_sd_lama = len(sd)
        ada = {s[0] for s in sd}
        calon_sd = []
        for i, x in kosakata:
            if not baru_ok or LEVEL_HSK[x[3]] < 5 or x[0] in ada:
                continue
            c = next((h for h in (r["h"], r["k"]) if h in x[0]), None)
            if c:
                calon_sd.append((kunci(i, x, c), x))
        calon_sd.sort(key=lambda t: t[0])
        for _, x in calon_sd:
            if len(sd) >= MAKS_SD:
                break
            if x[0] in {t[0] for t in sd}:      # kata yang sama bisa muncul di dua level
                continue
            sd.append([x[0], x[1], x[2], LEVEL_HSK[x[3]]])
            ringkas["sd_baru"] += 1

        hk_lama = bool(n_ex_lama or n_sd_lama)     # punya contoh di HSK 1-4 saja (arti "hk" yang lama)
        r["ex"], r["sd"] = ex, sd
        r["hk"] = 1 if (ex or sd) else 0
        if r["hk"] and not hk_lama:
            ringkas["hk_naik"].append(r["h"])
        if not r["hk"]:
            ringkas["tetap_jarang"].append(r["h"])

    print(f"contoh huruf baru: {ringkas['ex_baru']}, contoh berdiri sendiri baru: {ringkas['sd_baru']}", file=sys.stderr)
    print(f"radikal yang kini punya contoh ({len(ringkas['hk_naik'])}): {' '.join(ringkas['hk_naik'])}", file=sys.stderr)
    print(f"radikal tanpa contoh ({len(ringkas['tetap_jarang'])}): {' '.join(ringkas['tetap_jarang'])}", file=sys.stderr)
    print(f"radikal dengan contoh: {sum(r['hk'] for r in hz['rad'])} dari {len(hz['rad'])}", file=sys.stderr)
    if not a.cek:
        with open(a.hanzi, "w", encoding="utf-8") as f:
            f.write(json.dumps(hz, ensure_ascii=False, separators=(",", ":")))
        print(f"ditulis: {a.hanzi}", file=sys.stderr)


if __name__ == "__main__":
    main()
