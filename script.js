/* ================================================================
   BUMI — Building Maintenance Monitoring Integration
   script.js v5.0 — Supervisor Edition
   ================================================================
   FEATURES:
   • 4 roles: Teknisi IPAL, Supervisor IPAL, Teknisi AC, Supervisor AC
   • Upload foto → Google Drive (via GAS), link ke spreadsheet
   • Riwayat data real dari spreadsheet (via GAS GET)
   • Searchable AC dropdown (126 unit lengkap)
   • Supervisor dashboard: stats, charts, history realtime
   • Role-scoped access (IPAL ≠ AC, tidak bercampur)
   ================================================================ */

'use strict';

/* ── CONFIG ──────────────────────────────────────────────────── */
// Ganti dengan Web App URL setelah deploy Google Apps Script
const GAS_URL_IPAL = 'https://script.google.com/macros/s/YOUR_IPAL_DEPLOYMENT_ID/exec';
const GAS_URL_AC   = 'https://script.google.com/macros/s/YOUR_AC_DEPLOYMENT_ID/exec';

/* ── AC UNIT LIST LENGKAP (1-126) ────────────────────────────── */
const AC_UNITS_FULL = [
  'AC 1 (R. PW 2 - 1.5 PK)',
  'AC 2 (R. PW 3 - 1.5 PK)',
  'AC 3 (Tempat Alat BM - 1.5 PK)',
  'AC 4 (Office BM - 2 PK)',
  'AC 5 (Serbaguna GA - 2 PK)',
  'AC 6 (Serbaguna GA - 2 PK)',
  'AC 7 (R. Gudang Peralatan GA - 1 PK)',
  'AC 8 (R. Karaoke - 1 PK)',
  'AC 9 (Panel PAC - 1 PK)',
  'AC 10 (Arsip - 1 PK)',
  'AC 11 (R. CS - 1 PK)',
  'AC 12 (R. Olahraga - 2 PK)',
  'AC 13 (PPIC - 2 PK)',
  'AC 14 (PPIC - 1 PK)',
  'AC 15 (Area Office TS - 5 PK)',
  'AC 16 (Area Office TS - 2.5 PK)',
  'AC 17 (Area Office TS - 1 PK)',
  'AC 18 (Area Office TS - 1 PK)',
  'AC 19 (Manager TS - 1 PK)',
  'AC 20 (Ruang Kerja TS - 1.5 PK)',
  'AC 21 (Ruang Kerja TS - 1.5 PK)',
  'AC 22 (R. Meeting Puyer - 2 PK)',
  'AC 23 (R. Meeting Puyer - 2 PK)',
  'AC 24 (Office HRD - 2 PK)',
  'AC 25 (Office QS - 5 PK)',
  'AC 26 (Office QS - 2 PK)',
  'AC 27 (Lab TS - 5 PK)',
  'AC 28 (Lab TS - 1.5 PK)',
  'AC 29 (R. Sensory - 1 PK)',
  'AC 30 (Gudang - 2 PK)',
  'AC 31 (Gudang - 2 PK)',
  'AC 32 (Office QA - 5 PK)',
  'AC 33 (Office QA - 5 PK)',
  'AC 34 (Office QA - 5 PK)',
  'AC 35 (Manager QA Operation - 2 PK)',
  'AC 36 (Manager QA Compliance - 2 PK)',
  'AC 37 (Instrumen - 5 PK)',
  'AC 38 (Instrumen - 5 PK)',
  'AC 39 (PDCA QC - 1 PK)',
  'AC 40 (PDCA QC - 1 PK)',
  'AC 41 (QC Analis - 5 PK)',
  'AC 42 (QC Analis - 5 PK)',
  'AC 43 (QC Analis - 2 PK)',
  'AC 44 (QC Analis - 2 PK)',
  'AC 45 (QC Analis - 2 PK)',
  'AC 46 (QC Analis - 2 PK)',
  'AC 47 (QC Analis - 2 PK)',
  'AC 48 (Retained Sample Suhu Kamar (<30 C) - 2 PK)',
  'AC 49 (Retained Sample Suhu Kamar (<30 C) - 2 PK)',
  'AC 50 (Koperasi - 1 PK)',
  'AC 51 (Server - 1 PK)',
  'AC 52 (QO Head - 1 PK)',
  'AC 53 (UPS - 1 PK)',
  'AC 54 (Supervisor QC dan Admin - 1 PK)',
  'AC 55 (Supervisor QC dan Admin - 1 PK)',
  'AC 56 (AAS - 1 PK)',
  'AC 57 (BOD Head - 2 PK)',
  'AC 58 (Site Senior Manager - 1.5 PK)',
  'AC 59 (Site PG Head - 1.5 PK)',
  'AC 60 (GA - 5 PK)',
  'AC 61 (R. Meeting Komix - 5 PK)',
  'AC 62 (R. Meeting Komix - 2 PK)',
  'AC 63 (R. Meeting Komix - 2 PK)',
  'AC 64 (Batch Record QA 1 - 1 PK)',
  'AC 65 (Batch Record QA 1 - 1 PK)',
  'AC 66 (Batch Record QA 1 - 1 PK)',
  'AC 67 (R. Alat QA - 1.5 PK)',
  'AC 68 (Manager QC - 1 PK)',
  'AC 69 (Arsip QC dan Bahan Kemas - 1 PK)',
  'AC 70 (Arsip QC dan Bahan Kemas - 1 PK)',
  'AC 71 (R. Retained Sample Bahan Baku AC - 1 PK)',
  'AC 72 (Reagent - 2 PK)',
  'AC 73 (R. Asam - 2 PK)',
  'AC 74 (R. Timbang 1 - 1 PK)',
  'AC 75 (R. Timbang 2 - 1 PK)',
  'AC 76 (R. Tanur - 1 PK)',
  'AC 77 (Packaging 3 - 5 PK)',
  'AC 78 (Packaging 3 - 5 PK)',
  'AC 79 (Packaging 3 - 5 PK)',
  'AC 80 (Packaging 3 - 5 PK)',
  'AC 81 (Packaging 3 - 5 PK)',
  'AC 82 (Packaging 3 - 5 PK)',
  'AC 83 (Packaging 3 - 5 PK)',
  'AC 84 (Packaging 3 - 2.5 PK)',
  'AC 85 (Packaging 3 - 1 PK)',
  'AC 86 (Server - 2 PK)',
  'AC 87 (Server - 1 PK)',
  'AC 88 (Sparepart - 1 PK)',
  'AC 89 (R. PW 1 - 2.5 PK)',
  'AC 90 (R. Repair - 2.5 PK)',
  'AC 91 (Workshop - 1.5 PK)',
  'AC 92 (Office Teknik - 2.5 PK)',
  'AC 93 (Office Utility - 2 PK)',
  'AC 94 (Packaging 1 - 5 PK)',
  'AC 95 (Packaging 1 - 5 PK)',
  'AC 96 (Packaging 1 - 5 PK)',
  'AC 97 (Packaging 1 - 5 PK)',
  'AC 98 (Packaging 2 - 5 PK)',
  'AC 99 (Packaging 2 - 5 PK)',
  'AC 100 (Packaging 2 - 5 PK)',
  'AC 101 (Packaging 2 - 5 PK)',
  'AC 102 (Packaging 2 - 5 PK)',
  'AC 103 (Packaging 2 - 5 PK)',
  'AC 104 (Packaging 2 - 5 PK)',
  'AC 105 (Packaging 2 - 2.5 PK)',
  'AC 106 (R. Office 2 - 2 PK)',
  'AC 107 (Manager Liquid - 2 PK)',
  'AC 108 (R. Office 1 - 2 PK)',
  'AC 109 (R. Meeting - 1.5 PK)',
  'AC 110 (Gudang Bahan Baku 2 (AC) - 2 PK)',
  'AC 111 (Gudang Bahan Baku 1 (AC) - 2 PK)',
  'AC 112 (Gudang Bahan Baku 1 (AC) - 1.5 PK)',
  'AC 113 (GD Bahan Baku 4 (AC) - 2 PK)',
  'AC 114 (GD Bahan Baku 4 (AC) - 1.5 PK)',
  'AC 115 (Manager Warehouse - 1 PK)',
  'AC 116 (Gudang Bahan Baku 3 (AC) - 5 PK)',
  'AC 117 (Gudang Bahan Baku 3 (AC) - 2 PK)',
  'AC 118 (Gudang Bahan Baku 3 (AC) - 1 PK)',
  'AC 119 (Lobby - 5 PK)',
  'AC 120 (Booth 1 - 2 PK)',
  'AC 121 (Booth 2 - 2 PK)',
  'AC 122 (R. CCTV - 1 PK)',
  'AC 123 (R. Office OMC - 2 PK)',
  'AC 124 (Gudang Bahan Baku - 2 PK)',
  'AC 125 (Gudang Bahan Baku - 1 PK)',
  'AC 126 (R. Office IMC - 2 PK)',
];

/* ── USERS (4 roles) ─────────────────────────────────────────── */
const USERS = [
  { nik: '1111', password: 'ipal123',           nama: 'Saepul',   role: 'ipal',          avatarLetter: 'S' },
  { nik: '2222', password: 'ac123',             nama: 'Nasikin',  role: 'ac',            avatarLetter: 'N' },
  { nik: '3333', password: 'supervisoripal123', nama: 'Darto',    role: 'supervisor-ipal', avatarLetter: 'D' },
  { nik: '4444', password: 'supervisorac123',   nama: 'Herlina',  role: 'supervisor-ac',   avatarLetter: 'H' },
];

