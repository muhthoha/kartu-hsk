/* Analitik pengunjung (PostHog, proyek "Default project", host US).
   - Mencatat kunjungan halaman ($pageview) dan saat halaman ditinggalkan ($pageleave). Klik otomatis, rekaman sesi, survei, dan pengukuran performa dimatikan.
   - Tanpa identify: pengunjung tetap anonim di PostHog (person_profiles identified_only), email tidak pernah dikirim.
   - Disimpan di localStorage, bukan cookie. Query string dan hash dibuang dari URL dan referrer sebelum dikirim, supaya token di tautan tidak ikut tercatat.
   - Tidak berjalan bila peramban mengirim Do Not Track atau Global Privacy Control, sama seperti funnel-ui di index.html.
   - Dipasang di index.html, kosakata*.html, langganan.html, cara-berlangganan.html. Sengaja tidak di verif.html dan berhenti.html karena URL-nya memuat token.
   - CSP halaman yang memuat file ini perlu: script-src https://us-assets.i.posthog.com, connect-src https://us.i.posthog.com https://us-assets.i.posthog.com. */
(function(){
 var N=navigator;
 try{if(/^(1|yes)$/.test(String(N.doNotTrack||window.doNotTrack||N.msDoNotTrack||""))||N.globalPrivacyControl===true)return}catch(e){return}
 try{
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags on onFeatureFlags onSessionId identify setPersonProperties group resetGroups reset get_distinct_id getGroups get_session_id alias set_config get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  var URLK=["$current_url","$initial_current_url","$referrer","$initial_referrer","$session_entry_url","$session_entry_referrer"];
  function bersih(o){if(!o)return;for(var i=0;i<URLK.length;i++){var v=o[URLK[i]];if(typeof v==="string")o[URLK[i]]=v.split("#")[0].split("?")[0]}}
  window.posthog.init("phc_wNiyBsbeZkLmz7mXKbkD2Gw7QZCc62snKmiVxU9Ruuy6",{
   api_host:"https://us.i.posthog.com",
   person_profiles:"identified_only",
   capture_pageview:true,
   capture_pageleave:true,
   autocapture:false,
   capture_dead_clicks:false,
   capture_performance:false,
   disable_session_recording:true,
   disable_surveys:true,
   persistence:"localStorage",
   respect_dnt:true,
   before_send:function(ev){try{if(ev){bersih(ev.properties);bersih(ev.$set);bersih(ev.$set_once)}}catch(e){}return ev}
  });
 }catch(e){}
})();
