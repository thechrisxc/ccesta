import { detectLocale, saveLocale, readSavedLocale, initTheme, getActiveTheme, searchAirports, initIabBanner, clearI18nPending, syncUrlLang, watchLocaleSync, isDlgOpen, openDlg, closeDlg, wireDialogs, STORAGE_OK, isBackForwardNav, syncCanonical } from './locale.mjs?v=18';
import { readTrack, distance } from './track.mjs?v=6';
import { EXTRA_CITIES, shortCity, placeDisplayCode, loadTransportSprites } from './globe-data.mjs?v=13';
import { LW, LH, decodeWorld, greatCircleKm, buildTimeline, renderGlobeFrame } from './globe-renderer.mjs?v=19';

const en = {
  pageTitle: 'CCESTA · Globe Travel Video',
  single: 'Single flight', recap: 'Flight recap', globe: 'Globe video', group: 'Travel tools',
  eyebrow: 'ANIMATED TRAVEL RECAP', heading: 'Globe Travel Video',
  intro: 'Turn your flights, buses, trains and road trips into a 9:16 animated globe video with a recap card.',
  title: 'End-card title', titleDefault: '2026 Recap',
  pace: 'Pace', paceFast: 'Fast', paceReg: 'Regular', paceSlow: 'Relaxed',
  quality: 'Quality', q720: '720p · Faster',
  vlang: 'Video text', vlangAuto: 'Follow page',
  theme: 'Style', themeDark: 'Obsidian Gold', themeLinen: 'Pearl Coast', themeNatural: 'Natural Earth',
  unit: 'Distance unit', unitKm: 'Kilometres (km)', unitMi: 'Miles (mi)',
  safeGuide: 'Show IG Reels safe-zone guide (preview only)',
  avatarTitle: 'Route avatar (optional)',
  avatarSample: 'Showing sample photo · follows your route',
  avatarCustom: 'Using your photo · stays on this device',
  avatarNone: 'Hidden · upload a photo to follow your route',
  avatarErr: 'Could not read that photo. Try a JPG or PNG under 15 MB.',
  avatarUpload: 'Upload', avatarRemove: 'Hide',
  sample: 'Load example', clear: 'Clear route',
  dockPreview: '↑ Preview', dockExport: 'Export video ↓', clearInput: 'Clear input',
  iabNotice: 'Using an in-app browser? If saving or downloading doesn’t start, tap the menu and open in Safari or Chrome.',
  dismissNotice: 'Dismiss notice',
  add: '+ Add leg', addReturn: '+ Return leg',
  sampleHint: 'Showing a 6-leg sample (Taipei → Europe). Edit or clear to build your own.',
  draftRestored: 'Restored your saved draft from this browser (re-import tracks or photos if needed).',
  draftSaveErr: 'Could not save draft in this browser (private mode or storage full). Your current session still works.',
  estimate: 'Distances are straight-line globe estimates unless you enter a custom distance or import GPX/KML. Draft saves automatically in this browser (tracks & custom photos stay on-device and are not stored in drafts).',
  preview: 'Live preview', play: 'Play preview', pause: 'Pause', seeEnd: 'End card',
  exportTitle: 'Export', exportVideo: 'Export video', exportAgain: 'Export again',
  cancel: 'Cancel export', share: 'Share / Save to Photos', download: 'Download video',
  saveCard: 'Save end-card PNG', openCardPng: 'Open end-card PNG', cardTitle: 'Your end-card PNG', downloadPng: 'Download PNG',
  pngHelp: 'On a phone, press and hold the image. On a computer, right-click to save it.', close: 'Close',
  exportNote: 'Silent MP4 (H.264) when supported, otherwise WebM · 720p is faster on phones. Your routes and photos stay on your device.',
  leg: 'Leg', from: 'From', to: 'To', search: 'City, airport or code',
  mode: 'Transport', operator: 'Airline / operator (optional)', operatorPh: 'e.g. EVA Air, FlixBus',
  mFlight: 'Flight', mBus: 'Bus', mTrain: 'Train', mCar: 'Car / Drive', mFerry: 'Ferry',
  swap: 'Swap stops', remove: 'Remove leg', moveUp: 'Move leg up', moveDown: 'Move leg down', more: 'Custom distance & GPX/KML',
  customKm: 'Custom distance (km, optional)', customKmMi: 'Custom distance (km, optional · auto-converted to mi)', customKmPh: 'Leave blank for estimate',
  pickFile: 'Import GPX / KML', delTrack: 'Remove track', trackBadge: 'Track',
  trackHelp: 'Optional GPX or KML (max 8 MB). Files stay on your device.',
  trackWaiting: 'Choose both places before importing.',
  trackReading: 'Reading track…',
  trackOk: 'Imported track is in use.',
  trackBad: 'Could not import. Check stop order and file format (max 8 MB).',
  trackMultiSeg: 'This GPX/KML contains multiple disconnected segments. Export a single continuous track for globe animation.',
  noMatch: 'No matching place. Try a city or airport code.',
  suggestions: n => `${n} ${n === 1 ? 'suggestion' : 'suggestions'}. Press Down Arrow to browse.`,
  loading: 'Loading globe & places…',
  loadErr: 'Could not load the globe. Reload to try again.',
  empty: 'Choose a departure and arrival place to preview.',
  miss: 'Select both places from the search results for every leg.',
  dup: 'Departure and arrival must be different places.',
  badKm: 'Custom distance must be between 1 and 99,999 km.',
  renderingMp4: 'Rendering MP4… keep this tab open.',
  renderingWebm: 'Rendering WebM… keep this tab open.',
  recordingLive: 'Recording video… keep this tab open.',
  cancelled: 'Export cancelled.',
  interrupted: 'Export stopped because the page went to the background. Keep this tab open and try again.',
  done: (fmt, sz) => `Done · ${fmt} (${sz}). Ready to save.`,
  doneOtherLang: 'Page language changed during export. Your ready video above uses the previous language — export again to update.',
  cardSaved: 'End-card PNG downloaded (1080 × 1920).',
  cardErr: 'Could not create the end-card PNG. Please try again.',
  unsupported: 'This browser cannot export video. Try the latest Safari or Chrome.',
  exportErr: 'Export failed. Try 720p or fewer legs.',
  meta: (legs, ccs, dist, unit) => `${legs} ${legs === 1 ? 'leg' : 'legs'} · ${ccs} ${ccs === 1 ? 'region' : 'regions'} · ${dist} ${unit}`,
  sampleConfirm: 'Load the 6-leg example and replace your current route?',
  clearConfirm: 'Remove all legs and start over?',
  keep: 'Keep my route',
  footer: 'More tutorials, free travel guides and photography tips.',
  visit: 'Visit my website',
  disclaimer: 'Map visuals and distances are for storytelling, not navigation.'
};

