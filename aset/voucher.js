/* Kupon voucher (优惠券): dipakai cara-berlangganan.html (lewat aset/halaman.js) dan dialog Cara bayar di index.html (skrip bayar-ui).
   - Potongan dihitung server (n8n, webhook hsk-voucher). Situs hanya menampilkan jawabannya dan tidak memproses pembayaran.
   - Tiga keadaan kupon: "kosong" (isi kode), "siap" (kode berlaku, tetapi pengunjung belum masuk; nominal belum berubah),
     "pasang" (terpasang di akun; bagian kiri kupon tersobek dan nominal berubah).
   - Setelah masuk demi voucher, index.html mengantar kembali ke cara-berlangganan.html (tanda "b" di zenta_vc).
   - zenta_vc di localStorage: { k: kode, t: waktu disimpan, b: 1 bila sedang masuk demi voucher }. Awalan zenta_ tidak terhapus saat ganti akun.
   - Tautan promo: https://zenta.web.id/?voucher=KODE (index.html meneruskan ke cara-berlangganan.html?voucher=KODE).
   Pemakaian: var vc = zVoucher.pasang(akar, { akun: function(){ return {email, token} | null } }).
     Di dalam akar: [data-vc] tempat kuponnya; [data-vc-harga], [data-vc-per], [data-vc-coret] teks nominal; [data-vc-simpan] batas simpan harga;
     [data-vc-salin] tombol salin nominal; [data-vc-pesan] baris voucher di pratinjau pesan; [data-vc-bulan] lama paket di teks;
     [data-pk] pilihan paket: radio dengan value = jumlah bulan dan data-harga = rupiah. Harganya harus sama dengan HARGA_PAKET di server. */
