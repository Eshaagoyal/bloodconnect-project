// js/api.js
(function () {
  window.api = {
    base: "http://127.0.0.1:5000/api", // backend base URL

    // 🩸 Register Donor
    async registerDonor(donor) {
      try {
        const res = await fetch(this.base + '/donors/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(donor),
        });
        const json = await res.json();
        return { ok: res.ok, data: json };
      } catch (e) {
        // Fallback to localStorage
        const arr = JSON.parse(localStorage.getItem('donors')) || [];
        arr.push(donor);
        localStorage.setItem('donors', JSON.stringify(arr));
        return { ok: true, data: donor };
      }
    },

    // 🔐 Login (Donor or Hospital)
    async login({ role, emailOrPhone, password }) {
      try {
        const res = await fetch(this.base + '/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role, emailOrPhone, password }),
        });
        const json = await res.json();
        if (res.ok) {
          localStorage.setItem('bc_token', json.token || '');
          return { ok: true, user: json.user };
        }
        return { ok: false, error: json };
      } catch (e) {
        // Local fallback
        if (role === 'donor') {
          const donors = JSON.parse(localStorage.getItem('donors')) || [];
          const match = donors.find(
            (d) =>
              (d.email === emailOrPhone || d.phone === emailOrPhone) &&
              d.password === password
          );
          if (match) return { ok: true, user: match };
        } else {
          const hospitals = JSON.parse(localStorage.getItem('hospitals')) || [];
          const match = hospitals.find(
            (h) => h.email === emailOrPhone && h.password === password
          );
          if (match) return { ok: true, user: match };
        }
        return { ok: false, error: { message: 'Invalid credentials' } };
      }
    },

    // 🧍 Get Donors (optionally eligible only)
    async getDonors({ eligible } = {}) {
      try {
        let url = this.base + '/donors';
        if (eligible) url += '?eligible=true';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Fetch failed');
        return await res.json();
      } catch (e) {
        // Fallback
        const donors = JSON.parse(localStorage.getItem('donors')) || [];
        if (!eligible) return donors;
        return donors.filter((d) => {
          if (!d.lastDonation) return true;
          const last = new Date(d.lastDonation);
          const next = new Date(last);
          next.setMonth(next.getMonth() + 3);
          return new Date() >= next;
        });
      }
    },

    // 💉 Record a donation
    async recordDonation(donorIdOrEmail) {
      try {
        const res = await fetch(
          `${this.base}/donors/donate/${donorIdOrEmail}`,
          { method: 'POST' }
        );
        return await res.json();
      } catch (e) {
        // Fallback: update locally
        let donors = JSON.parse(localStorage.getItem('donors')) || [];
        donors = donors.map((d) => {
          if (d.email === donorIdOrEmail || d._id === donorIdOrEmail) {
            d.lastDonation = new Date().toISOString();
            d.totalDonations = (d.totalDonations || 0) + 1;
          }
          return d;
        });
        localStorage.setItem('donors', JSON.stringify(donors));
        return { ok: true };
      }
    },
  };
})();
