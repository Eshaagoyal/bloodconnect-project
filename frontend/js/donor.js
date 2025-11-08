/*************************************************
 * donor.js — Find Donors + Dashboard + Real-time Map + Eligibility Summary
 *************************************************/

(function () {
  'use strict';
  let geoWatchId = null;

  /**********************
   * FIND DONORS PAGE
   **********************/
  document.addEventListener('DOMContentLoaded', () => {
    const donorListContainer = document.querySelector('.donor-list');
    const bloodFilter = document.querySelector('.filters select');
    const locationFilter = document.querySelector('input[placeholder="Enter your location"]');
    const searchBtn = document.querySelector('.filters button');
    const enableBtn = document.getElementById('enable-location');
    const mapBox = document.getElementById('map-box');

    function renderDonors(filterBlood = 'All Types', filterLocation = '') {
      if (!donorListContainer) return;
      donorListContainer.innerHTML = '';
      let donors = JSON.parse(localStorage.getItem('donors')) || [];

      donors = donors.filter(d => {
        const matchBlood = (filterBlood === 'All Types' || d.blood === filterBlood);
        const matchLocation = (!filterLocation || (d.location && d.location.toLowerCase().includes(filterLocation.toLowerCase())));
        return matchBlood && matchLocation;
      });

      if (donors.length === 0) {
        donorListContainer.innerHTML = '<p>No matching donors found.</p>';
        return;
      }

      // ✅ Count eligibility
      let eligibleCount = 0;
      let notEligibleCount = 0;
      donors.forEach(d => {
        if (!d.lastDonation) eligibleCount++;
        else {
          const diffDays = Math.floor((new Date() - new Date(d.lastDonation)) / (1000 * 60 * 60 * 24));
          if (diffDays >= 90) eligibleCount++;
          else notEligibleCount++;
        }
      });

      // 🧠 Summary banner
      const summary = document.createElement('div');
      summary.className = 'donor-summary';
      summary.textContent = `✅ ${eligibleCount} eligible donor${eligibleCount !== 1 ? 's' : ''} • ⛔ ${notEligibleCount} not eligible yet`;
      donorListContainer.appendChild(summary);

      // 🩸 Results heading
      const banner = document.createElement('div');
      banner.style.margin = '10px 0';
      banner.style.fontWeight = '600';
      banner.style.color = '#065f46';
      banner.textContent = `🩸 ${donors.length} matching donor${donors.length > 1 ? 's' : ''} found`;
      donorListContainer.appendChild(banner);

      // 💬 Render donor cards
      donors.forEach(d => {
        const card = document.createElement('div');
        card.className = 'donor-card card';

        // Eligibility logic
        let eligibilityText = 'Eligible to Donate';
        let eligibilityColor = 'green';
        if (d.lastDonation) {
          const lastDate = new Date(d.lastDonation);
          const now = new Date();
          const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
          if (diffDays < 90) {
            eligibilityText = `Not Eligible Yet (${90 - diffDays} days left)`;
            eligibilityColor = 'red';
          }
        }

        card.innerHTML = `
          <div class="donor-info">
            <strong>${d.name}</strong>
            <span>${d.blood} • ${d.location || '—'}</span>
            <div style="margin-top:6px; font-size:0.9rem; color:#475569;">
              Last: ${d.lastDonation ? new Date(d.lastDonation).toLocaleDateString() : 'Not donated'}
              • Total donations: ${d.totalDonations || 0}
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span class="pill ${eligibilityColor}">${eligibilityText}</span>
            <button class="btn-outline contact-btn">Contact</button>
          </div>
        `;
        donorListContainer.appendChild(card);

        const contactBtn = card.querySelector('.contact-btn');
        contactBtn.addEventListener('click', () => {
          window.showToast(`📞 Message sent to ${d.name}`);
        });
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        renderDonors(bloodFilter?.value || 'All Types', locationFilter?.value || '');
      });
    }

    // Enable location
    if (enableBtn) {
      enableBtn.addEventListener('click', () => {
        enableBtn.textContent = 'Locating...';
        if (!navigator.geolocation) {
          alert('Geolocation not supported by browser.');
          enableBtn.textContent = 'Enable Location';
          return;
        }
        navigator.geolocation.getCurrentPosition(pos => {
          const { latitude, longitude } = pos.coords;
          enableBtn.textContent = 'Location Enabled';
          enableBtn.disabled = true;
          window.showToast(`📍 Location: ${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
          if (mapBox) {
            const pin = document.createElement('div');
            pin.style.marginTop = '8px';
            pin.style.fontWeight = '600';
            pin.textContent = `📍 You: (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
            mapBox.appendChild(pin);
          }
        }, err => {
          alert('Failed to get location: ' + (err.message || 'permission denied'));
          enableBtn.textContent = 'Enable Location';
        });
      });
    }

    renderDonors();
  });

  /**********************
   * DONOR DASHBOARD PAGE
   **********************/
  document.addEventListener('DOMContentLoaded', () => {
    const donor = JSON.parse(localStorage.getItem('loggedInDonor'));
    const role = localStorage.getItem('loggedInRole');
    if (!donor || role !== 'donor') return;

    const setIfExists = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setIfExists('donorName', donor.name || '—');
    setIfExists('donorEmail', donor.email || '—');
    setIfExists('donorPhone', donor.phone || '—');
    setIfExists('donorBlood', donor.blood || '—');
    setIfExists('donorLocation', donor.location || '—');
    setIfExists('donorCount', donor.totalDonations || 0);
    setIfExists('donorLast', donor.lastDonation ? new Date(donor.lastDonation).toLocaleDateString() : 'Not yet donated');

    // ✅ Auto-eligibility banner
    (function checkEligibility() {
      if (!donor.lastDonation) {
        window.showBanner('✅ You are eligible to donate (no previous donation).', 'success');
        return;
      }
      const last = new Date(donor.lastDonation);
      const now = new Date();
      const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
      if (diffDays < 90) {
        const remaining = Math.ceil(90 - diffDays);
        window.showBanner(`⛔ Next donation eligible in ${remaining} day${remaining > 1 ? 's' : ''}`, 'warning');
      } else {
        window.showBanner('✅ You are eligible to donate now!', 'success');
      }
    })();

    // Save donor location updates
    try {
      if (navigator.geolocation && !sessionStorage.getItem('dc_geo_watch_started')) {
        const id = navigator.geolocation.watchPosition(pos => {
          const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude, ts: new Date().toISOString() };
          localStorage.setItem('donorLatestCoords', JSON.stringify(coords));
        });
        geoWatchId = id;
        sessionStorage.setItem('dc_geo_watch_started', '1');
      }
    } catch (e) {}
  });

})();

