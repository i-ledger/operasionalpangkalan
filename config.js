// config.js
const API_ENDPOINT = "https://script.google.com/macros/s/AKfycbwNb1jjM1yGeIss5qZ-1cEN9Oni4WdaKqTK5_iIlvxc4a6CszMsNBfOl9mZ8ovWWmtBCA/exec";

function getAPIUrl(action) {
  const id = localStorage.getItem("id_spreadsheet");
  return `${API_ENDPOINT}?action=${action}&id_spreadsheet=${id}`;
}

// ===== PENGATURAN SESI =====
const HALAMAN_LOGIN = "login.html";   // sesuaikan dengan nama halaman login
const VERSI_SESI = "2026-12-23";      // ganti kalau mau paksa logout semua lagi
const MENIT_IDLE = 5;

function sudahLogin() {
  return !!localStorage.getItem("id_spreadsheet");
}

function hapusSesi() {
  localStorage.clear();
  localStorage.setItem("versi_sesi", VERSI_SESI);
}

function logout() {
  hapusSesi();
  location.replace(HALAMAN_LOGIN);
}

// ===== PAKSA LOGOUT SESI LAMA (sekali saja) + AUTO LOGOUT =====
(function () {
  const KEY = "last_activity";

  if (localStorage.getItem("versi_sesi") !== VERSI_SESI) {
    if (sudahLogin()) { logout(); return; }
    localStorage.setItem("versi_sesi", VERSI_SESI);
  }

  if (!sudahLogin()) {                 // halaman login / belum login
    localStorage.removeItem(KEY);
    return;
  }

  const BATAS = MENIT_IDLE * 60 * 1000;
  let selesai = false, terakhirTulis = 0;

  // true = sesi sudah berakhir
  function cek() {
    if (selesai) return true;
    const t = Number(localStorage.getItem(KEY));
    if (!sudahLogin() || (t && Date.now() - t >= BATAS)) {
      selesai = true;
      logout();
    }
    return selesai;
  }

  function aktif() {
    if (cek()) return;                 // cek dulu, baru perpanjang
    const now = Date.now();
    if (now - terakhirTulis < 1000) return;
    terakhirTulis = now;
    localStorage.setItem(KEY, now);
  }

  ["pointerdown", "pointermove", "keydown", "touchstart", "scroll"].forEach(ev =>
    addEventListener(ev, aktif, { capture: true, passive: true })
  );
  document.addEventListener("visibilitychange", cek);
  addEventListener("pageshow", cek);
  setInterval(cek, 5000);
  aktif();
})();
