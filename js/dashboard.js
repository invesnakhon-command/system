App.dashboard = (function () {
  // ===== รายการแบบฟอร์มสำหรับดาวน์โหลด (เพิ่ม/แก้ไขไฟล์ได้ที่นี่) =====
  // หมายเหตุ: อัปโหลดไฟล์ไว้ในโฟลเดอร์ forms/ บน GitHub หรือวางลิงก์ Google Drive ก็ได้
  // ถ้าไฟล์ไหนมีแค่ Word หรือแค่ PDF ให้ใส่ '' ในช่องที่ไม่มี ปุ่มนั้นจะซ่อนให้อัตโนมัติ
  const FORMS_LIST = [
    {
      id: 'form-1',
      title: 'บันทึกการตรวจยึด',
      category: 'งานตรวจยึด/จับกุม',
      desc: 'แบบฟอร์มบันทึกการตรวจยึดของกลาง (ต้นฉบับ สภ.เมืองนครศรีธรรมราช)',
      wordUrl: './forms/บันทึกการตรวจยึด.docx',
      pdfUrl: './forms/บันทึกการตรวจยึด.pdf'
    },
    {
      id: 'form-2',
      title: 'บันทึกการจับกุม',
      category: 'งานตรวจยึด/จับกุม',
      desc: 'แบบฟอร์มบันทึกการจับกุมผู้ต้องหา พร้อมช่องลงชื่อชุดจับกุม',
      wordUrl: './forms/บันทึกการจับกุม.docx',
      pdfUrl: './forms/บันทึกการจับกุม.pdf'
    },
    {
      id: 'form-3',
      title: 'หนังสือขอความอนุเคราะห์ตรวจสอบกล้องวงจรปิด (CCTV)',
      category: 'งานสืบสวน/ขอข้อมูล',
      desc: 'หนังสือราชการขอภาพกล้องวงจรปิดจากหน่วยงานหรือเอกชน',
      wordUrl: './forms/ขอภาพกล้องCCTV.docx',
      pdfUrl: ''
    }
  ];

  const state = {
    query: '',
    category: 'all'
  };

  function getCategories() {
    const set = new Set(FORMS_LIST.map(f => f.category).filter(Boolean));
    return ['all', ...Array.from(set)];
  }

  function getFilteredForms() {
    return FORMS_LIST.filter(f => {
      if (state.category !== 'all' && f.category !== state.category) return false;
      if (state.query.trim()) {
        const q = state.query.toLowerCase();
        const hay = `${f.title} ${f.category} ${f.desc || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function render() {
    const container = document.getElementById('tab-dashboard');
    if (!container) return;

    const categories = getCategories();
    const list = getFilteredForms();

    container.innerHTML = `
      <div class="space-y-4">
        <!-- ส่วนหัวและช่องค้นหา -->
        <div class="app-surface border app-border rounded-2xl p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-xl">📁</div>
              <div>
                <h2 class="font-bold text-base leading-tight">คลังแบบฟอร์มเอกสาร</h2>
                <p class="text-xs app-muted">เลือกดาวน์โหลดแบบฟอร์มต้นฉบับในรูปแบบ Word (.docx) หรือ PDF ได้ทันที</p>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/35">
              ทั้งหมด ${list.length} รายการ
            </span>
          </div>

          <input id="forms-search-input" type="text" class="field-input"
            value="${App.escapeHtml(state.query)}"
            placeholder="🔍 ค้นหาชื่อแบบฟอร์ม หรือรายละเอียด..."
            oninput="App.dashboard.setQuery(this.value)" />

          <!-- ปุ่มกรองหมวดหมู่ -->
          <div class="flex flex-wrap gap-1.5">
            ${categories.map(cat => {
              const active = state.category === cat;
              const label = cat === 'all' ? 'ทั้งหมด' : cat;
              return `
                <button type="button" onclick="App.dashboard.setCategory('${App.escapeHtml(cat)}')"
                  class="px-3 py-1 rounded-full text-xs font-bold border transition ${active
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                    : 'app-border app-muted hover:border-emerald-500/50'}">
                  ${App.escapeHtml(label)}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- รายการการ์ดแบบฟอร์ม -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${list.length ? list.map((f, idx) => `
            <div class="${idx % 2 === 0 ? 'tone-dark' : 'tone-light'} accent-green flex flex-col justify-between gap-3">
              <div class="space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-bold text-sm leading-snug">${App.escapeHtml(f.title)}</h3>
                  ${f.category ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">${App.escapeHtml(f.category)}</span>` : ''}
                </div>
                ${f.desc ? `<p class="text-xs app-muted leading-relaxed">${App.escapeHtml(f.desc)}</p>` : ''}
              </div>

              <!-- ปุ่มดาวน์โหลด Word / PDF -->
              <div class="flex flex-wrap gap-2 pt-2 border-t app-border">
                ${f.wordUrl ? `
                  <a href="${encodeURI(f.wordUrl)}" download
                    class="flex-1 min-w-[130px] py-2 px-3 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition flex items-center justify-center gap-1.5 text-center">
                    <span>📘</span><span>ดาวน์โหลด Word</span>
                  </a>
                ` : ''}
                ${f.pdfUrl ? `
                  <a href="${encodeURI(f.pdfUrl)}" target="_blank" rel="noopener"
                    class="py-2 px-3 rounded-xl text-xs font-bold border border-red-500/40 bg-red-500/15 text-red-400 hover:bg-red-500/25 transition flex items-center justify-center gap-1">
                    <span>👁️</span><span>เปิดดู PDF</span>
                  </a>
                  <a href="${encodeURI(f.pdfUrl)}" download
                    class="flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition flex items-center justify-center gap-1.5 text-center">
                    <span>📕</span><span>ดาวน์โหลด PDF</span>
                  </a>
                ` : ''}
              </div>
            </div>
          `).join('') : `
            <div class="md:col-span-2 tone-dark accent-green text-center py-8 app-muted text-sm">
              ไม่พบแบบฟอร์มตามคำค้นหาที่เลือก
            </div>
          `}
        </div>
      </div>
    `;
  }

  return {
    render,
    setQuery(val) {
      state.query = val;
      render();
      const input = document.getElementById('forms-search-input');
      if (input) {
        input.focus();
        const len = input.value.length;
        input.setSelectionRange(len, len);
      }
    },
    setCategory(cat) {
      state.category = cat;
      render();
    }
  };
})();