const zh = {
  pageTitle: 'CCESTA · 地球旅行影片',
  single: '單段航班', recap: '航班回顧', globe: '地球影片', group: '旅行工具',
  eyebrow: '動態旅行回顧', heading: '地球旅行影片',
  intro: '把飛機、巴士、火車與自駕行程，做成 9:16 地球運鏡影片與年度回顧卡（支援曜石黑金、珍珠海岸與自然地球）。',
  title: '片尾標題', titleDefault: '2026 旅行回顧',
  pace: '播放速度', paceFast: '快', paceReg: '標準', paceSlow: '慢',
  quality: '畫質', q720: '720p · 較快',
  vlang: '影片文字', vlangAuto: '跟隨頁面',
  theme: '地圖風格', themeDark: '曜石黑金', themeLinen: '珍珠海岸', themeNatural: '自然地球',
  unit: '距離單位', unitKm: '公里 (km)', unitMi: '英里 (mi)',
  safeGuide: '顯示 IG Reels 安全區參考線（僅預覽）',
  avatarTitle: '移動頭像（選填）',
  avatarSample: '目前為示範頭像 · 全程跟隨交通工具顯示',
  avatarCustom: '已使用你的照片 · 不會上傳',
  avatarNone: '已隱藏 · 上傳照片即可全程跟隨顯示',
  avatarErr: '無法讀取這張照片，請改用 15 MB 以下的 JPG 或 PNG。',
  avatarUpload: '上傳照片', avatarRemove: '隱藏',
  sample: '載入範例', clear: '清空路線',
  dockPreview: '↑ 看預覽', dockExport: '匯出影片 ↓', clearInput: '清除輸入',
  iabNotice: '正在用 App 內建瀏覽器？若無法直接下載或存圖，請點右上角選單改用 Safari 或 Chrome 開啟。',
  dismissNotice: '關閉提示',
  add: '＋ 新增路段', addReturn: '＋ 加回程',
  sampleHint: '目前顯示 6 段示範路線（台北 → 歐洲），可直接修改或清空重排。',
  draftRestored: '已自動還原上次編輯的草稿（如有匯入軌跡或自訂頭像，請重新匯入）。',
  draftSaveErr: '目前瀏覽器無法寫入暫存草稿（可能是無痕模式或空間已滿），仍可正常預覽與匯出。',
  estimate: '未填自訂距離或匯入 GPX／KML 時，以兩點球面距離估算；草稿會自動暫存在此瀏覽器（軌跡檔與自訂照片只留在裝置上，不會寫入草稿）。',
  preview: '即時預覽', play: '播放預覽', pause: '暫停', seeEnd: '看片尾卡',
  exportTitle: '匯出', exportVideo: '匯出影片', exportAgain: '重新匯出',
  cancel: '取消匯出', share: '分享／存到照片', download: '下載影片',
  saveCard: '下載片尾卡 PNG', openCardPng: '開啟片尾卡 PNG', cardTitle: '你的片尾卡 PNG', downloadPng: '下載 PNG',
  pngHelp: '手機可長按圖片儲存；電腦可按右鍵儲存。', close: '關閉',
  exportNote: '瀏覽器支援時輸出無聲 MP4（H.264），否則輸出 WebM · 手機選 720p 更快更穩，路線與照片只在你的裝置上處理。',
  leg: '路段', from: '出發', to: '抵達', search: '城市、機場或代碼',
  mode: '交通方式', operator: '航空／交通業者（選填）', operatorPh: '例如：長榮航空、FlixBus',
  mFlight: '飛機', mBus: '巴士', mTrain: '火車', mCar: '汽車／自駕', mFerry: '渡輪',
  swap: '交換出發與抵達', remove: '刪除此路段', moveUp: '上移', moveDown: '下移', more: '自訂距離／匯入 GPX／KML',
  customKm: '自訂距離（公里，選填）', customKmMi: '自訂距離（公里，選填 · 影片自動換算英里）', customKmPh: '留空則使用估算值',
  pickFile: '匯入 GPX／KML', delTrack: '移除軌跡', trackBadge: '軌跡',
  trackHelp: '可匯入 GPX 或 KML（選填，限 8 MB），檔案只留在你的裝置。',
  trackWaiting: '請先選好出發和抵達地點再匯入。',
  trackReading: '正在讀取軌跡…',
  trackOk: '已套用匯入的軌跡。',
  trackBad: '無法匯入，請檢查起終點順序或檔案格式（限 8 MB）。',
  trackMultiSeg: '這份 GPX／KML 包含多段中斷軌跡，請改匯入單一連續軌跡檔。',
  noMatch: '找不到地點，試試城市名或機場代碼。',
  suggestions: n => `找到 ${n} 個建議，按向下鍵瀏覽。`,
  loading: '正在載入地球與地點資料…',
  loadErr: '載入失敗，請重新整理再試。',
  empty: '選好出發與抵達地點，就能預覽地球動畫。',
  miss: '請為每一段從搜尋結果選擇出發和抵達地點。',
  dup: '出發和抵達不能是同一個地點。',
  badKm: '自訂距離請填 1 到 99,999 公里。',
  renderingMp4: '正在逐格匯出 MP4…請保持此頁開啟。',
  renderingWebm: '正在逐格匯出 WebM…請保持此頁開啟。',
  recordingLive: '正在錄製影片…請保持此頁開啟。',
  cancelled: '已取消匯出。',
  interrupted: '匯出因切換分頁或鎖定螢幕而中斷，請保持此頁開啟再試一次。',
  done: (fmt, sz) => `匯出完成 · ${fmt}（${sz}），可直接儲存。`,
  doneOtherLang: '匯出期間頁面語言已切換。上方完成的影片仍為原本語言，若需新語言版本請點「重新匯出」。',
  cardSaved: '已下載片尾卡 PNG（1080 × 1920）。',
  cardErr: '無法產生片尾卡 PNG，請再試一次。',
  unsupported: '此瀏覽器不支援匯出影片，請改用最新版 Safari 或 Chrome。',
  exportErr: '匯出失敗，請改選 720p 或減少路段數量。',
  meta: (legs, ccs, dist, unit) => `${legs} 段 · ${ccs} 個國家／地區 · ${dist} ${unit}`,
  sampleConfirm: '要載入 6 段示範路線並取代目前的行程嗎？',
  clearConfirm: '要清空所有路段並重新開始嗎？',
  keep: '保留我的路線',
  footer: '更多免費旅遊指南、短影音教學與拍攝技巧。',
  visit: '逛逛我的網站',
  disclaimer: '地圖動畫與距離僅供影片呈現，非導航或即時航班資訊。'
};

const DRAFT_KEY = 'ccesta-globe-draft-v1';
const MAX_LEGS = 40;
const $ = id => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse), (max-width: 760px)');
const canvas = $('canvas');
const ctx = canvas.getContext('2d', { alpha: false });

// Default to 720p on phones & foldables (<= 920px or landscape <= 520px); desktop stays 1080p
if (matchMedia('(max-width: 920px), (max-height: 520px)').matches) $('quality').value = '720';

let lang = detectLocale();
let places = [], byCode = new Map(), world = null, flags = null, sprites = null;
const logo = new Image();
let sampleAvatarImg = null, avatarImg = null, avatarMode = 'sample';
let customAvatarUrl = null;
let legs = [], count = 0, ready = false, loadFailed = false, isSample = false, bannerKey = '', userChoseStyle = false;
let tl = null, curT = 0, playing = false, raf = 0, playStart = 0, restartOnPlay = false;
let exporting = false, exportCancelled = false, wakeLock = null, saveTimer = 0, savingCard = false, avatarGen = 0, pendingExternalLang = '';
let lastBlob = null, lastUrl = null, lastName = '', cardBlob = null, cardUrl = null;
let statusState = { key: '', tone: '', args: [] };
let mediaEngine = null;

const t = k => (lang === 'en' ? en : zh)[k];
const videoLang = () => { const v = $('vlang').value; return v === 'auto' ? lang : v; };
const fmtSec = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const fmtBytes = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const create = (tag, attrs = {}, text) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); if (text != null) el.textContent = text; return el; };
const lastOf = arr => arr.length ? arr[arr.length - 1] : undefined;
const placeLabel = p => `${placeDisplayCode(p)} · ${shortCity(p, lang)}`;

function setStatus(key = '', tone = '', ...args) {
  statusState = { key, tone, args };
  const el = $('status');
  if (!key) { el.textContent = ''; el.removeAttribute('data-error'); el.classList.remove('status-ok'); return; }
  const v = t(key);
  el.textContent = typeof v === 'function' ? v(...args) : v;
  el.dataset.error = String(tone === 'error');
  el.classList.toggle('status-ok', tone === 'ok');
}
function setBanner(k) { bannerKey = k; $('draft-note').textContent = k ? t(k) : ''; }

function updateAvatarUI() {
  const imgEl = $('avatar-img'), emp = $('avatar-empty'), rm = $('avatar-remove'), hint = $('avatar-hint');
  const hiddenRm = avatarMode === 'none' || !avatarImg;
  if (hiddenRm) {
    imgEl.hidden = true; emp.hidden = false; rm.hidden = true;
    hint.textContent = t('avatarNone');
  } else {
    imgEl.src = avatarMode === 'custom' && customAvatarUrl ? customAvatarUrl : 'sample-avatar.webp';
    imgEl.hidden = false; emp.hidden = true; rm.hidden = false;
    hint.textContent = t(avatarMode === 'custom' ? 'avatarCustom' : 'avatarSample');
  }
  rm.parentElement?.classList.toggle('is-single', hiddenRm);
}

function invalidateExport() {
  if (statusState.tone === 'ok' || ['cancelled', 'interrupted', 'unsupported', 'exportErr'].includes(statusState.key)) setStatus('');
  if (cardUrl) { URL.revokeObjectURL(cardUrl); cardUrl = null; cardBlob = null; }
  if ($('card-open-btn')) $('card-open-btn').hidden = true;
  if (isDlgOpen($('png-dialog'))) closeDlg($('png-dialog'));
  $('export-image')?.removeAttribute('src');
  $('card-dl-btn')?.removeAttribute('href');
  if (!lastUrl) return;
  const fv = $('finished-video');
  fv.pause(); fv.removeAttribute('src'); fv.load(); fv.hidden = true;
  URL.revokeObjectURL(lastUrl);
  lastUrl = null; lastBlob = null; lastName = '';
  $('download-btn').hidden = true;
  $('download-btn').classList.remove('is-secondary');
  $('share-btn').hidden = true;
  $('export-btn').textContent = t('exportVideo');
  $('export-btn').classList.add('btn-primary');
  $('export-btn').classList.remove('btn-secondary-full');
}

let draftDirty = false, draftRev = 0;
let lastExportLang = '';
let lastPngTrigger = null;
const AVATAR_HIDE_KEY = 'ccesta-hide-sample-avatar';

