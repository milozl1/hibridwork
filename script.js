// === REFERINȚE ELEMENTE HTML ===
const calendarGrid = document.getElementById("calendarGrid");
const monthTitle = document.getElementById("monthTitle");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const toggleThemeBtn = document.getElementById("toggleThemeBtn");
const userProfileDiv = document.getElementById("userProfile");
const resetBtn = document.getElementById("resetBtn");
const bulkOfficeBtn = document.getElementById("bulkOfficeBtn");
const bulkHomeBtn = document.getElementById("bulkHomeBtn");
const holidayDate = document.getElementById("holidayDate");
const holidayName = document.getElementById("holidayName");
const addHolidayBtn = document.getElementById("addHolidayBtn");
const customHolidaysList = document.getElementById("customHolidaysList");
const clearHolidaysBtn = document.getElementById('clearHolidaysBtn');
const toggleCustomHolidaysSec = document.getElementById('toggleCustomHolidaysSec');
const toggleFilterSec = document.getElementById('toggleFilterSec');
const customHolidaysCard = document.getElementById('customHolidaysCard');
const filterCard = document.getElementById('filterCard');
const filterType = document.getElementById("filterType");
const filterUser = document.getElementById("filterUser");
const filterBtn = document.getElementById("filterBtn");
const resetFilterBtn = document.getElementById("resetFilterBtn");
const statsBtn = document.getElementById("statsBtn");
const statsContainer = document.getElementById("statsContainer");
const toggleTeamViewBtn = document.getElementById("toggleTeamViewBtn");
const collapseSidebarBtn = document.getElementById('collapseSidebarBtn');
const exportCsvBtn = document.getElementById("exportCsvBtn");
const exportIcsBtn = document.getElementById("exportIcsBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsModal = document.getElementById("settingsModal");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");
const maxHomeDaysInput = document.getElementById("maxHomeDaysInput");
const workOfficeSelect = document.getElementById("workOfficeSelect");
const settingsForm = document.getElementById('settingsForm');
const settingsError = document.getElementById('settingsError');
const settingsSavedStatus = document.getElementById('settingsSavedStatus');
const localeDateFormatSelect = document.getElementById("localeDateFormatSelect");
const autoSaveToggle = document.getElementById("autoSaveToggle");
// New advanced settings inputs
const showOfficeReqToggle = document.getElementById('showOfficeReqToggle');
const adaptiveDebounceToggle = document.getElementById('adaptiveDebounceToggle');
const baseDebounceInput = document.getElementById('baseDebounceInput');
const minDebounceInput = document.getElementById('minDebounceInput');
const maxDebounceInput = document.getElementById('maxDebounceInput');
const loadingOverlay = document.getElementById("loadingOverlay");
const teamView = { checked: false };
const massModeToggleBtn = document.getElementById('massModeToggleBtn');
const selectionModeSelect = document.getElementById('selectionModeSelect');
const mainContent = document.querySelector('.main-content');
const personalViewBtn = document.getElementById('personalViewBtn');
const todayBtn = document.getElementById('todayBtn');
const massSelectionBar = document.getElementById('massSelectionBar');
const massSelectionStatus = document.getElementById('massSelectionStatus');
const applyMassBtn = document.getElementById('applyMassBtn');
// Explicit global user holder to avoid implicit global usage
let user = null;
// Reactivare buton comutare vizualizare echipă/personală
async function setCalendarView(showTeam){
  teamView.checked = showTeam;
  calendarState = null;
  personalViewBtn?.setAttribute('aria-pressed', String(!showTeam));
  toggleTeamViewBtn?.setAttribute('aria-pressed', String(showTeam));
  document.body.classList.toggle('team-view-active', showTeam);
  await generateCalendar(getCurrentDate());
}
toggleTeamViewBtn?.addEventListener('click', () => setCalendarView(!teamView.checked));
personalViewBtn?.addEventListener('click', () => setCalendarView(false));
// Sidebar collapse/expand
const sidebarEl = document.querySelector('.sidebar');
if(sidebarEl){
  const wasOpen = localStorage.getItem('calendar-sidebar-open')==='1';
  mainContent.classList.toggle('sidebar-closed', !wasOpen);
  mainContent.classList.toggle('sidebar-open', wasOpen);
  collapseSidebarBtn?.setAttribute('aria-expanded', String(wasOpen));
}
collapseSidebarBtn?.addEventListener('click', ()=>{
  const isOpen = mainContent.classList.toggle('sidebar-open');
  mainContent.classList.toggle('sidebar-closed', !isOpen);
  localStorage.setItem('calendar-sidebar-open', isOpen ? '1':'0');
  collapseSidebarBtn.setAttribute('aria-expanded', String(isOpen));
  if(isOpen) document.getElementById('filterType')?.focus();
});
// Sidebar rail quick actions (Filter/Reset) visible only in collapsed mode
function ensureRailQuickActions(){
  if(!sidebarEl) return;
  const collapsed = sidebarEl.classList.contains('sidebar--collapsed');
  let rail = document.getElementById('railQuickActions');
  if(!collapsed){ if(rail) rail.remove(); return; }
  if(!rail){
    rail = document.createElement('div');
    rail.id = 'railQuickActions';
    rail.className = 'rail-actions';
    rail.style.cssText = 'display:flex;gap:6px;justify-content:center;padding:6px;';
    // Insert at the top of the sidebar for quick access
    sidebarEl.insertBefore(rail, sidebarEl.firstChild);
  }
  // Always ensure collapsed rail contains only the Expand control
  rail.innerHTML = `
    <button id=\"railExpandBtn\" class=\"icon-btn\" title=\"${t('expandSidebar')}\"><span class=\"material-icons\">chevron_right</span></button>
  `;
  // Wire proxy actions
  const re = document.getElementById('railExpandBtn'); if(re){ re.onclick = ()=>{ if(collapseSidebarBtn) collapseSidebarBtn.click(); else { sidebarEl.classList.remove('sidebar--collapsed'); localStorage.setItem('calendar-sidebar-collapsed','0'); ensureRailQuickActions(); updateRailTitles(); } }; }
}
function updateRailTitles(){
  const rx=document.getElementById('railExpandBtn'); if(rx) rx.title = t('expandSidebar');
}
// Language button handler (toggle RO/EN)
const langBtnEl = document.getElementById('langBtn');
if(langBtnEl){
  langBtnEl.addEventListener('click', async ()=>{
    const next = currentLang === 'ro' ? 'en' : 'ro';
    setLang(next);
    // Invalidate diff snapshot so we rebuild structure with new text
    calendarState = null;
    await generateCalendar(getCurrentDate());
  });
}
// Month navigation (restored)
if(prevBtn){
  prevBtn.addEventListener('click', async ()=>{
    const cd = getCurrentDate();
    const nd = new Date(cd.getFullYear(), cd.getMonth()-1, 1);
    window.calendarStore.setCurrentDate(nd);
    calendarState = null; await generateCalendar(nd);
  });
}
if(nextBtn){
  nextBtn.addEventListener('click', async ()=>{
    const cd = getCurrentDate();
    const nd = new Date(cd.getFullYear(), cd.getMonth()+1, 1);
    window.calendarStore.setCurrentDate(nd);
    calendarState = null; await generateCalendar(nd);
  });
}
todayBtn?.addEventListener('click', async ()=>{
  const today = new Date();
  const next = new Date(today.getFullYear(), today.getMonth(), 1);
  window.calendarStore.setCurrentDate(next);
  calendarState = null;
  await generateCalendar(next);
  window.officePlan.selectDay(today.getDate());
});
// Help modal elements (user guide)
const keyboardHelpBtn = document.getElementById('keyboardHelpBtn');
const helpModal = document.getElementById('helpModal');
const helpBody = document.getElementById('helpBody');
const closeHelpBtn = document.getElementById('closeHelpBtn');
let lastKbHelpDismiss = parseInt(localStorage.getItem('calendar-kbhelp-dismiss')||'0',10);
const KB_HELP_AUTO_DELAY = 1000 * 60 * 60 * 24 * 14; // 14 zile

