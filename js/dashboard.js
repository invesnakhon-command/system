App.dashboard = (function () {
  // ===== รายการแบบฟอร์มสำหรับดาวน์โหลด (เพิ่ม/แก้ไขไฟล์ได้ที่นี่) =====
  // หมายเหตุ: อัปโหลดไฟล์ไว้ในโฟลเดอร์ forms/ บน GitHub หรือวางลิงก์ Google Drive ก็ได้
  // ถ้าไฟล์ไหนมีแค่ Word หรือแค่ PDF ให้ใส่ '' ในช่องที่ไม่มี ปุ่มนั้นจะซ่อนให้อัตโนมัติ
 const FORMS_LIST = [
    {
      id: 'form-1',
      title: 'บันทึกการตรวจค้น สมัครใจ',
      category: 'ตรวจค้น/ตรวจยึด',
      desc: '',
      wordUrl: './forms/บันทึกการตรวจค้น สมัครใจ.docx',
      pdfUrl: './forms/บันทึกการตรวจค้น สมัครใจ.pdf'
    },
    {
      id: 'form-2',
      title: 'บันทึกการตรวจค้น',
      category: 'ตรวจค้น/ตรวจยึด',
      desc: '',
      wordUrl: './forms/บันทึกการตรวจค้น.docx',
      pdfUrl: './forms/บันทึกการตรวจค้น.pdf'
    },
    {
      id: 'form-3',
      title: 'บันทึกการตรวจยึด',
      category: 'ตรวจค้น/ตรวจยึด',
      desc: '',
      wordUrl: './forms/บันทึกการตรวจยึด.docx',
      pdfUrl: './forms/บันทึกการตรวจยึด.pdf'
    },
    {
      id: 'form-4',
      title: 'มาตรา 22',
      category: 'มาตรา 22 / 23',
      desc: '',
      wordUrl: './forms/มาตรา 22.docx',
      pdfUrl: './forms/มาตรา 22.pdf'
    },
    {
      id: 'form-5',
      title: 'มาตรา 23',
      category: 'มาตรา 22 / 23',
      desc: '',
      wordUrl: './forms/มาตรา 23.docx',
      pdfUrl: './forms/มาตรา 23.pdf'
    },
    {
      id: 'form-6',
      title: 'มาตรา 23 แบบพิมพ์',
      category: 'มาตรา 22 / 23',
      desc: '',
      wordUrl: './forms/มาตรา 23 แบบพิมพ์.docx',
      pdfUrl: ''
    },
    {
      id: 'form-7',
      title: 'หนังสือขอตรวจสอบกล้องวงจรปิด ธนาคาร',
      category: 'กล้องวงจรปิด/หมายเรียก',
      desc: '',
      wordUrl: './forms/หนังสือขอตรวจสอบกล้องวงจรปิด ธนาคาร.docx',
      pdfUrl: ''
    },
    {
      id: 'form-8',
      title: 'หนังสือขอตรวจสอบกล้องวงจรปิด ร้านสะดวกซื้อ',
      category: 'กล้องวงจรปิด/หมายเรียก',
      desc: '',
      wordUrl: './forms/หนังสือขอตรวจสอบกล้องวงจรปิด ร้านสะดวกซื้อ.docx',
      pdfUrl: ''
    },
    {
      id: 'form-9',
      title: 'หนังสือขอตรวจสอบกล้องวงจรปิด ห้างสรรพสินค้า',
      category: 'กล้องวงจรปิด/หมายเรียก',
      desc: '',
      wordUrl: './forms/หนังสือขอตรวจสอบกล้องวงจรปิด ห้างสรรพสินค้า.docx',
      pdfUrl: ''
    },
    {
      id: 'form-10',
      title: 'หมายเรียกพยานวัตถุ กล้องวงจรปิด',
      category: 'กล้องวงจรปิด/หมายเรียก',
      desc: '',
      wordUrl: './forms/หมายเรียกพยานวัตถุ กล้องวงจรปิด.docx',
      pdfUrl: ''
    },
    {
      id: 'form-11',
      title: 'หนังสือส่งตรวจปัสสาวะ แบบใหม่',
      category: 'ส่งตรวจปัสสาวะ',
      desc: '',
      wordUrl: './forms/หนังสือส่งตรวจปัสสาวะ แบบใหม่.docx',
      pdfUrl: './forms/หนังสือส่งตรวจปัสสาวะ แบบใหม่.pdf'
    },
    {
      id: 'form-12',
      title: 'กระดาษเปล่า',
      category: 'แบบฟอร์มทั่วไป',
      desc: '',
      wordUrl: './forms/กระดาษเปล่า.docx',
      pdfUrl: './forms/กระดาษเปล่า.pdf'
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

    const getCatStyle = (cat) => {
      if (cat === 'ตรวจค้น/ตรวจยึด') return { icon: '📋', chip: 'bg-amber-500/12 text-amber-400 border-amber-500/30', iconBg: 'bg-amber-500/15 border-amber-500/30' };
      if (cat === 'มาตรา 22 / 23') return { icon: '⚖️', chip: 'bg-indigo-500/12 text-indigo-400 border-indigo-500/30', iconBg: 'bg-indigo-500/15 border-indigo-500/30' };
      if (cat === 'กล้องวงจรปิด/หมายเรียก') return { icon: '📹', chip: 'bg-sky-500/12 text-sky-400 border-sky-500/30', iconBg: 'bg-sky-500/15 border-sky-500/30' };
      if (cat === 'ส่งตรวจปัสสาวะ') return { icon: '🧪', chip: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/30', iconBg: 'bg-emerald-500/15 border-emerald-500/30' };
      return { icon: '📄', chip: 'bg-slate-500/15 app-muted app-border', iconBg: 'bg-slate-500/15 app-border' };
    };

    container.innerHTML = `
      <div class="space-y-4">
        <!-- แผงหัวข้อ ค้นหา และตัวกรองหมวดหมู่ -->
        <div class="dash-card space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-lg shrink-0">📁</div>
              <div class="min-w-0">
                <h2 class="font-bold text-sm sm:text-base leading-tight truncate">คลังแบบฟอร์มเอกสาร</h2>
                <p class="text-[11px] app-muted truncate">แตะเพื่อดาวน์โหลด Word หรือเปิดดูไฟล์ PDF</p>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
              ${list.length} รายการ
            </span>
          </div>

          <input id="forms-search-input" type="text" class="field-input"
            value="${App.escapeHtml(state.query)}"
            placeholder="🔍 ค้นหาชื่อแบบฟอร์ม..."
            oninput="App.dashboard.setQuery(this.value)" />

          <!-- ปุ่มกรองหมวดหมู่แบบกะทัดรัด -->
          <div class="flex flex-wrap gap-1.5">
            ${categories.map(cat => {
              const active = state.category === cat;
              const label = cat === 'all' ? 'ทั้งหมด' : cat;
              return `
                <button type="button" onclick="App.dashboard.setCategory('${App.escapeHtml(cat)}')"
                  class="px-3 py-1.5 rounded-full text-xs font-semibold border transition active:scale-95 ${active
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold shadow-sm'
                    : 'app-border app-muted hover:border-emerald-500/40'}">
                  ${App.escapeHtml(label)}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- รายการการ์ดแบบฟอร์ม (สไตล์โมเดิร์น สบายตา แถวละ 2 ปุ่มสูงสุด) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${list.length ? list.map(f => {
            const st = getCatStyle(f.category);
            return `
             <div class="dash-card !p-3.5 sm:!p-4 flex flex-col justify-between gap-3">
                <div class="flex items-start justify-between gap-2.5">
                  <div class="flex items-start gap-3 min-w-0 flex-1">
                    <div class="w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 ${st.iconBg}">
                      ${st.icon}
                    </div>
                    <div class="min-w-0 flex-1 space-y-1">
                      <h3 class="font-bold text-sm leading-snug">${App.escapeHtml(f.title)}</h3>
                      <div class="flex flex-wrap items-center gap-1.5">
                        ${f.category ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold border ${st.chip}">${App.escapeHtml(f.category)}</span>` : ''}
                      </div>
                      ${f.desc ? `<p class="text-xs app-muted leading-relaxed pt-0.5">${App.escapeHtml(f.desc)}</p>` : ''}
                    </div>
                  </div>
               ${f.pdfUrl ? `
                    <button type="button" onclick="App.dashboard.previewPdf('${f.id}')" title="เปิดดูไฟล์ PDF"
                      class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-rose-500/35 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 active:scale-95 transition flex items-center gap-1">
                      <span>👁️</span><span>PDF</span>
                    </button>
                  ` : (f.wordUrl ? `
                    <button type="button" onclick="App.dashboard.previewWord('${f.id}')" title="ดูตัวอย่างเอกสาร Word"
                      class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-blue-500/35 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 active:scale-95 transition flex items-center gap-1">
                      <span>👁️</span><span>Word</span>
                    </button>
                  ` : '')}
                </div>

               <!-- ปุ่มดาวน์โหลด Word / PDF -->
                <div class="flex items-center gap-2 pt-2.5 border-t app-border">
                  ${f.wordUrl ? `
                    <button type="button" onclick="App.dashboard.downloadFile('${f.id}', 'word')"
                      class="flex-1 py-2 px-3 rounded-xl text-xs font-bold border border-blue-500/35 bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 active:scale-[0.98] transition flex items-center justify-center gap-1.5">
                      <span>📘</span><span>ดาวน์โหลด Word</span>
                    </button>
                  ` : ''}
                  ${f.pdfUrl ? `
                    <button type="button" onclick="App.dashboard.downloadFile('${f.id}', 'pdf')"
                      class="flex-1 py-2 px-3 rounded-xl text-xs font-bold border border-rose-500/35 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 active:scale-[0.98] transition flex items-center justify-center gap-1.5">
                      <span>📕</span><span>ดาวน์โหลด PDF</span>
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('') : `
            <div class="md:col-span-2 dash-card text-center py-8 app-muted text-sm">
              ไม่พบแบบฟอร์มตามคำค้นหาที่เลือก
            </div>
          `}
        </div>
      </div>
    `;
  }

 function previewWord(id) {
    const f = FORMS_LIST.find(item => item.id === id);
    if (!f || !f.wordUrl) return;

    const absUrl = new URL(f.wordUrl, window.location.href).href;
    const encodedSrc = encodeURIComponent(absUrl);
    const embedUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodedSrc}`;
    const fullViewUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodedSrc}`;

    const html = `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs app-muted">ตัวอย่างเอกสารผ่าน Microsoft Office Online</span>
          <div class="flex items-center gap-2">
            <a href="${fullViewUrl}" target="_blank" rel="noopener"
              class="px-3 py-1.5 rounded-xl text-xs font-bold border border-sky-500/40 bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 transition">
              ⛶ เปิดเต็มจอ
            </a>
           <button type="button" onclick="App.dashboard.downloadFile('${f.id}', 'word')"
              class="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition">
              📘 ดาวน์โหลด Word
            </button>
          </div>
        </div>
        <div class="rounded-xl overflow-hidden border app-border bg-white">
          <iframe src="${embedUrl}" class="w-full h-[68vh] border-0" loading="lazy"></iframe>
        </div>
      </div>
    `;

    App.openModal(`ตัวอย่างเอกสาร: ${f.title}`, html);
  }

  async function downloadFile(id, type) {
    const f = FORMS_LIST.find(item => item.id === id);
    if (!f) return;
    const url = type === 'pdf' ? f.pdfUrl : f.wordUrl;
    if (!url) return;

    const encodedUrl = encodeURI(url);
    const fileName = url.split('/').pop() || (type === 'pdf' ? 'document.pdf' : 'document.docx');
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    // บน iPhone / iPad: เปิดหน้าต่างบันทึก/แชร์ไฟล์ของ iOS (มีปุ่มกากบาท X ปิดกลับหน้าแบบฟอร์มได้ทันที)
    if (isIOS) {
      try {
        App.showToast('กำลังเตรียมไฟล์...', 'info');
        const res = await fetch(encodedUrl);
        if (!res.ok) throw new Error('Fetch failed');
        const blob = await res.blob();
        const mime = type === 'pdf'
          ? 'application/pdf'
          : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        const file = new File([blob], fileName, { type: mime });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: f.title });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      // กรณีสำรองบน iOS: เปิดผ่านแท็บซ้อน (จะมีปุ่ม "เสร็จสิ้น" มุมซ้ายบนให้กดกลับแอป)
      window.open(encodedUrl, '_blank', 'noopener');
      return;
    }

    // Android และคอมพิวเตอร์: ดาวน์โหลดลงเครื่องตามปกติ
    const a = document.createElement('a');
    a.href = encodedUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

function closePdfPreview() {
    const overlay = document.getElementById('pdf-preview-overlay');
    if (overlay) overlay.remove();
    document.body.style.overflow = '';
  }

  function reloadPdfPreview() {
    const frame = document.getElementById('pdf-preview-iframe');
    if (frame && frame.dataset.src) {
      frame.src = frame.dataset.src;
    }
  }

  function previewPdf(id) {
    const f = FORMS_LIST.find(item => item.id === id);
    if (!f || !f.pdfUrl) return;

    closePdfPreview();

    const absUrl = new URL(f.pdfUrl, window.location.href).href;
    const viewerUrl = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(absUrl)}`;

    const overlay = document.createElement('div');
    overlay.id = 'pdf-preview-overlay';
    overlay.className = 'fixed inset-0 z-[60] bg-slate-950 flex flex-col';
    overlay.innerHTML = `
      <div class="flex items-center justify-between gap-2 px-3 pb-2.5 bg-slate-900 border-b border-slate-800 shrink-0"
           style="padding-top: max(0.75rem, env(safe-area-inset-top));">
        <div class="min-w-0 flex-1 flex items-center gap-2">
          <span class="text-base shrink-0">📕</span>
          <h3 class="font-bold text-sm text-white truncate">${App.escapeHtml(f.title)}</h3>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="App.dashboard.reloadPdfPreview()" title="โหลดหน้าเอกสารใหม่"
            class="w-9 h-9 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 active:scale-95 transition flex items-center justify-center text-sm font-bold">
            ↻
          </button>
          <button type="button" onclick="App.dashboard.downloadFile('${f.id}', 'pdf')" title="ดาวน์โหลด PDF"
            class="px-2.5 h-9 rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 active:scale-95 transition flex items-center gap-1 text-xs font-bold">
            <span>⬇️</span><span>โหลด</span>
          </button>
          <button type="button" onclick="App.dashboard.closePdfPreview()" aria-label="ปิดตัวอย่าง PDF"
            class="w-9 h-9 rounded-xl bg-rose-600 hover:bg-rose-500 text-white active:scale-95 transition flex items-center justify-center text-base font-bold shadow">
            ✕
          </button>
        </div>
      </div>
      <div class="flex-1 relative bg-slate-900">
        <div class="absolute inset-0 flex items-center justify-center text-xs text-slate-400 pointer-events-none">
          กำลังโหลดตัวอย่างเอกสาร PDF...
        </div>
        <iframe id="pdf-preview-iframe"
          src="${viewerUrl}"
          data-src="${viewerUrl}"
          class="relative z-10 w-full h-full border-0 bg-transparent"
          allow="fullscreen"></iframe>
      </div>
    `;

    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
  }

  return {
    render,
    previewWord,
    previewPdf,
    closePdfPreview,
    reloadPdfPreview,
    downloadFile,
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
