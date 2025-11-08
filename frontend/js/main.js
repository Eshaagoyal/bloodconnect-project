/*************************************************
 * main.js — Shared utilities & navbar toggles
 *************************************************/
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const navActions = document.querySelector('.nav-actions');

    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        navLinks && navLinks.classList.toggle('active');
        navActions && navActions.classList.toggle('active');
      });
    }

    // Close mobile nav when clicking links
    document.querySelectorAll('.nav-links a, .nav-actions a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks && navLinks.classList.remove('active');
        navActions && navActions.classList.remove('active');
      });
    });
  });

  // Simple toast
  window.showToast = function (msg, timeout = 3000) {
    const toast = document.createElement('div');
    toast.textContent = msg;
    Object.assign(toast.style, {
      position: 'fixed',
      right: '24px',
      bottom: '24px',
      background: '#0f1724',
      color: '#fff',
      padding: '10px 14px',
      borderRadius: '8px',
      zIndex: 9999,
      boxShadow: '0 6px 18px rgba(2,6,23,0.3)',
      fontWeight: '600',
    });
    document.body.appendChild(toast);
    requestAnimationFrame(() => (toast.style.opacity = '1'));
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 250);
    }, timeout);
  };

  // Banner (top center)
  window.showBanner = function (message, type = 'info') {
    const colors = {
      success: '#16a34a',
      error: '#dc2626',
      warning: '#f97316',
      info: '#111827'
    };
    const bg = colors[type] || colors.info;
    const banner = document.createElement('div');
    banner.textContent = message;
    Object.assign(banner.style, {
      position: 'fixed',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: bg,
      color: '#fff',
      padding: '10px 18px',
      borderRadius: '8px',
      zIndex: 99999,
      boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
      fontWeight: 700,
    });
    document.body.appendChild(banner);
    setTimeout(() => { banner.remove(); }, 3200);
  };

  // Helpers
  window.formatDate = function (iso) {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleDateString(); } catch (e) { return iso; }
  };

})();
