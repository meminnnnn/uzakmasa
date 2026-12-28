/* meminPC v28 eklentileri: Bekci Modu, Gelismis Turkce Sesli Komut, Foto Isinlayici, Tam Ekran Full HD, Firebase Uyandirma */
'use strict';
(function(){
  if (window.__umExtras) return;
  window.__umExtras = true;
  let gDev = null, gLastImg = '';

  /* Yeni ikonlar */
  I.shield = '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>';
  I.mic = '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3M8 22h8"/>';
  I.cam = '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>';

  /* 3x3 simetrik buton izgara: Bekci, Sesli Komut, Foto Isinla */
  if (typeof TILES !== 'undefined' && !TILES.some(t => t[0] === 'guard')) {
    TILES.push(['guard', 'shield', 'Bekçi', 350]);
    TILES.push(['voice', 'mic', 'Sesli Komut', 285]);
    TILES.push(['beam', 'cam', 'Foto Işınla', 195]);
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
  .mic-wrap{display:flex;flex-direction:column;align-items:center;gap:12px;padding:10px 0 6px}
  #vMicBtn{width:88px;height:88px;border-radius:50%;border:0;background:linear-gradient(135deg,#7c5cff,#c04bff 65%,#ff6ad5);color:#fff;box-shadow:0 12px 32px -8px rgba(160,80,255,.85);transition:transform .15s;touch-action:manipulation}
  #vMicBtn svg{width:34px;height:34px}
  #vMicBtn.rec{background:linear-gradient(135deg,#ff4d6a,#ff6ad5);animation:gPulse 1.1s infinite;transform:scale(1.06)}
  #vSayBox{width:100%;min-height:48px;padding:11px 14px;border-radius:14px;background:rgba(0,0,0,.38);border:1px solid rgba(255,255,255,.09);font-size:14px;text-align:center;color:#e6e6f5;line-height:1.45}
  #vResBox{width:100%;font-size:13px;text-align:center;min-height:20px;color:#5fe39b;line-height:1.5}
  #vResBox.err{color:#ff8a9a}
  .vq{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .vq button{font-size:12px;padding:6px 10px;border-radius:99px}
  .vrow{display:flex;gap:8px;margin-top:10px}.vrow input{flex:1}
  .bgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 6px}
  .bgrid button{flex-direction:column;gap:6px;padding:18px 10px;border-radius:18px;font-size:14px;font-weight:600}
  .bgrid button svg{width:26px;height:26px}
  #bStat{min-height:22px;font-size:13px;text-align:center;margin:8px 0 4px;color:#5fe39b}
  #bStat.err{color:#ff8a9a}
  /* Tam ekran Full HD goruntuleyici + 90 derece yan ekran modu */
  #viewer.full #vimg{width:100%;height:100%;object-fit:contain}
  #viewer.vrot #vwrap{position:fixed!important;top:50%!important;left:50%!important;width:100vh!important;width:100dvh!important;height:100vw!important;inset:auto!important;transform:translate(-50%,-50%) rotate(90deg);transform-origin:center center}
  #viewer.vrot .rip{display:none}
  #vHdBtn.on,#vRotBtn.on{background:rgba(124,92,255,.35);border-color:rgba(160,120,255,.8);color:#fff}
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
    <div class="shead"><h2 id="vTitle">Sesli Komut</h2><button class="sm" id="vResetMic" title="iPhone mikrofonu takılırsa sıfırla">🔄 Sıfırla</button></div>
    <div class="mic-wrap">
      <button id="vMicBtn" aria-label="Konuş">${ic('mic')}</button>
      <div id="vSayBox">Mikrofona basıp uzun veya kısa Türkçe konuş…</div>
      <div id="vResBox"></div>
    </div>
    <div class="vrow">
      <input type="text" id="vCmdIn" placeholder="Örn: sesi 40 yap ve youtube'da lofi aç, 30 dk sonra uyut" autocomplete="off">
      <button class="pri" id="vCmdGo">Gönder</button>
    </div>
    <div class="sub" style="margin-top:10px">Hızlı örnekler (dokunup dene):</div>
    <div class="vq" id="vSamples"></div>
    <div class="btns"><button id="vCloseBtn">Kapat</button></div>
  </div>`;
  document.body.appendChild(mVoice);

  const mSnap = document.createElement('div');
  mSnap.className = 'modal'; mSnap.id = 'mSnap';
  mSnap.innerHTML = `<div class="sheet">
    <div class="shead"><h2 id="sTitle">Foto Işınla</h2><button class="sm" id="sAgain" style="display:none">Yeniden çek</button></div>
    <div class="seg"><button id="bTabSend" class="on">📱→💻 PC'ye Işınla</button><button id="bTabSnap">💻→📱 PC Ekranı</button></div>
    <div id="bPaneSend">
      <div class="sub">Telefon kamerasıyla belge/foto çek veya galeriden seç — anında PC panosuna ışınlanır (istersen direkt yapıştırır).</div>
      <div class="bgrid">
        <button class="pri" id="bCamBtn">${ic('cam')}Kamerayla Çek</button>
        <button id="bGalBtn">${ic('folder')}Galeriden Seç</button>
      </div>
      <label class="gopt"><span>PC'de otomatik yapıştır (Ctrl+V)</span><input type="checkbox" id="bPaste" checked></label>
      <label class="gopt"><span>İndirilenler\\UzakMasa klasörüne de kaydet</span><input type="checkbox" id="bSave"></label>
      <div id="bStat"></div>
      <div id="bPrev" style="display:none"><div class="gshot"><img id="bImg" alt="Işınlanan foto"><div class="cap"><span id="bCapL"></span><span id="bCapR"></span></div></div></div>
    </div>
    <div id="bPaneSnap" style="display:none">
      <div id="sBody" class="note">PC'den tam çözünürlüklü ekran görüntüsü almak için "Yeniden çek"e bas.</div>
    </div>
    <div class="btns"><button class="pri" id="sSave" style="display:none">Telefona indir</button><button onclick="closeM('mSnap')">Kapat</button></div>
    <input type="file" id="bCamIn" accept="image/*" capture="environment" style="display:none">
    <input type="file" id="bGalIn" accept="image/*" style="display:none">
  </div>`;
  document.body.appendChild(mSnap);

  [mGuard, mSnap].forEach(m => m.addEventListener('click', e => { if (e.target === m) m.classList.remove('show'); }));
  mVoice.addEventListener('click', e => { if (e.target === mVoice) { abortMic(); closeM('mVoice'); } });
  $('vCloseBtn').onclick = () => { abortMic(); closeM('mVoice'); };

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
    else if (a === 'beam' || a === 'snap') openBeam(id);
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

  /* ==================== FOTO ISINLA (KAMERA -> PC PANO) + HD EKRAN FOTO ==================== */
  let sDev = null, sLastImg = '', bBusy = false;
  try {
    const bp = JSON.parse(localStorage.getItem('um-beam-pref') || '{}');
    if (typeof bp.paste === 'boolean') $('bPaste').checked = bp.paste;
    if (typeof bp.save === 'boolean') $('bSave').checked = bp.save;
  } catch(e){}
  function saveBeamPref(){
    try { localStorage.setItem('um-beam-pref', JSON.stringify({ paste: $('bPaste').checked, save: $('bSave').checked })); } catch(e){}
  }
  $('bPaste').onchange = saveBeamPref;
  $('bSave').onchange = saveBeamPref;

  function setBeamTab(tab){
    const isSend = tab === 'send';
    $('bTabSend').classList.toggle('on', isSend);
    $('bTabSnap').classList.toggle('on', !isSend);
    $('bPaneSend').style.display = isSend ? '' : 'none';
    $('bPaneSnap').style.display = isSend ? 'none' : '';
    $('sAgain').style.display = isSend ? 'none' : '';
    $('sSave').style.display = (!isSend && sLastImg) ? '' : 'none';
  }
  $('bTabSend').onclick = () => setBeamTab('send');
  $('bTabSnap').onclick = () => { setBeamTab('snap'); if (sDev && !sLastImg) takeSnap(sDev); };

  function openBeam(id){
    sDev = id; sLastImg = '';
    $('sTitle').textContent = ((infoData[id] && infoData[id].name) || id) + ' · Foto Işınla';
    $('bStat').textContent = ''; $('bStat').className = '';
    setBeamTab('send');
    showM('mSnap');
  }

  function fileToJpeg(file, maxSide, quality){
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        try {
          let w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
          const sc = Math.min(1, maxSide / Math.max(w, h));
          w = Math.max(1, Math.round(w * sc)); h = Math.max(1, Math.round(h * sc));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
          ctx.drawImage(im, 0, 0, w, h);
          const dataUrl = cv.toDataURL('image/jpeg', quality);
          URL.revokeObjectURL(url);
          resolve({ dataUrl, b64: dataUrl.split(',')[1], w, h });
        } catch(err) { URL.revokeObjectURL(url); reject(err); }
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Görsel okunamadı')); };
      im.src = url;
    });
  }

  async function handleBeamFile(file){
    if (!file || !sDev || bBusy) return;
    const id = sDev, d = infoData[id] || {};
    if ((d.ver || 0) < 17) {
      $('bStat').className = 'err';
      $('bStat').textContent = 'Bu özellik için PC ajanının v17 olması gerekir (güncelleniyor…).';
      return;
    }
    bBusy = true;
    $('bCamBtn').disabled = true; $('bGalBtn').disabled = true;
    $('bStat').className = '';
    $('bStat').textContent = '⚡ Fotoğraf hazırlanıyor…';
    const fid = 'bm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const node = P('box', id) + '/in/' + fid;
    try {
      const jpg = await fileToJpeg(file, 1920, 0.88);
      $('bImg').src = jpg.dataUrl;
      $('bCapL').textContent = jpg.w + '×' + jpg.h;
      $('bCapR').textContent = Math.round(jpg.b64.length * 0.75 / 1024) + ' KB';
      $('bPrev').style.display = '';
      $('bStat').textContent = '⚡ Bilgisayara ışınlanıyor…';
      await dbPut(node + '/b64', jpg.b64);
      const r = rid(), paste = $('bPaste').checked, save = $('bSave').checked;
      await cmd(id, { t: 'beam', id: fid, rid: r, paste, save });
      const res = await waitRes(id, r, 20);
      if (!res) {
        $('bStat').className = 'err';
        $('bStat').textContent = 'Bilgisayar yanıt vermedi (çevrimiçi mi?).';
        dbDel(node);
      } else if (res.err) {
        $('bStat').className = 'err';
        $('bStat').textContent = 'Hata: ' + res.err;
      } else {
        $('bStat').className = '';
        $('bStat').textContent = (paste ? '✅ Bilgisayara ışınlandı ve yapıştırıldı!' : '✅ PC panosuna kopyalandı (Ctrl+V hazır)!') + (res.saved ? ' (' + res.saved + ')' : '');
        toast(paste ? 'PC’ye yapıştırıldı!' : 'PC panosuna kopyalandı!', 2500);
      }
    } catch(err) {
      $('bStat').className = 'err';
      $('bStat').textContent = 'Gönderilemedi: ' + (err && err.message || err);
      dbDel(node);
    } finally {
      bBusy = false;
      $('bCamBtn').disabled = false; $('bGalBtn').disabled = false;
    }
  }

  $('bCamBtn').onclick = () => { $('bCamIn').value = ''; $('bCamIn').click(); };
  $('bGalBtn').onclick = () => { $('bGalIn').value = ''; $('bGalIn').click(); };
  $('bCamIn').onchange = e => { if (e.target.files && e.target.files[0]) handleBeamFile(e.target.files[0]); };
  $('bGalIn').onchange = e => { if (e.target.files && e.target.files[0]) handleBeamFile(e.target.files[0]); };

  async function takeSnap(id){
    sDev = id; sLastImg = '';
    $('sTitle').textContent = ((infoData[id] && infoData[id].name) || id) + ' · Foto Işınla';
    setBeamTab('snap');
    $('sBody').innerHTML = '<div class="note">HD ekran görüntüsü alınıyor…</div>';
    $('sSave').style.display = 'none';
    showM('mSnap');
    const r = rid();
    await cmd(id, { t: 'snap', rid: r });
    const res = await waitRes(id, r, 25);
    if (!res) { $('sBody').innerHTML = '<div class="warn">Bilgisayar yanıt vermedi (ajan v16+ mı?).</div>'; return; }
    if (res.err) { $('sBody').innerHTML = '<div class="warn">' + esc(res.err) + '</div>'; return; }
    sLastImg = res.img;
    $('sBody').innerHTML = '<div class="gshot"><img src="' + res.img + '" alt="Ekran"><div class="cap"><span>' + (res.w || '') + '×' + (res.h || '') + '</span><span>HD JPEG</span></div></div>';
    $('sSave').style.display = '';
  }
  $('sAgain').onclick = () => { if (sDev) takeSnap(sDev); };
  $('sSave').onclick = () => {
    if (!sLastImg) return;
    const a = document.createElement('a'); a.href = sLastImg; a.download = 'meminpc-ekran-' + Date.now() + '.jpg';
    document.body.appendChild(a); a.click(); a.remove();
  };

  /* ==================== GELISMIS TURKCE SESLI KOMUT ==================== */
  const SAMPLES = [
    "Sesi 40 yap ve YouTube'da lofi aç",
    "Parlaklığı 60 yapıp 30 dk sonra uyut",
    "Bekçi modunu aç",
    "Ekranı kapat",
    "Ekran görüntüsü al",
    "Panik modu",
    "Bilgisayara söyle birazdan geliyorum"
  ];
  const SITES = {
    'youtube': 'https://www.youtube.com',
    'yutup': 'https://www.youtube.com',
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
    'x': 'https://x.com',
    'kick': 'https://kick.com'
  };

  let vVoiceDev = null, recog = null, listening = false, micWatch = null, micHeard = '', micStartedAt = 0, micHandled = false;

  function setVoiceStatus(msg, isErr){
    const el = $('vResBox');
    el.textContent = msg || '';
    el.className = isErr ? 'err' : '';
  }

  /* Turkce konusma sayilarini rakama cevir */
  function normalizeTrNums(s){
    let r = s
      .replace(/\byarım\s+saat\b/g, '30 dakika')
      .replace(/\bçeyrek\s+saat\b/g, '15 dakika')
      .replace(/\bbir\s+buçuk\s+saat\b/g, '90 dakika')
      .replace(/\biki\s+buçuk\s+saat\b/g, '150 dakika');
    const tens = { 'on':10,'yirmi':20,'otuz':30,'kırk':40,'elli':50,'altmış':60,'yetmiş':70,'seksen':80,'doksan':90 };
    const ones = { 'sıfır':0,'bir':1,'iki':2,'üç':3,'dört':4,'beş':5,'altı':6,'yedi':7,'sekiz':8,'dokuz':9 };
    /* "yirmi beş" gibi bilesik sayilar */
    r = r.replace(/\b(on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan)\s+(bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz)\b/g,
      (_, a, b) => String(tens[a] + ones[b]));
    r = r.replace(/\byüz\b/g, '100');
    Object.keys(tens).forEach(k => { r = r.replace(new RegExp('\\b' + k + '\\b', 'g'), String(tens[k])); });
    Object.keys(ones).forEach(k => { r = r.replace(new RegExp('\\b' + k + '\\b', 'g'), String(ones[k])); });
    return r;
  }

  /* Kibarlik / konusma dolgu sozcuklerini temizle */
  function stripFillers(s){
    return s
      .replace(/^(?:hey\s+)?(?:memin\s*pc|bilgisayar(?:ım)?|kanka|kardeşim|lütfen|acaba|bana|şimdi|hemen|bir\s+de|şöyle|şey)\s+/gi, '')
      .replace(/\b(?:lütfen|acaba|rica\s+etsem|olur\s+mu|tamam\s+mı)\b/gi, '')
      .replace(/\b(?:yapar\s*mısın|yapabilir\s*misin|yapıver|yap\s+lütfen)\b/gi, 'yap')
      .replace(/\b(?:açar\s*mısın|açabilir\s*misin|açıver)\b/gi, 'aç')
      .replace(/\b(?:kapatır\s*mısın|kapatabilir\s*misin|kapatıver)\b/gi, 'kapat')
      .replace(/\b(?:kısar\s*mısın|kısabilir\s*misin)\b/gi, 'kıs')
      .replace(/\b(?:artırır\s*mısın|arttırır\s*mısın|yükseltir\s*misin)\b/gi, 'artır')
      .replace(/\b(?:uyutur\s*musun|uyutabilir\s*misin)\b/gi, 'uyut')
      .replace(/\b(?:kilitler\s*misin|kilitleyebilir\s*misin)\b/gi, 'kilitle')
      .replace(/\b(?:alarak|alır\s*mısın|alabilir\s*misin|çeker\s*misin|çekebilir\s*misin)\b/gi, 'al')
      .replace(/\b(?:arar\s*mısın|aratır\s*mısın|bakabilir\s*misin|bakar\s*mısın)\b/gi, 'ara')
      .replace(/\b(?:durdurur\s*musun|duraklatır\s*mısın)\b/gi, 'durdur')
      .replace(/\b(?:oynatır\s*mısın|başlatır\s*mısın|çalar\s*mısın)\b/gi, 'oynat')
      .replace(/\b(?:gösterir\s*misin|indirir\s*misin)\b/gi, 'göster')
      .replace(/[?!]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanTrSuffix(s){
    return s
      .replace(/['’](?:da|de|ta|te|yi|yı|yu|yü|i|ı|u|ü|ni|nı|nu|nü|a|e|ya|ye)$/i, '')
      .replace(/\b(?:uygulamasını|uygulamasini|programını|programini|tarayıcısını|tarayicisini|sitesini|sayfasını)\b/gi, '')
      .trim();
  }

  /* Uzun birlesik cumleyi birden cok alt komuta bol */
  function splitClauses(raw){
    const low = raw.toLocaleLowerCase('tr').trim();
    /* "bilgisayara söyle ..." mesaji bolunmesin */
    if (/^(?:bilgisayara\s+)?(?:söyle|sesli oku|mesaj gönder|ekrana yaz)\b/.test(low)) return [raw];
    /* URL varsa bolme */
    if (/https?:\/\/\S+/i.test(raw) && raw.trim().split(/\s+/).length <= 3) return [raw];

    let s = raw
      .replace(/\b(yapıp|açıp|kapatıp|kısıp|artırıp|arttırıp|kilitleyip|alıp|çekip|durdurup|başlatıp|indirip)\b/gi, m => {
        const stem = m.toLocaleLowerCase('tr')
          .replace(/yapıp$/, 'yap').replace(/açıp$/, 'aç').replace(/kapatıp$/, 'kapat')
          .replace(/kısıp$/, 'kıs').replace(/artt?ırıp$/, 'artır').replace(/kilitleyip$/, 'kilitle')
          .replace(/alıp$/, 'al').replace(/çekip$/, 'çek').replace(/durdurup$/, 'durdur')
          .replace(/başlatıp$/, 'başlat').replace(/indirip$/, 'indir');
        return stem + ' || ';
      })
      .replace(/\s*(?:,|;|\.\s+|\bve\b|\bsonra\s+da\b|\bdaha\s+sonra\b|\bardından\b|\bhemen\s+ardından\b|\bbir\s+de\b|\bayrıca\b|\büstüne\b)\s*/gi, ' || ');
    /* "sonra" zamanlayicida ("30 dakika sonra uyut") kullanilir; sayi+birimden gelmiyorsa bol (lookbehind olmadan Safari uyumlu) */
    s = s.replace(/(\S+)\s+\bsonra\b\s+/gi, (m, prev) => /^(?:dakika|dk|saat|sa|saniye|sn)$/i.test(prev) ? m : prev + ' || ');
    return s.split('||').map(x => x.trim()).filter(Boolean);
  }

  async function execClause(rawClause, id, d){
    const orig = rawClause.trim();
    if (!orig) return null;
    const need16 = (d.ver || 0) < 16;
    let t = stripFillers(normalizeTrNums(orig.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim()));
    /* Bir kez daha bastaki dolgu kelimeleri sil (ic ice olanlar icin) */
    t = stripFillers(t);
    if (!t) return null;

    /* 1) Panik / Gizlilik */
    if (/panik|gizlilik|her ?şeyi gizle|acil gizle/.test(t)) {
      await cmd(id, { t: 'pow', a: 'mute' });
      await cmd(id, { t: 'k', key: 'WIND' });
      await cmd(id, { t: 'pow', a: 'lock' });
      return '🚨 Panik modu';
    }

    /* 2) Bekci modu */
    if (/bekçi|kurcalama|kimse dokunmasın|alarm/.test(t)) {
      if (need16) return { err: 'Bekçi için ajan v16 gerekir' };
      if (/kapat|durdur|iptal|bitir|devre dışı/.test(t)) {
        await cmd(id, { t: 'guard', on: false });
        return '🛡️ Bekçi kapatıldı';
      }
      await cmd(id, { t: 'guard', on: true, lock: $('gLock').checked, beep: $('gBeep').checked });
      return '🛡️ Bekçi aktif';
    }

    /* 3) Zamanlayici */
    if (/zamanlayıcı.*(iptal|kapat|durdur)|uykuyu iptal|kapatmayı iptal/.test(t)) {
      if (need16) return { err: 'Zamanlayıcı için v16 gerekir' };
      await cmd(id, { t: 'timer', act: 'cancel', min: 0 });
      return '⏱️ Zamanlayıcı iptal';
    }
    const tm = t.match(/(\d+)\s*(dakika|dk|saat|sa)\s*(?:sonra|içinde)\s*(?:bilgisayarı\s*)?(uyut|hazırda|kapat)/);
    if (tm) {
      if (need16) return { err: 'Zamanlayıcı için v16 gerekir' };
      let mins = parseInt(tm[1], 10);
      if (/saat|sa/.test(tm[2])) mins *= 60;
      const act = /kapat/.test(tm[3]) ? 'off' : 'hib';
      await cmd(id, { t: 'timer', min: mins, act });
      return '⏱️ ' + mins + ' dk sonra ' + (act === 'off' ? 'kapanacak' : 'uyuyacak');
    }

    /* 4) Ekran goruntusu */
    if (/ekran görüntüsü|ekran foto|screenshot|ekranı çek|fotoğrafını çek/.test(t)) {
      if (need16) return { err: 'HD Foto için v16 gerekir' };
      setTimeout(() => { closeM('mVoice'); takeSnap(id); }, 250);
      return '📸 HD ekran görüntüsü';
    }

    /* 5) Sesli oku / bilgisayara mesaj */
    const sayM = orig.match(/^(?:bilgisayara\s+)?(?:söyle|sesli oku|mesaj gönder|ekrana yaz)[:\s]+(.+)$/i);
    if (sayM) {
      if (need16) return { err: 'Sesli okuma için v16 gerekir' };
      await cmd(id, { t: 'say', text: sayM[1].trim(), speak: /söyle|sesli/i.test(orig) });
      return '💬 Okundu: “' + sayM[1].trim().slice(0, 32) + '”';
    }

    /* 6) Ses seviyesi */
    if (/ses\S*\s*(fulle|son ses|maksimum|en yüksek)/.test(t)) {
      if (!need16) { await cmd(id, { t: 'pow', a: 'vol', v: 100 }); return '🔊 Ses %100'; }
    }
    const volM = t.match(/ses\S*[^0-9]{0,18}%?(\d{1,3})/) || t.match(/(?:yüzde|%)\s*(\d{1,3})[^0-9]{0,10}ses/);
    if (volM) {
      if (need16) return { err: 'Tam ses ayarı için v16 gerekir' };
      const v = Math.max(0, Math.min(100, parseInt(volM[1], 10)));
      await cmd(id, { t: 'pow', a: 'vol', v });
      return '🔊 Ses %' + v;
    }
    if (/ses\S*\s*(kapat|sustur|kes|sıfırla)|sessize al|sessiz yap/.test(t)) {
      await cmd(id, { t: 'pow', a: 'mute' });
      return '🔇 Sessiz';
    }
    if (/ses\S*\s*(aç|artır|arttır|yükselt|çoğalt)/.test(t)) {
      await cmd(id, { t: 'pow', a: 'volup' });
      return '🔊 Ses artırıldı';
    }
    if (/ses\S*\s*(kıs|azalt|düşür|indir)/.test(t)) {
      await cmd(id, { t: 'pow', a: 'voldown' });
      return '🔉 Ses kısıldı';
    }

    /* 7) Parlaklik */
    if (/parlakl\S*\s*(fulle|en yüksek|maksimum)/.test(t)) {
      await cmd(id, { t: 'pow', a: 'bright', v: 100 });
      return '☀️ Parlaklık %100';
    }
    if (/parlakl\S*\s*(en düşük|minimum|kıs|azalt|düşür)/.test(t) && !/\d/.test(t)) {
      await cmd(id, { t: 'pow', a: 'bright', v: 25 });
      return '☀️ Parlaklık %25';
    }
    if (/parlakl\S*\s*(artır|arttır|yükselt|aç)/.test(t) && !/\d/.test(t)) {
      await cmd(id, { t: 'pow', a: 'bright', v: 85 });
      return '☀️ Parlaklık %85';
    }
    const brM = t.match(/parlakl\S*[^0-9]{0,18}%?(\d{1,3})/);
    if (brM) {
      const v = Math.max(0, Math.min(100, parseInt(brM[1], 10)));
      await cmd(id, { t: 'pow', a: 'bright', v });
      return '☀️ Parlaklık %' + v;
    }

    /* 8) Ekran / Guc / Masaustu */
    if (/ekranı kapat|monitörü kapat|ekranı karart/.test(t)) {
      if (need16) return { err: 'Ekran kapatma için v16 gerekir' };
      await cmd(id, { t: 'pow', a: 'screenoff' });
      return '🌙 Monitör kapatıldı';
    }
    if (/kilitle/.test(t)) {
      await cmd(id, { t: 'pow', a: 'lock' });
      return '🔒 Kilitlendi';
    }
    if (/masaüstü|pencereleri indir|her şeyi indir/.test(t)) {
      await cmd(id, { t: 'k', key: 'WIND' });
      return '🖥️ Masaüstü';
    }
    if (/(?:bilgisayarı\s*)?(?:uyut|hazırda beklet|uyku moduna al)/.test(t)) {
      await cmd(id, { t: 'hib' });
      return '🌙 Hazırda bekletiliyor';
    }
    if (/yeniden başlat/.test(t)) {
      if (!confirm('Bilgisayar yeniden başlatılsın mı?')) return 'İptal edildi';
      await cmd(id, { t: 'pow', a: 'restart' });
      return '🔄 Yeniden başlatılıyor';
    }

    /* 9) Medya */
    if (/(?:müziği|videoyu|şarkıyı)?\s*(?:durdur|oynat|devam et|duraklat)/.test(t) && !/youtube|spotify/.test(t)) {
      await cmd(id, { t: 'pow', a: 'play' });
      return '⏯️ Oynat/Duraklat';
    }
    if (/sonraki|şarkıyı geç|videoyu geç|sıradaki/.test(t)) {
      await cmd(id, { t: 'pow', a: 'next' });
      return '⏭️ Sonraki';
    }
    if (/önceki|önceki şarkı/.test(t)) {
      await cmd(id, { t: 'pow', a: 'prev' });
      return '⏮️ Önceki';
    }

    /* 10) Direkt URL */
    const urlM = orig.match(/(https?:\/\/\S+)/i);
    if (urlM) {
      if (need16) return { err: 'Link açmak için v16 gerekir' };
      await cmd(id, { t: 'open', url: urlM[1] });
      return '🌐 Link açıldı';
    }

    /* 11) YouTube aramasi (uzun cumle ici dahil) */
    const ytM = t.match(/(?:youtube|yutup)(?:'da|’da|da|'dan|’dan|dan|\s+üzerinde|\s+içinde)?\s+(.+?)(?:\s+(?:aç|ara|çal|oynat|izle|dinle|getir|bul))?$/);
    if (ytM && ytM[1] && !/^(?:aç|kapat|gir|git)$/.test(ytM[1].trim())) {
      if (need16) return { err: 'YouTube için v16 gerekir' };
      const q = ytM[1].replace(/\b(?:videosu|videoları|şarkısı|müziği|diye)\b/gi, '').trim() || ytM[1].trim();
      await cmd(id, { t: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q) });
      return '▶️ YouTube: ' + q;
    }

    /* 12) Google aramasi (uzun cumle ici dahil) */
    const gM = t.match(/(?:google|gugıl)(?:'da|’da|da|'dan|’dan|dan)?\s+(.+?)(?:\s+(?:ara|arat|aç|bak|bul))?$/)
            || t.match(/(.+?)\s+(?:ara|arat|nedir|ne demek|kaçta|hava durumu)$/);
    if (gM) {
      if (need16) return { err: 'Arama için v16 gerekir' };
      const q = (gM[1] || '').replace(/\b(?:diye|hakkında)\b/gi, '').trim();
      if (q && q !== 'google') {
        await cmd(id, { t: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(q) });
        return '🔍 Google: ' + q;
      }
    }

    /* 13) Uygulama kapat */
    const killM = t.match(/(.+?)\s+kapat$/);
    if (killM) {
      if (need16) return { err: 'Uygulama kapatma için v16 gerekir' };
      const app = cleanTrSuffix(killM[1]);
      if (app && !/^(bilgisayar|ekran|monitör|ses)/.test(app)) {
        await cmd(id, { t: 'killName', name: app });
        return '✖️ Kapatıldı: ' + app;
      }
    }

    /* 14) Site veya Uygulama ac */
    const openM = t.match(/(.+?)\s+(?:aç|gir|başlat|çalıştır)$/);
    if (openM) {
      if (need16) return { err: 'Açma komutu için v16 gerekir' };
      const name = cleanTrSuffix(openM[1]);
      if (SITES[name]) {
        await cmd(id, { t: 'open', url: SITES[name] });
        return '🌐 Açıldı: ' + name;
      }
      if (name) {
        await cmd(id, { t: 'launchName', name });
        return '🚀 Açılıyor: ' + name;
      }
    }

    /* 15) Uzun soru/arama niyeti varsa (en az 2 kelime) otomatik Google'da ara */
    if (t.split(' ').length >= 3 && !need16) {
      await cmd(id, { t: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(orig) });
      return '🔍 Google araması: ' + orig.slice(0, 36);
    }

    return null;
  }

  async function runVoiceCommand(raw){
    const text = String(raw || '').trim();
    if (!text || !vVoiceDev) return;
    $('vSayBox').textContent = '“' + text + '”';
    const id = vVoiceDev, d = infoData[id] || {};
    const clauses = splitClauses(text);
    const done = [], errs = [];
    for (let i = 0; i < clauses.length; i++) {
      const r = await execClause(clauses[i], id, d);
      if (r && r.err) errs.push(r.err);
      else if (r) done.push(r);
      if (clauses.length > 1 && i < clauses.length - 1) await sleep(220);
    }
    if (done.length) {
      setVoiceStatus((done.length > 1 ? done.length + ' komut: ' : '') + done.join(' · ') + (errs.length ? ' (Hata: ' + errs.join(', ') + ')' : ''), false);
    } else if (errs.length) {
      setVoiceStatus(errs.join(' · '), true);
    } else {
      setVoiceStatus('Anlaşılamadı. Örn: "Sesi 40 yap ve YouTube\'da lofi aç".', true);
    }
  }

  /* iOS WebKit kesin cozumu (v25):
     1) Tek continuous=true oturumunu KAPATMADAN acik tutar -> 1.8 sn sessizlikte yeni soylenen komutu calistirir,
        sonra ayni canli mikrofon oturumuyla 2., 3., 4. komutlari dinlemeye devam eder (Dynamic Island noktasi sonmez!).
     2) Kullanici mikrofonu tamamen durdurup sonradan iPhone'da tekrar basarsa (veya Sifirla'ya basarsa),
        iOS WebKit'in donanim ses kilidini %100 temizlemek icin sayfayi 0.4 sn icinde yenileyip Sesli Komut penceresini otomatik acar. */
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let micSilence = null, consumedFull = '', iosMicUsed = false;

  function clearMicTimers(){
    clearTimeout(micWatch); micWatch = null;
    clearTimeout(micSilence); micSilence = null;
  }

  function detachRecog(callStop){
    clearMicTimers();
    listening = false;
    $('vMicBtn').classList.remove('rec');
    if (recog) {
      const r = recog; recog = null;
      r.onstart = r.onaudiostart = r.onresult = r.onerror = r.onend = null;
      if (callStop) {
        try { r.stop(); } catch(e){ try { r.abort(); } catch(e2){} }
      }
    }
  }

  function abortMic(){
    detachRecog(true);
  }

  function reloadForFreshIOSMic(){
    if (vVoiceDev) {
      try { sessionStorage.setItem('um-reopen-voice', vVoiceDev); } catch(e){}
    }
    detachRecog(true);
    location.reload();
  }

  function dispatchPendingSpeech(keepOpen){
    clearTimeout(micSilence); micSilence = null;
    const full = micHeard.replace(/\s+/g, ' ').trim();
    let delta = full;
    if (consumedFull) {
      if (full.length <= consumedFull.length) delta = '';
      else if (full.toLocaleLowerCase('tr').startsWith(consumedFull.toLocaleLowerCase('tr'))) delta = full.slice(consumedFull.length).trim();
      else delta = full.slice(consumedFull.length).trim();
    }
    if (delta) {
      consumedFull = full;
      runVoiceCommand(delta);
      if (keepOpen && listening) {
        $('vSayBox').textContent = '🔴 Dinlemeye devam ediyorum… yeni komut söyle (durmak için bas)';
      }
    }
  }

  function startMicInstance(){
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setVoiceStatus('Bu tarayıcı mikrofon API’sini açmıyor; alttaki kutuya dokunup klavyenin 🎤 dikte tuşuyla konuşabilirsin.', true);
      $('vCmdIn').focus();
      return;
    }
    /* iPhone'da onceki oturum kapandiysa iOS WebKit 2. acilista ses donanimini kilitliyor -> 0.4 sn'de temiz oturumla yenile */
    if (isIOS && iosMicUsed) {
      $('vSayBox').textContent = 'Mikrofon tazeleniyor…';
      reloadForFreshIOSMic();
      return;
    }
    detachRecog(true);
    try {
      const r = new SR();
      recog = r;
      r.lang = 'tr-TR';
      r.interimResults = true;
      r.continuous = true;
      r.maxAlternatives = 1;
      listening = true;
      iosMicUsed = true;
      micHeard = '';
      consumedFull = '';
      micHandled = false;
      micStartedAt = Date.now();
      $('vMicBtn').classList.add('rec');
      $('vSayBox').textContent = 'Mikrofon açılıyor…';
      setVoiceStatus('');

      r.onstart = () => {
        if (recog !== r) return;
        $('vSayBox').textContent = '🔴 Dinliyorum… konuş, 2 sn durunca otomatik çalışır ve dinlemeye devam eder';
      };
      r.onresult = e => {
        if (recog !== r) return;
        let all = '';
        for (let i = 0; i < e.results.length; i++) {
          all += e.results[i][0].transcript + ' ';
        }
        micHeard = all.replace(/\s+/g, ' ').trim();
        let preview = micHeard;
        if (consumedFull && micHeard.length > consumedFull.length) preview = micHeard.slice(consumedFull.length).trim();
        else if (consumedFull && micHeard.length <= consumedFull.length) preview = '';
        if (preview) {
          $('vSayBox').textContent = '🎤 ' + preview;
          /* Son kelimeden 1.8 sn sessizlik gecince komutu calistir AMA mikrofonu KAPATMA (sonraki komutlari da dinlesin!) */
          clearTimeout(micSilence);
          micSilence = setTimeout(() => { if (listening && recog === r) dispatchPendingSpeech(true); }, 1800);
        }
      };
      r.onerror = e => {
        if (recog !== r) return;
        dispatchPendingSpeech(false);
        detachRecog(false);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setVoiceStatus('Mikrofon izni verilmedi. Ayarlardan izin ver veya alttaki kutuda klavye 🎤 diktesini kullan.', true);
        } else if (e.error === 'no-speech') {
          setVoiceStatus('Ses duyulmadı. Tekrar basabilirsin.', true);
        } else if (e.error !== 'aborted') {
          setVoiceStatus('Mikrofon kapandı (' + e.error + '). Tekrar basınca otomatik tazelenir.', true);
        }
      };
      r.onend = () => {
        if (recog !== r) return;
        dispatchPendingSpeech(false);
        detachRecog(false);
        $('vSayBox').textContent = 'Dinleme durdu. Yeni komut için mikrofona tekrar bas.';
      };
      /* 90 sn sonra pil korumasi icin durdur */
      micWatch = setTimeout(() => { if (listening && recog === r) { dispatchPendingSpeech(false); detachRecog(true); } }, 90000);
      r.start();
    } catch(err) {
      detachRecog(false);
      setVoiceStatus('Mikrofon başlatılamadı — "🔄 Sıfırla"ya basıp tekrar dene.', true);
    }
  }

  function toggleMic(){
    if (listening) {
      /* Kullanici durdurmak icin basti: bekleyen soz varsa calistir ve kapat */
      dispatchPendingSpeech(false);
      detachRecog(true);
      $('vSayBox').textContent = 'Dinleme durduruldu. Tekrar konuşmak için mikrofona bas.';
      return;
    }
    startMicInstance();
  }

  $('vResetMic').onclick = () => {
    reloadForFreshIOSMic();
  };

  function openVoice(id){
    detachRecog(true);
    vVoiceDev = id;
    $('vTitle').textContent = ((infoData[id] && infoData[id].name) || 'MEMIN') + ' · Sesli Komut';
    $('vSamples').innerHTML = SAMPLES.map((s, i) => '<button class="sm" data-vs="' + i + '">' + esc(s) + '</button>').join('');
    $('vSayBox').textContent = 'Mikrofona basıp uzun veya kısa Türkçe konuş…';
    setVoiceStatus('');
    showM('mVoice');
  }

  /* iOS mikrofon yenileme sonrasi Sesli Komut penceresini otomatik geri ac */
  try {
    const reopen = sessionStorage.getItem('um-reopen-voice');
    if (reopen) {
      sessionStorage.removeItem('um-reopen-voice');
      setTimeout(() => {
        openVoice(reopen);
        $('vSayBox').textContent = 'Mikrofon tazelendi! Şimdi mikrofona basıp konuşabilirsin.';
      }, 150);
    }
  } catch(e){}

  $('vMicBtn').onclick = toggleMic;
  $('vCmdGo').onclick = () => { const v = $('vCmdIn').value.trim(); if (v) { $('vCmdIn').value = ''; runVoiceCommand(v); } };
  $('vCmdIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('vCmdGo').click(); } });
  $('vSamples').addEventListener('click', e => { const b = e.target.closest('button[data-vs]'); if (b) runVoiceCommand(SAMPLES[+b.dataset.vs]); });

  /* ==================== TAM EKRAN FULL HD + 90° YAN EKRAN ==================== */
  let vHD = true, vRot = false;
  const vtop = $('vtop');
  if (vtop && !$('vHdBtn')) {
    const hdBtn = document.createElement('button');
    hdBtn.className = 'sm on'; hdBtn.id = 'vHdBtn'; hdBtn.textContent = 'HD';
    const rotBtn = document.createElement('button');
    rotBtn.className = 'sm'; rotBtn.id = 'vRotBtn'; rotBtn.textContent = '🔄 Yan';
    const statEl = $('vstat');
    vtop.insertBefore(hdBtn, statEl);
    vtop.insertBefore(rotBtn, statEl);

    function applyRot(on){
      vRot = !!on;
      $('viewer').classList.toggle('vrot', vRot);
      rotBtn.classList.toggle('on', vRot);
      rotBtn.textContent = vRot ? '🔄 Dikey' : '🔄 Yan';
      if (typeof resetZ === 'function') resetZ();
    }
    function applyHD(on){
      vHD = !!on;
      hdBtn.classList.toggle('on', vHD);
      hdBtn.textContent = vHD ? 'HD' : 'Hızlı';
      if (vDev) ping(vDev, (vHD || zs > 1.3) ? 'S' : 's');
    }

    tap(hdBtn, () => { applyHD(!vHD); toast(vHD ? 'Full HD (1080p) açık' : 'Hızlı mod (düşük veri)', 1600); });
    tap(rotBtn, () => { applyRot(!vRot); });

    /* 90 derece yan ekranda piksel hassasiyetinde dokunus koordinat esleme */
    const _origNorm = window.norm;
    window.norm = function(ev){
      if (!vRot) return _origNorm(ev);
      const img = $('vimg'), r = img.getBoundingClientRect();
      const nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
      const sc = Math.min(r.height / nw, r.width / nh);
      const vw = nh * sc, vh = nw * sc;
      const ox = r.left + (r.width - vw) / 2, oy = r.top + (r.height - vh) / 2;
      const x = (ev.clientY - oy) / vh;
      const y = 1 - (ev.clientX - ox) / vw;
      return (x < 0 || x > 1 || y < 0 || y > 1) ? null : { x: +x.toFixed(4), y: +y.toFixed(4) };
    };

    const _origOpenViewer = window.openViewer;
    window.openViewer = function(id){
      _origOpenViewer(id);
      /* Varsayilan olarak Full HD ('S') ve tam ekran ac */
      clearInterval(vBeat);
      ping(id, vHD ? 'S' : 's');
      vBeat = setInterval(() => ping(id, (vHD || zs > 1.3) ? 'S' : 's'), 3000);
      setFull(true);
      /* Dikey telefonda otomatik 90 derece tam ekran yan moduna gec */
      const isPortraitPhone = window.innerHeight > window.innerWidth && window.innerWidth < 700;
      applyRot(isPortraitPhone);
      applyHD(vHD);
    };

    const _origPing = window.ping;
    window.ping = function(id, kind){
      if (kind === 's' && vHD) kind = 'S';
      return _origPing(id, kind);
    };

    const _origCloseViewer = window.closeViewer;
    window.closeViewer = function(){
      applyRot(false);
      _origCloseViewer();
    };
    new MutationObserver(() => {
      if (!$('viewer').classList.contains('show') && vRot) applyRot(false);
    }).observe($('viewer'), { attributes: true, attributeFilter: ['class'] });

    /* Telefonu fiziksel olarak yan cevirince cift donmeyi engelle */
    window.addEventListener('resize', () => {
      if (!vDev) return;
      if (window.innerWidth > window.innerHeight && vRot) applyRot(false);
    });
  }

  /* ==================== GUVENILIR FIREBASE UYANDIRMA (v28) ==================== */
  window.wakeDevice = async function(id){
    try {
      await dbPut(P('q') + '/_wake', { ts: { '.sv': 'timestamp' }, id: id || '' });
      if (typeof defaultWake === 'function') {
        defaultWake().then(def => fetch('https://ntfy.sh/' + encodeURIComponent(def), { method: 'POST', body: 'ac' }).catch(() => {})).catch(() => {});
      }
      wakeAt[id] = Date.now();
      render();
      toast('Uyandırma sinyali gitti. Bilgisayar en fazla 20 dk içinde açılır.', 5000);
    } catch(e) {
      toast('Sinyal gönderilemedi (' + (e && e.message || 'bağlantı hatası') + ')', 4500);
    }
  };
})();