function renderHelpContent(){
  if(!helpBody) return;
  const lang = window.currentLang || 'ro';
  const TR = window.translations[lang] || window.translations['ro'];
  const H = TR.help || {};
  const S = (H.sections)||{};
  const titleEl = document.getElementById('helpTitle'); if(titleEl) titleEl.textContent = (H.title || 'Help');
  const toc = H.toc || {};
  helpBody.innerHTML = `
    <nav class="help-toc" aria-label="${H.title||'Help'}">
      ${['intro','quickStart','actionBar','dayModes','multiselect','profile','team','exports','settings','shortcuts','faq'].map(key=> toc[key]? `<a href="#help-${key}"><span class="material-icons">bookmark</span>${toc[key]}</a>`:'').join('')}
    </nav>
    ${S.intro? `<div class="help-section" id="help-intro"><div class="help-media"><span class="material-icons">lightbulb</span></div><div class="help-text"><h4>${S.intro.title}</h4><p>${S.intro.desc||''}</p></div></div>`:''}
    ${S.quickstart? `<div class="help-section" id="help-quickStart"><div class="help-media"><span class="material-icons">rocket_launch</span></div><div class="help-text"><h4>${S.quickstart.title}</h4>${Array.isArray(S.quickstart.steps)? `<ol class="help-list">${S.quickstart.steps.map(st=>`<li>${st}</li>`).join('')}</ol>`:''}</div></div>`:''}
    <div class="help-section">
      <div class="help-media"><span class="material-icons">calendar_month</span></div>
      <div class="help-text">
        <h4 id="help-calendar">${(S.calendar&&S.calendar.title) || 'Calendar'}</h4>
        <p>${(S.calendar&&S.calendar.desc) || ''}</p>
      </div>
    </div>
    <div class="help-section">
      <div class="help-media"><span class="material-icons">touch_app</span></div>
      <div class="help-text">
        <h4 id="help-dayModes">${(S.selection&&S.selection.title) || ''}</h4>
        <p>${(S.selection&&S.selection.desc) || ''}</p>
        ${S.selection&&Array.isArray(S.selection.bullets)? `<ul class="help-list">${S.selection.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>`:''}
      </div>
    </div>
    ${S.daymodes? `<div class="help-section"><div class="help-media"><span class="material-icons">toggle_on</span></div><div class="help-text"><h4>${S.daymodes.title}</h4><div class="help-grid">${(S.daymodes.items||[]).map(it=>`<div class="help-card"><span class="material-icons">check_circle</span><div><div style="font-weight:600;">${it.title}</div><div>${it.desc}</div></div></div>`).join('')}</div></div></div>`:''}
    ${S.actionbar? `<div class="help-section" id="help-actionBar"><div class="help-media"><span class="material-icons">view_week</span></div><div class="help-text"><h4>${S.actionbar.title}</h4><div class="help-grid">${(S.actionbar.items||[]).map(it=>`<div class="help-card"><span class="material-icons">${it.icon||'info'}</span><div><div style="font-weight:600;">${it.title}</div><div>${it.desc||''}</div></div></div>`).join('')}</div></div></div>`:''}
    <div class="help-section">
      <div class="help-media"><span class="material-icons">select_all</span></div>
      <div class="help-text">
        <h4 id="help-multiselect">${(S.multiselect&&S.multiselect.title) || ''}</h4>
        <p>${(S.multiselect&&S.multiselect.desc) || ''}</p>
      </div>
    </div>
    <div class="help-section">
      <div class="help-media"><span class="material-icons">insights</span></div>
      <div class="help-text">
        <h4 id="help-profile">${(S.profile&&S.profile.title) || ''}</h4>
        <p>${(S.profile&&S.profile.desc) || ''}</p>
      </div>
    </div>
    <div class="help-section">
      <div class="help-media"><span class="material-icons">group</span></div>
      <div class="help-text">
        <h4 id="help-team">${(S.team&&S.team.title) || ''}</h4>
        <p>${(S.team&&S.team.desc) || ''}</p>
      </div>
    </div>
    <div class="help-section">
      <div class="help-media"><span class="material-icons">get_app</span></div>
      <div class="help-text">
        <h4 id="help-exports">${(S.exports&&S.exports.title) || ''}</h4>
        <p>${(S.exports&&S.exports.desc) || ''}</p>
      </div>
    </div>
    <div class="help-section">
      <div class="help-media"><span class="material-icons">settings</span></div>
      <div class="help-text">
        <h4 id="help-settings">${(S.settings&&S.settings.title) || (TR.settings||'Settings')}</h4>
        <p>${(S.settings&&S.settings.desc) || ''}</p>
      </div>
    </div>
    <div class="help-section">
      <div class="help-media"><span class="material-icons">keyboard</span></div>
      <div class="help-text">
        <h4 id="help-shortcuts">${(S.shortcuts&&S.shortcuts.title) || ''}</h4>
        ${S.shortcuts&&Array.isArray(S.shortcuts.bullets)? `<ul class="help-list">${S.shortcuts.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>`:''}
      </div>
    </div>
    ${S.faq? `<div class="help-section" id="help-faq"><div class="help-media"><span class="material-icons">quiz</span></div><div class="help-text"><h4>${S.faq.title}</h4>${Array.isArray(S.faq.qas)? S.faq.qas.map(qa=>`<div class="help-card"><span class="material-icons">help_outline</span><div><div style="font-weight:600;">${qa.q}</div><div>${qa.a}</div></div></div>`).join(''): ''}</div></div>`:''}
  `;
}

function openHelp(){ if(helpModal){ renderHelpContent(); helpModal.classList.remove('hidden'); } }
function closeHelp(){ if(helpModal){ helpModal.classList.add('hidden'); localStorage.setItem('calendar-kbhelp-dismiss', Date.now().toString()); } }
if(keyboardHelpBtn){ keyboardHelpBtn.addEventListener('click', openHelp); }
if(closeHelpBtn){ closeHelpBtn.addEventListener('click', closeHelp); }
if(helpModal){ helpModal.addEventListener('mousedown', (e)=>{ if(e.target===helpModal) closeHelp(); }); }
// Expose openHelp for footer
window.openHelp = openHelp;

// Footer renderer (fallback if setLang runs before DOMContentLoaded)
function renderFooter(){
  const footer = document.getElementById('pageFooter'); if(!footer) return;
  const L = translations[currentLang] || translations['ro'];
  const year = new Date().getFullYear();
  footer.innerHTML = `
    <div class="footer-wrap">
      <div class="brand">
        <span class="logo" aria-hidden="true"></span>
        <span class="name">${L.footerBrand || 'Hybrid Office Planner'}</span>
      </div>
      <div class="links" role="navigation" aria-label="Footer actions">
        <button id="ftHelpBtn" class="icon-btn footer-link-label" title="${(L.help&&L.help.title)||L.footerLinks?.help||'Help'}"><span aria-hidden="true">?</span></button>
        <button id="ftCsvBtn" class="icon-btn footer-link-label" title="${L.footerLinks?.csv || L.exportCsv}"><span aria-hidden="true">CSV</span></button>
        <button id="ftIcsBtn" class="icon-btn footer-link-label" title="${L.footerLinks?.ics || (L.exportOooIcs||L.exportIcs)}"><span aria-hidden="true">OOO</span></button>
        <button id="ftSettingsBtn" class="icon-btn footer-link-label" title="${L.footerLinks?.settings || L.settings}"><span aria-hidden="true">⚙</span></button>
      </div>
    </div>
    <div class="footer-wrap" style="grid-template-columns:1fr; gap:6px;">
      <div class="meta">${L.footerMeta || ''}</div>
      <div class="meta meta-copy">© ${year} Zlatan Milosevic</div>
    </div>`;
  const hb=document.getElementById('ftHelpBtn'); if(hb){ hb.onclick = ()=> openHelp(); }
  const cb=document.getElementById('ftCsvBtn'); if(cb){ cb.onclick = ()=>{ const b=document.getElementById('exportCsvBtn'); if(b) b.click(); }; }
  const ib=document.getElementById('ftIcsBtn'); if(ib){ ib.onclick = ()=>{ const b=document.getElementById('exportIcsBtn'); if(b) b.click(); }; }
  const sb=document.getElementById('ftSettingsBtn'); if(sb){ sb.onclick = ()=>{ const b=document.getElementById('settingsBtn'); if(b) b.click(); }; }
}

// === VARIABILE GLOBALE (MIGRARE spre calendarStore) ===
function getUser(){ return (window.calendarStore && window.calendarStore.getState().user) || null; }
function getCurrentDate(){ return (window.calendarStore && window.calendarStore.getState().currentDate) || new Date(); }
let maxHomeDays = 12;
let selectedOfficeId = '';
let profileSelections = [];
function homeLimitKey(username){ return `calendar-max-home:${username}`; }
function officeKey(username){ return `calendar-office:${username}`; }
function officeTarget(weekdays, homeLimit, vacation, legalHolidays){
  return Math.max(0, weekdays - homeLimit - vacation - legalHolidays);
}
window.officeTarget = officeTarget;
// weekView functionality removed per request
let autoSave = (localStorage.getItem('calendar-autosave')||'1')==='1';
let dateFormat = localStorage.getItem('calendar-date-format') || 'yyyy-mm-dd';
let selectionMode = localStorage.getItem('calendar-selection-mode') || 'dropdown';
// Advanced configurable settings (persisted in localStorage)
let showOfficeReq = (localStorage.getItem('calendar-show-office-req')||'1')==='1';
let adaptiveDebounce = (localStorage.getItem('calendar-adaptive-debounce')||'1')==='1';
let baseDebounce = parseInt(localStorage.getItem('calendar-base-debounce')||'400',10);
let minDebounce = parseInt(localStorage.getItem('calendar-min-debounce')||'250',10);
let maxDebounce = parseInt(localStorage.getItem('calendar-max-debounce')||'1400',10);
// Diff/render snapshot & custom holidays (may be reset on view/lang changes)
let calendarState = null;
let calendarRequest = 0;
let customHolidays = {};
// Team-view: currently selected user in legend (for highlight)
let selectedLegendUser = null;
if(isNaN(baseDebounce)) baseDebounce = 400;
if(isNaN(minDebounce)) minDebounce = 250;
if(isNaN(maxDebounce)) maxDebounce = 1400;
// Relationship clamping
if(minDebounce < 50) minDebounce = 50;
if(maxDebounce <= minDebounce) maxDebounce = minDebounce + 50;
if(baseDebounce < minDebounce) baseDebounce = minDebounce;
if(baseDebounce > maxDebounce) baseDebounce = maxDebounce;
// Mass edit state (reintroduced after refactor rollback)
let explicitMassMode = false; // toggled via button / keyboard
let massEditActive = false;   // drag in progress
let mouseDown = false;
let selectedMass = [];
let lastEntered = -1;
let docMouseUpHandler = null;
function clearMassSelection(){
  selectedMass.forEach(idx=>{
    const cell=document.querySelector(`#calendarGrid .day[data-idx='${idx}']`);
    if(cell) cell.classList.remove('selected-mass');
  });
  selectedMass = [];
  const popup=document.getElementById('massEditPopup'); if(popup) popup.remove();
  updateMassSelectionUi();
}
function updateMassSelectionUi(){
  if(!massSelectionBar) return;
  massSelectionBar.hidden = !explicitMassMode;
  if(massSelectionStatus){
    massSelectionStatus.textContent = selectedMass.length
      ? `${selectedMass.length} ${t('selectedDays')}`
      : t('selectionPrompt');
  }
  if(applyMassBtn) applyMassBtn.disabled = selectedMass.length===0;
}
let saveDebounceMs = baseDebounce;
let saveTimer = null;
let lastSaveStarted = 0;
let recentSaves = []; // timestamps for adaptive debounce
const autosaveStatusEl = document.getElementById('autosaveStatus');
const manualSaveBtn = document.getElementById('manualSaveBtn');
const retrySaveBtn = document.getElementById('retrySaveBtn');
// Months now provided through translations (monthsShort / monthsFull) to enable i18n
const months = null; // legacy placeholder (avoid accidental use)

// === UTILITARE ===
function pad(n) { return n < 10 ? "0" + n : n; }
function dateStr(y, m, d) { return `${y}-${pad(m)}-${pad(d)}`; }
function isToday(date) {
  const t = new Date();
  return date.getFullYear() === t.getFullYear() && date.getMonth() === t.getMonth() && date.getDate() === t.getDate();
}
function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}
function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const h = Math.abs(hash) % 360;
  return `hsl(${h},70%,70%)`;
}

// Aplica stil vizual pentru o selecție (centralizăm logica pentru consecvență)
function applyVisualState(cell, value){
  if(!cell) return;
  // Clean legacy classes
  cell.classList.remove('worked-office','free','remote-work');
  if(cell.classList.contains('legal-holiday')){ cell.setAttribute('data-state', 'holiday'); }
  else if(value){ cell.setAttribute('data-state', value); }
  else { cell.removeAttribute('data-state'); }
  // Remove previous textual badge
  const oldBadge = cell.querySelector('.state-badge'); if(oldBadge) oldBadge.remove();
  if(selectionMode==='cycle' && value){
    const badge = document.createElement('span');
    badge.className = `state-badge state-${value}`;
    badge.textContent = t(value, value);
    cell.appendChild(badge);
  }
}
function formatDateForExport(y,m,d){
  const map = { yyyy: y.toString(), mm: pad(m), dd: pad(d)};
  if(dateFormat==='dd.mm.yyyy') return `${map.dd}.${map.mm}.${map.yyyy}`;
  if(dateFormat==='mm/dd/yyyy') return `${map.mm}/${map.dd}/${map.yyyy}`;
  return `${map.yyyy}-${map.mm}-${map.dd}`;
}

