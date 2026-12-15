const fs = require('node:fs');
const path = require('node:path');
const cypress = require('cypress');

async function main() {
  const root = path.resolve(__dirname, '..');
  process.chdir(root);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const output = path.join(root, 'reports', 'cypress', stamp);
  fs.mkdirSync(output, { recursive: true });
  console.log(`Report directory: ${output}`);

  const result = await cypress.run({
    ...(process.argv[2] ? { spec: process.argv[2] } : {}),
    browser: 'chrome',
    headless: true,
    runnerUi: true,
    config: {
      supportFile: 'cypress/support/report.js',
      screenshotsFolder: path.join(output, 'screenshots'),
      trashAssetsBeforeRuns: false,
      video: false,
    },
  });
  fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(result, null, 2));
  writeReport(output, result);
  process.exitCode = result.status === 'failed' || result.totalFailed || result.totalSkipped ? 1 : 0;
}

function writeReport(output, result) {
  if (result.status === 'failed' || !Array.isArray(result.runs)) {
    fs.writeFileSync(path.join(output, 'README.md'), `# Pengujian Cypress\n\nEksekusi tidak selesai. Lihat results.json.\n`);
    process.exitCode = 1;
    return;
  }

  const escape = (value) => String(value).replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');
  const screenshotLink = (filename) => path.relative(output, filename).split(path.sep)
    .map((segment) => encodeURIComponent(segment).replace(/\(/g, '%28').replace(/\)/g, '%29'))
    .join('/');
  const localStart = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta', dateStyle: 'full', timeStyle: 'long',
  }).format(new Date(result.startedTestsAt));
  const lines = [
    '# Bukti Pengujian Otomatis Cypress — Homestay',
    '',
    `Waktu mulai (WIB): ${localStart}.`,
    `Waktu mulai: ${result.startedTestsAt} (UTC).`,
    `Browser: ${result.browserName} ${result.browserVersion}. Cypress: ${result.cypressVersion}.`,
    '',
    `Total: **${result.totalTests}**; lulus: **${result.totalPassed}**; gagal: **${result.totalFailed}**; pending: **${result.totalPending}**; dilewati: **${result.totalSkipped}**.`,
    `Durasi pengujian: ${(result.totalDuration / 1000).toFixed(1)} detik. Jumlah spec: ${result.runs.length}.`,
    `Jumlah screenshot PNG: ${result.runs.reduce((total, run) => total + run.screenshots.length, 0)}.`,
    '',
    'Screenshot PNG merekam Cypress runner beserta command log dan tampilan aplikasi pada akhir setiap pengujian yang lulus. Kegagalan direkam otomatis oleh Cypress. Screenshot API menampilkan command log sebagai bukti; halaman aplikasi dapat kosong.',
    'Status resmi dan jumlah hasil diambil dari hasil eksekusi Cypress di results.json. Screenshot PASS diambil dalam afterEach dan SUMMARY dalam after, sebelum hook selesai; indikator test terakhir di runner masih dapat terlihat berjalan. Gunakan index.html untuk rekap hasil final.',
    'Skenario settlement pembayaran menggunakan webhook sandbox melalui helper pengujian; hasil ini tidak membuktikan transaksi uang nyata atau alur lengkap antarmuka Midtrans.',
    '',
    '## Rekap per spec',
    '',
    '| Spec | Total | Lulus | Gagal | Pending | Dilewati |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
  ];
  for (const run of result.runs) {
    const s = run.stats;
    lines.push(`| ${escape(run.spec.relative)} | ${s.tests} | ${s.passes} | ${s.failures} | ${s.pending} | ${s.skipped} |`);
  }
  lines.push('', '## Screenshot dan skenario', '');
  for (const run of result.runs) {
    lines.push(`### ${run.spec.name}`, '');
    const summary = (run.screenshots || []).find((shot) => path.basename(shot.path) === 'SUMMARY.png');
    if (summary) {
      const relative = screenshotLink(summary.path);
      lines.push(`[Screenshot rekap spec](${relative})`, '');
    }
    lines.push('| Skenario | Status | Screenshot |', '| --- | --- | --- |');
    for (const test of run.tests) {
      const screenshotName = `PASS--${test.title.at(-1).replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 160)}`;
      const failureName = test.title.join(' -- ').replace(/[<>:"/\\|?*]/g, '');
      const shots = (run.screenshots || []).filter((shot) => {
        const name = path.basename(shot.path, '.png');
        return name === screenshotName || name.startsWith(`${failureName} (failed)`);
      });
      const links = shots.map((shot, i) => {
        const relative = screenshotLink(shot.path);
        return `[PNG ${i + 1}](${relative})`;
      }).join(', ');
      lines.push(`| ${escape(test.title.join(' > '))} | ${test.state} | ${links || '—'} |`);
    }
    lines.push('');
  }
  lines.push('## Menjalankan ulang', '', 'Dari root proyek: `node scripts/cypress-report.cjs`. Aplikasi, API, database, akun seed, dan dependensi Cypress harus sudah tersedia.', '');
  fs.writeFileSync(path.join(output, 'README.md'), lines.join('\n'));
  const htmlEscape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const rows = result.runs.map((run) => `<tr><td>${htmlEscape(run.spec.relative.replace(/\\/g, '/').replace('cypress/e2e/', ''))}</td><td>${run.stats.tests}</td><td class="pass">${run.stats.passes}</td><td>${run.stats.failures}</td><td>${run.stats.pending + run.stats.skipped}</td></tr>`).join('');
  const html = `<!doctype html><html lang="id"><meta charset="utf-8"><title>Hasil Cypress — Homestay</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f1f5f9;color:#172338;font:18px Arial,sans-serif}main{max-width:1440px;margin:36px auto;padding:36px 44px;background:white;border:1px solid #dbe3ed;border-radius:16px}h1{font-size:34px;margin:8px 0 12px}.label{font-size:15px;color:#52647c;letter-spacing:2px}p{line-height:1.5;margin:8px 0;color:#52647c}.cards{display:flex;gap:16px;margin:26px 0}.card{flex:1;border:1px solid #dbe3ed;border-radius:10px;padding:18px}.card strong{display:block;font-size:34px;margin-top:8px}.pass{color:#14794c;font-weight:bold}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{text-align:center;padding:11px 16px;border-bottom:1px solid #e3e9f0}th{background:#edf3f8;color:#374b65}td:first-child,th:first-child{text-align:left}td:first-child{font:17px Consolas,monospace}.note{font-size:15px}a{color:#245bb3}</style>
<main><div class="label">LAPORAN AUTOMATED TESTING</div><h1>Sistem Reservasi Homestay</h1><p>${htmlEscape(localStart)} · Cypress ${htmlEscape(result.cypressVersion)} · ${htmlEscape(result.browserName)} ${htmlEscape(result.browserVersion)}</p>
<div class="cards"><div class="card">Total pengujian<strong>${result.totalTests}</strong></div><div class="card">Lulus<strong class="pass">${result.totalPassed}</strong></div><div class="card">Gagal<strong>${result.totalFailed}</strong></div><div class="card">Pending / dilewati<strong>${result.totalPending + result.totalSkipped}</strong></div><div class="card">Durasi pengujian<strong>${(result.totalDuration / 1000).toFixed(1)} dtk</strong></div></div>
<table><thead><tr><th>Spec</th><th>Total</th><th>Lulus</th><th>Gagal</th><th>Pending / dilewati</th></tr></thead><tbody>${rows}</tbody></table>
<p class="note">Sumber: <a href="results.json">results.json</a>, hasil aktual Cypress Module API. Tabel ini merupakan rekap yang dibuat dari hasil eksekusi.</p><p class="note">Bukti visual setiap skenario dan cuplikan akhir spec tersedia melalui <a href="README.md">indeks screenshot</a>. Pengujian pembayaran memakai webhook sandbox.</p></main></html>`;
  fs.writeFileSync(path.join(output, 'index.html'), html);
  console.log(`Report saved: ${path.join(output, 'README.md')}`);
}

module.exports = { writeReport };
if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
