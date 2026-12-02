App.TAB_META = {
  incident: {
    title: 'บันทึกเหตุใหม่',
    icon: '<svg class="w-5 h-5 icon-3d"><use href="#ico-3d-incident"/></svg>'
  },
  registry: {
    title: 'ทะเบียนคดี & แฟ้มประวัติ',
    icon: '<svg class="w-5 h-5 icon-3d"><use href="#ico-3d-registry"/></svg>'
  },
  dashboard: {
    title: 'แดชบอร์ดสถิติคดี',
    icon: '<svg class="w-5 h-5 icon-3d"><use href="#ico-3d-dashboard"/></svg>'
  },
  suspects: {
    title: 'ประวัติผู้ต้องหา',
    icon: '<svg class="w-5 h-5 icon-3d"><use href="#ico-3d-suspects"/></svg>'
  }
};
App.applyTheme = function (theme) {
  App.state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(App.STORAGE_KEYS.THEME, theme); } catch {}
  if (App.state.activeTab === 'dashboard') App.dashboard.render();
};

App.toggleTheme = function () {
  App.applyTheme(App.state.theme === 'dark' ? 'light' : 'dark');
};

App.updateTotalBadge = function () {
  const badge = document.getElementById('total-cases-badge');
  if (!badge) return;
  badge.textContent = `รวม ${App.state.cases.length} คดี`;
  // แสดงเฉพาะหน้าแท็บทะเบียนคดีเท่านั้น
  badge.classList.toggle('hidden', App.state.activeTab !== 'registry');
};

App.switchTab = function (tabName) {
  App.state.activeTab = tabName;

  document.querySelectorAll('.tab-panel').forEach(el => el.classList.add('hidden'));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

const meta = App.TAB_META[tabName];
  if (meta) {
    document.getElementById('header-title').textContent = meta.title;
    document.getElementById('header-icon').innerHTML = meta.icon;
  }
  App.updateTotalBadge();

if (tabName === 'incident') App.incident.render();
  if (tabName === 'registry') {
    App.registry.resetToCurrentMonth();
    App.registry.render();
  }
  if (tabName === 'dashboard') App.dashboard.render();
  if (tabName === 'suspects') App.suspects.render();

 setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, 10);
};
App.openModal = function (title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('app-modal').classList.remove('hidden');
};

App.closeModal = function () {
  document.getElementById('app-modal').classList.add('hidden');
};

document.addEventListener('DOMContentLoaded', () => {
  App.loadData();
  App.applyTheme(App.state.theme);
  App.switchTab('incident');
  App.syncFromSheet(true);

// ปิด Modal เมื่อคลิกพื้นหลัง
  document.getElementById('app-modal').addEventListener('click', e => {
    if (e.target.id === 'app-modal') App.closeModal();
  });

  // ลงทะเบียน Service Worker เพื่อรองรับการติดตั้งเป็น Web App (PWA)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
