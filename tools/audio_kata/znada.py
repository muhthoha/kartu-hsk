"""Mengukur apakah nada tiap suku kata di rekaman cocok dengan pinyin (setelah sandhi), dari kurva F0 dan durasi token model.

Hasilnya "margin" per suku kata dalam semiton: positif berarti bentuk nadanya sesuai (nada 1 datar dan tinggi, nada 2 naik,
nada 3 rendah, nada 4 turun). Dipakai buat_audio_nada.py untuk memilih versi suara yang nadanya paling jelas.
Ini ukuran akustik, bukan pengganti telinga penutur asli.
"""
import numpy as np
from scipy.signal import medfilt

import zf0
import zsynth as zs


def sintesis(S, hanzi, pinyin, mode="X", seed=0, noise=0.4, noise_w=0.6, length=1.2):
    """Seperti Synth.word, tetapi juga mengembalikan batas suku kata. -> (suara utuh, potongan yang dipakai, [(suku, nada, A, M, B)]).
    A = awal konsonan, M = awal vokal, B = akhir menurut durasi token (sampel, terhadap suara utuh)."""
    items = zs.g2p(hanzi, pinyin, S.lex)
    seq, ambil, n = [], 0, len(items)
    for ch in mode:
        if ch in "xX":
            if ch == "X":
                ambil = len(seq)
            seq += items
        else:
            seq.append(("pause", ch))
    x, t, _, _, spans = zs.to_ids(seq, S.lex)
    np.random.seed(seed)
    y, d = S.run(x, t, noise=noise, noise_w=noise_w, length=length)
    cum = np.concatenate([[0], np.cumsum(d)])
    pos = lambda k: int(cum[min(k, len(d))]) * zs.HOP
    a, b = spans[ambil][0], spans[ambil + n - 1][1]
    s0, s1 = (0, len(y)) if mode == "X" else (pos(2 * a), pos(2 * b + 1))
    suku = []
    for i, it in enumerate(items):
        if it[0] != "syl":
            continue
        u, v = spans[ambil + i]
        if i + 1 < n and items[i + 1][0] == "r":      # erhua ikut vokalnya
            v = spans[ambil + i + 1][1]
        suku.append((it[1], it[2], pos(2 * u), pos(2 * u + 2), pos(2 * v)))
    return y, y[s0:s1], suku


def kurva(y):
    """F0 dalam semiton terhadap 200 Hz; lompatan oktaf dari pelacak diluruskan, bagian tak bersuara = NaN."""
    t, f = zf0.track(y, zs.SR)
    v, st = f > 0, np.full(len(f), np.nan)
    if v.sum() < 4:
        return t, st
    x = np.unwrap(12 * np.log2(f[v] / 200.0), period=12)
    med = 12 * np.log2(np.median(f[v]) / 200.0)
    st[v] = x - 12 * np.round((np.median(x) - med) / 12)
    return t, st


def ukur(t, st, suku, mode="X", kalimat=False):
    """-> [(suku, nada, margin atau None)]. Vokal terdengar sampai sekitar 0,065 detik sesudah B (terukur), jadi jendelanya diperpanjang."""
    ref = 6.3 if "!" in mode else 4.0                 # tinggi nada 1 suara ini; konteks "!" lebih tinggi
    out, n, tengah = [], len(suku), t + 0.02
    for i, (s, to, A, M, B) in enumerate(suku):
        akhir = i == n - 1
        if kalimat:
            ref = 5.0 - 2.5 * i / max(1, n - 1)       # nada dasar turun pelan sepanjang kalimat
        nx = "" if akhir else suku[i + 1][0][0]
        b = B / zs.SR + (0.08 if akhir else 0.035 if nx in "mnlryw" else 0.065)
        for a in (M / zs.SR, A / zs.SR):
            g = st[(tengah >= a) & (tengah <= b) & ~np.isnan(st)]
            if len(g) >= 5:
                break
        if len(g) < 5:
            out.append((s, to, None))
            continue
        g, L = medfilt(g, 3), len(g)
        ujung = float(np.mean(g[-max(2, L // 5):]))
        if to == 1:
            q = g[L // 4:]
            k = max(2, len(q) // 4)
            m = min(2.2 - max(0.0, float(np.mean(q[:k]) - np.mean(q[-k:]))), float(np.mean(q)) - (ref - 3.2))
        elif to == 2:
            j = int(np.argmin(g[:max(2, int(L * 0.85))]))
            m = float(np.max(g[j:]) - g[j]) - (1.2 if akhir else 0.6)
        elif to == 3:
            m = (ref - 2.0) - float(np.min(g[L // 3:]))
        elif to == 4:
            m = float(np.max(g[:max(2, int(L * 0.6))])) - ujung - (1.5 if akhir else 0.6)
        else:
            m = 1.0                                   # nada netral tidak dinilai
        out.append((s, to, round(m, 2)))
    return out


def skor(u):
    """Suku kata terburuk yang menentukan; rata-rata hanya pemecah seri."""
    c = [max(-3, min(2, m)) for _, _, m in u if m is not None]
    if not c:
        return -9.0
    return min(c) + 0.15 * float(np.mean(c)) - 0.5 * (len(u) - len(c))