/* ── ROLE CONFIG ─────────────────────────────────────────────── */
const ROLE_CONFIG = {
  'ipal': {
    label: 'Teknisi IPAL', group: 'ipal',
    welcomeDesc: 'Pantau dan input data sistem IPAL hari ini.',
    badgeSVG: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    topbarTitle: 'Monitoring IPAL', topbarSub: 'Form Input Data Real-Time',
    gasUrl: () => GAS_URL_IPAL,
  },
  'ac': {
    label: 'Teknisi AC', group: 'ac',
    welcomeDesc: 'Catat dan kelola laporan perbaikan AC hari ini.',
    badgeSVG: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg>`,
    topbarTitle: 'Maintenance AC', topbarSub: 'Laporan Perbaikan Unit',
    gasUrl: () => GAS_URL_AC,
  },
  'supervisor-ipal': {
    label: 'Supervisor IPAL', group: 'ipal',
    welcomeDesc: 'Pantau seluruh data monitoring IPAL dan statistik sistem.',
    badgeSVG: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>`,
    topbarTitle: 'Supervisor IPAL', topbarSub: 'Dashboard & Monitoring',
    gasUrl: () => GAS_URL_IPAL,
  },
  'supervisor-ac': {
    label: 'Supervisor AC', group: 'ac',
    welcomeDesc: 'Pantau seluruh data maintenance AC dan statistik kerusakan.',
    badgeSVG: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>`,
    topbarTitle: 'Supervisor AC', topbarSub: 'Dashboard & Maintenance',
    gasUrl: () => GAS_URL_AC,
  },
};

/* ── STATE ───────────────────────────────────────────────────── */
let currentUser   = null;
let currentRole   = null;
let clockInterval = null;
let sessionStats  = { total: 0, normal: 0, attention: 0, today: 0, history: 0 };
let activityLog   = [];
let attentionLog  = [];
let attentionDate = '';
let historyCache  = [];       // data dari GAS
let historyLoaded = false;

/* ── DOM HELPER ──────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);
const html = document.documentElement;

/* ════════════════════════════════════════════════════════════════
   THEME
════════════════════════════════════════════════════════════════ */
function initTheme() { setTheme(localStorage.getItem('bumi-theme') || 'light'); }
function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('bumi-theme', theme);
  ['icon-sun-login','icon-sun'].forEach(id => { const e=$(id); if(e) e.style.display = theme==='light'?'block':'none'; });
  ['icon-moon-login','icon-moon'].forEach(id => { const e=$(id); if(e) e.style.display = theme==='dark'?'block':'none'; });
}

/* ════════════════════════════════════════════════════════════════
   CLOCK & TIME HELPERS
════════════════════════════════════════════════════════════════ */
function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  updateClock(); clockInterval = setInterval(updateClock, 1000);
}
function updateClock() {
  const now = new Date();
  const hh=String(now.getHours()).padStart(2,'0'), mm=String(now.getMinutes()).padStart(2,'0'), ss=String(now.getSeconds()).padStart(2,'0');
  const te=$('topbar-time'); if(te) te.textContent=`${hh}:${mm}:${ss}`;
  const de=$('topbar-date'); if(de) de.textContent=now.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
}
function getNowTimestamp() {
  return new Date().toLocaleString('id-ID',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replace(/\//g,'-');
}
function getTodayDate() {
  const n=new Date(); return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
}
function getCurrentTime() {
  const n=new Date(); return `${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}:${String(n.getSeconds()).padStart(2,'0')}`;
}
function getGreeting() {
  const h=new Date().getHours();
  if(h<11) return 'Selamat pagi,'; if(h<15) return 'Selamat siang,'; if(h<18) return 'Selamat sore,'; return 'Selamat malam,';
}

/* ════════════════════════════════════════════════════════════════
   SECTION ROUTER
════════════════════════════════════════════════════════════════ */
function showFormSection(target) {
  document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active-section'));
  $(`section-${target}`)?.classList.add('active-section');
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    if (n.dataset.target === target) n.classList.add('active');
  });
}
function updateTopbarTitle(title, sub) {
  const te=$('topbar-title'), se=$('topbar-sub');
  if(te) te.textContent=title; if(se) se.textContent=sub;
}

/* ════════════════════════════════════════════════════════════════
   APP SHELL HTML
════════════════════════════════════════════════════════════════ */
function getAppShellHTML() {
  const isSupervisorIPAL = currentUser?.role === 'supervisor-ipal';
  const isSupervisorAC   = currentUser?.role === 'supervisor-ac';
  const isSupervisor     = isSupervisorIPAL || isSupervisorAC;
  const isIPALGroup      = ['ipal','supervisor-ipal'].includes(currentUser?.role);
  const isACGroup        = ['ac','supervisor-ac'].includes(currentUser?.role);

  return `
  <div id="page-app" class="page active">
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo">
          <div class="logo-mark logo-mark-sm">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="22" r="13" stroke="url(#sEarth2)" stroke-width="1.8" fill="none"/>
              <ellipse cx="20" cy="22" rx="6.5" ry="13" stroke="url(#sEarth2)" stroke-width="1.1" fill="none" opacity="0.4"/>
              <line x1="7" y1="22" x2="33" y2="22" stroke="url(#sEarth2)" stroke-width="1.1" opacity="0.4"/>
              <rect x="28" y="26" width="16" height="16" rx="2.5" fill="url(#sBuild2)"/>
              <rect x="31" y="20" width="4" height="8" rx="1.5" fill="url(#sBuild2)"/>
              <rect x="37" y="22" width="4" height="6" rx="1.5" fill="url(#sBuild2)"/>
              <rect x="30" y="29" width="3" height="3" rx="0.8" fill="white" opacity="0.7"/>
              <rect x="35" y="29" width="3" height="3" rx="0.8" fill="white" opacity="0.7"/>
              <rect x="34" y="34" width="4" height="8" rx="1" fill="white" opacity="0.55"/>
              <defs>
                <linearGradient id="sEarth2" x1="7" y1="9" x2="33" y2="35"><stop offset="0%" stop-color="#93C5FD"/><stop offset="100%" stop-color="#2563EB"/></linearGradient>
                <linearGradient id="sBuild2" x1="28" y1="20" x2="44" y2="42"><stop offset="0%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient>
              </defs>
            </svg>
          </div>
          <div><span class="sidebar-brand">BUMI</span><span class="sidebar-brand-sub">Maintenance Integrated</span></div>
        </div>
        <button class="sidebar-close" id="sidebar-close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="sidebar-user">
        <div class="user-avatar" id="sidebar-avatar"></div>
        <div class="user-info">
          <span class="user-name" id="sidebar-name"></span>
          <span class="user-role" id="sidebar-role"></span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <span class="nav-section-label">Menu Utama</span>
        <a href="#" class="nav-item" id="nav-dashboard" data-target="dashboard">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
          <span>Dashboard</span>
        </a>
        ${isIPALGroup ? `
        <a href="#" class="nav-item" id="nav-ipal" data-target="ipal">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          <span>Monitoring IPAL</span>
        </a>` : ''}
        ${isACGroup ? `
        <a href="#" class="nav-item" id="nav-ac" data-target="ac">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg>
          <span>Maintenance AC</span>
        </a>` : ''}
        ${isSupervisor ? `
        <a href="#" class="nav-item" id="nav-stats" data-target="stats">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          <span>Statistik & Grafik</span>
        </a>` : ''}
        <a href="#" class="nav-item" id="nav-history" data-target="history">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <span>Riwayat Data</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <button class="btn-logout" id="logout-btn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span>Keluar</span>
        </button>
      </div>
    </aside>

    <div class="sidebar-overlay" id="sidebar-overlay"></div>

    <main class="main-content" id="main-content">
      <header class="topbar">
        <div class="topbar-left">
          <button class="menu-toggle" id="menu-toggle">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div>
            <h1 class="topbar-title" id="topbar-title">Dashboard</h1>
            <p class="topbar-sub" id="topbar-sub">Selamat datang kembali</p>
          </div>
        </div>
        <div class="topbar-right">
          <div class="topbar-datetime">
            <span class="topbar-date" id="topbar-date"></span>
            <span class="topbar-time" id="topbar-time">--:--:--</span>
          </div>
          <button class="theme-toggle" id="theme-toggle" title="Ganti tema">
            <svg id="icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            <svg id="icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
          </button>
          <div class="topbar-user">
            <div class="user-avatar user-avatar-sm" id="topbar-avatar"></div>
            <span class="topbar-username" id="topbar-name"></span>
          </div>
        </div>
      </header>

      <div class="content-body">

        <!-- ─── DASHBOARD SECTION ─────────────────────────────── -->
        <section id="section-dashboard" class="form-section active-section">
          <div class="welcome-hero">
            <div class="welcome-hero-content">
              <p class="welcome-greeting" id="welcome-greeting">Selamat pagi,</p>
              <h2 class="welcome-name" id="welcome-name"></h2>
              <p class="welcome-desc" id="welcome-desc"></p>
            </div>
            <div class="welcome-hero-deco">
              <div class="deco-circle deco-c1"></div>
              <div class="deco-circle deco-c2"></div>
              <div class="deco-badge" id="welcome-badge"></div>
            </div>
          </div>

          <div class="stats-grid-3">
            <div class="stat-card">
              <div class="stat-icon stat-blue"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
              <div class="stat-info">
                <span class="stat-label" id="stat-label-total">Total Monitoring</span>
                <span class="stat-value" id="stat-total">0</span>
                <span class="stat-sub">Sesi ini</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon stat-teal"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
              <div class="stat-info">
                <span class="stat-label">History Tersimpan</span>
                <span class="stat-value" id="stat-history">—</span>
                <span class="stat-sub">Total entri</span>
              </div>
            </div>
            <div class="stat-card stat-card-warning">
              <div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
              <div class="stat-info">
                <span class="stat-label" id="stat-label-attention">Perlu Perhatian</span>
                <span class="stat-value" id="stat-attention">0</span>
                <span class="stat-sub">Parameter melebihi batas</span>
              </div>
            </div>
          </div>

          <div class="dashboard-grid-simple">
            <div class="dash-card">
              <div class="dash-card-header"><h3>Aksi Cepat</h3></div>
              <div class="quick-actions">
                <button class="quick-action-btn" id="qa-form">
                  <div class="qa-icon qa-blue" id="qa-form-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></div>
                  <div class="qa-text"><span class="qa-title" id="qa-form-title">Input Data Baru</span><span class="qa-desc" id="qa-form-desc">Form monitoring</span></div>
                  <svg class="qa-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
                <button class="quick-action-btn" id="qa-history-btn">
                  <div class="qa-icon qa-teal"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
                  <div class="qa-text"><span class="qa-title">Lihat Riwayat</span><span class="qa-desc" id="qa-history-desc">Data yang sudah tersimpan</span></div>
                  <svg class="qa-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
            </div>
            <div class="dash-card dash-card-attention">
              <div class="dash-card-header">
                <h3>Perlu Perhatian</h3>
                <span class="dash-badge dash-badge-warning" id="attention-count-badge" style="display:none">0</span>
              </div>
              <div class="attention-list" id="attention-list">
                <div class="attention-empty">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <p>Semua parameter dalam batas normal</p>
                  <span>Warning akan muncul jika ada nilai melebihi batas aman</span>
                </div>
              </div>
            </div>
            <div class="dash-card">
              <div class="dash-card-header"><h3>Aktivitas Terbaru</h3></div>
              <div class="activity-list" id="activity-list">
                <div class="activity-empty">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
                  <p>Belum ada aktivitas</p>
                  <span>Data akan muncul setelah input pertama</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── IPAL FORM ──────────────────────────────────────── -->
        ${(isIPALGroup) ? getIPALFormHTML() : ''}

        <!-- ─── AC FORM ────────────────────────────────────────── -->
        ${(isACGroup) ? getACFormHTML() : ''}

        <!-- ─── STATS SECTION (Supervisor only) ───────────────── -->
        ${isSupervisor ? getStatsHTML(currentUser.role) : ''}

        <!-- ─── HISTORY SECTION ───────────────────────────────── -->
        ${getHistoryHTML()}

      </div>
    </main>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   IPAL FORM HTML
════════════════════════════════════════════════════════════════ */
function getIPALFormHTML() {
  return `
  <section id="section-ipal" class="form-section">
    <div class="section-header"><div><h2 class="section-title">Monitoring IPAL</h2><p class="section-sub">Form Input Data Real-Time</p></div></div>
    <form id="form-ipal" novalidate>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-blue"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><div><h3 class="card-title">Informasi Monitoring</h3><p class="card-subtitle">Tanggal, waktu, dan timestamp otomatis</p></div></div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">Tanggal Monitoring</label><input type="date" id="ipal-tanggal" class="form-input" required /><span class="field-error" id="err-ipal-tanggal"></span></div>
          <div class="form-group"><label class="form-label required">Waktu Monitoring</label><input type="time" id="ipal-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ipal-waktu"></span></div>
          <div class="form-group"><label class="form-label">Timestamp Sistem</label><input type="text" id="ipal-timestamp" class="form-input input-readonly" readonly /></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-sky"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M5 12l4-4M5 12l4 4"/></svg></div><div><h3 class="card-title">A. Data Inlet</h3><p class="card-subtitle">Nilai dan debit aliran inlet</p></div></div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">Nilai Flowmeter Inlet</label><input type="number" id="ipal-inlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-inlet-flow"></span></div>
          <div class="form-group"><label class="form-label required">Debit Aliran Inlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-inlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-inlet-debit"></span></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-teal"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M19 12l-4 4M19 12l-4-4"/></svg></div><div><h3 class="card-title">B. Data Outlet</h3><p class="card-subtitle">Nilai dan debit aliran outlet</p></div></div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">Nilai Flowmeter Outlet</label><input type="number" id="ipal-outlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-outlet-flow"></span></div>
          <div class="form-group"><label class="form-label required">Debit Aliran Outlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-outlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-outlet-debit"></span></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-indigo"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg></div><div><h3 class="card-title">C. Data RAS</h3><p class="card-subtitle">Return Activated Sludge</p></div></div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">Nilai Flowmeter RAS</label><input type="number" id="ipal-ras-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-ras-flow"></span></div>
          <div class="form-group"><label class="form-label required">Debit Aliran RAS (m³)</label><div class="input-wrapper"><input type="number" id="ipal-ras-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-ras-debit"></span></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-blue"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg></div><div><h3 class="card-title">D. Data Recycle</h3><p class="card-subtitle">Nilai dan debit aliran recycle</p></div></div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">Nilai Flowmeter Recycle</label><input type="number" id="ipal-rec-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-rec-flow"></span></div>
          <div class="form-group"><label class="form-label required">Debit Aliran Recycle (m³)</label><div class="input-wrapper"><input type="number" id="ipal-rec-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-rec-debit"></span></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-sky"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg></div><div><h3 class="card-title">E. Parameter Air Limbah</h3><p class="card-subtitle">pH, suhu, SVI30 per zona pengolahan</p></div></div>
        <div class="param-section"><div class="param-label">Ekualisasi 2</div>
          <div class="form-grid form-grid-2">
            <div class="form-group"><label class="form-label required">Nilai pH</label><input type="number" id="ipal-eq2-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-eq2-ph"></span></div>
            <div class="form-group"><label class="form-label required">Suhu (°C)</label><div class="input-wrapper"><input type="number" id="ipal-eq2-suhu" class="form-input" placeholder="30.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-eq2-suhu"></span></div>
          </div>
        </div>
        <div class="param-section"><div class="param-label">Anaerob</div>
          <div class="form-grid form-grid-2">
            <div class="form-group"><label class="form-label required">Nilai pH</label><input type="number" id="ipal-an-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-an-ph"></span></div>
            <div class="form-group"><label class="form-label required">Suhu (°C)</label><div class="input-wrapper"><input type="number" id="ipal-an-suhu" class="form-input" placeholder="30.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-an-suhu"></span></div>
          </div>
        </div>
        <div class="param-section"><div class="param-label">Aerasi 1</div>
          <div class="form-grid form-grid-2">
            <div class="form-group"><label class="form-label required">Nilai pH</label><input type="number" id="ipal-aer1-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-aer1-ph"></span></div>
            <div class="form-group"><label class="form-label required">SVI30</label><div class="input-wrapper"><input type="number" id="ipal-aer1-svi" class="form-input" placeholder="0" step="0.1" min="0" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer1-svi"></span></div>
          </div>
        </div>
        <div class="param-section"><div class="param-label">Aerasi 2</div>
          <div class="form-grid form-grid-2">
            <div class="form-group"><label class="form-label required">Nilai pH</label><input type="number" id="ipal-aer2-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-aer2-ph"></span></div>
            <div class="form-group"><label class="form-label required">SVI30</label><div class="input-wrapper"><input type="number" id="ipal-aer2-svi" class="form-input" placeholder="0" step="0.1" min="0" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer2-svi"></span></div>
          </div>
        </div>
        <div class="param-section"><div class="param-label">Aerasi 4</div>
          <div class="form-grid form-grid-2">
            <div class="form-group"><label class="form-label required">Nilai pH</label><input type="number" id="ipal-aer4-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-aer4-ph"></span></div>
            <div class="form-group"><label class="form-label required">SVI30</label><div class="input-wrapper"><input type="number" id="ipal-aer4-svi" class="form-input" placeholder="0" step="0.1" min="0" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer4-svi"></span></div>
          </div>
        </div>
        <div class="param-section"><div class="param-label">Outlet</div>
          <div class="form-grid form-grid-2">
            <div class="form-group"><label class="form-label required">Nilai pH Outlet</label><input type="number" id="ipal-out-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-out-ph"></span></div>
            <div class="form-group"><label class="form-label required">Suhu Outlet (°C)</label><div class="input-wrapper"><input type="number" id="ipal-out-suhu" class="form-input" placeholder="30.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-out-suhu"></span></div>
          </div>
        </div>
        <div class="param-section param-section-last"><div class="param-label">Keterangan & Upload SVI30</div>
          <div class="form-group" style="margin-bottom:12px">
            <label class="form-label">Keterangan Tambahan <span class="label-optional">(opsional)</span></label>
            <textarea id="ipal-keterangan" class="form-textarea" rows="3" placeholder="Contoh: pipa aerasi rusak, blower bocor, indikator error, dll..."></textarea>
          </div>
          <div class="form-group">
            <label class="form-label required">Upload Foto SVI 30</label>
            <div class="upload-area" id="ipal-svi-upload-area">
              <input type="file" id="ipal-foto-svi" accept="image/*" class="upload-input" required />
              <div class="upload-placeholder"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><p>Klik atau seret foto SVI 30</p><span>PNG, JPG — Maks. 5MB · Akan disimpan ke Google Drive</span></div>
              <div class="upload-preview" id="ipal-svi-preview" style="display:none"><img id="ipal-svi-img" src="" alt="Preview SVI" /><button type="button" class="upload-remove" id="ipal-svi-remove">✕ Hapus</button></div>
            </div>
            <span class="field-error" id="err-ipal-foto-svi"></span>
          </div>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" id="ipal-reset-btn">Reset Form</button>
        <button type="submit" class="btn-primary" id="ipal-submit-btn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
          <span class="btn-text">Kirim Data Monitoring</span>
          <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
        </button>
      </div>
    </form>
  </section>`;
}

/* ════════════════════════════════════════════════════════════════
   AC FORM HTML
════════════════════════════════════════════════════════════════ */
function getACFormHTML() {
  return `
  <section id="section-ac" class="form-section">
    <div class="section-header"><div><h2 class="section-title">Maintenance AC</h2><p class="section-sub">Laporan Perbaikan Unit AC</p></div></div>
    <form id="form-ac" novalidate>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-blue"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><div><h3 class="card-title">Informasi Maintenance</h3><p class="card-subtitle">Tanggal dan waktu laporan</p></div></div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">Tanggal</label><input type="date" id="ac-tanggal" class="form-input" required /><span class="field-error" id="err-ac-tanggal"></span></div>
          <div class="form-group"><label class="form-label required">Waktu</label><input type="time" id="ac-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ac-waktu"></span></div>
          <div class="form-group"><label class="form-label">Timestamp</label><input type="text" id="ac-timestamp" class="form-input input-readonly" readonly /></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-sky"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg></div><div><h3 class="card-title">Data Unit AC</h3><p class="card-subtitle">Pilih unit dan jenis gangguan</p></div></div>
        <div class="form-grid form-grid-2">
          <div class="form-group">
            <label class="form-label required">Unit AC</label>
            <!-- Searchable custom dropdown -->
            <div class="ac-search-wrapper" id="ac-search-wrapper">
              <div class="ac-search-display" id="ac-search-display" tabindex="0">
                <input type="text" id="ac-search-input" class="ac-search-input" placeholder="Cari atau pilih unit AC..." autocomplete="off" />
                <svg class="select-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
              </div>
              <div class="ac-dropdown" id="ac-dropdown">
                <div class="ac-dropdown-list" id="ac-dropdown-list"></div>
              </div>
              <input type="hidden" id="ac-unit" name="ac-unit" required />
            </div>
            <span class="field-error" id="err-ac-unit"></span>
          </div>
          <div class="form-group"><label class="form-label required">Jenis Gangguan</label><div class="select-wrapper"><select id="ac-gangguan" class="form-select" required><option value="">— Pilih Gangguan —</option><option>AC tidak dingin / kurang dingin</option><option>AC mengeluarkan air / bocor</option><option>AC tidak mau hidup / mati total</option><option>AC berisik / mengeluarkan suara aneh</option><option>Remote AC tidak berfungsi</option><option>AC mengeluarkan bau tidak sedap</option><option>AC sering trip / mati sendiri</option><option>Lampu indikator berkedip atau error code</option><option>Lainnya</option></select><svg class="select-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg></div><span class="field-error" id="err-ac-gangguan"></span></div>
          <div class="form-group"><label class="form-label required">Waktu Mulai Kerusakan</label><input type="time" id="ac-waktu-rusak" class="form-input" step="1" required /><span class="field-error" id="err-ac-waktu-rusak"></span></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-indigo"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div><div><h3 class="card-title">Dokumentasi Kerusakan</h3><p class="card-subtitle">Foto dan deskripsi kondisi kerusakan</p></div></div>
        <div class="form-grid form-grid-1">
          <div class="form-group"><label class="form-label required">Upload Dokumentasi Kerusakan</label>
            <div class="upload-area" id="ac-rusak-upload-area">
              <input type="file" id="ac-foto-rusak" accept="image/*" class="upload-input" required />
              <div class="upload-placeholder"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><p>Klik atau seret foto kondisi kerusakan</p><span>PNG, JPG — Maks. 5MB · Akan disimpan ke Google Drive</span></div>
              <div class="upload-preview" id="ac-rusak-preview" style="display:none"><img id="ac-rusak-img" src="" alt="Preview Kerusakan" /><button type="button" class="upload-remove" id="ac-rusak-remove">✕ Hapus</button></div>
            </div>
            <span class="field-error" id="err-ac-foto-rusak"></span>
          </div>
          <div class="form-group"><label class="form-label required">Deskripsi Penyebab / Gejala Kerusakan</label><textarea id="ac-deskripsi-rusak" class="form-textarea" rows="3" placeholder="Jelaskan gejala dan penyebab kerusakan secara detail..." required></textarea><span class="field-error" id="err-ac-deskripsi-rusak"></span></div>
        </div>
      </div>
      <div class="form-card glass-card">
        <div class="card-header"><div class="card-icon card-icon-sky"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg></div><div><h3 class="card-title">Tindakan Perbaikan</h3><p class="card-subtitle">Langkah dan hasil perbaikan</p></div></div>
        <div class="form-grid form-grid-1">
          <div class="form-group"><label class="form-label required">Tindakan Perbaikan</label><div class="select-wrapper"><select id="ac-tindakan" class="form-select" required><option value="">— Pilih Tindakan Perbaikan —</option><option>Pengisian Freon dan Pembersihan Evaporator</option><option>Pembersihan Saluran Drainase AC</option><option>Perbaikan Sistem Kelistrikan atau Penggantian Fuse</option><option>Pengencangan Baut dan Pemeriksaan Kipas Blower</option><option>Penggantian Baterai atau Remote AC</option><option>Pencucian AC dan Pembersihan Filter Udara</option><option>Reset Sistem dan Pemeriksaan Kode Error</option><option>Perbaikan Korsleting atau Pemeriksaan Kompresor</option><option>Lainnya</option></select><svg class="select-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg></div><span class="field-error" id="err-ac-tindakan"></span></div>
          <div class="form-group"><label class="form-label required">Deskripsi Perbaikan</label><textarea id="ac-deskripsi-perbaikan" class="form-textarea" rows="3" placeholder="Jelaskan langkah-langkah perbaikan yang dilakukan..." required></textarea><span class="field-error" id="err-ac-deskripsi-perbaikan"></span></div>
          <div class="form-group"><label class="form-label required">Upload Dokumentasi Setelah Perbaikan</label>
            <div class="upload-area" id="ac-fix-upload-area">
              <input type="file" id="ac-foto-fix" accept="image/*" class="upload-input" required />
              <div class="upload-placeholder"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><p>Klik atau seret foto kondisi setelah perbaikan</p><span>PNG, JPG — Maks. 5MB · Akan disimpan ke Google Drive</span></div>
              <div class="upload-preview" id="ac-fix-preview" style="display:none"><img id="ac-fix-img" src="" alt="Preview Setelah Perbaikan" /><button type="button" class="upload-remove" id="ac-fix-remove">✕ Hapus</button></div>
            </div>
            <span class="field-error" id="err-ac-foto-fix"></span>
          </div>
          <div class="form-group"><label class="form-label required">Apakah gangguan kembali terjadi setelah 15 menit pengamatan?</label>
            <div class="radio-group">
              <label class="radio-card"><input type="radio" name="ac-kambuh" value="Ya" /><span class="radio-box"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span class="radio-label">Ya, gangguan kembali</span></label>
              <label class="radio-card"><input type="radio" name="ac-kambuh" value="Tidak" /><span class="radio-box"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span class="radio-label">Tidak, perbaikan berhasil</span></label>
            </div>
            <span class="field-error" id="err-ac-kambuh"></span>
          </div>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" id="ac-reset-btn">Reset Form</button>
        <button type="submit" class="btn-primary" id="ac-submit-btn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
          <span class="btn-text">Kirim Laporan Maintenance</span>
          <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
        </button>
      </div>
    </form>
  </section>`;
}

/* ════════════════════════════════════════════════════════════════
   STATS / SUPERVISOR DASHBOARD HTML
════════════════════════════════════════════════════════════════ */
function getStatsHTML(role) {
  const isIPAL = role === 'supervisor-ipal';
  return `
  <section id="section-stats" class="form-section">
    <div class="section-header"><div><h2 class="section-title">Statistik & Grafik</h2><p class="section-sub">${isIPAL ? 'Analitik data Monitoring IPAL' : 'Analitik data Maintenance AC'}</p></div>
      <button class="btn-secondary" id="stats-refresh-btn" style="font-size:0.78rem;padding:7px 14px;">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
        Refresh Data
      </button>
    </div>

    <!-- Parameter Stats Cards -->
    <div class="sup-stats-grid" id="sup-stats-grid">
      <div class="sup-stat-card" id="scard-loading">
        <div class="sup-stat-loading">
          <span class="spinner-blue"></span>
          <p>Memuat statistik dari spreadsheet...</p>
        </div>
      </div>
    </div>

    <!-- Chart area -->
    <div class="form-card glass-card" style="margin-top:16px;">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></div>
        <div><h3 class="card-title">Grafik Tren Parameter</h3><p class="card-subtitle">10 entri terakhir dari spreadsheet</p></div>
        <div style="margin-left:auto">
          <select id="chart-param-select" class="form-select" style="width:auto;padding:6px 28px 6px 10px;font-size:0.78rem;">
            ${isIPAL
              ? `<option value="ph_eq2">pH Ekualisasi 2</option><option value="ph_aer1">pH Aerasi 1</option><option value="ph_aer2">pH Aerasi 2</option><option value="ph_aer4">pH Aerasi 4</option><option value="svi_aer1">SVI30 Aerasi 1</option><option value="debit_inlet">Debit Inlet</option>`
              : `<option value="gangguan">Jenis Gangguan</option><option value="tindakan">Tindakan Perbaikan</option><option value="kambuh">Gangguan Berulang</option>`
            }
          </select>
        </div>
      </div>
      <div id="chart-container" style="padding:4px 0 0">
        <canvas id="trend-chart" height="220" style="width:100%;display:block"></canvas>
        <p id="chart-no-data" style="text-align:center;color:var(--text-tertiary);font-size:0.78rem;padding:40px 0;display:none">Data belum tersedia. Klik Refresh Data untuk memuat dari spreadsheet.</p>
      </div>
    </div>
  </section>`;
}

/* ════════════════════════════════════════════════════════════════
   HISTORY SECTION HTML
════════════════════════════════════════════════════════════════ */
function getHistoryHTML() {
  return `
  <section id="section-history" class="form-section">
    <div class="section-header">
      <div><h2 class="section-title">Riwayat Data</h2><p class="section-sub">Data tersimpan dari Google Spreadsheet</p></div>
      <button class="btn-secondary" id="history-refresh-btn" style="font-size:0.78rem;padding:7px 14px;">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
        Refresh
      </button>
    </div>

    <div class="form-card glass-card" style="margin-bottom:14px">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <div class="input-wrapper" style="flex:1;min-width:200px">
          <span class="input-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
          <input type="text" id="history-search" class="form-input" placeholder="Cari berdasarkan nama, unit, parameter..." style="padding-left:36px" />
        </div>
        <select id="history-filter-date" class="form-select" style="width:auto;min-width:140px;padding:10px 30px 10px 12px">
          <option value="">Semua Tanggal</option>
          <option value="today">Hari Ini</option>
          <option value="week">7 Hari Terakhir</option>
          <option value="month">30 Hari Terakhir</option>
        </select>
        <div class="history-count-badge" id="history-count-badge">— entri</div>
      </div>
    </div>

    <div id="history-loading" class="history-loading-state">
      <span class="spinner-blue"></span>
      <p>Memuat data dari Google Spreadsheet...</p>
    </div>
    <div id="history-error" class="history-error-state" style="display:none">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <p id="history-error-msg">Gagal memuat data. Pastikan GAS URL sudah dikonfigurasi.</p>
      <button class="btn-secondary" onclick="loadHistory()" style="margin-top:8px;font-size:0.78rem;padding:7px 14px;">Coba Lagi</button>
    </div>
    <div id="history-empty" class="history-empty-state" style="display:none">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
      <p>Belum ada data tersimpan</p>
      <span>Data akan muncul setelah pengiriman pertama berhasil</span>
    </div>

    <div id="history-list" style="display:none;display:flex;flex-direction:column;gap:10px"></div>

    <div id="history-pagination" style="display:none;margin-top:16px;display:flex;align-items:center;justify-content:center;gap:8px">
      <button class="btn-secondary" id="hist-prev-btn" style="padding:7px 14px;font-size:0.78rem">← Sebelumnya</button>
      <span id="hist-page-info" style="font-size:0.78rem;color:var(--text-secondary)">Halaman 1</span>
      <button class="btn-secondary" id="hist-next-btn" style="padding:7px 14px;font-size:0.78rem">Berikutnya →</button>
    </div>
  </section>`;
}

/* ════════════════════════════════════════════════════════════════
   BUILD & DESTROY APP SHELL
════════════════════════════════════════════════════════════════ */
function buildAppShell() {
  const root = $('app-root');
  if (!root) return;
  root.innerHTML = getAppShellHTML();
  $('page-login')?.style && ($('page-login').style.display = 'none');
  $('page-login')?.classList.remove('active');
  setTheme(html.getAttribute('data-theme') || 'light');
  attachAppEventListeners();
}

function destroyAppShell() {
  if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
  const root = $('app-root');
  if (root) root.innerHTML = '';
  const lp = $('page-login');
  if (lp) { lp.style.display = ''; lp.classList.add('active'); }
  const ni = $('nik'), pi = $('password');
  if (ni) ni.value = ''; if (pi) pi.value = '';
  const le = $('login-error'); if (le) le.textContent = '';
  historyCache = []; historyLoaded = false;
}

/* ════════════════════════════════════════════════════════════════
   SEARCHABLE AC DROPDOWN
════════════════════════════════════════════════════════════════ */
let acDropdownOpen = false;

function initACSearchDropdown() {
  const wrapper  = $('ac-search-wrapper');
  const input    = $('ac-search-input');
  const listEl   = $('ac-dropdown-list');
  const dropdown = $('ac-dropdown');
  const hidden   = $('ac-unit');
  if (!wrapper || !input || !listEl) return;

  function renderList(filter = '') {
    const q = filter.toLowerCase();
    const filtered = AC_UNITS_FULL.filter(u => u.toLowerCase().includes(q));
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="ac-dropdown-empty">Tidak ditemukan</div>`;
      return;
    }
    listEl.innerHTML = filtered.map(u =>
      `<div class="ac-dropdown-item${hidden.value===u?' selected':''}" data-value="${u}">${highlightMatch(u, q)}</div>`
    ).join('');
    listEl.querySelectorAll('.ac-dropdown-item').forEach(item => {
      item.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectACUnit(item.dataset.value);
      });
    });
  }

  function highlightMatch(text, q) {
    if (!q) return text;
    const i = text.toLowerCase().indexOf(q);
    if (i < 0) return text;
    return text.slice(0, i) + `<mark style="background:var(--accent-mid);color:var(--accent);border-radius:2px;padding:0 1px">${text.slice(i, i + q.length)}</mark>` + text.slice(i + q.length);
  }

  function selectACUnit(val) {
    hidden.value = val;
    input.value = val;
    input.placeholder = val;
    closeDropdown();
    clearFieldError('err-ac-unit');
    hidden.classList.remove('has-error');
  }

  function openDropdown() {
    dropdown.classList.add('open');
    acDropdownOpen = true;
    renderList(input.value);
    // Scroll selected into view
    setTimeout(() => {
      const sel = listEl.querySelector('.selected');
      if (sel) sel.scrollIntoView({ block: 'nearest' });
    }, 50);
  }

  function closeDropdown() {
    dropdown.classList.remove('open');
    acDropdownOpen = false;
  }

  input.addEventListener('focus', openDropdown);
  input.addEventListener('input', () => renderList(input.value));
  input.addEventListener('blur', () => setTimeout(closeDropdown, 150));

  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) closeDropdown();
  });

  // Initial render
  renderList();
}

function resetACDropdown() {
  const input  = $('ac-search-input');
  const hidden = $('ac-unit');
  if (input)  { input.value = ''; input.placeholder = 'Cari atau pilih unit AC...'; }
  if (hidden) hidden.value = '';
}

/* ════════════════════════════════════════════════════════════════
   UPLOAD PREVIEWS
════════════════════════════════════════════════════════════════ */
function initUpload(inputId, previewId, imgId, removeId, areaId) {
  const input = $(inputId), preview = $(previewId), img = $(imgId), remove = $(removeId), area = $(areaId);
  if (!input) return;
  const placeholder = area?.querySelector('.upload-placeholder');
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showNotification('error', 'File Terlalu Besar', 'Ukuran file maksimal 5MB.'); input.value = ''; return; }
    img.src = URL.createObjectURL(file);
    if (placeholder) placeholder.style.display = 'none';
    preview.style.display = 'flex';
  });
  remove?.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    input.value = ''; img.src = '';
    preview.style.display = 'none';
    if (placeholder) placeholder.style.display = 'flex';
  });
}

/* ════════════════════════════════════════════════════════════════
   FILE → BASE64
════════════════════════════════════════════════════════════════ */
async function fileToBase64(file) {
  if (!file) return '';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

/* ════════════════════════════════════════════════════════════════
   GAS SUBMIT (JSON POST with base64 for photos)
   GAS will upload to Drive and return the Drive link
════════════════════════════════════════════════════════════════ */
async function submitToGAS(url, payload) {
  const isDemo = !url || url.includes('YOUR_');
  if (isDemo) {
    console.log('[DEMO MODE] Payload:', payload);
    await delay(1400);
    return { status: 'ok', mode: 'demo', driveLinks: {} };
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  return data;
}

/* ── GAS GET (for history & stats) ──────────────────────────── */
async function fetchFromGAS(url, params = {}) {
  const isDemo = !url || url.includes('YOUR_');
  if (isDemo) {
    await delay(800);
    return { status: 'ok', mode: 'demo', data: [] };
  }
  const qs = new URLSearchParams({ action: 'getHistory', ...params }).toString();
  const response = await fetch(`${url}?${qs}`);
  return await response.json();
}

/* ════════════════════════════════════════════════════════════════
   VALIDATION
════════════════════════════════════════════════════════════════ */
function validateField(el, errId, msg)  { if (!el||!el.value.trim()) { showFieldError(errId,msg); el?.classList.add('has-error'); return false; } clearFieldError(errId); el.classList.remove('has-error'); return true; }
function validateSelect(el, errId, msg) { if (!el||!el.value)        { showFieldError(errId,msg); el?.classList.add('has-error'); return false; } clearFieldError(errId); el.classList.remove('has-error'); return true; }
function validateFile(el, errId, msg)   { if (!el||!el.files||!el.files[0]) { showFieldError(errId,msg); return false; } clearFieldError(errId); return true; }
function validateRadio(name,errId,msg)  { const c=document.querySelector(`input[name="${name}"]:checked`); if(!c){showFieldError(errId,msg);return false;} clearFieldError(errId); return true; }
function showFieldError(id,msg)  { const e=$(id); if(e) e.textContent=msg; }
function clearFieldError(id)     { const e=$(id); if(e) e.textContent=''; }
function scrollToFirstError()    { document.querySelector('.has-error,.field-error:not(:empty)')?.scrollIntoView({behavior:'smooth',block:'center'}); }
function clearAllErrors(formId)  { const f=$(formId); f?.querySelectorAll('.field-error').forEach(e=>e.textContent=''); f?.querySelectorAll('.has-error').forEach(e=>e.classList.remove('has-error')); }

/* ════════════════════════════════════════════════════════════════
   NOTIFICATION
════════════════════════════════════════════════════════════════ */
let notifTimeout = null;
function showNotification(type, title, desc) {
  const notif=$('notification'); if(!notif) return;
  $('notif-title').textContent=title; $('notif-desc').textContent=desc;
  const iconS=$('notif-icon-success'),iconE=$('notif-icon-error');
  if(type==='success'){notif.classList.remove('error');if(iconS)iconS.style.display='block';if(iconE)iconE.style.display='none';}
  else{notif.classList.add('error');if(iconS)iconS.style.display='none';if(iconE)iconE.style.display='block';}
  notif.classList.add('show');
  if(notifTimeout) clearTimeout(notifTimeout);
  notifTimeout=setTimeout(hideNotification,5000);
}
function hideNotification(){$('notification')?.classList.remove('show');}

/* ════════════════════════════════════════════════════════════════
   UTILITIES
════════════════════════════════════════════════════════════════ */
function delay(ms) { return new Promise(r=>setTimeout(r,ms)); }
function setButtonLoading(btn, loading) {
  if(!btn) return;
  const text=btn.querySelector('.btn-text'),loader=btn.querySelector('.btn-loader');
  btn.disabled=loading;
  if(text)  text.style.display  =loading?'none':'inline';
  if(loader)loader.style.display=loading?'inline-flex':'none';
}
function scrollToTop(){$('main-content')?.scrollTo({top:0,behavior:'smooth'});window.scrollTo({top:0,behavior:'smooth'});}

/* ════════════════════════════════════════════════════════════════
   AUTO TIMESTAMPS
════════════════════════════════════════════════════════════════ */
function setAutoTimestamps() {
  const today=getTodayDate(), time=getCurrentTime(), ts=getNowTimestamp();
  [['ipal-tanggal',today],['ipal-waktu',time],['ipal-timestamp',ts],
   ['ac-tanggal',today],  ['ac-waktu',time],  ['ac-timestamp',ts]].forEach(([id,val])=>{
    const el=$(id); if(el&&!el.value) el.value=val; if(el&&el.readOnly) el.value=val;
  });
}

/* ════════════════════════════════════════════════════════════════
   STATS DISPLAY
════════════════════════════════════════════════════════════════ */
function updateStatsDisplay() {
  if($('stat-total'))     $('stat-total').textContent     = sessionStats.total;
  if($('stat-attention')) $('stat-attention').textContent = sessionStats.attention||0;
}

function updateHistoryCount(n) {
  const el=$('stat-history');
  if(el) el.textContent = n != null ? n : '—';
}

/* ════════════════════════════════════════════════════════════════
   ACTIVITY LOG
════════════════════════════════════════════════════════════════ */
function addActivity(title, time) {
  activityLog.unshift({title,time});
  if(activityLog.length>8) activityLog.pop();
  renderActivity();
}
function renderActivity() {
  const list=$('activity-list'); if(!list) return;
  if(activityLog.length===0){
    list.innerHTML=`<div class="activity-empty"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg><p>Belum ada aktivitas</p><span>Data akan muncul setelah input pertama</span></div>`;
    return;
  }
  list.innerHTML=activityLog.map(a=>`<div class="activity-item"><div class="activity-dot"></div><div class="activity-content"><div class="activity-title">${a.title}</div><div class="activity-time">${a.time}</div></div></div>`).join('');
}

/* ════════════════════════════════════════════════════════════════
   ATTENTION LOG
════════════════════════════════════════════════════════════════ */
function checkAndResetAttentionDaily() {
  const today=getTodayDate();
  if(attentionDate&&attentionDate!==today){
    attentionLog=[];attentionDate=today;sessionStats.attention=0;updateStatsDisplay();renderAttention();
  }
}
function addAttentionWarnings(exceeded) {
  checkAndResetAttentionDaily();
  const ts=new Date().toLocaleTimeString('id-ID');
  exceeded.forEach(item=>{attentionLog.unshift({label:item.label,value:item.value,unit:item.unit,max:item.max,time:ts});});
  if(attentionLog.length>30) attentionLog=attentionLog.slice(0,30);
  renderAttention();
  const badge=$('attention-count-badge');
  if(badge){badge.textContent=attentionLog.length;badge.style.display='inline-flex';}
}
function renderAttention() {
  const list=$('attention-list'); if(!list) return;
  checkAndResetAttentionDaily();
  if(attentionLog.length===0){
    list.innerHTML=`<div class="attention-empty"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><p>Semua parameter dalam batas normal</p><span>Warning akan muncul jika ada nilai melebihi batas aman</span></div>`;
    const badge=$('attention-count-badge'); if(badge) badge.style.display='none'; return;
  }
  const badge=$('attention-count-badge'); if(badge){badge.textContent=attentionLog.length;badge.style.display='inline-flex';}
  list.innerHTML=attentionLog.map(a=>`
    <div class="attention-item">
      <div class="attention-item-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      <div class="attention-item-body"><div class="attention-item-label">${a.label}</div><div class="attention-item-detail"><span class="attention-val">${a.value}${a.unit}</span><span class="attention-sep">·</span><span class="attention-limit">Batas: ${a.max}${a.unit}</span></div></div>
      <div class="attention-item-time">${a.time}</div>
    </div>`).join('');
}

/* ════════════════════════════════════════════════════════════════
   HISTORY — LOAD FROM GAS
════════════════════════════════════════════════════════════════ */
let historyPage = 1;
const HISTORY_PER_PAGE = 15;
let historyFiltered = [];

async function loadHistory() {
  const loadingEl  = $('history-loading');
  const errorEl    = $('history-error');
  const emptyEl    = $('history-empty');
  const listEl     = $('history-list');
  const paginEl    = $('history-pagination');

  if(loadingEl)  loadingEl.style.display='flex';
  if(errorEl)    errorEl.style.display='none';
  if(emptyEl)    emptyEl.style.display='none';
  if(listEl)     listEl.style.display='none';
  if(paginEl)    paginEl.style.display='none';

  const gasUrl = currentRole?.gasUrl ? currentRole.gasUrl() : '';
  const isDemo = !gasUrl || gasUrl.includes('YOUR_');

  try {
    let data = [];
    if (isDemo) {
      await delay(800);
      // Demo: generate fake history rows so UI can be previewed
      data = generateDemoHistory();
    } else {
      const result = await fetchFromGAS(gasUrl, { action: 'getHistory' });
      if (result.status === 'ok') data = result.data || [];
      else throw new Error(result.message || 'Respons GAS tidak valid.');
    }

    historyCache = data;
    historyLoaded = true;
    updateHistoryCount(data.length);

    if(loadingEl) loadingEl.style.display='none';

    if(data.length === 0) { if(emptyEl) emptyEl.style.display='flex'; return; }

    historyPage = 1;
    applyHistoryFilters();

  } catch(err) {
    if(loadingEl) loadingEl.style.display='none';
    if(errorEl) {
      errorEl.style.display='flex';
      const msg=$('history-error-msg');
      if(msg) msg.textContent = isDemo
        ? 'Mode demo: Konfigurasi GAS_URL_IPAL / GAS_URL_AC di script.js untuk data real.'
        : `Gagal memuat: ${err.message}`;
    }
  }
}

function generateDemoHistory() {
  const isIPAL = ['ipal','supervisor-ipal'].includes(currentUser?.role);
  const rows = [];
  for (let i = 0; i < 20; i++) {
    const d = new Date(Date.now() - i * 3600000 * 8);
    const dateStr = d.toLocaleDateString('id-ID');
    const timeStr = d.toLocaleTimeString('id-ID');
    if (isIPAL) {
      rows.push({
        timestamp: `${dateStr} ${timeStr}`,
        namaTeknisi: ['Saepul','Darto'][i%2],
        formType: 'IPAL',
        tanggal: dateStr, waktu: timeStr,
        inletDebit: (80+Math.random()*40).toFixed(2),
        eq2Ph: (6.5+Math.random()*1.5).toFixed(1),
        eq2Suhu: (28+Math.random()*5).toFixed(1),
        aer1Ph: (6.8+Math.random()*0.8).toFixed(1),
        aer1Svi: (30+Math.random()*30).toFixed(0),
        keterangan: i%3===0?'Normal':'',
        fotoSviLink: '',
      });
    } else {
      const gangguan = ['AC tidak dingin','AC bocor','AC mati total','AC berisik'][i%4];
      rows.push({
        timestamp: `${dateStr} ${timeStr}`,
        namaTeknisi: ['Nasikin','Herlina'][i%2],
        formType: 'AC',
        tanggal: dateStr, waktu: timeStr,
        unitAC: `AC ${(i%126)+1}`,
        jenisGangguan: gangguan,
        tindakanPerbaikan: 'Pengisian Freon dan Pembersihan Evaporator',
        gangguanKambuh: i%4===0 ? 'Ya' : 'Tidak',
        fotoRusakLink: '', fotoFixLink: '',
      });
    }
  }
  return rows;
}

function applyHistoryFilters() {
  const searchVal = ($('history-search')?.value || '').toLowerCase();
  const dateFilter = $('history-filter-date')?.value || '';

  let filtered = [...historyCache];

  // Search filter
  if (searchVal) {
    filtered = filtered.filter(row => {
      const searchable = Object.values(row).join(' ').toLowerCase();
      return searchable.includes(searchVal);
    });
  }

  // Date filter
  if (dateFilter) {
    const now = new Date();
    filtered = filtered.filter(row => {
      const rowDate = new Date(row.timestamp || row.tanggal);
      if (isNaN(rowDate)) return true;
      const diffDays = (now - rowDate) / (1000 * 60 * 60 * 24);
      if (dateFilter === 'today')  return diffDays < 1;
      if (dateFilter === 'week')   return diffDays < 7;
      if (dateFilter === 'month')  return diffDays < 30;
      return true;
    });
  }

  historyFiltered = filtered;
  renderHistoryPage(1);

  // Update badge
  const badge = $('history-count-badge');
  if (badge) badge.textContent = `${filtered.length} entri`;
}

function renderHistoryPage(page) {
  historyPage = page;
  const listEl  = $('history-list');
  const paginEl = $('history-pagination');
  const emptyEl = $('history-empty');
  if (!listEl) return;

  if (historyFiltered.length === 0) {
    listEl.style.display = 'none';
    if(paginEl) paginEl.style.display = 'none';
    if(emptyEl) emptyEl.style.display = 'flex';
    return;
  }

  if(emptyEl) emptyEl.style.display = 'none';
  listEl.style.display = 'flex';

  const total = historyFiltered.length;
  const totalPages = Math.ceil(total / HISTORY_PER_PAGE);
  const start = (page - 1) * HISTORY_PER_PAGE;
  const items = historyFiltered.slice(start, start + HISTORY_PER_PAGE);

  listEl.innerHTML = items.map(row => buildHistoryCard(row)).join('');

  // Pagination
  if (totalPages > 1) {
    if(paginEl) paginEl.style.display = 'flex';
    const info = $('hist-page-info');
    if (info) info.textContent = `Halaman ${page} / ${totalPages}`;
    const prev = $('hist-prev-btn'), next = $('hist-next-btn');
    if (prev) prev.disabled = page <= 1;
    if (next) next.disabled = page >= totalPages;
  } else {
    if(paginEl) paginEl.style.display = 'none';
  }
}

function buildHistoryCard(row) {
  const isIPAL = row.formType === 'IPAL';
  const badgeClass = isIPAL ? 'hist-badge-ipal' : 'hist-badge-ac';
  const badgeLabel = isIPAL ? 'Monitoring IPAL' : 'Maintenance AC';

  // Build parameter detail snippet
  let detail = '';
  if (isIPAL) {
    detail = `
      <div class="hist-params">
        ${row.eq2Ph      ? `<span class="hist-param"><span class="hist-param-key">pH Eq2</span>${row.eq2Ph}</span>` : ''}
        ${row.eq2Suhu    ? `<span class="hist-param"><span class="hist-param-key">Suhu Eq2</span>${row.eq2Suhu}°C</span>` : ''}
        ${row.aer1Ph     ? `<span class="hist-param"><span class="hist-param-key">pH Aer1</span>${row.aer1Ph}</span>` : ''}
        ${row.aer1Svi    ? `<span class="hist-param"><span class="hist-param-key">SVI30 Aer1</span>${row.aer1Svi} mL/g</span>` : ''}
        ${row.inletDebit ? `<span class="hist-param"><span class="hist-param-key">Debit Inlet</span>${row.inletDebit} m³</span>` : ''}
        ${row.keterangan ? `<span class="hist-param hist-param-note"><span class="hist-param-key">Ket.</span>${row.keterangan}</span>` : ''}
      </div>`;
    if (row.fotoSviLink) {
      detail += `<div class="hist-attachment"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><a href="${row.fotoSviLink}" target="_blank" rel="noopener" class="hist-link">Foto SVI30 →</a></div>`;
    }
  } else {
    const kambuhBadge = row.gangguanKambuh === 'Ya'
      ? `<span class="hist-kambuh-ya">⚠ Gangguan Berulang</span>`
      : `<span class="hist-kambuh-tidak">✓ Teratasi</span>`;
    detail = `
      <div class="hist-params">
        ${row.unitAC          ? `<span class="hist-param hist-param-wide"><span class="hist-param-key">Unit</span>${row.unitAC}</span>` : ''}
        ${row.jenisGangguan   ? `<span class="hist-param hist-param-wide"><span class="hist-param-key">Gangguan</span>${row.jenisGangguan}</span>` : ''}
        ${row.tindakanPerbaikan? `<span class="hist-param hist-param-wide"><span class="hist-param-key">Tindakan</span>${row.tindakanPerbaikan}</span>` : ''}
        <span class="hist-param">${kambuhBadge}</span>
      </div>`;
    const links = [];
    if (row.fotoRusakLink) links.push(`<a href="${row.fotoRusakLink}" target="_blank" rel="noopener" class="hist-link"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> Foto Kerusakan</a>`);
    if (row.fotoFixLink)   links.push(`<a href="${row.fotoFixLink}" target="_blank" rel="noopener" class="hist-link"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> Foto Setelah Perbaikan</a>`);
    if (links.length) detail += `<div class="hist-attachment">${links.join('')}</div>`;
  }

  return `
  <div class="hist-card glass-card">
    <div class="hist-card-header">
      <span class="hist-badge ${badgeClass}">${badgeLabel}</span>
      <span class="hist-meta">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        ${row.timestamp || '—'}
      </span>
      <span class="hist-meta" style="margin-left:4px">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        ${row.namaTeknisi || '—'}
      </span>
    </div>
    ${detail}
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   SUPERVISOR STATS
════════════════════════════════════════════════════════════════ */
async function loadSupervisorStats() {
  const grid = $('sup-stats-grid');
  if (!grid) return;

  const gasUrl  = currentRole?.gasUrl ? currentRole.gasUrl() : '';
  const isDemo  = !gasUrl || gasUrl.includes('YOUR_');
  const isIPAL  = currentUser?.role === 'supervisor-ipal';

  grid.innerHTML = `<div class="sup-stat-card" id="scard-loading"><div class="sup-stat-loading"><span class="spinner-blue"></span><p>Memuat statistik...</p></div></div>`;

  try {
    let data = [];
    if (isDemo) {
      await delay(900);
      data = generateDemoHistory();
    } else {
      const result = await fetchFromGAS(gasUrl, { action: 'getHistory' });
      if (result.status === 'ok') data = result.data || [];
      else throw new Error(result.message);
    }

    historyCache = data;
    updateHistoryCount(data.length);
    renderSupervisorStatCards(data, isIPAL);
    renderTrendChart(data, isIPAL, $('chart-param-select')?.value);
  } catch(err) {
    grid.innerHTML = `<div class="sup-stat-card"><p style="color:var(--error);font-size:0.8rem">Gagal memuat: ${err.message}</p></div>`;
  }
}

function calcStats(arr) {
  if (!arr.length) return { min: '—', max: '—', avg: '—', count: 0 };
  const nums = arr.map(Number).filter(n => !isNaN(n));
  if (!nums.length) return { min: '—', max: '—', avg: '—', count: 0 };
  const min = Math.min(...nums).toFixed(2);
  const max = Math.max(...nums).toFixed(2);
  const avg = (nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(2);
  return { min, max, avg, count: nums.length };
}

function renderSupervisorStatCards(data, isIPAL) {
  const grid = $('sup-stats-grid');
  if (!grid) return;

  let cards = [];
  if (isIPAL) {
    const params = [
      { key: 'eq2Ph',    label: 'pH Ekualisasi 2',  unit: '' },
      { key: 'eq2Suhu',  label: 'Suhu Ekualisasi 2', unit: '°C' },
      { key: 'aer1Ph',   label: 'pH Aerasi 1',       unit: '' },
      { key: 'aer1Svi',  label: 'SVI30 Aerasi 1',    unit: ' mL/g' },
      { key: 'inletDebit',label: 'Debit Inlet',       unit: ' m³' },
      { key: 'outletDebit',label:'Debit Outlet',      unit: ' m³' },
    ];
    params.forEach(p => {
      const vals = data.map(r => r[p.key]).filter(v => v !== undefined && v !== '');
      const s = calcStats(vals);
      cards.push({ label: p.label, unit: p.unit, ...s });
    });
  } else {
    // AC stats
    const total = data.length;
    const berulang = data.filter(r => r.gangguanKambuh === 'Ya').length;
    const success  = data.filter(r => r.gangguanKambuh === 'Tidak').length;

    // Jenis gangguan count
    const gangguanCount = {};
    data.forEach(r => { if(r.jenisGangguan) gangguanCount[r.jenisGangguan] = (gangguanCount[r.jenisGangguan]||0)+1; });
    const topGangguan = Object.entries(gangguanCount).sort((a,b)=>b[1]-a[1])[0];

    grid.innerHTML = `
      <div class="sup-stat-card"><div class="sup-stat-icon sup-icon-blue"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg></div><div class="sup-stat-body"><span class="sup-stat-label">Total Laporan</span><span class="sup-stat-value">${total}</span><span class="sup-stat-sub">Semua entri</span></div></div>
      <div class="sup-stat-card"><div class="sup-stat-icon sup-icon-green"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div><div class="sup-stat-body"><span class="sup-stat-label">Perbaikan Berhasil</span><span class="sup-stat-value">${success}</span><span class="sup-stat-sub">Gangguan tidak berulang</span></div></div>
      <div class="sup-stat-card sup-stat-warn"><div class="sup-stat-icon sup-icon-orange"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div><div class="sup-stat-body"><span class="sup-stat-label">Gangguan Berulang</span><span class="sup-stat-value">${berulang}</span><span class="sup-stat-sub">Perlu tindak lanjut</span></div></div>
      ${topGangguan ? `<div class="sup-stat-card"><div class="sup-stat-icon sup-icon-sky"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></div><div class="sup-stat-body"><span class="sup-stat-label">Gangguan Terbanyak</span><span class="sup-stat-value" style="font-size:0.9rem;letter-spacing:0">${topGangguan[0]}</span><span class="sup-stat-sub">${topGangguan[1]}x kejadian</span></div></div>` : ''}
    `;
    renderTrendChart(data, isIPAL, $('chart-param-select')?.value);
    return;
  }

  grid.innerHTML = cards.map(c => `
    <div class="sup-stat-card">
      <div class="sup-stat-body">
        <span class="sup-stat-label">${c.label}</span>
        <div class="sup-stat-mmavg">
          <div class="sup-mmavg-item"><span class="sup-mmavg-label">MIN</span><span class="sup-mmavg-val">${c.min}${c.unit}</span></div>
          <div class="sup-mmavg-item"><span class="sup-mmavg-label">MAX</span><span class="sup-mmavg-val">${c.max}${c.unit}</span></div>
          <div class="sup-mmavg-item sup-mmavg-avg"><span class="sup-mmavg-label">AVG</span><span class="sup-mmavg-val">${c.avg}${c.unit}</span></div>
        </div>
        <span class="sup-stat-sub">${c.count} entri teranalisis</span>
      </div>
    </div>`).join('');

  renderTrendChart(data, isIPAL, $('chart-param-select')?.value);
}

/* ════════════════════════════════════════════════════════════════
   MINI CHART (Canvas — no external lib)
════════════════════════════════════════════════════════════════ */
function renderTrendChart(data, isIPAL, paramKey = 'ph_eq2') {
  const canvas = $('trend-chart');
  const noData = $('chart-no-data');
  if (!canvas) return;

  const recent = [...data].slice(-10);
  if (!recent.length) {
    canvas.style.display = 'none';
    if (noData) noData.style.display = 'block';
    return;
  }
  canvas.style.display = 'block';
  if (noData) noData.style.display = 'none';

  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 600;
  const H = 220;
  canvas.width = W; canvas.height = H;

  // Map param keys to data fields
  const paramMap = {
    ph_eq2:     { field:'eq2Ph',      label:'pH Eq2',         unit:'' },
    ph_aer1:    { field:'aer1Ph',     label:'pH Aerasi 1',    unit:'' },
    ph_aer2:    { field:'aer2Ph',     label:'pH Aerasi 2',    unit:'' },
    ph_aer4:    { field:'aer4Ph',     label:'pH Aerasi 4',    unit:'' },
    svi_aer1:   { field:'aer1Svi',    label:'SVI30 Aerasi 1', unit:' mL/g' },
    debit_inlet:{ field:'inletDebit', label:'Debit Inlet',    unit:' m³' },
    gangguan:   { field:'jenisGangguan',label:'Jenis Gangguan',unit:'' },
    tindakan:   { field:'tindakanPerbaikan',label:'Tindakan', unit:'' },
    kambuh:     { field:'gangguanKambuh',label:'Kambuh',      unit:'' },
  };

  const pm = paramMap[paramKey] || paramMap['ph_eq2'];
  const vals = recent.map(r => parseFloat(r[pm.field])).filter(v => !isNaN(v));
  const labels = recent.map((_, i) => `${i + 1}`);

  if (!vals.length) { canvas.style.display='none'; if(noData){noData.style.display='block';} return; }

  const pad = { t:20, r:20, b:36, l:48 };
  const cW = W - pad.l - pad.r;
  const cH = H - pad.t - pad.b;

  const minV = Math.min(...vals) * 0.95;
  const maxV = Math.max(...vals) * 1.05 || minV + 1;
  const range = maxV - minV || 1;

  const isDark = html.getAttribute('data-theme') === 'dark';
  const gridColor  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(59,130,246,0.08)';
  const labelColor = isDark ? 'rgba(255,255,255,0.4)'  : '#9AAABB';
  const lineColor  = '#3B82F6';
  const fillTop    = 'rgba(59,130,246,0.18)';
  const fillBot    = 'rgba(59,130,246,0)';

  ctx.clearRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = gridColor; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (cH * i / 4);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + cW, y); ctx.stroke();
    // Y labels
    const v = maxV - (range * i / 4);
    ctx.fillStyle = labelColor; ctx.font = '10px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'right'; ctx.fillText(v.toFixed(1), pad.l - 6, y + 4);
  }

  const stepX = vals.length > 1 ? cW / (vals.length - 1) : cW;

  const pts = vals.map((v, i) => ({
    x: pad.l + i * stepX,
    y: pad.t + cH - ((v - minV) / range) * cH,
  }));

  // Fill area
  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + cH);
  grad.addColorStop(0, fillTop); grad.addColorStop(1, fillBot);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pad.t + cH);
  pts.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length-1].x, pad.t + cH);
  ctx.closePath(); ctx.fillStyle = grad; ctx.fill();

  // Line
  ctx.beginPath(); ctx.strokeStyle = lineColor; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();

  // Dots
  pts.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI*2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = lineColor; ctx.lineWidth = 2.5; ctx.stroke();
  });

  // X labels
  pts.forEach((p, i) => {
    ctx.fillStyle = labelColor; ctx.font = '10px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(labels[i], p.x, H - 8);
  });

  // Chart title
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.55)' : '#5A6A80';
  ctx.font = '11px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`${pm.label}${pm.unit} — 10 entri terakhir`, pad.l, 13);
}

