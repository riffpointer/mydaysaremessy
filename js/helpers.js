/**
 * mydaysaremessy - Helper Utilities
 */

export function getContrastTextColor(hex) {
  try {
    let c = (hex || '#34BB79').replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const r = parseInt(c.substring(0, 2), 16);
    const g = parseInt(c.substring(2, 4), 16);
    const b = parseInt(c.substring(4, 6), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 145 ? '#0b130e' : '#ffffff';
  } catch (e) {
    return '#ffffff';
  }
}

export function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function getPlatformIconClass(platform) {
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

export function getChannelBadgeClass(colorKey) {
  switch (colorKey) {
    case 'youtube': return 'badge-youtube';
    case 'twitch': return 'badge-twitch';
    case 'tiktok': return 'badge-tiktok';
    case 'instagram': return 'badge-instagram';
    case 'podcast': return 'badge-podcast';
    case 'gaming': return 'badge-gaming';
    case 'primary': return 'bg-primary';
    case 'secondary':
    default:
      return 'bg-secondary';
  }
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'Completed': return 'bg-success text-white';
    case 'In Progress': return 'bg-info text-dark';
    case 'Cancelled': return 'bg-danger text-white';
    case 'Planned':
    default:
      return 'bg-warning text-dark';
  }
}

export function getMonday(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setHours(0, 0, 0, 0);
  return new Date(date.setDate(diff));
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function formatDateIso(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(isoStr) {
  const parts = isoStr.split('-');
  return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
}

export function formatDayHeader(dateObj) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[dateObj.getDay()]}, ${months[dateObj.getMonth()]} ${dateObj.getDate()}`;
}

export function format12HourTime(timeStr) {
  if (!timeStr) return 'All Day';
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  if (isNaN(hours)) return timeStr;

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm}`;
}

export function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[m];
  });
}