// === SĂRBĂTORI ===
const holidaysRO = {
  // 2025
  "2025-01-01": "Anul Nou",
  "2025-01-02": "Anul Nou (a doua zi)",
  "2025-01-24": "Ziua Unirii Principatelor Române",
  "2025-04-20": "Paște Ortodox",
  "2025-04-21": "Paște Ortodox (a doua zi)",
  "2025-05-01": "Ziua Muncii",
  "2025-06-08": "Rusalii (Cincizecime)",
  "2025-06-09": "Rusalii (a doua zi)",
  "2025-08-15": "Adormirea Maicii Domnului",
  "2025-11-30": "Sfântul Andrei",
  "2025-12-01": "Ziua Națională a României",
  "2025-12-25": "Crăciunul",
  "2025-12-26": "Crăciunul (a doua zi)",
  // 2026
  "2026-01-01": "Anul Nou",
  "2026-01-02": "Anul Nou (a doua zi)",
  "2026-01-06": "Boboteaza",
  "2026-01-07": "Sfântul Ioan Botezătorul",
  "2026-01-24": "Ziua Unirii Principatelor Române",
  "2026-04-10": "Paște Ortodox (Vinerea Mare)",
  "2026-04-12": "Paște Ortodox",
  "2026-04-13": "Paște Ortodox (a doua zi)",
  "2026-05-01": "Ziua Muncii",
  "2026-05-31": "Rusalii",
  "2026-06-01": "Rusalii (a doua zi) / Ziua Copilului",
  "2026-08-15": "Adormirea Maicii Domnului",
  "2026-11-30": "Sfântul Andrei",
  "2026-12-01": "Ziua Națională a României",
  "2026-12-25": "Crăciunul",
  "2026-12-26": "Crăciunul (a doua zi)",
  // 2027

  "2027-01-01": "Anul Nou",
  "2027-01-02": "Anul Nou (a doua zi)",
  "2027-01-06": "Boboteaza",
  "2027-01-07": "Sfântul Ioan Botezătorul",
  "2027-01-24": "Ziua Unirii Principatelor Române",
  "2027-04-30": "Vinerea Mare",
  "2027-05-01": "Ziua Muncii",
  "2027-05-02": "Paște Ortodox",
  "2027-05-03": "Paște Ortodox (a doua zi)",
  "2027-06-01": "Ziua Copilului",
  "2027-06-20": "Rusalii",
  "2027-06-21": "Rusalii (a doua zi)",
  "2027-08-15": "Adormirea Maicii Domnului",
  "2027-11-30": "Sfântul Andrei",
  "2027-12-01": "Ziua Națională a României",
  "2027-12-25": "Crăciunul",
  "2027-12-26": "Crăciunul (a doua zi)"
};
// Publish holidays for other modules (e.g., stats.js)
window.holidaysRO = holidaysRO;
// Sărbători personalizate doar pentru utilizatorul curent
function getCustomHolidays() {
  try {
    const u = getUser() || user || 'anon';
    return JSON.parse(sessionStorage.getItem("customHolidays_" + u) || "{}");
  } catch { return {}; }
}
// === CUSTOM HOLIDAYS RENDER & CRUD (restored) ===
function renderCustomHolidays(){
  if(!customHolidaysList) return;
  customHolidaysList.innerHTML = '';
  const entries = Object.entries(customHolidays||{}).sort((a,b)=> a[0].localeCompare(b[0]));
  if(!entries.length){
    const empty = document.createElement('div'); empty.className='u-muted'; empty.style.fontSize='12px'; empty.textContent = '—'; customHolidaysList.appendChild(empty); return;
  }
  entries.forEach(([date, name])=>{
    const row=document.createElement('div'); row.className='custom-holiday-row'; row.style.display='flex'; row.style.alignItems='center'; row.style.justifyContent='space-between'; row.style.gap='6px'; row.style.margin='2px 0';
    const label=document.createElement('span'); label.textContent = `${date} · ${name}`; label.style.fontSize='12px'; label.style.flex='1';
    const del=document.createElement('button'); del.className='icon-btn small'; del.type='button'; del.innerHTML='<span class="material-icons" style="font-size:16px;">delete</span>'; del.title='Șterge';
    del.onclick = ()=>{
      const map = getCustomHolidays(); delete map[date];
      const u = getUser() || user || 'anon'; sessionStorage.setItem('customHolidays_'+u, JSON.stringify(map));
      customHolidays = map; renderCustomHolidays();
      // Re-gen calendar to apply changes visually
      generateCalendar(getCurrentDate());
    };
    row.appendChild(label); row.appendChild(del); customHolidaysList.appendChild(row);
  });
}
if(clearHolidaysBtn){
  clearHolidaysBtn.addEventListener('click', ()=>{
    const u = getUser() || user || 'anon';
    if(!confirm(t('confirmReset')||'Ștergi toate selecțiile pentru această lună?')) return;
    sessionStorage.setItem('customHolidays_'+u, JSON.stringify({}));
    customHolidays = {};
    renderCustomHolidays();
    generateCalendar(getCurrentDate());
  });
}
// Collapsible sections (with optional persistence key)
function toggleSection(btn, card, storageKey){
  if(!btn || !card) return;
  const expanded = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', (!expanded).toString());
  const icon = btn.querySelector('.material-icons'); if(icon) icon.textContent = expanded? 'expand_more':'expand_less';
  card.classList.toggle('collapsed', expanded);
  // Persist state if key provided (1 = collapsed, 0 = expanded)
  if(storageKey){ try { localStorage.setItem(storageKey, expanded? '1':'0'); } catch(e){} }
  if(!expanded){ // expanding: ensure max-height large for animation
    card.style.maxHeight = card.scrollHeight + 'px';
    setTimeout(()=>{ card.style.maxHeight = ''; }, 250);
  } else {
    card.style.maxHeight = card.scrollHeight + 'px';
    requestAnimationFrame(()=>{ card.style.maxHeight = '0px'; });
    setTimeout(()=>{ card.style.maxHeight = ''; }, 260);
  }
}
// Initialize section collapsed states from localStorage
function initSectionState(btn, card, storageKey){
  if(!btn || !card) return;
  const collapsed = localStorage.getItem(storageKey) === '1';
  if(collapsed){
    btn.setAttribute('aria-expanded','false');
    const ic = btn.querySelector('.material-icons'); if(ic) ic.textContent = 'expand_more';
    card.classList.add('collapsed');
  }
}
if(toggleCustomHolidaysSec && customHolidaysCard){
  initSectionState(toggleCustomHolidaysSec, customHolidaysCard, 'calendar-sec-customHolidays-collapsed');
  toggleCustomHolidaysSec.addEventListener('click', ()=> toggleSection(toggleCustomHolidaysSec, customHolidaysCard, 'calendar-sec-customHolidays-collapsed'));
}
if(toggleFilterSec && filterCard){
  initSectionState(toggleFilterSec, filterCard, 'calendar-sec-filter-collapsed');
  toggleFilterSec.addEventListener('click', ()=> toggleSection(toggleFilterSec, filterCard, 'calendar-sec-filter-collapsed'));
}
if(addHolidayBtn){
  addHolidayBtn.addEventListener('click', ()=>{
    if(!holidayDate || !holidayName) return;
    const d = holidayDate.value.trim(); const n = holidayName.value.trim();
    if(!d || !n) return;
    const map = getCustomHolidays(); map[d]=n; const u=getUser()||user||'anon'; sessionStorage.setItem('customHolidays_'+u, JSON.stringify(map));
    customHolidays = map; holidayDate.value=''; holidayName.value=''; renderCustomHolidays(); generateCalendar(getCurrentDate());
  });
}
function renderUserProfile(selections){
  const user = getUser(); if(!user) return;
  profileSelections = selections;
  const stats = {office:0, home:0, vacation:0};
  const cd = getCurrentDate(); const year = cd.getFullYear(); const month = cd.getMonth();
  const daysInMonth = new Date(year, month+1,0).getDate();
  const legalHolidayIndexes = new Set();
  for(let d=1; d<=daysInMonth; d++){
    if(holidaysRO[dateStr(year, month+1, d)]) legalHolidayIndexes.add(d-1);
  }
  if(Array.isArray(selections)){
    selections.forEach((value, index)=>{
      if(legalHolidayIndexes.has(index) || stats[value]===undefined) return;
      if(isWeekend(new Date(year, month, index+1))) return;
      stats[value]++;
    });
  }
  let workingWeekdays = 0;
  let legalHolidaysWorkdays = 0;
  for(let d=1; d<=daysInMonth; d++){
    const dateObj = new Date(year, month, d);
    if(isWeekend(dateObj)) continue;
    workingWeekdays++;
    if(holidaysRO[dateStr(year, month+1, d)]) legalHolidaysWorkdays++;
  }
  // Office target = Mon–Fri − saved Home limit − vacation − legal workday holidays.
  const dynamicOfficeTarget = officeTarget(workingWeekdays, maxHomeDays, stats.vacation, legalHolidaysWorkdays);
  const dynamicOfficeRemaining = Math.max(0, dynamicOfficeTarget - stats.office);
  const zileRamaseHome = Math.max(0, maxHomeDays - stats.home);
  const targetLabel = `${workingWeekdays} ${t('workingDaysInMonth')} − ${legalHolidaysWorkdays} ${t('holidays')} − ${stats.vacation} ${t('vacation')} − ${maxHomeDays} ${t('homeLimitShort')} = ${dynamicOfficeTarget}`;
  const esc = (value)=> String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const reqInfo = document.getElementById('officeReqInfo');
  reqInfo.hidden = !showOfficeReq;
  reqInfo.textContent = `${t('officeRequiredDynamic')}: ${targetLabel}. ${t('targetDeductionNote')}`;
  const displayName = getUserDisplayName(user);
  const initials = getUserInitials(user);
  const officePct = dynamicOfficeTarget ? Math.min(100, Math.round((stats.office / dynamicOfficeTarget)*100)) : 100;
  const homePct = maxHomeDays ? Math.min(100, Math.round((stats.home/maxHomeDays)*100)) : 0;
  const warnHome = stats.home>maxHomeDays;
  userProfileDiv.className='profile-host panel fade-in';
  userProfileDiv.innerHTML = `
    <div class="profile-card-v2" data-view="profile" aria-label="${t('profile')}">
      <header class="profile-card-header">
        <div class="profile-identity">
          <div class="profile-avatar" aria-hidden="true"></div>
          <div>
            <span class="profile-kicker">${t('personalSummary')}</span>
            <h2 class="profile-name"></h2>
            <p>${t('monthsFull')[month]} ${year}</p>
          </div>
        </div>
        <button id="logoutBtn" class="profile-logout" type="button">${t('logout')}</button>
      </header>
      <div class="profile-primary">
        <div class="office-progress" style="--office-progress:${officePct}">
          <div class="office-progress-ring">
            <span>${stats.office}</span>
            <small>${officePct}%</small>
          </div>
          <div class="office-progress-copy">
            <span>${t('plannedOffice')}</span>
            <strong>${dynamicOfficeRemaining} ${t('remainingLabel').toLowerCase()}</strong>
            <p class="target-equation" title="${esc(targetLabel)}">${t('officeTarget')}: ${dynamicOfficeTarget}</p>
          </div>
        </div>
        <div class="home-limit-card${warnHome ? ' is-over-limit' : ''}">
          <span>${t('home')}</span>
          <strong>${stats.home}<small> / ${maxHomeDays}</small></strong>
          <div class="home-limit-track" role="progressbar" aria-valuemin="0" aria-valuemax="${maxHomeDays}" aria-valuenow="${stats.home}">
            <span style="width:${homePct}%"></span>
          </div>
          <p>${warnHome ? t('daysHomeExceeded') : `${t('remainingLabel')}: ${zileRamaseHome}`}</p>
        </div>
      </div>
      <div class="target-ledger" aria-label="${esc(targetLabel)}">
        <p class="target-ledger-title">${t('targetBreakdown')}</p>
        <ol>
          <li title="${esc(t('workingDaysInMonthTip'))}"><strong>${workingWeekdays}</strong><span>${t('ledgerWeekdays')}</span></li>
          <li class="is-minus" title="${esc(t('legalWorkdayHolidays'))}"><strong>−${legalHolidaysWorkdays}</strong><span>${t('holidays')}</span></li>
          <li class="is-minus" title="${esc(t('vacation'))}"><strong>−${stats.vacation}</strong><span>${t('vacation')}</span></li>
          <li class="is-minus" title="${esc(t('maxHomeDays'))}"><strong>−${maxHomeDays}</strong><span>${t('homeLimitShort')}</span></li>
          <li class="is-result" title="${esc(t('adjustedOfficeRequirement'))}"><strong>${dynamicOfficeTarget}</strong><span>${t('ledgerTarget')}</span></li>
        </ol>
        <p class="target-ledger-note">${t('targetDeductionNote')}</p>
      </div>
    </div>`;
  userProfileDiv.querySelector('.profile-name').textContent = displayName;
  userProfileDiv.querySelector('.profile-avatar').textContent = initials;
  // Wire logout button
  try {
    const logoutBtnEl = document.getElementById('logoutBtn');
    if(logoutBtnEl){
      logoutBtnEl.onclick = ()=>{
        try { sessionStorage.removeItem('calendar-current-user'); } catch(_) {}
        if(window.calendarStore && typeof window.calendarStore.setUser === 'function'){
          window.calendarStore.setUser(null);
        }
        window.location.href = 'auth.html';
      };
    }
  } catch(_){ /* noop */ }
}
function showMassEditPopup(x, y) {
  removeMassEditPopup();
  const popup = document.createElement("div");
  popup.id = "massEditPopup";
  popup.className = 'mass-edit-popup';
  popup.style.left = x + "px";
  popup.style.top = y + "px";
  popup.innerHTML = `
    <div class="mass-edit-popup__title">${translations[currentLang].massEdit}</div>
    <button class="mass-edit-btn" data-type="office">${translations[currentLang].office}</button>
    <button class="mass-edit-btn" data-type="home">${translations[currentLang].home}</button>
    <button class="mass-edit-btn" data-type="vacation">${translations[currentLang].vacation}</button>
    <button class="mass-edit-btn mass-edit-btn--clear" data-type="clear">${translations[currentLang].clear}</button>
    <button class="mass-edit-btn mass-edit-btn--cancel" data-type="cancel">${translations[currentLang].cancel}</button>
  `;
  document.body.appendChild(popup);
  popup.querySelectorAll("button").forEach(btn => {
    btn.onclick = () => {
      if (btn.dataset.type === "cancel") {
        clearMassSelection();
        return;
      }
      if (btn.dataset.type === "clear") {
        selectedMass.forEach(idx => {
          const sel = document.querySelector(`#calendarGrid .day[data-idx='${idx}'] select`);
          if (sel && !sel.disabled){
            sel.value = "";
            const cell = sel.closest('.day');
            if(cell) applyVisualState(cell, "");
          }
        });
      } else {
        selectedMass.forEach(idx => {
          const sel = document.querySelector(`#calendarGrid .day[data-idx='${idx}'] select`);
          if (sel && !sel.disabled){
            sel.value = btn.dataset.type;
            const cell = sel.closest('.day');
            if(cell) applyVisualState(cell, sel.value);
          }
        });
      }
      // Reconstruire selecții după mass edit
  const cd = getCurrentDate();
  const year = cd.getFullYear();
  const month = cd.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const selections = [];
      for (let i = 1; i <= daysInMonth; i++) {
        const dayCell = document.querySelector(`#calendarGrid .day[data-idx='${i-1}'] select`);
        selections.push(dayCell ? dayCell.value : "");
      }
      schedulePersist(selections, year, month, {forceImmediate: !autoSave});
      clearMassSelection();
    };
  });
}
function removeMassEditPopup() {
  const old = document.getElementById("massEditPopup");
  if (old) old.remove();
}