/* ════════════════════════════════════════════════════════════════
   FORM SUBMIT — IPAL
════════════════════════════════════════════════════════════════ */
async function handleIPALSubmit(e) {
  e.preventDefault();
  const role = currentUser?.role;
  if (role !== 'ipal' && role !== 'supervisor-ipal') {
    showNotification('error','Akses Ditolak','Anda tidak memiliki akses ke form ini.'); return;
  }
  let ok = true;
  ok &= validateField($('ipal-tanggal'),     'err-ipal-tanggal',     'Tanggal wajib diisi.');
  ok &= validateField($('ipal-waktu'),       'err-ipal-waktu',       'Waktu wajib diisi.');
  ok &= validateField($('ipal-inlet-flow'),  'err-ipal-inlet-flow',  'Nilai flowmeter inlet wajib diisi.');
  ok &= validateField($('ipal-inlet-debit'), 'err-ipal-inlet-debit', 'Debit inlet wajib diisi.');
  ok &= validateField($('ipal-outlet-flow'), 'err-ipal-outlet-flow', 'Nilai flowmeter outlet wajib diisi.');
  ok &= validateField($('ipal-outlet-debit'),'err-ipal-outlet-debit','Debit outlet wajib diisi.');
  ok &= validateField($('ipal-ras-flow'),    'err-ipal-ras-flow',    'Nilai flowmeter RAS wajib diisi.');
  ok &= validateField($('ipal-ras-debit'),   'err-ipal-ras-debit',   'Debit RAS wajib diisi.');
  ok &= validateField($('ipal-rec-flow'),    'err-ipal-rec-flow',    'Nilai flowmeter recycle wajib diisi.');
  ok &= validateField($('ipal-rec-debit'),   'err-ipal-rec-debit',   'Debit recycle wajib diisi.');
  ok &= validateField($('ipal-eq2-ph'),      'err-ipal-eq2-ph',      'pH Ekualisasi 2 wajib diisi.');
  ok &= validateField($('ipal-eq2-suhu'),    'err-ipal-eq2-suhu',    'Suhu Ekualisasi 2 wajib diisi.');
  ok &= validateField($('ipal-an-ph'),       'err-ipal-an-ph',       'pH Anaerob wajib diisi.');
  ok &= validateField($('ipal-an-suhu'),     'err-ipal-an-suhu',     'Suhu Anaerob wajib diisi.');
  ok &= validateField($('ipal-aer1-ph'),     'err-ipal-aer1-ph',     'pH Aerasi 1 wajib diisi.');
  ok &= validateField($('ipal-aer1-svi'),    'err-ipal-aer1-svi',    'SVI30 Aerasi 1 wajib diisi.');
  ok &= validateField($('ipal-aer2-ph'),     'err-ipal-aer2-ph',     'pH Aerasi 2 wajib diisi.');
  ok &= validateField($('ipal-aer2-svi'),    'err-ipal-aer2-svi',    'SVI30 Aerasi 2 wajib diisi.');
  ok &= validateField($('ipal-aer4-ph'),     'err-ipal-aer4-ph',     'pH Aerasi 4 wajib diisi.');
  ok &= validateField($('ipal-aer4-svi'),    'err-ipal-aer4-svi',    'SVI30 Aerasi 4 wajib diisi.');
  ok &= validateField($('ipal-out-ph'),      'err-ipal-out-ph',      'pH Outlet wajib diisi.');
  ok &= validateField($('ipal-out-suhu'),    'err-ipal-out-suhu',    'Suhu Outlet wajib diisi.');
  ok &= validateFile($('ipal-foto-svi'),     'err-ipal-foto-svi',    'Foto SVI 30 wajib diunggah.');
  if (!ok) { scrollToFirstError(); return; }

  const submitBtn = $('ipal-submit-btn');
  setButtonLoading(submitBtn, true);

  const sviFile = $('ipal-foto-svi').files[0];
  const sviB64  = await fileToBase64(sviFile);

  const payload = {
    action: 'submitIPAL',
    formType: 'IPAL',
    namaTeknisi: currentUser.nama, nikTeknisi: currentUser.nik,
    tanggal: $('ipal-tanggal').value, waktu: $('ipal-waktu').value,
    timestamp: getNowTimestamp(),
    inletFlow: $('ipal-inlet-flow').value,   inletDebit: $('ipal-inlet-debit').value,
    outletFlow: $('ipal-outlet-flow').value, outletDebit: $('ipal-outlet-debit').value,
    rasFlow: $('ipal-ras-flow').value,       rasDebit: $('ipal-ras-debit').value,
    recycleFlow: $('ipal-rec-flow').value,   recycleDebit: $('ipal-rec-debit').value,
    eq2Ph: $('ipal-eq2-ph').value,    eq2Suhu: $('ipal-eq2-suhu').value,
    anPh: $('ipal-an-ph').value,      anSuhu: $('ipal-an-suhu').value,
    aer1Ph: $('ipal-aer1-ph').value,  aer1Svi: $('ipal-aer1-svi').value,
    aer2Ph: $('ipal-aer2-ph').value,  aer2Svi: $('ipal-aer2-svi').value,
    aer4Ph: $('ipal-aer4-ph').value,  aer4Svi: $('ipal-aer4-svi').value,
    outPh: $('ipal-out-ph').value,    outSuhu: $('ipal-out-suhu').value,
    keterangan: $('ipal-keterangan')?.value?.trim() || '',
    fotoSvi: sviB64,
    namaFotoSvi: sviFile?.name || '',
    mimeTypeSvi: sviFile?.type || '',
  };

  const gasUrl = currentRole.gasUrl();
  try {
    await submitToGAS(gasUrl, payload);
    setButtonLoading(submitBtn, false);
    const isDemo = !gasUrl || gasUrl.includes('YOUR_');
    showNotification('success','Data Berhasil Dikirim!',
      isDemo
        ? 'Demo mode: data di-log ke konsol. Hubungkan GAS untuk simpan ke Drive & Spreadsheet.'
        : 'Data IPAL + foto SVI30 tersimpan ke Google Drive & Spreadsheet.');
    sessionStats.total++; sessionStats.today++;
    updateStatsDisplay();

    // Threshold check
    const thresholds = [
      { label:'pH Ekualisasi 2', value:parseFloat($('ipal-eq2-ph').value), max:7, unit:'' },
      { label:'Suhu Ekualisasi 2', value:parseFloat($('ipal-eq2-suhu').value), max:32.5, unit:'°C' },
      { label:'pH Aerasi 1', value:parseFloat($('ipal-aer1-ph').value), max:7, unit:'' },
      { label:'SVI30 Aerasi 1', value:parseFloat($('ipal-aer1-svi').value), max:50, unit:' mL/g' },
      { label:'pH Aerasi 2', value:parseFloat($('ipal-aer2-ph').value), max:7, unit:'' },
      { label:'SVI30 Aerasi 2', value:parseFloat($('ipal-aer2-svi').value), max:50, unit:' mL/g' },
    ];
    const exceeded = thresholds.filter(t => !isNaN(t.value) && t.value > t.max);
    if (exceeded.length > 0) { sessionStats.attention=(sessionStats.attention||0)+exceeded.length; addAttentionWarnings(exceeded); updateStatsDisplay(); }

    addActivity(`Monitoring IPAL — ${currentUser.nama}`, new Date().toLocaleTimeString('id-ID'));
    $('form-ipal').reset(); setAutoTimestamps();
    const p=$('ipal-svi-preview'), ph=document.querySelector('#ipal-svi-upload-area .upload-placeholder');
    if(p) p.style.display='none'; if(ph) ph.style.display='flex';
    scrollToTop();
  } catch(err) {
    setButtonLoading(submitBtn, false);
    showNotification('error','Gagal Mengirim Data', err.message||'Periksa koneksi.');
  }
}

