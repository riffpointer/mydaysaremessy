/**
 * mydaysaremessy - Standalone Calendar Pop-out Window Generator
 */

import { appState, DEFAULT_SEED_COLOR } from './state.js';

export function openCalendarPopoutWindow() {
  const popoutWindow = window.open('', 'CalendarPopoutWindow', 'width=1250,height=880,resizable=yes,scrollbars=yes');
  if (!popoutWindow) {
    alert('Pop-up blocked! Please allow pop-ups for this page in your browser settings.');
    return;
  }

  const currentSeed = appState.seedColor || DEFAULT_SEED_COLOR;
  const stateJson = JSON.stringify(appState);

  const popoutHtml = `<!DOCTYPE html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="UTF-8">
  <title>mydaysaremessy - Calendar Schedule</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
  <style>
    :root {
      --app-bg-body: #0f172a;
      --app-bg-card: #1e293b;
      --app-border: rgba(255, 255, 255, 0.12);
      --seed-color: ${currentSeed};
    }
    *, *::before, *::after, html, body, div, table, tr, td, th, button, span, img, .badge { border-radius: 0px !important; transform: none !important; }
    
    /* CLICKABLE ENGINE: BRIGHTNESS 60% INSTANT ON CLICK DOWN, SMOOTH FADE ON RELEASE */
    button, a, .btn, .badge, td, [onclick], .video-card-entry {
      cursor: pointer;
      transform: none !important;
      transition: filter 0.25s ease-out !important; /* Smooth fade on click release */
    }
    button:active, a:active, .btn:active, .badge:active, [onclick]:active, td:active, .video-card-entry:active {
      filter: brightness(0.6) !important;
      transform: none !important;
      transition: filter 0s !important; /* Instant 60% brightness on click down - NO FADE */
    }

    html, body {
      height: 100%;
      margin: 0;
      padding: 16px;
      background-color: var(--app-bg-body) !important;
      color: #f8fafc;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      box-sizing: border-box;
    }
    .brand-font { font-family: 'Syne', sans-serif; font-weight: 800; }
    .popout-container { display: flex; flex-direction: column; height: calc(100vh - 32px); }
    .popout-header { flex-shrink: 0; }
    .table-responsive { flex-grow: 1; display: flex; flex-direction: column; border: 1px solid var(--app-border); background-color: var(--app-bg-card); }
    .table-dark { --bs-table-bg: var(--app-bg-card); --bs-table-border-color: var(--app-border); color: #f8fafc; height: 100%; flex-grow: 1; margin: 0; }
    th.table-secondary { background-color: #334155 !important; color: #f8fafc !important; border-color: var(--app-border) !important; font-weight: 800; text-transform: uppercase; font-size: 0.8rem; letter-spacing: 0.05em; }
    tbody { height: 100%; }
    tbody tr { height: 20%; }
    td { vertical-align: top; padding: 8px !important; border-color: var(--app-border) !important; }
    
    .badge { font-weight: 700; font-size: 0.75rem; padding: 4px 6px; border: 1px solid rgba(255,255,255,0.15); display: inline-flex; align-items: center; gap: 4px; }
    .badge-youtube { background-color: #ef4444 !important; color: #ffffff !important; }
    .badge-twitch { background-color: #a855f7 !important; color: #ffffff !important; }
    .badge-tiktok { background-color: #06b6d4 !important; color: #ffffff !important; }
    .badge-instagram { background-color: #ec4899 !important; color: #ffffff !important; }
    .badge-podcast { background-color: #10b981 !important; color: #ffffff !important; }
    .badge-gaming { background-color: #6366f1 !important; color: #ffffff !important; }
    .badge-primary { background-color: var(--seed-color) !important; color: #0d1510 !important; }
    .badge-secondary { background-color: #475569 !important; color: #ffffff !important; }

    .video-card-entry {
      background-color: #0f172a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 6px 8px;
      margin-bottom: 4px;
    }

    @media print {
      body { background-color: #ffffff !important; color: #000000 !important; padding: 0 !important; }
      .popout-header, button, .print-hide { display: none !important; }
      .popout-container { height: 100vh !important; }
      .table-responsive { border: 1px solid #000000 !important; }
      .table-dark { --bs-table-bg: #ffffff !important; --bs-table-border-color: #000000 !important; color: #000000 !important; }
      th.table-secondary { background-color: #f1f5f9 !important; color: #000000 !important; border-color: #000000 !important; }
      .video-card-entry { background-color: #f8fafc !important; color: #000000 !important; border-color: #cbd5e1 !important; }
    }
  </style>
</head>
<body>
  <div class="popout-container">
    <div class="popout-header d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom border-secondary">
      <div class="d-flex align-items-center gap-2">
        <i class="bi bi-calendar-week-fill text-success fs-3"></i>
        <span class="brand-font fs-4 text-light">mydaysaremessy <span class="fw-normal text-muted fs-6">| Month Schedule</span></span>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-sm btn-outline-light fw-bold px-3" onclick="window.print()"><i class="bi bi-printer me-1"></i> Print / PDF</button>
      </div>
    </div>

    <div class="table-responsive">
      <table class="table table-bordered table-dark align-top text-center m-0" style="table-layout: fixed; width: 100%;">
        <thead>
          <tr class="table-secondary">
            <th style="width: 14.28%;">Mon</th>
            <th style="width: 14.28%;">Tue</th>
            <th style="width: 14.28%;">Wed</th>
            <th style="width: 14.28%;">Thu</th>
            <th style="width: 14.28%;">Fri</th>
            <th style="width: 14.28%;">Sat</th>
            <th style="width: 14.28%;">Sun</th>
          </tr>
        </thead>
        <tbody id="popoutCalendarTbody"></tbody>
      </table>
    </div>
  </div>

  <script>
    const appState = ${stateJson};
    
    function getMonday(d) {
      const date = new Date(d);
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1);
      date.setHours(0, 0, 0, 0);
      return new Date(date.setDate(diff));
    }
    function addDays(date, days) {
      const result = new Date(date);
      result.setDate(result.getDate() + days);
      return result;
    }
    function formatDateIso(d) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return \`\${year}-\${month}-\${day}\`;
    }
    function getPlatformIconClass(platform) {
      switch ((platform || '').toLowerCase()) {
        case 'youtube': return 'bi-youtube text-danger';
        case 'twitch': return 'bi-twitch text-purple';
        case 'tiktok': return 'bi-tiktok text-info';
        case 'instagram': return 'bi-instagram text-pink';
        case 'podcast': return 'bi-mic-fill text-success';
        case 'gaming': return 'bi-controller text-indigo';
        default: return 'bi-collection-play';
      }
    }
    function getChannelBadgeClass(colorKey) {
      switch (colorKey) {
        case 'youtube': return 'badge-youtube';
        case 'twitch': return 'badge-twitch';
        case 'tiktok': return 'badge-tiktok';
        case 'instagram': return 'badge-instagram';
        case 'podcast': return 'badge-podcast';
        case 'gaming': return 'badge-gaming';
        case 'primary': return 'badge-primary';
        default: return 'badge-secondary';
      }
    }

    const tbody = document.getElementById('popoutCalendarTbody');
    const today = new Date();
    const todayIso = formatDateIso(today);
    const startDate = getMonday(new Date(today.getFullYear(), today.getMonth(), 1));
    let currDate = new Date(startDate);

    for (let week = 0; week < 5; week++) {
      const tr = document.createElement('tr');
      for (let day = 0; day < 7; day++) {
        const dayIso = formatDateIso(currDate);
        const dayVideos = appState.videos.filter(v => v.date === dayIso);
        const isToday = (dayIso === todayIso);
        
        const td = document.createElement('td');
        td.className = 'p-2 text-start';
        
        let html = \`<div class="d-flex justify-content-between align-items-center mb-2">
          <span class="fw-bold fs-6 \${isToday ? 'badge bg-success text-white' : 'text-light'}">\${currDate.getDate()}</span>
          \${dayVideos.length > 0 ? \`<span class="badge bg-secondary text-white" style="font-size: 0.7rem;">\${dayVideos.length} videos</span>\` : ''}
        </div>\`;

        if (dayVideos.length > 0) {
          dayVideos.forEach(v => {
            const ch = appState.channels.find(c => c.id === v.channelId);
            const badgeClass = ch ? getChannelBadgeClass(ch.color) : 'badge-secondary';
            const pIcon = ch ? getPlatformIconClass(ch.platform) : 'bi-collection-play';
            const iconHtml = (ch && ch.iconUrl)
              ? \`<img src="\${ch.iconUrl}" class="me-1 flex-shrink-0" width="14" height="14" alt="Icon">\`
              : \`<i class="bi \${pIcon} me-1 flex-shrink-0"></i>\`;

            html += \`
              <div class="video-card-entry">
                <div class="d-flex align-items-center justify-content-between gap-1 mb-1">
                  <span class="badge \${badgeClass}">\${iconHtml}\${ch ? ch.name : 'Channel'}</span>
                  <span class="small text-muted">\${v.time || 'All Day'}</span>
                </div>
                <div class="fw-bold small text-white text-wrap" style="white-space: normal; word-break: break-word;">\${v.title}</div>
              </div>
            \`;
          });
        }
        td.innerHTML = html;
        tr.appendChild(td);
        currDate = addDays(currDate, 1);
      }
      tbody.appendChild(tr);
    }
  <\/script>
</body>
</html>`;

  popoutWindow.document.write(popoutHtml);
  popoutWindow.document.close();
}
