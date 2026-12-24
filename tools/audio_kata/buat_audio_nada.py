#!/usr/bin/env python3
"""MP3 kata atau kalimat, dengan nada yang dicocokkan ke pinyin kartu (dipakai mulai kosakata teknis tahap ketiga, 24 Des 2026).

Bedanya dengan buat_audio_kata.py: di sana versi pertama yang dikenali benar langsung dipakai, dan nada hanya diperiksa pada kata satu
suku. Di sini tiap kata dibuat dalam beberapa versi, nada SETIAP suku kata diukur (znada.py), lalu dipilih versi yang dikenali benar
oleh SenseVoice dan nadanya paling jelas. Nada 2 di akhir kata, misalnya, naik 2-3 semiton pada satu cara baca dan hanya 1 pada yang lain.

  python3 buat_audio_nada.py kata    --daftar kata.json    --model <MeloTTS> --asr <SenseVoice> --keluar <folder> [--bagian 0 --dari 2]
  python3 buat_audio_nada.py kalimat --daftar kalimat.json --model <MeloTTS> --asr <SenseVoice> --keluar <folder> [--bagian 0 --dari 2]
Setelah semua bagian selesai, ulangi dengan --lagi untuk mencoba versi tambahan pada yang belum lolos.

kata.json    = [[hanzi, pinyin], ...]
kalimat.json = keluaran pinyin_kalimat.py ("k" = kata utama; nada kata itulah yang dinilai). Kolom "p2" dipakai bila ada.
Catatan hasil ditulis ke <folder>/../nada-<jenis>-<bagian>.jsonl. Jangan masukkan ke repo: isinya memuat istilah yang dikunci.
"""
import argparse
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kah
import zasr
import zeval
import znada
import zsynth as zs

# (mode, seed, panjang) menurut nada suku kata terakhir; urutan = cara baca yang paling jelas untuk nada itu lebih dulu
VERSI = {
    1: [("X,x.", 0, 1.2), ("x,X.", 0, 1.2), ("X", 0, 1.2), ("x,X.", 1, 1.2), ("X", 1, 1.35), ("X,x.", 1, 1.2), ("X!x.", 0, 1.2)],
    2: [("X", 0, 1.2), ("x,X.", 0, 1.2), ("X", 0, 1.35), ("X", 1, 1.2), ("x,X.", 1, 1.2), ("X!x.", 0, 1.2), ("X", 2, 1.2)],
    3: [("x,X.", 0, 1.2), ("X!x.", 0, 1.2), ("X,x.", 0, 1.2), ("X", 0, 1.35), ("x,X.", 1, 1.2), ("X!x.", 1, 1.2), ("X", 1, 1.35)],
    4: [("X!x.", 0, 1.2), ("X,x.", 0, 1.2), ("x,X.", 0, 1.2), ("X!x.", 1, 1.2), ("X,x.", 1, 1.2), ("X", 0, 1.35), ("X", 1, 1.2)],
}
VERSI[5] = VERSI[1]
TAMBAHAN = [(m, s, l) for s in (3, 4, 5, 6) for m, l in (("X", 1.3), ("x,X.", 1.25), ("X!x.", 1.2), ("X,x.", 1.25))]
CUKUP = {"kata": 0.45, "kalimat": -0.25}      # skor untuk berhenti mencoba
ULANG = {"kata": 0.15, "kalimat": -0.6}       # di bawah ini dicoba lagi dengan --lagi


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("jenis", choices=["kata", "kalimat"])
    for x in ("daftar", "model", "asr", "keluar"):
        ap.add_argument("--" + x, required=True)
    ap.add_argument("--bagian", type=int, default=0)
    ap.add_argument("--dari", type=int, default=1)
    ap.add_argument("--lagi", action="store_true")
    a = ap.parse_args()
    kal = a.jenis == "kalimat"
    isi = json.load(open(a.daftar, encoding="utf-8"))
    isi = [(x["h"], x.get("p2") or x["p"], "s|" + x["h"], x["k"]) for x in isi] if kal else [(h, p, h + "|" + p, h) for h, p in isi]
    os.makedirs(a.keluar, exist_ok=True)
    log = os.path.join(os.path.dirname(os.path.abspath(a.keluar)), f"nada-{a.jenis}-{a.bagian}.jsonl")
    lama = {}
    if os.path.exists(log):
        for l in open(log, encoding="utf-8"):
            r = json.loads(l)
            lama[r["k"]] = r
    S, A = zs.Synth(a.model, threads=1), zasr.ASR(a.asr, threads=1)
    rd, rt = zeval.build_readings(S.lex)
    with open(log, "a", encoding="utf-8") as fo:
        for i, (h, p, k, utama) in enumerate(isi):
            o, tujuan = lama.get(k), os.path.join(a.keluar, kah.kah(k) + ".mp3")
            if i % a.dari != a.bagian or (not a.lagi and (o or os.path.exists(tujuan))):
                continue
            if a.lagi and (o is None or (o["s"] and o["skor"] >= ULANG[a.jenis])):
                continue
            exp = zeval.expected(h, p)
            akhir = [x[2] for x in zs.g2p(h, p, S.lex) if x[0] == "syl"][-1]
            j = len(re.findall("[㐀-鿿]", h[:h.index(utama)])) if kal else 0
            if kal:
                versi = [("X", s, 1.2) for s in (range(3, 11) if a.lagi else range(3))]
            else:
                versi = TAMBAHAN if a.lagi else VERSI[akhir]
            best = (o["skor"] + 1.5 * o["s"], None, None) if a.lagi else None
            for mode, seed, panjang in versi:
                utuh, y, suku = znada.sintesis(S, h, p, mode, seed, length=panjang)
                y = zs.trim(y)
                if len(y) < zs.SR * 0.15:
                    continue
                t, st = znada.kurva(utuh)
                u = znada.ukur(t, st, suku, mode, kal)
                sk = znada.skor(u[j:j + len(utama)] if kal else u)
                if best and sk + 1.5 <= best[0]:
                    continue
                teks = A.text(y, zs.SR)
                ok = bool(zeval.compare(exp, teks, rd, rt)[0])
                if best is None or sk + 1.5 * ok > best[0]:
                    best = (sk + 1.5 * ok, y, dict(k=k, h=h, p=p, s=ok, skor=round(sk, 3), asr=teks, mode=mode, seed=seed, panjang=panjang, u=u))
                if ok and sk >= CUKUP[a.jenis]:
                    break
            if best and best[1] is not None:
                zs.to_mp3(best[1], tujuan)
                fo.write(json.dumps(best[2], ensure_ascii=False) + "\n")
                fo.flush()
    print("selesai", a.jenis, a.bagian)


if __name__ == "__main__":
    main()
