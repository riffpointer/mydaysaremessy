/**
 * mydaysaremessy - Core Orchestrator & Stats Calculation Engine
 */

import { appState, viewState } from './state.js';
import { getMonday, addDays, formatDateIso, getPlatformIconClass, escapeHtml } from './helpers.js';
import { renderWeekListView } from './list-view.js';
import { renderMonthCalendarView } from './calendar-view.js';
import { renderChannelsList, setElText } from './crud.js';
import { attachLogoHoverPopups } from './logo-popup.js';

export function render() {
  updateStats();
  renderTopChannelsSummary();
  populateChannelDropdowns();
  renderMainView();
  renderChannelsList();
  attachLogoHoverPopups();
}

export function updateStats() {
  const mon = getMonday(viewState.currentDate);
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    weekDays.push(formatDateIso(addDays(mon, i)));
  }

  const weekVideos = appState.videos.filter(v => weekDays.includes(v.date));
  const completed = weekVideos.filter(v => v.status === 'Completed').length;
  const planned = weekVideos.filter(v => v.status === 'Planned' || v.status === 'In Progress').length;
  const completionRate = weekVideos.length > 0 ? Math.round((completed / weekVideos.length) * 100) : 0;

  setElText('statWeekTotal', weekVideos.length);
  setElText('statWeekSubtext', `${weekVideos.length} scheduled this week`);

  setElText('statCompleted', completed);
  setElText('statCompletedSubtext', `${completionRate}% completion rate`);

  setElText('statPlanned', planned);
  setElText('statPendingSubtext', `${planned} pending entrys`);

  setElText('statChannels', appState.channels.length);
  setElText('channelCountBadge', appState.channels.length);

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  if (viewState.activeView === 'list') {
    const sun = addDays(mon, 6);
    setElText('dateRangeLabel', `Week of ${months[mon.getMonth()].substring(0, 3)} ${mon.getDate()} - ${months[sun.getMonth()].substring(0, 3)} ${sun.getDate()}, ${sun.getFullYear()}`);
  } else {
    setElText('dateRangeLabel', `${months[viewState.currentDate.getMonth()]} ${viewState.currentDate.getFullYear()}`);
  }
}

export function showGraphModal(category) {
  const mon = getMonday(viewState.currentDate);
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    weekDays.push(formatDateIso(addDays(mon, i)));
  }

  const weekVideos = appState.videos.filter(v => weekDays.includes(v.date));
  const total = weekVideos.length;
  const completed = weekVideos.filter(v => v.status === 'Completed').length;
  const inProgress = weekVideos.filter(v => v.status === 'In Progress').length;
  const planned = weekVideos.filter(v => v.status === 'Planned').length;

  setElText('graphStatTotal', total);
  setElText('graphStatCompleted', completed);
  setElText('graphStatPending', planned + inProgress);

  const compPct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const progPct = total > 0 ? Math.round((inProgress / total) * 100) : 0;
  const planPct = total > 0 ? Math.round((planned / total) * 100) : 0;

  const barComp = document.getElementById('graphBarCompleted');
  const barProg = document.getElementById('graphBarInProgress');
  const barPlan = document.getElementById('graphBarPlanned');

  if (barComp) { barComp.style.width = compPct + '%'; barComp.textContent = compPct > 0 ? compPct + '%' : ''; }
  if (barProg) { barProg.style.width = progPct + '%'; barProg.textContent = progPct > 0 ? progPct + '%' : ''; }
  if (barPlan) { barPlan.style.width = planPct + '%'; barPlan.textContent = planPct > 0 ? planPct + '%' : ''; }

  const container = document.getElementById('graphDailyBarsContainer');
  if (container) {
    container.innerHTML = '';
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    for (let i = 0; i < 7; i++) {
      const dIso = weekDays[i];
      const count = weekVideos.filter(v => v.date === dIso).length;
      const maxCount = Math.max(...dayNames.map((_, idx) => weekVideos.filter(v => v.date === weekDays[idx]).length), 1);
      const widthPct = Math.round((count / maxCount) * 100);

      const row = document.createElement('div');
      row.className = 'd-flex align-items-center gap-2 small';
      row.innerHTML = `
        <span style="width: 40px;" class="fw-semibold text-muted">${dayNames[i]}</span>
        <div class="flex-grow-1 bg-dark overflow-hidden" style="height: 16px;">
          <div class="bg-primary h-100" style="width: ${widthPct}%; transition: width 0.4s ease;"></div>
        </div>
        <span style="width: 30px;" class="text-end fw-bold">${count}</span>
      `;
      container.appendChild(row);
    }
  }

  const modalEl = document.getElementById('graphModal');
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