// === FILTRARE ===
let filter = { type: "", user: "" };
filterBtn.onclick = () => {
  filter.type = filterType.value;
  filter.user = filterUser.value.trim().toLowerCase();
  generateCalendar(getCurrentDate());
};
resetFilterBtn.onclick = () => {
  filter = { type: "", user: "" };
  filterType.value = "";
  filterUser.value = "";
  generateCalendar(getCurrentDate());
};

// === LEGENDĂ ECHIPĂ ===
let teamLegendDiv = document.getElementById("teamLegend");
if (!teamLegendDiv) {
  teamLegendDiv = document.createElement("div");
  teamLegendDiv.id = "teamLegend";
  teamLegendDiv.className = 'team-legend';
  calendarGrid.parentNode.insertBefore(teamLegendDiv, calendarGrid);
}

function renderTeamLegend(users) {
  return users.map(u=>{
    const displayName = getUserDisplayName(u);
    const initials = getUserInitials(u);
    return `<span class="legend-user" role="button" tabindex="0" data-user="${u}" aria-label="${displayName}" style="display:flex;align-items:center;gap:6px;">
      <span class="avatar-initial" style="background:${stringToColor(u)}">${initials}</span>
      <span class="legend-name" style="font-size:15px;font-weight:500;">${displayName}</span>
    </span>`;
  }).join('');
}


// === USER NAME MAP UTILITIES (restored after modularization) ===
let userNameMap = {};
async function loadUserNameMap(){
  if(!window.db){ return; }
  const usersSnap = await db.collection('users').get();
  userNameMap = {};
  usersSnap.forEach(doc=>{
    const data = doc.data();
    userNameMap[doc.id] = (data.name && data.surname) ? `${capitalize(data.name)} ${capitalize(data.surname)}` : doc.id;
  });
  // Populate datalist for quick user filtering
  try {
    const list = document.getElementById('userListOptions');
    if(list){
      list.innerHTML = Object.entries(userNameMap)
        .sort((a,b)=> (a[1]||a[0]).localeCompare(b[1]||b[0]))
        .map(([id,label])=> `<option value="${label}"></option>`)
        .join('');
    }
  } catch {}
}
function capitalize(str){ if(!str) return ''; return str.charAt(0).toUpperCase()+str.slice(1).toLowerCase(); }
function getUserDisplayName(u){ return userNameMap[u] || (u.charAt(0).toUpperCase()+u.slice(1)); }
function getUserInitials(u){ const dn = getUserDisplayName(u); const parts = dn.trim().split(/\s+/); if(parts.length>=2) return (parts[0][0]+parts[1][0]).toUpperCase(); if(parts.length===1) return parts[0][0].toUpperCase(); return dn.charAt(0).toUpperCase(); }
window.getUserDisplayName = getUserDisplayName; // expose for stats.js


// wire export buttons to new module (use store-backed date)
if(typeof exportCsvBtn !== 'undefined' && exportCsvBtn){ exportCsvBtn.onclick = ()=>{ const cd=getCurrentDate(); window.exportCSV(cd); }; }
if(typeof exportIcsBtn !== 'undefined' && exportIcsBtn){ exportIcsBtn.onclick = ()=>{ const cd=getCurrentDate(); window.exportICS(cd, getUser()); }; }

// Integrity test harness (simple)
window.runCalendarIntegrityTest = function(){
  const before = calendarState; if(!before){ console.warn('No calendar state yet.'); return false; }
  const clone = JSON.parse(JSON.stringify(before));
  // simulate language change then revert
  const origLang = currentLang;
  setLang(origLang==='ro'? 'en':'ro');
  setLang(origLang); // revert
  const after = calendarState; // may have been rebuilt
  const sameMonth = after && after.year===clone.year && after.month===clone.month;
  console.log('[IntegrityTest] sameMonth:', sameMonth);
  return sameMonth;
};