(function(){
 var URL="https://n8n.zenta.web.id/webhook/hsk-voucher",KS="zenta_vc",UMUR=30*864e5,LS=null,no=0;
 try{LS=window.localStorage;LS.getItem(KS)}catch(e){LS=null}
 function rapi(v){return String(v==null?"":v).toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,30)}
 function baca(){try{var o=JSON.parse(LS.getItem(KS)||"null");if(o&&rapi(o.k)&&typeof o.t==="number"&&Date.now()-o.t<UMUR)return{k:rapi(o.k),t:o.t,b:o.b?1:0}}catch(e){}return null}
 function simpan(k,b){try{LS.setItem(KS,JSON.stringify({k:k,t:Date.now(),b:b?1:0}))}catch(e){}}
 function hapus(){try{LS.removeItem(KS)}catch(e){}}
 function rp(n){return"Rp\u00a0"+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".")}
 function jam(ms){var d=new Date(ms),b=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];return d.getDate()+"\u00a0"+b[d.getMonth()]+" pukul\u00a0"+("0"+d.getHours()).slice(-2)+"."+("0"+d.getMinutes()).slice(-2)}
 /* tulisan besar di potongan kupon: 30% bila persennya bulat, selain itu 15rb */
 function besar(j){var p=j.potongan/j.harga*100;return Math.abs(p-Math.round(p))<1e-6?Math.round(p)+"%":String(Math.round(j.potongan/100)/10).replace(".",",")+"rb"}
 function kirim(isi,tetap){
  var c=typeof AbortController!=="undefined"?new AbortController():null,to=setTimeout(function(){if(c)c.abort()},15000);
  return fetch(URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(isi),mode:"cors",credentials:"omit",keepalive:!!tetap,signal:c&&!tetap?c.signal:undefined})
   .then(function(r){return r.json()}).then(function(j){clearTimeout(to);if(!j||typeof j!=="object")throw 0;return j},function(e){clearTimeout(to);throw e});
 }
 function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
 function isikan(induk){for(var i=1;i<arguments.length;i++)induk.appendChild(arguments[i]);return induk}

 /* kode dari tautan promo: disimpan, lalu dibuang dari alamat supaya memuat ulang halaman tidak memasang lagi kode yang sudah dihapus */
 (function(){
  var m=/[?&]voucher=([^&#]*)/.exec(location.search);if(!m)return;
  var k="";try{k=rapi(decodeURIComponent(m[1]))}catch(e){}
  if(k.length>=4)simpan(k);
  try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}
 })();

 function pasang(akar,o){
  var kotak=akar.querySelector("[data-vc]");if(!kotak||typeof fetch!=="function")return null;
  var id="vc-kode-"+(++no),isi=null,siap=null,sibuk=false,dibayar=false,asli="";   /* isi = voucher terpasang; siap = berlaku tetapi belum masuk; asli = tulisan harga di halaman, cadangan bila tidak ada pilihan paket */
  function pilihan(){return akar.querySelector("[data-pk] input:checked")}
  function bulan(){var r=pilihan();return r?Number(r.value):1}
  function normal(){var r=pilihan();return r?rp(Number(r.getAttribute("data-harga"))):asli}
  kotak.className+=" vc";kotak.textContent="";
  /* pilihan paket baru tampil setelah skrip ini jalan, supaya nominal di layar selalu cocok dengan paket yang dipilih */
  var pk=akar.querySelector("[data-pk]");if(pk)pk.hidden=false;
  var tk=el("div","vc-tk"),pt=el("div","vc-pt"),pn=el("span","vc-num"),pz=el("span","vc-zh","优惠券"),bd=el("div","vc-bd"),
      form=el("div"),lb=el("label",null,"Kode voucher"),br=el("div","vc-br"),inp=el("input"),ok=el("button","vc-ok","Pakai"),
      kp=el("div","vc-kp"),kn=el("b"),ks=el("span"),hp=el("button","vc-hp"),st=el("p","vc-st");
  pz.lang="zh";pt.setAttribute("aria-hidden","true");
  lb.htmlFor=id;inp.id=id;inp.type="text";inp.placeholder="Tulis kode";inp.maxLength=40;inp.autocomplete="off";inp.spellcheck=false;
  inp.setAttribute("autocapitalize","characters");inp.setAttribute("autocorrect","off");inp.setAttribute("enterkeyhint","go");inp.setAttribute("aria-describedby",id+"-st");
  st.id=id+"-st";st.setAttribute("role","status");st.setAttribute("aria-live","polite");
  ok.type=hp.type="button";
  isikan(kotak,isikan(tk,isikan(pt,pn,pz),isikan(bd,isikan(form,lb,isikan(br,inp,ok)),isikan(kp,kn,ks,hp))),st);

  function kata(t,err,masuk){
   st.textContent=t||"";st.className="vc-st"+(err?" err":"");
   if(err)inp.setAttribute("aria-invalid","true");else inp.removeAttribute("aria-invalid");
   if(!masuk)return;
   /* masuk 1: belum punya sesi, setelah masuk diantar kembali ke halaman bayar. masuk 2: sesi ditolak server, aplikasi sendiri yang mengeluarkan akun lalu menampilkan kotak Masuk. */
   (masuk===1?[["Masuk","./#masuk"],["Daftar gratis","./#daftar"]]:[["Masuk lagi","./#masuk"]]).forEach(function(x,i){
    var a=el("a",null,x[0]);a.href=x[1];
    if(masuk===1)a.addEventListener("click",function(){var s=baca();if(s)simpan(s.k,1)});
    st.appendChild(document.createTextNode(i?" atau ":" "));st.appendChild(a)});
   if(masuk===1)st.appendChild(document.createTextNode(" dulu supaya kamu bayar "+rp(siap.bayar)+"."));
   else st.appendChild(document.createTextNode("."));
  }
  function semua(s,f){Array.prototype.forEach.call(akar.querySelectorAll(s),f)}
  semua("[data-vc-harga],[data-vc-per]",function(n){n.zAsal=n.textContent;if(!asli&&n.hasAttribute("data-vc-harga"))asli=n.zAsal});
  function gambar(){
   var v=isi||siap;
   tk.className="vc-tk"+(isi?" pasang":(siap?" siap":""));
   form.hidden=!!v;kp.hidden=!v;pn.hidden=!v;
   if(v){pn.textContent=besar(v);kn.textContent=v.kode;kn.style.setProperty("--h",v.kode.length);ks.textContent="Hemat "+rp(v.potongan);hp.textContent=isi?"Hapus voucher":"Ganti kode";hp.hidden=dibayar}
   semua("[data-vc-harga]",function(n){n.textContent=isi?rp(isi.bayar):normal()});
   semua("[data-vc-per]",function(n){n.textContent=isi||bulan()>1?" untuk "+bulan()+" bulan":n.zAsal});
   semua("[data-vc-bulan]",function(n){n.textContent=bulan()+" bulan"});
   semua("[data-vc-coret]",function(n){
    n.textContent="";n.hidden=!isi;
    if(isi)isikan(n,el("span","vc-sr","Harga normal "),el("s",null,rp(isi.harga)))});
   semua("[data-vc-simpan]",function(n){n.hidden=!(isi&&isi.simpan&&!dibayar);n.textContent=isi&&isi.simpan?"Harga ini disimpan sampai "+jam(isi.simpan)+".":""});
   semua("[data-vc-pesan]",function(n){n.hidden=!isi;n.textContent=isi?"Voucher: "+isi.kode+", potongan "+rp(isi.potongan):""});
  }
  function kunci(v){sibuk=v;ok.disabled=hp.disabled=v;ok.textContent=v?"Memeriksa…":"Pakai";kotak.setAttribute("aria-busy",v?"true":"false")}
  function pakai(fokus){
   if(sibuk||isi)return;
   var k=rapi(inp.value);
   if(k.length<4){kata(k?"Kode voucher minimal 4 huruf atau angka.":"Tulis dulu kode vouchernya.",true);inp.focus();return}
   inp.value=k;
   var a=o.akun&&o.akun(),bl=bulan();
   kunci(true);kata("");
   kirim(a?{aksi:"pesan",kode:k,secret:a.token,bulan:bl}:{aksi:"cek",kode:k,bulan:bl}).then(function(j){
    kunci(false);siap=null;
    if(bl!==bulan()){pakai(fokus);return}   /* paket diganti selagi diperiksa: periksa ulang untuk paket yang sekarang */
    if(j.ok&&pilihan()&&rp(j.harga)!==normal()){kata("Voucher belum bisa diperiksa untuk paket ini. Tekan Pakai lagi.",true);return}
    if(j.ok&&j.status==="dipesan"){isi=j;dibayar=false;simpan(k);gambar();kata("");if(fokus)hp.focus();return}
    if(j.ok){siap=j;simpan(k);gambar();kata("Kode berlaku"+(j.pemakai==="baru"?" untuk akun yang belum pernah berlangganan":"")+".",false,1);if(fokus)hp.focus();return}
    if(j.error==="tidak_sah"){simpan(k);kata("Sesimu sudah berakhir, jadi voucher belum terpasang.",true,2);return}
    if(j.error!=="terlalu_sering")hapus();
    kata(j.pesan||"Voucher tidak bisa dipakai.",true);if(fokus)inp.focus();
   },function(){kunci(false);kata("Voucher belum bisa diperiksa. Periksa koneksi internetmu, lalu tekan Pakai lagi.",true)});
  }
  function lepas(){
   if(sibuk||!(isi||siap))return;
   var a=isi&&o.akun&&o.akun(),k=(isi||siap).kode,tadi=!!isi;
   isi=siap=null;hapus();inp.value="";gambar();kata(tadi?"Voucher "+k+" dihapus. Nominal kembali ke "+normal()+".":"");inp.focus();
   if(a)kirim({aksi:"lepas",kode:k,secret:a.token},true).then(null,function(){});
  }
  /* paket diganti: potongan dihitung ulang oleh server untuk paket yang baru */
  function ganti(){
   var v=isi||siap;
   if(sibuk||!v){gambar();if(!sibuk)kata("");return}
   var k=v.kode,tercatat=dibayar;
   isi=siap=null;dibayar=false;gambar();
   if(tercatat){inp.value="";kata("Voucher "+k+" sudah tercatat untuk bukti yang kamu kirim, jadi tidak berlaku untuk paket lain.");return}
   inp.value=k;pakai(false);
  }
  semua("[data-pk] input",function(r){r.addEventListener("change",ganti)});
  ok.addEventListener("click",function(){pakai(true)});
  hp.addEventListener("click",lepas);
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();pakai(true)}});
  inp.addEventListener("input",function(){if(st.textContent)kata("")});

  /* Salin nominal: QRIS-nya statis, jadi pelanggan mengetik nominal sendiri di aplikasi bank. Yang disalin angkanya saja (55300). */
  semua("[data-vc-salin]",function(b){
   var t=b.querySelector("span"),jd=0;b.hidden=false;
   function kabar(x,c){t.textContent=x;b.className="vc-salin"+(c?" "+c:"");clearTimeout(jd);if(c)jd=setTimeout(function(){kabar("Salin")},1800)}
   b.addEventListener("click",function(){
    var angka=(isi?String(isi.bayar):normal()).replace(/\D/g,"");
    function cara2(){
     var ta=el("textarea");ta.value=angka;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;left:-999px";b.parentNode.appendChild(ta);ta.select();
     var y=false;try{y=document.execCommand("copy")}catch(e){}ta.parentNode.removeChild(ta);b.focus();y?kabar("Tersalin","sudah"):kabar("Gagal menyalin","gagal")}
    try{navigator.clipboard.writeText(angka).then(function(){kabar("Tersalin","sudah")},cara2)}catch(e){cara2()}
   });
  });

  function mulai(){var s=baca();if(s&&!isi&&!siap&&!sibuk){inp.value=s.k;pakai(false)}}
  gambar();mulai();
  return{
   isi:function(){return isi},
   mulai:mulai,
   baris:function(){
    var a=["Paket: Zenta 汉+ ("+(isi?rp(isi.bayar):normal()).replace("\u00a0"," ")+" untuk "+bulan()+" bulan)"];
    if(isi)a.push("Voucher: "+isi.kode+", potongan "+rp(isi.potongan).replace("\u00a0"," "));
    return a},
   /* dipanggil setelah bukti bayar terkirim: server menandai voucher terpakai dan mengabari pengelola. Dicoba sekali lagi bila gagal. */
   bayar:function(){
    var a=o.akun&&o.akun();if(!isi||!a)return;
    var b={aksi:"bayar",kode:isi.kode,secret:a.token};
    kirim(b,true).then(function(j){if(!j.ok)throw 0},function(){return kirim(b,true).then(function(j){if(!j.ok)throw 0})})
     .then(function(){dibayar=true;hapus();gambar();kata("Voucher tercatat. Pengelola mencocokkan nominalnya saat mengecek bukti bayarmu.")},
           function(){kata("Voucher belum tercatat di server. Tidak apa-apa, kodenya sudah ikut terkirim bersama buktimu.",true)});
   }
  };
 }
 window.zVoucher={pasang:pasang};
})();
