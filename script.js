/**
 * Simulasi Sistem Operasi — Skrip Interaktif
 * Visualisasi Race Condition, Deadlock, dan Gatekeeper
 *
 * Kode bersih dan mudah dibaca untuk mahasiswa Sistem Operasi.
 */

// ============================================================
//  FUNGSI UTILITAS
// ============================================================

/** Fungsi delay — mengembalikan Promise yang selesai setelah ms milidetik */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Efek ketik satu per satu ke elemen target */
async function typeLine(container, text, cssClass = 'info', speed = 20) {
  const line = document.createElement('div');
  line.className = 'log-line ' + cssClass;
  container.appendChild(line);

  for (let i = 0; i < text.length; i++) {
    line.textContent += text[i];
    await delay(speed);
  }

  container.scrollTop = container.scrollHeight;
  return line;
}

/** Tambahkan baris ke konsol global */
function consoleLog(text, prefix = 'SISTEM', lineClass = 'system') {
  const body = document.getElementById('console-body');
  const line = document.createElement('div');
  line.className = 'console-line ' + lineClass;
  line.innerHTML = '<span class="console-prefix">[' + prefix + ']</span> ' + escapeHtml(text);
  body.appendChild(line);
  body.scrollTop = body.scrollHeight;
}

/** Escaping HTML sederhana */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/** Atur lebar progress bar */
function setProgress(barId, percent) {
  document.getElementById(barId).style.width = percent + '%';
}

/** Atur teks status thread */
function setStatus(statusId, text) {
  document.getElementById(statusId).textContent = text;
}

/** Bersihkan kontainer output */
function clearOutput(containerId) {
  document.getElementById(containerId).innerHTML = '';
}


// ============================================================
//  PENANDA — mencegah simulasi berjalan tumpang tindih
// ============================================================
let raceRunning = false;
let deadlockRunning = false;
let gatekeeperRunning = false;


// ============================================================
//  1. SIMULASI RACE CONDITION
//  Analogi: Dua orang mengedit dokumen yang sama secara offline,
//  lalu menyimpan — salah satu perubahan pasti tertimpa.
// ============================================================

