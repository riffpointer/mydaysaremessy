/**
 * mydaysaremessy - CRUD Operations & Modal Controllers
 */

import { appState, setAppState, saveStateToLocalStorage, DEFAULT_SEED_COLOR, setSeedColor } from './state.js';
import { formatDateIso, getPlatformIconClass, escapeHtml } from './helpers.js';
import { render } from './app-core.js';

export function resetVideoForm() {
  const form = document.getElementById('videoForm');
  if (form) form.reset();

  setVal('videoId', '');
  setElText('addVideoModalLabel', 'Schedule New Video');
  setVal('videoDate', formatDateIso(new Date()));
  setVal('videoTime', '18:00');
  setVal('videoStatus', 'Planned');
}

export function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

export function setElText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

export function openAddVideoForDate(isoDateStr) {
  resetVideoForm();
  setVal('videoDate', isoDateStr);
  const modalEl = document.getElementById('addVideoModal');
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

export function saveVideoFromForm() {
  const id = document.getElementById('videoId')?.value || '';
  const title = (document.getElementById('videoTitle')?.value || '').trim();
  const channelId = document.getElementById('videoChannel')?.value || '';
  const date = document.getElementById('videoDate')?.value || '';
  const time = document.getElementById('videoTime')?.value || '';
  const status = document.getElementById('videoStatus')?.value || 'Planned';
  const url = (document.getElementById('videoUrl')?.value || '').trim();
  const notes = (document.getElementById('videoNotes')?.value || '').trim();

  if (!title || !channelId || !date) {
    alert('Please fill in required fields.');
    return;
  }

  if (id) {
    const idx = appState.videos.findIndex(v => v.id === id);
    if (idx !== -1) {
      appState.videos[idx] = { id, title, channelId, date, time, status, url, notes };
    }
  } else {
    appState.videos.push({
      id: 'vid_' + Date.now(),
      title,
      channelId,
      date,
      time,
      status,
      url,
      notes
    });
  }

  saveStateToLocalStorage();
  const modalEl = document.getElementById('addVideoModal');
  if (modalEl) {
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
  }

  render();
}

export function editVideo(id) {
  const video = appState.videos.find(v => v.id === id);
  if (!video) return;

  setVal('videoId', video.id);
  setVal('videoTitle', video.title);
  setVal('videoChannel', video.channelId);
  setVal('videoDate', video.date);
  setVal('videoTime', video.time || '');
  setVal('videoStatus', video.status || 'Planned');
  setVal('videoUrl', video.url || '');
  setVal('videoNotes', video.notes || '');

  setElText('addVideoModalLabel', 'Edit Video Entry');
  const modalEl = document.getElementById('addVideoModal');
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

export function deleteVideo(id) {
  if (confirm('Delete this entry?')) {
    appState.videos = appState.videos.filter(v => v.id !== id);
    saveStateToLocalStorage();
    render();
  }
}

export function renderChannelsList() {
  const tbody = document.getElementById('channelsTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (appState.channels.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted py-3">No channels added yet.</td>
      </tr>
    `;
    return;
  }

  appState.channels.forEach(ch => {
    const videoCount = appState.videos.filter(v => v.channelId === ch.id).length;
    const pIconClass = getPlatformIconClass(ch.platform);
    const iconHtml = ch.iconUrl 
      ? `<img src="${ch.iconUrl}" class="border border-secondary logo-hover-target" width="32" height="32" alt="Icon" data-logo-name="${escapeHtml(ch.name)}" data-logo-platform="${ch.platform}" data-logo-url="${ch.iconUrl}">`
      : `<i class="bi ${pIconClass} fs-4 logo-hover-target" data-logo-name="${escapeHtml(ch.name)}" data-logo-platform="${ch.platform}" data-logo-icon="${pIconClass}"></i>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="text-center">${iconHtml}</td>
      <td class="fw-semibold">${escapeHtml(ch.name)}</td>
      <td><span class="badge bg-secondary">${ch.platform}</span></td>
      <td class="text-end">
        <span class="small text-muted me-2">${videoCount} videos</span>
        <button class="btn btn-sm btn-outline-info me-1 fw-bold" onclick="editChannel('${ch.id}')">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger fw-bold" onclick="deleteChannel('${ch.id}')">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

export function processIconFile(file, callback) {
  if (!file) {
    callback(null);
    return;
  }
  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxDim = 64;
      canvas.width = maxDim;
      canvas.height = maxDim;
      ctx.drawImage(img, 0, 0, maxDim, maxDim);
      const dataUrl = canvas.toDataURL('image/png', 0.85);
      callback(dataUrl);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

export function saveChannelFromForm() {
  const editId = document.getElementById('channelEditId')?.value || '';
  const name = (document.getElementById('channelName')?.value || '').trim();
  const platform = document.getElementById('channelPlatform')?.value || 'YouTube';
  const color = document.getElementById('channelColor')?.value || 'youtube';
  const existingIcon = document.getElementById('existingChannelIcon')?.value || '';
  const fileInput = document.getElementById('channelIconInput');
  const file = (fileInput && fileInput.files && fileInput.files[0]) ? fileInput.files[0] : null;

  if (!name) {
    alert('Please enter channel name');
    return;
  }

  processIconFile(file, (newIconUrl) => {
    const finalIcon = newIconUrl || existingIcon || '';

    if (editId) {
      const idx = appState.channels.findIndex(c => c.id === editId);
      if (idx !== -1) {
        appState.channels[idx].name = name;
        appState.channels[idx].platform = platform;
        appState.channels[idx].color = color;
        appState.channels[idx].iconUrl = finalIcon;
      }
    } else {
      appState.channels.push({
        id: 'ch_' + Date.now(),
        name,
        platform,
        color,
        iconUrl: finalIcon
      });
    }

    resetChannelForm();
    saveStateToLocalStorage();
    render();
  });
}

export function resetChannelForm() {
  const form = document.getElementById('addChannelForm');
  if (form) form.reset();
  setVal('channelEditId', '');
  setVal('existingChannelIcon', '');
  const container = document.getElementById('iconPreviewContainer');
  if (container) container.classList.add('d-none');
  const btnSave = document.getElementById('btnSaveChannel');
  if (btnSave) btnSave.innerHTML = '<i class="bi bi-plus-circle me-1"></i> Save Channel';
}

export function editChannel(id) {
  const ch = appState.channels.find(c => c.id === id);
  if (!ch) return;

  setVal('channelEditId', ch.id);
  setVal('channelName', ch.name);
  setVal('channelPlatform', ch.platform);
  setVal('channelColor', ch.color);
  setVal('existingChannelIcon', ch.iconUrl || '');

  const container = document.getElementById('iconPreviewContainer');
  const img = document.getElementById('iconPreviewImg');
  if (ch.iconUrl) {
    if (img) img.src = ch.iconUrl;
    if (container) container.classList.remove('d-none');
    if (container) container.classList.add('d-flex');
  } else {
    if (container) container.classList.add('d-none');
  }
  
  const btnSave = document.getElementById('btnSaveChannel');
  if (btnSave) btnSave.innerHTML = '<i class="bi bi-check-circle me-1"></i> Update Channel';
}

export function deleteChannel(id) {
  const linkedVideos = appState.videos.filter(v => v.id === id || v.channelId === id);
  if (linkedVideos.length > 0) {
    if (!confirm(`This channel has ${linkedVideos.length} scheduled video(s). Delete channel and its videos?`)) return;
    appState.videos = appState.videos.filter(v => v.channelId !== id);
  } else {
    if (!confirm('Delete channel?')) return;
  }

  appState.channels = appState.channels.filter(c => c.id !== id);
  saveStateToLocalStorage();
  render();
}

export function exportDataJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `mydaysaremessy-backup-${formatDateIso(new Date())}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function importDataJSON(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);
      if (imported && Array.isArray(imported.channels) && Array.isArray(imported.videos)) {
        setAppState(imported);
        if (!appState.seedColor) appState.seedColor = DEFAULT_SEED_COLOR;
        setSeedColor(appState.seedColor);
        saveStateToLocalStorage();
        render();
        alert('Data imported successfully!');
        const modalEl = document.getElementById('configModal');
        if (modalEl) {
          const modalInstance = bootstrap.Modal.getInstance(modalEl);
          if (modalInstance) modalInstance.hide();
        }
      } else {
        alert('Invalid JSON structure.');
      }
    } catch (err) {
      alert('Error parsing JSON file: ' + err.message);
    }
  };
  reader.readAsText(file);
}
