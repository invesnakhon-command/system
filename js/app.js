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

App.switchTab = function (tabName) {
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
});
