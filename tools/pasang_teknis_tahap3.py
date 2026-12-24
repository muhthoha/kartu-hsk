#!/usr/bin/env python3
"""Memasang tahap ketiga Kosakata Teknis: 150 istilah tambahan untuk tiap bidang (9 bidang, 1.350 istilah).

Semua istilah tahap ini khusus pelanggan. Repo hanya memuat baris penjaga tempat ["","","",level,bab,"",""] di AKHIR array D dan nama
babnya di CH; isi penuh dilayani server n8n (tabel hsk_isi, paket ban2 sampai prs2). Cuplikan gratis tiap bidang tetap 30 istilah lama.

Level 20-28 tidak punya chip sendiri. Saat halaman dimuat, index.html memindahkan barisnya ke bidang di TK_GAB (20 ke Bandara, 21 ke Harga
& Business Deal, 22 ke Finance, 23 ke Tambang, 24-28 ke Pekerjaan sampai Proses Kerja) dan menyambung babnya di belakang bab yang sudah ada.

Posisi baris di D adalah kunci progres ("k<posisi>"), jadi baris lama tidak boleh bergeser. Skrip ini memeriksanya.

Pakai:
  python3 tools/pasang_teknis_tahap3.py --data /jalur/teknis-tahap3-penuh.json --html index.html --server /jalur/hsk_isi_tahap3.json

Bentuk berkas penuh (di luar repo): {"v":1,"bidang":{"ban2":{"lv":20,"bab":["O · ...",...],"D":[[hanzi,pinyin,arti,level,bab,contoh,kelas],...]},...}}
Aman dijalankan ulang: baris level 20-28 dibuang dulu (selama tidak ada level di atasnya), lalu dipasang lagi di akhir.
"""
import argparse
import json
import sys

ORDE = ["ban2", "hrg2", "fin2", "tam2", "pkj2", "pbr2", "alt2", "kes2", "prs2"]
LV_AWAL = 20
BAB, PER_BAB = 5, 30     # lima bab x 30 istilah = lima baris tabel hsk_isi per paket


def cek(b, kode, lv):
    d = b["D"]
    if b["lv"] != lv or len(b["bab"]) != BAB:
        sys.exit(f"{kode}: level atau jumlah bab tidak cocok")
    if [r[4] for r in d] != [n for n in range(1, BAB + 1) for _ in range(PER_BAB)]:
        sys.exit(f"{kode}: tiap bab harus {PER_BAB} istilah dan berurutan")
    for i, r in enumerate(d):
        if len(r) != 7 or r[3] != lv or not all(isinstance(r[j], str) and r[j] for j in (0, 1, 2, 5, 6)):
            sys.exit(f"{kode}[{i}]: bentuk baris salah")
        if r[0] not in r[5]:
            sys.exit(f"{kode}[{i}]: contoh kalimat tidak memuat istilah")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--data", required=True, help="berkas kosakata penuh (di luar repo)")
    ap.add_argument("--html", default="index.html")
    ap.add_argument("--server", help="tulis baris tabel hsk_isi ke berkas ini")
    a = ap.parse_args()

    bid = json.load(open(a.data, encoding="utf-8"))["bidang"]
    for n, k in enumerate(ORDE):
        cek(bid[k], k, LV_AWAL + n)
    hanzi = [r[0] for k in ORDE for r in bid[k]["D"]]
    if len(set(hanzi)) != len(hanzi):
        sys.exit("ada istilah kembar di dalam berkas penuh")

    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    baris = open(a.html, encoding="utf-8").read().split("\n")
    ix = next(i for i, l in enumerate(baris) if l.startswith("const DATA="))
    L = baris[ix]
    j = L.index("{")
    obj, akhir = json.JSONDecoder().raw_decode(L[j:])
    ekor = L[j + akhir:]
    if dump(obj) != L[j:j + akhir]:
        sys.exit("serialisasi ulang DATA tidak identik dengan aslinya; hentikan agar baris lain tidak berubah")
    D, CH = obj["D"], obj["CH"]
    if any(r[3] >= LV_AWAL + len(ORDE) for r in D):
        sys.exit("ada level di atas tahap ketiga; baris level 20-28 tidak boleh dibuang karena posisi di atasnya akan bergeser")
    awal = next((i for i, r in enumerate(D) if r[3] >= LV_AWAL), len(D))
    if any(r[3] < LV_AWAL for r in D[awal:]):
        sys.exit("baris level 20-28 tidak berada di akhir D; hentikan")
    sebelum = dump(D[:awal])
    kembar = sorted({r[0] for r in D[:awal] if r[0]} & set(hanzi))
    if kembar:
        sys.exit("sudah ada di situs: " + " ".join(kembar))
    del D[awal:]
    server = []
    for k in ORDE:
        b = bid[k]
        CH[str(b["lv"])] = list(b["bab"])
        D.extend(["", "", "", r[3], r[4], "", ""] for r in b["D"])
        for n in range(BAB):
            server.append({"paket": k, "urut": n + 1, "isi": dump(b["D"][n * PER_BAB:(n + 1) * PER_BAB])})
    if dump(D[:awal]) != sebelum:
        sys.exit("baris lama berubah; hentikan")
    baris[ix] = L[:j] + dump(obj) + ekor
    open(a.html, "w", encoding="utf-8").write("\n".join(baris))
    print(f"D sekarang {len(D)} baris ({len(D) - awal} baru, mulai posisi {awal})")
    if a.server:
        json.dump(server, open(a.server, "w", encoding="utf-8"), ensure_ascii=False)
        print(f"{len(server)} baris hsk_isi ditulis ke {a.server}")


if __name__ == "__main__":
    main()