// === RE-INTRODUCED CORE RENDER (async) ===
async function loadTeamPreferences(){
  try {
    return await window.dataService.loadAllUserPreferences();
  } catch(error){
    console.error('Could not load office assignments', error);
    return {};
  }
}
async function generateCalendar(date){
  const request = ++calendarRequest;
  showLoading();
  try {
    const year = date.getFullYear();
    const month = date.getMonth();
    const [{selections: allSelections, officeIds}, preferences] = await Promise.all([
      window.dataService.loadMonth(year, month),
      loadTeamPreferences()
    ]);
    if(request !== calendarRequest || date !== getCurrentDate()) return;
    const savedSelections = await window.dataService.loadUserMonth(getUser(), year, month);
    if(request !== calendarRequest || date !== getCurrentDate()) return;

    window.officePlan.closeDayUsers();
    const assignments = Object.create(null);
    for(const name of Object.keys(allSelections)){
      const officeId = preferences[name]?.officeId;
      assignments[name] = window.officePlan.isOffice(officeId) ? officeId : officeIds[name];
    }
    assignments[getUser()] = selectedOfficeId;
    window.officePlan.setAssignments(assignments);
    window.officePlan.setMonth(year, month, allSelections, holidaysRO);
    // Apply user filter (team view only)
    let filteredSelections = { ...allSelections };
    if(filter.user && teamView.checked){
      filteredSelections = {};
      for(const [u, sel] of Object.entries(allSelections)){
        if((getUserDisplayName(u)||u).toLowerCase().includes(filter.user)){ filteredSelections[u]=sel; }
      }
    }
    // Apply type filter (team view only)
    if(filter.type && teamView.checked){
      for(const u of Object.keys(filteredSelections)){
        filteredSelections[u] = filteredSelections[u].map(v=> v===filter.type? filter.type: '');
      }
    }
    // Build new model via diffEngine
    const model = window.diffEngine.buildModel({
      date,
      savedSelections,
      filteredSelections,
      allSelections,
      holidays: holidaysRO,
      customHolidays: teamView.checked ? {} : customHolidays,
      currentLang,
      selectionMode,
      officeId: selectedOfficeId,
      teamView: teamView.checked,
      filter,
      t,
      isWeekend,
      dateStr,
      getUserDisplayName,
      getUserInitials
    });
    // Attempt patch update
    if(window.diffEngine.canPatch(calendarState, model)){
      const patch = window.diffEngine.diff(calendarState, model);
      if(patch){
  const allUsersCount = Object.keys(filteredSelections||{}).length || 0;
  window.diffEngine.applyPatch(patch, calendarGrid, { applyVisualState, t, model, allUsersCount, getUserDisplayName, getUserInitials, stringToColor });
        calendarState = model; updateSummary(year, month, savedSelections); renderUserProfile(savedSelections); return;
      }
    }
    // Full rebuild
    monthTitle.textContent = `${t('monthsFull')[month]} ${year}`;
    calendarGrid.innerHTML = '';
    calendarGrid.setAttribute('role','grid');
    calendarGrid.setAttribute('aria-colcount','5');
    // Team legend
    if(teamView.checked){
      teamLegendDiv.innerHTML = '';
      teamLegendDiv.hidden = true;
    } else { teamLegendDiv.hidden = true; }
    // Weekday headers
    t('weekdaysShort').slice(0,5).forEach(dayLabel=>{
      const div=document.createElement('div');
      div.className='calendar-head-cell';
      div.textContent=dayLabel; div.setAttribute('role','columnheader');
      calendarGrid.appendChild(div);
    });
  // Leading blanks (always full month view since week view removed)
  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay()===0 || firstDay.getDay()===6 ? 0 : (firstDay.getDay()+6)%7;
  for(let i=0;i<startDay;i++){ calendarGrid.appendChild(document.createElement('div')); }
    // Render days
    for(const day of model.days){
      const d = day.d; const dateObj = new Date(year, month, d); const isWk = day.weekend; const dateString = dateStr(year, month+1, d);
      if(isWk) continue;
      const cell=document.createElement('div'); cell.className='day'; cell.setAttribute('data-idx',(d-1).toString()); cell.setAttribute('role','gridcell');
      if(isToday(dateObj)) cell.classList.add('today');
      const label=document.createElement('div'); label.textContent=d; label.className='day-label'; cell.appendChild(label);
      if(teamView.checked){
        if(holidaysRO[dateString]){
          cell.dataset.state = 'holiday';
          cell.classList.add('legal-holiday');
          cell.dataset.holiday = day.holidayName;
          cell.title = day.holidayName;
          const holidayTag = document.createElement('span');
          holidayTag.className = 'holiday-office-label';
          holidayTag.textContent = t('holiday');
          cell.appendChild(holidayTag);
          const context = document.createElement('span');
          context.className = 'holiday-context-label';
          context.textContent = t('holidayExcluded');
          cell.appendChild(context);
          const name = document.createElement('span');
          name.className = 'holiday-name-label';
          name.textContent = day.holidayName;
          name.title = day.holidayName;
          cell.appendChild(name);
        }
        const usersAtOffice = day.usersAtOffice || [];
        if(usersAtOffice.length>0){
          // Use filtered selections count so badge density reflects current filter
          const totalUsersCount = Object.keys(filteredSelections || allSelections).length || 0;
          const ratio = totalUsersCount? (usersAtOffice.length/totalUsersCount): 0;
          let level = 'level-low'; if(ratio>=0.66) level='level-high'; else if(ratio>=0.34) level='level-mid';
          const badge=document.createElement('span'); badge.className='presence-badge '+level; badge.textContent=usersAtOffice.length; badge.title=`${t('totalAtOffice')}: ${usersAtOffice.length}`; cell.appendChild(badge);
        }
        // Majority class should also respect the filtered set size
        if(usersAtOffice.length > (Object.keys(filteredSelections || allSelections).length/2)) cell.classList.add('office-majority');
        else if(usersAtOffice.length===0) cell.classList.add('office-none');
        else cell.classList.add('office-mixed');
        const teamDiv=document.createElement('div'); teamDiv.className='team-users';
        usersAtOffice.slice(0, 2).forEach(u=>{
          const displayName=getUserDisplayName(u); const initials=getUserInitials(u);
          const span=document.createElement('span');
          span.className='avatar-initial';
          // Remove native title to avoid duplicate tooltip; keep accessible label
          span.setAttribute('aria-label', displayName);
          span.dataset.user = u;
          span.style.background=stringToColor(u);
          span.textContent=initials;
          span.onmouseenter = e=>{
            const old=document.getElementById('bulinaTip'); if(old) old.remove();
            const tip=document.createElement('div'); tip.id='bulinaTip'; tip.className='avatar-tooltip'; tip.textContent=displayName; tip.style.left=(e.clientX+10)+"px"; tip.style.top=(e.clientY+10)+"px"; document.body.appendChild(tip);
          };
          span.onmouseleave = ()=>{ const tip=document.getElementById('bulinaTip'); if(tip) tip.remove(); };
          teamDiv.appendChild(span);
        });
        if(usersAtOffice.length > 2){
          const more = document.createElement('span');
          more.className = 'avatar-more';
          more.textContent = `+${usersAtOffice.length - 2}`;
          more.title = usersAtOffice.slice(2).map(getUserDisplayName).join(', ');
          teamDiv.appendChild(more);
        }
        cell.appendChild(teamDiv);
    const capInfo = window.officePlan.capacityInfo(day.occupiedCount);
        const cap = document.createElement('div');
        cap.className = 'capacity-meter';
        cap.setAttribute('data-level', capInfo.level);
        cap.setAttribute('role','img');
        cap.setAttribute('aria-label', capInfo.text);
        cap.title = capInfo.text;
        const bar = document.createElement('div'); bar.className = 'capacity-bar'; bar.style.width = capInfo.pct + '%';
        cap.appendChild(bar);
        cell.appendChild(cap);
        cell.classList.add('has-capacity');
        cell.dataset.userCount = String(capInfo.used);
        cell.style.cursor = 'pointer';
        cell.tabIndex = 0;
        cell.setAttribute('aria-haspopup', 'dialog');
        cell.setAttribute('aria-label', `${d} ${t('monthsFull')[month]} ${year}`);
      } else {
        // Personal view select or cycle
        const select=document.createElement('select');
        if(selectionMode==='cycle') select.className='hidden-select'; else select.className='day-select';
        const optionMap={ "":"", office:t('office'), home:t('home'), vacation:t('vacation') };
        ["","office","home","vacation"].forEach(opt=>{ const o=document.createElement('option'); o.value=opt; o.textContent=optionMap[opt]; select.appendChild(o); });
        const holidayName = day.holiday ? day.holidayName : null;
        if(holidayName){
          cell.title = holidayName; select.disabled=true; select.value='office'; applyVisualState(cell,'office');
          if(holidaysRO[dateString]){
            cell.dataset.state = 'holiday';
            cell.classList.add('legal-holiday');
            cell.setAttribute('data-holiday', holidayName);
            const context = document.createElement('span');
            context.className = 'holiday-context-label';
            context.textContent = t('holidayExcluded');
            cell.appendChild(context);
            const name = document.createElement('span');
            name.className = 'holiday-name-label';
            name.textContent = holidayName;
            name.title = holidayName;
            cell.appendChild(name);
          }
        }
        if(day.value && !select.disabled){ select.value = day.value; }
        applyVisualState(cell, select.value);
        let ariaLabel = `${d} ${t('monthsFull')[month]} ${year}`;
        if(holidayName) ariaLabel += ` – ${holidayName}`;
        if(select.value) ariaLabel += ` – ${t(select.value)}`;
        if(isToday(dateObj)) ariaLabel += ` – ${t('today')}`;
        if(isWeekend(dateObj)) ariaLabel += ` – ${t('weekend')}`;
        cell.setAttribute('aria-label', ariaLabel);
        cell.setAttribute('aria-selected', select.value? 'true':'false');
        if(selectionMode==='cycle' && !select.disabled){
          cell.addEventListener('click', (e)=>{
            if(massEditActive || mouseDown) return;
            const order=["","office","home","vacation"]; const idx=order.indexOf(select.value); const next=order[(idx+1)%order.length]; select.value=next; applyVisualState(cell,next);
            const dim=model.daysInMonth; const selections=[]; for(let i=1;i<=dim;i++){ const s=document.querySelector(`#calendarGrid .day[data-idx='${i-1}'] select`); selections.push(s? s.value:""); }
            schedulePersist(selections, year, month);
          });
        } else if(!select.disabled){
          select.addEventListener('change', ()=>{
            applyVisualState(cell, select.value);
            const dim=model.daysInMonth; const selections=[]; for(let i=1;i<=dim;i++){ const s=document.querySelector(`#calendarGrid .day[data-idx='${i-1}'] select`); selections.push(s? s.value:""); }
            schedulePersist(selections, year, month);
          });
        }
        if(!select.disabled){
          cell.addEventListener('mousedown', e=>{
            if(!explicitMassMode) return;
            if(e.button!==0) return;
            if(e.target && e.target.closest('select')) return; // avoid starting on dropdown
            if(!cell.contains(e.target)) return;
            mouseDown=true; massEditActive=true; clearMassSelection();
            cell.classList.add('selected-mass'); selectedMass.push(d-1); lastEntered=d-1; e.preventDefault();
            updateMassSelectionUi();
            // Fallback: show popup on mouseup anywhere
            if(!docMouseUpHandler){
              docMouseUpHandler = (ev)=>{
                if(explicitMassMode && massEditActive && selectedMass.length>0){
                  const anchor = document.querySelector(`#calendarGrid .day[data-idx='${lastEntered}']`) || cell;
                  const rect = anchor.getBoundingClientRect();
                  showMassEditPopup(rect.right+10, rect.top);
                }
                mouseDown=false; massEditActive=false;
                document.removeEventListener('mouseup', docMouseUpHandler); docMouseUpHandler=null;
              };
              document.addEventListener('mouseup', docMouseUpHandler);
            }
          });
          cell.addEventListener('mouseenter', e=>{
            if(explicitMassMode && mouseDown && massEditActive){
              if(!selectedMass.includes(d-1)){ cell.classList.add('selected-mass'); selectedMass.push(d-1); lastEntered=d-1; updateMassSelectionUi(); }
            }
          });
          cell.addEventListener('mouseup', e=>{
            if(explicitMassMode && massEditActive && selectedMass.length>0){
              const rect=cell.getBoundingClientRect(); showMassEditPopup(rect.right+10, rect.top);
            }
            mouseDown=false; massEditActive=false;
          });
        }
        cell.appendChild(select);
      }
      calendarGrid.appendChild(cell);
    }
    // Clear mass selection on outside click
    document.addEventListener('mousedown', function massEditDocHandler(e){ if(!e.target.closest('#calendarGrid .day') && !e.target.closest('#massEditPopup')){ clearMassSelection(); document.removeEventListener('mousedown', massEditDocHandler); } });
    // Normalize visuals
    document.querySelectorAll('#calendarGrid .day select').forEach(sel=>{ const cell=sel.closest('.day'); applyVisualState(cell, sel.value); });
    updateSummary(year, month, savedSelections);
    renderUserProfile(savedSelections);
    calendarState = model; // snapshot
    const hintEl=document.getElementById('selectionModeHint');
    if(hintEl){ const text= selectionMode==='cycle'? t('modeHintCycle'): t('modeHintDropdown'); hintEl.innerHTML = `<span class="badge">${selectionMode==='cycle'?'C':'D'}</span> ${text}`; hintEl.classList.toggle('no-cycle', selectionMode==='dropdown'); }
    window.officePlan.render();
    calendarGrid.classList.toggle('mode-cycle', selectionMode==='cycle');
    calendarGrid.classList.toggle('mode-dropdown', selectionMode==='dropdown');
  } finally {
    if(request === calendarRequest) hideLoading();
  }
}
function selectCalendarDay(event){
  const cell = event.target.closest('.day[data-idx]');
  if(!cell) return;
  const day = calendarState?.days[Number(cell.dataset.idx)];
  if(!day) return;
  window.officePlan.selectDay(day.d);
  if(calendarState.teamView){
    window.officePlan.showDayUsers(event, day.d, day.officeRoster, { t, getUserDisplayName, anchor: cell });
  }
}
calendarGrid.addEventListener('click', selectCalendarDay);
calendarGrid.addEventListener('keydown', event => {
  if(!calendarState?.teamView || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  selectCalendarDay(event);
});

// === TEAM VIEW: Legend click-to-highlight across calendar ===
function setupLegendInteractions(){
  if(!teamView.checked) return;
  const legend = document.getElementById('teamLegend'); if(!legend) return;
  legend.querySelectorAll('.legend-user').forEach(el=>{
    const userId = el.getAttribute('data-user');
    const activate = ()=>{
      selectedLegendUser = (selectedLegendUser === userId) ? null : userId;
      legend.querySelectorAll('.legend-user').forEach(n=> n.classList.toggle('active', n.getAttribute('data-user')===selectedLegendUser));
      applyTeamHighlight();
    };
    el.onclick = activate;
    el.onkeydown = (e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); activate(); } };
  });
}
function applyTeamHighlight(){
  const grid = document.getElementById('calendarGrid'); if(!grid) return;
  if(!selectedLegendUser){
    grid.classList.remove('team-highlight');
    grid.querySelectorAll('.day').forEach(d=>{ d.classList.remove('team-match','team-miss'); });
    return;
  }
  grid.classList.add('team-highlight');
  const esc = (window.CSS && CSS.escape) ? CSS.escape : (s=> String(s).replace(/['"\\]/g,'\\$&'));
  grid.querySelectorAll('.day').forEach(cell=>{
    if(cell.classList.contains('disabled')){ cell.classList.remove('team-match','team-miss'); return; }
    const has = !!cell.querySelector(`.team-users .avatar-initial[data-user='${esc(selectedLegendUser)}']`);
    cell.classList.toggle('team-match', has);
    cell.classList.toggle('team-miss', !has);
  });
}

// === DARK MODE ===
toggleThemeBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  if(isDark){
    document.documentElement.setAttribute('data-theme','dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  localStorage.setItem("calendar-dark-mode", isDark? 'true':'false');
});
// Init dark mode din localStorage
if(localStorage.getItem('calendar-dark-mode')==='true'){
  document.body.classList.add('dark-mode');
  document.documentElement.setAttribute('data-theme','dark');
}

// === RESETARE LUNĂ ===
resetBtn.onclick = () => {
  if (confirm(translations[currentLang].confirmReset)) {
    const cd = getCurrentDate();
    queueCalendarSave(getUser(), cd.getFullYear(), cd.getMonth(), []);
    generateCalendar(cd);
  }
};

// === TOATE OFFICE/HOME ===
bulkOfficeBtn.onclick = () => {
  const cd = getCurrentDate();
  const year = cd.getFullYear();
  const month = cd.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const selections = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month, d);
    const dateString = dateStr(year, month + 1, d);
    const weekend = isWeekend(dateObj);
    const holiday = holidaysRO[dateString] || customHolidays[dateString];
    selections.push((!weekend && !holiday) ? "office" : "");
  }
  queueCalendarSave(getUser(), year, month, selections);
  generateCalendar(cd);
};

bulkHomeBtn.onclick = () => {
  const cd = getCurrentDate();
  const year = cd.getFullYear();
  const month = cd.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const selections = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month, d);
    const dateString = dateStr(year, month + 1, d);
    const weekend = isWeekend(dateObj);
    const holiday = holidaysRO[dateString] || customHolidays[dateString];
    selections.push((!weekend && !holiday) ? "home" : "");
  }
  queueCalendarSave(getUser(), year, month, selections);
  generateCalendar(cd);
};

