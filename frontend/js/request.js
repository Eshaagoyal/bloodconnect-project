/*************************************************
 * request.js — Request Help page (submit & render)
 *************************************************/
(function () {
  "use strict";

  // Local storage helpers (for offline fallback)
  function readRequests() {
    return JSON.parse(localStorage.getItem("requests")) || [];
  }
  function writeRequests(list) {
    localStorage.setItem("requests", JSON.stringify(list));
  }

  // 🔗 Detect correct backend base URL
  const API_BASE =
    window.location.hostname.includes("127.0.0.1") ||
    window.location.hostname.includes("localhost")
      ? "http://localhost:5000"
      : "";

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("helpForm");
    const reqListContainer =
      document.getElementById("requestsList") ||
      document.getElementById("requestList");

    /******************************************************
     * 🩸 Dynamic Plasma Type Dropdown Visibility
     ******************************************************/
    const componentSelect = document.getElementById("reqComponent");
    const plasmaWrapper = document.getElementById("reqPlasmaWrapper");
    const plasmaTypeSelect = document.getElementById("reqPlasmaType");

    if (componentSelect && plasmaWrapper) {
      plasmaWrapper.classList.add("hidden"); // hide initially
      componentSelect.addEventListener("change", () => {
        if (componentSelect.value === "Plasma") {
          plasmaWrapper.classList.remove("hidden");
          plasmaTypeSelect.setAttribute("required", "true");
        } else {
          plasmaWrapper.classList.add("hidden");
          plasmaTypeSelect.removeAttribute("required");
          plasmaTypeSelect.value = "";
        }
      });
    }

    /******************************************************
     * Render Active Requests (Backend or Local)
     ******************************************************/
    async function renderRequests() {
      let requests = [];
      try {
        const res = await fetch(`${API_BASE}/api/requests`);
        if (res.ok) {
          requests = await res.json();
        } else {
          console.warn("Backend returned error, using local data.");
          requests = readRequests();
        }
      } catch (err) {
        console.warn("⚠️ Backend not reachable, showing local data:", err);
        requests = readRequests();
      }

      updateRequestList(requests);
    }

    function updateRequestList(requests) {
      if (!reqListContainer) return;
      if (!requests || requests.length === 0) {
        reqListContainer.innerHTML = "<p>No active requests yet.</p>";
        return;
      }

      reqListContainer.innerHTML = requests
        .map((r) => {
          const comp =
            r.component === "Plasma" && r.plasmaType
              ? `${r.component} (${r.plasmaType})`
              : r.component || "RBC";
          const dateText =
            r.timestamp ||
            new Date(r.date || Date.now()).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            });
          return `<li class="card" style="margin-bottom:.6rem; padding:.6rem;">
            <strong>${r.name}</strong> • ${r.blood} • <span class="pill blue">${
            r.units || r.originalUnits || "?"
          }</span><br>
            <small>${comp} • ${r.urgency || "Normal"} • ${
            r.location || "Unknown"
          }</small><br>
            <small style="color:gray;">Submitted: ${dateText}</small>
          </li>`;
        })
        .join("");
    }

    /******************************************************
     * Handle Form Submission (Backend + Local Fallback)
     ******************************************************/
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = (document.getElementById("reqName")?.value || "").trim();
        const age = (document.getElementById("reqAge")?.value || "").trim();
        const blood = (document.getElementById("reqBlood")?.value || "").trim();
        const units = Number(document.getElementById("reqUnits")?.value || 0);
        const component = (document.getElementById("reqComponent")?.value || "").trim();
        const plasmaType = document.getElementById("reqPlasmaType")?.value || "";
        const urgency =
          document.querySelector('input[name="urgency"]:checked')?.value || "Normal";
        const location = (document.getElementById("reqCity")?.value || "").trim();

        // Validation
        if (!name || !age || !blood || !units || !component || !location) {
          window.showBanner("❗ Please fill all fields.", "error");
          return;
        }
        if (Number(age) < 0 || Number(age) > 120) {
          window.showBanner("❗ Age must be between 0 and 120.", "error");
          return;
        }
        if (units < 1) {
          window.showBanner("❗ Units must be at least 1.", "error");
          return;
        }
        if (component === "Plasma" && !plasmaType) {
          window.showBanner("❗ Please select Plasma Type.", "error");
          return;
        }

        const requestData = {
          name,
          age,
          blood,
          units,
          component,
          plasmaType,
          urgency,
          location,
          timestamp: new Date().toLocaleString(),
        };

        try {
          const res = await fetch(`${API_BASE}/api/requests`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData),
          });

          const result = await res.json();

          if (res.ok) {
            window.showBanner("✅ Request submitted successfully!", "success");
            form.reset();
            plasmaWrapper.classList.add("hidden");
            plasmaTypeSelect.removeAttribute("required");
            renderRequests();
          } else {
            console.warn("Backend rejected request:", result);
            fallbackSave(requestData);
          }
        } catch (err) {
          console.error("Backend not reachable, saving locally:", err);
          fallbackSave(requestData);
        }
      });
    }

    function fallbackSave(requestData) {
      const requests = readRequests();
      requests.push(requestData);
      writeRequests(requests);
      window.showBanner("⚠️ Saved locally. Will sync later.", "warning");
      // 👇 Immediately update the UI with local data
      updateRequestList(readRequests());
    }

    // Initial render
    renderRequests();
  });
})();
