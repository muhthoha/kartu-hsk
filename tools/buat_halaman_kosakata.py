#!/usr/bin/env python3
"""Membuat halaman daftar kosakata publik (kosakata.html dan kosakata-*.html) serta sitemap.xml dari data di repo.

Hanya memuat bagian yang gratis: seluruh HSK 2.0, 50 kata pertama tiap level HSK 3.0 (data/hsk3.json), dan 30 istilah pertama tiap
bidang teknis. Isi pelanggan tidak ada di repo, jadi tidak mungkin ikut tertulis. Jalankan ulang setiap kali kosakata berubah:
  python3 tools/buat_halaman_kosakata.py
Halaman hasilnya jangan disunting langsung; ubah skrip ini, aset/kosakata.css, atau datanya.
"""
import json, re, subprocess, unicodedata, datetime
from html import escape as E
from pathlib import Path
R = Path(__file__).resolve().parent.parent
SITUS = "https://zenta.web.id/"
src = (R / "index.html").read_text(encoding="utf8")
DATA, _ = json.JSONDecoder().raw_decode(src, src.index("const DATA=") + 11)
D, CH = DATA["D"], DATA["CH"]
H3 = json.loads((R / "data/hsk3.json").read_text(encoding="utf8"))
ADA = {p.stem for p in (R / "audio/kata").glob("*.mp3")}
angka = lambda n: f"{n:,}".replace(",", ".")

def kode(kunci):   # memakai fungsi kaH dari index.html supaya kodenya pasti sama dengan aplikasi
    fn = re.search(r"function kaH\(s\)\{.*?toString\(36\)\}", src, re.S).group(0)
    js = fn + ';let t="";process.stdin.on("data",d=>t+=d).on("end",()=>console.log(JSON.stringify(JSON.parse(t).map(kaH))))'
    return dict(zip(kunci, json.loads(subprocess.run(["node", "-e", js], input=json.dumps(kunci), capture_output=True, text=True, check=True).stdout)))

polos = lambda p: "".join(c for c in unicodedata.normalize("NFD", p.lower()) if not unicodedata.combining(c))
SIMBOL = '<svg width="0" height="0" style="" aria-hidden="true" hidden><symbol id="sp" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></symbol></svg>'.replace(' style=""','')
IKON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#sp"/></svg>'

def baris(c, contoh=True):
    k = KODE[c[0] + "|" + c[1]]
    t = f'<button type="button" class="dg" data-k="{k}" aria-pressed="false" aria-label="Dengar {E(c[0])}">{IKON}</button>' if k in ADA else ""
    x = f'<span class="c zh" lang="zh">{E(c[5])}</span>' if contoh and c[5] and c[5] != c[0] else ""
    return f'<li><div><span class="z zh" lang="zh">{E(c[0])}</span><span class="p">{E(c[1])}</span><span class="a">{E(c[2])}</span>{x}</div>{t}</li>'

def bagian(id_, judul, L, warna, contoh=True):
    return (f'<section class="bg e{warna}w" id="{id_}" aria-labelledby="j-{id_}"><h2 id="j-{id_}">{judul}<small>{angka(len(L))} kata</small></h2>'
            f'<ul class="kt">{"".join(baris(c, contoh) for c in L)}</ul></section>')

def per_huruf(L, contoh):
    G = {}
    for c in sorted(L, key=lambda c: (polos(c[1]), c[1])):
        G.setdefault(polos(c[1])[0].upper(), []).append(c)
    nav = "".join(f'<li><a href="#{h}" aria-label="Pinyin {h}">{h}</a></li>' for h in G)
    return f'<nav aria-label="Lompat ke huruf awal pinyin"><ul class="lp">{nav}</ul></nav>' + "".join(bagian(h, h, x, i % 5 + 1, contoh) for i, (h, x) in enumerate(G.items()))