async function runRaceCondition() {
  if (raceRunning) return;
  raceRunning = true;

  const btn = document.getElementById('btn-race');
  const output = document.getElementById('rc-output-content');
  btn.disabled = true;
  clearOutput('rc-output-content');

  // Reset progress & status
  setProgress('rc-bar-ai', 0);
  setProgress('rc-bar-user', 0);
  setStatus('rc-status-ai', 'Memulai...');
  setStatus('rc-status-user', 'Memulai...');

  consoleLog('Simulasi Race Condition dimulai', 'SISTEM', 'system');

  // Langkah 1 — Kedua thread membaca data (ambil salinan)
  await delay(400);
  setStatus('rc-status-ai', 'Membaca skills[]...');
  setStatus('rc-status-user', 'Membaca skills[]...');
  setProgress('rc-bar-ai', 20);
  setProgress('rc-bar-user', 20);
  await typeLine(output, '> skills = ["Python", "SQL", "Data Analysis"]', 'info');
  consoleLog('Membaca skills[] — salinan diambil', 'Thread AI', 'thread-ai');
  consoleLog('Membaca skills[] — salinan diambil', 'Thread User', 'thread-user');

  // Langkah 2 — Thread AI menambah skill
  await delay(600);
  setStatus('rc-status-ai', 'Menambahkan Machine Learning...');
  setProgress('rc-bar-ai', 60);
  await typeLine(output, '[Thread AI] skills.push("Machine Learning")', 'info');
  consoleLog('skills.push("Machine Learning")', 'Thread AI', 'thread-ai');

  // Langkah 3 — Thread User menghapus skill (dari salinan lama/basi)
  await delay(500);
  setStatus('rc-status-user', 'Menghapus Python...');
  setProgress('rc-bar-user', 60);
  await typeLine(output, '[Thread User] skills.remove("Python")', 'info');
  consoleLog('skills.remove("Python")', 'Thread User', 'thread-user');

  // Langkah 4 — Keduanya menulis kembali ke database
  await delay(500);
  setStatus('rc-status-ai', 'Menulis kembali...');
  setProgress('rc-bar-ai', 90);
  await typeLine(output, '[Thread AI] TULIS → ["Python","SQL","Data Analysis","ML"]', 'warning');
  consoleLog('TULIS → data basi + ML ditambahkan', 'Thread AI', 'thread-ai');

  await delay(300);
  setStatus('rc-status-user', 'Menulis kembali...');
  setProgress('rc-bar-user', 90);
  await typeLine(output, '[Thread User] TULIS → ["SQL","Data Analysis"]', 'warning');
  consoleLog('TULIS → data basi + Python dihapus', 'Thread User', 'thread-user');

  // Langkah 5 — Konflik!
  await delay(500);
  setProgress('rc-bar-ai', 100);
  setProgress('rc-bar-user', 100);
  setStatus('rc-status-ai', '⚠ KONFLIK DATA');
  setStatus('rc-status-user', '⚠ KONFLIK DATA');

  await typeLine(output, '', 'info', 0);
  await typeLine(output, '⚠ KONFLIK DATA TERDETEKSI!', 'error', 30);
  await typeLine(output, 'Penambahan Machine Learning HILANG — tertimpa oleh Thread User', 'error', 20);
  await typeLine(output, 'Hasil akhir: ["SQL","Data Analysis"] — STATUS TIDAK BENAR', 'error', 20);
  await typeLine(output, '', 'info', 0);
  await typeLine(output, '📖 Penjelasan: Kedua thread bekerja dari salinan data yang sama.', 'info', 15);
  await typeLine(output, '   Thread User menimpa hasil Thread AI karena tidak tahu ada perubahan.', 'info', 15);
  await typeLine(output, '   Seperti 2 orang edit dokumen offline → simpan → satu hilang!', 'info', 15);

  consoleLog('⚠ KONFLIK DATA — Race Condition terjadi!', 'SISTEM', 'error');
  consoleLog('Skill "Machine Learning" hilang karena tertimpa', 'SISTEM', 'error');

  // Efek goyang pada kartu
  const card = document.querySelector('.card-race');
  card.style.animation = 'shake 0.5s ease';
  setTimeout(() => card.style.animation = '', 500);

  btn.disabled = false;
  raceRunning = false;
}


// ============================================================
//  2. SIMULASI DEADLOCK
//  Analogi: Dua mobil bertemu di jembatan sempit —
//  tidak ada yang mau mundur, macet selamanya.
// ============================================================

