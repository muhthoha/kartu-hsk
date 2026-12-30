/* Kirim bukti bayar: gambar bukti transfer WAJIB. Dipakai cara-berlangganan.html (lewat aset/halaman.js) dan dialog Cara bayar di index.html (skrip bayar-ui).
   - Tombol kirim terkunci sampai ada gambar yang terbaca. Server (n8n, workflow HSK 17, webhook hsk-bayar) juga menolak kiriman tanpa gambar.
   - Gambar dikecilkan di perangkat (sisi terpanjang 1600 px, JPG), lalu dikirim bersama email akun dan kode voucher.
     Pengelola menerimanya lewat email dengan tombol Aktifkan dan Tolak. Nominalnya dihitung server, bukan dari sini.
   - Telegram tetap ada sebagai jalan cadangan bila unggahan gagal: [data-byr-tg].
   Pemakaian: zBukti.pasang(akar, { email: function(){ return email }, cek: function(){ return "" | pesan galat }, voucher: function(){ return kode }, terkirim: function(){} })
     Di dalam akar: [data-bk] tempat kolomnya, [data-bk-isi] semua isian (disembunyikan setelah terkirim), [data-byr-sudah] tombol kirim, [data-byr-st] keterangan. */
(function(){
 var URL_KIRIM="https://n8n.zenta.web.id/webhook/hsk-bayar",SISI=1600,MIN=200,MAKS_BERKAS=25*1048576,MAKS_KIRIM=3300000,no=0;
 var KOSONG="Pilih bukti transfer dulu, baru bisa dikirim.",SIAP="Pastikan nominal, tanggal, dan nama penerima ZENTA terlihat.";
 function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}

 /* berkas -> gambar -> JPG kecil. Menolak berkas yang tidak bisa dibuka peramban (misalnya PDF). */
 function siapkan(f,jadi,gagal){
  if(f.size>MAKS_BERKAS)return gagal("Berkasnya terlalu besar. Pakai tangkapan layar biasa.");
  var r=new FileReader();
  r.onerror=function(){gagal("Berkas ini tidak bisa dibuka. Pilih gambar lain.")};
  r.onload=function(){
   var im=new Image();
   im.onerror=function(){gagal(/pdf/i.test(f.type+f.name)?"PDF belum bisa dikirim. Buka PDF-nya, ambil tangkapan layar, lalu pilih gambarnya.":"Gambar ini tidak bisa dibaca. Coba tangkapan layar dalam format JPG atau PNG.")};
   im.onload=function(){
    var w=im.naturalWidth,h=im.naturalHeight;
    if(w<MIN||h<MIN)return gagal("Gambarnya terlalu kecil untuk dibaca. Pilih tangkapan layar aslinya.");
    var s=SISI,q=.86,d="";
    try{
     for(var i=0;i<4;i++){
      var k=Math.min(1,s/Math.max(w,h)),c=document.createElement("canvas"),x;
      c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));x=c.getContext("2d");
      x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      d=c.toDataURL("image/jpeg",q);
      if(d.length<=MAKS_KIRIM)break;
      s*=.75;q-=.08;
     }
    }catch(e){d=""}
    if(d.indexOf("data:image/jpeg")!==0||d.length>MAKS_KIRIM)return gagal("Gambar ini tidak bisa diproses. Coba tangkapan layar lain.");
    jadi(d);
   };
   im.src=r.result;
  };
  r.readAsDataURL(f);
 }

 function pasang(akar,o){
  var kotak=akar.querySelector("[data-bk]"),isi=akar.querySelector("[data-bk-isi]"),go=akar.querySelector("[data-byr-sudah]"),st=akar.querySelector("[data-byr-st]");
  if(!kotak||!isi||!go||!st)return null;
  var id="bkt-"+(++no),gambar="",sibuk=false,ke=0,teksTombol=go.textContent,ok=null;
  var lb=el("label","bkt-lb","Bukti transfer"),br=el("div","bkt-br"),inp=el("input"),pv=el("img","bkt-im"),nm=el("span","bkt-nm","Belum ada gambar"),pl=el("span","bkt-pl","Pilih gambar"),pt=el("p","bkt-pt",SIAP);
  kotak.className+=" bkt";kotak.textContent="";
  lb.htmlFor=id;inp.id=id;inp.type="file";inp.accept="image/*";inp.required=true;inp.setAttribute("aria-describedby",id+"-pt");
  pt.id=id+"-pt";pt.setAttribute("aria-live","polite");pv.alt="";pv.hidden=true;pl.setAttribute("aria-hidden","true");
  br.appendChild(pv);br.appendChild(nm);br.appendChild(pl);br.appendChild(inp);
  kotak.appendChild(lb);kotak.appendChild(br);kotak.appendChild(pt);

  function kata(t,err){st.textContent=t||"";st.className=st.className.replace(/ ?\berr\b/,"")+(err?" err":"")}
  function segar(){
   go.disabled=sibuk||!gambar;inp.disabled=sibuk;kunciPaket(sibuk);
   go.setAttribute("aria-busy",sibuk?"true":"false");
   var t=go.querySelector("span");if(t)t.textContent=sibuk?"Mengirim…":teksTombol.trim();
   if(!sibuk&&!gambar)kata(KOSONG);
  }
  function pilih(d,nama){
   gambar=d;kotak.classList.remove("err");kotak.classList.toggle("ada",!!d);
   pv.hidden=!d;if(d)pv.src=d;else pv.removeAttribute("src");
   nm.textContent=d?(nama||"Bukti transfer"):"Belum ada gambar";pl.textContent=d?"Ganti":"Pilih gambar";pt.textContent=SIAP;
   if(d)kata("");segar();
  }
  inp.addEventListener("change",function(){
   var f=inp.files&&inp.files[0];if(!f)return;
   var ini=++ke;pt.textContent="Membuka gambar…";
   siapkan(f,function(d){if(ini!==ke)return;pilih(d,f.name);inp.value=""},function(t){if(ini!==ke)return;pilih("");kotak.classList.add("err");pt.textContent=t;inp.value=""});
  });

  /* setelah bukti terkirim, paket dikunci supaya nominal di layar tetap sama dengan yang dikirim */
  function kunciPaket(v){Array.prototype.forEach.call(akar.querySelectorAll("[data-pk] input"),function(r){r.disabled=v})}
  function selesai(email,bulan){
   isi.hidden=true;kunciPaket(true);
   ok=el("div","bkt-ok");ok.tabIndex=-1;ok.setAttribute("role","status");
   ok.appendChild(el("b",null,"Bukti bayarmu sudah kami terima"));
   ok.appendChild(el("p",null,"Paket "+bulan+" bulan. Akunmu aktif paling lambat 1x24 jam, dan kabarnya kami kirim ke "+email+"."));
   var u=el("button","bkt-ul","Salah gambar? Kirim ulang");u.type="button";
   u.addEventListener("click",function(){ok.parentNode.removeChild(ok);ok=null;isi.hidden=false;kunciPaket(false);pilih("");inp.focus()});
   ok.appendChild(u);isi.parentNode.insertBefore(ok,isi);ok.focus();
  }
  go.addEventListener("click",function(ev){
   ev.preventDefault();
   if(sibuk||!gambar){segar();return}
   var salah=o.cek&&o.cek();if(salah){kata(salah,true);return}
   var email=o.email(),c=typeof AbortController!=="undefined"?new AbortController():null,to=setTimeout(function(){if(c)c.abort()},60000);
   var pk=akar.querySelector("[data-pk] input:checked"),bulan=pk?Number(pk.value):1;   /* paket yang dipilih; harganya dihitung server */
   sibuk=true;kata("");segar();
   fetch(URL_KIRIM,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:email,bukti:gambar,voucher:o.voucher?o.voucher():"",bulan:bulan}),mode:"cors",credentials:"omit",signal:c?c.signal:undefined})
    .then(function(r){return r.json()}).then(function(j){
     clearTimeout(to);sibuk=false;segar();
     if(j&&j.ok){if(o.terkirim)o.terkirim();selesai(email,bulan);return}
     kata(j&&j.pesan||"Bukti bayarmu belum terkirim. Coba lagi sebentar lagi, atau kirim lewat Telegram.",true);
    }).then(null,function(){clearTimeout(to);sibuk=false;segar();kata("Belum terkirim. Periksa koneksi internetmu lalu coba lagi, atau kirim lewat Telegram.",true)});
  });
  segar();
  return{galat:kata,ulang:function(){if(ok)ok.querySelector("button").click()}};
 }
 window.zBukti={pasang:pasang};
})();