FONT = "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Fraunces:wght@700&display=swap"
def halaman(berkas, judul, desk, h1, lead, isi, ajak, remah):
    url = SITUS + berkas
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITUS + b} for i, (n, b) in enumerate(remah)]}
    kembali = '<p class="jj"><a href="kosakata.html">Semua daftar kosakata</a></p>' if berkas != "kosakata.html" else ""
    return f'''<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://us-assets.i.posthog.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; connect-src https://n8n.zenta.web.id https://us.i.posthog.com https://us-assets.i.posthog.com; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(judul)}</title>
<meta name="description" content="{E(desk)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Zenta 汉"><meta property="og:locale" content="id_ID">
<meta property="og:url" content="{url}"><meta property="og:title" content="{E(judul)}">
<meta property="og:description" content="{E(desk)}">
<meta property="og:image" content="{SITUS}icons/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#121214" media="(prefers-color-scheme:dark)">
<meta name="theme-color" content="#F4F4F5" media="(prefers-color-scheme:light)">
<link rel="icon" type="image/png" href="icons/icon-192.png?v=3"><link rel="apple-touch-icon" href="icons/icon-192.png?v=3">
<link href="{FONT}" rel="stylesheet">
<link rel="stylesheet" href="aset/halaman.css?v=2"><link rel="stylesheet" href="aset/kosakata.css?v=1">
<script src="aset/halaman.js?v=3"></script><script src="aset/kosakata.js?v=1" defer></script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script src="aset/analitik.js?v=1" defer></script>
</head>
<body class="kz" data-hal="kosakata">
{SIMBOL}
<div class="pg">
 <header class="tp">
  <a class="tp-logo zl" href="./" aria-label="Zenta 汉, halaman depan">Zenta<i lang="zh">汉</i></a>
  <nav class="tp-nav" aria-label="Menu utama">
   <a href="./">Beranda</a>
   <a href="langganan.html">Langganan</a>
   <a href="cara-berlangganan.html">Cara berlangganan</a>
  </nav>
  <a class="tp-in" href="./#masuk" data-akun>Masuk</a>
 </header>
<main>
 <section class="hd" aria-labelledby="h">{kembali}
  <h1 id="h">{h1}</h1>
  <p class="lead">{lead}</p>
 </section>
{isi}
 <section class="cta" aria-labelledby="h-cta">
  <div><h2 id="h-cta">{ajak[0]}</h2><p>{ajak[1]}</p></div>
  <a class="btn f" href="./#daftar">Daftar gratis</a>
 </section>
</main>
 <p id="dg-s" class="dg-s" role="status"></p>
 <footer class="ft">© 2026 <b>韩冬岳</b>. Zenta 汉, belajar Mandarin harian. Ikon: Lucide (lisensi ISC).
  <p>Zenta mencatat peristiwa pemakaian dengan kode acak per perangkat, tanpa email dan tanpa alamat IP, untuk melihat bagian mana yang perlu diperbaiki.</p>
  <nav class="ft-l" aria-label="Tautan kaki halaman"><a href="./">Beranda</a><a href="kosakata.html">Daftar kosakata</a><a href="langganan.html">Langganan</a><a href="privasi.html">Kebijakan Privasi</a><a href="syarat.html">Syarat Penggunaan</a></nav>
 </footer>
</div>
</body></html>
'''

