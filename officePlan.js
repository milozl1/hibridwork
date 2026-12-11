(function(){
  const OFFICES = {
    'foreign-trade': {
      id: 'foreign-trade',
      name: 'Foreign Trade & Transport Management',
      windows: 'right',
      benches: [4, 4, 4, 4]
    },
    'alt-birou': {
      id: 'alt-birou',
      name: 'Alt Birou',
      windows: 'left',
      benches: [4, 4, 2]
    }
  };
  Object.values(OFFICES).forEach(office => {
    office.capacity = office.benches.reduce((sum, side) => sum + side * 2, 0);
  });

  const get = id => document.getElementById(id);
  const picker = get('officePlanDay');
  let chairNodes = [];
  let month = null;
  let selections = {};
  let closedDays = new Set();
  let closedLabels = new Map();
  let activeId = '';
  let assignments = Object.create(null);
  let dismissPopup;

  function isOffice(id){ return Object.hasOwn(OFFICES, id); }
  function list(){ return Object.values(OFFICES); }
  function activeOffice(){ return OFFICES[activeId] || null; }

  function buildLayout(office){
    const benchesEl = get('officePlanBenches');
    if(!benchesEl || !office) return;
    benchesEl.replaceChildren();
    chairNodes = [];
    office.benches.forEach(perSide => {
      const bench = document.createElement('div');
      bench.className = 'office-bench' + (perSide < 4 ? ' is-short' : '');
      for(let row = 0; row < 2; row++){
        const seatRow = document.createElement('div');
        seatRow.className = 'office-seat-row';
        seatRow.style.setProperty('--seats', String(perSide));
        for(let seat = 0; seat < perSide; seat++){
          const chair = document.createElement('span');
          chair.className = 'office-chair';
          seatRow.append(chair);
          chairNodes.push(chair);
        }
        bench.append(seatRow);
        if(row === 0){
          const table = document.createElement('div');
          table.className = 'office-desk';
          bench.append(table);
        }
      }
      benchesEl.append(bench);
    });
    const panes = get('officePlanWindowPanes');
    if(panes) panes.replaceChildren(...office.benches.map(() => document.createElement('i')));
    const map = get('officePlanMap');
    if(map) map.dataset.windows = office.windows;
  }

  function countOffice(calendars, day, officeId){
    if(closedDays.has(day)) return 0;
    const id = officeId || activeId;
    if(!id) return 0;
    return Object.entries(calendars || {}).filter(([user, days]) => {
      return assignments[user] === id && days?.[day - 1] === 'office';
    }).length;
  }

  function occupiedSeats(day, count, capacity){
    const available = Array.from({length: capacity}, (_, index) => index);
    const seed = Array.from(month || '').reduce((hash, char) => {
      return Math.imul(31, hash) + char.charCodeAt(0) | 0;
    }, day || 1);
    let state = seed || 1;
    const random = () => {
      state = Math.imul(1664525, state) + 1013904223 | 0;
      return (state >>> 0) / 4294967296;
    };
    for(let index = available.length - 1; index > 0; index--){
      const target = Math.floor(random() * (index + 1));
      [available[index], available[target]] = [available[target], available[index]];
    }
    return new Set(available.slice(0, Math.min(count, capacity)));
  }

  function capacityInfo(used){
    const office = activeOffice();
    const capacity = office ? office.capacity : 0;
    const safe = Math.max(0, Number(used) || 0);
    const pct = capacity ? Math.min(100, Math.round((safe / capacity) * 100)) : 0;
    return {
      capacity: capacity,
      used: safe,
      pct: pct,
      level: pct >= 75 ? 'high' : pct >= 40 ? 'mid' : 'low',
      name: office ? office.name : '',
      text: (office ? office.name + ': ' : '') + safe + ' / ' + capacity + ' (' + pct + '%)'
    };
  }

  function applyLabels(){
    const office = activeOffice();
    const eyebrow = get('officePlanEyebrow');
    const title = get('officePlanTitle');
    if(eyebrow && typeof t === 'function') eyebrow.textContent = t('floorPlan.title');
    if(title && office) title.textContent = office.name;
    ['DateLabel', 'Occupied', 'Free', 'Note'].forEach(id => {
      const element = get('officePlan' + id);
      if(element && typeof t === 'function') element.textContent = t('floorPlan.' + id[0].toLowerCase() + id.slice(1));
    });
  }

  function render(){
    const office = activeOffice();
    if(!office || !picker) return;
    const day = Number(picker.value);
    const closed = closedDays.has(day);
    const planned = closed ? 0 : countOffice(selections, day);
    const free = Math.max(0, office.capacity - planned);
    const occupied = occupiedSeats(day, planned, office.capacity);
    chairNodes.forEach((chair, index) => chair.classList.toggle('is-occupied', occupied.has(index)));
    const count = get('officePlanCount');
    if(count) count.textContent = planned + ' / ' + office.capacity;
    const status = get('officePlanStatus');
    if(status && typeof t === 'function'){
      status.dataset.level = closed ? 'closed' : planned >= office.capacity ? 'full' : 'open';
      status.textContent = closed ? (closedLabels.get(day) || '')
        : planned > office.capacity ? (planned - office.capacity) + ' ' + t('floorPlan.over')
        : !free ? t('floorPlan.full') : free + ' ' + t('floorPlan.available');
    }
    document.querySelectorAll('#calendarGrid .day.plan-selected').forEach(cell => cell.classList.remove('plan-selected'));
    document.querySelector('#calendarGrid .day[data-idx="' + (day - 1) + '"]')?.classList.add('plan-selected');
    applyLabels();
  }

  function setOffice(id){
    if(!isOffice(id)) return false;
    const changed = id !== activeId || !chairNodes.length;
    activeId = id;
    if(changed) buildLayout(OFFICES[id]);
    applyLabels();
    if(month) render();
    return true;
  }

  function setAssignments(map){
    assignments = Object.assign(Object.create(null), map);
    if(month) render();
  }

  function setAssignment(user, id){
    if(!user) return;
    if(isOffice(id)) assignments[user] = id;
    else delete assignments[user];
    if(month) render();
  }

  function officeSection(office, members, nameOf, translate, current){
    const section = document.createElement('section');
    section.className = 'day-office-group' + (current ? ' is-current' : '');
    const head = document.createElement('header');
    const heading = document.createElement('h3');
    heading.textContent = office ? office.name : translate('unassignedOffice');
    const count = document.createElement('strong');
    count.textContent = office ? members.length + '/' + office.capacity : String(members.length);
    head.append(heading, count);
    section.append(head);
    if(!members.length){
      const empty = document.createElement('p');
      empty.className = 'is-empty';
      empty.textContent = translate('noOneHere');
      section.append(empty);
    } else {
      const listEl = document.createElement('ul');
      members.forEach(user => {
        const item = document.createElement('li');
        item.textContent = nameOf(user);
        listEl.append(item);
      });
      section.append(listEl);
    }
    return section;
  }

  function positionPopup(popup, event, anchor){
    const rect = popup.getBoundingClientRect();
    const origin = anchor.getBoundingClientRect();
    const x = event.detail ? event.clientX : origin.left;
    const y = event.detail ? event.clientY : origin.bottom;
    const left = Math.min(x + 12, window.innerWidth - rect.width - 12);
    const top = Math.min(y + 12, window.innerHeight - rect.height - 12);
    popup.style.left = Math.max(8, left) + 'px';
    popup.style.top = Math.max(8, top) + 'px';
  }

  function closeDayUsers(){ dismissPopup?.(); }

  function showDayUsers(event, dayNumber, users, {t: translate, getUserDisplayName: nameOf, anchor}){
    closeDayUsers();
    const locale = window.currentLang === 'ro' ? 'ro' : 'en';
    const popup = document.createElement('div');
    popup.id = 'dayUsersPopup';
    popup.className = 'popup-day-users';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', translate('day') + ' ' + dayNumber);
    const header = document.createElement('div');
    header.className = 'popup-day-users__header';
    const title = document.createElement('b');
    title.textContent = translate('day') + ' ' + dayNumber;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'popup-close-btn';
    close.setAttribute('aria-label', translate('close'));
    close.textContent = '\u00d7';
    header.append(title, close);
    popup.append(header);

    const people = users.slice().sort((a, b) => nameOf(a).localeCompare(nameOf(b), locale));
    const ordered = list().sort((a, b) => Number(b.id === activeId) - Number(a.id === activeId));
    ordered.forEach(office => {
      const members = people.filter(user => assignments[user] === office.id);
      popup.append(officeSection(office, members, nameOf, translate, office.id === activeId));
    });
    const unassigned = people.filter(user => !isOffice(assignments[user]));
    if(unassigned.length) popup.append(officeSection(null, unassigned, nameOf, translate, false));
    document.body.appendChild(popup);
    positionPopup(popup, event, anchor);
    const listeners = new AbortController();
    dismissPopup = (restoreFocus = false) => {
      listeners.abort();
      popup.remove();
      dismissPopup = null;
      if(restoreFocus) anchor.focus({preventScroll:true});
    };
    close.onclick = () => dismissPopup(true);
    document.addEventListener('pointerdown', ev => {
      if(!popup.contains(ev.target)) closeDayUsers();
    }, {signal: listeners.signal});
    popup.addEventListener('keydown', ev => {
      if(ev.key !== 'Escape') return;
      ev.preventDefault();
      dismissPopup(true);
    }, {signal: listeners.signal});
    close.focus({preventScroll:true});
  }

  function setMonth(year, monthIndex, calendars, holidays){
    if(!picker) return;
    const key = year + '-' + monthIndex;
    const now = new Date();
    const days = new Date(year, monthIndex + 1, 0).getDate();
    const selected = key === month ? Number(picker.value)
      : now.getFullYear() === year && now.getMonth() === monthIndex ? now.getDate() : 1;
    month = key;
    selections = {...(calendars || {})};
    closedDays = new Set();
    closedLabels = new Map();
    const format = new Intl.DateTimeFormat(window.currentLang === 'ro' ? 'ro-RO' : 'en-GB', {weekday:'short', day:'numeric', month:'short'});
    const options = [];
    for(let d = 1; d <= days; d++){
      const date = new Date(year, monthIndex, d);
      const dateKey = year + '-' + String(monthIndex + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const holiday = holidays && holidays[dateKey];
      if(holiday || date.getDay() === 0 || date.getDay() === 6){
        closedDays.add(d);
        closedLabels.set(d, holiday || (typeof t === 'function' ? t('weekend') : ''));
      }
      const option = document.createElement('option');
      option.value = d;
      option.textContent = format.format(date);
      options.push(option);
    }
    picker.replaceChildren(...options);
    selectDay(selected);
  }

  function selectDay(day){
    if(picker) picker.value = day;
    render();
  }

  function updateUser(user, year, monthIndex, days){
    if(month !== year + '-' + monthIndex) return;
    selections[user] = days;
    render();
  }

  if(picker) picker.addEventListener('change', render);
  window.officePlan = {
    get capacity(){ return activeOffice() ? activeOffice().capacity : 0; },
    offices: OFFICES,
    isOffice: isOffice,
    list: list,
    current: activeOffice,
    countOffice: countOffice,
    capacityInfo: capacityInfo,
    setOffice: setOffice,
    setAssignments: setAssignments,
    setAssignment: setAssignment,
    setMonth: setMonth,
    selectDay: selectDay,
    updateUser: updateUser,
    render: render,
    closeDayUsers: closeDayUsers,
    showDayUsers: showDayUsers,
    applyLabels: applyLabels
  };
})();
