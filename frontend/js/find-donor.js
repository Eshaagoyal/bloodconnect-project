// js/find-donor.js
let donorMapInstance = null; // global map reference

document.addEventListener("DOMContentLoaded", async () => {
  const donorList = document.querySelector(".donor-list");
  const enableLocationBtn = document.getElementById("enable-location");

  if (!donorList) return;
  donorList.innerHTML = "<p>Loading eligible donors...</p>";

  try {
    // Fetch eligible donors from backend
    const donors = await api.getDonors({ eligible: true });

    donorList.innerHTML = "";

    if (!donors || donors.length === 0) {
      donorList.innerHTML =
        "<p>No eligible donors available at the moment.</p>";
      return;
    }

    // Display donor cards
    donors.forEach((d) => {
      const donorCard = document.createElement("div");
      donorCard.classList.add("card", "donor-card");
      donorCard.style.margin = "10px 0";
      donorCard.innerHTML = `
        <h3>${escapeHtml(d.name)}</h3>
        <p><strong>Blood Group:</strong> ${escapeHtml(d.blood || "")}</p>
        <p><strong>Location:</strong> ${escapeHtml(d.location || "")}</p>
        <p><strong>Phone:</strong> ${escapeHtml(d.phone || "")}</p>
        <p><small>Last Donation: ${
          d.lastDonation ? new Date(d.lastDonation).toDateString() : "Never donated"
        }</small></p>
      `;
      donorList.appendChild(donorCard);
    });

    // Initialize the map safely (will recreate container if needed)
    if (typeof L !== "undefined" && document.getElementById("donorMap")) {
      initDonorMap(donors);
    }
  } catch (err) {
    console.error("Error fetching donors:", err);
    donorList.innerHTML =
      "<p>⚠️ Unable to connect to backend. Please try again later.</p>";
  }

  /* =============================
     LOCATION ENABLE (optional)
  ============================== */
  if (enableLocationBtn) {
    enableLocationBtn.addEventListener("click", () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          const { latitude, longitude } = pos.coords;
          alert(
            `✅ Your location: ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`
          );
        });
      } else {
        alert("❌ Geolocation not supported in your browser.");
      }
    });
  }
});

/* =============================
   MAP INITIALIZATION (robust)
   - Replaces container element if it looks already initialized
   - Removes previous map instance if present
============================= */
function initDonorMap(donors) {
  // ensure container exists
  let mapContainer = document.getElementById("donorMap");
  if (!mapContainer) return;

  // If container node has been initialised by Leaflet before, it may contain
  // internal properties that prevent new L.map() creation. Replace the element.
  // This avoids "Map container is already initialized" errors.
  const needsReplacement = !!mapContainer._leaflet_id || mapContainer.classList.contains("leaflet-container");

  if (needsReplacement) {
    // remove previous Leaflet instance if we have reference
    try {
      if (donorMapInstance) {
        donorMapInstance.remove();
        donorMapInstance = null;
      }
    } catch (e) {
      // ignore
      console.warn("Could not remove previous map instance:", e);
    }

    // clone a fresh empty div and replace in DOM
    const fresh = mapContainer.cloneNode(false); // shallow clone (no children)
    const parent = mapContainer.parentNode;
    if (parent) parent.replaceChild(fresh, mapContainer);
    // reassign container ref
    mapContainer = document.getElementById("donorMap");
  } else {
    // if we have an old instance tracked, remove it to ensure fresh state
    if (donorMapInstance) {
      donorMapInstance.remove();
      donorMapInstance = null;
    }
  }

  // Now safe to create map
  donorMapInstance = L.map("donorMap").setView([20.5937, 78.9629], 5); // Default India view

  // Add tile layer
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors",
  }).addTo(donorMapInstance);

  // Add donor markers
  donors.forEach((d) => {
    // use lat/lng if present; otherwise create a pseudo-random nearby point
    const lat = Number(d.lat) || 20 + Math.random() * 10;
    const lng = Number(d.lng) || 78 + Math.random() * 10;
    try {
      L.marker([lat, lng])
        .addTo(donorMapInstance)
        .bindPopup(`<strong>${escapeHtml(d.name)}</strong><br>${escapeHtml(d.blood || "")}<br>${escapeHtml(d.location || "")}`);
    } catch (err) {
      console.warn("Marker addition failed for donor:", d, err);
    }
  });
}

/* small helper to avoid injecting raw HTML from data */
function escapeHtml(str) {
  if (!str && str !== 0) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