/*************************************************
 * Leaflet Map — Donors + Hospitals + Nearby Filter
 *************************************************/
document.addEventListener('DOMContentLoaded', () => {
  const mapDiv = document.getElementById('donorMap');
  if (!mapDiv) return;

  const nearbyToggle = document.getElementById('nearbyToggle');
  const map = L.map('donorMap').setView([20.5937, 78.9629], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  const donors = JSON.parse(localStorage.getItem('donors')) || [];
  const hospitals = JSON.parse(localStorage.getItem('hospitals')) || [];

  const donorMarkers = [];
  const hospitalMarkers = [];
  let userMarker = null;

  const donorIcon = L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/463/463574.png', iconSize: [28, 28] });
  const hospitalIcon = L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/2966/2966327.png', iconSize: [30, 30] });

  function renderMarkers(userLat = null, userLon = null, filterNearby = false) {
    donorMarkers.forEach(m => map.removeLayer(m));
    hospitalMarkers.forEach(m => map.removeLayer(m));
    donorMarkers.length = 0; hospitalMarkers.length = 0;

    donors.forEach(d => {
      const coords = d.coords || JSON.parse(localStorage.getItem('donorLatestCoords'));
      const lat = coords?.lat, lon = coords?.lon;
      if (!lat || !lon) return;
      if (filterNearby && userLat && userLon && getDistance(userLat, userLon, lat, lon) > 10) return;
      const marker = L.marker([lat, lon], { icon: donorIcon }).addTo(map);
      marker.bindPopup(`<b>${d.name}</b><br>🩸 ${d.blood}<br>${d.location || 'Unknown'}`);
      donorMarkers.push(marker);
    });

    hospitals.forEach(h => {
      const coords = h.coords || h.locationCoords || null;
      const lat = coords?.lat, lon = coords?.lon;
      if (!lat || !lon) return;
      if (filterNearby && userLat && userLon && getDistance(userLat, userLon, lat, lon) > 10) return;
      const marker = L.marker([lat, lon], { icon: hospitalIcon }).addTo(map);
      marker.bindPopup(`<b>${h.name}</b><br>🏥 Hospital`);
      hospitalMarkers.push(marker);
    });
  }

  function markUser(lat, lon) {
    if (userMarker) map.removeLayer(userMarker);
    userMarker = L.circleMarker([lat, lon], { color: 'blue', radius: 8, fillColor: '#3b82f6', fillOpacity: 0.8 }).addTo(map);
    userMarker.bindPopup('📍 You are here');
    map.setView([lat, lon], 11);
  }

  function initPosition() {
    if (!navigator.geolocation) {
      window.showBanner('❌ Geolocation not supported', 'error');
      renderMarkers();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        markUser(latitude, longitude);
        renderMarkers(latitude, longitude, nearbyToggle?.checked);
      },
      () => {
        window.showBanner('⚠ Could not fetch your location', 'warning');
        renderMarkers();
      }
    );
  }

  if (nearbyToggle) nearbyToggle.addEventListener('change', initPosition);
  initPosition();
});
/*****************************************************
 * Real-Time Update (Approach A)
 *****************************************************/

// Whenever localStorage data changes in *any* tab
window.addEventListener("storage", (e) => {
  // console.log('Storage changed:', e.key);
  
  // Donor or location changed?
  if (e.key === "donors" || e.key === "donorLatestCoords") {
    // Re-render your map or donor list
    if (typeof renderDonors === "function") {
      renderDonors();  // if you have a renderDonors() function
    } else if (typeof initMap === "function") {
      initMap();  // fallback
    }
  }

  // Requests updated?
  if (e.key === "requests") {
    if (typeof renderRequests === "function") renderRequests();
  }

  // Hospital stock updated?
  if (e.key === "hospitalStock") {
    if (typeof renderStock === "function") renderStock();
  }
});

