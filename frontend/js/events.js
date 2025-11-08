/*************************************************
 * events.js — Events page (add / list)
 *************************************************/
(function () {
  'use strict';

  function readEvents() { return JSON.parse(localStorage.getItem('events')) || []; }
  function writeEvents(list) { localStorage.setItem('events', JSON.stringify(list)); }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('eventForm');
    const upcoming = document.getElementById('upcomingEvents');
    const past = document.getElementById('pastEvents');

    function render() {
      const events = readEvents();
      if (!upcoming || !past) return;
      upcoming.innerHTML = '';
      past.innerHTML = '';
      const now = new Date();

      const sorted = events.slice().sort((a,b) => new Date(a.date) - new Date(b.date));
      sorted.forEach((ev, i) => {
        const evDate = new Date(ev.date);
        const timeDisplay = ev.startTime && ev.endTime ? `${ev.startTime} - ${ev.endTime}` : (ev.startTime ? `Starts ${ev.startTime}` : 'Full Day');
        const card = document.createElement('div');
        card.className = 'card event-card';
        card.style.marginBottom = '0.6rem';
        card.innerHTML = `
          <h4>${ev.name}</h4>
          <p class="event-meta">📍 ${ev.location} | 🗓 ${evDate.toDateString()} | ⏰ ${timeDisplay}</p>
          <p class="event-meta">👥 Organizer: ${ev.organizer}</p>
          <button class="btn-outline" data-delete-event="${i}">❌ Delete</button>
        `;
        if (evDate >= now) upcoming.appendChild(card);
        else past.appendChild(card);
      });

      // no events placeholders
      if (!upcoming.hasChildNodes()) upcoming.innerHTML = '<p>No upcoming events.</p>';
      if (!past.hasChildNodes()) past.innerHTML = '<p>No past events yet.</p>';

      // bind delete
      document.querySelectorAll('button[data-delete-event]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-delete-event'));
          const list = readEvents();
          list.splice(idx, 1);
          writeEvents(list);
          window.showBanner('🗑 Event removed', 'info');
          render();
        });
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('eventName')?.value || '').trim();
        const date = (document.getElementById('eventDate')?.value || '').trim();
        const startTime = (document.getElementById('eventStart')?.value || '').trim();
        const endTime = (document.getElementById('eventEnd')?.value || '').trim();
        const location = (document.getElementById('eventLocation')?.value || '').trim();
        const organizer = (document.getElementById('eventOrganizer')?.value || '').trim();

        if (!name || !date || !location || !organizer) {
          window.showBanner('❗ Please fill all fields', 'error');
          return;
        }

        const events = readEvents();
        events.push({ name, date, startTime, endTime, location, organizer });
        writeEvents(events);
        window.showBanner('✅ Event added!', 'success');
        form.reset();
        render();
      });
    }

    render();
  });
})();