export function renderTopChannelsSummary() {
  const container = document.getElementById('topChannelsList');
  if (!container) return;
  container.innerHTML = '';

  if (appState.channels.length === 0) {
    container.innerHTML = `<div class="small text-muted py-1">No channels added yet</div>`;
    return;
  }

  const channelsWithCounts = appState.channels.map(ch => {
    const count = appState.videos.filter(v => v.channelId === ch.id).length;
    return { ...ch, count };
  });

  channelsWithCounts.sort((a, b) => b.count - a.count);
  const top4 = channelsWithCounts.slice(0, 4);

  top4.forEach(ch => {
    const pIcon = getPlatformIconClass(ch.platform);
    const iconHtml = ch.iconUrl 
      ? `<img src="${ch.iconUrl}" class="me-2 logo-hover-target" width="18" height="18" alt="Icon" data-logo-name="${escapeHtml(ch.name)}" data-logo-platform="${ch.platform}" data-logo-url="${ch.iconUrl}">`
      : `<i class="bi ${pIcon} me-2 logo-hover-target" data-logo-name="${escapeHtml(ch.name)}" data-logo-platform="${ch.platform}" data-logo-icon="${pIcon}"></i>`;

    const item = document.createElement('div');
    item.className = 'list-group-item bg-transparent text-light border-0 py-1 px-0 d-flex justify-content-between align-items-center small';
    item.innerHTML = `
      <div class="d-flex align-items-center text-truncate me-2" title="${escapeHtml(ch.name)} (${ch.platform})">
        ${iconHtml}
        <span class="text-truncate fw-semibold">${escapeHtml(ch.name)}</span>
      </div>
      <span class="badge bg-secondary text-nowrap channel-count-badge">${ch.count}</span>
    `;
    container.appendChild(item);
  });
}

export function populateChannelDropdowns() {
  const filterSelect = document.getElementById('filterChannel');
  const formSelect = document.getElementById('videoChannel');

  if (!filterSelect || !formSelect) return;

  const selectedFilter = filterSelect.value;
  const selectedFormVal = formSelect.value;

  filterSelect.innerHTML = '<option value="ALL">All Channels</option>';
  formSelect.innerHTML = '';

  if (appState.channels.length === 0) {
    formSelect.innerHTML = '<option value="" disabled selected>No channels available</option>';
  } else {
    appState.channels.forEach(ch => {
      const optFilter = document.createElement('option');
      optFilter.value = ch.id;
      optFilter.textContent = `${ch.name} (${ch.platform})`;
      filterSelect.appendChild(optFilter);

      const optForm = document.createElement('option');
      optForm.value = ch.id;
      optForm.textContent = `${ch.name} (${ch.platform})`;
      formSelect.appendChild(optForm);
    });
  }

  filterSelect.value = selectedFilter || 'ALL';
  if (selectedFormVal && appState.channels.some(c => c.id === selectedFormVal)) {
    formSelect.value = selectedFormVal;
  }
}

export function renderMainView() {
  if (viewState.activeView === 'list') {
    renderWeekListView();
  } else {
    renderMonthCalendarView();
  }
}
