App.TAB_META = {
  incident: {
    title: 'บันทึกเหตุใหม่',
    icon: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>'
  },
  registry: {
    title: 'ทะเบียนคดี & แฟ้มประวัติ',
    icon: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M8 13h8"/><path d="M8 16h5"/></svg>'
  },
  dashboard: {
    title: 'แดชบอร์ดสถิติคดี',
    icon: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>'
  },
  suspects: {
    title: 'ประวัติผู้ต้องหา',
    icon: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="4"/><path d="M2 20a8 8 0 0 1 16 0"/><circle cx="18.5" cy="14.5" r="2.5"/><path d="m20.3 16.3 1.7 1.7"/></svg>'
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
  if (tabName === 'registry') App.registry.render();
  if (tabName === 'dashboard') App.dashboard.render();
  if (tabName === 'suspects') App.suspects.render();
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
});
