/*************************************************
 * donor-dashboard.js — Dynamic Donor Profile
 *************************************************/
document.addEventListener("DOMContentLoaded", async () => {
  const donorData = JSON.parse(localStorage.getItem("loggedInDonor"));
  const role = localStorage.getItem("loggedInRole");

  // Redirect if not logged in as donor
  if (!donorData || role !== "donor") {
    alert("⚠️ Please sign in as a donor first.");
    window.location.href = "signin.html";
    return;
  }

  // 🧠 API base
  const API_BASE =
    window.location.hostname.includes("127.0.0.1") ||
    window.location.hostname.includes("localhost")
      ? "http://localhost:5000/api"
      : "/api";

  try {
    // Fetch full donor details from backend
    const res = await fetch(`${API_BASE}/donors/${donorData.id}`);
    const data = await res.json();

    if (!res.ok) {
      console.error("Error fetching donor:", data.message);
      return;
    }

    // ✅ Fill donor profile data dynamically
    document.getElementById("donor-name").textContent = data.name || "N/A";
    document.getElementById("donor-email").textContent = data.email || "N/A";
    document.getElementById("donor-phone").textContent = data.phone || "N/A";
    document.getElementById("donor-blood").textContent = data.blood || "N/A";
    document.getElementById("donor-location").textContent = data.location || "N/A";

  } catch (err) {
    console.error("❌ Error loading donor details:", err);
  }
});
