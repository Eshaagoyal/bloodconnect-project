/*************************************************
 * dispatch.js — Record & Sync Dispatches with Hospital Dashboard
 *************************************************/
(function () {
  "use strict";

  const API_BASE =
    window.location.hostname.includes("127.0.0.1") ||
    window.location.hostname.includes("localhost")
      ? "http://localhost:5000"
      : "";

  const readDispatches = () =>
    JSON.parse(localStorage.getItem("dispatches")) || [];
  const writeDispatches = (list) =>
    localStorage.setItem("dispatches", JSON.stringify(list));

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("dispatchForm");
    const tbody = document.getElementById("dispatchTableBody");

    async function renderDispatches() {
      let dispatches = [];
      try {
        const res = await fetch(`${API_BASE}/api/dispatches`);
        if (res.ok) {
          dispatches = await res.json();
          writeDispatches(dispatches);
        } else throw new Error("Server error");
      } catch (err) {
        console.warn("⚠️ Using local dispatch data.");
        dispatches = readDispatches();
      }

      tbody.innerHTML = "";
      if (dispatches.length === 0) {
        tbody.innerHTML =
          "<tr><td colspan='6' style='text-align:center;'>No dispatches yet.</td></tr>";
        return;
      }

      dispatches.forEach((d) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${d.patientName}</td>
          <td>${d.hospital}</td>
          <td>${d.bloodType}</td>
          <td>${d.component}</td>
          <td>${d.units}</td>
          <td>${new Date(d.date).toLocaleDateString()}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    // 🩸 Submit and Sync
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const patientName = document.getElementById("patientName").value.trim();
        const hospital = document.getElementById("hospital").value.trim();
        const bloodType = document.getElementById("bloodType").value;
        const component = document.getElementById("component").value;
        const units = Number(document.getElementById("units").value);
        const dispatchDate = document.getElementById("dispatchDate").value;

        if (!patientName || !hospital || !bloodType || !component || units < 1) {
          window.showBanner("❗ Please fill all fields properly.", "error");
          return;
        }

        const newRecord = {
          patientName,
          hospital,
          bloodType,
          component,
          units,
          date: dispatchDate || new Date(),
        };

        try {
          const res = await fetch(`${API_BASE}/api/dispatches`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newRecord),
          });

          const result = await res.json();

          if (res.ok) {
            window.showBanner("✅ Dispatch recorded & synced!", "success");
            form.reset();
            renderDispatches();

            // 🔁 Notify hospital dashboard of sync
            localStorage.setItem("hospitalSync", Date.now().toString());
          } else {
            console.warn("Backend rejected, saving locally.");
            saveLocally();
          }
        } catch (err) {
          console.warn("⚠️ Backend down, saving locally.");
          saveLocally();
        }

        function saveLocally() {
          const list = readDispatches();
          list.push(newRecord);
          writeDispatches(list);
          window.showBanner("⚠️ Saved locally. Will sync later.", "warning");
          renderDispatches();
        }
      });
    }

    renderDispatches();
  });
})();