function readStoredDraftRev() {
  try { const raw = localStorage.getItem(DRAFT_KEY); if (!raw) return 0; const d = JSON.parse(raw); return Number(d?.rev) || 0; } catch { return 0; }
}
function flushSaveNow(fromUnload = false) {
  clearTimeout(saveTimer);
  saveTimer = 0;
  if (!ready || isSample || !draftDirty) return;
  draftDirty = false;
  try {
    const curRev = readStoredDraftRev();
    if (fromUnload && curRev > draftRev) return;
    const nextRev = Math.max(Date.now(), curRev + 1);
    const payload = {
      rev: nextRev,
      title: $('title').value,
      pace: $('pace').value,
      quality: $('quality').value,
      vlang: $('vlang').value,
      theme: $('theme')?.value || 'obsidian',
      unit: $('unit')?.value || 'km',
      // Privacy guardrail: never restore sample avatar onto a saved custom/user draft!
      avatarHidden: avatarMode !== 'sample',
      legs: legs.map(l => ({
        a: l.a?.[0] || '', b: l.b?.[0] || '',
        ca: l.committedA || '', cb: l.committedB || '',
        mode: l.mode, op: l.operator || '', km: l.customKm || '',
        sop: l.sampleDefaults?.op || ''
      }))
    };
    const hasAny = payload.title.trim() || payload.legs.some(x => x.a || x.b || x.op || x.km);
    if (hasAny) { localStorage.setItem(DRAFT_KEY, JSON.stringify(payload)); draftRev = nextRev; }
    else { localStorage.setItem(DRAFT_KEY, JSON.stringify({ rev: nextRev, cleared: true })); draftRev = nextRev; }
  } catch {
    setBanner('draftSaveErr');
  }
}
function scheduleSave() {
  if (!ready || isSample) return;
  draftDirty = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => flushSaveNow(false), 220);
}
window.addEventListener('pagehide', () => { if (draftDirty) flushSaveNow(true); });
window.addEventListener('storage', e => {
  if (e.key === DRAFT_KEY || e.key === null) {
    if (readStoredDraftRev() > draftRev && draftDirty) {
      draftDirty = false; clearTimeout(saveTimer); saveTimer = 0;
    }
  }
});
function hasNewerLiveDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY); if (!raw) return false;
    const d = JSON.parse(raw);
    return Boolean(d && !d.cleared && (Number(d.rev) || 0) > draftRev);
  } catch { return false; }
}
function clearDraft(force = false) {
  clearTimeout(saveTimer); saveTimer = 0; draftDirty = false;
  try {
    const curRev = readStoredDraftRev();
    if (!force && curRev > draftRev) return;
    const nextRev = Math.max(Date.now(), curRev + 1);
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ rev: nextRev, cleared: true }));
    draftRev = nextRev;
  } catch {}
}
function hideSampleAvatar() {
  if (avatarMode === 'sample') {
    avatarMode = 'none';
    avatarImg = null;
    updateAvatarUI();
  }
}
function markEdited(routeChanged = true) {
  draftRev = Math.max(draftRev, readStoredDraftRev());
  if (routeChanged) {
    hideSampleAvatar();
    if (isSample) { isSample = false; setBanner(''); }
  }
  if (!isSample && bannerKey === 'draftRestored') setBanner('');
  invalidateExport();
  scheduleSave();
}

function tryRestoreDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY); if (!raw) return false;
    const d = JSON.parse(raw);
    draftRev = Number(d?.rev) || 0;
    if (!d || d.cleared || !Array.isArray(d.legs) || !d.legs.length) return false;
    if (['fast', 'regular', 'slow'].includes(d.pace)) $('pace').value = d.pace;
    if (['720', '1080'].includes(String(d.quality))) $('quality').value = String(d.quality);
    if (['auto', 'en', 'zh-Hant'].includes(d.vlang)) $('vlang').value = d.vlang;
    if (['obsidian', 'linen', 'natural'].includes(d.theme) && $('theme')) $('theme').value = d.theme;
    if (['km', 'mi'].includes(d.unit) && $('unit')) $('unit').value = d.unit;
    const vl = videoLang();
    if (typeof d.title === 'string') {
      const cleanT = d.title.slice(0, 40);
      $('title').value = ['2026 Recap', '2026 旅行回顧'].includes(cleanT) ? (vl === 'zh-Hant' ? zh.titleDefault : en.titleDefault) : cleanT;
    }
    $('title').placeholder = vl === 'zh-Hant' ? zh.titleDefault : en.titleDefault;
    // Never show sample avatar on restored user drafts
    avatarMode = 'none'; avatarImg = null; updateAvatarUI();
    legs = d.legs.slice(0, MAX_LEGS).map(x => {
      const a = byCode.get(x.a) || null, b = byCode.get(x.b) || null;
      return {
        id: ++count, a, b, at: a ? a[0] : '', bt: b ? b[0] : '',
        committedA: String(x.ca || (a ? a[0] : '')), committedB: String(x.cb || (b ? b[0] : '')),
        mode: ['flight','bus','train','car','ferry'].includes(x.mode) ? x.mode : 'flight',
        operator: String(x.op || '').slice(0, 40),
        customKm: String(x.km || ''),
        sampleDefaults: x.sop ? { op: String(x.sop), km: '' } : null
      };
    });
    isSample = false; setBanner('draftRestored'); mount();
    if (tl) { curT = tl.ts[0] + tl.dts[0] * 0.48; restartOnPlay = true; drawPreview(); }
    return true;
  } catch { return false; }
}

function parseKm(l) {
  if (l.kmInput?.validity?.badInput) return NaN;
  const s = (l.customKm || '').trim();
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 1 || n > 99999) return NaN;
  return n;
}

function toValidLeg(l) {
  if (!l.a || !l.b || l.a[0] === l.b[0]) return null;
  const ck = parseKm(l);
  if (Number.isNaN(ck)) return null;
  const km = ck ?? l.trackKm ?? greatCircleKm(l.a, l.b);
  return { a: l.a, b: l.b, mode: l.mode, operator: l.operator || '', km, trackPoints: l.trackPoints || null };
}

function renderOpts(forExport = false) {
  return {
    world, flags, sprites, logo, avatar: avatarImg,
    title: $('title').value,
    vlang: videoLang(),
    uiLang: lang,
    theme: $('theme')?.value || 'obsidian',
    unit: $('unit')?.value || 'km',
    footerText: 'ccesta.thechrisxc.com',
    showSafeGuide: !forExport && Boolean($('safe-guide')?.checked)
  };
}

function drawPreview() {
  if (!tl) {
    renderGlobeFrame(canvas, ctx, null, 0, renderOpts());
    $('seek').value = 0;
    $('time-label').textContent = '0:00 / 0:00';
    return;
  }
  curT = Math.max(0, Math.min(tl.totalSec, curT));
  renderGlobeFrame(canvas, ctx, tl, curT, renderOpts());
  $('seek').value = tl.totalSec ? (curT / tl.totalSec) : 0;
  $('time-label').textContent = `${fmtSec(curT)} / ${fmtSec(tl.totalSec)}`;
}

