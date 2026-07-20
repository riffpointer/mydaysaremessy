/**
 * mydaysaremessy - Main Application Entry Point & Module Orchestrator
 */

import { appState, viewState, setViewState, loadStateFromLocalStorage, saveStateToLocalStorage, setSeedColor, DEFAULT_SEED_COLOR, getAutoDailySeedColor } from './js/state.js';
import { addDays } from './js/helpers.js';
import { render, renderMainView, showGraphModal } from './js/app-core.js';
import { openCalendarPopoutWindow } from './js/popout-calendar.js';
import { jumpToDateFromPopup, setQuickDatePreset } from './js/calendar-view.js';
import { saveQuickTime, setQuickTimePreset, saveQuickNotes, setDirectStatus } from './js/list-view.js';
import {
  openAddVideoForDate,
  saveVideoFromForm,
  editVideo,
  deleteVideo,
  saveChannelFromForm,
  resetChannelForm,
  editChannel,
  deleteChannel,
  exportDataJSON,
  importDataJSON
} from './js/crud.js';

// Expose Global Window Handlers for Inline HTML Actions
window.openCalendarPopoutWindow = openCalendarPopoutWindow;
window.showGraphModal = showGraphModal;
window.jumpToDateFromPopup = jumpToDateFromPopup;
window.setQuickDatePreset = setQuickDatePreset;
window.openAddVideoForDate = openAddVideoForDate;
window.saveVideoFromForm = saveVideoFromForm;
window.editVideo = editVideo;
window.deleteVideo = deleteVideo;
window.saveQuickTime = saveQuickTime;
window.setQuickTimePreset = setQuickTimePreset;
window.saveQuickNotes = saveQuickNotes;
window.setDirectStatus = setDirectStatus;
window.resetChannelForm = resetChannelForm;
window.saveChannelFromForm = saveChannelFromForm;
window.editChannel = editChannel;
window.deleteChannel = deleteChannel;
window.exportDataJSON = exportDataJSON;
window.importDataJSON = importDataJSON;

// DOM Initialization
document.addEventListener('DOMContentLoaded', () => {
  try {
    loadStateFromLocalStorage();
    setupEventListeners();
    render();
  } catch (err) {
    console.error('Initialization error:', err);
  }
});

function addEvt(id, event, handler) {
  try {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener(event, handler);
    }
  } catch (err) {
    console.warn(`Could not attach event ${event} to #${id}:`, err);
  }
}

function setupEventListeners() {
  const btnViewList = document.getElementById('btnViewList');
  const btnViewCalendar = document.getElementById('btnViewCalendar');
  const listViewContainer = document.getElementById('listViewContainer');
  const calendarViewContainer = document.getElementById('calendarViewContainer');

  if (btnViewList) {
    btnViewList.addEventListener('click', () => {
      setViewState('list');
      btnViewList.className = 'btn btn-primary fw-bold px-3';
      if (btnViewCalendar) btnViewCalendar.className = 'btn btn-outline-primary fw-semibold px-3';
      if (listViewContainer) listViewContainer.classList.remove('d-none');
      if (calendarViewContainer) calendarViewContainer.classList.add('d-none');
      render();
    });
  }

  if (btnViewCalendar) {
    btnViewCalendar.addEventListener('click', () => {
      setViewState('calendar');
      btnViewCalendar.className = 'btn btn-primary fw-bold px-3';
      if (btnViewList) btnViewList.className = 'btn btn-outline-primary fw-semibold px-3';
      if (calendarViewContainer) calendarViewContainer.classList.remove('d-none');
      if (listViewContainer) listViewContainer.classList.add('d-none');
      render();
    });
  }

  addEvt('btnPopoutCalendar', 'click', openCalendarPopoutWindow);

  addEvt('btnPrevDate', 'click', () => {
    if (viewState.activeView === 'list') {
      setViewState(undefined, addDays(viewState.currentDate, -7));
    } else {
      setViewState(undefined, new Date(viewState.currentDate.getFullYear(), viewState.currentDate.getMonth() - 1, 1));
    }
    render();
  });

  addEvt('btnNextDate', 'click', () => {
    if (viewState.activeView === 'list') {
      setViewState(undefined, addDays(viewState.currentDate, 7));
    } else {
      setViewState(undefined, new Date(viewState.currentDate.getFullYear(), viewState.currentDate.getMonth() + 1, 1));
    }
    render();
  });

  addEvt('btnToday', 'click', () => {
    setViewState(undefined, new Date());
    render();
  });

  addEvt('filterChannel', 'change', () => renderMainView());
  addEvt('filterStatus', 'change', () => renderMainView());

  addEvt('seedColorPicker', 'input', (e) => {
    const val = e.target.value;
    appState.autoSeedColor = false;
    appState.seedColor = val;
    setSeedColor(val);
    saveStateToLocalStorage();
  });

  addEvt('seedColorPicker', 'change', (e) => {
    const val = e.target.value;
    appState.autoSeedColor = false;
    appState.seedColor = val;
    setSeedColor(val);
    saveStateToLocalStorage();
    renderMainView();
  });

  addEvt('autoSeedColorToggle', 'change', (e) => {
    appState.autoSeedColor = e.target.checked;
    if (appState.autoSeedColor) {
      appState.seedColor = getAutoDailySeedColor();
    }
    setSeedColor(appState.seedColor);
    saveStateToLocalStorage();
    renderMainView();
  });

  addEvt('btnResetSeedColor', 'click', () => {
    appState.autoSeedColor = false;
    appState.seedColor = DEFAULT_SEED_COLOR;
    setSeedColor(DEFAULT_SEED_COLOR);
    saveStateToLocalStorage();
    renderMainView();
  });

  addEvt('videoForm', 'submit', (e) => {
    e.preventDefault();
    saveVideoFromForm();
  });

  addEvt('addVideoModal', 'show.bs.modal', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.getAttribute('data-edit-id')) {
      window.resetVideoForm ? window.resetVideoForm() : null;
    }
  });

  addEvt('addChannelForm', 'submit', (e) => {
    e.preventDefault();
    saveChannelFromForm();
  });

  addEvt('btnRemoveIcon', 'click', () => {
    const elIcon = document.getElementById('existingChannelIcon');
    if (elIcon) elIcon.value = '';
    const container = document.getElementById('iconPreviewContainer');
    if (container) container.classList.add('d-none');
    const input = document.getElementById('channelIconInput');
    if (input) input.value = '';
  });

  addEvt('btnExportJSON', 'click', exportDataJSON);
  addEvt('importFile', 'change', importDataJSON);

  addEvt('btnLoadSampleData', 'click', () => {
    if (confirm('Load demo data? This will overwrite your current schedule configuration.')) {
      import('./js/state.js').then(module => {
        module.loadSampleData();
        render();
        const modalEl = document.getElementById('configModal');
        if (modalEl) {
          const modalInstance = bootstrap.Modal.getInstance(modalEl);
          if (modalInstance) modalInstance.hide();
        }
      });
    }
  });

  addEvt('btnClearData', 'click', () => {
    if (confirm('Are you sure you want to clear ALL channels and videos?')) {
      appState.channels = [];
      appState.videos = [];
      appState.seedColor = DEFAULT_SEED_COLOR;
      appState.autoSeedColor = false;
      saveStateToLocalStorage();
      render();
      const modalEl = document.getElementById('configModal');
      if (modalEl) {
        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();
      }
    }
  });
}
