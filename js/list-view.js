/**
 * mydaysaremessy - List View Component & Quick Inline Editing Helpers
 */

import { appState, viewState, saveStateToLocalStorage } from './state.js';
import {
  getMonday,
  addDays,
  formatDateIso,
  formatDayHeader,
  format12HourTime,
  getPlatformIconClass,
  getChannelBadgeClass,
  getStatusBadgeClass,
  escapeHtml
} from './helpers.js';
import { render } from './app-core.js';

export function renderWeekListView() {
  const container = document.getElementById('listViewContainer');
  if (!container) return;
  container.innerHTML = '';

  const filterChanEl = document.getElementById('filterChannel');
  const filterStatEl = document.getElementById('filterStatus');
  const selectedChannel = filterChanEl ? filterChanEl.value : 'ALL';
  const selectedStatus = filterStatEl ? filterStatEl.value : 'ALL';

  const mon = getMonday(viewState.currentDate);
  const todayIso = formatDateIso(new Date());

  for (let i = 0; i < 7; i++) {
    const dayDate = addDays(mon, i);
    const dayIso = formatDateIso(dayDate);
    const isToday = (dayIso === todayIso);

    let dayVideos = appState.videos.filter(v => v.date === dayIso);

    if (selectedChannel !== 'ALL') {
      dayVideos = dayVideos.filter(v => v.channelId === selectedChannel);
    }
    if (selectedStatus !== 'ALL') {
      dayVideos = dayVideos.filter(v => v.status === selectedStatus);
    }

    dayVideos.sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00'));

    const dayCol = document.createElement('div');
    dayCol.className = 'col-12 mb-4';

    let dayHeaderHtml = `
      <div class="d-flex align-items-center justify-content-between pe-0 ps-0 me-0 ms-0 pb-2 mb-2 border-bottom border-secondary border-opacity-25">
        <div class="d-flex align-items-center gap-2">
          <h6 class="fw-bold text-light mb-0 fs-6">${formatDayHeader(dayDate)}</h6>
          ${isToday ? '<span class="badge bg-primary fw-bold border border-white border-opacity-50 shadow-sm">TODAY</span>' : ''}
        </div>
        <button class="btn btn-sm btn-outline-secondary py-0 px-2 fw-semibold" style="font-size: 0.8rem;" onclick="openAddVideoForDate('${dayIso}')">
          <i class="bi bi-plus-lg me-1"></i> Add Entry
        </button>
      </div>
    `;

    let contentHtml = '';

    if (dayVideos.length === 0) {
      contentHtml = `
        <div class="text-muted small py-2 px-1">
          <i class="bi bi-dash-circle me-1"></i> No videos scheduled.
        </div>
      `;
    } else {
      contentHtml = `<div class="list-group list-group-flush shadow-sm" style="overflow:visible;">`;
      dayVideos.forEach(video => {
        const channel = appState.channels.find(c => c.id === video.channelId) || {
          name: 'Unknown',
          platform: 'Other',
          color: 'secondary',
          iconUrl: ''
        };

        const statusBadgeClass = getStatusBadgeClass(video.status);
        const pIconClass = getPlatformIconClass(channel.platform);
        const iconHtml = channel.iconUrl 
          ? `<img src="${channel.iconUrl}" class="me-1 logo-hover-target channel-logo-fixed-width" width="64" height="64" alt="${escapeHtml(channel.name)}" data-logo-name="${escapeHtml(channel.name)}" data-logo-platform="${channel.platform}" data-logo-url="${channel.iconUrl}">` 
          : `<i class="bi ${pIconClass} me-1 logo-hover-target channel-logo-fixed-width" data-logo-name="${escapeHtml(channel.name)}" data-logo-platform="${channel.platform}" data-logo-icon="${pIconClass}"></i>`;

        const badgeClass = getChannelBadgeClass(channel.color);

        const statusDropdownItems = `
          <li><a class="dropdown-item small" href="#" onclick="setDirectStatus('${video.id}', 'Planned'); return false;"><i class="bi bi-clock-history text-warning me-2"></i>Planned</a></li>
          <li><a class="dropdown-item small" href="#" onclick="setDirectStatus('${video.id}', 'In Progress'); return false;"><i class="bi bi-play-circle text-info me-2"></i>In Progress</a></li>
          <li><a class="dropdown-item small" href="#" onclick="setDirectStatus('${video.id}', 'Completed'); return false;"><i class="bi bi-check-circle text-success me-2"></i>Completed</a></li>
          <li><a class="dropdown-item small" href="#" onclick="setDirectStatus('${video.id}', 'Cancelled'); return false;"><i class="bi bi-x-circle text-danger me-2"></i>Cancelled</a></li>
        `;

        contentHtml += `
          <div class="list-group-item bg-dark text-light border-secondary py-2 px-3">
            <div class="row align-items-center g-2">
              
              <!-- Col 1: Time Popup (col-md-2) -->
              <div class="col-6">
                <div class="dropdown d-inline-block">
                  <span class="badge bg-dark border border-secondary text-light dropdown-toggle py-1" data-bs-toggle="dropdown" data-bs-auto-close="outside" style="cursor:pointer;" title="Click to quick edit release time">
                    <i class="bi bi-clock me-1 text-muted"></i>${format12HourTime(video.time)}
                  </span>
                  <div class="dropdown-menu dropdown-menu-dark p-3 shadow" style="min-width: 210px; z-index: 1050;">
                    <div class="small fw-bold mb-2">Edit Time</div>
                    <div class="input-group input-group-sm mb-2">
                      <input type="time" class="form-control form-control-sm" id="quickTimeInput_${video.id}" value="${video.time || '18:00'}">
                      <button class="btn btn-primary btn-sm fw-bold" onclick="saveQuickTime('${video.id}')">Save</button>
                    </div>
                    <div class="d-flex flex-wrap gap-1">
                      <button class="btn btn-outline-secondary btn-sm py-0 px-1 text-nowrap" style="font-size:0.75rem;" onclick="setQuickTimePreset('${video.id}', '09:00')">9:00 AM</button>
                      <button class="btn btn-outline-secondary btn-sm py-0 px-1 text-nowrap" style="font-size:0.75rem;" onclick="setQuickTimePreset('${video.id}', '12:00')">12:00 PM</button>
                      <button class="btn btn-outline-secondary btn-sm py-0 px-1 text-nowrap" style="font-size:0.75rem;" onclick="setQuickTimePreset('${video.id}', '15:00')">3:00 PM</button>
                      <button class="btn btn-outline-secondary btn-sm py-0 px-1 text-nowrap" style="font-size:0.75rem;" onclick="setQuickTimePreset('${video.id}', '18:00')">6:00 PM</button>
                      <button class="btn btn-outline-secondary btn-sm py-0 px-1 text-nowrap" style="font-size:0.75rem;" onclick="setQuickTimePreset('${video.id}', '20:00')">8:00 PM</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Col 2: Channel Badge with Fixed Logo Popup (col-md-2) -->
              <div class="col-6 col-md-2">
              </div>

              <!-- Col 3: Title with Text Wrapping & Notes Dropdown Popup (col-md-5) -->
              <div class="col-12 col-md-5">
              <div class="d-flex align-items-center gap-1">
                ${iconHtml}
                <div class="d-flex flex-column flex-grow-1">
                <div class="fw-semibold text-wrap me-1 text-light" style="word-break: break-word; white-space: normal;">
                  <small class="text-muted">${channel.name}</small>
                  <br>
                  ${escapeHtml(video.title)}
                  ${video.url ? `<a href="${escapeHtml(video.url)}" target="_blank" class="ms-1 text-info"><i class="bi bi-box-arrow-up-right"></i></a>` : ''}
                </div>
                
                <!-- High-Contrast Notes Popup -->
                <div class="dropdown">
                  <span class="small text-muted dropdown-toggle d-inline-block text-truncate w-100" data-bs-toggle="dropdown" data-bs-auto-close="outside" style="cursor:pointer;" title="Click to quick edit description/notes">
                    <i class="bi bi-card-text me-1"></i>${video.notes ? escapeHtml(video.notes) : 'Add note / description...'}
                  </span>
                  <div class="dropdown-menu dropdown-menu-dark p-3 shadow" style="min-width: 280px; z-index: 1050;">
                    <div class="small fw-bold mb-2">Edit Description / Notes</div>
                    <textarea class="form-control form-control-sm mb-2" id="quickNotesInput_${video.id}" rows="3" placeholder="Add notes, tags, script info...">${escapeHtml(video.notes || '')}</textarea>
                    <div class="d-flex justify-content-end gap-1">
                      <button class="btn btn-primary btn-sm fw-bold" onclick="saveQuickNotes('${video.id}')">Save Notes</button>
                    </div>
                  </div>
                  </div>
                  </div>
                </div>
              </div>

              <!-- Col 4: Status Popup (col-md-2) -->
              <div class="col-6 col-md text-md-end">
                <div class="dropdown d-inline-block w-100">
                  <button class="btn btn-sm ${statusBadgeClass} dropdown-toggle border-0 fw-bold video-status-button" type="button" data-bs-toggle="dropdown" aria-expanded="false" title="Click to change status">
                    ${video.status}
                  </button>
                  <ul class="dropdown-menu dropdown-menu-dark shadow" style="z-index: 1050;">
                    ${statusDropdownItems}
                  </ul>
                </div>
              </div>

              <!-- Col 5: Single Clean Row Actions (col-md-1) -->
              <div class="col-6 col-md-1 text-end">
                <div class="btn-group btn-group-sm" role="group">
                  <button type="button" class="btn btn-outline-info fw-bold" onclick="editVideo('${video.id}')" title="Edit Full Entry">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button type="button" class="btn btn-outline-danger fw-bold" onclick="deleteVideo('${video.id}')" title="Delete Entry">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>

            </div>
          </div>
        `;
      });
      contentHtml += `</div>`;
    }

    dayCol.innerHTML = `
      ${dayHeaderHtml}
      ${contentHtml}
    `;

    container.appendChild(dayCol);
  }
}

export function setDirectStatus(videoId, newStatus) {
  const video = appState.videos.find(v => v.id === videoId);
  if (video) {
    video.status = newStatus;
    saveStateToLocalStorage();
    render();
  }
}

export function saveQuickTime(videoId) {
  const input = document.getElementById(`quickTimeInput_${videoId}`);
  if (input && input.value) {
    const video = appState.videos.find(v => v.id === videoId);
    if (video) {
      video.time = input.value;
      saveStateToLocalStorage();
      render();
    }
  }
}

export function setQuickTimePreset(videoId, newTime) {
  const video = appState.videos.find(v => v.id === videoId);
  if (video) {
    video.time = newTime;
    saveStateToLocalStorage();
    render();
  }
}

export function saveQuickNotes(videoId) {
  const input = document.getElementById(`quickNotesInput_${videoId}`);
  if (input) {
    const video = appState.videos.find(v => v.id === videoId);
    if (video) {
      video.notes = input.value.trim();
      saveStateToLocalStorage();
      render();
    }
  }
}
