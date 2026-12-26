/* 课件 Bahan ajar HSK 5 untuk Zenta 汉: penampil slide satu pelajaran satu bahan ajar. Gaya: aset/bahan-ajar.css. Dimuat dari index.html (defer).

   Siapa yang bisa membuka
   - Pemilik dan pelanggan Zenta 汉+: akun yang mendapat akses penuh menurut hskAuth.penuh() (pemilik, langganan aktif, trial bertanggal yang
     belum lewat), sama dengan isi berbayar lain. Akun gratis dan langganan yang sudah habis tetap melihat chip 课件, tapi isinya diganti kotak gembok
     (kunciHTML di index.html) dengan ajakan berlangganan. Gembok di tampilan hanya kemudahan: yang menjaga isinya adalah server (lihat bawah),
     jadi mengubah tampilan lewat konsol tidak membuka apa pun.

   Dari mana isinya
   - Isi slide (teks buku dan penjelasan laoshi) TIDAK ada di repo. Diminta ke server: POST hsk-u-isi {secret: token sesi, paket: "bj5"}.
     Workflow n8n melayani paket bj5 kepada pemilik, akun langganan, dan trial bertanggal (aturan sama dengan paket berbayar lain); akun lain dijawab 403. Jawaban: {ok, paket, v, D: [slide, ...]}. Salinan disimpan di Cache API
     (zenta-isi-v2, kunci /__isi/bj5/<email>), dihapus bersama isi khusus lainnya saat keluar. Tiap 课件 dibuka, salinan tampil dulu, lalu penampil bertanya ke server
     lewat POST {secret, paket, cek: 1} (jawaban ringan: n dan ck, sidik jari seluruh isi). Bila ck atau n berbeda dari yang tersimpan di salinan,
     isi diunduh penuh. Tanpa cek ini, pelajaran baru di server tidak muncul sampai salinan lama kedaluwarsa. Salinan tanpa ck (buatan versi lama) diunduh ulang.
     Versi isi (VER) ikut disimpan: salinan berversi lama diabaikan, jadi bentuk isi yang berubah tidak tercampur dengan salinan lama.
   - Bentuk satu slide (dicek di slideOk; slide yang bentuknya salah dibuang satu per satu, bukan menggagalkan semuanya):
       {l: nomor pelajaran 1-36, k: jenis, sec: label hanzi, si: label Indonesia, t: judul hanzi (opsional), b: [blok], pg: halaman buku, src: sumber lain,
        sc: nomor adegan, scl: label pendek adegan (pada slide pertama adegan), scn: nama lengkap adegan, ng: 1 = jangan beri ketuk-untuk-arti}
     Jenis k: cv sampul, wu 热身, ks 生词, tx 课文, ct 词语例释, sd 词语搭配, bd 词语辨析, lt latihan, ex 扩展, ap 运用.
     Satu objek khusus {l, k:"gx", gl:{kata:[pinyin, kelas kata, arti]}} adalah kamus pelajaran itu, bukan slide: kata di dalamnya
     otomatis diberi garis titik di blok p, ex, sd dan bisa diketuk untuk melihat artinya.
     Blok b: p kalimat hanzi (+ i terjemahan, g penanda adegan), n catatan, hd subjudul, li daftar, ex contoh kalimat, qa tanya-jawab,
     tb tabel, wb bank kata, kt kartu kosakata (ch rangkaian di teks, u catatan pecahan, k label kata ulang), sd kartu kolokasi, cv sampul,
     pq pertanyaan sebelum membaca, rv kartu ingat-dulu (d: "z" hanzi ke arti, "i" arti ke hanzi). Tanda {{...}} dalam teks = sorotan.
     Blok gaya papan tulis kelas: kata satu kata baru (z, p, c, i; k [[bagian, arti hanzi, arti Indonesia]]; x contoh; u catatan; s bintang),
     cmp dua kata mirip (s kalimat berpasangan, a keterangan panah, r [[kata, [[词性, 意思, contoh]]]], n catatan),
     yd ringkasan 语言点 (r [[warna 1-3, arti, 句型, contoh]]), pola satu arti (c warna, f pola, h/hi penjelasan, x contoh),
     rk Summary 词语搭配 (g [[judul, terjemahan, [[kepala kiri, kepala kanan, [[a, b]]]]]]),
     pos memilih posisi kata (w kata, x kalimat berhuruf A-D, a jawaban, z kalimat benar, i terjemahan). Contoh = [hanzi, terjemahan].
     Di blok ini {{...}} sorotan pertama, [[...]] sorotan kedua, ((...)) bentuk negatif.
     Blok berjenis lain diabaikan, jadi jenis baru bisa ditambah tanpa merusak versi lama.

   Pemakaian
   - Panah kiri/kanan, PageUp/PageDown, Home/End pindah slide; F layar penuh; P pinyin; T terjemahan; + dan - ukuran materi; Esc keluar layar penuh. Geser jari di HP.
   - Ukuran materi (A− / A+) disimpan di perangkat ini (bj_opt.z).
   - Deretan angka di atas slide = peta adegan; ketuk untuk loncat ke awal adegan itu.
   - Ketuk dua kali (klik ganda di laptop) pada materi masuk atau keluar layar penuh. Tombol, kata bergaris titik, kartu, jawaban, dan
     kotak latihan tidak ikut. Karena itu klik ganda tidak lagi memblok satu kata; teks tetap bisa diblok dengan menyeret.
   - Layar penuh dimulai tanpa peta adegan dan tanpa alat bawah (daftar slide, Pinyin, Terjemahan, Buka jawaban, Keluar), supaya materi lebih lega.
     Tekan area materi untuk memunculkan, tekan lagi untuk menyembunyikan (menu muncul sekitar 0,3 detik kemudian,
     menunggu apakah ada ketukan kedua). Tombol, kata bergaris titik, kartu, dan jawaban tetap bekerja seperti biasa.
     Geser slide dan panah bawah tetap ada. Untuk papan ketik dan pembaca layar: tombol "Tampilkan menu" muncul saat difokus dengan Tab.
   - Pinyin hanya ada untuk kata yang pinyinnya tercetak di buku atau ditulis tangan di kamus. Kalimat tidak diberi pinyin buatan mesin.
   - Kalimat bisa didengar lewat suara peramban (speechSynthesis), sama seperti tombol suara di bagian lain situs.
   - Posisi slide terakhir tiap pelajaran disimpan di localStorage hsk_bj_pos dan ikut sinkron per akun (gabung per pelajaran, waktu baca
     terbaru menang). Yang terakhir dibaca tampil sebagai kartu lanjutkan di beranda dan tombol lanjutkan di daftar pelajaran.
   - Latihan bisa diisi (lihat bagian "isian latihan"): isian rumpang, A/B, dan 连线 diperiksa dengan kunci di perangkat; pertanyaan bacaan,
     pemanasan, tebak judul, 复述, 话题讨论, dan 命题写作 disimpan sebagai teks dan dinilai lewat chat Claude. Disimpan di hsk_bj_j<pelajaran>.
     Kunci disusun Zenta, belum diperiksa laoshi, jadi hasil "belum sama" bukan berarti pasti salah. */