# --- data ---
KUNCI_HSK = {1: 1, 2: 2, 3: 3, 4: 4, 5: 7, 6: 8}   # level tampil -> kode level di D
HSK = {n: [c for c in D if c[3] == l and c[0] and not (len(c) > 7 and c[7] == 1)] for n, l in KUNCI_HSK.items()}   # tanpa kata tambahan buku
BIDANG = [
 ("bandara", "Bandara", "bandara", [(5, None)], "Istilah terminal, imigrasi, dan dokumen perjalanan, untuk staf yang melayani penumpang berbahasa Mandarin."),
 ("bisnis", "Harga dan negosiasi", "harga dan negosiasi bisnis", [(6, None)], "Kata untuk memberi penawaran, membahas biaya, dan menutup kesepakatan."),
 ("keuangan", "Keuangan dan akuntansi", "keuangan dan akuntansi", [(10, None)], "Istilah laporan keuangan dan pembukuan, dari neraca sampai jurnal."),
 ("tambang", "Pertambangan", "pertambangan", [(11, None)], "Istilah geologi dan eksplorasi untuk penerjemah di lokasi tambang."),
 ("pabrik", "Pekerjaan pabrik", "pekerjaan pabrik", [(13, "Pekerjaan"), (14, "Area pabrik"), (15, "Peralatan"), (16, "Keselamatan"), (17, "Proses kerja")], "Jabatan, area, peralatan, rambu keselamatan, dan serah terima shift."),
]
TEK = {b: [(j, [c for c in D if c[3] == l and c[0]]) for l, j in S] for b, _, _, S, _ in BIDANG}
GABUNG = {12: 5, 20: 5, 21: 6, 22: 10, 23: 11, 24: 13, 25: 14, 26: 15, 27: 16, 28: 17}   # sama dengan TK_GAB di index.html: level tambahan -> bidang tempat tampilnya
TOTAL = {b: sum(1 for c in D for l, _ in S if GABUNG.get(c[3], c[3]) == l) for b, _, _, S, _ in BIDANG}
semua = [c for L in HSK.values() for c in L] + H3["D"] + [c for G in TEK.values() for _, L in G for c in L]
KODE = kode(sorted({c[0] + "|" + c[1] for c in semua}))
HUB = [("Beranda", ""), ("Daftar kosakata", "kosakata.html")]
out = {}

for n, L in HSK.items():
    contoh, b = n <= 4, f"kosakata-hsk-{n}.html"
    audio = any(KODE[c[0] + "|" + c[1]] in ADA for c in L)
    lead = f"Daftar {angka(len(L))} kata HSK 2.0 level {n}, urut menurut pinyin, dengan arti bahasa Indonesia" + (" dan kalimat contoh." if contoh else ".")
    if audio: lead += " Tekan ikon suara untuk mendengar pengucapannya." if n < 6 else " Kata yang punya rekaman ditandai ikon suara."
    if not contoh: lead += " Kalimat contohnya ada di kartu, gratis setelah mendaftar."
    out[b] = halaman(b, f"Kosakata HSK {n}: {angka(len(L))} kata, pinyin, dan arti · Zenta 汉",
        f"Daftar {angka(len(L))} kosakata HSK {n} (HSK 2.0) dengan hanzi, pinyin, dan arti bahasa Indonesia" + (", lengkap dengan kalimat contoh" if contoh else "") + (" dan audio." if audio and n < 6 else "."),
        f"Kosakata HSK&nbsp;{n} dan artinya", lead, per_huruf(L, contoh),
        (f"Hafalkan {angka(len(L))} kata ini dengan kartu", "Kartu mengingatkanmu mengulang kata yang hampir terlupa. Seluruh kosakata HSK 1–6 gratis."), HUB + [(f"HSK {n}", b)])

b = "kosakata-hsk-3-0.html"
isi = "".join(bagian(f"level-{l}", f"Level {l}", [c for c in H3["D"] if c[3] == l], l) for l in range(1, 6))
nav = "".join(f'<li><a href="#level-{l}">Level {l}</a></li>' for l in range(1, 6))
out[b] = halaman(b, "Kosakata HSK 3.0 level 1 sampai 5 dengan arti Indonesia · Zenta 汉",
    "Contoh 250 kosakata HSK 3.0 level 1 sampai 5 dengan pinyin, arti bahasa Indonesia, kalimat contoh, dan audio. Dipakai di ujian HSK sejak 13 Desember 2026.",
    "Kosakata HSK&nbsp;3.0 level 1 sampai 5",
    f"HSK 3.0 dipakai di ujian HSK sejak 13 Desember 2026. Halaman ini memuat 50 kata pertama tiap level, dari {angka(H3['n'])} kata yang ada di Zenta 汉.",
    f'<nav aria-label="Lompat ke level"><ul class="lp">{nav}</ul></nav>' + isi,
    ("Mulai dari 250 kata ini", "Lima puluh kata pertama tiap level bisa dipelajari dengan kartu, gratis. Daftar lengkapnya ada di Zenta 汉+."), HUB + [("HSK 3.0", b)])

