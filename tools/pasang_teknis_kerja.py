#!/usr/bin/env python3
"""Memasang lima bidang Kosakata Teknis tahap kedua ke index.html: Pekerjaan, Area Pabrik, Peralatan, Keselamatan, Proses Kerja.

Cara kerjanya sama dengan tools/pasang_teknis.py (Finance, Tambang, Bandara Lanjutan), tetapi TIDAK menyentuh baris level
lain: pemasang lama membuang semua baris level 10 ke atas lalu memasangnya lagi dari berkas penuh yang disimpan di luar repo,
sehingga tidak bisa dijalankan ulang tanpa berkas itu. Skrip ini hanya menambah baris level 13-17 di AKHIR array D.

Berkas penuh (300 istilah) TIDAK disimpan di repo ini karena repo bersifat publik. Isi penuh dilayani server n8n
(tabel hsk_isi, paket pkj / pbr / alt / kes / prs) hanya untuk pemilik, akun langganan, dan akun trial bertanggal.
Yang masuk repo hanya cuplikan gratis (GRATIS istilah pertama tiap bidang) dan baris kosong penjaga tempat
["","","",level,bab,"",""]; situs mengisinya di tempat setelah isi penuh diterima dari server.

Posisi baris di D adalah kunci progres ("k<posisi>" di hsk_m dan jadwal ulang SRS). Karena itu baris yang sudah ada tidak
boleh bergeser, dan baris baru harus ditambahkan sesudah baris terakhir. Skrip ini memeriksa kedua hal itu.

Pakai:
  python3 tools/pasang_teknis_kerja.py --data /jalur/teknis-pekerjaan-penuh.json --html index.html --server /jalur/hsk_isi_teknis_kerja.json

Bentuk berkas penuh : {"v":1,"bidang":{"pkj":{"lv":13,"nama":"...","bab":["A · ...",...],"D":[[hanzi,pinyin,arti,level,bab,contoh,kelas],...]},"pbr":{...},...}}
Berkas --server     : daftar baris tabel hsk_isi [{"paket":"pkj","urut":1,"isi":"<JSON 30 istilah>"},...] (opsional)
Aman dijalankan ulang: baris level 13-17 dibuang dulu (selama tidak ada level di atasnya), lalu dipasang lagi di akhir.
Tabel hsk_isi tidak bisa menghapus baris lewat alat n8n, jadi kirim baris --server ke tabel itu SEKALI saja, setelah isi final.
"""
import argparse
import json
import sys

GRATIS = 30      # istilah pertama tiap bidang yang terbuka untuk semua akun (sama dengan TEK_GRATIS di index.html)
PER_SET = 30     # istilah per baris tabel hsk_isi
LV_AWAL = 13     # level 13-17 = bidang tahap kedua
ORDE = ["pkj", "pbr", "alt", "kes", "prs"]
JUMLAH = 60      # istilah per bidang
PER_BAB = 20     # istilah per bab (tiga bab per bidang)


