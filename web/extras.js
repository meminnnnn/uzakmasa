/* meminPC v21 eklentileri: Bekci Modu (anti-tamper alarm), Turkce Sesli Komut, HD Ekran Foto */
'use strict';
(function(){
  if (window.__umExtras) return;
  window.__umExtras = true;
  
let gDev = null, gLastImg = '';


  /* Yeni ikonlar */
  I.shield = '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>';
  I.mic = '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3M8 22h8"/>';
  I.cam = '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>';

  /* 3x3 simetrik buton izgara: Bekci, Sesli Komut, Ekran Foto */
  if (typeof TILES !== 'undefined' && !TILES.some(t => t[0] === 'guard')) {
    TILES.push(['guard', 'shield', 'Bekçi', 350]);
    TILES.push(['voice', 'mic', 'Sesli Komut', 285]);
    TILES.push(['snap', 'cam', 'Ekran Foto', 195]);
  }

  /* Stiller */
  const css = document.createElement('style');
  css.textContent = `
  .chip.g-on{color:#ffd57a;border-color:rgba(245,197,66,.45);background:rgba(245,197,66,.12);cursor:pointer}
  .chip.g-alm{color:#ff9aa8;border-color:rgba(255,77,106,.7);background:rgba(255,77,106,.22);cursor:pointer;animation:gPulse 1.2s infinite}
  .chip.t-chip{color:#9ad7ff;border-color:rgba(90,190,255,.35);background:rgba(90,190,255,.12)}
  @keyframes gPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,77,106,.55)}50%{box-shadow:0 0 0 8px rgba(255,77,106,0)}}
  .gbox{padding:14px 16px;border-radius:18px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);margin-bottom:12px}
  .gbox.on{border-color:rgba(245,197,66,.45);background:rgba(245,197,66,.08)}
  .gbox.alm{border-color:rgba(255,77,106,.65);background:rgba(255,77,106,.14)}
  .gbox h3{margin:0 0 4px;font-size:15px}
  .gopt{display:flex;align-items:center;justify-content:space-between;padding:11px 4px;border-bottom:1px solid rgba(255,255,255,.07);font-size:14px}
  .gopt input[type=checkbox]{width:20px;height:20px;accent-color:#7c5cff;cursor:pointer}
  .gshot{margin-top:12px;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:#05050a}
  .gshot img{display:block;width:100%;height:auto}
  .gshot .cap{padding:10px 12px;font-size:12.5px;color:#b8b8cf;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .mic-wrap{display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px 0 8px}
  #vMicBtn{width:86px;height:86px;border-radius:50%;border:0;background:linear-gradient(135deg,#7c5cff,#c04bff 65%,#ff6ad5);color:#fff;box-shadow:0 12px 32px -8px rgba(160,80,255,.85);transition:transform .15s}
  #vMicBtn svg{width:34px;height:34px}
  #vMicBtn.rec{background:linear-gradient(135deg,#ff4d6a,#ff6ad5);animation:gPulse 1.1s infinite;transform:scale(1.06)}
  #vSayBox{width:100%;min-height:46px;padding:11px 14px;border-radius:14px;background:rgba(0,0,0,.38);border:1px solid rgba(255,255,255,.09);font-size:14px;text-align:center;color:#e6e6f5}
  #vResBox{width:100%;font-size:13px;text-align:center;min-height:20px;color:#5fe39b}
  #vResBox.err{color:#ff8a9a}
  .vq{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .vq button{font-size:12px;padding:6px 10px;border-radius:99px}
  .vrow{display:flex;gap:8px;margin-top:12px}.vrow input{flex:1}
  `;
  document.head.appendChild(css);

  /* Modallari DOM'a ekle */
  const mGuard = document.createElement('div');
  mGuard.className = 'modal'; mGuard.id = 'mGuard';
  mGuard.innerHTML = `<div class="sheet">
    <div class="shead"><h2 id="gTitle">Bekçi Modu</h2><button class="sm" id="gRefresh">Yenile</button></div>
    <div class="gbox" id="gStatusBox"><h3 id="gState">Kapalı</h3><div class="sub" id="gSub">Aktif ettiğinde bilgisayarına biri dokunursa anında ekran görüntüsü alıp bildirim gönderir.</div></div>
    <label class="gopt"><span>Hareket olunca bilgisayarı kilitle</span><input type="checkbox" id="gLock" checked></label>
    <label class="gopt"><span>Hareket olunca sesli alarm çal</span><input type="checkbox" id="gBeep" checked></label>
    <div class="btns">
      <button class="pri" id="gToggle" style="flex:1">Bekçi Modunu Başlat</button>
      <button onclick="closeM('mGuard')">Kapat</button>
    </div>
    <div id="gEvidence" style="display:none">
      <div class="gshot"><img id="gImg" alt="Alarm anı"><div class="cap"><span id="gMeta"></span><span id="gTime"></span></div></div>
      <div class="btns"><button class="sm pri" id="gSave">Fotoğrafı indir</button><button class="sm danger" id="gClear">Alarmı temizle</button></div>
    </div>
  </div>`;
  document.body.appendChild(mGuard);

  const mVoice = document.createElement('div');
  mVoice.className = 'modal'; mVoice.id = 'mVoice';
  mVoice.innerHTML = `<div class="sheet">
    <div class="shead"><h2 id="vTitle">Sesli Komut</h2><span class="sub">Türkçe</span></div>
    <div class="mic-wrap">
      <button id="vMicBtn" aria-label="Konuş">${ic('mic')}</button>
      <div id="vSayBox">Mikrofona basıp Türkçe konuş ya da aşağıya yaz…</div>
      <div id="vResBox"></div>
    </div>
    <div class="vrow">
      <input type="text" id="vCmdIn" placeholder="Örn: youtube'da lofi aç, sesi 40 yap" autocomplete="off">
      <button class="pri" id="vCmdGo">Gönder</button>
    </div>
    <div class="sub" style="margin-top:12px">Hızlı örnekler (dokunup dene):</div>
    <div class="vq" id="vSamples"></div>
    <div class="btns"><button onclick="closeM('mVoice')">Kapat</button></div>
  </div>`;
  document.body.appendChild(mVoice);

  const mSnap = document.createElement('div');
  mSnap.className = 'modal'; mSnap.id = 'mSnap';
  mSnap.innerHTML = `<div class="sheet">
    <div class="shead"><h2 id="sTitle">HD Ekran Fotoğrafı</h2><button class="sm" id="sAgain">Yeniden çek</button></div>
    <div id="sBody" class="note">Çekiliyor…</div>
    <div class="btns"><button class="pri" id="sSave" style="display:none">Telefona indir</button><button onclick="closeM('mSnap')">Kapat</button></div>
  </div>`;
  document.body.appendChild(mSnap);

  [mGuard, mVoice, mSnap].forEach(m => m.addEventListener('click', e => { if (e.target === m) m.classList.remove('show'); }));

  /* Kart render'ini zenginlestir (Bekci rozeti, Zamanlayici, Ses %) */
  function decorateCards(){
    document.querySelectorAll('#grid .card[data-id]').forEach(card => {
      const id = card.dataset.id, d = infoData[id] || {};
      const meta = card.querySelector('.meta');
      if (!meta) return;
      meta.querySelectorAll('.um-xchip').forEach(x => x.remove());
      if (d.guard === 2) {
        const sp = document.createElement('span');
        sp.className = 'chip g-alm um-xchip'; sp.dataset.openGuard = id;
        sp.innerHTML = '🚨 <b>BEKÇİ ALARMI!</b>';
        meta.prepend(sp);
      } else if (d.guard === 1) {
        const sp = document.createElement('span');
        sp.className = 'chip g-on um-xchip'; sp.dataset.openGuard = id;
        sp.innerHTML = '🛡️ <b>Bekçi Nöbette</b>';
        meta.prepend(sp);
      }
      if (d.tLeft > 0) {
        const sp = document.createElement('span');
        sp.className = 'chip t-chip um-xchip';
        sp.innerHTML = '⏱️ <b>' + d.tLeft + ' dk</b> sonra ' + (d.tAct === 'off' ? 'kapanır' : 'uyur');
        meta.appendChild(sp);
      }
      if (typeof d.vol === 'number' && d.vol >= 0) {
        const sp = document.createElement('span');
        sp.className = 'chip um-xchip';
        sp.innerHTML = '🔊 <b>%' + d.vol + '</b>';
        meta.appendChild(sp);
      }
    });
  }
  const _origRender = window.render;
  window.render = function(){
    if (_origRender) _origRender();
    decorateCards();
    if (gDev && mGuard.classList.contains('show')) syncGuardUI();
  };
  new MutationObserver(decorateCards).observe($('grid'), { childList: true });
  window.render();

  /* Kart tiklama olaylari */
  $('grid').addEventListener('click', e => {
    const gc = e.target.closest('[data-open-guard]');
    if (gc) { openGuard(gc.dataset.openGuard); return; }
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const id = b.closest('.card').dataset.id, a = b.dataset.a;
    if (a === 'guard') openGuard(id);
    else if (a === 'voice') openVoice(id);
    else if (a === 'snap') openSnap(id);
  });

  /* ==================== BEKCI MODU ==================== */
  
  try {
    const pref = JSON.parse(localStorage.getItem('um-guard-pref') || '{}');
    if (typeof pref.lock === 'boolean') $('gLock').checked = pref.lock;
    if (typeof pref.beep === 'boolean') $('gBeep').checked = pref.beep;
  } catch(e){}
  function saveGuardPref(){
    try { localStorage.setItem('um-guard-pref', JSON.stringify({ lock: $('gLock').checked, beep: $('gBeep').checked })); } catch(e){}
  }
  $('gLock').onchange = saveGuardPref;
  $('gBeep').onchange = saveGuardPref;

  function syncGuardUI(){
    const d = infoData[gDev] || {};
    const st = d.guard || 0;
    const box = $('gStatusBox'), btn = $('gToggle');
    box.className = 'gbox' + (st === 2 ? ' alm' : st === 1 ? ' on' : '');
    if (st === 2) {
      $('gState').textContent = '🚨 ALARM! Bilgisayarına dokunuldu!';
      $('gSub').textContent = 'Aşağıda hareket anındaki ekran görüntüsünü görebilirsin.';
      btn.textContent = 'Bekçi Modunu Kapat';
    } else if (st === 1) {
      $('gState').textContent = '🛡️ Nöbette — Bilgisayar İzleniyor';
      $('gSub').textContent = 'Fare hareketi veya klavye tuşu algılanırsa anında fotoğraf çekip bildirim gönderir.';
      btn.textContent = 'Bekçi Modunu Kapat';
    } else {
      $('gState').textContent = 'Bekçi Modu Kapalı';
      $('gSub').textContent = (d.ver >= 16)
        ? 'Aktif ettiğinde bilgisayarına biri dokunursa anında ekran görüntüsü alıp bildirim gönderir.'
        : 'Bu özellik için bilgisayardaki ajanın v16 olması gerekir (birazdan güncellenir).';
      btn.textContent = '🛡️ Bekçi Modunu Başlat';
    }
  }

  async function loadGuardEvidence(){
    if (!gDev) return;
    try {
      const ev = await dbGet(P('box', gDev) + '/guard');
      if (ev && ev.img) {
        gLastImg = ev.img;
        $('gImg').src = ev.img;
        $('gMeta').textContent = (ev.fg || 'Bilinmiyor') + (ev.title ? ' · ' + ev.title.slice(0, 40) : '');
        $('gTime').textContent = ev.ts ? ago(ev.ts) : '';
        $('gEvidence').style.display = '';
      } else {
        gLastImg = '';
        $('gEvidence').style.display = 'none';
      }
    } catch(e){}
  }

  function openGuard(id){
    gDev = id;
    $('gTitle').textContent = ((infoData[id] && infoData[id].name) || id) + ' · Bekçi Modu';
    syncGuardUI();
    showM('mGuard');
    loadGuardEvidence();
  }
  $('gRefresh').onclick = () => { if (typeof refreshInfo === 'function') refreshInfo(); loadGuardEvidence(); toast('Güncellendi', 1200); };
  $('gToggle').onclick = async () => {
    if (!gDev) return;
    const d = infoData[gDev] || {};
    const turnOn = !(d.guard === 1 || d.guard === 2);
    if (turnOn && d.ver < 16) return toast('Önce bilgisayardaki ajan v16 olmalı', 3500);
    await cmd(gDev, turnOn
      ? { t: 'guard', on: true, lock: $('gLock').checked, beep: $('gBeep').checked }
      : { t: 'guard', on: false });
    toast(turnOn ? 'Bekçi Modu başlatılıyor (2 sn içinde aktif)…' : 'Bekçi Modu kapatıldı', 3000);
    setTimeout(() => { if (typeof refreshInfo === 'function') refreshInfo(); }, 1800);
  };
  $('gClear').onclick = async () => {
    if (!gDev) return;
    await cmd(gDev, { t: 'guard', clear: true });
    $('gEvidence').style.display = 'none';
    toast('Alarm kaydı temizlendi');
    setTimeout(() => { if (typeof refreshInfo === 'function') refreshInfo(); }, 1200);
  };
  $('gSave').onclick = () => {
    if (!gLastImg) return;
    const a = document.createElement('a'); a.href = gLastImg; a.download = 'meminpc-alarm-' + Date.now() + '.jpg';
    document.body.appendChild(a); a.click(); a.remove();
  };

  /* ==================== HD EKRAN FOTO ==================== */
  let sDev = null, sLastImg = '';
  async function takeSnap(id){
    sDev = id; sLastImg = '';
    $('sTitle').textContent = ((infoData[id] && infoData[id].name) || id) + ' · HD Ekran Foto';
    $('sBody').innerHTML = '<div class="note">HD ekran görüntüsü alınıyor…</div>';
    $('sSave').style.display = 'none';
    showM('mSnap');
    const r = rid();
    await cmd(id, { t: 'snap', rid: r });
    const res = await waitRes(id, r, 25);
    if (!res) { $('sBody').innerHTML = '<div class="warn">Bilgisayar yanıt vermedi (ajan v16 mı?).</div>'; return; }
    if (res.err) { $('sBody').innerHTML = '<div class="warn">' + esc(res.err) + '</div>'; return; }
    sLastImg = res.img;
    $('sBody').innerHTML = '<div class="gshot"><img src="' + res.img + '" alt="Ekran"><div class="cap"><span>' + (res.w || '') + '×' + (res.h || '') + '</span><span>HD JPEG</span></div></div>';
    $('sSave').style.display = '';
  }
  function openSnap(id){ takeSnap(id); }
  $('sAgain').onclick = () => { if (sDev) takeSnap(sDev); };
  $('sSave').onclick = () => {
    if (!sLastImg) return;
    const a = document.createElement('a'); a.href = sLastImg; a.download = 'meminpc-ekran-' + Date.now() + '.jpg';
    document.body.appendChild(a); a.click(); a.remove();
  };

  /* ==================== TURKCE SESLI KOMUT ==================== */
  const SAMPLES = [
    "YouTube'da lofi aç",
    "Sesi 40 yap",
    "Sesi kapat",
    "Parlaklığı 70 yap",
    "Ekranı kapat",
    "Ekran görüntüsü al",
    "Bekçi modunu aç",
    "30 dk sonra uyut",
    "Masaüstünü göster",
    "Panik modu"
  ];
  const SITES = {
    'youtube': 'https://www.youtube.com',
    'spotify': 'https://open.spotify.com',
    'netflix': 'https://www.netflix.com',
    'instagram': 'https://www.instagram.com',
    'whatsapp': 'https://web.whatsapp.com',
    'chatgpt': 'https://chatgpt.com',
    'github': 'https://github.com',
    'google': 'https://www.google.com',
    'gmail': 'https://mail.google.com',
    'twitch': 'https://www.twitch.tv',
    'twitter': 'https://x.com',
    'x': 'https://x.com'
  };

  let vVoiceDev = null, recog = null, listening = false;
  function setVoiceStatus(msg, isErr){
    const el = $('vResBox');
    el.textContent = msg || '';
    el.className = isErr ? 'err' : '';
  }

  function cleanTrSuffix(s){
    return s.replace(/['’](?:da|de|ta|te|yi|yı|yu|yü|i|ı|u|ü|ni|nı|nu|nü)$/i, '').trim();
  }

  async function runVoiceCommand(raw){
    const text = String(raw || '').trim();
    if (!text || !vVoiceDev) return;
    $('vSayBox').textContent = '“' + text + '”';
    const t = text.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
    const id = vVoiceDev;
    const d = infoData[id] || {};
    const need16 = () => { if ((d.ver || 0) < 16) { setVoiceStatus('Bu komut için ajan v16 gerekir.', true); return true; } return false; };

    /* 1) Panik / Gizlilik modu */
    if (/panik|gizlilik|her ?şeyi gizle/.test(t)) {
      await cmd(id, { t: 'pow', a: 'mute' });
      await cmd(id, { t: 'k', key: 'WIND' });
      await cmd(id, { t: 'pow', a: 'lock' });
      return setVoiceStatus('🚨 Panik modu: ses kapatıldı, masaüstü açıldı, PC kilitlendi.');
    }

    /* 2) Bekci modu */
    if (/bekçi|alarm/.test(t)) {
      if (need16()) return;
      if (/kapat|durdur|iptal|bitir/.test(t)) {
        await cmd(id, { t: 'guard', on: false });
        return setVoiceStatus('🛡️ Bekçi Modu kapatıldı.');
      }
      if (/aç|başlat|kur|aktif/.test(t)) {
        await cmd(id, { t: 'guard', on: true, lock: $('gLock').checked, beep: $('gBeep').checked });
        return setVoiceStatus('🛡️ Bekçi Modu aktifleştirildi!');
      }
    }

    /* 3) Zamanlayici (X dk / saat sonra uyut / kapat) */
    if (/zamanlayıcı.*(iptal|kapat|durdur)|uykuyu iptal|kapatmayı iptal/.test(t)) {
      if (need16()) return;
      await cmd(id, { t: 'timer', act: 'cancel', min: 0 });
      return setVoiceStatus('⏱️ Zamanlayıcı iptal edildi.');
    }
    const tm = t.match(/(\d+)\s*(dakika|dk|saat|sa)\s*sonra\s*(uyut|hazırda|kapat)/);
    if (tm) {
      if (need16()) return;
      let mins = parseInt(tm[1], 10);
      if (/saat|sa/.test(tm[2])) mins *= 60;
      const act = /kapat/.test(tm[3]) ? 'off' : 'hib';
      await cmd(id, { t: 'timer', min: mins, act });
      return setVoiceStatus('⏱️ ' + mins + ' dk sonra ' + (act === 'off' ? 'kapatılacak.' : 'uyutulacak.'));
    }

    /* 4) Ekran goruntusu */
    if (/ekran görüntüsü|ekran foto|screenshot|foto çek/.test(t)) {
      if (need16()) return;
      setVoiceStatus('📸 HD ekran görüntüsü alınıyor…');
      closeM('mVoice');
      return takeSnap(id);
    }

    /* 5) Sesli oku / bilgisayara mesaj gonder */
    const sayM = text.match(/^(?:bilgisayara\s+)?(?:söyle|sesli oku|mesaj gönder|ekrana yaz)[:\s]+(.+)$/i);
    if (sayM) {
      if (need16()) return;
      await cmd(id, { t: 'say', text: sayM[1].trim(), speak: /söyle|sesli/.test(t) });
      return setVoiceStatus('💬 Bilgisayara gönderildi: “' + sayM[1].trim() + '”');
    }

    /* 6) Tam ses yuzdesi */
    const volM = t.match(/ses\S*\s*%?(\d{1,3})/) || t.match(/%?(\d{1,3})\s*ses/);
    if (volM) {
      if (need16()) return;
      const v = Math.max(0, Math.min(100, parseInt(volM[1], 10)));
      await cmd(id, { t: 'pow', a: 'vol', v });
      return setVoiceStatus('🔊 Ses %' + v + ' yapıldı.');
    }
    if (/ses\S*\s*(kapat|sustur|kes)|sessize al|sessiz yap/.test(t)) {
      await cmd(id, { t: 'pow', a: 'mute' });
      return setVoiceStatus('🔇 Ses kapatıldı / açıldı.');
    }
    if (/ses\S*\s*(aç|artır|arttır|yükselt|çoğalt)/.test(t)) {
      await cmd(id, { t: 'pow', a: 'volup' });
      return setVoiceStatus('🔊 Ses artırıldı.');
    }
    if (/ses\S*\s*(kıs|azalt|düşür)/.test(t)) {
      await cmd(id, { t: 'pow', a: 'voldown' });
      return setVoiceStatus('🔉 Ses kısıldı.');
    }

    /* 7) Parlaklik */
    const brM = t.match(/parlakl\S*\s*%?(\d{1,3})/);
    if (brM) {
      const v = Math.max(0, Math.min(100, parseInt(brM[1], 10)));
      await cmd(id, { t: 'pow', a: 'bright', v });
      return setVoiceStatus('☀️ Parlaklık %' + v + ' yapıldı.');
    }

    /* 8) Ekran / Guc / Masaustu */
    if (/ekranı kapat|monitörü kapat|ekranı karart/.test(t)) {
      if (need16()) return;
      await cmd(id, { t: 'pow', a: 'screenoff' });
      return setVoiceStatus('🌙 Monitör kapatıldı (PC çalışmaya devam eder).');
    }
    if (/kilitle/.test(t)) {
      await cmd(id, { t: 'pow', a: 'lock' });
      return setVoiceStatus('🔒 Bilgisayar kilitlendi.');
    }
    if (/masaüstü|pencereleri indir/.test(t)) {
      await cmd(id, { t: 'k', key: 'WIND' });
      return setVoiceStatus('🖥️ Masaüstü gösterildi.');
    }
    if (/^(?:bilgisayarı\s*)?(?:uyut|hazırda beklet)$/.test(t)) {
      await cmd(id, { t: 'hib' });
      return setVoiceStatus('🌙 Bilgisayar hazırda bekletiliyor…');
    }
    if (/yeniden başlat/.test(t)) {
      if (!confirm('Bilgisayar yeniden başlatılsın mı?')) return;
      await cmd(id, { t: 'pow', a: 'restart' });
      return setVoiceStatus('🔄 Bilgisayar yeniden başlatılıyor…');
    }

    /* 9) Medya kontrol */
    if (/^(?:müziği\s*|videoyu\s*)?(?:durdur|oynat|devam et|duraklat|başlat)$/.test(t)) {
      await cmd(id, { t: 'pow', a: 'play' });
      return setVoiceStatus('⏯️ Oynat / Duraklat gönderildi.');
    }
    if (/sonraki|şarkıyı geç|ileri geç|sıradaki/.test(t)) {
      await cmd(id, { t: 'pow', a: 'next' });
      return setVoiceStatus('⏭️ Sonraki parçaya geçildi.');
    }
    if (/önceki|geri dön|önceki şarkı/.test(t)) {
      await cmd(id, { t: 'pow', a: 'prev' });
      return setVoiceStatus('⏮️ Önceki parçaya dönüldü.');
    }

    /* 10) Direkt URL ac */
    const urlM = text.match(/(https?:\/\/\S+)/i);
    if (urlM) {
      if (need16()) return;
      await cmd(id, { t: 'open', url: urlM[1] });
      return setVoiceStatus('🌐 Link bilgisayarda açıldı.');
    }

    /* 11) YouTube aramasi */
    const ytM = t.match(/^youtube(?:'da|’da|da|\s+üzerinde)?\s+(.+?)(?:\s+(?:aç|ara|çal|oynat|izle))?$/);
    if (ytM && ytM[1] && !/^(?:aç|kapat)$/.test(ytM[1])) {
      if (need16()) return;
      const q = ytM[1].trim();
      await cmd(id, { t: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q) });
      return setVoiceStatus('▶️ YouTube araması açıldı: ' + q);
    }

    /* 12) Google aramasi */
    const gM = t.match(/^google(?:'da|’da|da)?\s+(.+?)(?:\s+(?:ara|arat|aç))?$/) || t.match(/^(.+?)\s+(?:ara|arat)$/);
    if (gM) {
      if (need16()) return;
      const q = (gM[1] || gM[2] || '').trim();
      if (q && q !== 'google') {
        await cmd(id, { t: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(q) });
        return setVoiceStatus('🔍 Google’da arandı: ' + q);
      }
    }

    /* 13) Uygulama kapat */
    const killM = t.match(/^(.+?)\s+kapat$/);
    if (killM) {
      if (need16()) return;
      const app = cleanTrSuffix(killM[1]);
      if (app && app !== 'bilgisayarı' && app !== 'bilgisayar') {
        await cmd(id, { t: 'killName', name: app });
        return setVoiceStatus('✖️ Kapatma isteği gönderildi: ' + app);
      }
    }

    /* 14) Site veya Uygulama ac */
    const openM = t.match(/^(.+?)\s+aç$/);
    if (openM) {
      if (need16()) return;
      const name = cleanTrSuffix(openM[1]);
      if (SITES[name]) {
        await cmd(id, { t: 'open', url: SITES[name] });
        return setVoiceStatus('🌐 Açıldı: ' + name);
      }
      await cmd(id, { t: 'launchName', name });
      return setVoiceStatus('🚀 Uygulama açılıyor: ' + name);
    }

    setVoiceStatus('Anlayamadım. Örn: "YouTube\'da lofi aç", "Sesi 40 yap", "Bekçi modunu aç".', true);
  }

  function stopMic(){
    listening = false;
    $('vMicBtn').classList.remove('rec');
    if (recog) { try { recog.stop(); } catch(e){} }
  }

  function toggleMic(){
    if (listening) { stopMic(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setVoiceStatus('Bu tarayıcı doğrudan mikrofon tanımayı desteklemiyor; klavyenin 🎤 dikte tuşunu veya metin kutusunu kullanabilirsin.', true);
      $('vCmdIn').focus();
      return;
    }
    try {
      recog = new SR();
      recog.lang = 'tr-TR';
      recog.interimResults = true;
      recog.maxAlternatives = 1;
      listening = true;
      $('vMicBtn').classList.add('rec');
      $('vSayBox').textContent = 'Dinliyorum… Türkçe konuş';
      setVoiceStatus('');
      let finalTxt = '';
      recog.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const tr = e.results[i][0].transcript;
          if (e.results[i].isFinal) finalTxt += tr; else interim += tr;
        }
        $('vSayBox').textContent = (finalTxt || interim) || 'Dinliyorum…';
      };
      recog.onerror = e => {
        stopMic();
        setVoiceStatus(e.error === 'not-allowed' ? 'Mikrofon izni verilmedi.' : 'Ses algılanamadı (' + e.error + '). Aşağıdan yazarak da deneyebilirsin.', true);
      };
      recog.onend = () => {
        stopMic();
        if (finalTxt.trim()) runVoiceCommand(finalTxt.trim());
      };
      recog.start();
    } catch(err) {
      stopMic();
      setVoiceStatus('Mikrofon başlatılamadı; klavye diktesini veya metin kutusunu kullanabilirsin.', true);
    }
  }

  function openVoice(id){
    vVoiceDev = id;
    $('vTitle').textContent = ((infoData[id] && infoData[id].name) || id) + ' · Sesli Komut';
    $('vSamples').innerHTML = SAMPLES.map((s, i) => '<button class="sm" data-vs="' + i + '">' + esc(s) + '</button>').join('');
    $('vSayBox').textContent = 'Mikrofona basıp Türkçe konuş ya da aşağıya yaz…';
    setVoiceStatus('');
    showM('mVoice');
  }
  $('vMicBtn').onclick = toggleMic;
  $('vCmdGo').onclick = () => { const v = $('vCmdIn').value.trim(); if (v) { $('vCmdIn').value = ''; runVoiceCommand(v); } };
  $('vCmdIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('vCmdGo').click(); } });
  $('vSamples').addEventListener('click', e => { const b = e.target.closest('button[data-vs]'); if (b) runVoiceCommand(SAMPLES[+b.dataset.vs]); });
})();