for s, nama, kecil, _, ket in BIDANG:
    b, G = f"kosakata-{s}.html", TEK[s]
    jml = sum(len(L) for _, L in G)
    if len(G) == 1:
        bab = {}
        for c in G[0][1]: bab.setdefault(c[4], []).append(c)
        l = G[0][1][0][3]
        G = [(re.sub(r"^[A-Z] · |^Daftar \d+–\d+ · ", "", CH[str(l)][k - 1]), L) for k, L in bab.items()]
    nav = "".join(f'<li><a href="#b{i}">{E(j)}</a></li>' for i, (j, _) in enumerate(G, 1)) if len(G) > 1 else ""
    isi = (f'<nav aria-label="Lompat ke bagian"><ul class="lp">{nav}</ul></nav>' if nav else "") + "".join(bagian(f"b{i}", E(j), L, (i - 1) % 5 + 1) for i, (j, L) in enumerate(G, 1))
    out[b] = halaman(b, f"Kosakata Mandarin {kecil}: {jml} istilah dan artinya · Zenta 汉",
        f"{jml} istilah Mandarin bidang {kecil} dengan pinyin, arti bahasa Indonesia, dan kalimat contoh.",
        f"Kosakata Mandarin {kecil}", f"{ket} Halaman ini memuat {jml} dari {TOTAL[s]} istilah di Zenta 汉.", isi,
        ("Belajar istilah ini dengan kartu", f"{jml} istilah di halaman ini gratis setelah mendaftar. Sisanya ada di Zenta 汉+."), HUB + [(nama, b)])

tangga = "".join(f'<li><a href="kosakata-hsk-{n}.html"><b>HSK {n}</b><span class="zh" lang="zh">{E("　".join(c[0] for c in L[:5]))}</span><i>{angka(len(L))} kata</i></a></li>' for n, L in HSK.items())
kerja = "".join(f'<li><a href="kosakata-{s}.html"><b>{nama}</b><i>{sum(len(L) for _, L in TEK[s])} istilah</i><span>{k}</span></a></li>' for s, nama, _, _, k in BIDANG)
out["kosakata.html"] = halaman("kosakata.html", "Daftar kosakata Mandarin HSK dan istilah kerja · Zenta 汉",
    "Daftar kosakata HSK 1 sampai 6, HSK 3.0, dan istilah Mandarin untuk bandara, keuangan, tambang, dan pabrik, dengan arti bahasa Indonesia.",
    "Daftar kosakata Mandarin", "Bisa dibaca langsung tanpa mendaftar. Pilih level HSK, atau bidang kerja bila kamu belajar untuk menerjemahkan.",
    f'''<section class="sec" aria-labelledby="h-hsk"><h2 id="h-hsk">Menurut level HSK</h2><p>Daftar HSK 2.0, seluruhnya. Untuk ujian sejak 13 Desember 2026, lihat juga HSK 3.0.</p>
<ul class="tg">{tangga}<li><a href="kosakata-hsk-3-0.html"><b>HSK 3.0</b><span>50 kata pertama tiap level, level 1 sampai 5</span><i>250 kata</i></a></li></ul></section>
<section class="sec" aria-labelledby="h-krj"><h2 id="h-krj">Menurut bidang kerja</h2><ul class="tg k">{kerja}</ul></section>''',
    ("Ubah daftar ini menjadi kartu", "Kartu menjadwalkan ulangan untukmu, dan seluruh kosakata HSK 1–6 gratis."), HUB)

for b, h in out.items():
    assert "—" not in h, b
    (R / b).write_text(h, encoding="utf8")
hari = datetime.date.today().isoformat()
urut = ["", "langganan.html", "cara-berlangganan.html", "kosakata.html"] + [b for b in out if b != "kosakata.html"]
(R / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    "".join(f"  <url>\n    <loc>{SITUS}{b}</loc>\n    <lastmod>{hari}</lastmod>\n  </url>\n" for b in urut) + "</urlset>\n", encoding="utf8")
for b, h in out.items(): print(f"{b:28} {len(h.encode())/1024:7.0f} KB  {h.count('<li><div>')} kata  {h.count('class=\"dg\"')} audio")
