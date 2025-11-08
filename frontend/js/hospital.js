/*************************************************
 * hospital.js — Hospital Dashboard Logic (Backend + Local Sync)
 *************************************************/
(function () {
  'use strict';

  const API_BASE =
    window.location.hostname.includes("127.0.0.1") ||
    window.location.hostname.includes("localhost")
      ? "http://localhost:5000"
      : "";

  const readStock = () => JSON.parse(localStorage.getItem('hospitalStock')) || [];
  const writeStock = (data) => localStorage.setItem('hospitalStock', JSON.stringify(data));
  const readRequests = () => JSON.parse(localStorage.getItem("requests")) || [];
  const writeRequests = (data) => localStorage.setItem("requests", JSON.stringify(data));
  let chart;
  let lastRenderedRequests = "";

  /*************************************************
   * Plasma Dropdown Toggle
   *************************************************/
  document.addEventListener("DOMContentLoaded", () => {
    const component = document.getElementById("component");
    const plasmaWrapper = document.getElementById("plasmaWrapper");
    const plasmaType = document.getElementById("plasmaType");
    if (!component || !plasmaWrapper) return;

    plasmaWrapper.style.display = "none";
    component.addEventListener("change", () => {
      if (component.value === "Plasma") {
        plasmaWrapper.style.display = "block";
        plasmaType.setAttribute("required", "true");
      } else {
        plasmaWrapper.style.display = "none";
        plasmaType.removeAttribute("required");
        plasmaType.value = "";
      }
    });
  });

  /*************************************************
   * KPI Rendering
   *************************************************/
  function renderKPIs() {
    const stock = readStock();
    const total = stock.reduce((a, s) => a + Number(s.units || 0), 0);
    const soon = stock.filter(s => {
      const diff = (new Date(s.expiry) - new Date()) / 86400000;
      return diff <= 2 && diff > 0;
    }).length;
    const reqs = readRequests();

    document.getElementById("kpiTotalUnits").textContent = total;
    document.getElementById("kpiExpSoon").textContent = soon;
    document.getElementById("kpiRequests").textContent = reqs.length;
  }

  /*************************************************
   * Donut Chart
   *************************************************/
  function renderChart() {
    const stock = readStock();
    const ctx = document.getElementById("stockDonut");
    if (!ctx) return;

    const data = { RBC: 0, Plasma: 0, Platelets: 0 };
    stock.forEach(s => { data[s.component] = (data[s.component] || 0) + Number(s.units); });

    if (chart) chart.destroy();
    chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(data),
        datasets: [{
          data: Object.values(data),
          backgroundColor: ['#ef4444', '#3b82f6', '#22c55e']
        }]
      },
      options: { plugins: { legend: { position: 'bottom' } }, cutout: '65%' }
    });
  }

  /*************************************************
   * Stock Table Rendering
   *************************************************/
  function renderStock() {
    const tbody = document.querySelector("#stockTable tbody");
    const stock = readStock();
    const now = new Date();
    tbody.innerHTML = "";

    if (!stock.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#64748b;">No stock added yet.</td></tr>`;
    }

    stock.forEach((item, i) => {
      const exp = new Date(item.expiry);
      const diff = Math.ceil((exp - now) / 86400000);
      const color = diff <= 2 ? "red" : diff <= 7 ? "orange" : "green";
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${item.hospital}</td>
        <td>${item.bloodType}</td>
        <td>${item.component}</td>
        <td>${item.plasmaType || "-"}</td>
        <td>${item.units}</td>
        <td><span class="pill ${color}">${exp.toLocaleDateString()}</span></td>
        <td><span class="pill ${diff<=0 ? 'red' : 'green'}">${diff<=0 ? 'Expired' : 'Available'}</span></td>
        <td><button class="btn-outline" data-del="${i}">🗑</button></td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const list = readStock();
        list.splice(btn.dataset.del, 1);
        writeStock(list);
        renderStock();
        renderKPIs();
        renderChart();
      });
    });

    renderKPIs();
    renderChart();
  }

  /*************************************************
   * Add Stock
   *************************************************/
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("stockForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const hospital = document.getElementById("hospital").value.trim();
      const bloodType = document.getElementById("bloodType").value.trim();
      const component = document.getElementById("component").value.trim();
      const plasmaType = document.getElementById("plasmaType").value.trim();
      const units = Number(document.getElementById("units").value);

      if (!hospital || !bloodType || !component || units <= 0) {
        window.showBanner("❗ Please fill all fields properly.", "error");
        return;
      }

      const lifespan = { RBC: 42, Plasma: 365, Platelets: 5 };
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + (lifespan[component] || 30));

      const stock = readStock();
      stock.push({
        hospital,
        bloodType,
        component,
        plasmaType: component === "Plasma" ? plasmaType : "",
        units,
        expiry: expiry.toISOString()
      });

      writeStock(stock);
      window.showBanner("✅ Stock added successfully!", "success");
      form.reset();
      document.getElementById("plasmaWrapper").style.display = "none";
      renderStock();
      renderKPIs();
      renderChart();
    });

    renderStock();
  });

  /******************************************************
   * Render Active Requests Table (Backend + Local)
   ******************************************************/
  async function renderHospitalRequests() {
    const tbody = document.querySelector("#hospitalRequestsTable tbody");
    if (!tbody) return;

    const currentHeight = tbody.offsetHeight;
    tbody.style.minHeight = currentHeight ? `${currentHeight}px` : "160px";

    let requests = [];
    try {
      const res = await fetch(`${API_BASE}/api/requests`);
      if (res.ok) {
        requests = await res.json();
        writeRequests(requests);
      } else throw new Error("Backend fetch failed");
    } catch (err) {
      console.warn("⚠️ Backend not reachable, using local requests");
      requests = readRequests();
    }

    const currentData = JSON.stringify(requests);
    if (currentData === lastRenderedRequests) return;
    lastRenderedRequests = currentData;

    tbody.innerHTML = "";
    if (requests.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#64748b;">No active requests yet.</td></tr>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    requests.forEach((req) => {
      const componentDisplay =
        req.component === "Plasma" && req.plasmaType
          ? `${req.component} (${req.plasmaType})`
          : req.component || "RBC";

      const urgencyColor =
        req.urgency === "Critical" ? "red" :
        req.urgency === "Urgent" ? "orange" : "green";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <strong>${req.name || "Unknown"}</strong>
          <small style="display:block; color:#64748b;">📍 ${req.location || "N/A"}</small>
        </td>
        <td>${req.blood || "-"}</td>
        <td><span class="pill blue">${req.units || 0}</span></td>
        <td>${componentDisplay}</td>
        <td><span class="pill ${urgencyColor}">${req.urgency || "Normal"}</span></td>
        <td>${req.location || "-"}</td>
      `;
      fragment.appendChild(tr);
    });

    tbody.appendChild(fragment);
    renderKPIs();
  }

  /******************************************************
   * Initialize Dashboard (Auto-refresh + Sync)
   ******************************************************/
  document.addEventListener("DOMContentLoaded", () => {
    try {
      renderStock();
      renderHospitalRequests();
      renderChart();
      setInterval(renderHospitalRequests, 10000);
    } catch (err) {
      console.error("❌ Error initializing Hospital Dashboard:", err);
    }
  });

  /*****************************************************
   * Real-Time Local Sync
   *****************************************************/
  window.addEventListener("storage", (e) => {
    if (e.key === "requests") {
      renderHospitalRequests();
      renderKPIs();
    }
    if (e.key === "hospitalStock") {
      renderStock();
      renderChart();
      renderKPIs();
    }
  });
/*****************************************************
 * 🔁 Sync Listener from Dispatch Page
 *****************************************************/
window.addEventListener("storage", (e) => {
  if (e.key === "hospitalSync") {
    console.log("🔄 Dispatch sync detected → refreshing dashboard");
    renderStock();
    renderHospitalRequests();
    renderKPIs();
    renderChart();
  }
});

})();