// === STATISTICI LUNARE ===
let chartLoading = false;
statsBtn.onclick = () => {
  if(!statsContainer.hidden && statsContainer.childElementCount){
    statsContainer.hidden = true;
    statsBtn.setAttribute('aria-expanded', 'false');
    return;
  }
  const cd = getCurrentDate();
  // Lazy load Chart.js dacă nu este prezent
  if(typeof Chart === 'undefined'){
    if(chartLoading) return;
    chartLoading = true;
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    s.onload = ()=> { chartLoading = false; window.buildMonthlyStats(getCurrentDate(), getUser(), maxHomeDays); };
    s.onerror = ()=>{ chartLoading = false; console.error('Chart.js load failed'); };
    document.head.appendChild(s);
  } else {
    window.buildMonthlyStats(cd, getUser(), maxHomeDays);
  }
};

// === PROFIL UTILIZATOR ===

// === FUNCȚIE SUMAR (afișat sub profil) ===
function updateSummary(year, month, selections) {
  // Summary bar removed by request: ensure any existing element is removed and skip rendering
  const summaryDiv = document.getElementById("summary");
  if (summaryDiv && summaryDiv.parentNode) summaryDiv.parentNode.removeChild(summaryDiv);
}

// (Eliminat: init duplicat #2, folosit blocul final consolidat mai jos)
function showLoading(){ if(loadingOverlay) loadingOverlay.classList.remove('hidden'); }
function hideLoading(){ if(loadingOverlay) loadingOverlay.classList.add('hidden'); }
// (Eliminat wrapper generateCalendar; acum funcția este async și gestionează loading intern)
// Week view toggle removed
// Wire export buttons to centralized functions in stats.js
if(exportCsvBtn) exportCsvBtn.onclick = ()=>{ if(typeof window.exportCSV==='function'){ window.exportCSV(getCurrentDate()); } };
if(exportIcsBtn) exportIcsBtn.onclick = ()=>{ if(typeof window.exportICS==='function'){ window.exportICS(getCurrentDate(), getUser()||user); } };
// === MASS MODE TOGGLE BUTTON ===
if(massModeToggleBtn){
  massModeToggleBtn.addEventListener('click', ()=>{
    explicitMassMode = !explicitMassMode;
    massModeToggleBtn.classList.toggle('active', explicitMassMode);
    massModeToggleBtn.setAttribute('aria-pressed', String(explicitMassMode));
    massModeToggleBtn.title = explicitMassMode ? translations[currentLang].multiSelectOn : translations[currentLang].multiSelectOff;
    if(!explicitMassMode) clearMassSelection();
    updateMassSelectionUi();
  });
}
applyMassBtn?.addEventListener('click', ()=>{
  if(!selectedMass.length) return;
  const last = selectedMass[selectedMass.length-1];
  const cell = document.querySelector(`#calendarGrid .day[data-idx='${last}']`);
  if(cell){
    const rect = cell.getBoundingClientRect();
    showMassEditPopup(rect.right + 8, rect.top);
  }
});
function officeOptionLabel(office){
  return office.name + ' · ' + office.capacity + ' ' + t('seatsShort');
}
function populateOfficeSelect(selected){
  if(!workOfficeSelect || !window.officePlan) return;
  const value = selected || workOfficeSelect.value || selectedOfficeId;
  workOfficeSelect.replaceChildren();
  window.officePlan.list().forEach(office => {
    const option = document.createElement('option');
    option.value = office.id;
    option.textContent = officeOptionLabel(office);
    workOfficeSelect.append(option);
  });
  if(window.officePlan.isOffice(value)) workOfficeSelect.value = value;
}
function renderOfficeChoices(selected){
  const box = document.getElementById('officeChoiceOptions');
  if(!box) return;
  box.replaceChildren();
  window.officePlan.list().forEach(office => {
    const label = document.createElement('label');
    label.className = 'office-choice-card';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'officeChoice';
    input.value = office.id;
    input.required = true;
    input.checked = office.id === selected;
    const body = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = office.name;
    const meta = document.createElement('small');
    meta.textContent = office.capacity + ' ' + t('seatsShort') + ' · ' + t(office.windows === 'left' ? 'windowsLeft' : 'windowsRight');
    body.append(title, meta);
    label.append(input, body);
    box.append(label);
  });
}
function refreshOfficeUi(){
  populateOfficeSelect(settingsModal.classList.contains('hidden') ? selectedOfficeId : workOfficeSelect.value);
  window.officePlan.applyLabels();
}
window.refreshOfficeUi = refreshOfficeUi;
function applyWorkOffice(officeId){
  selectedOfficeId = officeId;
  window.officePlan.setOffice(officeId);
  window.officePlan.setAssignment(getUser(), officeId);
  localStorage.setItem(officeKey(getUser()), officeId);
}
function askOfficeChoice(retryLoad){
  const modal = document.getElementById('officeChoiceModal');
  const form = document.getElementById('officeChoiceForm');
  const error = document.getElementById('officeChoiceError');
  const button = document.getElementById('officeChoiceSave');
  const buttonLabel = t(retryLoad ? 'retryPreferences' : 'officeChoiceSave');
  document.getElementById('officeChoiceTitle').textContent = t(retryLoad ? 'workOffice' : 'officeChoiceTitle');
  document.getElementById('officeChoiceLead').textContent = t(retryLoad ? 'preferencesLoadError' : 'officeChoiceLead');
  button.textContent = buttonLabel;
  error.textContent = '';
  if(retryLoad) document.getElementById('officeChoiceOptions').replaceChildren();
  else renderOfficeChoices('');
  modal.oncancel = event => event.preventDefault();
  modal.showModal();
  return new Promise(resolve => {
    form.onsubmit = async event => {
      event.preventDefault();
      if(button.disabled) return;
      const officeId = new FormData(form).get('officeChoice');
      if(!retryLoad && !window.officePlan.isOffice(officeId)){
        error.textContent = t('officeChoiceError');
        return;
      }
      const options = Array.from(form.querySelectorAll('input[name="officeChoice"]'));
      options.forEach(input => { input.disabled = true; });
      button.disabled = true;
      button.textContent = t(retryLoad ? 'floorPlan.loadingPreferences' : 'saving');
      error.textContent = '';
      try {
        const result = retryLoad ? await retryLoad()
          : await window.dataService.saveUserPreferences(getUser(), {officeId});
        modal.close();
        resolve(retryLoad ? result : officeId);
      } catch(err){
        console.error('Office setup failed', err);
        error.textContent = t(retryLoad ? 'preferencesLoadError' : 'floorPlan.settingsError');
      } finally {
        options.forEach(input => { input.disabled = false; });
        button.disabled = false;
        button.textContent = buttonLabel;
        if(modal.open) button.focus();
      }
    };
  });
}
function openSettings(){
  if(!settingsModal || !window.officePlan.isOffice(selectedOfficeId)) return;
  settingsError.textContent = '';
  settingsSavedStatus.textContent = '';
  document.getElementById('maxHomeDaysHint').textContent = t('floorPlan.homeHint');
  document.getElementById('workOfficeHint').textContent = t('workOfficeHint');
  document.getElementById('settingsAdvancedLabel').textContent = t('floorPlan.advanced');
  populateOfficeSelect(selectedOfficeId);
  maxHomeDaysInput.value = maxHomeDays;
  localeDateFormatSelect.value = dateFormat;
  autoSaveToggle.checked = autoSave;
  if(selectionModeSelect) selectionModeSelect.value = selectionMode;
  if(showOfficeReqToggle) showOfficeReqToggle.checked = showOfficeReq;
  if(adaptiveDebounceToggle) adaptiveDebounceToggle.checked = adaptiveDebounce;
  if(baseDebounceInput) baseDebounceInput.value = baseDebounce;
  if(minDebounceInput) minDebounceInput.value = minDebounce;
  if(maxDebounceInput) maxDebounceInput.value = maxDebounce;
  // Remove previous error states
  [baseDebounceInput,minDebounceInput,maxDebounceInput].forEach(inp=>{ if(inp) inp.classList.remove('invalid'); });
  settingsModal.classList.remove('hidden');
  maxHomeDaysInput.focus();
}
function closeSettings(){ if(settingsModal){ settingsModal.classList.add('hidden'); settingsBtn.focus(); } }
if(settingsBtn) settingsBtn.onclick = openSettings;
if(closeSettingsBtn) closeSettingsBtn.onclick = closeSettings;
if(settingsModal){ settingsModal.addEventListener('mousedown', e=>{ if(e.target===settingsModal) closeSettings(); }); }
if(settingsForm){
  settingsForm.onsubmit = async event => {
    event.preventDefault();
    const saveButton = document.getElementById('saveSettingsBtn');
    if(saveButton.disabled) return;
    const newLimit = maxHomeDaysInput.valueAsNumber;
    const nextOffice = workOfficeSelect.value;
    if(!window.officePlan.isOffice(nextOffice)){
      settingsError.textContent = t('officeChoiceError');
      return;
    }
    if(!Number.isSafeInteger(newLimit) || newLimit<0){
      settingsError.textContent = t('floorPlan.invalidLimit');
      return;
    }
    saveButton.disabled = true;
    saveButton.dataset.previousText = saveButton.textContent;
    saveButton.textContent = t('saving');
    try {
      await window.dataService.saveUserPreferences(getUser(), {
        officeId: nextOffice,
        maxHomeDays: newLimit,
        dateFormat: localeDateFormatSelect.value,
        autoSave: autoSaveToggle.checked,
        selectionMode: selectionModeSelect.value,
        showOfficeReq: showOfficeReqToggle.checked,
        adaptiveDebounce: adaptiveDebounceToggle.checked,
        baseDebounce: baseDebounceInput.valueAsNumber || baseDebounce,
        minDebounce: minDebounceInput.valueAsNumber || minDebounce,
        maxDebounce: maxDebounceInput.valueAsNumber || maxDebounce
      });
      localStorage.setItem(homeLimitKey(getUser()), String(newLimit));
      localStorage.setItem('calendar-date-format', localeDateFormatSelect.value);
      localStorage.setItem('calendar-autosave', autoSaveToggle.checked ? '1':'0');
      localStorage.setItem('calendar-selection-mode', selectionModeSelect.value);
      localStorage.setItem('calendar-show-office-req', showOfficeReqToggle.checked ? '1':'0');
      localStorage.setItem('calendar-adaptive-debounce', adaptiveDebounceToggle.checked ? '1':'0');
      localStorage.setItem('calendar-base-debounce', String(baseDebounceInput.valueAsNumber || baseDebounce));
      localStorage.setItem('calendar-min-debounce', String(minDebounceInput.valueAsNumber || minDebounce));
      localStorage.setItem('calendar-max-debounce', String(maxDebounceInput.valueAsNumber || maxDebounce));
    } catch(error){
      console.error('Settings save failed', error);
      settingsError.textContent = t('floorPlan.settingsError');
      saveButton.disabled = false;
      saveButton.textContent = saveButton.dataset.previousText || t('save');
      return;
    }
    maxHomeDays = newLimit;
    const previousOffice = selectedOfficeId;
    applyWorkOffice(nextOffice);
    const previousMode = selectionMode;
    dateFormat = localeDateFormatSelect.value;
    autoSave = autoSaveToggle.checked;
    if(selectionModeSelect){ selectionMode = selectionModeSelect.value; }
  // New settings
  if(showOfficeReqToggle) showOfficeReq = showOfficeReqToggle.checked;
  if(adaptiveDebounceToggle) adaptiveDebounce = adaptiveDebounceToggle.checked;
  if(baseDebounceInput) baseDebounce = parseInt(baseDebounceInput.value,10)||baseDebounce;
  if(minDebounceInput) minDebounce = parseInt(minDebounceInput.value,10)||minDebounce;
  if(maxDebounceInput) maxDebounce = parseInt(maxDebounceInput.value,10)||maxDebounce;
  // Clamp
  if(minDebounce < 50) minDebounce = 50;
  if(maxDebounce <= minDebounce) maxDebounce = minDebounce + 50;
  if(baseDebounce < minDebounce) baseDebounce = minDebounce;
  if(baseDebounce > maxDebounce) baseDebounce = maxDebounce;
  // Highlight if adjustments done
  if(baseDebounceInput && parseInt(baseDebounceInput.value,10)!==baseDebounce) baseDebounceInput.classList.add('invalid');
  if(minDebounceInput && parseInt(minDebounceInput.value,10)!==minDebounce) minDebounceInput.classList.add('invalid');
  if(maxDebounceInput && parseInt(maxDebounceInput.value,10)!==maxDebounce) maxDebounceInput.classList.add('invalid');
  saveDebounceMs = baseDebounce;
  closeSettings();
    renderUserProfile(profileSelections);
    settingsSavedStatus.textContent = `${t('floorPlan.settingsSaved')} ${maxHomeDays}`;
    if(statsContainer.childElementCount && !statsContainer.hidden){
      window.buildMonthlyStats(getCurrentDate(), getUser(), maxHomeDays);
    }
    if(previousMode !== selectionMode || (teamView.checked && previousOffice !== nextOffice)){
      generateCalendar(getCurrentDate());
    }
    saveButton.disabled = false;
    saveButton.textContent = saveButton.dataset.previousText || t('save');
  };
}

