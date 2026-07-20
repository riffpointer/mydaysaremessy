/**
 * mydaysaremessy - Fixed Borderless Logo Hover Preview System
 */

export function attachLogoHoverPopups() {
  document.querySelectorAll('.logo-hover-target').forEach(el => {
    if (el.getAttribute('data-has-hover') === 'true') return;
    el.setAttribute('data-has-hover', 'true');

    el.addEventListener('mouseenter', () => {
      const name = el.getAttribute('data-logo-name') || 'Channel';
      const platform = el.getAttribute('data-logo-platform') || '';
      const iconUrl = el.getAttribute('data-logo-url') || '';
      const iconClass = el.getAttribute('data-logo-icon') || 'bi-collection-play';
      
      showFixedLogoPopup(el, name, platform, iconUrl, iconClass);
    });

    el.addEventListener('mouseleave', () => {
      hideFixedLogoPopup();
    });
  });
}

export function showFixedLogoPopup(targetEl, name, platform, iconUrl, iconClass) {
  const popup = document.getElementById('globalLogoPopup');
  const imgCont = document.getElementById('globalLogoPopupImgContainer');
  const title = document.getElementById('globalLogoPopupTitle');
  const badge = document.getElementById('globalLogoPopupBadge');

  if (!popup || !imgCont || !title || !badge) return;

  if (iconUrl) {
    imgCont.innerHTML = `<img src="${iconUrl}" class="shadow" width="72" height="72" alt="Logo Preview">`;
  } else {
    imgCont.innerHTML = `<div class="d-inline-flex align-items-center justify-content-center bg-dark shadow" style="width: 72px; height: 72px;"><i class="bi ${iconClass} fs-1 text-primary"></i></div>`;
  }

  title.textContent = name;
  badge.textContent = platform || 'Channel';
  
  popup.style.opacity = '1';
  popup.classList.add('is-showing');
  popup.classList.remove('d-none');

  positionFixedLogoPopup(targetEl);
}

export function positionFixedLogoPopup(targetEl) {
  const popup = document.getElementById('globalLogoPopup');
  if (!popup || !targetEl || popup.classList.contains('d-none')) return;

  const rect = targetEl.getBoundingClientRect();
  const popupWidth = popup.offsetWidth || 150;
  const popupHeight = popup.offsetHeight || 120;

  let left = rect.left + (rect.width / 2) - (popupWidth / 2);
  let top = rect.top - popupHeight - 10;

  if (top < 10) {
    top = rect.bottom + 10;
  }
  if (left < 10) left = 10;
  if (left + popupWidth > window.innerWidth - 10) {
    left = window.innerWidth - popupWidth - 10;
  }

  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;
}

export function hideFixedLogoPopup() {
  const popup = document.getElementById('globalLogoPopup');
  if (popup && !popup.classList.contains('d-none')) {
    popup.classList.remove('is-showing');
    popup.style.opacity = '0';
    setTimeout(() => {
      if (popup.style.opacity === '0') {
        popup.classList.add('d-none');
      }
    }, 250);
  }
}
