/* Kolom Kode voucher: dipakai cara-berlangganan.html (lewat aset/halaman.js) dan dialog Cara bayar di index.html (skrip bayar-ui).
   - Potongan dihitung server (n8n, webhook hsk-voucher). Situs hanya menampilkan jawabannya dan tidak memproses pembayaran.
   - Voucher terpasang di akun, jadi baru mengubah nominal setelah pengunjung masuk. Belum masuk: potongannya ditampilkan dengan ajakan masuk,
     lalu setelah masuk index.html mengantar kembali ke cara-berlangganan.html (tanda "b" di zenta_vc).
   - zenta_vc di localStorage: { k: kode, t: waktu disimpan, b: 1 bila sedang masuk demi voucher }. Awalan zenta_ tidak terhapus saat ganti akun.
   - Tautan promo: https://zenta.web.id/?voucher=KODE (index.html meneruskan ke cara-berlangganan.html?voucher=KODE).
   Pemakaian: var vc = zVoucher.pasang(akar, { akun: function(){ return {email, token} | null } , ubah: function(isi|null){} }).
     Di dalam akar: [data-vc] tempat kolomnya; [data-vc-harga], [data-vc-per], [data-vc-coret] teks nominal; [data-vc-pesan] baris voucher di pratinjau pesan. */