async function runDeadlock() {
  if (deadlockRunning) return;
  deadlockRunning = true;

  const btn = document.getElementById('btn-deadlock');
  const output = document.getElementById('dl-output-content');
  const visual = document.getElementById('dl-visual');
  btn.disabled = true;
  clearOutput('dl-output-content');

  // Reset
  setProgress('dl-bar-a', 0);
  setProgress('dl-bar-b', 0);
  setStatus('dl-status-a', 'Memulai...');
  setStatus('dl-status-b', 'Memulai...');
  visual.classList.remove('active');
  document.querySelectorAll('.dl-node').forEach(n => n.classList.remove('locked'));
  document.querySelectorAll('.dl-arrow').forEach(a => a.classList.remove('active'));

  consoleLog('Simulasi Deadlock dimulai', 'SISTEM', 'system');

  // Langkah 1 — Thread A mengunci Kandidat DB
  await delay(500);
  setStatus('dl-status-a', 'Mengunci Kandidat DB...');
  setProgress('dl-bar-a', 40);
  await typeLine(output, '[Thread A] KUNCI Kandidat DB ✓', 'info');
  consoleLog('KUNCI Kandidat DB — berhasil diperoleh', 'Thread A', 'thread-a');
  document.querySelector('.dl-node-a').classList.add('locked');
  visual.classList.add('active');

  // Langkah 2 — Thread B mengunci Job DB
  await delay(600);
  setStatus('dl-status-b', 'Mengunci Job DB...');
  setProgress('dl-bar-b', 40);
  await typeLine(output, '[Thread B] KUNCI Job DB ✓', 'info');
  consoleLog('KUNCI Job DB — berhasil diperoleh', 'Thread B', 'thread-b');
  document.querySelector('.dl-node-b').classList.add('locked');

  // Langkah 3 — Thread A butuh Job DB (terblokir)
  await delay(700);
  setStatus('dl-status-a', '⏳ Menunggu Job DB...');
  setProgress('dl-bar-a', 60);
  await typeLine(output, '[Thread A] MINTA Job DB → TERBLOKIR (dipegang Thread B)', 'warning');
  consoleLog('MINTA Job DB → TERBLOKIR', 'Thread A', 'thread-a');
  document.querySelector('.arrow-right').classList.add('active');

  // Langkah 4 — Thread B butuh Kandidat DB (terblokir)
  await delay(700);
  setStatus('dl-status-b', '⏳ Menunggu Kandidat DB...');
  setProgress('dl-bar-b', 60);
  await typeLine(output, '[Thread B] MINTA Kandidat DB → TERBLOKIR (dipegang Thread A)', 'warning');
  consoleLog('MINTA Kandidat DB → TERBLOKIR', 'Thread B', 'thread-b');
  document.querySelector('.arrow-left').classList.add('active');

  // Langkah 5 — Deadlock terdeteksi
  await delay(800);
  setStatus('dl-status-a', '🔴 DEADLOCK');
  setStatus('dl-status-b', '🔴 DEADLOCK');

  await typeLine(output, '', 'info', 0);
  await typeLine(output, '🔴 Sistem Macet — Deadlock Terdeteksi!', 'error', 30);
  await typeLine(output, 'Thread A memegang Kandidat DB, menunggu Job DB', 'error', 20);
  await typeLine(output, 'Thread B memegang Job DB, menunggu Kandidat DB', 'error', 20);
  await typeLine(output, 'Saling Tunggu Berputar → Tidak ada thread yang bisa lanjut', 'error', 20);
  await typeLine(output, '', 'info', 0);
  await typeLine(output, '📖 Penjelasan: Seperti 2 mobil di jembatan sempit.', 'info', 15);
  await typeLine(output, '   Mobil A masuk dari kiri, Mobil B dari kanan.', 'info', 15);
  await typeLine(output, '   Tidak ada yang mau mundur → macet selamanya!', 'info', 15);

  consoleLog('🔴 DEADLOCK TERDETEKSI — Sistem Macet!', 'SISTEM', 'error');
  consoleLog('Saling tunggu berputar: A→Job→B→Kandidat→A', 'SISTEM', 'error');

  // Efek visual
  const card = document.querySelector('.card-deadlock');
  card.style.animation = 'shake 0.6s ease';
  setTimeout(() => card.style.animation = '', 600);

  btn.disabled = false;
  deadlockRunning = false;
}


// ============================================================
//  3. SOLUSI GATEKEEPER
//  Analogi: Seorang pak polisi di jembatan yang mengatur
//  semua mobil harus lewat dari arah yang sama.
// ============================================================

