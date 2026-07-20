/**
 * mydaysaremessy - Calendar View Component
 */

import { appState, viewState } from './state.js';
import {
  getMonday,
  addDays,
  formatDateIso,
  parseIsoDate,
  formatDayHeader,
  format12HourTime,
  getPlatformIconClass,
  getChannelBadgeClass,
  getStatusBadgeClass,
  escapeHtml
} from './helpers.js';
import { openAddVideoForDate } from './crud.js';
import { render } from './app-core.js';

let activePopovers = [];

export function renderMonthCalendarView() {
  activePopovers.forEach(p => {
    try { p.dispose(); } catch (e) {}
  });
  activePopovers = [];

  const tbody = document.getElementById('monthCalendarTbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const filterChanEl = document.getElementById('filterChannel');
  const filterStatEl = document.getElementById('filterStatus');
  const selectedChannel = filterChanEl ? filterChanEl.value : 'ALL';
  const selectedStatus = filterStatEl ? filterStatEl.value : 'ALL';

  const year = viewState.currentDate.getFullYear();
  const month = viewState.currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const startDate = getMonday(firstDayOfMonth);
  const todayIso = formatDateIso(new Date());

  let currDate = new Date(startDate);
  
  for (let week = 0; week < 5; week++) {
    const tr = document.createElement('tr');

    for (let day = 0; day < 7; day++) {
      const dayIso = formatDateIso(currDate);
      const isCurrentMonth = (currDate.getMonth() === month);
      const isToday = (dayIso === todayIso);

      let dayVideos = appState.videos.filter(v => v.date === dayIso);
      if (selectedChannel !== 'ALL') {
        dayVideos = dayVideos.filter(v => v.channelId === selectedChannel);
      }
      if (selectedStatus !== 'ALL') {
        dayVideos = dayVideos.filter(v => v.status === selectedStatus);
      }

      dayVideos.sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00'));

      const td = document.createElement('td');
      td.className = `p-2 ${isCurrentMonth ? '' : 'text-muted bg-dark bg-opacity-50'} ${isToday ? 'table-primary fw-bold' : ''}`;
      
      td.style.width = '14.28%';
      td.style.verticalAlign = 'top';
      td.style.cursor = 'pointer';

      let cellInnerHtml = `
        <div class="d-flex justify-content-between align-items-center mb-1">
          <span class="small ${isToday ? 'badge bg-primary border border-white border-opacity-50' : ''}">${currDate.getDate()}</span>
          ${dayVideos.length > 0 ? `<span class="badge bg-secondary">${dayVideos.length}</span>` : ''}
        </div>
      `;

      if (dayVideos.length > 0) {
        cellInnerHtml += `<div class="d-flex flex-column gap-1">`;
        dayVideos.forEach(v => {
          const ch = appState.channels.find(c => c.id === v.channelId);
          const badgeClass = getChannelBadgeClass(ch ? ch.color : 'secondary');
          const pIcon = getPlatformIconClass(ch ? ch.platform : '');
          const iconHtml = (ch && ch.iconUrl) 
            ? `<img src="${ch.iconUrl}" class="me-1 logo-hover-target flex-shrink-0" width="14" height="14" data-logo-name="${escapeHtml(ch ? ch.name : 'Channel')}" data-logo-platform="${ch ? ch.platform : ''}" data-logo-url="${ch.iconUrl}">`
            : `<i class="bi ${pIcon} me-1 logo-hover-target flex-shrink-0" data-logo-name="${escapeHtml(ch ? ch.name : 'Channel')}" data-logo-platform="${ch ? ch.platform : ''}" data-logo-icon="${pIcon}"></i>`;

          cellInnerHtml += `
            <div class="badge ${badgeClass} text-wrap text-start w-100 d-flex align-items-start p-1" style="white-space: normal; word-break: break-word;" title="${escapeHtml(v.title)}">
              ${iconHtml}<span class="lh-sm">${v.time ? format12HourTime(v.time) + ' ' : ''}${escapeHtml(v.title)}</span>
            </div>
          `;
        });
        cellInnerHtml += `</div>`;
      }

      td.innerHTML = cellInnerHtml;

      const targetDateIso = dayIso;
      td.addEventListener('click', (e) => {
        if (e.target && (e.target.tagName === 'A' || e.target.closest('.dropdown'))) return;
        openAddVideoForDate(targetDateIso);
      });

      // Formatted Popover HTML with Channel Icons & Immediate Show / Fade Out engine
      let popoverTitle = `<div class="d-flex align-items-center justify-content-between gap-2 py-1"><span class="fw-bold text-light"><i class="bi bi-calendar3 text-primary me-1"></i>${formatDayHeader(currDate)}</span></div>`;
      let popoverBody = '';

      if (dayVideos.length === 0) {
        popoverBody = '<div class="text-muted small py-1"><i class="bi bi-dash-circle me-1"></i>No scheduled videos</div>';
      } else {
        popoverBody = '<div class="d-flex flex-column gap-2 p-1" style="min-width: 260px; max-width: 300px;">';
        dayVideos.forEach(v => {
          const ch = appState.channels.find(c => c.id === v.channelId);
          const chName = ch ? ch.name : 'Unknown';
          const badgeClass = getChannelBadgeClass(ch ? ch.color : 'secondary');
          const pIcon = getPlatformIconClass(ch ? ch.platform : '');
          const statusBadge = getStatusBadgeClass(v.status);
          
          const iconHtml = (ch && ch.iconUrl)
            ? `<img src="${ch.iconUrl}" class="me-1 flex-shrink-0" width="14" height="14" alt="Icon">`
            : `<i class="bi ${pIcon} me-1 flex-shrink-0"></i>`;

          popoverBody += `
            <div class="p-2 bg-dark border border-secondary shadow-sm">
              <div class="d-flex align-items-center justify-content-between gap-1 mb-1">
                <span class="badge ${badgeClass} text-truncate">${iconHtml}${escapeHtml(chName)}</span>
                <span class="badge bg-dark border border-secondary text-light fw-normal" style="font-size:0.75rem;"><i class="bi bi-clock me-1 text-muted"></i>${format12HourTime(v.time)}</span>
              </div>
              <div class="fw-bold text-white text-wrap mb-1" style="word-break: break-word; font-size: 0.85rem;">${escapeHtml(v.title)}</div>
              <div class="d-flex align-items-center justify-content-between mt-1">
                <span class="badge ${statusBadge} px-2 py-1">${v.status}</span>
                ${v.url ? `<a href="${escapeHtml(v.url)}" target="_blank" class="small text-info text-decoration-none fw-semibold"><i class="bi bi-box-arrow-up-right me-1"></i>Link</a>` : ''}
              </div>
            </div>
          `;
        });
        popoverBody += '</div>';
      }

      try {
        const popover = new bootstrap.Popover(td, {
          trigger: 'hover focus',
          html: true,
          container: 'body',
          placement: 'auto',
          animation: true,
          title: popoverTitle,
          content: popoverBody
        });
        activePopovers.push(popover);
      } catch (e) {
        console.warn('Popover creation warning:', e);
      }

      tr.appendChild(td);
      currDate = addDays(currDate, 1);
    }

    tbody.appendChild(tr);
  }
}

export function jumpToDateFromPopup(val) {
  if (val) {
    viewState.currentDate = parseIsoDate(val);
    render();
  }
}

export function setQuickDatePreset(preset) {
  if (preset === 'today') {
    viewState.currentDate = new Date();
  } else if (preset === 'prevWeek') {
    viewState.currentDate = addDays(viewState.currentDate, -7);
  } else if (preset === 'nextWeek') {
    viewState.currentDate = addDays(viewState.currentDate, 7);
  }
  render();
}
