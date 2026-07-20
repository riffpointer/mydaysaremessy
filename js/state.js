/**
 * mydaysaremessy - Application State & LocalStorage Manager
 */

import { getContrastTextColor, hslToHex, getMonday, addDays, formatDateIso } from './helpers.js';

export const STORAGE_KEY = 'video_schedule_config_v1';
export const DEFAULT_SEED_COLOR = '#34BB79';

// App State
export let appState = {
  channels: [],
  videos: [],
  seedColor: DEFAULT_SEED_COLOR,
  autoSeedColor: false
};

// View State: 'list' or 'calendar'
export let viewState = {
  activeView: 'list',
  currentDate: new Date()
};

export function setAppState(newState) {
  appState = newState;
}

export function setViewState(newView, newDate) {
  if (newView !== undefined) viewState.activeView = newView;
  if (newDate !== undefined) viewState.currentDate = newDate;
}

/**
 * Dynamic Daily Auto Seed Color Generator
 */
export function getAutoDailySeedColor() {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const hue = (dayOfYear * 137.5) % 360;
  return hslToHex(hue, 55, 47);
}

/**
 * Dynamic HSL Theme Color Engine
 */
export function setSeedColor(hex) {
  try {
    let targetHex = hex;
    if (appState.autoSeedColor) {
      targetHex = getAutoDailySeedColor();
    }
    let c = (targetHex || DEFAULT_SEED_COLOR).replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const r = parseInt(c.substring(0, 2), 16) / 255;
    const g = parseInt(c.substring(2, 4), 16) / 255;
    const b = parseInt(c.substring(4, 6), 16) / 255;
    
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    const hDeg = Math.round(h * 360);
    const sPct = Math.round(s * 100) + '%';
    const lPct = Math.round(l * 100) + '%';

    const contrastText = getContrastTextColor('#' + c);

    document.documentElement.style.setProperty('--seed-h', hDeg);
    document.documentElement.style.setProperty('--seed-s', sPct);
    document.documentElement.style.setProperty('--seed-l', lPct);
    document.documentElement.style.setProperty('--app-primary-text', contrastText);

    const picker = document.getElementById('seedColorPicker');
    if (picker) picker.value = '#' + c;
    const hexLabel = document.getElementById('seedColorHex');
    if (hexLabel) hexLabel.textContent = '#' + c.toUpperCase();
    const autoToggle = document.getElementById('autoSeedColorToggle');
    if (autoToggle) autoToggle.checked = !!appState.autoSeedColor;
  } catch (e) {
    console.warn('Could not parse seed color:', e);
  }
}

export function loadStateFromLocalStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      appState = JSON.parse(saved);
      if (!Array.isArray(appState.channels)) appState.channels = [];
      if (!Array.isArray(appState.videos)) appState.videos = [];
      if (!appState.seedColor) appState.seedColor = DEFAULT_SEED_COLOR;
      if (typeof appState.autoSeedColor !== 'boolean') appState.autoSeedColor = false;

      setSeedColor(appState.seedColor);

      if (appState.channels.length === 0 || appState.videos.length === 0) {
        loadSampleData();
      }
    } catch (e) {
      console.error('Failed to parse localStorage data:', e);
      loadSampleData();
    }
  } else {
    loadSampleData();
  }
}

export function saveStateToLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

export function loadSampleData() {
  const mon = getMonday(new Date());

  appState = {
    seedColor: DEFAULT_SEED_COLOR,
    autoSeedColor: false,
    channels: [
      { id: 'ch_gaming', name: 'Main Gaming Channel', platform: 'YouTube', color: 'youtube', iconUrl: '' },
      { id: 'ch_twitch', name: 'Live Stream Channel', platform: 'Twitch', color: 'twitch', iconUrl: '' },
      { id: 'ch_shorts', name: 'Tech Shorts', platform: 'TikTok', color: 'tiktok', iconUrl: '' },
      { id: 'ch_podcast', name: 'Weekly Podcast', platform: 'Podcast', color: 'podcast', iconUrl: '' }
    ],
    videos: [
      {
        id: 'vid_1',
        title: 'Weekly Tech News Recap & Discussion',
        channelId: 'ch_gaming',
        date: formatDateIso(mon),
        time: '14:00',
        status: 'Completed',
        url: 'https://youtube.com',
        notes: 'Intro sponsor shoutout, script finalized.'
      },
      {
        id: 'vid_2',
        title: 'RPG Speedrun Stream #12',
        channelId: 'ch_twitch',
        date: formatDateIso(addDays(mon, 1)),
        time: '20:00',
        status: 'In Progress',
        url: 'https://twitch.tv',
        notes: 'Co-stream with @GuestGamer'
      },
      {
        id: 'vid_3',
        title: 'Quick Tips: 60-second PC Optimization',
        channelId: 'ch_shorts',
        date: formatDateIso(addDays(mon, 2)),
        time: '12:30',
        status: 'Planned',
        url: '',
        notes: 'Vertical 9:16 format'
      },
      {
        id: 'vid_4',
        title: 'Podcast Ep. 88: Future of AI in Gaming',
        channelId: 'ch_podcast',
        date: formatDateIso(addDays(mon, 3)),
        time: '17:00',
        status: 'Planned',
        url: '',
        notes: 'Guest interview recorded'
      },
      {
        id: 'vid_5',
        title: 'Weekend Gaming Highlights & Funny Moments',
        channelId: 'ch_gaming',
        date: formatDateIso(addDays(mon, 5)),
        time: '16:00',
        status: 'Planned',
        url: '',
        notes: 'Needs thumbnail review'
      }
    ]
  };

  setSeedColor(DEFAULT_SEED_COLOR);
  saveStateToLocalStorage();
}