// === PERSIST HELPERS (debounce) ===
function queueCalendarSave(username, year, month, selections){
  window.dataService.enqueueSave(username, year, month, selections, {
    onSaved: () => window.officePlan.updateUser(username, year, month, selections)
  });
}
function schedulePersist(selections, year, month, opts={}){
  const {forceImmediate=false} = opts;
  const maxRetries = 3;
  const attemptSave = (attempt=1) => {
    lastSaveStarted = Date.now();
    if(autosaveStatusEl){ autosaveStatusEl.textContent = t('saving'); autosaveStatusEl.className='autosave-status saving'; }
    try {
      const u = getUser();
      if(!u){ console.warn('[schedulePersist] user not set yet, abort save'); return; }
      if(!Array.isArray(selections)) { console.warn('[schedulePersist] invalid selections'); return; }
      const dimCheck = new Date(year, month+1, 0).getDate();
      if(selections.length !== dimCheck){
        console.warn('[schedulePersist] selection length mismatch, adjusting', selections.length, '!=', dimCheck);
        // normalize by padding/truncating
        const norm = new Array(dimCheck).fill('').map((_,i)=> selections[i] || '');
        selections = norm;
      }
      queueCalendarSave(u, year, month, selections);
      updateSummary(year, month, selections);
      const activeDate = getCurrentDate();
      if(activeDate.getFullYear()===year && activeDate.getMonth()===month) renderUserProfile(selections);
      recentSaves.push(Date.now()); if(recentSaves.length>6) recentSaves = recentSaves.slice(-6);
      adaptDebounce();
      if(autosaveStatusEl){
        autosaveStatusEl.textContent = t('saved');
        autosaveStatusEl.className='autosave-status saved';
        appendDebounceChip();
      }
      if(retrySaveBtn) retrySaveBtn.style.display='none';
      setTimeout(()=>{ if(autosaveStatusEl && autosaveStatusEl.textContent === t('saved')) autosaveStatusEl.textContent=''; }, 3500);
    } catch(err){
      console.error('Save error', err);
      if(attempt < maxRetries){
        if(autosaveStatusEl){ autosaveStatusEl.textContent = `${t('errorRetry')} ${attempt}…`; autosaveStatusEl.className='autosave-status saving'; }
        setTimeout(()=>attemptSave(attempt+1), 400*attempt);
      } else {
        if(autosaveStatusEl){ autosaveStatusEl.textContent = t('saveError'); autosaveStatusEl.className='autosave-status error'; }
        if(retrySaveBtn){ retrySaveBtn.style.display='inline-flex'; retrySaveBtn.title = t('retrySave'); }
      }
    }
  };
  if(forceImmediate){ attemptSave(); return; }
  if(autoSave){
    if(saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(attemptSave, saveDebounceMs);
  if(autosaveStatusEl){ autosaveStatusEl.textContent = t('pending'); autosaveStatusEl.className='autosave-status'; appendDebounceChip(); }
  } else {
    updateSummary(year, month, selections);
    renderUserProfile(selections);
    if(manualSaveBtn) manualSaveBtn.style.display='inline-flex';
  if(autosaveStatusEl){ autosaveStatusEl.textContent = t('manualMode'); autosaveStatusEl.className='autosave-status'; }
  }
}

function adaptDebounce(){
  if(!adaptiveDebounce){ saveDebounceMs = baseDebounce; return; }
  if(recentSaves.length < 3) return; // need data
  const now = Date.now();
  const windowMs = 60*1000;
  const inWindow = recentSaves.filter(t=> now - t < windowMs);
  if(inWindow.length >= 4){
    saveDebounceMs = Math.min(maxDebounce, saveDebounceMs + 200);
  } else if(inWindow.length <=2){
    saveDebounceMs = Math.max(minDebounce, saveDebounceMs - 100);
  }
}

function appendDebounceChip(){
  if(!autosaveStatusEl) return;
  // remove old chip
  const old = autosaveStatusEl.querySelector('.debounce-chip'); if(old) old.remove();
  const chip = document.createElement('span');
  chip.className='debounce-chip';
  chip.textContent = saveDebounceMs + 'ms';
  autosaveStatusEl.appendChild(chip);
}

if(retrySaveBtn){
  retrySaveBtn.addEventListener('click', ()=>{
  const cd = getCurrentDate();
  const year = cd.getFullYear();
  const month = cd.getMonth();
    const dim = new Date(year, month+1,0).getDate();
    const selections=[]; for(let i=1;i<=dim;i++){ const s=document.querySelector(`#calendarGrid .day[data-idx='${i-1}'] select`); selections.push(s? s.value:''); }
    schedulePersist(selections, year, month, {forceImmediate:true});
  });
}

if(manualSaveBtn){
  manualSaveBtn.addEventListener('click', ()=>{
  const cd = getCurrentDate();
  const year = cd.getFullYear();
  const month = cd.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const selections=[]; for(let i=1;i<=daysInMonth;i++){ const s=document.querySelector(`#calendarGrid .day[data-idx='${i-1}'] select`); selections.push(s? s.value:"" ); }
    schedulePersist(selections, year, month, {forceImmediate:true});
  });
}

// === Flush on exit / visibility for production safety ===
function safeFlushOnExit(){
  try {
    if(window.dataService && window.dataService.getPendingCount && window.dataService.getPendingCount()>0){
      window.dataService.flush();
      if(autosaveStatusEl){ autosaveStatusEl.textContent = (autosaveStatusEl.textContent||'') + ' ↻'; }
    }
  } catch(e){ /* ignore */ }
}
window.addEventListener('beforeunload', safeFlushOnExit);
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden'){ safeFlushOnExit(); } });

// === Lightweight pending indicator (no spinner CSS) ===
function updatePendingBadge(){
  if(!autosaveStatusEl || !window.dataService || !window.dataService.getPendingCount) return;
  const p = window.dataService.getPendingCount();
  autosaveStatusEl.dataset.pending = p.toString();
  if(p>0){
    if(!autosaveStatusEl.textContent.includes('…')){ autosaveStatusEl.textContent = (autosaveStatusEl.textContent||'') + ' …'; }
  }
}
setInterval(updatePendingBadge, 1800);

// === INIT UNIC CONSOLIDAT ===
window.addEventListener('DOMContentLoaded', async () => {
  setLang(currentLang);
  if(selectionModeSelect) selectionModeSelect.value = selectionMode;
  const sessionUser = sessionStorage.getItem("calendar-current-user");
  if (!sessionUser) { window.location.href = "auth.html"; return; }
  showLoading();
  user = sessionUser.trim();
  if(window.calendarStore){ window.calendarStore.setUser(user); }
  const savedLimit = localStorage.getItem(homeLimitKey(user));
  const cachedOffice = localStorage.getItem(officeKey(user));
  if(savedLimit!==null && /^\d+$/.test(savedLimit) && Number.isSafeInteger(Number(savedLimit))){
    maxHomeDays = Number(savedLimit);
  }
  const hasCachedOffice = window.officePlan.isOffice(cachedOffice);
  const loadPreferences = () => window.dataService.loadUserPreferences(user);
  let preferences;
  try {
    preferences = await loadPreferences();
  } catch(error){
    console.error('Could not load user preferences', error);
    hideLoading();
    if(!hasCachedOffice) preferences = await askOfficeChoice(loadPreferences);
  }
  let officeId = preferences?.officeId;
  if(!window.officePlan.isOffice(officeId)){
    if(hasCachedOffice){
      officeId = cachedOffice;
      if(preferences){
        try {
          await window.dataService.saveUserPreferences(user, {officeId});
        } catch(error){
          console.error('Could not sync the cached office preference', error);
        }
      }
    } else {
      hideLoading();
      officeId = await askOfficeChoice();
    }
  }
  applyWorkOffice(officeId);
  showLoading();
  preferences ||= {};
  try {
    if(Number.isSafeInteger(preferences.maxHomeDays) && preferences.maxHomeDays>=0){
      maxHomeDays = preferences.maxHomeDays;
      localStorage.setItem(homeLimitKey(user), String(maxHomeDays));
    } else if(savedLimit!==null && /^\d+$/.test(savedLimit) && Number.isSafeInteger(Number(savedLimit))){
      await window.dataService.saveUserPreferences(user, {maxHomeDays: Number(savedLimit)});
    }
    if(['yyyy-mm-dd','dd.mm.yyyy','mm/dd/yyyy'].includes(preferences.dateFormat)) dateFormat = preferences.dateFormat;
    if(['cycle','dropdown'].includes(preferences.selectionMode)) selectionMode = preferences.selectionMode;
    if(typeof preferences.autoSave==='boolean') autoSave = preferences.autoSave;
    if(typeof preferences.showOfficeReq==='boolean') showOfficeReq = preferences.showOfficeReq;
    if(typeof preferences.adaptiveDebounce==='boolean') adaptiveDebounce = preferences.adaptiveDebounce;
    if(Number.isSafeInteger(preferences.baseDebounce) && preferences.baseDebounce>=50) baseDebounce = preferences.baseDebounce;
    if(Number.isSafeInteger(preferences.minDebounce) && preferences.minDebounce>=50) minDebounce = preferences.minDebounce;
    if(Number.isSafeInteger(preferences.maxDebounce) && preferences.maxDebounce>=100) maxDebounce = preferences.maxDebounce;
    if(maxDebounce<=minDebounce) maxDebounce = minDebounce+50;
    baseDebounce = Math.min(maxDebounce, Math.max(minDebounce, baseDebounce));
    saveDebounceMs = baseDebounce;
  } catch(error){
    console.error('Could not load user preferences', error);
  }
  populateOfficeSelect(selectedOfficeId);
  await loadUserNameMap();
  customHolidays = getCustomHolidays();
  renderCustomHolidays();
  // Ensure footer is rendered on first load (setLang also populates it, but order-safe)
  try { renderFooter(); } catch {}
  await generateCalendar(getCurrentDate());
  personalViewBtn?.setAttribute('aria-pressed', String(!teamView.checked));
  toggleTeamViewBtn?.setAttribute('aria-pressed', String(teamView.checked));
  // Keyboard navigation & shortcuts
  document.addEventListener('keydown', (e)=>{
    if(e.defaultPrevented) return;
    if(!settingsModal.classList.contains('hidden')){
      if(e.key==='Escape'){ e.preventDefault(); closeSettings(); }
      return;
    }
    if(e.target.closest?.('input, select, textarea, button, a, summary, [contenteditable=true]')) return;
    const days = Array.from(document.querySelectorAll('#calendarGrid .day:not(.disabled)'));
    if(!days.length) return;
    const focusable = days;
    let currentIndex = focusable.findIndex(c=>c.classList.contains('kb-focus'));
    if(currentIndex === -1) currentIndex = 0;
    const moveFocus = (nextIdx)=>{
      focusable.forEach(c=>c.classList.remove('kb-focus'));
      const target = focusable[nextIdx];
      if(target){ target.classList.add('kb-focus'); target.scrollIntoView({block:'nearest'}); }
    };
    switch(e.key){
      case 'ArrowRight': e.preventDefault(); moveFocus(Math.min(focusable.length-1, currentIndex+1)); break;
      case 'ArrowLeft': e.preventDefault(); moveFocus(Math.max(0, currentIndex-1)); break;
      case 'ArrowDown': e.preventDefault(); moveFocus(Math.min(focusable.length-1, currentIndex+5)); break;
      case 'ArrowUp': e.preventDefault(); moveFocus(Math.max(0, currentIndex-5)); break;
      case 'Enter': {
        e.preventDefault();
        const cell = focusable[currentIndex];
        if(teamView.checked){
          cell.click();
          break;
        }
        const sel = cell.querySelector('select');
        if(sel && !sel.disabled){
          const order = ["", "office", "home", "vacation"]; const idx = order.indexOf(sel.value); sel.value = order[(idx+1)%order.length]; applyVisualState(cell, sel.value);
          const cdKey = getCurrentDate();
          const year = cdKey.getFullYear();
          const month = cdKey.getMonth();
          const daysInMonth = new Date(year, month + 1, 0).getDate();
          const selections=[]; for(let i=1;i<=daysInMonth;i++){ const s=document.querySelector(`#calendarGrid .day[data-idx='${i-1}'] select`); selections.push(s? s.value:""); }
          schedulePersist(selections, year, month);
        }
        break;
      }
      case '1': case '2': case '3': {
        const mapKey = { '1':'office','2':'home','3':'vacation'}; const val = mapKey[e.key];
        const cell = focusable[currentIndex]; const sel = cell.querySelector('select');
        if(sel && !sel.disabled){ sel.value = val; applyVisualState(cell,val); const cdKey2=getCurrentDate(); const year=cdKey2.getFullYear(); const month=cdKey2.getMonth(); const daysInMonth=new Date(year,month+1,0).getDate(); const selections=[]; for(let i=1;i<=daysInMonth;i++){ const s=document.querySelector(`#calendarGrid .day[data-idx='${i-1}'] select`); selections.push(s? s.value:""); } schedulePersist(selections, year, month); }
        break;
      }
      case 'm': case 'M': {
        explicitMassMode = !explicitMassMode; if(massModeToggleBtn){ massModeToggleBtn.classList.toggle('active', explicitMassMode); massModeToggleBtn.title = explicitMassMode ? translations[currentLang].multiSelectOn : translations[currentLang].multiSelectOff; }
        if(!explicitMassMode) clearMassSelection();
        massModeToggleBtn?.setAttribute('aria-pressed', String(explicitMassMode));
        updateMassSelectionUi();
        break;
      }
      case 'Escape': {
        if(explicitMassMode){ explicitMassMode=false; if(massModeToggleBtn){ massModeToggleBtn.classList.remove('active'); massModeToggleBtn.title = translations[currentLang].multiSelectOff; massModeToggleBtn.setAttribute('aria-pressed','false'); } clearMassSelection(); }
        break;
      }
      default: break;
    }
  });
  // Auto-open keyboard help once per 14 zile pentru utilizatori noi / după update (dacă user nu a deschis manual recent)
  if(helpModal && (Date.now() - lastKbHelpDismiss) > KB_HELP_AUTO_DELAY){
    setTimeout(()=>{ openHelp(); }, 1200);
  }
});

// (Eliminat: userSettings Firestore - folosim localStorage pentru preferințe UI)