(function(){
 "use strict";
 var ISI="https://n8n.zenta.web.id/webhook/hsk-u-isi",PAKET="bj5",CACHE="zenta-isi-v2",MAXL=36,PERBUKU=18,VER=3;
 var KIND={cv:"课",wu:"金",ks:"木",tx:"土",ct:"水",sd:"水",bd:"水",lt:"火",ex:"金",ap:"火"};
 var st={s:"idle",slides:[],by:{},gl:{},p:null};          /* s: idle | load | ok | net | bukan | sesi */
 var ui={v:"list",buku:1,l:0,i:0,py:true,id:false,full:false,menu:false,z:1};   /* menu: di layar penuh, peta adegan dan alat bawah sedang ditampilkan */
 var UKURAN=[.85,1,1.15,1.3,1.5,1.75];
 var realign=false,titip=0,minta=0;          /* titip, minta: pelajaran yang diminta dibuka lewat kartu lanjutkan di beranda */
 var el=null,titles=[],listening=false,pres=null,inerted=[],G=null,gcount=0;
 var TTS=typeof speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined";
 function $(id){return document.getElementById(id)}
 var e=window.hskEsc||function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]})};
 function hl(s){return e(s).replace(/\{\{(.+?)\}\}/g,'<mark class="bj-hl">$1</mark>')}
 function plain(s){return String(s==null?"":s).replace(/\{\{|\}\}/g,"")}
 function isStr(x){return typeof x==="string"}
 function isArr(x){return Array.isArray(x)}
 function zh(s){return /[㐀-鿿]/.test(String(s))}
 function lz(s){return zh(s)?' lang="zh"':""}

 /* ---- ikon (keluarga garis yang sama dengan menu situs) ---- */
 var IS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
 var IC={kiri:IS+'<path d="m15 18-6-6 6-6"/></svg>',kanan:IS+'<path d="m9 18 6-6-6-6"/></svg>',
  suara:IS+'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  penuh:IS+'<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
  tutup:IS+'<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>'};

 /* ---- akun ---- */
 function ownerLS(){try{var a=JSON.parse(localStorage.getItem("acct_auth")||"null");return !!(a&&(a.peran==="owner"||a.peran==="pemilik")&&typeof a.exp==="number"&&a.exp>Date.now()/1000)}catch(x){return false}}
 function owner(){try{var a=window.hskAuth,p=a?String(a.peran()||""):"";if(p==="owner"||p==="pemilik")return true}catch(x){}return ownerLS()}
 /* boleh membuka 课件: pemilik atau akun berakses penuh (pelanggan Zenta 汉+, trial bertanggal); server memeriksa ulang */
 function akses(){if(owner())return true;try{var a=window.hskAuth;return !!(a&&a.penuh&&a.penuh())}catch(x){return false}}
 function masuk(){try{var a=window.hskAuth;return !!(a&&a.email&&a.email())}catch(x){return false}}
 function akun(){try{var a=window.hskAuth;return{e:String(a.email()||""),t:String(a.token?a.token()||"":"")}}catch(x){return{e:"",t:""}}}
 function syncChip(){var b=$("n-bj");if(b)b.hidden=!(masuk()||owner())}

 /* ---- pilihan tampilan (per perangkat) ---- */
 try{var o=JSON.parse(localStorage.getItem("bj_opt")||"null");if(o&&typeof o==="object"){ui.py=o.py!==0;ui.id=o.id===1;if(UKURAN.indexOf(o.z)>=0)ui.z=o.z}}catch(x){}
 function saveOpt(){try{localStorage.setItem("bj_opt",JSON.stringify({py:ui.py?1:0,id:ui.id?1:0,z:ui.z}))}catch(x){}}

 /* ---- posisi terakhir (ikut sinkron per akun) ----
    localStorage hsk_bj_pos = {pelajaran: [slide dari 0, waktu baca ms, jumlah slide, bagian, nama slide]}.
    Pelajaran dengan waktu terbaru = yang terakhir dibaca. Selalu dibaca ulang dari penyimpanan, karena sinkron bisa mengubahnya kapan saja. */
 var KPOS="hsk_bj_pos";
 function bacaPos(){
  var o={};
  try{
   var q=JSON.parse(localStorage.getItem(KPOS)||"null");
   if(q&&typeof q==="object"&&!isArr(q))Object.keys(q).forEach(function(k){var l=+k,a=q[k];if(l>=1&&l<=MAXL&&Math.floor(l)===l&&isArr(a)&&a[0]>=0&&Math.floor(a[0])===a[0])o[l]=a});
  }catch(x){}
  return o;
 }
 function posisi(l){
  var a=bacaPos()[l];
  return a?{l:+l,i:a[0],t:+a[1]||0,n:+a[2]||0,sec:isStr(a[3])?a[3]:"",nm:isStr(a[4])?a[4]:""}:null;
 }
 function terakhir(){
  var o=bacaPos(),b=0,t=-1;
  Object.keys(o).forEach(function(k){var w=+o[k][1]||0;if(w>t){t=w;b=+k}});
  return b?posisi(b):null;
 }
 function potong(s,n){return String(s==null?"":s).slice(0,n)}
 function catat(){
  var L=st.by[ui.l],s=L&&L[ui.i];if(!s)return;
  var o=bacaPos();
  o[ui.l]=[ui.i,Date.now(),L.length,potong(s.sec,40),potong(plain(namaSlide(s)),60)];
  try{localStorage.setItem(KPOS,JSON.stringify(o))}catch(x){}
 }
 /* isi pelajaran bisa direvisi sehingga nomor slide bergeser: cari slide dengan bagian dan nama yang sama, yang terdekat dari nomor lama */
 function cariSlide(L,r){
  if(!r)return 0;
  var i=r.i<L.length?r.i:L.length-1;
  if(!r.sec&&!r.nm)return i;
  function cocok(j){return!!L[j]&&potong(L[j].sec,40)===r.sec&&potong(plain(namaSlide(L[j])),60)===r.nm}
  for(var d=0;d<L.length;d++){if(cocok(i-d))return i-d;if(cocok(i+d))return i+d}
  return i;
 }
 /* posisi lama (bj_pos, hanya di perangkat ini) dipindahkan sekali. Waktunya 0 atau 1 supaya posisi dari server selalu menang. */
 function pindahLama(){
  try{
   var lama=localStorage.getItem("bj_pos");
   if(lama===null||!akses())return;
   var q=JSON.parse(lama),o=bacaPos();
   if(q&&q.at&&typeof q.at==="object")Object.keys(q.at).forEach(function(k){var l=+k,i=+q.at[k];if(!o[l]&&l>=1&&l<=MAXL&&i>=0&&Math.floor(i)===i)o[l]=[i,+q.last===l?1:0,0,"",""]});
   if(q&&+q.last>=1&&+q.last<=MAXL&&!o[+q.last])o[+q.last]=[0,1,0,"",""];
   if(Object.keys(o).length)localStorage.setItem(KPOS,JSON.stringify(o));
   localStorage.removeItem("bj_pos");
  }catch(x){}
 }

 /* ---- validasi isi dari server ---- */
 function blokOk(b){return !!b&&typeof b==="object"&&isStr(b.t)}
 function slideOk(s){
  if(!s||typeof s!=="object"||isArr(s))return false;
  if(!(s.l>=1&&s.l<=MAXL&&Math.floor(s.l)===s.l))return false;
  if(!isStr(s.k)||!KIND[s.k]||!isStr(s.sec)||!isStr(s.si)||!isArr(s.b))return false;
  if(s.t!==undefined&&!isStr(s.t))return false;
  if(s.sc!==undefined&&!(typeof s.sc==="number"&&s.sc>=0&&s.sc<100&&Math.floor(s.sc)===s.sc))return false;
  if(s.scl!==undefined&&(!isStr(s.scl)||s.scl.length>8))return false;
  if(s.scn!==undefined&&(!isStr(s.scn)||s.scn.length>160))return false;
  for(var i=0;i<s.b.length;i++)if(!blokOk(s.b[i]))return false;
  return true;
 }
 /* kamus pelajaran: {kata: [pinyin, kelas, arti]}; kunci diurut dari yang terpanjang supaya 吵架 menang atas 吵 */
 function glOk(s){
  if(!s||s.k!=="gx"||!(s.l>=1&&s.l<=MAXL&&Math.floor(s.l)===s.l)||!s.gl||typeof s.gl!=="object"||isArr(s.gl))return false;
  var ks=Object.keys(s.gl);if(!ks.length||ks.length>400)return false;
  for(var i=0;i<ks.length;i++){var v=s.gl[ks[i]];if(!isArr(v)||v.length!==3||!isStr(v[0])||!isStr(v[1])||!isStr(v[2])||!ks[i])return false}
  return true;
 }
 function mkGl(o){var k=Object.keys(o);k.sort(function(a,b){return b.length-a.length});return{keys:k,map:o}}
 function apply(D){
  if(!isArr(D))return false;
  var flat=[],ok=[],by={},gl={};
  D.forEach(function(x){if(isArr(x))x.forEach(function(y){flat.push(y)});else flat.push(x)});
  flat.forEach(function(s){
   if(s&&typeof s==="object"&&s.k==="gx"){if(glOk(s))gl[s.l]=mkGl(s.gl);return}
   if(slideOk(s))ok.push(s);
  });
  if(!ok.length)return false;
  ok.forEach(function(s){(by[s.l]=by[s.l]||[]).push(s)});
  st.slides=ok;st.by=by;st.gl=gl;
  if(ui.v==="pres"){if(!by[ui.l])ui.v="list";else if(ui.i>=by[ui.l].length)ui.i=by[ui.l].length-1}
  return true;
 }
 function lepas(){st.slides=[];st.by={};st.gl={}}

 /* ---- Cache API per akun ---- */
 function ckey(m){return "/__isi/"+PAKET+"/"+encodeURIComponent(m)}
 function cache(){try{return typeof caches!=="undefined"&&caches&&caches.open?caches.open(CACHE):Promise.reject(new Error("tanpa cache"))}catch(x){return Promise.reject(x)}}
 function cacheGet(m){return cache().then(function(c){return c.match(ckey(m))}).then(function(r){return r?r.json():null}).catch(function(){return null})}
 function cachePut(m,D,ck,n){cache().then(function(c){return c.put(ckey(m),new Response(JSON.stringify({t:Date.now(),v:VER,ck:ck,n:n,D:D}),{headers:{"Content-Type":"application/json"}}))}).catch(function(){})}
 function cacheDel(m){cache().then(function(c){return c.delete(ckey(m))}).catch(function(){})}

 /* ---- minta isi ke server. Hasil: "ok" | "bukan" (403) | "sesi" (401) | "net" ---- */
 function ambil(a){
  if(!a.t)return Promise.resolve("sesi");
  var ctl=typeof AbortController!=="undefined"?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},30000);
  return fetch(ISI,{method:"POST",headers:{"Content-Type":"application/json"},mode:"cors",signal:ctl?ctl.signal:undefined,body:JSON.stringify({secret:a.t,paket:PAKET})})
   .then(function(r){
    if(r.status===403)return"bukan";
    if(r.status===401)return"sesi";
    if(!r.ok)return"net";
    return r.json().then(function(j){if(j&&j.ok===true&&j.paket===PAKET&&j.v===VER&&apply(j.D)){cachePut(a.e,flatRaw(j.D),isStr(j.ck)?j.ck:undefined,typeof j.n==="number"?j.n:undefined);return"ok"}return"net"});
   })
   .catch(function(){return"net"})
   .then(function(x){clearTimeout(to);return x});
 }
 /* tanya sidik jari isi di server tanpa mengunduhnya. Hasil: "ok" (salinan masih terbaru atau server tak terjangkau) | "baru" (isi di server berubah) | "bukan" | "sesi" */
 function cek(a,c){
  var ctl=typeof AbortController!=="undefined"?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},15000);
  return fetch(ISI,{method:"POST",headers:{"Content-Type":"application/json"},mode:"cors",signal:ctl?ctl.signal:undefined,body:JSON.stringify({secret:a.t,paket:PAKET,cek:1})})
   .then(function(r){
    if(r.status===403)return"bukan";
    if(r.status===401)return"sesi";
    if(!r.ok)return"ok";
    return r.json().then(function(j){
     if(!(j&&j.ok===true&&j.paket===PAKET&&j.v===VER&&isStr(j.ck)&&typeof j.n==="number"))return"ok";
     return j.ck===c.ck&&j.n===c.n?"ok":"baru";
    });
   })
   .catch(function(){return"ok"})
   .then(function(x){clearTimeout(to);return x});
 }
 function flatRaw(D){var o=[];D.forEach(function(x){if(isArr(x))x.forEach(function(y){o.push(y)});else o.push(x)});return o}
 function muat(paksa){
  if(st.p)return st.p;
  if(!akses()){st.s="bukan";lepas();return Promise.resolve()}
  var a=akun();st.s="load";
  st.p=(paksa?Promise.resolve(null):cacheGet(a.e)).then(function(c){
   if(c&&c.v===VER&&apply(c.D)){
    st.s="ok";draw();
    var penuh=function(){return ambil(a).then(function(x){return x==="net"?"ok":x})};   /* salinan lama tetap dipakai bila server tak terjangkau */
    if(!isStr(c.ck)||typeof c.n!=="number")return penuh();      /* salinan buatan versi lama tidak punya sidik jari */
    return cek(a,c).then(function(x){return x==="baru"?penuh():x});
   }
   draw();
   return ambil(a);
  }).then(function(x){
   if(x==="bukan"||x==="sesi"){cacheDel(a.e);lepas()}
   st.s=x;st.p=null;
   if(!(x==="ok"&&ui.v==="pres"&&el&&el.querySelector&&el.querySelector(".bj-pres")))draw();
  },function(){st.s="net";st.p=null;draw()});
  return st.p;
 }

 /* ---- suara ---- */
 function say(t){
  if(!TTS)return;
  try{
   speechSynthesis.cancel();
   var vs=speechSynthesis.getVoices(),v=null,i;
   for(i=0;i<vs.length;i++)if(/^zh/i.test(vs[i].lang)){v=vs[i];break}
   (String(t).match(/[^。！？]+[。！？”"]*/g)||[String(t)]).forEach(function(s){
    var u=new SpeechSynthesisUtterance(s);if(v)u.voice=v;u.lang=v?v.lang:"zh-CN";u.rate=.85;speechSynthesis.speak(u);
   });
  }catch(x){}
 }
 function stopSay(){try{if(TTS)speechSynthesis.cancel()}catch(x){}}
 function sp(t,lab){
  if(!TTS)return"";
  var s=plain(t);
  return '<button type="button" class="bj-sp" data-say="'+e(s)+'" aria-label="'+(lab||"Dengarkan kalimat")+'">'+IC.suara+'</button>';
 }

 /* ---- ketuk-untuk-arti: kata kamus di teks hanzi dibungkus tombol; G = kamus slide yang sedang dirender ---- */
 function glossify(t){
  if(!G||!G.keys.length)return e(t);
  var o="",i=0,n=t.length,k,w,hit;
  while(i<n){
   hit=null;
   for(k=0;k<G.keys.length;k++){w=G.keys[k];if(t.substr(i,w.length)===w){hit=w;break}}
   if(hit){gcount++;o+='<button type="button" class="bj-w" data-w="'+e(hit)+'" aria-pressed="false">'+e(hit)+'</button>';i+=hit.length}
   else{o+=e(t.charAt(i));i++}
  }
  return o;
 }
 /* teks dengan {{sorotan}} dan kata kamus */
 function mark(s){
  s=String(s==null?"":s);
  var out="",re=/\{\{(.+?)\}\}/g,last=0,m;
  while((m=re.exec(s))){out+=glossify(s.slice(last,m.index))+'<mark class="bj-hl">'+glossify(m[1])+'</mark>';last=re.lastIndex}
  return out+glossify(s.slice(last));
 }

 /* ---- sorotan, suara, dan daftar contoh untuk blok gaya papan tulis ---- */
 function h3(s){return e(s).replace(/\{\{(.+?)\}\}/g,'<mark class="bj-m a">$1</mark>').replace(/\[\[(.+?)\]\]/g,'<mark class="bj-m b">$1</mark>').replace(/\(\((.+?)\)\)/g,'<mark class="bj-m x">$1</mark>')}
 /* teks yang diucapkan: tanpa tanda sorotan dan tanpa sisipan pinyin dalam kurung */
 function suara(s){return String(s==null?"":s).replace(/\{\{|\}\}|\[\[|\]\]|\(\(|\)\)/g,"").replace(/\([A-Za-zÀ-ɏ][^)]*\)/g,"")}
 function contoh(r){
  if(!isArr(r))return"";
  return '<li><span class="tx"><span class="z"'+lz(r[0])+'>'+h3(r[0])+'</span>'+(isStr(r[1])&&r[1]?'<span class="bj-i" data-tr>'+e(r[1])+'</span>':"")+'</span>'+(zh(r[0])?sp(suara(r[0])):"")+'</li>';
 }
 function daftar(x,kelas){return isArr(x)&&x.length?'<ul class="'+(kelas||"bj-ck")+'">'+x.map(contoh).join("")+'</ul>':""}
 function warna(n){return n===2||n===3?"w"+n:"w1"}
 function tabelRole(label,kolom,badan){
  return '<div class="bj-tw"><table role="table" aria-label="'+e(label)+'"><thead role="rowgroup"><tr role="row">'+kolom.map(function(k){return '<th role="columnheader" scope="col" lang="zh">'+e(k)+'</th>'}).join("")+'</tr></thead>'+badan+'</table></div>';
 }
 /* latihan posisi: pilih = huruf yang diketuk, null = buka jawaban, false = tutup */
 function posSet(box,pilih){
  var a=box.getAttribute("data-a"),r=box.querySelector(".r"),v=box.querySelector(".v"),buka=pilih!==false;
  box.setAttribute("data-open",buka?"1":"0");r.hidden=!buka;
  box.querySelectorAll(".bj-po").forEach(function(x){
   var l=x.getAttribute("data-p"),benar=buka&&l===a,salah=buka&&l===pilih&&l!==a;
   x.classList.toggle("ok",benar);x.classList.toggle("no",salah);
   x.setAttribute("aria-pressed",String(buka&&l===pilih));
   x.textContent=(benar?"✓ ":salah?"✗ ":"")+l;
  });
  var t=!buka?"":pilih===null?"Jawaban: "+a:pilih===a?"Benar, posisinya "+a+".":"Belum tepat. Jawabannya "+a+".";
  v.textContent=t;
  return t;
 }

 /* ---- blok isi ---- */
 function cell(c,th,kol){
  var x=c,sp=1;
  if(c&&typeof c==="object"){x=c.x;sp=c.sp>1?Math.floor(c.sp):1}
  var t=th?"th":"td",s=(x===""||x==null)?"":hl(x);
  return "<"+t+(sp>1?' colspan="'+sp+'"':"")+(s===""&&!th?' class="e"':"")+(th?' scope="col"':"")+(isStr(kol)&&kol&&s!==""?' data-h="'+e(kol)+'"':"")+lz(x)+">"+s+"</"+t+">";
 }
 var B={
  p:function(b){
   var g=isStr(b.g)&&b.g?'<span class="bj-g"><span class="bj-vh">Adegan </span>'+e(b.g)+'</span>':"";
   var h='<div class="bj-pb"><p class="bj-p" lang="zh">'+mark(b.x)+sp(b.x)+'</p>'+(isStr(b.i)&&b.i?'<p class="bj-i" data-tr>'+e(b.i)+'</p>':"")+'</div>';
   return g?'<div class="bj-pr">'+g+h+'</div>':h;
  },
  n:function(b){return '<p class="bj-n">'+hl(b.x)+'</p>'},
  hd:function(b){return '<h3 class="bj-h'+(zh(b.x)?'':' id')+'"'+lz(b.x)+'>'+hl(b.x)+'</h3>'},
  li:function(b){return isArr(b.x)?'<ul class="bj-li">'+b.x.map(function(x){return '<li'+lz(x)+'>'+hl(x)+'</li>'}).join("")+'</ul>':""},
  ex:function(b){
   if(!isArr(b.x))return "";
   return '<ol class="bj-ex">'+b.x.map(function(r){return '<li><p class="bj-z" lang="zh">'+mark(r.z)+sp(r.z)+'</p>'+(isStr(r.i)&&r.i?'<p class="bj-i" data-tr>'+e(r.i)+'</p>':"")+'</li>'}).join("")+'</ol>';
  },
  qa:function(b){return soalJawab(b)},
  tb:function(b){
   if(!isArr(b.r))return "";
   var head=isArr(b.c)&&b.c.some(function(x){return x!==""&&x!=null});
   return '<div class="bj-tbw" role="region" tabindex="0" aria-label="'+e(b.cap||"Tabel")+'"><table>'+(b.cap?'<caption'+lz(b.cap)+'>'+e(b.cap)+'</caption>':"")
    +(head?'<thead><tr>'+b.c.map(function(c){return cell(c,true)}).join("")+'</tr></thead>':"")
    +'<tbody>'+b.r.map(function(r){return '<tr>'+(isArr(r)?r.map(function(c,i){return cell(c,false,head?b.c[i]:"")}).join(""):"")+'</tr>'}).join("")+'</tbody></table></div>';
  },
  wb:function(b){return isArr(b.x)?'<ul class="bj-wb" aria-label="Bank kata" lang="zh">'+b.x.map(function(x){return '<li>'+hl(x)+'</li>'}).join("")+'</ul>':""},
  kt:function(b){
   if(!isArr(b.x))return "";
   return '<ul class="bj-kt">'+b.x.map(function(r){
    return '<li'+(r.k?' class="rem"':'')+'><span class="n">'+(r.n?e(r.n):"")+'</span>'
     +'<div class="w"><span class="z"><span lang="zh">'+e(r.z)+'</span>'+(r.s?'<span class="st" aria-label="tanda bintang di buku">*</span>':"")+sp(r.z,"Dengarkan kata")+'</span>'
     +'<span class="p bj-py">'+e(r.p)+(r.c?' <span class="c">'+e(r.c)+'</span>':"")+'</span>'+(r.k?'<span class="tg">'+e(r.k)+'</span>':"")+'</div>'
     +'<span class="m">'+e(r.i)+(r.e?'<small lang="en">'+e(r.e)+'</small>':"")+'</span>'
     +(r.ch?'<span class="ch"><span class="chl">Rangkaian</span><span lang="zh">'+hl(r.ch)+'</span></span>':"")
     +(r.u?'<span class="u">'+e(r.u)+'</span>':"")+'</li>';
   }).join("")+'</ul>';
  },
  sd:function(b){
   return '<article class="bj-sd"><div class="w"><span class="py bj-py">'+e(b.p)+'</span><b class="zz" lang="zh">'+e(b.z)+'</b><span class="en" lang="en">'+e(b.e)+'</span></div>'
    +'<div><p class="f">'+e(b.f)+'</p><p class="cl" lang="zh">'+mark(b.c)+'</p><p class="xx" lang="zh">'+mark(b.x)+sp(b.x)+'</p>'+(isStr(b.i)&&b.i?'<p class="bj-i" data-tr>'+e(b.i)+'</p>':"")+'</div></article>';
  },
  cv:function(b){
   return '<div class="bj-cv"><p class="bj-i no" aria-hidden="true" lang="zh">第 '+e(b.n)+' 课</p><p class="zz" lang="zh">'+e(b.z)+'</p><p class="en">'+e(b.e)+'</p><p class="id">'+e(b.i)+'</p></div>';
  },
  pq:function(b){
   return isArr(b.q)?'<div class="bj-pq"><p class="bj-pql">'+e(b.x)+'</p><ol>'+b.q.map(function(x){return '<li>'+e(x)+'</li>'}).join("")+'</ol></div>':"";
  },
  rv:function(b){
   if(!isArr(b.x))return "";
   var d=b.d==="i"?"i":"z";
   return '<ul class="bj-rv">'+b.x.map(function(r){
    var f=d==="z"?'<span class="f" lang="zh">'+e(r.z)+'</span>':'<span class="f">'+e(r.i)+'</span>';
    var k=d==="z"?'<span class="bj-py">'+e(r.p)+'</span> <span>'+e(r.i)+'</span>':'<b lang="zh">'+e(r.z)+'</b> <span class="bj-py">'+e(r.p)+'</span>';
    return '<li><button type="button" class="bj-rc'+(d==="i"?" i":"")+'" aria-pressed="false">'+f+'<span class="b" hidden>'+k+'</span></button></li>';
   }).join("")+'</ul>';
  },
  kata:function(b){
   var k=isArr(b.k)?b.k:[];
   return '<div class="bj-kata"><p class="h"><span class="z" lang="zh">'+e(b.z)+'</span>'+(b.s?'<span class="st" role="img" aria-label="tanda bintang di buku">*</span>':"")+sp(b.z,"Dengarkan kata")
    +'<span class="p bj-py">'+e(b.p)+'</span>'+(b.c?'<span class="c">'+e(b.c)+'</span>':"")+'</p><p class="m">'+e(b.i)+'</p>'
    +(k.length?'<ul class="bj-hz" aria-label="Arti per bagian">'+k.map(function(r){return '<li><span class="k" lang="zh">'+e(r[0])+'</span><span class="a" aria-hidden="true">↓</span><span class="az" lang="zh">'+e(r[1])+'</span><span class="ai">'+e(r[2])+'</span></li>'}).join("")+'</ul>':"")
    +daftar(b.x)+(isStr(b.u)&&b.u?'<p class="bj-n">'+e(b.u)+'</p>':"")+'</div>';
  },
  cmp:function(b){
   if(!isArr(b.r))return"";
   var nama=b.r.map(function(w){return w[0]}).join(" dan ");
   var badan=b.r.map(function(w,i){
    return '<tbody role="rowgroup" class="w'+(i%2+1)+'"><tr role="row" class="kw"><th role="rowheader" colspan="3" scope="rowgroup" lang="zh">'+e(w[0])+'</th></tr>'
     +w[1].map(function(r){return '<tr role="row" class="cm"><td role="cell" class="ps"'+lz(r[0])+'>'+e(r[0])+'</td><td role="cell" class="ms">'+e(r[1])+'</td><td role="cell" class="ex">'+daftar(r[2])+'</td></tr>'}).join("")+'</tbody>';
   }).join("");
   return '<div class="bj-cmp">'+daftar(b.s,"bj-psg")
    +(isArr(b.a)?'<ul class="bj-arh">'+b.a.map(function(x){return '<li>'+h3(x)+'</li>'}).join("")+'</ul>':"")
    +tabelRole("Perbandingan "+nama,["词性","意思","例句"],badan)+(isStr(b.n)&&b.n?'<p class="bj-n">'+e(b.n)+'</p>':"")+'</div>';
  },
  yd:function(b){
   if(!isArr(b.r))return"";
   return tabelRole("Ringkasan arti dan pola",["意思","句型","例句"],'<tbody role="rowgroup">'+b.r.map(function(r){
    return '<tr role="row" class="yr '+warna(r[0])+'"><td role="cell" class="ms">'+e(r[1])+'</td><td role="cell" class="pt" data-h="句型">'+h3(r[2])+'</td><td role="cell" class="ex" data-h="例句">'+daftar(r[3])+'</td></tr>';
   }).join("")+'</tbody>');
  },
  pola:function(b){
   return '<div class="bj-pola '+warna(b.c)+'"><p class="f">'+h3(b.f)+'</p>'
    +(isStr(b.h)&&b.h?'<p class="h"><span lang="zh">'+e(b.h)+'</span>'+(isStr(b.hi)&&b.hi?'<span class="hi">'+e(b.hi)+'</span>':"")+'</p>':"")+daftar(b.x)+'</div>';
  },
  rk:function(b){
   if(!isArr(b.g))return"";
   return b.g.map(function(g){
    return '<table class="bj-rk"><caption><span lang="zh">'+e(g[0])+'</span> <small>'+e(g[1])+'</small></caption><tbody>'+g[2].map(function(u){
     return (u[0]?'<tr class="s"><th scope="col" lang="zh">'+e(u[0])+'</th><th scope="col" lang="zh">'+e(u[1])+'</th></tr>':"")
      +u[2].map(function(r){return '<tr><td lang="zh">'+e(r[0])+'</td><td lang="zh">'+e(r[1])+'</td></tr>'}).join("");
    }).join("")+'</tbody></table>';
   }).join("");
  },
  pos:function(b){
   return '<div class="bj-pos" data-a="'+e(b.a)+'" data-open="0"><p class="s" lang="zh">'+e(b.x).replace(/[A-D]/g,'<span class="l">$&</span>')+' <span class="w">（'+e(b.w)+'）</span></p>'
    +'<div class="o" role="group" aria-label="Pilih posisi untuk '+e(b.w)+'">'+["A","B","C","D"].map(function(l){return '<button type="button" class="bj-po" data-p="'+l+'" aria-pressed="false">'+l+'</button>'}).join("")+'</div>'
    +'<div class="r" hidden><p class="v"></p><p class="z" lang="zh">'+e(b.z)+sp(b.z)+'</p><p class="bj-i">'+e(b.i)+'</p></div></div>';
  }
 };
 /* ---- isian latihan: bagian buku yang minta dijawab diberi kotak jawaban ----
    Jawaban disimpan per pelajaran di localStorage hsk_bj_j<nomor> = {id: {j: jawaban, t: waktu ms, q: soal, s: letak slide, c: 1 sama dengan kunci | 0 belum}}.
    id = sidik teks soal, jadi revisi urutan slide tidak memindahkan jawaban. Kuncinya ikut sinkron per akun (gabung per soal, waktu terbaru menang)
    dan dinilai pemilik lewat chat Claude, yang membacanya dari tabel hsk_progres. Situs tidak mengirim apa pun ke model AI. */
 var KJ="hsk_bj_j",MAKSKIRIM=45000;               /* sinkron hanya mengirim nilai sampai 45.000 karakter */
 var KOSONG=/_{2,}|＿{2,}/g;
 var PILIHAN=/\s*[（(]\s*A[.．、]\s*(.+?)\s+B[.．、]\s*(.+?)\s*[)）]/;
 var ISISENDIRI=/^[（(](?:tulis|isi) sendiri(?:,\s*(.*?))?[)）]$/;
 function sidik(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
 function mengetik(a){return !!a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA")}

 /* satu kotak jawaban. o.jenis: "tulis" (area teks), "isian" (isi rumpang + Periksa), "ab" (dua tombol), "pilih" (daftar pilihan) */
 function bidang(o){
  var id=sidik(o.kunci),f="bj-f-"+id,ket=o.ket?' aria-describedby="'+o.ket+'"':"",i,h;
  h='<div class="bj-isi" data-id="'+id+'" data-jenis="'+o.jenis+'" data-q="'+e(potong(plain(o.soal),300))+'"'+(o.k!==undefined?' data-k="'+e(o.k)+'"':"")+(o.min?' data-min="'+o.min+'"':"")+'>';
  if(o.jenis==="ab"){
   var tombol=["A","B"].map(function(l,n){return '<button type="button" data-p="'+l+'" aria-pressed="false">'+l+'. <span'+lz(o.opsi[n])+'>'+e(o.opsi[n])+'</span></button>'}).join("");
   for(i=0;i<o.n;i++){
    var nama=o.n>1?"Pilihan untuk kosong "+(i+1):"Pilih jawaban";
    h+=(o.n>1?'<p class="bj-il" aria-hidden="true">Kosong '+(i+1)+'</p>':"")+'<div class="bj-ab" role="group" aria-label="'+nama+'"'+ket+'>'+tombol+'</div>';
   }
  }else if(o.jenis==="isian"){
   h+='<div class="bj-ib">';
   for(i=0;i<o.n;i++)h+='<label class="bj-il" for="'+f+'-'+i+'">'+(o.n>1?"Kosong "+(i+1):"Isi bagian kosong")+'</label><input type="text" id="'+f+'-'+i+'" maxlength="160" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"'+ket+'>';
   h+='<button type="button" class="bj-cek">Periksa</button></div>';
  }else if(o.jenis==="pilih"){
   h+='<label class="bj-il" for="'+f+'"'+lz(o.soal)+'>'+o.label+'</label><select id="'+f+'"><option value="">Pilih</option>'+o.opsi.map(function(x){return '<option value="'+e(x)+'">'+e(x)+'</option>'}).join("")+'</select>';
  }else{
   if(o.hint)ket=' aria-describedby="'+f+'-h"';
   h+='<label class="bj-il'+(o.soalLabel?" soal":"")+'" for="'+f+'">'+o.label+'</label>'+(o.hint?'<p class="bj-ih" id="'+f+'-h">'+hl(o.hint)+'</p>':"")
    +'<textarea id="'+f+'" rows="'+(o.baris||2)+'" maxlength="'+(o.maks||1000)+'"'+ket+'></textarea>'+(o.min?'<p class="bj-hit"></p>':"");
  }
  return h+'<p class="bj-st" role="status"></p></div>';
 }
 function kunciHtml(apa,isi){return '<details class="bj-qa"><summary><span class="l">Lihat '+apa+'</span><span class="t">Sembunyikan '+apa+'</span></summary><div class="bj-a">'+isi+'</div></details>'}

 /* tanya jawab: bentuk kotaknya mengikuti bentuk soal. Jawaban yang di buku bebas ("Contoh jawaban") tidak pernah diperiksa otomatis. */
 function soalJawab(b){
  var q=String(b.q),a=String(b.a),n=isStr(b.n)?b.n:"",rumpang=(q.match(KOSONG)||[]).length,bebas=/Contoh jawaban/.test(n+" "+a);
  var ab=PILIHAN.exec(q),huruf=[],rx=/(?:^|;)\s*([AB])[.．、]/g,m,tampil=q,kunci="qa|"+q,sid="bj-q-"+sidik(kunci),kotak;
  while((m=rx.exec(a)))huruf.push(m[1]);       /* "B. … (kosong pertama); A. … (kosong kedua)" = dua pilihan terpisah */
  if(!bebas&&rumpang&&ab&&huruf.length){
   var banyak=huruf.length>1&&huruf.length===rumpang?rumpang:1;
   tampil=q.replace(PILIHAN,"");kotak=bidang({kunci:kunci,jenis:"ab",soal:q,k:huruf.slice(0,banyak).join(","),n:banyak,opsi:[ab[1],ab[2]],ket:sid});
  }
  else if(!bebas&&rumpang)kotak=bidang({kunci:kunci,jenis:"isian",soal:q,k:a,n:rumpang,ket:sid});
  else kotak=bidang({kunci:kunci,jenis:"tulis",soal:q,label:"Jawabanmu",ket:sid});
  return '<div class="bj-q"><p class="bj-qt" id="'+sid+'"'+lz(q)+'>'+hl(tampil)+'</p>'+kotak
   +kunciHtml(bebas?"contoh jawaban":"jawaban",'<p class="bj-za"'+lz(a)+'>'+hl(a)+sp(a)+'</p>'+(n?'<p class="bj-n">'+e(n)+'</p>':""))+'</div>';
 }
 /* pertanyaan pemanasan dan tebak judul */
 function tanyaPq(b){
  return '<div class="bj-pq"><p class="bj-pql">'+e(b.x)+'</p><ol>'+b.q.map(function(x){return '<li>'+bidang({kunci:"pq|"+x,jenis:"tulis",soal:x,label:e(x),soalLabel:1})+'</li>'}).join("")+'</ol></div>';
 }
 /* 话题讨论: satu kotak per pertanyaan */
 function diskusi(b){
  return '<ul class="bj-li bj-lisi">'+b.x.map(function(x){return '<li>'+bidang({kunci:"li|"+x,jenis:"tulis",soal:x,label:'<span'+lz(x)+'>'+hl(x)+'</span>',soalLabel:1,baris:3,maks:1500})+'</li>'}).join("")+'</ul>';
 }
 function kotakUmum(s,b){return bidang({kunci:"p|"+s.si+"|"+b.x,jenis:"tulis",soal:b.x,label:"Jawabanmu",baris:3,maks:1500})}
 function karangan(b){
  var m=/不少于\s*(\d+)\s*字/.exec(b.x);
  return bidang({kunci:"tulis|"+b.x,jenis:"tulis",soal:b.x,label:"Tulisanmu (dalam bahasa Mandarin)",baris:7,maks:2000,min:m?+m[1]:0});
 }
 /* tabel pemanasan yang di buku diisi pelajar: ditampilkan sebagai kotak per sel, bukan tabel, supaya muat di HP */
 function perluIsi(b){return b.t==="tb"&&isArr(b.r)&&b.r.some(function(r){return isArr(r)&&r.some(function(c){c=String(c==null?"":c);return c===""||ISISENDIRI.test(c)||/……$/.test(c)})})}
 function tabelIsi(s,b){
  var kol=isArr(b.c)?b.c:[],berlabel=kol[0]==="",h='<div class="bj-q">'+(b.cap?'<p class="bj-n">'+e(b.cap)+'</p>':"");
  b.r.forEach(function(r,ri){
   var nama=berlabel?String(r[0]):(b.r.length>1?"Baris "+(ri+1):"");
   h+='<div class="bj-brs">'+(nama?'<p class="bj-bn"'+lz(nama)+'>'+e(nama)+'</p>':"");
   r.forEach(function(c,ci){
    if(berlabel&&ci===0)return;
    var t=String(c==null?"":c),m=ISISENDIRI.exec(t),kosong=t===""||!!m,k=String(kol[ci]||"Jawabanmu");
    if(!kosong)h+='<p class="bj-ada"><span class="k"'+lz(k)+'>'+e(k)+'</span> <span'+lz(t)+'>'+hl(t)+'</span></p>';
    if(kosong||/……$/.test(t))h+=bidang({kunci:"tb|"+s.si+"|"+ri+"|"+ci,jenis:"tulis",soal:(nama?nama+" · ":"")+k,label:e(k)+(kosong?"":" (tambahkan)"),hint:m&&m[1]||"",maks:500});
   });
   h+='</div>';
  });
  return h+'</div>';
 }
 /* 连线 dan kunci ikon: tiap baris dipasangkan lewat daftar pilihan; tabel aslinya jadi kunci yang tertutup */
 function perluCocok(s,b){
  return b.t==="tb"&&isArr(b.r)&&b.r.every(function(r){return isArr(r)&&r.length>=2})&&((s.sec==="练习"&&/连/.test(s.t||""))||(s.sec==="热身"&&/^Kunci/.test(b.cap||"")));
 }
 function tanpaContoh(x){return String(x).replace(/\s*[（(][^（()）]*contoh[^（()）]*[)）]/i,"")}
 function cocokkan(s,b){
  var contohnya=[],soal=[],opsi=[],judulnya=b.cap&&!/^Kunci/.test(b.cap)?b.cap:String(b.c&&b.c[0]||"Pasangkan");
  b.r.forEach(function(r){
   if(r.some(function(c){return/contoh/i.test(String(c))}))contohnya.push(r);
   else{soal.push(r);if(opsi.indexOf(r[1])<0)opsi.push(r[1])}
  });
  opsi.sort(function(x,y){return String(x).localeCompare(String(y),"zh")});
  return '<div class="bj-q bj-cocok"><p class="bj-bn">'+e(judulnya)+'</p>'
   +contohnya.map(function(r){var a=tanpaContoh(r[0]),z=tanpaContoh(r[1]);return '<p class="bj-n">Contoh: <span'+lz(a)+'>'+e(a)+'</span> → <span'+lz(z)+'>'+e(z)+'</span></p>'}).join("")
   +soal.map(function(r){return bidang({kunci:"cocok|"+s.si+"|"+judulnya+"|"+r[0],jenis:"pilih",soal:r[0],label:e(r[0]),k:r[1],opsi:opsi})}).join("")
   +kunciHtml("kunci",B.tb(b))+'</div>';
 }
 /* html versi isian untuk satu blok, atau null bila blok ditampilkan biasa. ada = keadaan slide yang sedang digambar */
 function latih(s,b,ada){
  if(b.t==="pq")return ada.qa||!isArr(b.q)?null:tanyaPq(b);          /* "Baca untuk menjawab" sudah punya kotak di soal qa-nya */
  if(b.t==="tb"){
   if(perluCocok(s,b))return cocokkan(s,b);
   return s.sec==="热身"&&s.si!=="Peta teks"&&perluIsi(b)?tabelIsi(s,b):null;
  }
  if(s.sec==="运用"){
   if(b.t==="hd"&&/写作|作文/.test(b.x))ada.karangan=true;
   if(b.t==="li"&&isArr(b.x))return diskusi(b);
   if(b.t==="p"&&ada.karangan){ada.karangan=false;return B.p(b)+karangan(b)}
   if(b.t==="p"&&!ada.li&&/[？?]\s*$/.test(b.x))return B.p(b)+kotakUmum(s,b);
  }
  if(s.sec==="热身"&&b.t==="p"&&ada.pKotak){ada.pKotak=false;return B.p(b)+kotakUmum(s,b)}
  return null;
 }

 function blocks(s){
  var ada={qa:s.b.some(function(b){return b.t==="qa"}),li:s.b.some(function(b){return b.t==="li"}),karangan:false,
   pKotak:s.sec==="热身"&&!s.b.some(function(b){return perluCocok(s,b)||perluIsi(b)})};
  var h=s.b.map(function(b){
   try{var x=latih(s,b,ada);if(x!==null)return x}catch(z){}
   try{return B[b.t]?B[b.t](b):""}catch(z){return ""}
  }).join("");
  var ulang=s.sec==="练习"&&s.b.some(function(b){return b.t==="p"&&/复述/.test(b.x)});
  if(ulang)h+=bidang({kunci:"ulang|"+s.si,jenis:"tulis",soal:"复述课文内容 (ceritakan kembali isi teks)",label:"Ceritamu (dalam bahasa Mandarin)",baris:6,maks:2000});
  if(ulang||s.sec==="运用"&&h.indexOf("bj-isi")>=0)h+='<p class="bj-n">Untuk dinilai, tulis di chat Claude: “nilai jawaban 课件 pelajaran '+(+s.l)+'”.</p>';
  return h;
 }
 function hasQa(s){return s.b.some(function(b){return b.t==="qa"||b.t==="rv"||b.t==="pos"||perluCocok(s,b)})}

 /* ---- simpan, pulihkan, periksa ---- */
 function bacaJ(l){try{var o=JSON.parse(localStorage.getItem(KJ+l)||"null");return o&&typeof o==="object"&&!isArr(o)?o:{}}catch(x){return{}}}
 function nilaiKotak(k){
  if(k.getAttribute("data-jenis")==="ab"){
   var p=Array.prototype.map.call(k.querySelectorAll(".bj-ab"),function(g){var b=g.querySelector('[aria-pressed="true"]');return b?b.getAttribute("data-p"):""});
   return p.some(Boolean)?p.join(","):"";
  }
  var v=Array.prototype.map.call(k.querySelectorAll("input,textarea,select"),function(x){return x.value});
  if(v.length>1)return v.some(function(x){return x.trim()})?v.map(function(x){return x.trim()}).join(" / "):"";
  return v[0]&&v[0].trim()?v[0]:"";
 }
 function status(k,t){var p=k.querySelector(".bj-st");if(p&&p.textContent!==t)p.textContent=t}
 /* c: 1 sama dengan kunci, 0 belum, null belum diperiksa */
 function tandai(k,c){
  if(c===1||c===0){k.setAttribute("data-c",String(c));status(k,c===1?"✓ Benar, sama dengan kunci.":"✗ Belum sama dengan kunci. Coba lagi atau buka jawaban.")}
  else{k.removeAttribute("data-c");status(k,"")}
 }
 function hitung(k){
  var p=k.querySelector(".bj-hit"),t=k.querySelector("textarea");if(!p||!t)return;
  var n=(t.value.match(/[㐀-鿿]/g)||[]).length,min=+k.getAttribute("data-min");
  p.textContent=n+" hanzi · minimal "+min+(n>=min?" ✓":"");
 }
 function isiKotak(k,r){
  var j=r&&isStr(r.j)?r.j:"",jenis=k.getAttribute("data-jenis"),f=k.querySelectorAll("input,textarea,select");
  if(jenis==="ab"){var pj=j.split(",");k.querySelectorAll(".bj-ab").forEach(function(g,i){g.querySelectorAll("[data-p]").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-p")===pj[i]))})})}
  else if(f.length>1){var p=j.split(" / ");f.forEach(function(x,i){x.value=p[i]||""})}
  else if(f[0])f[0].value=j;
  hitung(k);
  tandai(k,j&&(r.c===1||r.c===0)?r.c:null);
 }
 function isianSemua(){
  if(!(el&&el.querySelectorAll))return;
  var semua=el.querySelectorAll(".bj-isi");if(!semua.length)return;
  var o=bacaJ(ui.l);
  semua.forEach(function(k){if(!(mengetik(document.activeElement)&&k.contains(document.activeElement)))isiKotak(k,o[k.getAttribute("data-id")])});
 }
 /* hasil: "ok" | "besar" (tersimpan, tapi terlalu panjang untuk sinkron) | "gagal" | "" (tidak ada yang disimpan) */
 function simpanJ(k,c){
  var l=ui.l,o=bacaJ(l),id=k.getAttribute("data-id"),j=nilaiKotak(k),L=st.by[l],s=L&&L[ui.i];
  if(!j&&!o[id])return"";
  var r={j:j,t:Date.now(),q:k.getAttribute("data-q"),s:s?potong(s.sec+" · "+s.si,80):""};
  if(j&&(c===1||c===0))r.c=c;
  o[id]=r;                                        /* jawaban yang dikosongkan tetap dicatat, supaya perangkat lain ikut kosong */
  var teks=JSON.stringify(o);
  try{localStorage.setItem(KJ+l,teks)}catch(x){return"gagal"}
  return teks.length>MAKSKIRIM?"besar":"ok";
 }
 function pesanSimpan(h){
  return h==="besar"?"Tersimpan di perangkat ini saja: jawaban pelajaran ini terlalu panjang untuk disinkronkan.":h==="gagal"?"Belum tersimpan: penyimpanan perangkat penuh atau diblokir.":h==="ok"?"Tersimpan.":"";
 }
 /* pembanding: abaikan spasi, tanda baca, dan beda lebar karakter */
 function baku(s){s=String(s==null?"":s);if(s.normalize)s=s.normalize("NFKC");return s.replace(/[\s.,;:!?"'()\-—…·、。“”‘’《》【】]/g,"").toLowerCase()}
 /* jawaban yang diterima untuk satu kosong, dari cara kunci ditulis di isi:
    "甲 ✓ (乙 ×)", "甲 ✓ 乙 ✓", "甲 dan 乙, keduanya bisa", "甲 / 乙 (keduanya bisa)", "甲 或 乙" */
 function diterima(key){
  var k=String(key).replace(/[（(][^（()）]*[)）]/g,""),rx=/([㐀-鿿]+)\s*✓/g,m,o=[];
  while((m=rx.exec(k)))o.push(m[1]);
  return o.length?o:k.replace(/,?\s*keduanya bisa\s*$/i,"").split(/\s+(?:\/|／|或|atau|dan)\s+/);
 }
 function cocokKunci(k){
  var jenis=k.getAttribute("data-jenis"),key=k.getAttribute("data-k"),f=k.querySelectorAll("input,select"),isi=nilaiKotak(k);
  if(!isi)return null;
  if(jenis==="ab"||jenis==="pilih")return isi===key?1:0;
  /* beberapa kosong: "甲 / 乙" berurutan; satu jawaban saja ("甲 (kedua kosong)") berlaku untuk semuanya */
  if(f.length>1){var p=key.replace(/[（(][^（()）]*[)）]/g,"").split(/\s*[\/／]\s*/);return Array.prototype.every.call(f,function(x,i){return !!baku(x.value)&&baku(x.value)===baku(p.length>1?p[i]:p[0])})?1:0}
  var v=baku(f[0].value),soal=k.getAttribute("data-q");
  if(diterima(key).some(function(a){return baku(a)===v}))return 1;
  /* soal mengubah kalimat ("... → …，______。 (kata)"): kunci berupa kalimat penuh, yang diketik cukup bagian kosongnya */
  if(soal.indexOf("→")>=0){
   var penuh=soal.split("→")[1].replace(/\s*[（(][^（()）]*[)）]\s*$/,"").replace(/_{2,}|＿{2,}/,function(){return f[0].value});
   if(baku(penuh)===baku(key))return 1;
  }
  return 0;
 }
 function periksa(k){
  var c=cocokKunci(k);
  if(c===null){status(k,"Isi dulu jawabanmu.");var f=k.querySelector("input,select");if(f)f.focus();return}
  tandai(k,c);
  var h=simpanJ(k,c);
  if(h==="gagal"||h==="besar")status(k,k.querySelector(".bj-st").textContent+" "+pesanSimpan(h));
  cue();
 }
 function ketik(k){
  var jenis=k.getAttribute("data-jenis"),h;
  if(jenis==="pilih"){var c=cocokKunci(k);tandai(k,c);simpanJ(k,c);return}
  if(jenis==="isian"){tandai(k,null);h=simpanJ(k);if(h==="gagal"||h==="besar")status(k,pesanSimpan(h));return}
  hitung(k);status(k,pesanSimpan(simpanJ(k)));
 }
 function pilihAb(b){
  var k=b.closest(".bj-isi");
  b.parentNode.querySelectorAll("[data-p]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});
  if(Array.prototype.every.call(k.querySelectorAll(".bj-ab"),function(g){return!!g.querySelector('[aria-pressed="true"]')}))periksa(k);
  else{tandai(k,null);simpanJ(k)}                 /* dua kosong: baru diperiksa setelah keduanya dipilih */
 }
 /* papan ketik layar di HP menutupi separuh layar penuh: pendekkan penampil selama mengetik */
 function ruangKetik(){
  if(!pres)return;
  var v=window.visualViewport,a=document.activeElement,on=!!(ui.full&&v&&mengetik(a)&&pres.contains(a)&&v.height<window.innerHeight-150);
  pres.style.height=on?Math.round(v.height)+"px":"";pres.style.top=on?Math.round(v.offsetTop)+"px":"";pres.style.bottom=on?"auto":"";
  if(on)a.scrollIntoView({block:"nearest"});
 }
 function slideHtml(s,n,tot){
  var foot=s.src?s.src:(s.pg?"Sumber: Buku HSK 标准教程 5 (上), "+s.pg:"");
  G=s.ng?null:(st.gl[s.l]||null);gcount=0;
  var inner=blocks(s);G=null;
  return '<section class="bj-slide k-'+e(s.k)+'" aria-label="Slide '+n+' dari '+tot+'">'
   +'<div class="bj-sh"><span class="bj-cap" aria-hidden="true" lang="zh">'+e(KIND[s.k])+'</span><div><p class="bj-sec" lang="zh">'+e(s.sec)+'</p><p class="bj-si">'+e(s.si)+'</p></div>'
   +'<div class="bj-zoom" role="group" aria-label="Ukuran materi"><button type="button" id="bj-zk" aria-label="Perkecil materi">A−</button><button type="button" id="bj-zb" aria-label="Perbesar materi">A+</button></div></div>'
   +(s.t&&s.k!=="cv"?'<h2 class="bj-t'+(zh(s.t)?'':' id')+'"'+lz(s.t)+'>'+e(s.t)+'</h2>':"")
   +'<div class="bj-bw"><div class="bj-body" tabindex="0" role="region" aria-label="Isi slide">'+inner+'</div></div>'
   +(gcount?'<div class="bj-gl" id="bj-gl" role="status" aria-live="polite"><span class="h">Ketuk kata bergaris titik untuk artinya.</span></div>':"")
   +(foot?'<p class="bj-sf">'+e(foot)+'</p>':"")+'</section>';
 }
 /* panel arti di bawah isi slide */
 function gloss(w){
  var L=st.by[ui.l],s=L&&L[ui.i],g=s&&st.gl[s.l]&&st.gl[s.l].map[w],p=$("bj-gl");
  if(!g||!p)return;
  p.innerHTML='<b lang="zh">'+e(w)+'</b><span class="py bj-py">'+e(g[0])+'</span>'+(g[1]?'<span class="ps">'+e(g[1])+'</span>':"")+'<span class="mn">'+e(g[2])+'</span>'+sp(w,"Dengarkan kata");
  var cur=null;
  el.querySelectorAll(".bj-w").forEach(function(x){var on=x.getAttribute("data-w")===w;x.classList.toggle("on",on);x.setAttribute("aria-pressed",String(on));if(on&&!cur)cur=x});
  if(cur){var b=el.querySelector(".bj-body");if(b){var r=cur.getBoundingClientRect(),q=b.getBoundingClientRect();if(r.bottom>q.bottom-4)b.scrollTop+=r.bottom-q.bottom+12;else if(r.top<q.top)b.scrollTop-=q.top-r.top+12}cue()}
 }
 /* kartu ingat-dulu */
 function flip(c,v){
  var on=typeof v==="boolean"?v:c.getAttribute("aria-pressed")!=="true",b=c.querySelector(".b");
  c.setAttribute("aria-pressed",String(on));if(b)b.hidden=!on;
 }
 function opens(){return el.querySelectorAll(".bj-qa,.bj-rc,.bj-pos")}
 function isOpen(x){return x.classList.contains("bj-rc")?x.getAttribute("aria-pressed")==="true":x.classList.contains("bj-pos")?x.getAttribute("data-open")==="1":x.open}
 function setOpen(x,v){if(x.classList.contains("bj-rc"))flip(x,v);else if(x.classList.contains("bj-pos"))posSet(x,v?null:false);else x.open=v}

 /* ---- judul pelajaran dari daftar situs (publik) ---- */
 function judul(l){
  var t=String(titles[l-1]||""),m=/^Pelajaran\s+\d+\s*·\s*(.*)$/.exec(t);
  return m?m[1]:"";
 }
 function bcSet(extra){var b=$("bc");if(b)b.innerHTML='<b lang="zh">课件</b> › HSK 5'+(extra||"")}

 /* ---- tampilan ---- */
 function msg(h){return '<div class="bj"><div class="bj-msg" role="status">'+h+'</div></div>'}
 /* akun gratis / langganan habis: kotak gembok yang sama dengan bagian berbayar lain (kunciHTML di index.html) */
 function gembok(){
  var j="课件 Bahan ajar khusus pelanggan",t="Bahan ajar HSK 5 per pelajaran, mengikuti urutan buku HSK 标准教程 5, lengkap dengan 生词, 课文, penjelasan kata, dan latihan yang bisa diisi. Berlangganan Zenta 汉+ untuk membuka semua pelajaran.";
  try{if(typeof kunciHTML==="function")return '<div class="bj">'+kunciHTML(j,t,"课件 Bahan ajar HSK 5")+'</div>'}catch(x){}
  return msg('<p>Bagian 课件 khusus pelanggan Zenta 汉+.</p>');
 }
 function draw(){
  if(!el||!el.isConnected)return;
  var host=el.parentNode;
  if(!akses()){bcSet("");swap(host,gembok());return}
  if(st.s==="sesi"){bcSet("");swap(host,msg('<p>Sesi berakhir. Silakan masuk lagi untuk membuka bahan ajar.</p>'));return}
  if(st.s==="bukan"){bcSet("");swap(host,msg('<p>Server belum mencatat akun ini sebagai pelanggan, jadi bahan ajar belum terbuka.</p><p><button type="button" class="lk-a" data-langganan="课件 Bahan ajar HSK 5">Hubungi pengelola</button></p>'));return}
  if((st.s==="load"||st.s==="idle")&&!st.slides.length){bcSet("");swap(host,msg('<p>Memuat bahan ajar…</p>'));return}
  if(st.s==="net"&&!st.slides.length){bcSet("");swap(host,msg('<p>Bahan ajar belum bisa dimuat. Periksa koneksi, lalu coba lagi.</p><p><button type="button" id="bj-ulang">Coba lagi</button></p>'));var u=$("bj-ulang");if(u)u.onclick=function(){muat(true)};return}
  if(minta&&st.slides.length){var m=minta;minta=0;if(st.by[m]){open(m);return}ui.v="list"}
  if(ui.v==="pres"&&st.by[ui.l]&&st.by[ui.l].length)drawPres();else{ui.v="list";drawList()}
 }
 function swap(host,html){
  var d=document.createElement("div");d.innerHTML=html;var n=d.firstChild;
  if(el&&el.parentNode===host){host.replaceChild(n,el)}else{host.innerHTML="";host.appendChild(n)}
  el=n;pres=null;
 }
 /* tinggi menu bawah (HP) supaya bilah geser menempel tepat di atasnya; di laptop menu ada di samping, jadi 0 */
 function navH(){
  var n=$("nav");if(!n)return 0;
  var cs=getComputedStyle(n);if(cs.position!=="fixed")return 0;
  var r=n.getBoundingClientRect();return r.width>=innerWidth*.8&&r.height<innerHeight*.5?Math.max(0,Math.round(innerHeight-r.top)):0;
 }
 /* tinggi panggung = sisa layar di bawah judul, supaya slide dan bilah geser terlihat bersama tanpa menggulir halaman */
 function ukur(){
  if(!(el&&el.isConnected))return;
  var nh=navH();el.style.setProperty("--bj-nav",nh+"px");
  var g=$("bj-stage"),bar=el.querySelector(".bj-bar"),tp=el.querySelector(".bj-top");
  var a=document.activeElement,diKotak=mengetik(a)&&el.contains(a);     /* papan ketik HP mengubah tinggi layar: jangan ubah tinggi panggung saat mengetik */
  if(g&&bar&&tp&&!ui.full&&!diKotak){
   /* jarak baris judul ke panggung tidak bergantung pada gulir halaman; pembukaan pelajaran menggulir baris judul ke atas layar (alignTop) */
   var off=g.getBoundingClientRect().top-tp.getBoundingClientRect().top;
   var h=Math.round(innerHeight-off-8-bar.offsetHeight-nh-14);
   el.style.setProperty("--bj-h",Math.max(320,Math.min(720,h))+"px");
  }
  pasTabel();cue();
 }
 /* header situs ada di atas penampil: gulirkan baris judul ke atas layar supaya slide, peta adegan, dan bilah geser terlihat bersama */
 function alignTop(){
  var tp=el&&el.querySelector?el.querySelector(".bj-top"):null;if(!tp||ui.full)return;
  var y=Math.max(0,Math.round(tp.getBoundingClientRect().top+(window.pageYOffset||0)-8));
  if(Math.abs((window.pageYOffset||0)-y)>2)window.scrollTo(0,y);
 }
 /* tabel biasa yang lebih lebar dari kotaknya ditumpuk per baris, supaya tidak perlu digeser menyamping */
 function pasTabel(){
  if(!(el&&el.querySelectorAll))return;
  el.querySelectorAll(".bj-tbw").forEach(function(w){w.classList.remove("bj-tumpuk");if(w.scrollWidth>w.clientWidth+1)w.classList.add("bj-tumpuk")});
 }
 /* petunjuk gulir: tampil bila isi slide lebih panjang dari panggung dan belum sampai ujung */
 function cue(){
  var b=el&&el.querySelector?el.querySelector(".bj-body"):null,g=$("bj-stage");
  if(!b||!g)return;
  var more=b.scrollHeight>b.clientHeight+4&&b.scrollTop+b.clientHeight<b.scrollHeight-4;
  if(more)g.setAttribute("data-more","");else g.removeAttribute("data-more");
 }
 function bind(){
  if(!listening){document.addEventListener("keydown",onKey);document.addEventListener("fullscreenchange",onFs);window.addEventListener("resize",ukur);if(window.visualViewport){window.visualViewport.addEventListener("resize",ruangKetik);window.visualViewport.addEventListener("scroll",ruangKetik)}listening=true}
 }
 function cleanup(){
  if(listening){document.removeEventListener("keydown",onKey);document.removeEventListener("fullscreenchange",onFs);window.removeEventListener("resize",ukur);if(window.visualViewport){window.visualViewport.removeEventListener("resize",ruangKetik);window.visualViewport.removeEventListener("scroll",ruangKetik)}listening=false}
  inertSet(null,false);stopSay();batalKetuk();ui.full=false;
 }

 /* daftar pelajaran */
 function drawList(){
  var host=el.parentNode,from=ui.buku===2?PERBUKU+1:1,to=ui.buku===2?MAXL:PERBUKU,h='',l;
  h+='<div class="bj"><div><h2 class="bj-h2"><span lang="zh">课件</span>Bahan ajar HSK 5</h2><p class="bj-lead">Satu pelajaran satu bahan ajar, mengikuti urutan buku HSK 标准教程 5. Khusus pelanggan Zenta 汉+.</p><p class="bj-lead">Latihan bisa diisi langsung di slide. Isian dan pilihan diperiksa dengan kunci; untuk jawaban tulis, minta dinilai di chat Claude: “nilai jawaban 课件 pelajaran 1”.</p></div>';
  h+='<div class="bj-ljs" id="bj-lj"></div>';
  h+='<div class="bj-seg" role="group" aria-label="Pilih buku"><button type="button" data-b="1" aria-pressed="'+(ui.buku===1)+'"><b lang="zh">5 上</b>Pelajaran 1 sampai '+PERBUKU+'</button><button type="button" data-b="2" aria-pressed="'+(ui.buku===2)+'"><b lang="zh">5 下</b>Pelajaran '+(PERBUKU+1)+' sampai '+MAXL+'</button></div>';
  h+='<ul class="bj-grid">';
  for(l=from;l<=to;l++){
   var n=(st.by[l]||[]).length,z=judul(l);
   h+='<li><button type="button" class="bj-tile" data-l="'+l+'"'+(n?"":" disabled")+'><span class="n" aria-hidden="true">'+l+'</span><span class="z" lang="zh">'+(z?e(z):"Pelajaran "+l)+'</span><span class="s">'+(n?n+" slide":"Belum ada")+'</span></button></li>';
  }
  h+='</ul></div>';
  swap(host,h);bcSet("");tombolLanjut();
  el.querySelectorAll(".bj-seg button").forEach(function(b){b.onclick=function(){ui.buku=+b.dataset.b;drawList();var t=el.querySelector('.bj-seg button[aria-pressed="true"]');if(t)t.focus()}});
  el.querySelectorAll(".bj-tile").forEach(function(b){b.onclick=function(){open(+b.dataset.l)}});
 }
 function open(l){
  if(!st.by[l])return;
  ui.l=l;ui.v="pres";ui.i=cariSlide(st.by[l],posisi(l));
  realign=true;drawPres();catat();
 }

 /* ---- lanjutkan: kartu di beranda dan tombol di daftar pelajaran ---- */
 function isiLanjut(r,i,n){
  var z=judul(r.l),bagian=[r.sec,r.nm].filter(function(x,k,a){return x&&a.indexOf(x)===k});
  return '<small>Lanjutkan <span lang="zh">课件</span> · slide '+(i+1)+(n?" dari "+n:"")+'</small>'
   +'<b>Pelajaran '+r.l+(z?' · <span lang="zh">'+e(z)+'</span>':"")+'</b>'
   +(bagian.length?'<span class="d">'+bagian.map(function(x){return'<span'+lz(x)+'>'+e(x)+'</span>'}).join(" · ")+'</span>':"");
 }
 /* beranda: isi pelajaran belum tentu dimuat, jadi nomor slide diambil dari catatan terakhir */
 function kartu(slot,t){
  if(isArr(t))titles=t;
  else if(!titles.length&&typeof CH!=="undefined"&&CH&&isArr(CH[7]))titles=CH[7];
  if(!slot)return;
  var r=akses()?terakhir():null;
  if(!r){slot.innerHTML="";return}
  slot.innerHTML='<button type="button" class="rsm bj-rsm" id="rsm-bj"><span>'+isiLanjut(r,r.i,r.n)+'</span><span>'+IC.kanan+'</span></button>';
  slot.firstChild.onclick=function(){titip=r.l;var b=$("n-bj");if(b)b.click()};
  /* bila "Lanjutkan belajar" umum juga menunjuk 课件, kartu ini menggantikannya supaya tidak dobel */
  var g=$("rsm");if(g&&typeof LM!=="undefined"&&LM._==="bj")g.remove();
 }
 function tombolLanjut(){
  var s=$("bj-lj");if(!s)return;
  var r=terakhir(),L=r&&st.by[r.l];
  if(!L){s.innerHTML="";return}
  s.innerHTML='<button type="button" class="bj-lj"><span>'+isiLanjut(r,cariSlide(L,r),L.length)+'</span>'+IC.kanan+'</button>';
  s.firstChild.onclick=function(){open(r.l)};
 }

 /* peta adegan di atas slide: satu tombol per adegan, diambil dari sc/scl/scn pada slide */
 function scenesOf(L){
  var o=[],ix={};
  L.forEach(function(s,i){
   if(typeof s.sc!=="number")return;
   if(ix[s.sc]===undefined){ix[s.sc]=o.length;o.push({sc:s.sc,i:i,l:isStr(s.scl)&&s.scl?s.scl:String(s.sc),n:isStr(s.scn)?s.scn:""})}
   else{var q=o[ix[s.sc]];if(!q.n&&isStr(s.scn))q.n=s.scn}
  });
  return o;
 }
 function railHtml(L){
  var sc=scenesOf(L);if(sc.length<2)return"";
  return '<div class="bj-map"><ol class="bj-rail" id="bj-rail" aria-label="Peta pelajaran">'+sc.map(function(x){
   return '<li><button type="button" class="bj-rl" data-sc="'+x.sc+'" data-i="'+x.i+'" aria-label="'+e(x.n||("Bagian "+x.l))+'">'+e(x.l)+'</button></li>';
  }).join("")+'</ol><p class="bj-rn" id="bj-rn"></p></div>';
 }
 function railSync(L){
  var r=$("bj-rail");if(!r)return;
  var cur=L[ui.i].sc,name="";
  r.querySelectorAll(".bj-rl").forEach(function(b){
   var sc=+b.getAttribute("data-sc"),on=sc===cur;
   if(on){b.setAttribute("aria-current","step");name=b.getAttribute("aria-label")}else b.removeAttribute("aria-current");
   b.classList.toggle("dn",typeof cur==="number"&&sc<cur);
  });
  var n=$("bj-rn");if(n)n.textContent=name;
 }

 /* penampil slide */
 /* nama slide di daftar loncat: judul, atau kata yang diajarkan, atau label */
 function namaSlide(s){
  if(s.t&&s.k!=="cv")return s.t;
  for(var i=0;i<s.b.length;i++)if(s.b[i].t==="kata"&&isStr(s.b[i].z))return s.b[i].z;
  return s.si;
 }
 function selOpts(L){
  return L.map(function(s,i){return '<option value="'+i+'"'+(i===ui.i?" selected":"")+'>'+(i+1)+'. '+e(s.sec)+' · '+e(namaSlide(s))+'</option>'}).join("");
 }
 function drawPres(){
  batalKetuk();
  var host=el.parentNode,L=st.by[ui.l],z=judul(ui.l),s=L[ui.i];
  var h='<div class="bj"><div class="bj-top"><button type="button" class="bj-back" id="bj-back" aria-label="Kembali ke daftar pelajaran">'+IC.kiri+'Daftar</button><p class="bj-tt">Pelajaran <b>'+ui.l+'</b> '+(z?'<b lang="zh">'+e(z)+'</b>':"")+'</p></div>'
   +'<div class="bj-pres" id="bj-pres" role="group" aria-roledescription="penampil slide" aria-label="Pelajaran '+ui.l+(z?": "+e(z):"")+'">'
   +'<button type="button" class="bj-mn" id="bj-mn">Tampilkan menu</button>'
   +railHtml(L)
   +'<div class="bj-stage" id="bj-stage">'+slideHtml(s,ui.i+1,L.length)+'</div>'
   +'<div class="bj-bar"><button type="button" class="bj-nav" id="bj-prev" aria-label="Slide sebelumnya">'+IC.kiri+'</button><div class="bj-prog" aria-hidden="true"><i id="bj-pi"></i></div><span class="bj-cnt" id="bj-cnt"></span><button type="button" class="bj-nav" id="bj-next" aria-label="Slide berikutnya">'+IC.kanan+'</button></div>'
   +'<div class="bj-tools"><select id="bj-sel" aria-label="Loncat ke slide">'+selOpts(L)+'</select>'
   +'<button type="button" id="bj-py" aria-pressed="'+ui.py+'">Pinyin</button><button type="button" id="bj-id" aria-pressed="'+ui.id+'">Terjemahan</button>'
   +'<button type="button" id="bj-qa" hidden>Buka jawaban</button><button type="button" id="bj-fs"></button></div>'
   +'<p class="bj-vh" id="bj-live" role="status" aria-live="polite"></p></div></div>';
  swap(host,h);
  pres=$("bj-pres");
  el.classList.toggle("bj-nopy",!ui.py);el.classList.toggle("bj-id",ui.id);
  isianSemua();
  $("bj-back").onclick=function(){if(ui.full)setFull(false);stopSay();batalKetuk();ui.v="list";ui.buku=ui.l>PERBUKU?2:1;drawList();var t=el.querySelector('.bj-tile[data-l="'+ui.l+'"]');if(t)t.focus()};
  $("bj-prev").onclick=function(){go(-1)};$("bj-next").onclick=function(){go(1)};
  $("bj-sel").onchange=function(ev){ui.i=+ev.target.value;showSlide()};
  $("bj-py").onclick=togglePy;$("bj-id").onclick=toggleId;$("bj-fs").onclick=function(){setFull(!ui.full)};
  $("bj-mn").onclick=toggleMenu;
  $("bj-qa").onclick=function(){var d=opens(),any=false;d.forEach(function(x){if(!isOpen(x))any=true});d.forEach(function(x){setOpen(x,any)});qaLabel()};
  var rl=$("bj-rail");
  if(rl)rl.addEventListener("click",function(ev){var b=ev.target.closest?ev.target.closest(".bj-rl"):null;if(b){ui.i=+b.getAttribute("data-i");showSlide()}});
  var stg=$("bj-stage");
  stg.addEventListener("toggle",function(){qaLabel();pasTabel();cue()},true);
  stg.addEventListener("input",function(ev){var k=ev.target.closest&&ev.target.closest(".bj-isi");if(k&&ev.target.tagName!=="SELECT")ketik(k)});
  stg.addEventListener("change",function(ev){var k=ev.target.closest&&ev.target.closest(".bj-isi");if(k&&ev.target.tagName==="SELECT")ketik(k)});
  stg.addEventListener("keydown",function(ev){
   if(ev.key!=="Enter"||ev.isComposing||ev.keyCode===229||ev.target.tagName!=="INPUT")return;      /* Enter saat memilih hanzi di IME tidak dihitung */
   var k=ev.target.closest(".bj-isi");if(k){ev.preventDefault();periksa(k)}
  });
  stg.addEventListener("focusout",function(){setTimeout(ruangKetik,60)});
  stg.addEventListener("scroll",cue,true);
  stg.addEventListener("click",function(ev){
   var t=ev.target&&ev.target.closest?ev.target:null;if(!t)return;
   var sblm=ketukLalu;ketukLalu=null;                    /* ketukan pada kontrol memutus hitungan ketuk dua kali */
   var u=t.closest(".bj-zoom button");if(u){ubahUkuran(u.id==="bj-zb"?1:-1);return}
   var ck=t.closest(".bj-cek");if(ck){periksa(ck.closest(".bj-isi"));return}
   var ab=t.closest(".bj-ab button");if(ab){pilihAb(ab);return}
   var b=t.closest("[data-say]");if(b){say(b.getAttribute("data-say"));return}
   var w=t.closest(".bj-w");if(w){gloss(w.getAttribute("data-w"));return}
   var c=t.closest(".bj-rc");if(c){flip(c);qaLabel();return}
   var o=t.closest(".bj-po");if(o){var h=posSet(o.closest(".bj-pos"),o.getAttribute("data-p")),lv=$("bj-live");if(lv)lv.textContent=h;qaLabel();cue();return}
   /* menyorot teks tidak dihitung sebagai ketukan */
   if(!t.closest(BUKAN_MATERI)&&!String(window.getSelection?window.getSelection():""))ketukMateri(ev,sblm);
  });
  /* klik ganda di materi dipakai untuk layar penuh: jangan sekalian memblok kata */
  stg.addEventListener("mousedown",function(ev){if(ev.detail>1&&ev.target.closest&&!ev.target.closest(BUKAN_MATERI))ev.preventDefault()});
  var x0=null,y0=null;
  stg.addEventListener("touchstart",function(ev){if(ev.touches.length!==1||(ev.target.closest&&ev.target.closest(".bj-tbw,.bj-isi"))){x0=null;return}x0=ev.touches[0].clientX;y0=ev.touches[0].clientY},{passive:true});
  stg.addEventListener("touchend",function(ev){if(x0===null)return;var t=ev.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)go(dx<0?1:-1)},{passive:true});
  bcSet(' › '+(z?e(z):"Pelajaran "+ui.l));
  bind();meta();pasangUkuran();ukur();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ukur);
  if(realign){realign=false;alignTop()}
  if(ui.full)setFull(true,true);
  fsLabel();cue();
 }
 function qaLabel(){
  var b=$("bj-qa");if(!b||!el)return;
  var d=opens(),all=d.length>0;d.forEach(function(x){if(!isOpen(x))all=false});
  b.textContent=all?"Tutup jawaban":"Buka jawaban";
 }
 function fsLabel(){var b=$("bj-fs");if(b)b.innerHTML=(ui.full?IC.tutup:IC.penuh)+'<span>'+(ui.full?"Keluar layar penuh":"Layar penuh")+'</span>'}
 function meta(){
  var L=st.by[ui.l],n=L.length;
  $("bj-cnt").textContent=(ui.i+1)+" / "+n;
  $("bj-pi").style.width=Math.round((ui.i+1)/n*100)+"%";
  $("bj-prev").setAttribute("aria-disabled",String(ui.i===0));
  $("bj-next").setAttribute("aria-disabled",String(ui.i===n-1));
  var sel=$("bj-sel");if(sel&&+sel.value!==ui.i)sel.value=String(ui.i);
  var q=$("bj-qa");if(q){q.hidden=!hasQa(L[ui.i]);qaLabel()}
  var lv=$("bj-live");if(lv){var s=L[ui.i];lv.textContent="Slide "+(ui.i+1)+" dari "+n+": "+s.sec+", "+namaSlide(s)}
  railSync(L);
 }
 function showSlide(){
  var L=st.by[ui.l],stg=$("bj-stage");if(!L||!stg)return;
  stopSay();
  stg.innerHTML=slideHtml(L[ui.i],ui.i+1,L.length);
  isianSemua();meta();pasangUkuran();pasTabel();cue();
  catat();
 }
 function go(d){
  var L=st.by[ui.l];if(!L)return;
  var n=Math.max(0,Math.min(L.length-1,ui.i+d));
  if(n===ui.i)return;
  ui.i=n;showSlide();
 }
 /* ukuran materi: semua ukuran di slide diturunkan dari --u, jadi cukup satu pengali */
 function pasangUkuran(){
  if(!el)return;
  el.style.setProperty("--bj-z",String(ui.z));
  var i=UKURAN.indexOf(ui.z),k=$("bj-zk"),b=$("bj-zb");
  if(k)k.setAttribute("aria-disabled",String(i<=0));
  if(b)b.setAttribute("aria-disabled",String(i>=UKURAN.length-1));
 }
 function ubahUkuran(d){
  var i=UKURAN.indexOf(ui.z),n=Math.max(0,Math.min(UKURAN.length-1,i+d));
  if(n===i)return;
  ui.z=UKURAN[n];saveOpt();pasangUkuran();pasTabel();cue();
  var lv=$("bj-live");if(lv)lv.textContent="Ukuran materi "+Math.round(ui.z*100)+" persen";
 }
 function togglePy(){ui.py=!ui.py;saveOpt();el.classList.toggle("bj-nopy",!ui.py);var b=$("bj-py");if(b)b.setAttribute("aria-pressed",String(ui.py))}
 function toggleId(){ui.id=!ui.id;saveOpt();el.classList.toggle("bj-id",ui.id);var b=$("bj-id");if(b)b.setAttribute("aria-pressed",String(ui.id))}

 /* layar penuh: lapisan sendiri (tanpa Fullscreen API di iPhone); bila API ada, dipakai juga supaya bilah peramban hilang */
 function inertSet(target,on){
  inerted.forEach(function(x){try{x.removeAttribute("inert")}catch(z){}});inerted=[];
  if(!on||!target)return;
  var n=target;
  while(n&&n.parentNode&&n!==document.body){
    Array.prototype.forEach.call(n.parentNode.children,function(c){if(c!==n&&c.tagName!=="SCRIPT"&&c.tagName!=="STYLE"&&!c.hasAttribute("inert")){c.setAttribute("inert","");inerted.push(c)}});
    n=n.parentNode;
  }
 }
 /* menu layar penuh = peta adegan + alat bawah. Fokus tidak boleh tertinggal di kontrol yang disembunyikan. */
 function pasangMenu(){
  var b=$("bj-mn");if(!pres||!b)return;
  var sembunyi=ui.full&&!ui.menu,a=document.activeElement;
  var hilang=a&&pres.contains(a)&&(sembunyi?!!a.closest(".bj-map,.bj-tools"):!ui.full&&a===b);
  pres.classList.toggle("bj-bersih",sembunyi);
  b.textContent=sembunyi?"Tampilkan menu":"Sembunyikan menu";
  if(hilang){var f=sembunyi?b:$("bj-fs");if(f)f.focus({preventScroll:true})}
 }
 function toggleMenu(){
  if(!ui.full)return;
  ui.menu=!ui.menu;pasangMenu();pasTabel();cue();
  var lv=$("bj-live");if(lv)lv.textContent=ui.menu?"Menu ditampilkan.":"Menu disembunyikan.";
 }
 /* ketukan pada materi (bukan kontrol): dua kali berdekatan = masuk atau keluar layar penuh; sekali di layar penuh = menu.
    Dideteksi dari click, bukan dblclick, karena dblclick tidak bisa diandalkan di layar sentuh. */
 var BUKAN_MATERI="button,a,summary,input,select,textarea,label,.bj-gl,.bj-isi",JEDA=300,ketukLalu=null,tunda=0;
 function batalKetuk(){clearTimeout(tunda);ketukLalu=null}
 function ketukMateri(ev,sblm){
  if(sblm&&ev.timeStamp-sblm.t<=JEDA&&Math.abs(ev.clientX-sblm.x)<40&&Math.abs(ev.clientY-sblm.y)<40){
   clearTimeout(tunda);
   var s=window.getSelection&&window.getSelection();if(s)s.removeAllRanges();
   setFull(!ui.full);
   return;
  }
  ketukLalu={t:ev.timeStamp,x:ev.clientX,y:ev.clientY};
  if(ui.full)tunda=setTimeout(toggleMenu,JEDA);
 }
 function setFull(on,dariApi){
  if(on&&!ui.full)ui.menu=false;            /* setiap masuk layar penuh mulai tanpa menu; gambar ulang saat sudah penuh tidak mengubahnya */
  ui.full=!!on;
  if(pres){
   pres.classList.toggle("bj-full",ui.full);
   if(ui.full){pres.setAttribute("role","dialog");pres.setAttribute("aria-modal","true")}else{pres.setAttribute("role","group");pres.removeAttribute("aria-modal")}
  }
  inertSet(pres,ui.full);
  if(!dariApi){
   try{
    if(ui.full&&pres&&pres.requestFullscreen){var pr=pres.requestFullscreen();if(pr&&pr.catch)pr.catch(function(){})}
    else if(!ui.full&&document.fullscreenElement&&document.exitFullscreen){var p2=document.exitFullscreen();if(p2&&p2.catch)p2.catch(function(){})}
   }catch(x){}
  }
  fsLabel();pasangMenu();
  if(!ui.full)ukur();else{pasTabel();cue()}
 }
 function onFs(){if(ui.full&&!document.fullscreenElement&&fsOn)setFull(false,true);fsOn=!!document.fullscreenElement}
 var fsOn=false;

 function onKey(ev){
  if(!el||!el.isConnected){cleanup();return}
  if(ui.v!=="pres"||ev.ctrlKey||ev.metaKey||ev.altKey)return;
  var t=ev.target,tag=t&&t.tagName;
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||(t&&t.isContentEditable))return;
  var k=ev.key,tbl=t&&t.classList&&t.classList.contains("bj-tbw");
  if((k==="ArrowRight"||k==="ArrowLeft")&&tbl)return;
  if(k==="ArrowRight"||k==="PageDown"){go(1);ev.preventDefault()}
  else if(k==="ArrowLeft"||k==="PageUp"){go(-1);ev.preventDefault()}
  else if(k==="Home"){ui.i=0;showSlide();ev.preventDefault()}
  else if(k==="End"){ui.i=st.by[ui.l].length-1;showSlide();ev.preventDefault()}
  else if(k==="Escape"&&ui.full){setFull(false)}
  else if(k==="f"||k==="F"){setFull(!ui.full)}
  else if(k==="p"||k==="P"){togglePy()}
  else if(k==="t"||k==="T"){toggleId()}
  else if(k==="+"||k==="="){ubahUkuran(1)}
  else if(k==="-"||k==="_"){ubahUkuran(-1)}
 }

 /* ---- titik masuk dari index.html ---- */
 function render(view,ctx){
  if(titip){minta=titip;titip=0}else if(!(el&&el.isConnected))minta=0;   /* permintaan dari kartu berlaku sampai bagian ini ditinggalkan */
  titles=(ctx&&isArr(ctx.t))?ctx.t:[];
  syncChip();
  var d=document.createElement("div");d.className="bj-slot";view.innerHTML="";view.appendChild(d);
  el=d;pres=null;
  if(!akses()){lepas();draw();return}
  if(st.s==="ok"&&st.slides.length){if(ui.v==="pres")realign=true;draw();return}   /* isi sudah ada di memori: cukup tampilkan */
  if(st.s==="bukan"||st.s==="sesi"){draw();return}
  draw();muat();
 }
 /* segarkan: dipanggil sinkron setelah data dari perangkat lain masuk */
 window.zBj={render:render,sync:syncChip,kartu:kartu,segarkan:function(){tombolLanjut();isianSemua()}};
 syncChip();
 pindahLama();
 var r0=terakhir();if(r0&&r0.l>PERBUKU)ui.buku=2;
 kartu($("hb-bj"));                                          /* beranda bisa sudah digambar sebelum berkas ini jalan */
 /* jenis akun berubah (mis. langganan habis saat tarik sinkron): isi yang sudah dimuat dilepas dan gembok tampil lagi */
 function cekMasa(){
  syncChip();
  if(!akses()){var a=akun();if(a.e)cacheDel(a.e);lepas();st.s="idle";kartu($("hb-bj"));if(el&&el.isConnected)draw();return}
  if(st.s==="bukan"){st.s="idle";if(el&&el.isConnected){draw();muat()}}   /* baru berlangganan: coba minta isi lagi */
 }
 try{if(window.hskAuth&&window.hskAuth.onMasa)window.hskAuth.onMasa(cekMasa)}catch(x){}
 /* keluar akun / ganti akun di tab lain: isi yang sudah dimuat tidak boleh tertinggal untuk akun berikutnya */
 window.addEventListener("storage",function(ev){if(ev.key==="acct_auth"){syncChip();if(!akses())lepas()}});
})();