async function activateGatekeeper() {
  if (gatekeeperRunning) return;
  gatekeeperRunning = true;

  const btn = document.getElementById('btn-gatekeeper');
  const output = document.getElementById('gk-output-content');
  btn.disabled = true;
  clearOutput('gk-output-content');

  // Reset langkah alur
  const steps = document.querySelectorAll('.flow-step');
  const connectors = document.querySelectorAll('.connector-line');
  steps.forEach(s => s.classList.remove('active'));
  connectors.forEach(c => c.classList.remove('active'));

  consoleLog('Solusi Gatekeeper diaktifkan', 'SISTEM', 'system');

  // Langkah 1 — Permintaan Thread
  await delay(400);
  steps[0].classList.add('active');
  await typeLine(output, '[Thread A] Meminta akses resource...', 'info');
  await typeLine(output, '[Thread B] Meminta akses resource...', 'info');
  consoleLog('Thread A & B meminta akses resource', 'GATEKEEPER', 'success');

  // Langkah 2 — Gatekeeper mencegat permintaan
  await delay(600);
  connectors[0].classList.add('active');
  await delay(300);
  steps[1].classList.add('active');
  await typeLine(output, '[Gatekeeper] Mencegat semua permintaan resource...', 'success');
  consoleLog('Mencegat permintaan — menerapkan urutan', 'GATEKEEPER', 'success');

  // Langkah 3 — Cek Urutan Resource
  await delay(600);
  connectors[1].classList.add('active');
  await delay(300);
  steps[2].classList.add('active');
  await typeLine(output, '[Gatekeeper] Menerapkan urutan: Kandidat DB → Job DB', 'success');
  await typeLine(output, '[Gatekeeper] Thread A: ✓ urutan benar', 'success');
  await typeLine(output, '[Gatekeeper] Thread B: ✓ diurutkan ulang ke urutan yang benar', 'success');
  consoleLog('Urutan divalidasi — Kandidat DB → Job DB', 'GATEKEEPER', 'success');

  // Langkah 4 — Kunci Resource (berurutan)
  await delay(600);
  connectors[2].classList.add('active');
  await delay(300);
  steps[3].classList.add('active');
  await typeLine(output, '[Thread A] KUNCI Kandidat DB ✓', 'info');
  await typeLine(output, '[Thread A] KUNCI Job DB ✓', 'info');
  await typeLine(output, '[Thread A] Memproses... SELESAI. Melepas kunci.', 'info');
  consoleLog('Thread A mendapat kedua kunci secara berurutan', 'GATEKEEPER', 'success');

  await delay(400);
  await typeLine(output, '[Thread B] KUNCI Kandidat DB ✓', 'info');
  await typeLine(output, '[Thread B] KUNCI Job DB ✓', 'info');
  await typeLine(output, '[Thread B] Memproses... SELESAI. Melepas kunci.', 'info');
  consoleLog('Thread B mendapat kedua kunci secara berurutan', 'GATEKEEPER', 'success');

  // Langkah 5 — Berhasil!
  await delay(500);
  connectors[3].classList.add('active');
  await delay(300);
  steps[4].classList.add('active');

  await typeLine(output, '', 'info', 0);
  await typeLine(output, '✅ Deadlock Dicegah — Semua thread selesai!', 'success', 25);
  await typeLine(output, 'Tidak ada saling tunggu berputar. Tidak ada konflik data.', 'success', 20);
  await typeLine(output, 'Gatekeeper memastikan urutan akses resource yang aman.', 'success', 20);
  await typeLine(output, '', 'info', 0);
  await typeLine(output, '📖 Penjelasan: Seperti pak polisi di jembatan sempit.', 'info', 15);
  await typeLine(output, '   Semua mobil diatur lewat dari arah yang sama.', 'info', 15);
  await typeLine(output, '   Hasilnya: tidak ada yang bertemu di tengah → tidak macet!', 'info', 15);

  consoleLog('✅ DEADLOCK DICEGAH — Semua thread selesai dengan aman!', 'SISTEM', 'success');

  btn.disabled = false;
  gatekeeperRunning = false;
}


// ============================================================
//  BERSIHKAN KONSOL
// ============================================================

function clearConsole() {
  const body = document.getElementById('console-body');
  body.innerHTML = '';
  consoleLog('Konsol dibersihkan', 'SISTEM', 'system');
}


// ============================================================
//  ANIMASI SCROLL REVEAL (Intersection Observer)
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.sim-card, .console-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(40px)';
    card.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    observer.observe(card);
  });
});