(function(){
 var URL="https://n8n.zenta.web.id/webhook/hsk-voucher",KS="zenta_vc",UMUR=30*864e5,LS=null,no=0;
 try{LS=window.localStorage;LS.getItem(KS)}catch(e){LS=null}
 function rapi(v){return String(v==null?"":v).toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,30)}
 function baca(){try{var o=JSON.parse(LS.getItem(KS)||"null");if(o&&rapi(o.k)&&typeof o.t==="number"&&Date.now()-o.t<UMUR)return{k:rapi(o.k),t:o.t,b:o.b?1:0}}catch(e){}return null}
 function simpan(k,b){try{LS.setItem(KS,JSON.stringify({k:k,t:Date.now(),b:b?1:0}))}catch(e){}}
 function hapus(){try{LS.removeItem(KS)}catch(e){}}
 function rp(n){return"Rp\u00a0"+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".")}
 function jam(ms){var d=new Date(ms),b=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];return d.getDate()+"\u00a0"+b[d.getMonth()]+" pukul\u00a0"+("0"+d.getHours()).slice(-2)+"."+("0"+d.getMinutes()).slice(-2)}
 function kirim(isi,tetap){
  var c=typeof AbortController!=="undefined"?new AbortController():null,to=setTimeout(function(){if(c)c.abort()},15000);
  return fetch(URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(isi),mode:"cors",credentials:"omit",keepalive:!!tetap,signal:c&&!tetap?c.signal:undefined})
   .then(function(r){return r.json()}).then(function(j){clearTimeout(to);if(!j||typeof j!=="object")throw 0;return j},function(e){clearTimeout(to);throw e});
 }
 function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}

 /* kode dari tautan promo: disimpan, lalu dibuang dari alamat supaya memuat ulang halaman tidak memasang lagi kode yang sudah dihapus */
 (function(){
  var m=/[?&]voucher=([^&#]*)/.exec(location.search);if(!m)return;
  var k="";try{k=rapi(decodeURIComponent(m[1]))}catch(e){}
  if(k.length>=4)simpan(k);
  try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}
 })();

 function pasang(akar,o){
  var kotak=akar.querySelector("[data-vc]");if(!kotak||typeof fetch!=="function")return null;
  var id="vc-kode-"+(++no),isi=null,sibuk=false,dibayar=false,normal="";   /* normal = tulisan harga paket di halaman, dipakai lagi saat voucher dihapus */
  kotak.className+=" vc";kotak.textContent="";
  var form=el("div"),lb=el("label",null,"Kode voucher"),br=el("div","vc-br"),inp=el("input"),ok=el("button","vc-ok","Pakai"),
      kp=el("div","vc-kp"),kn=el("b"),ks=el("span"),hp=el("button","vc-hp","Hapus voucher"),st=el("p","vc-st");
  lb.htmlFor=id;inp.id=id;inp.type="text";inp.placeholder="Isi kalau punya";inp.maxLength=40;inp.autocomplete="off";inp.spellcheck=false;
  inp.setAttribute("autocapitalize","characters");inp.setAttribute("autocorrect","off");inp.setAttribute("enterkeyhint","go");inp.setAttribute("aria-describedby",id+"-st");
  st.id=id+"-st";st.setAttribute("role","status");st.setAttribute("aria-live","polite");
  ok.type=hp.type="button";
  br.appendChild(inp);br.appendChild(ok);form.appendChild(lb);form.appendChild(br);
  kp.appendChild(kn);kp.appendChild(ks);kp.appendChild(hp);kp.hidden=true;
  kotak.appendChild(form);kotak.appendChild(kp);kotak.appendChild(st);

  function kata(t,err,masuk){
   st.textContent=t||"";st.className="vc-st"+(err?" err":"");
   if(err)inp.setAttribute("aria-invalid","true");else inp.removeAttribute("aria-invalid");
   if(!masuk)return;
   /* masuk 1: belum punya sesi, setelah masuk diantar kembali ke halaman bayar. masuk 2: sesi ditolak server, aplikasi sendiri yang mengeluarkan akun lalu menampilkan kotak Masuk. */
   (masuk===1?[["Masuk","./#masuk"],["Daftar gratis","./#daftar"]]:[["Masuk lagi","./#masuk"]]).forEach(function(x,i){
    var a=el("a",null,x[0]);a.href=x[1];
    if(masuk===1)a.addEventListener("click",function(){var s=baca();if(s)simpan(s.k,1)});
    st.appendChild(document.createTextNode(i?" atau ":" "));st.appendChild(a)});
   st.appendChild(document.createTextNode("."));
  }
  function semua(s,f){Array.prototype.forEach.call(akar.querySelectorAll(s),f)}
  semua("[data-vc-harga],[data-vc-per]",function(n){n.zAsal=n.textContent;if(!normal&&n.hasAttribute("data-vc-harga"))normal=n.zAsal});
  function gambar(){
   form.hidden=!!isi;kp.hidden=!isi;
   if(isi){kn.textContent=isi.kode;ks.textContent="Potongan "+rp(isi.potongan)+(dibayar||!isi.simpan?".":". Harga ini disimpan untukmu sampai "+jam(isi.simpan)+".");hp.hidden=dibayar}
   semua("[data-vc-harga]",function(n){n.textContent=isi?rp(isi.bayar):n.zAsal});
   semua("[data-vc-per]",function(n){n.textContent=isi?" untuk 1 bulan":n.zAsal});
   semua("[data-vc-coret]",function(n){
    n.textContent="";n.hidden=!isi;
    if(isi){n.appendChild(el("span","vc-sr","Harga normal "));n.appendChild(el("s",null,rp(isi.harga)))}});
   semua("[data-vc-pesan]",function(n){n.hidden=!isi;n.textContent=isi?"Voucher: "+isi.kode+", potongan "+rp(isi.potongan):""});
   if(o.ubah)try{o.ubah(isi)}catch(e){}
  }
  function kunci(v){sibuk=v;ok.disabled=hp.disabled=v;ok.textContent=v&&!isi?"Memeriksa…":"Pakai";kotak.setAttribute("aria-busy",v?"true":"false")}
  function pakai(fokus){
   if(sibuk||isi)return;
   var k=rapi(inp.value);
   if(k.length<4){kata(k?"Kode voucher minimal 4 huruf atau angka.":"Tulis dulu kode vouchernya.",true);inp.focus();return}
   inp.value=k;
   var a=o.akun&&o.akun();
   kunci(true);kata("");
   kirim(a?{aksi:"pesan",kode:k,secret:a.token}:{aksi:"cek",kode:k}).then(function(j){
    kunci(false);
    if(j.ok&&j.status==="dipesan"){isi=j;dibayar=false;simpan(k);gambar();kata("");if(fokus)hp.focus();return}
    if(j.ok){simpan(k);kata("Voucher berlaku, kamu bayar "+rp(j.bayar)+" dari harga normal "+rp(j.harga)+(j.pemakai==="baru"?", khusus akun yang belum pernah berlangganan":"")+". Voucher dipasang di akunmu, jadi masuk dulu:",false,1);return}
    if(j.error==="tidak_sah"){simpan(k);kata("Sesimu sudah berakhir, jadi voucher belum terpasang.",true,2);return}
    if(j.error!=="terlalu_sering")hapus();
    kata(j.pesan||"Voucher tidak bisa dipakai.",true);if(fokus)inp.focus();
   },function(){kunci(false);kata("Voucher belum bisa diperiksa. Periksa koneksi internetmu, lalu tekan Pakai lagi.",true)});
  }
  function lepas(){
   if(sibuk||!isi)return;
   var a=o.akun&&o.akun(),k=isi.kode;
   isi=null;hapus();inp.value="";gambar();kata("Voucher "+k+" dihapus. Nominal kembali ke "+normal+".");inp.focus();
   if(a)kirim({aksi:"lepas",kode:k,secret:a.token},true).then(null,function(){});
  }
  ok.addEventListener("click",function(){pakai(true)});
  hp.addEventListener("click",lepas);
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();pakai(true)}});
  inp.addEventListener("input",function(){if(st.textContent)kata("")});
  function mulai(){var s=baca();if(s&&!isi&&!sibuk){inp.value=s.k;pakai(false)}}
  gambar();mulai();
  return{
   isi:function(){return isi},
   mulai:mulai,
   baris:function(){return isi?["Paket: Zenta 汉+ ("+rp(isi.bayar).replace("\u00a0"," ")+" untuk 1 bulan)","Voucher: "+isi.kode+", potongan "+rp(isi.potongan).replace("\u00a0"," ")]:null},
   /* dipanggil saat Sudah bayar ditekan: server menandai voucher terpakai dan mengabari pengelola. Dicoba sekali lagi bila gagal. */
   bayar:function(){
    var a=o.akun&&o.akun();if(!isi||!a)return;
    var b={aksi:"bayar",kode:isi.kode,secret:a.token};
    kirim(b,true).then(function(j){if(!j.ok)throw 0},function(){return kirim(b,true).then(function(j){if(!j.ok)throw 0})})
     .then(function(){dibayar=true;hapus();gambar();kata("Voucher tercatat. Pengelola mencocokkan nominalnya saat mengecek bukti bayarmu.")},
           function(){kata("Voucher belum tercatat di server. Tidak apa-apa, kodenya sudah ada di pesan Telegram-mu.",true)});
   }
  };
 }
 window.zVoucher={pasang:pasang};
})();