function stopPlay() {
  if (!playing && !raf) return;
  playing = false; cancelAnimationFrame(raf); raf = 0;
  $('play').textContent = t('play');
}
function togglePlay() {
  if (exporting || !tl) return;
  if (playing) { stopPlay(); return; }
  if (restartOnPlay || curT >= tl.totalSec - 0.05) curT = 0;
  restartOnPlay = false;
  playStart = performance.now() - curT * 1000;
  playing = true;
  $('play').textContent = t('pause');
  const step = now => {
    if (!playing || !tl) return;
    curT = Math.min(tl.totalSec, (now - playStart) / 1000);
    drawPreview();
    if (curT >= tl.totalSec) { stopPlay(); return; }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

function setExportLock(locked) {
  $('settings').querySelectorAll('input,select,button').forEach(el => { el.disabled = locked; });
  document.querySelectorAll('[data-locale]').forEach(el => { el.disabled = locked; });
  if ($('safe-guide')) $('safe-guide').disabled = locked;
  if (!locked) mount();
}

function isRouteValid() {
  return ready && !legs.some(l => l.reading) && legs.length > 0 && legs.every(l => Boolean(toValidLeg(l)));
}

function syncControls(rebuildTl = true) {
  const anyReading = legs.some(l => l.reading);
  const models = legs.map(toValidLeg);
  const validList = models.filter(Boolean);
  const allValid = ready && !anyReading && legs.length > 0 && models.every(Boolean);
  if (rebuildTl) {
    tl = ready && validList.length ? buildTimeline(validList, $('pace').value) : null;
    if (!tl && playing) stopPlay();
  }
  else if (tl) tl.legs.forEach((lg, i) => { if (validList[i]) lg.operator = validList[i].operator; });

  legs.forEach(l => {
    const dup = Boolean(l.a && l.b && l.a[0] === l.b[0]);
    const badK = Number.isNaN(parseKm(l));
    const msg = dup ? t('dup') : badK ? t('badKm') : '';
    if (l.errEl) l.errEl.textContent = msg;
    if (l.rowEl) l.rowEl.classList.toggle('is-invalid', Boolean(msg));
    if (l.kmInput) l.kmInput.setAttribute('aria-invalid', String(badK));
  });

  $('spec').textContent = `${$('quality').value}p · 9:16 · 30 fps`;
  const unit = $('unit')?.value || 'km';
  const dispTot = tl ? Math.round(unit === 'mi' ? tl.totalKm * 0.621371 : tl.totalKm).toLocaleString('en') : '';
  $('summary-meta').textContent = tl ? t('meta')(tl.legs.length, tl.ccs.length, dispTot, unit) : '—';

  $('play').disabled = !tl || exporting;
  $('jump-end').disabled = !tl || exporting;
  $('seek').disabled = !tl || exporting;
  if ($('safe-guide')) $('safe-guide').disabled = exporting;
  $('export-btn').disabled = !allValid || exporting;
  $('export-btn').hidden = exporting;
  $('cancel-btn').hidden = !exporting;
  $('card-btn').disabled = !allValid || exporting || savingCard;
  $('add').disabled = !ready || exporting || legs.length >= MAX_LEGS;
  const last = lastOf(legs);
  $('add-return').disabled = !ready || exporting || legs.length >= MAX_LEGS || !last?.a || !last?.b || last.a[0] === last.b[0];
  $('sample').disabled = !ready || exporting;
  $('clear').disabled = !ready || exporting || (!legs.some(l => l.at || l.bt || l.operator || l.customKm) && !$('title').value);
  for (const id of ['title','pace','quality','vlang','theme','unit','avatar-file','avatar-upload-btn','avatar-remove']) if ($(id)) $(id).disabled = exporting;

  if (!exporting && (!allValid || statusState.tone !== 'ok')) {
    if (loadFailed) setStatus('loadErr', 'error');
    else if (!ready) setStatus('loading');
    else if (anyReading) setStatus('trackReading');
    else if (legs.some(l => Number.isNaN(parseKm(l)))) setStatus('badKm', 'error');
    else if (legs.some(l => l.a && l.b && l.a[0] === l.b[0])) setStatus('dup', 'error');
    else if (!allValid) setStatus(legs.length === 1 && !legs[0].at && !legs[0].bt ? 'empty' : 'miss');
    else if (!['cancelled', 'interrupted', 'unsupported', 'exportErr'].includes(statusState.key)) setStatus('');
  }
  drawPreview();
  return allValid;
}

const openComboClosers = new Set();
document.addEventListener('pointerdown', e => {
  for (const fn of openComboClosers) fn(e.target);
});
function mount(focusTarget = '', preventScroll = true) {
  openComboClosers.clear();
  const holder = $('legs'); holder.replaceChildren();
  const modeOpts = [['flight','mFlight'],['bus','mBus'],['train','mTrain'],['car','mCar'],['ferry','mFerry']];

  legs.forEach((l, i) => {
    const row = create('div', { class: 'leg' });
    l.rowEl = row;
    const head = create('div', { class: 'leg-head' });
    const tw = create('div', { class: 'leg-title' });
    tw.append(create('strong', {}, `${t('leg')} ${i + 1}`));
    const badge = create('span', { class: 'leg-badge', hidden: '' }, t('trackBadge'));
    if (l.trackPoints) badge.hidden = false;
    tw.append(badge);

    const actionName = key => `${t(key)} · ${t('leg')} ${i + 1}`;
    const tools = create('div', { class: 'leg-tools' });
    const upBtn = create('button', { type: 'button', class: 'icon-move', 'data-focus-id': `up-${l.id}`, 'aria-label': actionName('moveUp'), title: t('moveUp') }, '↑');
    upBtn.disabled = exporting || i === 0;
    upBtn.onclick = () => { if (i > 0) { stopPlay(); [legs[i - 1], legs[i]] = [legs[i], legs[i - 1]]; markEdited(); mount(i - 1 === 0 ? `dn-${l.id}` : `up-${l.id}`); } };
    const dnBtn = create('button', { type: 'button', class: 'icon-move', 'data-focus-id': `dn-${l.id}`, 'aria-label': actionName('moveDown'), title: t('moveDown') }, '↓');
    dnBtn.disabled = exporting || i === legs.length - 1;
    dnBtn.onclick = () => { if (i < legs.length - 1) { stopPlay(); [legs[i], legs[i + 1]] = [legs[i + 1], legs[i]]; markEdited(); mount(i + 1 === legs.length - 1 ? `up-${l.id}` : `dn-${l.id}`); } };
    const swapBtn = create('button', { type: 'button', class: 'icon-swap', 'data-focus-id': `sw-${l.id}`, 'aria-label': actionName('swap'), title: t('swap') }, '⇄');
    swapBtn.disabled = exporting || !l.a || !l.b || l.a[0] === l.b[0];
    swapBtn.onclick = () => {
      if (!l.a || !l.b || l.a[0] === l.b[0]) return;
      stopPlay();
      [l.a, l.b] = [l.b, l.a]; [l.at, l.bt] = [l.bt, l.at];
      [l.committedA, l.committedB] = [l.committedB, l.committedA];
      l.trackPoints = null; l.trackKm = null; l.trackErr = false; l.importToken = null; l.reading = false;
      markEdited(); mount(`sw-${l.id}`);
    };
    const delBtn = create('button', { type: 'button', class: 'icon-del', 'data-focus-id': `dl-${l.id}`, 'aria-label': actionName('remove'), title: t('remove') }, '✕');
    delBtn.disabled = exporting || legs.length === 1;
    delBtn.onclick = () => {
      stopPlay(); legs.splice(i, 1);
      const nxt = legs[Math.min(i, legs.length - 1)];
      markEdited(); mount(nxt ? `g-a-${nxt.id}` : '');
    };
    tools.append(upBtn, dnBtn, swapBtn, delBtn);
    head.append(tw, tools); row.append(head);

    const grid = create('div', { class: 'leg-grid' });
    let updateTrackNote = () => {};
    for (const [k, key] of [['a','from'],['b','to']]) {
      const box = create('div', { class: 'field' });
      const id = `g-${k}-${l.id}`;
      box.append(create('label', { for: id }, t(key)));
      const wrap = create('div', { class: 'combo-wrap' });
      const inp = create('input', {
        id, role: 'combobox', 'aria-expanded': 'false', 'aria-autocomplete': 'list',
        placeholder: t('search'), autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off',
        spellcheck: 'false', maxlength: '80', 'aria-controls': id + '-res'
      });
      inp.value = l[k] ? placeLabel(l[k]) : l[k + 't'];
      inp.disabled = exporting;
      const clrBtn = create('button', { type: 'button', class: 'combo-clear', 'aria-label': t('clearInput') }, '×');
      clrBtn.hidden = !inp.value || exporting;
      clrBtn.disabled = exporting;
      wrap.append(inp, clrBtn);
      const res = create('div', { id: id + '-res', class: 'choices', role: 'listbox', 'aria-label': `${t('leg')} ${i + 1} ${t(key)}`, hidden: '' });
      const live = create('span', { id: id + '-live', class: 'sr-only', role: 'status' });
      box.append(wrap, res, live); grid.append(box);

      const close = () => { res.hidden = true; inp.setAttribute('aria-expanded', 'false'); live.textContent = ''; };
      let suppressReopen = false;
      const pick = (p, fromKey = false) => {
        stopPlay();
        const ck = k === 'a' ? 'committedA' : 'committedB';
        const prevCode = l[ck];
        const changed = Boolean(prevCode && prevCode !== p[0]);
        l[k] = p; l[k + 't'] = p[0]; l[ck] = p[0];
        // Clear stale track, custom distance & demo operator ONLY when origin/destination actually changes
        if (changed) {
          l.trackPoints = null; l.trackKm = null; l.trackErr = false; l.importToken = null; l.reading = false;
          l.customKm = '';
          if (l.sampleDefaults) {
            if (l.operator === l.sampleDefaults.op) l.operator = '';
            l.sampleDefaults = null;
          }
          markEdited(); mount();
          if (fromKey) document.getElementById(id)?.focus({ preventScroll: true });
          return;
        }
        inp.value = placeLabel(p); clrBtn.hidden = false;
        swapBtn.disabled = !l.a || !l.b || l.a[0] === l.b[0];
        updateTrackNote(); close(); markEdited(); syncControls();
        if (fromKey) inp.focus({ preventScroll: true });
      };
      const restoreCommitted = () => {
        const ck = k === 'a' ? 'committedA' : 'committedB';
        const cp = l[ck] ? byCode.get(l[ck]) : null;
        if (!cp || (l[k] === cp && inp.value === placeLabel(cp))) return;
        l[k] = cp; l[k + 't'] = cp[0]; inp.value = placeLabel(cp); clrBtn.hidden = false; swapBtn.disabled = !l.a || !l.b || l.a[0] === l.b[0]; updateTrackNote(); scheduleSave(); syncControls();
      };
      const openRes = () => {
        const q = inp.value.trim(); res.replaceChildren();
        if (!q) { close(); return; }
        const hits = searchAirports(places, q, 7);
        for (const p of hits) {
          const btn = create('button', { type: 'button', role: 'option', 'aria-selected': 'false', tabindex: '-1' });
          btn.append(create('span', {}, `${placeLabel(p)} (${p[3]})`), create('small', {}, p[2]));
          btn.onfocus = () => btn.setAttribute('aria-selected', 'true');
          btn.onblur = () => btn.setAttribute('aria-selected', 'false');
          btn.onclick = e => pick(p, e.detail === 0);
          btn.onkeydown = e => {
            if (e.key === 'Escape') { e.preventDefault(); suppressReopen = true; close(); restoreCommitted(); inp.focus(); }
            else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const nx = e.key === 'ArrowDown' ? btn.nextElementSibling : btn.previousElementSibling;
              (nx || inp).focus();
            }
          };
          res.append(btn);
        }
        if (!hits.length) res.append(create('div', { class: 'empty-hit', role: 'option', 'aria-disabled': 'true' }, t('noMatch')));
        res.hidden = false; inp.setAttribute('aria-expanded', 'true');
        live.textContent = hits.length ? t('suggestions')(hits.length) : t('noMatch');
        const vh = window.visualViewport?.height || window.innerHeight;
        if (matchMedia('(max-width: 920px), (max-height: 520px)').matches && inp.getBoundingClientRect().bottom + 180 > vh) {
          try { box.scrollIntoView({ block: 'start', behavior: 'auto' }); } catch {}
        }
      };
      const reopen = () => { if (suppressReopen) { suppressReopen = false; return; } if (!l[k] && inp.value.trim() && res.hidden) openRes(); };
      inp.onfocus = reopen; inp.onclick = reopen;
      inp.oninput = () => {
        stopPlay();
        l[k] = null; l[k + 't'] = inp.value;
        clrBtn.hidden = !inp.value;
        swapBtn.disabled = true; updateTrackNote(); markEdited(); syncControls(); openRes();
      };
      clrBtn.onclick = () => {
        stopPlay();
        const ck = k === 'a' ? 'committedA' : 'committedB';
        inp.value = ''; l[k] = null; l[k + 't'] = ''; l[ck] = '';
        l.customKm = '';
        if (l.sampleDefaults) {
          if (l.operator === l.sampleDefaults.op) l.operator = '';
          l.sampleDefaults = null;
        }
        l.trackPoints = null; l.trackKm = null; l.trackErr = false; l.importToken = null; l.reading = false;
        markEdited(); mount(id, true);
      };
      inp.onkeydown = e => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Escape') { close(); restoreCommitted(); return; }
        if (e.key === 'ArrowDown') { reopen(); if (!res.hidden) { e.preventDefault(); res.querySelector('button')?.focus(); } }
        if (e.key === 'Enter' && !res.hidden) { const f = res.querySelector('button'); if (f) { e.preventDefault(); f.click(); } }
      };
      box.onfocusout = e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) close(); };
      openComboClosers.add(target => { if (!box.contains(target)) close(); });
    }
    row.append(grid);

    // Inline per-leg error note right under From/To so mobile users see it immediately
    const legErr = create('p', { class: 'leg-err', role: 'status' });
    l.errEl = legErr;
    row.append(legErr);

    // Mode + optional operator
    const meta = create('div', { class: 'leg-meta-row' });
    const mWrap = create('div');
    const mId = `gm-${l.id}`;
    mWrap.append(create('label', { for: mId }, t('mode')));
    const sel = create('select', { id: mId, class: 'globe-select' });
    for (const [val, key] of modeOpts) {
      const o = create('option', { value: val }, t(key));
      if (l.mode === val) o.selected = true;
      sel.append(o);
    }
    sel.disabled = exporting;
    sel.onchange = () => {
      stopPlay();
      l.mode = sel.value;
      const hadDependent = Boolean(l.customKm || l.trackPoints || l.sampleDefaults);
      l.customKm = '';
      l.trackPoints = null; l.trackKm = null; l.trackErr = false; l.importToken = null; l.reading = false;
      if (l.sampleDefaults) {
        if (l.operator === l.sampleDefaults.op) l.operator = '';
        l.sampleDefaults = null;
      }
      if (hadDependent) {
        markEdited(); mount(mId, true);
        return;
      }
      markEdited(); syncControls();
    };
    mWrap.append(sel);

    const oWrap = create('div');
    const oId = `go-${l.id}`;
    oWrap.append(create('label', { for: oId }, t('operator')));
    const oInp = create('input', { id: oId, maxlength: '40', placeholder: t('operatorPh'), autocomplete: 'off' });
    oInp.value = l.operator || '';
    oInp.disabled = exporting;
    oInp.oninput = () => { l.operator = oInp.value; markEdited(); syncControls(false); };
    oWrap.append(oInp);
    meta.append(mWrap, oWrap);
    row.append(meta);

    // Collapsible custom km + GPX/KML
    const more = create('details', { class: 'leg-more' });
    if (l.moreOpen) more.open = true;
    more.ontoggle = () => { l.moreOpen = more.open; };
    more.append(create('summary', { 'aria-label': actionName('more') }, t('more')));
    const body = create('div', { class: 'leg-more-body' });
    const kmWrap = create('div', { class: 'leg-km-row' });
    const kId = `gk-${l.id}`;
    const unitNow = $('unit')?.value || 'km';
    kmWrap.append(create('label', { for: kId, style: 'font-size:.84rem;color:var(--muted);font-weight:500;margin:0' }, t(unitNow === 'mi' ? 'customKmMi' : 'customKm')));
    const kInp = create('input', { id: kId, type: 'number', inputmode: 'decimal', min: '1', max: '99999', step: 'any', placeholder: t('customKmPh') });
    kInp.value = l.customKm || '';
    l.kmInput = kInp;
    kInp.oninput = () => { l.customKm = kInp.value; kInp.setAttribute('aria-invalid', String(Number.isNaN(parseKm(l)))); markEdited(); syncControls(); };
    kmWrap.append(kInp); body.append(kmWrap);

    body.append(create('p', {}, t('trackHelp')));
    const file = create('input', { type: 'file', accept: '.gpx,.kml', hidden: '' });
    const pickBtn = create('button', { type: 'button' }, t('pickFile'));
    const rmBtn = create('button', { type: 'button' }, t('delTrack'));
    const note = create('p', { class: 'status-note', role: 'status' });
    pickBtn.onclick = () => file.click();
    rmBtn.onclick = () => { l.trackPoints = null; l.trackKm = null; l.trackErr = false; l.importToken = null; l.reading = false; updateTrackNote(); markEdited(); syncControls(); };
    updateTrackNote = () => {
      const ok = Boolean(l.a && l.b && l.a[0] !== l.b[0]);
      pickBtn.disabled = !ok || exporting;
      rmBtn.hidden = !l.trackPoints;
      badge.hidden = !l.trackPoints;
      note.textContent = l.reading ? t('trackReading') : !ok ? t('trackWaiting') : l.trackErr ? t(l.trackErr === 'multi' ? 'trackMultiSeg' : 'trackBad') : l.trackPoints ? t('trackOk') : '';
      note.dataset.error = String(Boolean(l.trackErr));
    };
    file.onchange = async () => {
      const f = file.files[0]; if (!f) return; file.value = '';
      const aSnap = l.a, bSnap = l.b, token = Symbol();
      l.importToken = token; l.reading = true; updateTrackNote(); syncControls();
      try {
        if (exporting || !aSnap || !bSnap || f.size > 8388608 || !/\.(gpx|kml)$/i.test(f.name)) throw Error();
        const xml = await f.text();
        if (l.importToken !== token || exporting || !legs.includes(l) || l.a !== aSnap || l.b !== bSnap) return;
        const parsed = readTrack(xml, true);
        if (parsed.segments.length > 1) {
          for (let si = 1; si < parsed.segments.length; si++) {
            const prevSeg = parsed.segments[si - 1], nextSeg = parsed.segments[si];
            const prevEnd = prevSeg[prevSeg.length - 1], nextStart = nextSeg[0];
            if (distance([-prevEnd[1], prevEnd[0]], [-nextStart[1], nextStart[0]]) > 0.5) {
              const err = Error('multi'); err.code = 'multi'; throw err;
            }
          }
        }
        const start = [aSnap[4], aSnap[5]], end = [bSnap[4], bSnap[5]];
        const lim = Math.min(120, Math.max(20, distance(start, end) * 0.22));
        const forward = distance(parsed.start, start) + distance(parsed.end, end);
        const reversed = distance(parsed.start, end) + distance(parsed.end, start);
        if (distance(parsed.start, start) > lim || distance(parsed.end, end) > lim || forward > reversed) throw Error();
        l.trackPoints = parsed.segments.flat().map(([lo, nla]) => [lo, -nla]);
        l.trackKm = parsed.km; l.trackErr = false;
        if (l.customKm) { l.customKm = ''; if (l.kmInput) l.kmInput.value = ''; }
        if (l.sampleDefaults) l.sampleDefaults = { op: l.sampleDefaults.op, km: '' };
        markEdited();
      } catch (err) { if (l.importToken === token && legs.includes(l)) l.trackErr = err?.code === 'multi' ? 'multi' : true; }
      finally {
        if (l.importToken === token && legs.includes(l)) {
          l.reading = false;
          if (note.isConnected) { updateTrackNote(); syncControls(); }
          else mount();
        }
      }
    };
    const ac = create('div', { class: 'actions' }); ac.append(pickBtn, rmBtn);
    body.append(file, ac, note); more.append(body); row.append(more);
    updateTrackNote();
    holder.append(row);
  });
  syncControls();
  if (focusTarget) {
    const el = document.getElementById(focusTarget) || holder.querySelector(`[data-focus-id="${focusTarget}"]`);
    if (el) {
      el.focus({ preventScroll });
      if (preventScroll) { try { el.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } catch {} }
    }
  }
}

