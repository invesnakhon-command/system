App.reports = (function () {
  const INVESTIGATORS = [
    'พ.ต.ท.ธนาธร พันธ์ชู',
    'พ.ต.ท.สุวิทย์ นวลสง',
    'พ.ต.ท.เปรมศักดิ์ รักษาแสง',
    'พ.ต.ท.อัครเดช พงศ์พรหม',
    'พ.ต.ท.ยิ่งยง ช่วยกิจ',
    'พ.ต.ท.ถาวร จันทระพงษ์',
    'พ.ต.ท.วงศธร ดุลเภรีย์',
    'พ.ต.ท.กล้าหาญ ใจกระจ่าง',
    'พ.ต.ท.ประสิทธิ์ ดำนุ้ย',
    'พ.ต.ท.อภินันท์ พลศร',
    'พ.ต.ต.เริงชัย ขาวเรือง',
    'พ.ต.ต.จรินทร์ หลีเอบ',
    'พ.ต.ต.หญิงนาลิน ปรีชาชาญ',
    'พ.ต.ต.สุวัฒน์ แดงเอียด',
    'พ.ต.ต.รักเกียรติ โชติศักดิ์',
    'พ.ต.ต.พิเชษฐ์ เรียบร้อย',
    'พ.ต.ต.ภิญญา ทิมรัตน์',
    'พ.ต.ต.สราวุธ ดำจันทร์',
    'พ.ต.ต.จีรวุฒิ อักษรกุล',
    'พ.ต.ต.ภักดิ์พล ดีเจย',
    'ร.ต.อ.หญิงน้ำฝน โพธิ์ปลอด',
    'ร.ต.อ.เจตน์สฤษฏิ์ ชูสุวรรณ์',
    'ร.ต.ท.ธนพงษ์ พัฒนรักษ์',
    'ร.ต.ท.ณัฐดนัย คงประสม',
    'ร.ต.ท.ณัฐพงค์ คงยัง',
    'ร.ต.ท.ฉกาจ ชุมเปีย',
    'ร.ต.ท.อธิเบต พุทธรอด',
    'ร.ต.ท.พงศกร รัตนาวสี',
    'ร.ต.ท.หญิงบัณฑิตา ชลารัตน์',
    'ร.ต.ท.หญิงอภิศยา ไชยพูล',
    'ร.ต.ท.นัฐวุฒิ แก่นจตุรัส',
    'ร.ต.ท.วัชระ ล่องแก้ว',
    'ร.ต.ท.เอกพล จุ้ยส่องแก้ว',
    'ร.ต.ต.สุริยา แปลงจะโปะ',
    'ร.ต.ต.เทวกุล เทวเดช'
  ];

  const DETECTIVES = [
    'ร.ต.อ.อุเทนฯ',
    'ร.ต.อ.ชรินทร์ฯ',
    'ร.ต.อ.กิตติภูฯ',
    'ร.ต.อ.พิตรพิบูลฯ',
    'ร.ต.ท.สมคิดฯ',
    'ร.ต.ท.บรรเทิงฯ',
    'ด.ต.สุชาติฯ',
    'ด.ต.ชิตินทรีย์ฯ',
    'ด.ต.สันติชัยฯ',
    'ด.ต.เจริญวุฒิฯ',
    'ด.ต.อานุภาพฯ',
    'ด.ต.ธีรยุทรฯ',
    'ด.ต.พงศกรฯ',
    'ด.ต.พิสิฐฯ',
    'จ.ส.ต.จักษณ์เทพฯ',
    'จ.ส.ต.วิทยานนท์ฯ',
    'ส.ต.อ.ธรรมราชฯ',
    'ส.ต.อ.ศุภกรฯ',
    'ส.ต.อ.สุกฤษฎิ์ฯ'
  ];

  const SQUADS = [
    {
      id: 'ชป.1',
      emoji: '🥷',
      active: 'bg-emerald-500/20 border-emerald-400 text-emerald-400 ring-1 ring-emerald-400/40 shadow-sm',
      idle: 'app-border app-muted hover:border-emerald-500/50',
      badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35'
    },
    {
      id: 'ชป.2',
      emoji: '🧛',
      active: 'bg-amber-500/20 border-amber-400 text-amber-400 ring-1 ring-amber-400/40 shadow-sm',
      idle: 'app-border app-muted hover:border-amber-500/50',
      badge: 'bg-amber-500/15 text-amber-400 border-amber-500/35'
    },
    {
      id: 'ชป.3',
      emoji: '🕵️',
      active: 'bg-rose-500/20 border-rose-400 text-rose-400 ring-1 ring-rose-400/40 shadow-sm',
      idle: 'app-border app-muted hover:border-rose-500/50',
      badge: 'bg-rose-500/15 text-rose-400 border-rose-500/35'
    }
  ];

  function emptyForm() {
    return {
      editId: null,
      handoverDate: App.getTodayIso(),
      subject: '',
      squad: '',
      detective: '',
      investigator: '',
      evidencePhoto: ''
    };
  }

  let form = emptyForm();
  const filter = { query: '', squad: 'all' };
  let confirmDeleteId = null;

  function stripRank(str) {
    return String(str || '')
      .trim()
      .replace(/^(ว่าที่\s*)?(พล\.?\s*ต\.?\s*[อทต]\.?|พ\.?\s*ต\.?\s*[อทต]\.?|ร\.?\s*ต\.?\s*[อทต]\.?|จ\.?\s*ส\.?\s*ต\.?|ด\.?\s*ต\.?|ส\.?\s*ต\.?\s*[อทต]\.?)\s*(หญิง\s*)?/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function parseDetectiveInput(val) {
    const commaParts = String(val || '').split(',');
    const picked = commaParts.slice(0, -1).map(s => s.trim()).filter(Boolean);
    let tail = (commaParts[commaParts.length - 1] || '').trimStart();

    let matched = true;
    while (matched && tail) {
      matched = false;
      const found = DETECTIVES.find(d => tail.startsWith(d) && tail.length > d.length);
      if (found) {
        picked.push(found);
        tail = tail.slice(found.length).trimStart();
        matched = true;
      }
    }

    return {
      picked,
      rawQ: tail.trim().replace(/\s+/g, ' ')
    };
  }

  // บีบอัดภาพหลักฐานให้ยังอ่าน Time Stamp ได้คมชัดแต่ไม่กินพื้นที่เครื่อง
  function compressEvidencePhoto(file, cb) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        cb(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function getSquadStyle(squadId) {
    return SQUADS.find(s => s.id === squadId) || {
      id: squadId || '-',
      emoji: '👮',
      badge: 'bg-slate-500/15 app-muted app-border'
    };
  }

  function render() {
    const container = document.getElementById('tab-reports');
    if (!container) return;

    const allReports = App.state.reports || [];
    const filtered = allReports.filter(r => {
      if (filter.squad !== 'all' && r.squad !== filter.squad) return false;
      if (filter.query.trim()) {
        const q = filter.query.toLowerCase();
        const hay = `${r.subject || ''} ${r.squad || ''} ${r.detective || ''} ${r.investigator || ''} ${r.handoverDate || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    container.innerHTML = `
      <div class="space-y-5">
        <!-- การ์ดหัวข้อหลักสไตล์โมเดิร์น -->
        <div class="dash-card relative overflow-hidden !p-4 sm:!p-5 border-t-4 border-t-rose-500">
          <div class="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-rose-500/15 blur-2xl"></div>
          <div class="relative z-10 flex flex-wrap items-start justify-between gap-3">
            <div class="flex items-start gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center text-xl shrink-0">
                📤
              </div>
              <div class="min-w-0">
                <h2 class="font-extrabold text-base sm:text-lg leading-snug">
                  บันทึกการส่งมอบรายงานสืบสวน สภ.เมืองนศ.
                </h2>
                <p class="text-xs app-muted mt-0.5 leading-relaxed">
                  "ใช้สำหรับบันทึกเป็นหลักฐานเมื่อส่งมอบรายงานสืบสวนให้พนักงานสอบสวนแล้ว"
                </p>
              </div>
            </div>
            ${form.editId ? `
              <button type="button" onclick="App.reports.resetForm()"
                class="px-3 py-1.5 rounded-xl text-xs font-bold border border-amber-500/40 bg-amber-500/15 text-amber-400 shrink-0">
                ✕ ยกเลิกการแก้ไข
              </button>
            ` : `
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30 shrink-0">
                บันทึกแล้ว ${allReports.length} รายการ
              </span>
            `}
          </div>
        </div>

        <!-- ฟอร์มบันทึกการส่งมอบรายงานสืบสวน -->
        <div class="app-surface border app-border rounded-2xl p-3 sm:p-4 space-y-3">
          <!-- 1. วันที่ส่งมอบ -->
          <div class="tone-dark accent-rose space-y-2">
            <div class="flex items-center justify-between gap-2">
              <label class="font-bold text-sm">วันที่ส่งมอบ 🗓️ <span class="text-red-400">*</span></label>
              <button type="button" onclick="App.reports.setField('handoverDate', App.getTodayIso(), true)"
                class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/40 whitespace-nowrap shrink-0">
                วันนี้
              </button>
            </div>
            <input type="date" class="field-input" value="${App.escapeHtml(form.handoverDate)}"
              oninput="App.reports.setField('handoverDate', this.value)" />
          </div>

          <!-- 2. รายงานสืบสวนเรื่อง -->
          <div class="tone-light accent-rose space-y-2">
            <label class="block font-bold text-sm">รายงานสืบสวนเรื่อง 📋🔍 <span class="text-red-400">*</span></label>
            <input type="text" class="field-input" value="${App.escapeHtml(form.subject)}"
              placeholder="ระบุชื่อเรื่อง / คดีที่ส่งมอบรายงานสืบสวน..."
              oninput="App.reports.setField('subject', this.value)" />
          </div>

          <!-- 3. เวรสืบสวน ชป. -->
          <div class="tone-dark accent-rose space-y-2.5">
            <label class="block font-bold text-sm">เวรสืบสวน ชป. 👮‍♂️ <span class="text-red-400">*</span></label>
            <div class="grid grid-cols-3 gap-2">
              ${SQUADS.map((sq, idx) => {
                const isSelected = form.squad === sq.id;
                return `
                  <button type="button" onclick="App.reports.setField('squad', '${sq.id}', true)"
                    class="py-3 px-2 rounded-2xl border transition active:scale-[0.97] flex flex-col items-center justify-center gap-1 ${isSelected ? sq.active : sq.idle}">
                    <span class="text-xl leading-none">${sq.emoji}</span>
                    <span class="text-xs sm:text-sm font-extrabold">${sq.id}</span>
                    <span class="text-[10px] opacity-75">${isSelected ? '✓ เลือกแล้ว' : `ชุดที่ ${idx + 1}`}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 4. เวรสืบสวนผู้รับผิดชอบ -->
          <div class="tone-light accent-rose">
            <label class="block font-bold text-sm mb-2">เวรสืบสวนผู้รับผิดชอบ 🕵️‍♀️ <span class="text-red-400">*</span></label>
            <input id="report-detective-input" type="text" class="field-input"
              value="${App.escapeHtml(form.detective)}"
              placeholder="พิมพ์ชื่อเพื่อเลือกด่วน (หลายคนคั่นด้วย , )"
              autocomplete="off"
              oninput="App.reports.onDetectiveInput(this.value)" />
            <div id="report-detective-suggestions" class="flex flex-wrap gap-1.5 mt-2 hidden"></div>
          </div>

          <!-- 5. พนักงานสอบสวน -->
          <div class="tone-dark accent-rose">
            <label class="block font-bold text-sm mb-2">พนักงานสอบสวน 👩‍⚖️ <span class="text-red-400">*</span></label>
            <input id="report-investigator-input" type="text" class="field-input"
              value="${App.escapeHtml(form.investigator)}"
              placeholder="พิมพ์ชื่อ หรือยศ+ชื่อ พงส. เพื่อเลือกด่วน..."
              autocomplete="off"
              oninput="App.reports.onInvestigatorInput(this.value)" />
            <div id="report-investigator-suggestions" class="flex flex-wrap gap-1.5 mt-2 hidden"></div>
          </div>

          <!-- 6. ภาพถ่ายหลักฐานการส่งมอบ -->
          <div class="tone-light accent-rose space-y-2.5">
            <div>
              <label class="block font-bold text-sm">ภาพถ่ายหลักฐานการส่งมอบ 📷 <span class="text-red-400">*</span></label>
              <p class="text-[11px] text-amber-400 mt-0.5">*แนะนำเป็นภาพถ่ายติด Time Stamp ขณะส่งมอบพงส.</p>
            </div>

            ${form.evidencePhoto ? `
              <div class="space-y-2">
                <div class="relative rounded-2xl overflow-hidden border app-border bg-black/30 max-h-80 flex items-center justify-center">
                  <img src="${form.evidencePhoto}" alt="ภาพถ่ายหลักฐานการส่งมอบ" class="w-full max-h-80 object-contain" />
                </div>
                <div class="flex items-center gap-2">
                  <label class="flex-1 text-center py-2 px-3 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/35 text-xs font-bold cursor-pointer hover:bg-rose-500/25 transition">
                    🔄 เปลี่ยนรูปภาพ
                    <input type="file" accept="image/*" class="hidden" onchange="App.reports.uploadPhoto(this)" />
                  </label>
                  <button type="button" onclick="App.reports.clearPhoto()"
                    class="px-3.5 py-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/35 text-xs font-bold hover:bg-red-500/25 transition">
                    🗑️ ลบรูป
                  </button>
                </div>
              </div>
            ` : `
              <label class="block rounded-2xl border-2 border-dashed app-border hover:border-rose-400/70 bg-black/15 p-6 text-center cursor-pointer transition active:scale-[0.99]">
                <div class="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-2xl mb-2">
                  📷
                </div>
                <div class="text-sm font-bold">แตะเพื่อเพิ่มภาพถ่ายหลักฐาน</div>
                <div class="text-[11px] app-muted mt-1">รองรับการถ่ายภาพใหม่หรือเลือกจากคลังรูปภาพ</div>
                <input type="file" accept="image/*" class="hidden" onchange="App.reports.uploadPhoto(this)" />
              </label>
            `}
          </div>

          <!-- ปุ่มบันทึก -->
          <div class="flex flex-col sm:flex-row gap-2 pt-1">
            <button type="button" onclick="App.reports.save()"
              class="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-md active:scale-[0.99] transition flex items-center justify-center gap-2">
              <span>${form.editId ? '💾' : '📤'}</span>
              <span>${form.editId ? 'บันทึกการแก้ไขข้อมูลส่งมอบ' : 'บันทึกการส่งมอบรายงานสืบสวน'}</span>
            </button>
            <button type="button" onclick="App.reports.resetForm()"
              class="sm:w-36 py-2.5 px-3 rounded-xl font-semibold text-xs border app-border app-muted hover:text-red-400 hover:border-red-400/50 transition">
              🔄 ล้างฟอร์ม
            </button>
          </div>
        </div>

        <!-- ประวัติการส่งมอบรายงานสืบสวน -->
        <div class="dash-card space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-lg">🗂️</div>
              <div>
                <h3 class="font-bold text-sm sm:text-base">ประวัติการส่งมอบรายงานสืบสวน</h3>
                <p class="text-[11px] app-muted">แตะที่รายการเพื่อดูภาพหลักฐานขนาดใหญ่หรือคัดลอกส่ง LINE</p>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
              ${filtered.length} รายการ
            </span>
          </div>

          <!-- ช่องค้นหาและกรอง ชป. -->
          <div class="flex flex-col sm:flex-row gap-2">
            <input id="report-search-input" type="text" class="field-input flex-1"
              value="${App.escapeHtml(filter.query)}"
              placeholder="🔍 ค้นหาเรื่อง, เวรสืบสวน, พงส...."
              oninput="App.reports.setFilter('query', this.value)" />
            <div class="flex flex-wrap gap-1.5 items-center">
              ${['all', 'ชป.1', 'ชป.2', 'ชป.3'].map(sq => {
                const active = filter.squad === sq;
                return `
                  <button type="button" onclick="App.reports.setFilter('squad', '${sq}')"
                    class="px-3 py-1.5 rounded-full text-xs font-bold border transition ${active
                      ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                      : 'app-border app-muted hover:border-rose-500/50'}">
                    ${sq === 'all' ? 'ทั้งหมด' : sq}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- รายการการ์ดประวัติ -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${filtered.length ? filtered.map(r => {
              const sqSt = getSquadStyle(r.squad);
              return `
                <div onclick="App.reports.openModal('${r.id}')"
                  class="p-3 rounded-2xl border app-border bg-black/15 hover:border-rose-500/50 cursor-pointer transition flex gap-3 items-start">
                  <div class="w-20 h-20 rounded-xl border app-border overflow-hidden bg-black/25 shrink-0 flex items-center justify-center text-[10px] app-muted">
                    ${r.evidencePhoto
                      ? `<img src="${r.evidencePhoto}" alt="หลักฐาน" class="w-full h-full object-cover" />`
                      : 'ไม่มีภาพ'}
                  </div>
                  <div class="min-w-0 flex-1 space-y-1">
                    <div class="flex items-center justify-between gap-1.5">
                      <span class="px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${sqSt.badge}">
                        ${sqSt.emoji} ${App.escapeHtml(r.squad || '-')}
                      </span>
                      <span class="text-[11px] app-muted shrink-0">🗓️ ${App.formatThaiDate(r.handoverDate, true)}</span>
                    </div>
                    <div class="font-bold text-sm leading-snug line-clamp-2">${App.escapeHtml(r.subject || '-')}</div>
                    <div class="text-[11px] app-muted truncate">🕵️‍♀️ ผู้ส่ง: ${App.escapeHtml(r.detective || '-')}</div>
                    <div class="text-[11px] app-muted truncate">👩‍⚖️ พงส.: ${App.escapeHtml(r.investigator || '-')}</div>
                  </div>
                </div>
              `;
            }).join('') : `
              <div class="md:col-span-2 text-center py-8 app-muted text-sm border border-dashed app-border rounded-2xl">
                ยังไม่มีประวัติการส่งมอบรายงานสืบสวน
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function openModal(id) {
    const r = (App.state.reports || []).find(x => x.id === id);
    if (!r) return;
    confirmDeleteId = null;
    const sqSt = getSquadStyle(r.squad);

    const html = `
      <div class="space-y-3 text-sm">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold border ${sqSt.badge}">
            ${sqSt.emoji} ${App.escapeHtml(r.squad || '-')}
          </span>
          <span class="text-xs app-muted font-semibold">🗓️ ส่งมอบวันที่ ${App.formatThaiDate(r.handoverDate)}</span>
        </div>

        ${r.evidencePhoto ? `
          <div class="rounded-xl overflow-hidden border app-border bg-black/30">
            <img src="${r.evidencePhoto}" alt="ภาพถ่ายหลักฐานการส่งมอบ" class="w-full max-h-[52vh] object-contain mx-auto" />
          </div>
        ` : ''}

        <div class="p-3 rounded-xl border app-border space-y-1.5 text-xs">
          <div><b>📋 รายงานสืบสวนเรื่อง:</b> ${App.escapeHtml(r.subject || '-')}</div>
          <div><b>👮‍♂️ เวรสืบสวน ชป.:</b> ${App.escapeHtml(r.squad || '-')}</div>
          <div><b>🕵️‍♀️ เวรสืบสวนผู้รับผิดชอบ:</b> ${App.escapeHtml(r.detective || '-')}</div>
          <div><b>👩‍⚖️ พนักงานสอบสวน:</b> ${App.escapeHtml(r.investigator || '-')}</div>
        </div>

        <div class="flex flex-wrap justify-end gap-2 pt-1">
          <button type="button" onclick="App.reports.copyLine('${r.id}')"
            class="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">📋 คัดลอกส่ง LINE</button>
          <button type="button" onclick="App.reports.startEdit('${r.id}')"
            class="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">✏️ แก้ไข</button>
          <button id="btn-del-report" type="button" onclick="App.reports.remove('${r.id}')"
            class="px-3.5 py-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/40 text-xs font-bold">🗑️ ลบ</button>
        </div>
      </div>
    `;
    App.openModal('หลักฐานการส่งมอบรายงานสืบสวน', html);
  }

  return {
    render,
    openModal,
    setField(k, v, rerender = false) {
      form[k] = v;
      if (rerender) render();
    },
    setFilter(k, v) {
      filter[k] = v;
      render();
      if (k === 'query') {
        const input = document.getElementById('report-search-input');
        if (input) {
          input.focus();
          const len = input.value.length;
          input.setSelectionRange(len, len);
        }
      }
    },
    onDetectiveInput(val) {
      form.detective = val;
      const box = document.getElementById('report-detective-suggestions');
      if (!box) return;

      const { picked: alreadyPicked, rawQ } = parseDetectiveInput(val);
      if (!rawQ) {
        box.innerHTML = '';
        box.classList.add('hidden');
        return;
      }

      const cleanQ = stripRank(rawQ);
      const matches = DETECTIVES
        .map((name, idx) => ({ name, idx }))
        .filter(({ name }) => {
          if (alreadyPicked.includes(name)) return false;
          if (cleanQ) return stripRank(name).includes(cleanQ) || name.includes(rawQ);
          return name.includes(rawQ);
        });

      if (!matches.length || (matches.length === 1 && matches[0].name === rawQ)) {
        box.innerHTML = '';
        box.classList.add('hidden');
        return;
      }

      box.innerHTML = matches.slice(0, 10).map(({ name, idx }) => `
        <button type="button" onclick="App.reports.selectDetective(${idx})"
          class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-rose-500/40 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition text-left">
          🕵️ ${App.escapeHtml(name)}
        </button>
      `).join('');
      box.classList.remove('hidden');
    },
    selectDetective(idx) {
      const name = DETECTIVES[idx];
      if (!name) return;
      const { picked } = parseDetectiveInput(form.detective || '');
      if (!picked.includes(name)) picked.push(name);
      const finalVal = picked.join(', ');

      form.detective = finalVal;
      const input = document.getElementById('report-detective-input');
      if (input) {
        input.value = finalVal;
        input.focus();
        input.setSelectionRange(finalVal.length, finalVal.length);
      }
      const box = document.getElementById('report-detective-suggestions');
      if (box) {
        box.innerHTML = '';
        box.classList.add('hidden');
      }
    },
    onInvestigatorInput(val) {
      form.investigator = val;
      const box = document.getElementById('report-investigator-suggestions');
      if (!box) return;
      const rawQ = val.trim().replace(/\s+/g, ' ');
      if (!rawQ) {
        box.innerHTML = '';
        box.classList.add('hidden');
        return;
      }
      const cleanQ = stripRank(rawQ);
      const matches = INVESTIGATORS
        .map((name, idx) => ({ name, idx }))
        .filter(({ name }) => {
          if (cleanQ) return stripRank(name).includes(cleanQ) || name.includes(rawQ);
          return name.includes(rawQ);
        });

      if (!matches.length || (matches.length === 1 && matches[0].name === rawQ)) {
        box.innerHTML = '';
        box.classList.add('hidden');
        return;
      }

      box.innerHTML = matches.slice(0, 10).map(({ name, idx }) => `
        <button type="button" onclick="App.reports.selectInvestigator(${idx})"
          class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-rose-500/40 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition text-left">
          👮 ${App.escapeHtml(name)}
        </button>
      `).join('');
      box.classList.remove('hidden');
    },
    selectInvestigator(idx) {
      const name = INVESTIGATORS[idx];
      if (!name) return;
      form.investigator = name;
      const input = document.getElementById('report-investigator-input');
      if (input) input.value = name;
      const box = document.getElementById('report-investigator-suggestions');
      if (box) {
        box.innerHTML = '';
        box.classList.add('hidden');
      }
    },
    uploadPhoto(input) {
      const file = input.files?.[0];
      if (!file) return;
      compressEvidencePhoto(file, dataUrl => {
        form.evidencePhoto = dataUrl;
        render();
      });
    },
    clearPhoto() {
      form.evidencePhoto = '';
      render();
    },
    resetForm() {
      form = emptyForm();
      render();
    },
    save() {
      if (!form.handoverDate) return App.showToast('กรุณาระบุวันที่ส่งมอบ', 'error');
      if (!form.subject.trim()) return App.showToast('กรุณากรอกชื่อเรื่องรายงานสืบสวน', 'error');
      if (!form.squad) return App.showToast('กรุณาเลือกเวรสืบสวน ชป.', 'error');
      if (!form.detective.trim()) return App.showToast('กรุณาระบุเวรสืบสวนผู้รับผิดชอบ', 'error');
      if (!form.investigator.trim()) return App.showToast('กรุณาระบุพนักงานสอบสวน', 'error');
      if (!form.evidencePhoto) return App.showToast('กรุณาแนบภาพถ่ายหลักฐานการส่งมอบ', 'error');

      const payload = {
        id: form.editId || ('rep-' + Date.now()),
        handoverDate: form.handoverDate,
        subject: form.subject.trim(),
        squad: form.squad,
        detective: form.detective.trim(),
        investigator: form.investigator.trim(),
        evidencePhoto: form.evidencePhoto,
        savedAt: new Date().toISOString()
      };

      if (!Array.isArray(App.state.reports)) App.state.reports = [];
      const idx = App.state.reports.findIndex(x => x.id === payload.id);
      if (idx >= 0) {
        App.state.reports[idx] = payload;
        App.showToast('อัปเดตข้อมูลการส่งมอบเรียบร้อยแล้ว');
      } else {
        App.state.reports.unshift(payload);
        App.showToast('บันทึกการส่งมอบรายงานสืบสวนเรียบร้อยแล้ว');
      }

      App.syncReport(payload);
      form = emptyForm();
      render();
    },
    startEdit(id) {
      const r = (App.state.reports || []).find(x => x.id === id);
      if (!r) return;
      form = { ...structuredClone(r), editId: r.id };
      App.closeModal();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    copyLine(id) {
      const r = (App.state.reports || []).find(x => x.id === id);
      if (!r) return;
      const text = [
        `📤 บันทึกการส่งมอบรายงานสืบสวน สภ.เมืองนศ.`,
        `🗓️ วันที่ส่งมอบ : ${App.formatThaiDate(r.handoverDate)}`,
        `📋 เรื่อง : ${r.subject || '-'}`,
        `👮‍♂️ เวรสืบสวน : ${r.squad || '-'}`,
        `🕵️‍♀️ ผู้รับผิดชอบ : ${r.detective || '-'}`,
        `👩‍⚖️ พนักงานสอบสวน : ${r.investigator || '-'}`
      ].join('\n');
      navigator.clipboard.writeText(text)
        .then(() => App.showToast('คัดลอกข้อความส่งมอบรายงานแล้ว'))
        .catch(() => App.showToast('ไม่สามารถคัดลอกได้ กรุณาลองใหม่อีกครั้ง', 'error'));
    },
    remove(id) {
      if (confirmDeleteId !== id) {
        confirmDeleteId = id;
        const btn = document.getElementById('btn-del-report');
        if (btn) {
          btn.textContent = '⚠️ กดอีกครั้งเพื่อยืนยันการลบ';
          btn.className = 'px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold';
        }
        return;
      }
      App.state.reports = (App.state.reports || []).filter(x => x.id !== id);
      App.removeReportFromSheet(id);
      App.closeModal();
      render();
      App.showToast('ลบรายการส่งมอบแล้ว', 'info');
    }
  };
})();
