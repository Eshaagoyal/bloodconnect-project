/*************************************************
 * auth.js — Donor + Hospital Auth (Fixed + Synced with Backend)
 *************************************************/

document.addEventListener("DOMContentLoaded", () => {
  const API_BASE =
    window.location.hostname.includes("127.0.0.1") ||
    window.location.hostname.includes("localhost")
      ? "http://localhost:5000/api"
      : "/api";

  /* =============================
     🔹 DONOR REGISTRATION
  ============================== */
  const donorForm = document.getElementById("donor-register-form");
  if (donorForm) {
    donorForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("fullname").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const blood = document.getElementById("blood").value.trim();
      const location = document.getElementById("location").value.trim();
      const password = document.getElementById("password").value.trim();
      const confirm = document.getElementById("confirm-password").value.trim();

      if (!name || !email || !phone || !blood || !location || !password || !confirm) {
        alert("⚠️ Please fill all fields!");
        return;
      }
      if (password !== confirm) {
        alert("❌ Passwords do not match!");
        return;
      }

      const donor = { name, email, phone, blood, location, password };

      try {
        const res = await fetch(`${API_BASE}/donors/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(donor),
        });

        const data = await res.json();
        if (res.ok) {
          alert("✅ Donor registered successfully!");
          donorForm.reset();
          window.location.href = "signin.html";
        } else {
          alert(data.message || "❌ Registration failed. Try again.");
        }
      } catch (err) {
        console.error(err);
        alert("❌ Unable to connect to backend.");
      }
    });
  }

  /* =============================
     🔹 HOSPITAL REGISTRATION
  ============================== */
  const hospitalForm = document.getElementById("hospital-register-form");
  if (hospitalForm) {
    hospitalForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("hospital-name").value.trim();
      const email = document.getElementById("hospital-email").value.trim();
      const phone = document.getElementById("hospital-phone")?.value.trim() || "";
      const address = document.getElementById("hospital-address")?.value.trim() || "";
      const password = document.getElementById("hospital-password").value.trim();
      const confirm = document.getElementById("hospital-confirm-password").value.trim();

      if (!name || !email || !password || !confirm) {
        alert("⚠️ Please fill all required fields!");
        return;
      }
      if (password !== confirm) {
        alert("❌ Passwords do not match!");
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/hospitals/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, address, password }),
        });
        const data = await res.json();

        if (res.ok) {
          alert("🏥 Hospital registered successfully!");
          hospitalForm.reset();
          window.location.href = "signin.html";
        } else {
          alert(data.message || "❌ Registration failed!");
        }
      } catch (err) {
        console.error(err);
        alert("❌ Unable to connect to backend.");
      }
    });
  }

  /* =============================
     🔹 SIGN IN (Donor / Hospital)
  ============================== */
  const signInForm = document.getElementById("signin-form");
  if (signInForm) {
    signInForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const role = document.getElementById("role").value.toLowerCase();
      const emailOrPhone = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();

      if (!emailOrPhone || !password) {
        alert("⚠️ Please fill all fields!");
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
  role,
  emailOrPhone,
  password,
}),

        });

        const data = await res.json();

        if (!res.ok) {
          alert(data.message || "❌ Invalid credentials!");
          return;
        }

        // ✅ Save session info
        localStorage.setItem("loggedInUser", JSON.stringify(data.user));
        localStorage.setItem("loggedInRole", role);

        // ✅ Redirect based on role
        if (role === "donor") {
          alert("✅ Donor login successful!");
          window.location.href = "donor-dashboard.html";
        } else if (role === "hospital") {
          alert("✅ Hospital login successful!");
          window.location.href = "hospital-dashboard.html";
        }
      } catch (err) {
        console.error(err);
        alert("❌ Unable to reach backend. Try again later.");
      }
    });
  }

  /* =============================
     🔹 LOGOUT BUTTON
  ============================== */
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to log out?")) {
        localStorage.clear();
        window.location.href = "signin.html";
      }
    });
  }
});