function loadSample(wipeDraft = true, explicit = false, forceWipe = false) {
  stopPlay(); invalidateExport(); if (wipeDraft) clearDraft(forceWipe);
  userChoseStyle = false;
  if (explicit) { try { localStorage.removeItem(AVATAR_HIDE_KEY); } catch {} }
  let hideSample = false;
  try { hideSample = localStorage.getItem(AVATAR_HIDE_KEY) === '1'; } catch {}
  const vl = videoLang();
  $('title').value = vl === 'zh-Hant' ? zh.titleDefault : en.titleDefault;
  if (avatarMode !== 'custom' && sampleAvatarImg && !hideSample) { avatarMode = 'sample'; avatarImg = sampleAvatarImg; updateAvatarUI(); }
  else if (avatarMode !== 'custom') { avatarMode = 'none'; avatarImg = null; updateAvatarUI(); }
  const demo = [
    ['TPE', 'IST', 'flight', 'Turkish Airlines', '8399'],
    ['IST', 'VIE', 'flight', 'Turkish Airlines', '1225'],
    ['VIE', 'BTS', 'bus', 'RegioJet', '64'],
    ['BTS', 'PRG', 'bus', 'FlixBus', '320'],
    ['PRG', 'BTS', 'train', 'RegioJet', '353'],
    ['BTS', 'BCN', 'flight', 'Ryanair', '1417']
  ];
  legs = demo.map(([a, b, mode, operator, customKm]) => ({
    id: ++count, a: byCode.get(a), b: byCode.get(b), at: a, bt: b, committedA: a, committedB: b, mode, operator, customKm,
    sampleDefaults: { op: operator, km: customKm }
  }));
  isSample = true; setBanner('sampleHint');
  mount();
  if (tl) { curT = tl.ts[0] + tl.dts[0] * 0.52; restartOnPlay = true; drawPreview(); }
}

