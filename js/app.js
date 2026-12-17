App.TAB_META = {
  incident: {
    title: 'บันทึกเหตุใหม่',
    icon: '<img src="./icon-incident.png" alt="บันทึกเหตุใหม่" class="w-8 h-8 object-contain icon-3d" />',
    banner: './banner.png'
  },
  registry: {
    title: 'ทะเบียนคดี & แฟ้มประวัติ',
    icon: '<img src="./icon-registry.png" alt="ทะเบียนคดี" class="w-8 h-8 object-contain icon-3d" />',
    banner: './banner/banner-registry.webp'
  },
 dashboard: {
    title: 'แบบฟอร์ม',
    icon: '<img src="./icon-forms.png" alt="แบบฟอร์ม" class="w-8 h-8 object-contain icon-3d" />',
    banner: './banner/banner-forms.webp'
  },
 suspects: {
    title: 'ประวัติผู้ต้องหา',
    icon: '<img src="./icon-suspects.png" alt="ประวัติผู้ต้องหา" class="w-8 h-8 object-contain icon-3d" />',
    banner: './banner/banner-suspects.webp'
  },
  reports: {
    title: 'ส่งรายงานสืบ',
    icon: '<svg class="w-8 h-8 icon-3d"><use href="#ico-3d-reports"></use></svg>',
    banner: './banner/banner-reports.webp'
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

App.isCommander = function () {
  const u = App.state.currentUser;
  return !!(u && /^\d{1,2}$/.test(String(u.username || '').trim()));
};

App.applyRoleUI = function () {
  const isCmd = App.isCommander();
  document.querySelectorAll('[data-tab="incident"]').forEach(btn => {
    btn.classList.toggle('hidden', isCmd);
  });
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileNav) {
    mobileNav.classList.toggle('grid-cols-4', isCmd);
    mobileNav.classList.toggle('grid-cols-5', !isCmd);
  }
  if (isCmd && App.state.activeTab === 'incident') {
    App.switchTab('registry');
  }
};

App.switchTab = function (tabName) {
  if (tabName === 'incident' && App.isCommander()) {
    tabName = 'registry';
  }
  App.state.activeTab = tabName;

 const mobileNav = document.getElementById('mobile-nav');
  if (mobileNav) mobileNav.classList.remove('keyboard-hidden', 'scroll-hidden');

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

    const bannerImg = document.getElementById('tab-banner-img');
    if (bannerImg) {
      bannerImg.onerror = function () {
        this.onerror = null;
        this.src = './banner.png';
      };
      bannerImg.src = meta.banner || './banner.png';
      bannerImg.alt = `แบนเนอร์${meta.title} สภ.เมืองนครศรีธรรมราช`;
    }
  }
  App.updateTotalBadge();

if (tabName === 'incident') App.incident.render();
  if (tabName === 'registry') {
    App.registry.resetToCurrentMonth();
    App.registry.render();
  }
if (tabName === 'dashboard') App.dashboard.render();
  if (tabName === 'suspects') App.suspects.render();
  if (tabName === 'reports') App.reports.render();

 setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, 10);
};
App._modalLocked = false;

App.openModal = function (title, html, locked = false) {
  App._modalLocked = !!locked;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  const closeBtn = document.querySelector('#app-modal button[onclick="App.closeModal()"]');
  if (closeBtn) closeBtn.classList.toggle('hidden', App._modalLocked);
  document.getElementById('app-modal').classList.remove('hidden');
};

App.closeModal = function (force = false) {
  if (App._modalLocked && !force) return;
  App._modalLocked = false;
  const closeBtn = document.querySelector('#app-modal button[onclick="App.closeModal()"]');
  if (closeBtn) closeBtn.classList.remove('hidden');
  document.getElementById('app-modal').classList.add('hidden');
};

