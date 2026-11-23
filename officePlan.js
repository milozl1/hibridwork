(function(){
  const benches = 4;
  const seatsPerRow = 4;
  const capacity = benches * seatsPerRow * 2;
  const get = id => document.getElementById(id);
  const picker = get('officePlanDay');
  const chairNodes = [];
  let month = null;
  let selections = {};
  let closedDays = new Set();
  let closedLabels = new Map();

  for(let bank=0; bank<benches; bank++){
    const bench = document.createElement('div');
    bench.className = 'office-bench';
    for(let row=0; row<2; row++){
      const seatRow = document.createElement('div');
      seatRow.className = 'office-seat-row';
      for(let seat=0; seat<seatsPerRow; seat++){
        const chair = document.createElement('span');
        chair.className = 'office-chair';
        seatRow.append(chair);
        chairNodes.push(chair);
      }
      bench.append(seatRow);
      if(row===0){
        const table = document.createElement('div');
        table.className = 'office-desk';
        bench.append(table);
      }
    }
    get('officePlanBenches').append(bench);
  }

  function countOffice(calendars, day){
    if(closedDays.has(day)) return 0;
    return Object.values(calendars).filter(days => days?.[day-1]==='office').length;
  }

  function occupiedSeats(day, count){
    const available = Array.from({length: capacity}, (_, index) => index);
    const seed = Array.from(month || '').reduce((hash, char) => {
      return Math.imul(31, hash) + char.charCodeAt(0) | 0;
    }, day || 1);
    let state = seed || 1;
    const random = () => {
      state = Math.imul(1664525, state) + 1013904223 | 0;
      return (state >>> 0) / 4294967296;
    };
    for(let index=available.length-1; index>0; index--){
      const target = Math.floor(random() * (index+1));
      [available[index], available[target]] = [available[target], available[index]];
    }
    return new Set(available.slice(0, Math.min(count, capacity)));
  }

  function render(){
    const day = Number(picker.value);
    const closed = closedDays.has(day);
    const planned = closed ? 0 : countOffice(selections, day);
    const free = Math.max(0, capacity - planned);
    const occupied = occupiedSeats(day, planned);
    chairNodes.forEach((chair, index)=> chair.classList.toggle('is-occupied', occupied.has(index)));
    get('officePlanCount').textContent = `${planned} / ${capacity}`;
    const status = get('officePlanStatus');
    status.dataset.level = closed ? 'closed' : planned>=capacity ? 'full' : 'open';
    status.textContent = closed ? closedLabels.get(day)
      : planned>capacity ? `${planned-capacity} ${t('floorPlan.over')}`
      : !free ? t('floorPlan.full') : `${free} ${t('floorPlan.available')}`;
    document.querySelectorAll('#calendarGrid .day.plan-selected').forEach(cell=>cell.classList.remove('plan-selected'));
    document.querySelector(`#calendarGrid .day[data-idx="${day-1}"]`)?.classList.add('plan-selected');
  }

  function setMonth(year, monthIndex, calendars, holidays){
    const key = `${year}-${monthIndex}`;
    const now = new Date();
    const days = new Date(year, monthIndex+1, 0).getDate();
    const selected = key===month ? Number(picker.value)
      : now.getFullYear()===year && now.getMonth()===monthIndex ? now.getDate() : 1;
    month = key;
    selections = {...calendars};
    closedDays = new Set();
    closedLabels = new Map();
    ['Eyebrow','Title','DateLabel','Occupied','Free','Note'].forEach(id=>{
      const element = get(`officePlan${id}`);
      if(element) element.textContent = t(`floorPlan.${id[0].toLowerCase()}${id.slice(1)}`);
    });
    const format = new Intl.DateTimeFormat(window.currentLang==='ro' ? 'ro-RO' : 'en-GB', {weekday:'short', day:'numeric', month:'short'});
    const options = [];
    for(let d=1; d<=days; d++){
      const date = new Date(year, monthIndex, d);
      const dateKey = `${year}-${String(monthIndex+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const holiday = holidays[dateKey];
      if(holiday || date.getDay()===0 || date.getDay()===6){
        closedDays.add(d);
        closedLabels.set(d, holiday || t('weekend'));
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
    picker.value = day;
    render();
  }

  function updateUser(user, year, monthIndex, days){
    if(month!==`${year}-${monthIndex}`) return;
    selections[user] = days;
    render();
  }

  picker.addEventListener('change', render);
  window.officePlan = {capacity, countOffice, setMonth, selectDay, updateUser, render};
})();
