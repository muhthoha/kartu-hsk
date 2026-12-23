/* Tombol dengar di halaman daftar kosakata publik. Rekamannya sama dengan yang dipakai kartu di aplikasi: audio/kata/<kode>.mp3.
   Kode sudah ditulis pembangun halaman (tools/buat_halaman_kosakata.py) di atribut data-k. Hanya kata yang punya rekaman diberi tombol. */
(function(){
 var a=null,b=null,s=null;
 function selesai(){if(b)b.setAttribute("aria-pressed","false");if(a){a.onended=a.onerror=null;a.pause()}a=b=null}
 function kabar(t){s=s||document.getElementById("dg-s");if(s)s.textContent=t}
 document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest(".dg");if(!t)return;
  var sama=t===b;selesai();if(sama)return;
  b=t;t.setAttribute("aria-pressed","true");kabar("");
  var ini=a=new Audio("audio/kata/"+t.getAttribute("data-k")+".mp3");
  function gagal(){if(a!==ini)return;selesai();kabar("Audio gagal dimuat. Periksa sambungan internetmu.");t.title="Audio gagal dimuat"}
  ini.onended=selesai;ini.onerror=gagal;
  var p=ini.play();if(p&&p.catch)p.catch(gagal);
 });
})();