App.auth = (function () {
  function hashPin(username, pin) {
    const str = `nst_police:${username}:${pin}`;
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function updateHeaderButton() {
    const btn = document.getElementById('auth-btn');
    const label = document.getElementById('auth-btn-label');
    if (!btn || !label) return;
    const u = App.state.currentUser;
   if (u && u.username) {
      label.textContent = `NST ${u.username}`;
      btn.title = `${u.fullName || ''} (User: NST ${u.username})`;
      btn.className = 'px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition whitespace-nowrap flex items-center gap-1';
    } else {
      label.textContent = 'ลงทะเบียน';
      btn.title = 'ลงทะเบียน / เข้าสู่ระบบ';
      btn.className = 'px-2.5 py-1 rounded-full text-xs font-bold border border-sky-500/40 bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 transition whitespace-nowrap flex items-center gap-1';
    }
  }

 function openModal(mode = 'register', locked = false) {
    const u = App.state.currentUser;
    if (u && u.username) {
      const html = `
        <div class="space-y-3 text-sm">
          <div class="p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 space-y-1.5">
            <div class="flex items-center gap-2 text-emerald-400 font-bold text-xs">
              <span>✅</span><span>เข้าสู่ระบบแล้ว (จดจำการใช้งานในเครื่องนี้)</span>
            </div>
                     <div class="text-base font-extrabold">${App.escapeHtml(u.fullName || '-')}</div>
            <div class="text-xs app-muted">User (รหัสประจำตัว / รหัสวิทยุ): <b class="text-amber-400">NST ${App.escapeHtml(u.username)}</b></div>
          </div>
          <button type="button" onclick="App.contacts.openModal()"
            class="w-full py-2.5 px-3.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/40 font-bold text-sm transition flex items-center justify-between gap-2">
            <span class="flex items-center gap-2"><span>📞</span><span>สมุดเบอร์โทรศัพท์ สภ.เมืองนศ.</span></span>
            <span class="text-xs opacity-80">${(App.state.contacts || []).length} รายชื่อ ➔</span>
          </button>
          <div class="flex items-center justify-end gap-2 pt-1">
            <button type="button" onclick="App.auth.logout()"
              class="px-3.5 py-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/40 text-xs font-bold hover:bg-red-600/30 transition">
              🚪 ออกจากระบบ
            </button>
            <button type="button" onclick="App.closeModal()"
              class="px-4 py-2 rounded-xl border app-border text-xs font-bold app-muted hover:border-slate-400 transition">
              ปิด
            </button>
          </div>
        </div>
      `;
      App.openModal('ข้อมูลผู้ใช้งาน', html);
      return;
    }

  const isReg = mode !== 'login';
    const lockArg = locked ? 'true' : 'false';
    const html = `
      <div class="space-y-3 text-sm">
        ${locked ? `
          <div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs font-bold text-amber-400 text-center">
            🔒 กรุณาลงทะเบียนหรือเข้าสู่ระบบก่อนเริ่มใช้งาน
          </div>
        ` : ''}
        <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl border app-border bg-black/20">
          <button type="button" onclick="App.auth.openModal('register', ${lockArg})"
            class="py-2 rounded-lg text-xs font-bold transition ${isReg ? 'bg-amber-500 text-slate-950 shadow' : 'app-muted'}">
            📝 ลงทะเบียนใหม่
          </button>
          <button type="button" onclick="App.auth.openModal('login', ${lockArg})"
            class="py-2 rounded-lg text-xs font-bold transition ${!isReg ? 'bg-amber-500 text-slate-950 shadow' : 'app-muted'}">
            🔐 เข้าสู่ระบบ
          </button>
        </div>

        ${isReg ? `
          <div class="space-y-2.5">
            <div>
              <label class="block text-xs font-bold mb-1">ยศ-ชื่อ-สกุล <span class="text-red-400">*</span></label>
              <input id="auth-reg-name" type="text" class="field-input" placeholder="เช่น ด.ต.สมชาย ใจดี" autocomplete="name" />
            </div>
          <div>
              <label class="block text-xs font-bold mb-1">รหัสประจำตัว / รหัสวิทยุ (1–4 หลัก) <span class="text-red-400">*</span></label>
              <input id="auth-reg-user" type="text" inputmode="numeric" maxlength="4" class="field-input tracking-widest font-bold"
                placeholder="ตัวเลข 1–4 หลัก (เช่น 1, 102, 4036)" autocomplete="username"
                oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4);App.auth.updateUserPreview(this.value)" />
              <div class="mt-1 text-[11px] app-muted flex items-center justify-between">
                <span>ระบบจะนำรหัสนี้ตั้งเป็นชื่อผู้ใช้ (User)</span>
                <span class="font-bold text-amber-400">User: <span id="auth-user-preview">NST -</span></span>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-bold mb-1">รหัสผ่าน 4 หลัก <span class="text-red-400">*</span></label>
                <input id="auth-reg-pin" type="password" inputmode="numeric" maxlength="4" class="field-input tracking-widest font-bold"
                  placeholder="••••" autocomplete="new-password"
                  oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4)" />
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">ยืนยันรหัสผ่าน <span class="text-red-400">*</span></label>
                <input id="auth-reg-pin2" type="password" inputmode="numeric" maxlength="4" class="field-input tracking-widest font-bold"
                  placeholder="••••" autocomplete="new-password"
                  oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4)" />
              </div>
            </div>
            <div class="text-[11px] app-muted bg-sky-500/10 border border-sky-500/25 rounded-xl p-2.5">
              💡 ลงทะเบียนและเข้าสู่ระบบเพียงครั้งเดียว ระบบจะจดจำไว้ในเครื่องนี้ให้อัตโนมัติ
            </div>
            <button type="button" onclick="App.auth.register()"
              class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition">
              ✅ ลงทะเบียนและเข้าสู่ระบบ
            </button>
          </div>
        ` : `
          <div class="space-y-2.5">
           <div>
              <label class="block text-xs font-bold mb-1">User (รหัสประจำตัว / รหัสวิทยุ 1–4 หลัก) <span class="text-red-400">*</span></label>
              <input id="auth-login-user" type="text" inputmode="numeric" maxlength="4" class="field-input tracking-widest font-bold"
                placeholder="ตัวเลข 1–4 หลัก" autocomplete="username"
                oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4)" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">รหัสผ่าน (ตัวเลข 4 หลัก) <span class="text-red-400">*</span></label>
              <input id="auth-login-pin" type="password" inputmode="numeric" maxlength="4" class="field-input tracking-widest font-bold"
                placeholder="••••" autocomplete="current-password"
                oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4)" />
            </div>
            <div class="text-[11px] app-muted bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-2.5">
              🔒 เข้าสู่ระบบเพียงครั้งเดียว ระบบจะจดจำไว้ในเครื่องนี้ ไม่ต้องใส่รหัสซ้ำอีก
            </div>
            <button type="button" onclick="App.auth.login()"
              class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition">
              🔓 เข้าสู่ระบบ
            </button>
          </div>
        `}
      </div>
    `;
   App.openModal(isReg ? 'ลงทะเบียนผู้ใช้งาน' : 'เข้าสู่ระบบ', html, locked);
  }

 function updateUserPreview(val) {
    const el = document.getElementById('auth-user-preview');
    if (el) el.textContent = val ? `NST ${val}` : 'NST -';
  }

  function register() {
    const fullName = (document.getElementById('auth-reg-name')?.value || '').trim();
    const username = (document.getElementById('auth-reg-user')?.value || '').trim();
    const pin = (document.getElementById('auth-reg-pin')?.value || '').trim();
    const pin2 = (document.getElementById('auth-reg-pin2')?.value || '').trim();

    if (!fullName) return App.showToast('กรุณากรอก ยศ-ชื่อ-สกุล', 'error');
    if (!/^\d{1,4}$/.test(username)) return App.showToast('กรุณากรอกรหัสประจำตัวเป็นตัวเลข 1–4 หลัก', 'error');
    if (!/^\d{4}$/.test(pin)) return App.showToast('กรุณาตั้งรหัสผ่านเป็นตัวเลข 4 หลัก', 'error');
    if (pin !== pin2) return App.showToast('รหัสผ่านทั้ง 2 ช่องไม่ตรงกัน', 'error');

    const exists = (App.state.users || []).some(u => String(u.username) === username);
    if (exists) {
      App.showToast(`User NST ${username} ลงทะเบียนไว้แล้ว กรุณาเข้าสู่ระบบ`, 'error');
      openModal('login', App._modalLocked);
      const uEl = document.getElementById('auth-login-user');
      if (uEl) uEl.value = username;
      return;
    }

    const userObj = {
      id: 'usr-' + username,
      username,
      fullName,
      pinHash: hashPin(username, pin),
      createdAt: new Date().toISOString()
    };

    if (!Array.isArray(App.state.users)) App.state.users = [];
    App.state.users.push(userObj);
    App.syncUser(userObj);

      App.state.currentUser = { username, fullName };
    App.saveCurrentUser();
    updateHeaderButton();
    App.applyRoleUI();
    App.closeModal(true);
    App.showToast(`ลงทะเบียนสำเร็จ เข้าสู่ระบบด้วย NST ${username} แล้ว`);
  }

  function login() {
    const username = (document.getElementById('auth-login-user')?.value || '').trim();
    const pin = (document.getElementById('auth-login-pin')?.value || '').trim();

    if (!/^\d{1,4}$/.test(username)) return App.showToast('กรุณากรอก User เป็นตัวเลข 1–4 หลัก', 'error');
    if (!/^\d{4}$/.test(pin)) return App.showToast('กรุณากรอกรหัสผ่านเป็นตัวเลข 4 หลัก', 'error');

    const found = (App.state.users || []).find(u => String(u.username) === username);
    if (!found) return App.showToast('ไม่พบ User นี้ในระบบ กรุณาลงทะเบียนก่อน', 'error');

    if (found.pinHash !== hashPin(username, pin)) {
      return App.showToast('รหัสผ่าน 4 หลักไม่ถูกต้อง', 'error');
    }

    App.state.currentUser = { username: found.username, fullName: found.fullName };
    App.saveCurrentUser();
    updateHeaderButton();
    App.applyRoleUI();
    App.closeModal(true);
    App.showToast(`ยินดีต้อนรับ ${found.fullName}`);
  }

  function logout() {
    App.state.currentUser = null;
    App.saveCurrentUser();
    updateHeaderButton();
    App.applyRoleUI();
    App.closeModal(true);
    App.showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
    openModal('login', true);
  }

   return { openModal, updateHeaderButton, updateUserPreview, register, login, logout };
})();