def cek(b, kode, lv):
    d = b["D"]
    if b["lv"] != lv:
        sys.exit(f"{kode}: level harus {lv}")
    if len(b["bab"]) != 3:
        sys.exit(f"{kode}: harus ada tiga bab")
    if len(d) != JUMLAH:
        sys.exit(f"{kode}: harus {JUMLAH} istilah, ada {len(d)}")
    for i, r in enumerate(d):
        if not (isinstance(r, list) and len(r) == 7):
            sys.exit(f"{kode}[{i}]: harus 7 kolom")
        if not all(isinstance(r[j], str) and r[j] for j in (0, 1, 2, 5, 6)):
            sys.exit(f"{kode}[{i}]: kolom teks kosong")
        if r[3] != lv or not (1 <= r[4] <= len(b["bab"])):
            sys.exit(f"{kode}[{i}]: level atau bab tidak cocok")
        if r[0] not in r[5]:
            sys.exit(f"{kode}[{i}]: contoh kalimat tidak memuat istilah {r[0]}")
    bab = [r[4] for r in d]
    if bab != sorted(bab) or any(bab.count(n) != PER_BAB for n in (1, 2, 3)):
        sys.exit(f"{kode}: tiap bab harus {PER_BAB} istilah dan berurutan")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--data", required=True, help="berkas kosakata penuh (di luar repo)")
    ap.add_argument("--html", default="index.html")
    ap.add_argument("--server", help="tulis baris tabel hsk_isi ke berkas ini")
    a = ap.parse_args()

    penuh = json.load(open(a.data, encoding="utf-8"))
    bid = penuh["bidang"]
    for n, k in enumerate(ORDE):
        cek(bid[k], k, LV_AWAL + n)
    hanzi = [r[0] for k in ORDE for r in bid[k]["D"]]
    if len(set(hanzi)) != len(hanzi):
        sys.exit("ada istilah kembar di dalam berkas penuh")

    teks = open(a.html, encoding="utf-8").read()
    baris = teks.split("\n")
    ix = next((i for i, l in enumerate(baris) if l.startswith("const DATA=")), None)
    if ix is None:
        sys.exit("baris const DATA= tidak ditemukan")
    L = baris[ix]
    j = L.index("{")
    obj, akhir = json.JSONDecoder().raw_decode(L[j:])
    ekor = L[j + akhir:]
    if json.dumps(obj, ensure_ascii=False, separators=(",", ":")) != L[j:j + akhir]:
        sys.exit("serialisasi ulang DATA tidak identik dengan aslinya; hentikan agar baris lain tidak berubah")
    D, CH = obj["D"], obj["CH"]

    if any(r[3] > LV_AWAL + len(ORDE) - 1 for r in D):
        sys.exit("ada level di atas bidang tahap kedua; jangan buang baris level 13-17 karena posisi baris di atasnya akan bergeser")
    D[:] = [r for r in D if r[3] < LV_AWAL]            # aman dijalankan ulang: level 13-17 hanya ada di ekor
    for k in list(CH):
        if int(k) >= LV_AWAL:
            del CH[k]
    awal = len(D)
    sebelum = json.dumps(D, ensure_ascii=False, separators=(",", ":"))
    kosakata = {r[0] for r in D if r[0] and r[3] in (5, 6, 10, 11, 12)}
    server = []
    for n, k in enumerate(ORDE):
        b = bid[k]
        for i, r in enumerate(b["D"]):
            D.append(list(r) if i < GRATIS else ["", "", "", r[3], r[4], "", ""])
        CH[str(b["lv"])] = list(b["bab"])
        for s in range(0, len(b["D"]), PER_SET):
            server.append({"paket": k, "urut": s // PER_SET + 1, "isi": json.dumps(b["D"][s:s + PER_SET], ensure_ascii=False, separators=(",", ":"))})
        print(f"{k}: level {b['lv']}, {len(b['D'])} istilah, posisi D {awal + n * JUMLAH}..{awal + (n + 1) * JUMLAH - 1}")
    bentrok = sorted(kosakata & set(hanzi))
    if bentrok:
        print("PERINGATAN: sama dengan istilah Teknis yang sudah terpasang di cuplikan situs:", " ".join(bentrok))
    if json.dumps(D[:awal], ensure_ascii=False, separators=(",", ":")) != sebelum:
        sys.exit("baris lama berubah; hentikan")

    baris[ix] = L[:j] + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + ekor
    open(a.html, "w", encoding="utf-8").write("\n".join(baris))
    print(f"D sekarang {len(D)} baris ({len(D) - awal} baru, {sum(1 for r in D[awal:] if r[0])} terbuka sebagai cuplikan)")
    if a.server:
        json.dump(server, open(a.server, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        print(f"{len(server)} baris hsk_isi ditulis ke {a.server}")


if __name__ == "__main__":
    main()