/* ════════════════════════════════════════════════════════════════
   FORM SUBMIT — AC
════════════════════════════════════════════════════════════════ */
async function handleACSubmit(e) {
  e.preventDefault();
  const role = currentUser?.role;
  if (role !== 'ac' && role !== 'supervisor-ac') {
    showNotification('error','Akses Ditolak','Anda tidak memiliki akses ke form ini.'); return;
  }
  let ok = true;
  ok &= validateField($('ac-tanggal'),    'err-ac-tanggal',    'Tanggal wajib diisi.');
  ok &= validateField($('ac-waktu'),      'err-ac-waktu',      'Waktu wajib diisi.');
  const acUnit = $('ac-unit');
  ok &= validateSelect(acUnit, 'err-ac-unit', 'Pilih unit AC terlebih dahulu.');
  ok &= validateSelect($('ac-gangguan'),  'err-ac-gangguan',   'Pilih jenis gangguan.');
  ok &= validateField($('ac-waktu-rusak'),'err-ac-waktu-rusak','Waktu mulai kerusakan wajib diisi.');
  ok &= validateFile($('ac-foto-rusak'),  'err-ac-foto-rusak', 'Foto kerusakan wajib diunggah.');
  ok &= validateField($('ac-deskripsi-rusak'),'err-ac-deskripsi-rusak','Deskripsi kerusakan wajib diisi.');
  ok &= validateSelect($('ac-tindakan'),  'err-ac-tindakan',   'Pilih tindakan perbaikan.');
  ok &= validateField($('ac-deskripsi-perbaikan'),'err-ac-deskripsi-perbaikan','Deskripsi perbaikan wajib diisi.');
  ok &= validateFile($('ac-foto-fix'),    'err-ac-foto-fix',   'Foto setelah perbaikan wajib diunggah.');
  ok &= validateRadio('ac-kambuh','err-ac-kambuh','Pilih apakah gangguan kembali terjadi.');
  if (!ok) { scrollToFirstError(); return; }

  const submitBtn = $('ac-submit-btn');
  setButtonLoading(submitBtn, true);

  const fotoRusakFile = $('ac-foto-rusak').files[0];
  const fotoFixFile   = $('ac-foto-fix').files[0];
  const [fotoRusakB64, fotoFixB64] = await Promise.all([fileToBase64(fotoRusakFile), fileToBase64(fotoFixFile)]);
  const kambuhVal = document.querySelector('input[name="ac-kambuh"]:checked')?.value || '';

  const payload = {
    action: 'submitAC',
    formType: 'AC',
    namaTeknisi: currentUser.nama, nikTeknisi: currentUser.nik,
    tanggal: $('ac-tanggal').value, waktu: $('ac-waktu').value,
    timestamp: getNowTimestamp(),
    unitAC: $('ac-unit').value,
    jenisGangguan: $('ac-gangguan').value,
    waktuMulaiRusak: $('ac-waktu-rusak').value,
    deskripsiRusak: $('ac-deskripsi-rusak').value,
    tindakanPerbaikan: $('ac-tindakan').value,
    deskripsiPerbaikan: $('ac-deskripsi-perbaikan').value,
    gangguanKambuh: kambuhVal,
    fotoRusak: fotoRusakB64,
    namaFotoRusak: fotoRusakFile?.name || '',
    mimeTypeRusak: fotoRusakFile?.type || '',
    fotoFix: fotoFixB64,
    namaFotoFix: fotoFixFile?.name || '',
    mimeTypeFix: fotoFixFile?.type || '',
  };

  const gasUrl = currentRole.gasUrl();
  try {
    await submitToGAS(gasUrl, payload);
    setButtonLoading(submitBtn, false);
    const isDemo = !gasUrl || gasUrl.includes('YOUR_');
    showNotification('success','Laporan Berhasil Dikirim!',
      isDemo
        ? 'Demo mode: data di-log ke konsol. Hubungkan GAS untuk simpan ke Drive & Spreadsheet.'
        : 'Laporan AC + foto tersimpan ke Google Drive & Spreadsheet.');
    sessionStats.total++;
    if(kambuhVal==='Tidak') sessionStats.normal++; else { sessionStats.attention=(sessionStats.attention||0)+1; }
    sessionStats.today++;
    updateStatsDisplay();
    addActivity(`Maintenance — ${$('ac-unit').value?.split('(')[0]?.trim()}`, new Date().toLocaleTimeString('id-ID'));
    $('form-ac').reset(); resetACDropdown(); setAutoTimestamps();
    ['ac-rusak','ac-fix'].forEach(prefix=>{
      const prev=$(`${prefix}-preview`), ph=document.querySelector(`#${prefix}-upload-area .upload-placeholder`);
      if(prev) prev.style.display='none'; if(ph) ph.style.display='flex';
    });
    scrollToTop();
  } catch(err) {
    setButtonLoading(submitBtn, false);
    showNotification('error','Gagal Mengirim Laporan', err.message||'Periksa koneksi.');
  }
}