// 3-tier export engine: Mediabunny MP4 (H.264) -> Mediabunny WebM (VP9/VP8) -> MediaRecorder
const getMediaEngine = () => (mediaEngine ??= import('./media-engine-1.25.0.min.mjs').catch(e => { mediaEngine = null; throw e; }));

async function getOfflinePlans(lib, w, h, bitrate) {
  const can = async codec => { try { return !!(await lib.canEncodeVideo(codec, { width: w, height: h, bitrate })); } catch { return false; } };
  const plans = [];
  if (lib.Mp4OutputFormat && await can('avc')) {
    plans.push({ codec: 'avc', mime: 'video/mp4', key: 'renderingMp4', fmt: () => new lib.Mp4OutputFormat({ fastStart: 'in-memory' }) });
  }
  if (lib.WebMOutputFormat) {
    for (const codec of ['vp9', 'vp8']) {
      if (await can(codec)) plans.push({ codec, mime: 'video/webm', key: 'renderingWebm', fmt: () => new lib.WebMOutputFormat() });
    }
  }
  return plans;
}

function pickRecorderMime() {
  if (!canvas.captureStream || !window.MediaRecorder) return '';
  const list = ['video/mp4;codecs=avc1.420034','video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  if (typeof MediaRecorder.isTypeSupported !== 'function') return 'video/webm';
  return list.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) || '';
}

function showExported(blob) {
  if (!blob?.size) throw Error('empty');
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  const isMp4 = blob.type.includes('mp4');
  const cleanMime = isMp4 ? 'video/mp4' : 'video/webm';
  lastBlob = blob;
  lastUrl = URL.createObjectURL(blob);
  lastName = `CCESTA-Travel-Recap.${isMp4 ? 'mp4' : 'webm'}`;

  const dl = $('download-btn');
  dl.href = lastUrl; dl.download = lastName; dl.hidden = false;
  const fv = $('finished-video');
  fv.src = lastUrl; fv.hidden = false;
  let canShare = false;
  try { canShare = !!(isTouch.matches && navigator.share && navigator.canShare?.({ files: [new File([blob], lastName, { type: cleanMime })] })); } catch {}
  $('share-btn').hidden = !canShare;
  dl.classList.toggle('is-secondary', canShare);

  $('export-btn').textContent = t('exportAgain');
  $('export-btn').classList.remove('btn-primary');
  $('export-btn').classList.add('btn-secondary-full');
  setStatus('done', 'ok', isMp4 ? 'MP4' : 'WebM', fmtBytes(blob.size));
}

function setProgress(p) {
  const v = Math.max(0, Math.min(1, p));
  $('prog').value = v;
  $('prog-pct').textContent = Math.round(v * 100) + '%';
}

async function ensureExportFonts(tlSnap) {
  if (!document.fonts?.load) return;
  const vl = videoLang();
  const sampleText = [
    $('title').value,
    ...(tlSnap?.legs || []).flatMap(l => [shortCity(l.a, vl), shortCity(l.b, vl), l.operator || '']),
    'Český Krumlov Łódź Türkiye'
  ].join(' ');
  await Promise.all([
    document.fonts.load('500 32px Inter', sampleText).catch(() => {}),
    document.fonts.load('600 64px Inter', sampleText).catch(() => {}),
    document.fonts.load('700 84px Inter', sampleText).catch(() => {}),
    document.fonts.ready.catch(() => {})
  ]);
}

async function offlineExport(lib, tlSnap, w, h, bitrate, plan) {
  const fps = 30, dt = 1 / fps, total = Math.round(tlSnap.totalSec * fps);
  const stage = document.createElement('canvas');
  stage.width = w; stage.height = h;
  const sctx = stage.getContext('2d', { alpha: false });
  const target = new lib.BufferTarget();
  const output = new lib.Output({ format: plan.fmt(), target });
  const source = new lib.CanvasSource(stage, { codec: plan.codec, bitrate, latencyMode: 'quality', keyFrameInterval: 1 });
  output.addVideoTrack(source, { frameRate: fps });
  const opts = renderOpts(true);
  setStatus(plan.key);
  try {
    await output.start();
    for (let i = 0; i < total; i++) {
      if (exportCancelled) throw Error('cancelled');
      const time = i * dt;
      renderGlobeFrame(stage, sctx, tlSnap, time, opts);
      await source.add(time, dt, { keyFrame: i % fps === 0 });
      if (i % 5 === 0 || i === total - 1) {
        try { ctx.drawImage(stage, 0, 0, canvas.width, canvas.height); } catch {}
        setProgress((i + 1) / total);
        $('seek').value = (i + 1) / total;
        $('time-label').textContent = `${fmtSec(time)} / ${fmtSec(tlSnap.totalSec)}`;
        await new Promise(r => setTimeout(r, 0));
      }
    }
    if (exportCancelled) throw Error('cancelled');
    await output.finalize();
    if (exportCancelled) throw Error('cancelled');
    return new Blob([target.buffer], { type: plan.mime });
  } catch (e) {
    try { if (output.state !== 'finalized') await output.cancel(); } catch {}
    throw e;
  } finally {
    stage.width = 1; stage.height = 1;
  }
}

async function liveExport(tlSnap, w, h, bitrate) {
  const mime = pickRecorderMime();
  if (!mime) throw Error('unsupported');
  const stage = document.createElement('canvas');
  stage.width = w; stage.height = h;
  const sctx = stage.getContext('2d', { alpha: false });
  const opts = renderOpts(true);
  renderGlobeFrame(stage, sctx, tlSnap, 0, opts);
  let stream = null, rec = null, timer = 0, watchdog = 0, finishedNormally = false, interrupted = false;
  const onVis = () => {
    if (document.hidden && !finishedNormally && !exportCancelled) {
      interrupted = true;
      if (rec && rec.state !== 'inactive') try { rec.stop(); } catch {}
    }
  };
  try {
    stream = stage.captureStream(30);
    try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrate }); }
    catch { try { rec = new MediaRecorder(stream, { mimeType: mime }); } catch { rec = new MediaRecorder(stream); } }
    setStatus('recordingLive');
    const chunks = [];
    document.addEventListener('visibilitychange', onVis);
    const blob = await new Promise((resolve, reject) => {
      let done = false;
      const fail = e => { if (!done) { done = true; clearTimeout(timer); clearTimeout(watchdog); reject(e); } };
      rec.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
      rec.onerror = () => fail(Error('recorder'));
      rec.onstop = () => {
        if (done) return; done = true; clearTimeout(timer); clearTimeout(watchdog);
        if (exportCancelled) reject(Error('cancelled'));
        else if (interrupted) reject(Error('interrupted'));
        else if (!finishedNormally || !chunks.length) reject(Error('recorder'));
        else resolve(new Blob(chunks, { type: rec.mimeType || mime }));
      };
      rec.start(250);
      const start = performance.now(), len = tlSnap.totalSec;
      watchdog = setTimeout(() => {
        interrupted = true;
        if (rec.state !== 'inactive') try { rec.stop(); } catch {}
        fail(Error('recorder'));
      }, Math.max(20000, (len + 15) * 1000));
      let k = 0;
      const tick = () => {
        try {
          if (exportCancelled) { if (rec.state !== 'inactive') try { rec.stop(); } catch {} fail(Error('cancelled')); return; }
          if (interrupted) { if (rec.state !== 'inactive') try { rec.stop(); } catch {} fail(Error('interrupted')); return; }
          if (rec.state !== 'recording') return;
          const el = Math.min(len, (performance.now() - start) / 1000);
          renderGlobeFrame(stage, sctx, tlSnap, el, opts);
          if (k % 3 === 0 || el >= len) {
            try { ctx.drawImage(stage, 0, 0, canvas.width, canvas.height); } catch {}
            setProgress(el / len);
            if ($('seek')) $('seek').value = String(el / len);
            $('time-label').textContent = `${fmtSec(el)} / ${fmtSec(len)}`;
          }
          k++;
          if (el >= len) { finishedNormally = true; rec.stop(); return; }
          timer = setTimeout(tick, Math.max(4, start + k * (1000 / 30) - performance.now()));
        } catch (err) {
          if (rec.state !== 'inactive') try { rec.stop(); } catch {}
          fail(err);
        }
      };
      tick();
    });
    return blob;
  } finally {
    document.removeEventListener('visibilitychange', onVis);
    clearTimeout(timer);
    clearTimeout(watchdog);
    if (rec && rec.state !== 'inactive') try { rec.stop(); } catch {}
    stream?.getTracks().forEach(tr => tr.stop());
    stage.width = 1; stage.height = 1;
  }
}

