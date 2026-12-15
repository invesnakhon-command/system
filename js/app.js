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

App._deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  App._deferredInstallPrompt = e;
});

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