/* ════════════════════════════════════════════════════════════════
   ATTACH ALL APP EVENT LISTENERS
════════════════════════════════════════════════════════════════ */
function attachAppEventListeners() {
  $('theme-toggle')?.addEventListener('click', () => {
    setTheme(html.getAttribute('data-theme')==='dark'?'light':'dark');
    // Re-render chart if visible
    if (historyCache.length) {
      const isIPAL = currentUser.role.includes('ipal');
      renderTrendChart(historyCache, isIPAL, $('chart-param-select')?.value);
    }
  });

  // Nav
  document.querySelectorAll('.nav-item[data-target]').forEach(item => {
    item.addEventListener('click', async (e) => {
      e.preventDefault();
      if (item.classList.contains('disabled')||item.classList.contains('nav-hidden')) return;
      const target = item.dataset.target;
      showFormSection(target);
      closeSidebar();
      if (target==='dashboard') updateTopbarTitle('Dashboard','Selamat datang kembali');
      else if (target==='ipal')    updateTopbarTitle('Monitoring IPAL','Form Input Data Real-Time');
      else if (target==='ac')      updateTopbarTitle('Maintenance AC','Laporan Perbaikan Unit');
      else if (target==='stats')   { updateTopbarTitle('Statistik & Grafik','Analitik data monitoring'); await loadSupervisorStats(); }
      else if (target==='history') { updateTopbarTitle('Riwayat Data','Data tersimpan dari Spreadsheet'); if(!historyLoaded) await loadHistory(); }
    });
  });

  // Quick actions
  $('qa-form')?.addEventListener('click', () => {
    const target = ['ipal','supervisor-ipal'].includes(currentUser?.role) ? 'ipal' : 'ac';
    showFormSection(target);
    updateTopbarTitle(target==='ipal'?'Monitoring IPAL':'Maintenance AC', target==='ipal'?'Form Input Data Real-Time':'Laporan Perbaikan Unit');
  });
  $('qa-history-btn')?.addEventListener('click', async () => {
    showFormSection('history');
    updateTopbarTitle('Riwayat Data','Data tersimpan dari Spreadsheet');
    if (!historyLoaded) await loadHistory();
  });

  // Sidebar
  $('menu-toggle')?.addEventListener('click',()=>{$('sidebar')?.classList.toggle('open');$('sidebar-overlay')?.classList.toggle('visible');});
  $('sidebar-close')?.addEventListener('click', closeSidebar);
  $('sidebar-overlay')?.addEventListener('click', closeSidebar);

  // Logout
  $('logout-btn')?.addEventListener('click',()=>{
    if(!confirm('Yakin ingin keluar dari sistem?')) return;
    currentUser=null; currentRole=null;
    sessionStats={total:0,normal:0,attention:0,today:0,history:0};
    activityLog=[]; attentionLog=[]; attentionDate='';
    destroyAppShell();
  });

  // IPAL form
  $('ipal-reset-btn')?.addEventListener('click',()=>{
    if(!confirm('Reset semua data form IPAL?')) return;
    $('form-ipal').reset(); setAutoTimestamps(); clearAllErrors('form-ipal');
    const p=$('ipal-svi-preview'),ph=document.querySelector('#ipal-svi-upload-area .upload-placeholder');
    if(p) p.style.display='none'; if(ph) ph.style.display='flex';
  });
  $('form-ipal')?.addEventListener('submit', handleIPALSubmit);

  // AC form
  $('ac-reset-btn')?.addEventListener('click',()=>{
    if(!confirm('Reset semua data form Maintenance AC?')) return;
    $('form-ac').reset(); resetACDropdown(); setAutoTimestamps(); clearAllErrors('form-ac');
    ['ac-rusak','ac-fix'].forEach(prefix=>{
      const prev=$(`${prefix}-preview`),ph=document.querySelector(`#${prefix}-upload-area .upload-placeholder`);
      if(prev) prev.style.display='none'; if(ph) ph.style.display='flex';
    });
  });
  $('form-ac')?.addEventListener('submit', handleACSubmit);

  // Upload init
  initUpload('ipal-foto-svi','ipal-svi-preview','ipal-svi-img','ipal-svi-remove','ipal-svi-upload-area');
  initUpload('ac-foto-rusak','ac-rusak-preview','ac-rusak-img','ac-rusak-remove','ac-rusak-upload-area');
  initUpload('ac-foto-fix',  'ac-fix-preview',  'ac-fix-img',  'ac-fix-remove',  'ac-fix-upload-area');

  // AC searchable dropdown
  initACSearchDropdown();

  // History search & filter
  $('history-search')?.addEventListener('input', applyHistoryFilters);
  $('history-filter-date')?.addEventListener('change', applyHistoryFilters);
  $('history-refresh-btn')?.addEventListener('click', async () => {
    historyLoaded = false;
    await loadHistory();
  });
  $('hist-prev-btn')?.addEventListener('click', () => renderHistoryPage(historyPage - 1));
  $('hist-next-btn')?.addEventListener('click', () => renderHistoryPage(historyPage + 1));

  // Stats refresh
  $('stats-refresh-btn')?.addEventListener('click', loadSupervisorStats);
  $('chart-param-select')?.addEventListener('change', (e) => {
    const isIPAL = currentUser?.role.includes('ipal');
    renderTrendChart(historyCache, isIPAL, e.target.value);
  });
}