async function runExport() {
  if (exporting || !syncControls() || !tl) return;
  stopPlay(); invalidateExport();
  const tlSnap = tl;
  exporting = true; exportCancelled = false;
  $('prog-wrap').hidden = false; setProgress(0);
  syncControls(false);
  setExportLock(true);
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { wakeLock = null; }

  const q = Number($('quality').value);
  const w = q === 720 ? 720 : 1080, h = q === 720 ? 1280 : 1920;
  const bitrate = q === 720 ? 3_500_000 : 5_500_000;
  try {
    lastExportLang = videoLang();
    await ensureExportFonts(tlSnap);
    if (exportCancelled) throw Error('cancelled');
    let blob = null;
    if (window.VideoEncoder && window.VideoFrame) {
      try {
        const lib = await getMediaEngine();
        if (exportCancelled) throw Error('cancelled');
        const plans = await getOfflinePlans(lib, w, h, bitrate);
        for (const plan of plans) {
          if (exportCancelled) throw Error('cancelled');
          try { blob = await offlineExport(lib, tlSnap, w, h, bitrate, plan); break; }
          catch (err) {
            if (err.message === 'cancelled') throw err;
            console.warn(`CCESTA offline codec ${plan.codec} failed, trying next:`, err);
          }
        }
      } catch (e) {
        if (e.message === 'cancelled') throw e;
        console.warn('CCESTA globe offline export failed, falling back to MediaRecorder:', e);
      }
    }
    if (!blob) {
      if (exportCancelled) throw Error('cancelled');
      blob = await liveExport(tlSnap, w, h, bitrate);
    }
    if (exportCancelled) throw Error('cancelled');
    showExported(blob);
    curT = tlSnap.totalSec - 0.1; restartOnPlay = true;
  } catch (e) {
    if (e.message === 'cancelled') setStatus('cancelled');
    else if (e.message === 'interrupted') setStatus('interrupted', 'error');
    else if (e.message === 'unsupported') setStatus('unsupported', 'error');
    else { console.warn('CCESTA globe export error:', e); setStatus('exportErr', 'error'); }
  } finally {
    try { wakeLock?.release(); } catch {} wakeLock = null;
    exporting = false;
    $('prog-wrap').hidden = true;
    setExportLock(false);
    const latestLang = readSavedLocale();
    const nxt = latestLang || pendingExternalLang;
    pendingExternalLang = '';
    if (nxt && nxt !== lang) {
      lang = nxt;
      // Preserve a just-finished video so the user never loses an export; note language mismatch if vlang=auto.
      const keepDiffLang = Boolean(lastUrl && $('vlang').value === 'auto' && lastExportLang && lastExportLang !== videoLang());
      if (!lastUrl && $('vlang').value === 'auto') invalidateExport();
      syncUrlLang(lang);
      applyLocale();
      if (keepDiffLang) setStatus('doneOtherLang');
    }
  }
}

async function saveEndCard() {
  if (!tl || !isRouteValid() || exporting || savingCard) return;
  const trigger = document.activeElement;
  savingCard = true;
  $('card-btn').disabled = true;
  const tlSnap = tl;
  const cardKey = () => [tl === tlSnap, $('title').value, $('theme')?.value, $('unit')?.value, videoLang(), avatarMode, customAvatarUrl || ''].join('|');
  const snapKey = cardKey();
  try {
    lastExportLang = videoLang();
    await ensureExportFonts(tlSnap);
    if (exporting || cardKey() !== snapKey) return;
    const c = document.createElement('canvas'); c.width = LW; c.height = LH;
    renderGlobeFrame(c, c.getContext('2d', { alpha: false }), tlSnap, tlSnap.totalSec - 0.05, renderOpts(true));
    const blob = await new Promise(res => c.toBlob(res, 'image/png'));
    c.width = 1; c.height = 1;
    if (!blob) { setStatus('cardErr', 'error'); return; }
    if (exporting || cardKey() !== snapKey) return;
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    cardBlob = blob;
    cardUrl = URL.createObjectURL(blob);
    const dl = $('card-dl-btn');
    dl.href = cardUrl; dl.download = 'CCESTA-Recap-Card.png';
    let shareOk = false;
    try { shareOk = !!(isTouch.matches && navigator.share && navigator.canShare?.({ files: [new File([blob], 'CCESTA-Recap-Card.png', { type: 'image/png' })] })); } catch {}
    $('card-share-btn').hidden = !shareOk;
    dl.classList.toggle('is-secondary', shareOk);
    $('export-image').src = cardUrl;
    $('export-image').alt = t('cardTitle');
    if ($('card-open-btn')) $('card-open-btn').hidden = false;
    if (isTouch.matches) {
      lastPngTrigger = trigger;
      openDlg($('png-dialog'));
    } else {
      dl.click();
      setStatus('cardSaved', 'ok');
    }
  } catch (e) {
    console.warn('CCESTA end-card export error:', e);
    setStatus('cardErr', 'error');
  } finally {
    savingCard = false;
    if ($('card-btn')) $('card-btn').disabled = !isRouteValid() || exporting;
  }
}

function applyLocale() {
  document.documentElement.lang = lang;
  document.title = t('pageTitle');
  document.querySelector('.locale').setAttribute('aria-label', lang === 'zh-Hant' ? '語言' : 'Language');
  document.querySelectorAll('[data-locale]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.locale === lang)));
  document.querySelectorAll('[data-key]').forEach(el => {
    const v = t(el.dataset.key);
    if (typeof v === 'string') el.textContent = v;
  });
  const vl = videoLang();
  if (['2026 Recap', '2026 旅行回顧'].includes($('title').value)) {
    $('title').value = vl === 'zh-Hant' ? zh.titleDefault : en.titleDefault;
  }
  $('title').placeholder = vl === 'zh-Hant' ? zh.titleDefault : en.titleDefault;
  const th = getActiveTheme();
  const qs = '?lang=' + lang + (document.documentElement.dataset.theme ? '&theme=' + th : '');
  const localQs = STORAGE_OK ? '' : qs;
  $('mode-single').href = './' + localQs;
  $('mode-recap').href = 'recap.html' + localQs;
  $('mode-globe').href = 'globe.html' + localQs;
  $('mode-single').parentElement.setAttribute('aria-label', t('group'));
  $('creator-site').href = 'https://thechrisxc.com/' + qs;
  $('brand-by').href = 'https://thechrisxc.com/' + qs;
  if ($('theme-toggle')) {
    const tl = lang === 'zh-Hant' ? '切換淺色或深色模式' : 'Toggle light or dark mode';
    $('theme-toggle').setAttribute('aria-label', tl);
    $('theme-toggle').title = tl;
  }
  if ($('brand-home')) $('brand-home').href = './' + localQs;
  syncCanonical('https://ccesta.thechrisxc.com/globe.html', lang);
  if (isDlgOpen(dlg)) {
    $('confirm-title').textContent = t(dlgAction);
    $('confirm-text').textContent = t(dlgAction === 'clear' ? 'clearConfirm' : 'sampleConfirm');
    $('confirm-ok').textContent = t(dlgAction);
  }
  if ($('iab-close')) $('iab-close').setAttribute('aria-label', t('dismissNotice'));
  $('settings')?.setAttribute('aria-label', lang === 'zh-Hant' ? '行程設定' : 'Trip settings');
  $('canvas')?.setAttribute('aria-label', lang === 'zh-Hant' ? '地球動畫預覽' : 'Animated globe preview');
  $('seek')?.setAttribute('aria-label', lang === 'zh-Hant' ? '預覽時間軸' : 'Preview timeline');
  $('finished-video')?.setAttribute('aria-label', lang === 'zh-Hant' ? '已匯出的影片' : 'Exported video');
  $('prog')?.setAttribute('aria-label', lang === 'zh-Hant' ? '匯出進度' : 'Export progress');
  $('play').textContent = t(playing ? 'pause' : 'play');
  if (lastUrl) $('export-btn').textContent = t('exportAgain');
  updateAvatarUI();
  setBanner(bannerKey);
  if (statusState.key) setStatus(statusState.key, statusState.tone, ...statusState.args);
  mount();
  clearI18nPending();
}

// Events
document.querySelectorAll('[data-locale]').forEach(b => b.onclick = () => {
  if (b.dataset.locale === lang || exporting) return;
  lang = b.dataset.locale; saveLocale(lang);
  if ($('vlang').value === 'auto') invalidateExport();
  syncUrlLang(lang, !STORAGE_OK);
  applyLocale();
});
watchLocaleSync(() => lang, next => {
  if (exporting) { pendingExternalLang = next; return false; }
  lang = next;
  if ($('vlang').value === 'auto') invalidateExport();
  applyLocale();
});
$('title').oninput = () => { markEdited(); syncControls(false); };
for (const id of ['pace', 'quality', 'vlang', 'theme', 'unit']) $(id)?.addEventListener('change', () => {
  stopPlay();
  if (id === 'theme') userChoseStyle = true;
  if (id === 'vlang') {
    const vl = videoLang();
    const defT = vl === 'zh-Hant' ? zh.titleDefault : en.titleDefault;
    $('title').placeholder = defT;
    if (['2026 Recap', '2026 旅行回顧'].includes($('title').value)) $('title').value = defT;
  }
  markEdited(false);
  if (id === 'unit') mount();
  else syncControls();
});
$('safe-guide')?.addEventListener('change', () => drawPreview());
$('avatar-upload-btn')?.addEventListener('click', () => $('avatar-file')?.click());

$('avatar-file').onchange = async e => {
  const f = e.target.files[0]; if (!f) return; e.target.value = '';
  const gen = ++avatarGen;
  if (f.size > 15 * 1024 * 1024) { $('avatar-hint').textContent = t('avatarErr'); return; }
  const u = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = u; await im.decode();
    if (gen !== avatarGen || exporting) return;
    if (!im.naturalWidth || !im.naturalHeight) throw Error('zero');
    const c = document.createElement('canvas'); c.width = 192; c.height = 192;
    const sc = Math.max(192 / im.naturalWidth, 192 / im.naturalHeight);
    const iw = im.naturalWidth * sc, ih = im.naturalHeight * sc;
    c.getContext('2d').drawImage(im, (192 - iw) / 2, (192 - ih) / 2, iw, ih);
    const tb = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88));
    if (gen !== avatarGen || exporting) return;
    if (customAvatarUrl) URL.revokeObjectURL(customAvatarUrl);
    customAvatarUrl = tb ? URL.createObjectURL(tb) : c.toDataURL('image/jpeg', 0.85);
    avatarImg = c; avatarMode = 'custom';
    updateAvatarUI(); markEdited(false); drawPreview();
  } catch { if (gen === avatarGen) $('avatar-hint').textContent = t('avatarErr'); } finally { URL.revokeObjectURL(u); }
};
$('avatar-remove').onclick = () => {
  avatarGen++;
  if (avatarMode === 'sample') { try { localStorage.setItem(AVATAR_HIDE_KEY, '1'); } catch {} }
  if (customAvatarUrl) { URL.revokeObjectURL(customAvatarUrl); customAvatarUrl = null; }
  avatarMode = 'none'; avatarImg = null; updateAvatarUI(); markEdited(false); drawPreview();
};

