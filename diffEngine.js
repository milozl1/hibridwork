// diffEngine.js - responsible for building calendar model + diffing (Sprint A)
(function(){
  function buildModel(opts){
    const { date, savedSelections, filteredSelections, allSelections, holidays, customHolidays, currentLang, selectionMode, officeId, teamView, filter, isWeekend, dateStr } = opts;
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const teamSize = Object.keys(filteredSelections).length;
    const model = { year, month, lang: currentLang, selectionMode, officeId, teamView: !!teamView, teamSize, filter:{...filter}, daysInMonth, days: [] };
    for(let d=1; d<=daysInMonth; d++){
      const dateObj = new Date(year, month, d);
      const weekend = isWeekend(dateObj);
      const ds = dateStr(year, month+1, d);
      const holidayName = holidays[ds] || customHolidays[ds] || '';
      const selValue = savedSelections[d-1] || (holidayName? 'office':'');
      const usersAtOffice = [];
      const officeRoster = [];
      if(teamView && !weekend && !holidayName){
        for(const [u, sel] of Object.entries(filteredSelections||{})){
          if(sel && sel[d-1] === 'office') usersAtOffice.push(u);
        }
        for(const [u, sel] of Object.entries(allSelections||{})){
          if(sel && sel[d-1] === 'office') officeRoster.push(u);
        }
      }
      const membershipKey = usersAtOffice.slice().sort().join('|');
      const occupiedCount = teamView && !weekend && !holidayName ? window.officePlan.countOffice(allSelections, d) : 0;
      model.days.push({ d, idx:d-1, weekend, holiday: !!holidayName, holidayName, value: selValue, usersAtOfficeCount: usersAtOffice.length, usersAtOffice, officeRoster, membershipKey, occupiedCount });
    }
    return model;
  }
  function canPatch(prevModel, nextModel){
    if(!prevModel) return false;
    const keys = ['year','month','lang','selectionMode','officeId','teamView','teamSize'];
    for(const k of keys){ if(prevModel[k] !== nextModel[k]) return false; }
    if(prevModel.filter.type || prevModel.filter.user || nextModel.filter.type || nextModel.filter.user) return false;
    // Allow patch for team view too if same month/year & no filters (we'll only update changed cells lightweight)
    return true;
  }
  function diff(prevModel, nextModel){
    if(!canPatch(prevModel, nextModel)) return null;
    const changes = [];
    nextModel.days.forEach(d=>{
      const prev = prevModel.days[d.idx];
      if(!prev) { changes.push(d); return; }
      // For team view track differences in usersAtOfficeCount (affects badge + classes)
      if(nextModel.teamView){
        if(prev.usersAtOfficeCount !== d.usersAtOfficeCount || prev.membershipKey !== d.membershipKey || prev.occupiedCount !== d.occupiedCount){ changes.push(d); return; }
      } else {
        if(prev.value !== d.value || prev.holiday!==d.holiday){ changes.push(d); return; }
      }
    });
    return { type:'patch', changes };
  }
  function applyPatch(patch, rootEl, helpers){
    if(!patch || patch.type!=='patch') return;
    const { applyVisualState, t, model } = helpers;
    patch.changes.forEach(day=>{
      const cell = rootEl.querySelector(`.day[data-idx='${day.idx}']`);
      if(!cell) return;
      if(model.teamView){
        if(day.holiday && day.holidayName){
          cell.dataset.state = 'holiday';
          cell.classList.add('legal-holiday');
          cell.dataset.holiday = day.holidayName;
          let holidayTag = cell.querySelector('.holiday-office-label');
          if(!holidayTag){
            holidayTag = document.createElement('span');
            holidayTag.className = 'holiday-office-label';
            holidayTag.textContent = t('holiday');
            cell.appendChild(holidayTag);
          }
          let context = cell.querySelector('.holiday-context-label');
          if(!context){
            context = document.createElement('span');
            context.className = 'holiday-context-label';
            context.textContent = t('holidayExcluded');
            cell.appendChild(context);
          }
          let name = cell.querySelector('.holiday-name-label');
          if(!name){
            name = document.createElement('span');
            name.className = 'holiday-name-label';
            name.textContent = day.holidayName;
            name.title = day.holidayName;
            cell.appendChild(name);
          } else {
            name.textContent = day.holidayName;
            name.title = day.holidayName;
          }
        }
        // Ensure presence badge exists/updated and reflects density level based on filtered users count
        let badge = cell.querySelector('.presence-badge');
        if(day.usersAtOfficeCount > 0){
          if(!badge){
            badge = document.createElement('span');
            badge.className = 'presence-badge';
            cell.appendChild(badge);
          }
          const totalUsers = (helpers.allUsersCount)||0;
          const ratio = totalUsers? (day.usersAtOfficeCount/totalUsers) : 0;
          let level = 'level-low'; if(ratio>=0.66) level='level-high'; else if(ratio>=0.34) level='level-mid';
          badge.classList.remove('level-low','level-mid','level-high');
          badge.classList.add(level);
          badge.textContent = day.usersAtOfficeCount;
          badge.title = `${t('totalAtOffice')}: ${day.usersAtOfficeCount}`;
        } else {
          if(badge) badge.remove();
        }
        cell.classList.remove('office-majority','office-none','office-mixed');
        const totalUsers = (helpers.allUsersCount)||0;
        if(day.usersAtOfficeCount > totalUsers/2) cell.classList.add('office-majority');
        else if(day.usersAtOfficeCount===0) cell.classList.add('office-none');
        else cell.classList.add('office-mixed');

        // Update avatars list
        let teamWrap = cell.querySelector('.team-users');
        if(!teamWrap){
          teamWrap = document.createElement('div');
          teamWrap.className = 'team-users';
          cell.appendChild(teamWrap);
        }
        // Rebuild avatars safely
        teamWrap.innerHTML = '';
        (day.usersAtOffice||[]).slice(0, 2).forEach(u=>{
          const displayName = (helpers.getUserDisplayName? helpers.getUserDisplayName(u) : u);
          const initials = (helpers.getUserInitials? helpers.getUserInitials(u) : (u[0]||'?').toUpperCase());
          const span = document.createElement('span');
          span.className = 'avatar-initial';
          span.setAttribute('aria-label', displayName);
          span.dataset.user = u;
          // Keep color stable if helper unavailable
          try { span.style.background = (helpers.stringToColor? helpers.stringToColor(u) : '#e2e8f0'); } catch(_) {}
          span.textContent = initials;
          // Lightweight tooltip handlers (match full build)
          span.onmouseenter = e=>{
            const old=document.getElementById('bulinaTip'); if(old) old.remove();
            const tip=document.createElement('div'); tip.id='bulinaTip'; tip.className='avatar-tooltip'; tip.textContent=displayName; tip.style.left=(e.clientX+10)+"px"; tip.style.top=(e.clientY+10)+"px"; document.body.appendChild(tip);
          };
          span.onmouseleave = ()=>{ const tip=document.getElementById('bulinaTip'); if(tip) tip.remove(); };
          teamWrap.appendChild(span);
        });
        if((day.usersAtOffice||[]).length > 2){
          const more = document.createElement('span');
          more.className = 'avatar-more';
          more.textContent = `+${day.usersAtOffice.length - 2}`;
          more.title = day.usersAtOffice.slice(2).map(u => helpers.getUserDisplayName?.(u) || u).join(', ');
          teamWrap.appendChild(more);
        }

        // Update capacity meter
        let meter = cell.querySelector('.capacity-meter');
        if(!meter){
          meter = document.createElement('div');
          meter.className = 'capacity-meter';
          const bar = document.createElement('div'); bar.className = 'capacity-bar'; meter.appendChild(bar);
          cell.appendChild(meter);
        }
        const capInfo = window.officePlan.capacityInfo(day.occupiedCount);
        meter.setAttribute('data-level', capInfo.level);
        meter.setAttribute('role','img');
          meter.setAttribute('aria-label', capInfo.text);
          meter.title = capInfo.text;
          const barEl = meter.querySelector('.capacity-bar'); if(barEl) barEl.style.width = capInfo.pct + '%';
        cell.classList.add('has-capacity');
        cell.dataset.userCount = String(capInfo.used);
      } else {
        applyVisualState(cell, day.value);
        const selEl = cell.querySelector('select'); if(selEl && !selEl.disabled) selEl.value = day.value;
        let ariaLabel = `${day.d} ${t('monthsFull')[model.month]} ${model.year}`;
        if(day.holiday && day.holidayName) ariaLabel += ` – ${day.holidayName}`;
        if(day.value) ariaLabel += ` – ${t(day.value)}`;
        cell.setAttribute('aria-label', ariaLabel);
        cell.setAttribute('aria-selected', day.value? 'true':'false');
      }
    });
  }
  window.diffEngine = { buildModel, diff, applyPatch, canPatch };
})();