/* ════════════════════════════════════════════════════════════════
   SIDEBAR CLOSE
════════════════════════════════════════════════════════════════ */
function closeSidebar() {
  $('sidebar')?.classList.remove('open');
  $('sidebar-overlay')?.classList.remove('visible');
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD INIT
════════════════════════════════════════════════════════════════ */
function initDashboard(user) {
  const cfg = ROLE_CONFIG[user.role];

  $('sidebar-avatar').textContent  = user.avatarLetter;
  $('sidebar-name').textContent    = user.nama;
  $('topbar-avatar').textContent   = user.avatarLetter;
  $('topbar-name').textContent     = user.nama;
  $('welcome-name').textContent    = `${user.nama} 👋`;
  $('welcome-greeting').textContent= getGreeting();
  $('welcome-desc').innerHTML      = `Anda login sebagai <strong>${cfg.label}</strong>. ${cfg.welcomeDesc}`;

  const badge = $('welcome-badge');
  if (badge) badge.innerHTML = cfg.badgeSVG;

  // Role badge in sidebar
  const roleEl = $('sidebar-role');
  if (roleEl) {
    roleEl.textContent = cfg.label;
    roleEl.className = 'user-role';
    if (user.role.includes('ipal')) roleEl.classList.add('role-ipal');
    else roleEl.classList.add('role-ac');
  }

  // Quick action labels
  const qaFormTitle = $('qa-form-title'), qaFormDesc = $('qa-form-desc');
  if (user.role.includes('ipal')) {
    if(qaFormTitle) qaFormTitle.textContent = 'Input Data Monitoring';
    if(qaFormDesc)  qaFormDesc.textContent  = 'Form Monitoring IPAL';
  } else {
    if(qaFormTitle) qaFormTitle.textContent = 'Input Laporan Maintenance';
    if(qaFormDesc)  qaFormDesc.textContent  = 'Form Maintenance AC';
  }

  // Stat labels
  if($('stat-label-total'))    $('stat-label-total').textContent = user.role.includes('ipal') ? 'Total Monitoring IPAL' : 'Total Maintenance AC';
  if($('stat-label-attention'))$('stat-label-attention').textContent = user.role.includes('ipal') ? 'Parameter Melebihi Batas' : 'Gangguan Berlanjut';

  sessionStats = {total:0,normal:0,attention:0,today:0,history:0};
  activityLog=[]; attentionLog=[]; attentionDate=getTodayDate();
  historyCache=[]; historyLoaded=false;
  updateStatsDisplay();
  renderActivity();
  renderAttention();

  startClock();
  setAutoTimestamps();
  showFormSection('dashboard');
  updateTopbarTitle('Dashboard', 'Selamat datang kembali');
}

/* ════════════════════════════════════════════════════════════════
   INIT — Login page only. App shell not in DOM before auth.
════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();

  $('theme-toggle-login')?.addEventListener('click', () => {
    setTheme(html.getAttribute('data-theme')==='dark'?'light':'dark');
  });

  const passInput=$('password'), togglePassBtn=$('toggle-pass');
  togglePassBtn?.addEventListener('click',()=>{
    const isPass=passInput.type==='password';
    passInput.type=isPass?'text':'password';
    $('eye-open').style.display=isPass?'none':'block';
    $('eye-closed').style.display=isPass?'block':'none';
  });

  $('nik')?.addEventListener('input',()=>{ $('nik-error').textContent=''; $('login-error').textContent=''; $('nik').classList.remove('has-error'); });
  passInput?.addEventListener('input',()=>{ $('pass-error').textContent=''; $('login-error').textContent=''; passInput.classList.remove('has-error'); });

  $('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nikInput=$('nik'), loginBtn=$('login-btn');
    const nik=nikInput.value.trim(), pass=passInput.value;
    let valid=true;
    if(!nik){$('nik-error').textContent='NIK tidak boleh kosong.';nikInput.classList.add('has-error');valid=false;}
    if(!pass){$('pass-error').textContent='Password tidak boleh kosong.';passInput.classList.add('has-error');valid=false;}
    if(!valid) return;

    setButtonLoading(loginBtn, true);
    await delay(700);

    const user=USERS.find(u=>u.nik===nik&&u.password===pass);
    if(!user){
      setButtonLoading(loginBtn,false);
      $('login-error').textContent='NIK atau password salah. Silakan coba lagi.';
      nikInput.classList.add('has-error'); passInput.classList.add('has-error');
      passInput.value=''; return;
    }

    currentUser=user;
    currentRole=ROLE_CONFIG[user.role];
    setButtonLoading(loginBtn,false);
    buildAppShell();
    initDashboard(user);
  });

  $('notif-close')?.addEventListener('click', hideNotification);

  console.log('%cBUMI v5.0 — Supervisor Edition', 'color:#3B82F6;font-weight:800;font-size:14px;');
  console.log('%cRoles: 1111/ipal123 · 2222/ac123 · 3333/supervisoripal123 · 4444/supervisorac123', 'color:#64748B;font-size:11px;');
});
