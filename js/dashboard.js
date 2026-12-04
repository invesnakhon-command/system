App.dashboard = (function () {
  const TEMPLATE_PATH = './seizure-template.docx';

 // รายชื่อเวรสืบสวน (ใช้เฉพาะในหน้าแบบฟอร์ม)
  const SQUAD_ROSTER = [
    'ร.ต.อ.อุเทน  รินธิจักร์ รอง สว.สส.สภ.เมืองนศ.',
    'ร.ต.อ.ชรินทร์  เหล็มโส๊ะ รอง สว.สส.สภ.เมืองนศ.',
    'ร.ต.อ.กิตติภู  ลือลั่น รอง สว.สส.สภ.เมืองนศ.',
    'ร.ต.ท.สมคิด  รักไทย',
    'ร.ต.ท.บรรเทิง  สุขหอม',
    'ร.ต.ท.วันชัย  อุปการแก้ว',
    'ด.ต.ชิตินทรีย์  ธัญญาพืช',
    'ด.ต.สันติชัย  ศรีทองเพิง',
    'ด.ต.เจริญวุฒิ  นนทฤทธิ์',
    'ด.ต.อานุภาพ  สุขทอง',
    'ด.ต.ธีรยุทร  กาญวัฒนะกิจ',
    'ด.ต.พงศกร  บุญเต็ม',
    'ด.ต.พิสิฐ  บุญทอง',
    'จ.ส.ต.จักษณ์เทพ  มณีฉาย',
    'จ.ส.ต.วิทยานนท์  เพ็งจันทร์',
    'ส.ต.อ.ธรรมราช  ลิมปรังษี',
    'ส.ต.อ.ศุภกร  วัตตธรรม',
    'ส.ต.อ.สุกฤษฎิ์  เพ็ชรสงฆ์'
  ];
  let customTemplateBuffer = null;
  let customTemplateName = '';

  function createEmptyForm() {
    return {
      date: App.getTodayIso(),
      time: App.getNowTime(),
      location: '',
      officers: [''],
      items: [{ desc: '', qty: '' }],
      ownerPrefix: 'นาย',
      ownerName: '',
      ownerAge: '',
      ownerAddress: '',
      circumstances: ''
    };
  }

  let form = createEmptyForm();

  // จัดรูปแบบวันเวลาภาษาไทย เช่น วันที่ 24 มี.ค.68 เวลา 15.00 น.
  function formatSeizureDateTime(isoDate, timeStr) {
    const parts = [];
    if (isoDate) {
      const [y, m, d] = isoDate.split('-').map(Number);
      if (y && m && d) {
        const shortYear = String(y + 543).slice(-2);
        parts.push(`วันที่ ${d} ${App.THAI_MONTHS_SHORT[m - 1]}${shortYear}`);
      }
    }
    if (timeStr && timeStr.trim()) {
      parts.push(`เวลา ${timeStr.trim().replace(':', '.')} น.`);
    }
    return parts.join(' ');
  }

 // จัดรูปแบบรายชื่อเจ้าพนักงาน: รองรับทั้งแยกช่องและพิมพ์คั่นด้วย "," แล้วจัดคั่นด้วย ", " และก่อนคนสุดท้ายใช้ " และ "
  function formatOfficers(list) {
    const valid = list
      .flatMap(s => String(s || '').split(','))
      .map(s => s.trim())
      .filter(Boolean);
    if (valid.length === 0) return '';
    if (valid.length === 1) return valid[0];
    if (valid.length === 2) return `${valid[0]} และ ${valid[1]}`;
    return `${valid.slice(0, -1).join(', ')} และ ${valid[valid.length - 1]}`;
  }

  // จัดรูปแบบรายการของกลาง: ขึ้นบรรทัดใหม่ 1., 2., 3. อัตโนมัติ
  function formatSeizedItems(items) {
    const valid = items
      .map(it => {
        const desc = (it.desc || '').trim();
        const qty = (it.qty || '').trim();
        if (!desc && !qty) return '';
        if (!qty) return desc;
        const qtyText = /^จำนวน/.test(qty) ? qty : `จำนวน ${qty}`;
        return desc ? `${desc} ${qtyText}` : qtyText;
      })
      .filter(Boolean);
    return valid.map((text, idx) => `${idx + 1}. ${text}`).join('\n');
  }

  // ประกอบข้อความ "ตรวจยึดได้จาก"
  function formatSeizedFrom() {
    const prefix = (form.ownerPrefix || '').trim();
    const name = (form.ownerName || '').trim();
    const age = (form.ownerAge || '').trim();
    const addr = (form.ownerAddress || '').trim();
    const parts = [];
    if (name) parts.push(`${prefix}${name}`);
    if (age) parts.push(`อายุ ${age} ปี`);
    if (addr) parts.push(/^ที่อยู่/.test(addr) ? addr : `ที่อยู่ ${addr}`);
    return parts.join(' ');
  }

  function buildTemplateData() {
    return {
      datetime: formatSeizureDateTime(form.date, form.time),
      location: form.location.trim(),
      officers: formatOfficers(form.officers),
      seized_items: formatSeizedItems(form.items),
      seized_from: formatSeizedFrom(),
      circumstances: form.circumstances.trim(),
      owner_name: form.ownerName.trim() || '                        '
    };
  }

  function buildA4Html(data) {
    const esc = App.escapeHtml;
    const witnessRows = Array.from({ length: 5 }, () => `
      <div>(ลงชื่อ)....................................................ตรวจยึด/พยาน</div>
      <div>(ลงชื่อ)....................................................ตรวจยึด/พยาน</div>
    `).join('');

    return `
      <div class="doc-title">บันทึกการตรวจยึด</div>
      <div class="doc-row"><span class="doc-label">วัน เดือน ปี เวลา</span>  ${esc(data.datetime || '-')}</div>
      <div class="doc-row"><span class="doc-label">สถานที่ตรวจยึด</span>  ${esc(data.location || '-')}</div>
      <div class="doc-row"><span class="doc-label">นามเจ้าพนักงานผู้ตรวจยึด</span>  ${esc(data.officers || '-')}</div>
      <div class="doc-row"><span class="doc-label">ได้ร่วมกันทำการตรวจยึด</span>\n${esc(data.seized_items || '-')}</div>
      <div class="doc-row"><span class="doc-label">ตรวจยึดได้จาก</span>  ${esc(data.seized_from || '-')}</div>
      <div class="doc-row"><span class="doc-label">พฤติการณ์ในการตรวจยึดกล่าวคือ</span>  ${esc(data.circumstances || '-')}</div>

      <div class="doc-sig-block">
        <div>(ลงชื่อ)......................................................................................ผู้ครอบครอง/ยินยอมสมัครใจให้ตรวจยึด</div>
        <div style="padding-left: 72px; margin-bottom: 10px;">( ${esc(data.owner_name)} )</div>
        <div class="doc-sig-grid">
          <div>(ลงชื่อ)....................................................หน.ชุดตรวจยึด</div>
          <div>(ลงชื่อ)....................................................ตรวจยึด/พยาน</div>
          ${witnessRows}
        </div>
      </div>
    `;
  }

  function refreshLiveHints() {
    const dtEl = document.getElementById('seizure-dt-preview');
    if (dtEl) dtEl.textContent = formatSeizureDateTime(form.date, form.time) || '-';
    const offEl = document.getElementById('seizure-officers-preview');
    if (offEl) offEl.textContent = formatOfficers(form.officers) || '-';
    const fromEl = document.getElementById('seizure-from-preview');
    if (fromEl) fromEl.textContent = formatSeizedFrom() || '-';
  }

  function render() {
    const container = document.getElementById('tab-dashboard');
    if (!container) return;

    const data = buildTemplateData();

    container.innerHTML = `
      <div class="space-y-4">
        <!-- หัวข้อแบบฟอร์ม -->
        <div class="app-surface border app-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-xl">📄</div>
            <div>
              <h2 class="font-bold text-base leading-tight">แบบฟอร์มบันทึกการตรวจยึด</h2>
              <p class="text-xs app-muted">กรอกข้อมูลเพื่อส่งออกไฟล์ Word (.docx) ตามต้นฉบับ หรือสั่งพิมพ์ขนาด A4</p>
            </div>
          </div>
          <label class="px-3 py-1.5 rounded-xl text-xs font-semibold border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 cursor-pointer transition">
            📎 ${customTemplateName ? `ใช้ไฟล์: ${App.escapeHtml(customTemplateName)}` : 'เลือกไฟล์ต้นฉบับ .docx (ถ้าต้องการแทนที่)'}
            <input type="file" accept=".docx" class="hidden" onchange="App.dashboard.loadCustomTemplate(this)" />
          </label>
        </div>

        <div class="app-surface border app-border rounded-2xl p-3 sm:p-4 flex flex-col gap-3">
          <!-- 1. วัน เดือน ปี เวลา -->
          <div class="tone-dark accent-green space-y-2">
            <div class="flex items-center justify-between gap-2">
              <label class="font-bold text-sm">1. วัน เดือน ปี เวลา</label>
              <button type="button" onclick="App.dashboard.setNow()" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 whitespace-nowrap">เวลาปัจจุบัน</button>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input type="date" class="field-input" value="${form.date}" oninput="App.dashboard.updateField('date', this.value)" />
              <input type="time" class="field-input" value="${form.time}" oninput="App.dashboard.updateField('time', this.value)" />
            </div>
            <div class="text-xs app-muted">รูปแบบที่จะแสดงในเอกสาร: <span id="seizure-dt-preview" class="text-emerald-400 font-semibold">${App.escapeHtml(data.datetime || '-')}</span></div>
          </div>

          <!-- 2. สถานที่ตรวจยึด -->
          <div class="tone-light accent-green">
            <label class="block font-bold text-sm mb-2">2. สถานที่ตรวจยึด</label>
            <input type="text" class="field-input" value="${App.escapeHtml(form.location)}"
              placeholder="เช่น บ้านเลขที่ 4/66 ซ.รุ่งเรือง ต.ในเมือง อ.เมือง จว.นศ."
              oninput="App.dashboard.updateField('location', this.value)" />
          </div>

          <!-- 3. นามเจ้าพนักงานผู้ตรวจยึด -->
          <div class="tone-dark accent-green space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <label class="font-bold text-sm">3. นามเจ้าพนักงานผู้ตรวจยึด</label>
              <button type="button" onclick="App.dashboard.addOfficer()" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 whitespace-nowrap">+ เพิ่มเจ้าพนักงาน</button>
            </div>

            <div class="space-y-2">
              ${form.officers.map((off, i) => `
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold text-emerald-400 w-5 shrink-0">${i + 1}.</span>
                  <input type="text" class="field-input flex-1" value="${App.escapeHtml(off)}"
                    placeholder="ยศ ชื่อ-สกุล ตำแหน่ง (เช่น ร.ต.อ.ชรินทร์ เหล็มโส๊ะ รอง สว.สส.สภ.เมือง นศ.)"
                    oninput="App.dashboard.updateOfficer(${i}, this.value)" />
                  ${form.officers.length > 1 ? `<button type="button" onclick="App.dashboard.removeOfficer(${i})" class="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                </div>
              `).join('')}
            </div>

            <!-- เลือกด่วนจากรายชื่อชุดสืบสวน -->
            <div class="pt-1 border-t app-border">
              <div class="text-[11px] app-muted mb-1.5">แตะเพื่อเพิ่มจากรายชื่อชุดสืบสวน:</div>
             <div class="flex flex-wrap gap-1.5">
                ${SQUAD_ROSTER.map((name, idx) => {
                  const parts = name.trim().split(/\s+/);
                  const shortLabel = parts.slice(0, 2).join(' ');
                  return `
                    <button type="button" onclick="App.dashboard.quickAddOfficer(${idx})"
                      class="px-2 py-1 rounded-lg text-[11px] font-medium border border-emerald-500/35 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition">
                      + ${App.escapeHtml(shortLabel)}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="text-xs app-muted">รูปแบบส่งออก: <span id="seizure-officers-preview" class="text-emerald-400">${App.escapeHtml(data.officers || '-')}</span></div>
          </div>

          <!-- 4. ได้ร่วมกันทำการตรวจยึด (รายการของกลาง) -->
          <div class="tone-light accent-green space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <label class="font-bold text-sm">4. ได้ร่วมกันทำการตรวจยึด (รายการของกลาง)</label>
              <button type="button" onclick="App.dashboard.addItem()" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 whitespace-nowrap">+ เพิ่มรายการ</button>
            </div>
            <div class="space-y-2">
              ${form.items.map((it, i) => `
                <div class="p-2.5 rounded-xl border app-border space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-emerald-400">รายการที่ ${i + 1}</span>
                    ${form.items.length > 1 ? `<button type="button" onclick="App.dashboard.removeItem(${i})" class="px-2 py-0.5 rounded-lg bg-red-500/20 text-red-400 text-xs">ลบ</button>` : ''}
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input type="text" class="field-input sm:col-span-3" value="${App.escapeHtml(it.desc)}"
                      placeholder="รายละเอียดของกลาง (ยี่ห้อ รุ่น สี ตำหนิ...)"
                      oninput="App.dashboard.updateItem(${i}, 'desc', this.value)" />
                    <input type="text" class="field-input sm:col-span-1" value="${App.escapeHtml(it.qty)}"
                      placeholder="จำนวน (เช่น 1 คัน)"
                      oninput="App.dashboard.updateItem(${i}, 'qty', this.value)" />
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 5. ตรวจยึดได้จาก -->
          <div class="tone-dark accent-green space-y-2.5">
            <label class="block font-bold text-sm">5. ตรวจยึดได้จาก (ผู้ครอบครอง/เจ้าของ)</label>
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div class="sm:col-span-3">
                <label class="block text-[11px] app-muted mb-1">คำนำหน้า</label>
                <select class="field-input" onchange="App.dashboard.updateField('ownerPrefix', this.value)">
                  ${['นาย', 'นาง', 'น.ส.', 'ด.ช.', 'ด.ญ.', ''].map(p => `
                    <option value="${p}" ${form.ownerPrefix === p ? 'selected' : ''}>${p || '(ไม่ระบุ)'}</option>
                  `).join('')}
                </select>
              </div>
              <div class="sm:col-span-6">
                <label class="block text-[11px] app-muted mb-1">ชื่อ - นามสกุล (จะนำไปใส่ใต้ช่องลงชื่ออัตโนมัติ)</label>
                <input type="text" class="field-input" value="${App.escapeHtml(form.ownerName)}"
                  placeholder="เช่น อุทิศ อุปการแก้ว"
                  oninput="App.dashboard.updateField('ownerName', this.value)" />
              </div>
              <div class="sm:col-span-3">
                <label class="block text-[11px] app-muted mb-1">อายุ (ปี)</label>
                <input type="number" class="field-input" value="${App.escapeHtml(form.ownerAge)}"
                  placeholder="เช่น 27"
                  oninput="App.dashboard.updateField('ownerAge', this.value)" />
              </div>
            </div>
            <div>
              <label class="block text-[11px] app-muted mb-1">ที่อยู่ / สถานะ</label>
              <input type="text" class="field-input" value="${App.escapeHtml(form.ownerAddress)}"
                placeholder="เช่น บ้านเลขที่ 12/2 ซ.คอกวัว ถ.ราชดำเนิน ต.ในเมือง อ.เมือง จว.นศ. ซึ่งเป็นเจ้าของบ้าน..."
                oninput="App.dashboard.updateField('ownerAddress', this.value)" />
            </div>
            <div class="text-xs app-muted">รูปแบบส่งออก: <span id="seizure-from-preview" class="text-emerald-400">${App.escapeHtml(data.seized_from || '-')}</span></div>
          </div>

          <!-- 6. พฤติการณ์ในการตรวจยึดกล่าวคือ -->
          <div class="tone-light accent-green">
            <label class="block font-bold text-sm mb-2">6. พฤติการณ์ในการตรวจยึดกล่าวคือ</label>
            <textarea rows="8" class="field-input"
              placeholder="พิมพ์รายละเอียดเหตุการณ์และพฤติการณ์ในการตรวจยึด..."
              oninput="App.dashboard.updateField('circumstances', this.value)">${App.escapeHtml(form.circumstances)}</textarea>
          </div>

          <!-- ปุ่มควบคุม -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <button type="button" onclick="App.dashboard.downloadDocx()"
              class="py-3 px-4 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center justify-center gap-2">
              <span>📄</span><span>ดาวน์โหลดไฟล์ Word (.docx)</span>
            </button>
            <button type="button" onclick="App.dashboard.openPrintPreview()"
              class="py-3 px-4 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white transition flex items-center justify-center gap-2">
              <span>🖨️</span><span>พิมพ์ / ดูตัวอย่าง (A4)</span>
            </button>
            <button type="button" onclick="App.dashboard.resetForm()"
              class="py-3 px-4 rounded-xl font-semibold text-sm border app-border app-muted hover:text-red-400 hover:border-red-400/50 transition">
              🔄 ล้างฟอร์ม
            </button>
          </div>
        </div>
      </div>
    `;
  }

  async function downloadDocx() {
    if (typeof window.PizZip === 'undefined' || typeof window.docxtemplater === 'undefined' || typeof window.saveAs === 'undefined') {
      App.showToast('กำลังโหลดไลบรารีสร้างไฟล์ Word กรุณารอสักครู่แล้วลองใหม่', 'error');
      return;
    }

    try {
      let arrayBuffer = customTemplateBuffer;
      if (!arrayBuffer) {
        const res = await fetch(`${TEMPLATE_PATH}?v=${Date.now()}`);
        if (!res.ok) {
          App.showToast('ไม่พบไฟล์ seizure-template.docx ในระบบ กรุณาอัปโหลดไฟล์ต้นฉบับหรือกดปุ่ม "เลือกไฟล์ต้นฉบับ .docx" ด้านบน', 'error');
          return;
        }
        arrayBuffer = await res.arrayBuffer();
      }

      const zip = new window.PizZip(arrayBuffer);
      const doc = new window.docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        nullGetter: () => ''
      });

      doc.render(buildTemplateData());

      const out = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });

      const dateTag = (form.date || App.getTodayIso()).replace(/-/g, '');
      window.saveAs(out, `บันทึกการตรวจยึด_${dateTag}.docx`);
      App.showToast('สร้างและดาวน์โหลดไฟล์ Word (.docx) สำเร็จ');
    } catch (err) {
      console.error(err);
      App.showToast('สร้างไฟล์ Word ไม่สำเร็จ กรุณาตรวจสอบตัวแปร {...} ในไฟล์ต้นฉบับ', 'error');
    }
  }

  function openPrintPreview() {
    const data = buildTemplateData();
    const a4Content = buildA4Html(data);

    const modalHtml = `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs app-muted">ตัวอย่างหน้ากระดาษ A4 (ตรวจสอบข้อความก่อนสั่งพิมพ์)</span>
          <button type="button" onclick="App.dashboard.printNow()"
            class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
            🖨️ สั่งพิมพ์ทันที (Print)
          </button>
        </div>
        <div class="overflow-x-auto bg-slate-900/40 p-2 sm:p-4 rounded-xl border app-border">
          <div class="a4-paper">${a4Content}</div>
        </div>
      </div>
    `;
    App.openModal('ดูตัวอย่างก่อนพิมพ์ (A4) — บันทึกการตรวจยึด', modalHtml);
  }

  function printNow() {
    const data = buildTemplateData();
    let sheet = document.getElementById('seizure-print-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'seizure-print-sheet';
      sheet.className = 'a4-paper hidden';
      document.body.appendChild(sheet);
    }
    sheet.innerHTML = buildA4Html(data);
    window.print();
  }

  return {
    render,
    updateField(key, val) {
      form[key] = val;
      refreshLiveHints();
    },
    setNow() {
      form.date = App.getTodayIso();
      form.time = App.getNowTime();
      render();
    },
    addOfficer() {
      form.officers.push('');
      render();
    },
    updateOfficer(idx, val) {
      form.officers[idx] = val;
      refreshLiveHints();
    },
    removeOfficer(idx) {
      form.officers.splice(idx, 1);
      render();
    },
    quickAddOfficer(rosterIdx) {
      const name = SQUAD_ROSTER[rosterIdx];
      if (!name) return;
      if (form.officers.includes(name)) {
        App.showToast('มีรายชื่อนี้อยู่ในรายการแล้ว', 'info');
        return;
      }
      const emptyIdx = form.officers.findIndex(s => !s.trim());
      if (emptyIdx >= 0) form.officers[emptyIdx] = name;
      else form.officers.push(name);
      render();
    },
    addItem() {
      form.items.push({ desc: '', qty: '' });
      render();
    },
    updateItem(idx, key, val) {
      form.items[idx][key] = val;
    },
    removeItem(idx) {
      form.items.splice(idx, 1);
      render();
    },
    loadCustomTemplate(input) {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        customTemplateBuffer = e.target.result;
        customTemplateName = file.name;
        render();
        App.showToast(`โหลดไฟล์ต้นฉบับ "${file.name}" พร้อมใช้งานแล้ว`);
      };
      reader.readAsArrayBuffer(file);
    },
    downloadDocx,
    openPrintPreview,
    printNow,
    resetForm() {
      form = createEmptyForm();
      render();
      App.showToast('ล้างฟอร์มบันทึกการตรวจยึดเรียบร้อยแล้ว', 'info');
    }
  };
})();
