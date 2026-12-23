// config.js
const API_ENDPOINT = "https://script.google.com/macros/s/AKfycbwNb1jjM1yGeIss5qZ-1cEN9Oni4WdaKqTK5_iIlvxc4a6CszMsNBfOl9mZ8ovWWmtBCA/exec";

function getAPIUrl(action) {
  const id = localStorage.getItem("id_spreadsheet");
  return `${API_ENDPOINT}?action=${action}&id_spreadsheet=${id}`;
}

// ===== AUTO LOGOUT 5 MENIT TANPA AKTIVITAS =====
(function () {
  const HALAMAN_LOGIN = "login.html"; // sesuaikan dengan nama halaman login
  const BATAS = 5 * 60 * 1000;
  const KEY = "last_activity";
  const sudahLogin = () => !!localStorage.getItem("id_spreadsheet");

  if (!sudahLogin()) {          // halaman login / belum login
    localStorage.removeItem(KEY);
    return;
  }

  let selesai = false, terakhirTulis = 0;

  // true = sesi sudah berakhir
  function cek() {
    if (selesai) return true;
    const t = Number(localStorage.getItem(KEY));
    if (!sudahLogin() || (t && Date.now() - t >= BATAS)) {
      selesai = true;
      localStorage.clear();
      location.replace(HALAMAN_LOGIN);
    }
    return selesai;
  }

  function aktif() {
    if (cek()) return;          // cek dulu, baru perpanjang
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