$('add').onclick = () => {
  stopPlay(); markEdited();
  const prev = lastOf(legs)?.b || null;
  legs.push({ id: ++count, a: prev, b: null, at: prev ? prev[0] : '', bt: '', committedA: prev ? prev[0] : '', committedB: '', mode: 'flight', operator: '', customKm: '' });
  mount(`${prev ? 'g-b' : 'g-a'}-${lastOf(legs).id}`, false);
};
$('add-return').onclick = () => {
  const last = lastOf(legs); if (!last?.a || !last?.b || last.a[0] === last.b[0]) return;
  stopPlay(); markEdited();
  legs.push({ id: ++count, a: last.b, b: last.a, at: last.b[0], bt: last.a[0], committedA: last.b[0], committedB: last.a[0], mode: last.mode, operator: last.operator || '', customKm: last.customKm || '', sampleDefaults: last.sampleDefaults ? { ...last.sampleDefaults } : null });
  mount();
};

let dlgAction = 'sample';
const dlg = $('confirm-dialog');
function askConfirm(action) {
  dlgAction = action;
  $('confirm-title').textContent = t(action);
  $('confirm-text').textContent = t(action === 'clear' ? 'clearConfirm' : 'sampleConfirm');
  $('confirm-ok').textContent = t(action);
  dlg.returnValue = 'cancel'; openDlg(dlg);
}
$('sample').onclick = () => {
  if (hasNewerLiveDraft() || (!isSample && (legs.some(l => l.at || l.bt || l.operator || l.customKm) || $('title').value.trim()))) askConfirm('sample');
  else loadSample(true, true, false);
};
$('clear').onclick = () => askConfirm('clear');
dlg.addEventListener('close', () => {
  if (dlg.returnValue !== 'ok') return;
  if (dlgAction === 'clear') {
    stopPlay(); invalidateExport(); clearDraft(true); isSample = false; setBanner('');
    $('title').value = '';
    if (avatarMode === 'sample') { avatarMode = 'none'; avatarImg = null; updateAvatarUI(); }
    legs = [{ id: ++count, a: null, b: null, at: '', bt: '', committedA: '', committedB: '', mode: 'flight', operator: '', customKm: '' }];
    curT = 0; mount();
    document.getElementById(`g-a-${legs[0].id}`)?.focus();
  } else loadSample(true, true, true);
});
$('png-dialog').addEventListener('close', () => {
  $('export-image').removeAttribute('src');
  const tr = lastPngTrigger; lastPngTrigger = null;
  if (tr && tr.isConnected && !tr.disabled) tr.focus({ preventScroll: true });
});
$('card-share-btn').onclick = async () => {
  if (!cardBlob) return;
  try { await navigator.share({ files: [new File([cardBlob], 'CCESTA-Recap-Card.png', { type: 'image/png' })], title: 'CCESTA' }); }
  catch (err) { if (err?.name !== 'AbortError') $('card-dl-btn')?.click(); }
};

$('card-open-btn')?.addEventListener('click', () => {
  if (!cardUrl) return;
  lastPngTrigger = $('card-open-btn');
  $('export-image').src = cardUrl;
  $('export-image').alt = t('cardTitle');
  openDlg($('png-dialog'));
});
wireDialogs();

(() => {
  const dock = $('mobile-dock'), prev = $('preview'), exp = $('export-card');
  if (!dock || !prev || !exp || !('IntersectionObserver' in window)) return;
  let prevVis = true, expVis = false;
  const isTyping = () => Boolean(document.activeElement?.matches?.('input:not([type=checkbox]):not([type=range]):not([type=file]),select,textarea'));
  const sync = () => {
    const show = !prevVis && !expVis && !isTyping() && !document.querySelector('dialog[open]');
    dock.classList.toggle('is-visible', show);
    dock.setAttribute('aria-hidden', String(!show));
    dock.inert = !show;
  };
  const io = new IntersectionObserver(entries => {
    for (const e of entries) { if (e.target === prev) prevVis = e.isIntersecting; if (e.target === exp) expVis = e.isIntersecting; }
    sync();
  }, { threshold: .05 });
  io.observe(prev); io.observe(exp);
  document.addEventListener('focusin', sync);
  document.addEventListener('focusout', () => setTimeout(sync, 120));
  window.visualViewport?.addEventListener('resize', sync);
})();

$('play').onclick = togglePlay;
$('stage').onclick = togglePlay;
$('jump-end').onclick = () => { if (!tl) return; stopPlay(); curT = tl.totalSec - 0.05; restartOnPlay = true; drawPreview(); };
$('seek').oninput = e => { if (!tl) return; stopPlay(); restartOnPlay = false; curT = Number(e.target.value) * tl.totalSec; drawPreview(); };
$('export-btn').onclick = runExport;
$('cancel-btn').onclick = () => { exportCancelled = true; };
$('card-btn').onclick = saveEndCard;
$('share-btn').onclick = async () => {
  if (!lastBlob) return;
  try {
    const cleanMime = lastBlob.type.includes('mp4') ? 'video/mp4' : 'video/webm';
    await navigator.share({ files: [new File([lastBlob], lastName, { type: cleanMime })], title: 'CCESTA Travel Recap' });
  } catch (err) {
    if (err?.name !== 'AbortError') $('download-btn')?.click();
  }
};
window.addEventListener('beforeunload', e => { if (exporting) { e.preventDefault(); e.returnValue = ''; } });

const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

initTheme(th => {
  const qs = '?lang=' + lang + (document.documentElement.dataset.theme ? '&theme=' + th : '');
  const localQs = STORAGE_OK ? '' : qs;
  $('creator-site').href = 'https://thechrisxc.com/' + qs;
  $('brand-by').href = 'https://thechrisxc.com/' + qs;
  $('mode-single').href = './' + localQs;
  $('mode-recap').href = 'recap.html' + localQs;
  $('mode-globe').href = 'globe.html' + localQs;
  if ($('brand-home')) $('brand-home').href = './' + localQs;
  if (ready && isSample && !exporting && !userChoseStyle && $('theme')) {
    const targetStyle = th === 'light' ? 'linen' : 'obsidian';
    if ($('theme').value !== targetStyle) {
      $('theme').value = targetStyle;
      invalidateExport();
      syncControls();
    }
  }
});
if (isBackForwardNav()) syncUrlLang(lang);
applyLocale();
initIabBanner();
(async () => {
  try {
    const [airData, worldRaw, flagMeta, flagImg, sp, av, relief] = await Promise.all([
      fetch('airports.json').then(r => { if (!r.ok) throw Error(); return r.json(); }),
      fetch('world.json').then(r => { if (!r.ok) throw Error(); return r.json(); }),
      fetch('flags.json').then(r => { if (!r.ok) throw Error(); return r.json(); }),
      loadImg('flags.webp'),
      loadTransportSprites(),
      loadImg('sample-avatar.webp').catch(() => null),
      loadImg('relief.webp').catch(()=>null),
      new Promise((ok, no) => { logo.onload = ok; logo.onerror = no; logo.src = 'ccesta.png?v=2'; }),
      document.fonts?.load('400 30px Inter').catch(() => {}),
      document.fonts?.load('700 80px Inter').catch(() => {})
    ]);
    places = [...EXTRA_CITIES, ...airData];
    byCode = new Map(places.map(p => [p[0], p]));
    world = decodeWorld(worldRaw); world.relief = relief;
    flags = { img: flagImg, w: flagMeta.w, h: flagMeta.h, cols: flagMeta.cols, index: new Map(flagMeta.codes.map((c, i) => [c, i])) };
    sprites = sp;
    sampleAvatarImg = av;
    if (avatarMode === 'sample') avatarImg = av;
    ready = true;
    updateAvatarUI();
    if (!tryRestoreDraft()) {
      if ($('theme')) $('theme').value = getActiveTheme() === 'light' ? 'linen' : 'obsidian';
      loadSample(false);
    }
  } catch (e) {
    console.error('CCESTA globe init error:', e);
    loadFailed = true; syncControls();
  }
})();
