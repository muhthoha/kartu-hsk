#!/usr/bin/env python3
"""MP3 kalimat contoh berbentuk dialog ("A：…B：…"), dipakai kartu 口头禅.

Huruf A dan B tidak ikut dibaca. Tiap giliran bicara dibuat sendiri, lalu disambung dengan jeda. Pemilihan versinya sama dengan
buat_audio_nada.py: dikenali benar oleh SenseVoice, lalu nada kata utama (bila ada di giliran itu) paling sesuai pinyin.

  python3 buat_audio_dialog.py --daftar dialog.json --model <MeloTTS> --asr <SenseVoice> --keluar <folder> [--versi 12]

dialog.json = [{"s": kalimat utuh seperti di kartu, "k": kata utama, "g": [{"h": giliran, "p": pinyin giliran}, ...]}, ...]
Nama berkas = kah("s|" + kalimat utuh), sama dengan kalimat contoh lain. MP3 yang sudah ada dilewati.
"""
import argparse
import json
import os
import re
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import buat_audio_nada as bn
import kah
import zasr
import zeval
import znada
import zsynth as zs

JEDA = 0.45      # detik di antara dua giliran


def giliran(S, A, rd, rt, h, p, utama, versi):
    """Versi terbaik satu giliran -> (suara, catatan)."""
    exp, best = zeval.expected(h, p), None
    j = len(re.findall("[㐀-鿿]", h[:h.index(utama)])) if utama in h else None
    n = len(re.findall("[㐀-鿿]", utama))
    kata = "".join(re.findall("[㐀-鿿]", h)) == utama      # giliran yang hanya berisi kata utama dibuat seperti kata lepas
    coba = [v for t in (4, 1, 2, 3) for v in bn.VERSI[t]] + bn.TAMBAHAN if kata else [("X", seed, 1.2) for seed in range(versi)]
    for mode, seed, panjang in coba:
        utuh, y, suku = znada.sintesis(S, utama if kata else h, re.sub("[，。！？]", "", p) if kata else p, mode, seed, length=panjang)
        y = zs.trim(y)
        u = znada.ukur(*znada.kurva(utuh), suku, mode, not kata)
        sk = znada.skor(u if j is None else u[j:j + n])
        teks = A.text(y, zs.SR)
        ok = bool(zeval.compare(exp, teks, rd, rt)[0])
        if best is None or sk + 1.5 * ok > best[0]:
            best = (sk + 1.5 * ok, y, dict(h=h, p=p, s=ok, skor=round(sk, 3), asr=teks, mode=mode, seed=seed, utama=j is not None))
        if ok and (j is None or sk >= -0.25):
            break
    return best[1], best[2]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for x in ("daftar", "model", "asr", "keluar"):
        ap.add_argument("--" + x, required=True)
    ap.add_argument("--versi", type=int, default=12, help="paling banyak versi yang dicoba tiap giliran")
    a = ap.parse_args()
    S, A = zs.Synth(a.model, threads=1), zasr.ASR(a.asr, threads=1)
    rd, rt = zeval.build_readings(S.lex)
    os.makedirs(a.keluar, exist_ok=True)
    log = os.path.join(os.path.dirname(os.path.abspath(a.keluar)), "dialog.jsonl")
    with open(log, "a", encoding="utf-8") as fo:
        for d in json.load(open(a.daftar, encoding="utf-8")):
            tujuan = os.path.join(a.keluar, kah.kah("s|" + d["s"]) + ".mp3")
            if os.path.exists(tujuan):
                continue
            hasil = [giliran(S, A, rd, rt, g["h"], g["p"], d["k"], a.versi) for g in d["g"]]
            bagian = []
            for y, _ in hasil:
                bagian += [y, np.zeros(int(zs.SR * JEDA), dtype=y.dtype)]
            zs.to_mp3(np.concatenate(bagian[:-1]), tujuan)
            fo.write(json.dumps({"k": "s|" + d["s"], "g": [c for _, c in hasil]}, ensure_ascii=False) + "\n")
            fo.flush()


if __name__ == "__main__":
    main()