App.contacts = (function () {
  let query = '';
  let group = 'all';

  function getGroup(pos) {
    const p = String(pos || '');
    if (/^(ผกก\.|รอง ผกก\.)/.test(p) && !p.includes('สอบสวน')) return 'exec';
    if (p.includes('สอบสวน')) return 'investigator';
    if (p.includes('สส.')) return 'detective';
    return 'other';
  }

  function renderList() {
    const box = document.getElementById('contacts-list-box');
    const countEl = document.getElementById('contacts-count-badge');
    if (!box) return;
    const all = App.state.contacts || [];
    const q = query.trim().toLowerCase();
    const filtered = all.filter(c => {
      if (group !== 'all' && getGroup(c.position) !== group) return false;
      if (q) {
        const hay = `${c.position || ''} ${c.name || ''} ${c.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (countEl) countEl.textContent = `${filtered.length} นาย`;
    if (!filtered.length) {
      box.innerHTML = `<div class="text-center py-6 text-xs app-muted">${all.length ? 'ไม่พบรายชื่อตามคำค้นหา' : 'ยังไม่มีข้อมูลเบอร์โทร (ตรวจสอบแท็บ Contacts ใน Google Sheet)'}</div>`;
      return;
    }

    box.innerHTML = filtered.map(c => {
      const tel = String(c.phone || '').replace(/[^\d+]/g, '');
      return `
        <div class="p-2.5 rounded-xl border app-border bg-black/15 flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div class="text-[11px] font-bold text-amber-400 truncate">${App.escapeHtml(c.position || '-')}</div>
            <div class="text-sm font-bold truncate">${App.escapeHtml(c.name || '-')}</div>
            <div class="text-xs app-muted font-mono">${App.escapeHtml(c.phone || '-')}</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <a href="tel:${tel}" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1">
              <span>📞</span><span>โทร</span>
            </a>
            <button type="button" onclick="App.contacts.copy('${App.escapeHtml(c.phone)}')" title="คัดลอกเบอร์"
              class="px-2.5 py-2 rounded-xl border app-border hover:border-sky-400 text-xs font-bold transition">
              📋
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function openModal() {
    if (!App.state.currentUser) {
      App.showToast('กรุณาเข้าสู่ระบบก่อนเปิดสมุดเบอร์โทรศัพท์', 'error');
      return;
    }
    query = '';
    group = 'all';
    const tabs = [
      { id: 'all', label: 'ทั้งหมด' },
      { id: 'exec', label: 'ผู้บริหาร' },
      { id: 'investigator', label: 'สอบสวน' },
      { id: 'detective', label: 'สืบสวน' },
      { id: 'other', label: 'ป./จร./อก.' }
    ];
    const html = `
      <div class="space-y-3 text-sm">
        <div class="flex items-center gap-2">
          <input id="contacts-search-input" type="text" class="field-input flex-1"
            placeholder="🔍 ค้นหาชื่อ, นามสกุล, ตำแหน่ง หรือเบอร์โทร..."
            oninput="App.contacts.setQuery(this.value)" />
          <span id="contacts-count-badge" class="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-sky-500/15 text-sky-400 border border-sky-500/30 whitespace-nowrap shrink-0">0 นาย</span>
        </div>
        <div id="contacts-group-tabs" class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button type="button" data-cgroup="${t.id}" onclick="App.contacts.setGroup('${t.id}')"
              class="px-2.5 py-1 rounded-full text-xs font-bold border transition ${t.id === 'all' ? 'bg-sky-500 text-white border-sky-500' : 'app-border app-muted'}">
              ${t.label}
            </button>
          `).join('')}
        </div>
        <div id="contacts-list-box" class="space-y-2 max-h-[55vh] overflow-y-auto pr-0.5"></div>
      </div>
    `;
    App.openModal('📞 สมุดเบอร์ สภ.เมืองนครศรีธรรมราช', html);
    renderList();
  }

  return {
    openModal,
    setQuery(val) {
      query = val;
      renderList();
    },
    setGroup(g) {
      group = g;
      document.querySelectorAll('#contacts-group-tabs [data-cgroup]').forEach(btn => {
        const active = btn.dataset.cgroup === g;
        btn.className = `px-2.5 py-1 rounded-full text-xs font-bold border transition ${active ? 'bg-sky-500 text-white border-sky-500' : 'app-border app-muted'}`;
      });
      renderList();
    },
    copy(phone) {
      navigator.clipboard.writeText(phone)
        .then(() => App.showToast(`คัดลอกเบอร์ ${phone} แล้ว`))
        .catch(() => App.showToast('ไม่สามารถคัดลอกเบอร์ได้', 'error'));
    }
  };
})();

App._deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  App._deferredInstallPrompt = e;
});

document.addEventListener('DOMContentLoaded', () => {
  App.loadData();
  App.auth.updateHeaderButton();
  App.applyRoleUI();
  App.applyTheme(App.state.theme);
  App.switchTab(App.isCommander() ? 'registry' : 'incident');
  App.syncFromSheet(true);

  // เด้งหน้าลงทะเบียนทันทีหากยังไม่ได้ลงทะเบียน (ข้ามเฉพาะตอนเปิดในแชท LINE เพื่อให้กดปุ่มเปิดเบราว์เซอร์ได้ก่อน)
  const isInAppBrowser = /Line\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent || '');
  if (!App.state.currentUser && !isInAppBrowser) {
    App.auth.openModal('register', true);
  }

// ปิด Modal เมื่อคลิกพื้นหลัง
  document.getElementById('app-modal').addEventListener('click', e => {
    if (e.target.id === 'app-modal') App.closeModal();
  });

 // ลงทะเบียน Service Worker เพื่อรองรับการติดตั้งเป็น Web App (PWA)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // จดจำช่องที่กรอกล่าสุดในหน้าบันทึกเหตุ เมื่อสลับไปแอปอื่นแล้วกลับมา
  (function setupIncidentResume() {
    let lastField = null;
    let lastScrollY = 0;
    let lastCursor = null;
    let wasHidden = false;

    const isIncidentField = (el) => {
      if (!el || !el.matches) return false;
      const panel = document.getElementById('tab-incident');
      return panel && panel.contains(el) && el.matches('input, textarea');
    };

    const canSetCursor = (el) =>
      el && (el.tagName === 'TEXTAREA' || el.type === 'text' || el.type === 'tel');

    const saveFieldState = (el) => {
      if (App.state.activeTab !== 'incident' || !isIncidentField(el)) return;
      lastField = el;
      lastScrollY = window.scrollY;
      if (canSetCursor(el)) {
        try { lastCursor = el.selectionStart; } catch {}
      } else {
        lastCursor = null;
      }
    };

    document.addEventListener('focusin', (e) => saveFieldState(e.target));
    document.addEventListener('input', (e) => saveFieldState(e.target));

    window.addEventListener('scroll', () => {
      if (App.state.activeTab === 'incident' && !document.hidden) {
        lastScrollY = window.scrollY;
      }
    }, { passive: true });

    function restoreIncidentPosition() {
      if (App.state.activeTab !== 'incident') return;

      const applyRestore = () => {
        if (lastField && document.contains(lastField)) {
          try {
            lastField.focus({ preventScroll: true });
            if (typeof lastCursor === 'number' && canSetCursor(lastField)) {
              lastField.setSelectionRange(lastCursor, lastCursor);
            }
          } catch {}
          lastField.scrollIntoView({ block: 'center', behavior: 'instant' });
        } else if (lastScrollY > 0) {
          window.scrollTo({ top: lastScrollY, behavior: 'instant' });
        }
      };

      applyRestore();
      setTimeout(applyRestore, 120);
      setTimeout(applyRestore, 300);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (App.state.activeTab === 'incident') {
          wasHidden = true;
          if (lastField && document.contains(lastField) && canSetCursor(lastField)) {
            try { lastCursor = lastField.selectionStart; } catch {}
          }
        }
      } else if (wasHidden) {
        wasHidden = false;
        restoreIncidentPosition();
      }
    });

   window.addEventListener('pageshow', (e) => {
      if (e.persisted && App.state.activeTab === 'incident') {
        restoreIncidentPosition();
      }
    });
  })();

  // ซ่อนแถบเมนู 4 แท็บด้านล่างอัตโนมัติเมื่อกำลังกรอกข้อมูลในหน้าบันทึกเหตุ (iPhone & Android)
  (function setupHideNavOnIncidentTyping() {
    const mobileNav = document.getElementById('mobile-nav');
    if (!mobileNav) return;

    let hideTimer = null;
    const isIncidentInput = (el) => {
      if (!el || !el.matches) return false;
      const panel = document.getElementById('tab-incident');
      return panel && panel.contains(el) && el.matches('input, textarea, select');
    };

    document.addEventListener('focusin', (e) => {
      if (App.state.activeTab === 'incident' && isIncidentInput(e.target)) {
        clearTimeout(hideTimer);
        mobileNav.classList.add('keyboard-hidden');
      }
    });

    document.addEventListener('focusout', () => {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (!isIncidentInput(document.activeElement)) {
          mobileNav.classList.remove('keyboard-hidden');
        }
      }, 150);
    });

    // กรณีผู้ใช้ Android กดปุ่มย้อนกลับเพื่อปิดคีย์บอร์ดโดยไม่หลุด Focus ให้คืนแถบเมนูทันที
    if (window.visualViewport) {
      let maxH = window.visualViewport.height;
      window.visualViewport.addEventListener('resize', () => {
        const h = window.visualViewport.height;
        if (h > maxH) maxH = h;
        if (h >= maxH - 60) {
          mobileNav.classList.remove('keyboard-hidden');
        } else if (App.state.activeTab === 'incident' && isIncidentInput(document.activeElement)) {
          mobileNav.classList.add('keyboard-hidden');
        }
      });
    }
  })();

 // ซ่อนแถบเมนูด้านล่างเมื่อเลื่อนหน้าลง และแสดงขึ้นเมื่อเลื่อนหน้าขึ้น
  (function setupAutoHideNavOnScroll() {
    const mobileNav = document.getElementById('mobile-nav');
    if (!mobileNav) return;

    let lastScrollY = window.scrollY || 0;
    let ticking = false;
    const THRESHOLD = 10;

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY || 0;
        const diff = currentY - lastScrollY;

        if (currentY <= 20) {
          mobileNav.classList.remove('scroll-hidden');
          lastScrollY = Math.max(0, currentY);
        } else if (diff > THRESHOLD && currentY > 60) {
          mobileNav.classList.add('scroll-hidden');
          lastScrollY = currentY;
        } else if (diff < -THRESHOLD) {
          mobileNav.classList.remove('scroll-hidden');
          lastScrollY = currentY;
        }
        ticking = false;
      });
    }, { passive: true });
  })();

 // ป้องกันการถ่างนิ้วซูมหน้าจอบน iOS Safari / PWA
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

  // แถบติดตั้งแอปลงหน้าจอโฮม (รองรับ Android, iOS และแจ้งเตือนเมื่อเปิดผ่านแอป LINE)
  (function setupPwaInstallPrompt() {
    const banner = document.getElementById('pwa-install-banner');
    const btn = document.getElementById('pwa-install-btn');
    const closeBtn = document.getElementById('pwa-install-close');
    const titleEl = document.getElementById('pwa-install-title');
    const descEl = document.getElementById('pwa-install-desc');
    if (!banner || !btn || !closeBtn) return;

    // ซ่อนทันทีหากเปิดใช้งานจากแอปที่ติดตั้งบนหน้าจอโฮมแล้ว
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true
      || document.referrer.includes('android-app://');
    if (isStandalone) return;

    try {
      if (sessionStorage.getItem('pwa_install_dismissed') === '1') return;
    } catch {}

    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isInApp = /Line\/|FBAN|FBAV|Instagram/i.test(ua);
    if (!isIOS && !isAndroid) return;

    const hideBanner = (remember = false) => {
      banner.classList.add('hidden');
      if (remember) {
        try { sessionStorage.setItem('pwa_install_dismissed', '1'); } catch {}
      }
    };

    closeBtn.addEventListener('click', () => hideBanner(true));

  // กรณีที่ 1: เปิดลิงก์ผ่านแอป LINE / Facebook / IG -> แสดงปุ่มเปิดเบราว์เซอร์
    if (isInApp) {
      const isLine = /Line\//i.test(ua);
      const browserName = isIOS ? 'Safari' : 'เบราว์เซอร์เริ่มต้น';
      if (titleEl) titleEl.textContent = 'เปิดในเบราว์เซอร์เพื่อติดตั้งแอป';
      if (descEl) descEl.textContent = `แตะปุ่มเพื่อเปิดใน ${browserName}`;
      btn.textContent = '🌐 เปิดเบราว์เซอร์';
      banner.classList.remove('hidden');

      const showFallbackModal = () => {
        const html = `
          <div class="space-y-3 text-sm">
            <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs leading-relaxed">
              หากเบราว์เซอร์ไม่เปิดอัตโนมัติ กรุณาเปิดผ่าน <b>${isIOS ? 'Safari' : 'Chrome'}</b> ตามขั้นตอนนี้เพื่อติดตั้งแอป:
            </div>
            <ol class="list-decimal list-inside space-y-2 text-xs leading-relaxed">
              <li>แตะปุ่มเมนู <b>⋮</b> หรือไอคอน <b>แชร์ (Share)</b> ที่มุมขวาบน/ล่างของหน้าจอ</li>
              <li>เลือก <b>"เปิดด้วยเบราว์เซอร์เริ่มต้น"</b> (${isIOS ? 'Safari' : 'Chrome'})</li>
              <li>เมื่อเปิดในเบราว์เซอร์แล้ว แตะปุ่ม <b>📲 ติดตั้งแอป</b> ด้านบนได้เลย</li>
            </ol>
            <button type="button" onclick="navigator.clipboard.writeText(location.href.replace(/[?&]openExternalBrowser=1/g,'')).then(()=>App.showToast('คัดลอกลิงก์แล้ว นำไปวางในเบราว์เซอร์ได้เลย')).catch(()=>App.showToast('ไม่สามารถคัดลอกลิงก์ได้','error'))"
              class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">
              📋 คัดลอกลิงก์เว็บ
            </button>
          </div>
        `;
        App.openModal('เปิดในเบราว์เซอร์เพื่อติดตั้งแอป', html);
      };

      btn.addEventListener('click', () => {
        if (isLine) {
          const url = new URL(window.location.href);
          url.searchParams.set('openExternalBrowser', '1');
          window.location.href = url.toString();
          setTimeout(() => {
            if (!document.hidden) showFallbackModal();
          }, 1200);
          return;
        }
        if (isAndroid) {
          const cleanUrl = window.location.href.replace(/^https?:\/\//i, '');
          window.location.href = `intent://${cleanUrl}#Intent;scheme=https;action=android.intent.action.VIEW;end`;
          setTimeout(() => {
            if (!document.hidden) showFallbackModal();
          }, 1200);
          return;
        }
        showFallbackModal();
      });
      return;
    }

    // ล้างพารามิเตอร์ openExternalBrowser ออกจากแถบ URL เมื่อเปิดในเบราว์เซอร์หลักแล้ว
    try {
      const curUrl = new URL(window.location.href);
      if (curUrl.searchParams.has('openExternalBrowser')) {
        curUrl.searchParams.delete('openExternalBrowser');
        window.history.replaceState({}, '', curUrl.toString());
      }
    } catch {}

    // เปลี่ยนข้อความแถบเป็นโหมดติดตั้งแอป
    if (titleEl) titleEl.textContent = 'ติดตั้งแอปลงหน้าจอโฮม';
    if (descEl) descEl.textContent = 'เปิดใช้งานเร็วขึ้นแบบเต็มจอ';
    btn.textContent = '📲 ติดตั้งแอป';

    // กรณีที่ 2: iPhone / iPad (Safari)
    if (isIOS) {
      banner.classList.remove('hidden');
      btn.addEventListener('click', () => {
        const html = `
          <div class="space-y-3 text-sm">
            <p class="text-xs app-muted">ติดตั้งระบบศูนย์รับแจ้งเหตุไว้บนหน้าจอโฮม iPhone / iPad เพื่อเปิดใช้งานแบบเต็มจอได้ทันทีใน 2 ขั้นตอน:</p>
            <div class="space-y-2 text-xs">
              <div class="p-3 rounded-xl border app-border flex items-start gap-2.5">
                <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-extrabold flex items-center justify-center shrink-0">1</span>
                <div class="leading-relaxed">แตะปุ่ม <b>แชร์ (Share)</b> รูปสี่เหลี่ยมมีลูกศรชี้ขึ้น <span class="px-1.5 py-0.5 rounded bg-slate-500/20 font-bold">⬆️</span> ที่แถบด้านล่างของ Safari</div>
              </div>
              <div class="p-3 rounded-xl border app-border flex items-start gap-2.5">
                <span class="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-extrabold flex items-center justify-center shrink-0">2</span>
                <div class="leading-relaxed">เลื่อนลงแล้วแตะ <b>"เพิ่มไปยังหน้าจอโฮม" (Add to Home Screen)</b> จากนั้นกด <b>เพิ่ม</b> มุมขวาบน</div>
              </div>
            </div>
            <button type="button" onclick="App.closeModal()"
              class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">
              เข้าใจแล้ว
            </button>
          </div>
        `;
        App.openModal('ติดตั้งแอปบน iPhone / iPad', html);
      });
      return;
    }

    // กรณีที่ 3: Android (Chrome / Brave / Edge) — กดแล้วเด้งหน้าต่างติดตั้งทันที
    const showAndroidBanner = () => {
      if (App._deferredInstallPrompt) banner.classList.remove('hidden');
    };
    showAndroidBanner();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      App._deferredInstallPrompt = e;
      showAndroidBanner();
    });

    btn.addEventListener('click', async () => {
      const promptEvt = App._deferredInstallPrompt;
      if (!promptEvt) return;
      promptEvt.prompt();
      const { outcome } = await promptEvt.userChoice;
      App._deferredInstallPrompt = null;
      if (outcome === 'accepted') {
        hideBanner(false);
        App.showToast('กำลังติดตั้งแอปลงหน้าจอโฮม...');
      }
    });

    window.addEventListener('appinstalled', () => {
      App._deferredInstallPrompt = null;
      hideBanner(false);
      App.showToast('ติดตั้งแอปลงหน้าจอโฮมเรียบร้อยแล้ว');
    });
  })();
});
