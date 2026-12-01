App.registry = (function () {
  const filters = { query: '', folder: 'all', status: 'all', cctv: 'all' };
  let confirmDeleteId = null;

  function getFilteredCases() {
    return App.state.cases.filter(c => {
      if (App.state.selectedDate && c.reportDate !== App.state.selectedDate) return false;
      if (filters.folder !== 'all' && c.folder !== filters.folder) return false;
      if (filters.status !== 'all' && c.status !== filters.status) return false;
      if (filters.cctv !== 'all' && c.cctv !== filters.cctv) return false;
      if (filters.query.trim()) {
        const q = filters.query.toLowerCase();
        const hay = `${c.type} ${c.victim?.name || ''} ${c.location?.tambon || ''} ${c.detective || ''} ${c.investigator || ''} ${c.details || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => `${b.reportDate} ${b.reportTime || ''}`.localeCompare(`${a.reportDate} ${a.reportTime || ''}`));
  }

  function renderCalendar() {
    const year = App.state.calYear;
    const month = App.state.calMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayIso = App.getTodayIso();

 const dotsByDate = {};
    App.state.cases.forEach(c => {
      if (!dotsByDate[c.reportDate]) dotsByDate[c.reportDate] = { '111': 0, '231': 0, 'อนาจาร': 0 };
      if (c.folder === '111') dotsByDate[c.reportDate]['111']++;
      else if (c.folder === '231') dotsByDate[c.reportDate]['231']++;
      else dotsByDate[c.reportDate]['อนาจาร']++;
    });
    let cells = '';
    for (let i = 0; i < firstDay; i++) cells += `<div class="p-1"></div>`;

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const shift = App.getShiftForDate(year, month, d);
      const dots = dotsByDate[iso];
      const isSelected = App.state.selectedDate === iso;
      const isToday = todayIso === iso;

      cells += `
        <button type="button" onclick="App.registry.selectDate('${iso}')"
          class="p-1.5 rounded-xl border text-center flex flex-col items-center justify-between min-h-[66px] transition
          ${isSelected ? 'border-amber-500 bg-amber-500/15 ring-1 ring-amber-500' : isToday ? 'border-blue-500/70 bg-blue-500/10' : 'app-border hover:border-amber-500/50'}">
          <span class="shift-${shift} text-[10px] font-bold px-1.5 py-0.5 rounded-md leading-none">ชป.${shift}</span>
          <span class="text-sm font-bold my-0.5">${d}</span>
         <div class="flex items-center justify-center gap-1 h-2">
            ${dots?.['111'] ? `<span class="w-2 h-2 rounded-full bg-amber-400" title="เหตุ 111 (${dots['111']})"></span>` : ''}
            ${dots?.['231'] ? `<span class="w-2 h-2 rounded-full bg-red-500" title="เหตุ 231 (${dots['231']})"></span>` : ''}
            ${dots?.['อนาจาร'] ? `<span class="w-2 h-2 rounded-full bg-emerald-400" title="เหตุ อนาจาร (${dots['อนาจาร']})"></span>` : ''}
          </div>
        </button>
      `;
    }

    return `
      <div class="tone-dark accent-blue space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="font-bold text-base">📅 ${App.THAI_MONTHS[month]} ${year + 543}</div>
          <div class="flex items-center gap-1.5">
            <button onclick="App.registry.changeMonth(-1)" class="px-2.5 py-1 rounded-lg border app-border text-xs font-bold">◀</button>
            <button onclick="App.registry.goToday()" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-bold">วันนี้</button>
            <button onclick="App.registry.changeMonth(1)" class="px-2.5 py-1 rounded-lg border app-border text-xs font-bold">▶</button>
          </div>
        </div>

        <div class="grid grid-cols-7 gap-1 text-center text-xs font-bold app-muted">
          <div class="text-red-400">อา</div><div>จ</div><div>อ</div><div>พ</div><div>พฤ</div><div>ศ</div><div class="text-blue-400">ส</div>
        </div>
        <div class="grid grid-cols-7 gap-1">${cells}</div>

        <!-- Legend -->
        <div class="flex flex-wrap items-center gap-3 pt-2 border-t app-border text-[11px] app-muted">
          <span class="flex items-center gap-1"><span class="shift-1 px-1.5 py-0.5 rounded font-bold">ชป.1</span> เวรชุด 1</span>
          <span class="flex items-center gap-1"><span class="shift-2 px-1.5 py-0.5 rounded font-bold">ชป.2</span> เวรชุด 2</span>
          <span class="flex items-center gap-1"><span class="shift-3 px-1.5 py-0.5 rounded font-bold">ชป.3</span> เวรชุด 3</span>
       <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span> เหตุ 111</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> เหตุ 231</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span> เหตุ อนาจาร</span>
        </div>
        ${App.state.selectedDate ? `
          <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs">
            <div class="font-semibold">
              กำลังแสดงเฉพาะวันที่ ${App.formatThaiDate(App.state.selectedDate)}
              <span class="ml-1.5 shift-${App.getShiftFromIso(App.state.selectedDate)} px-1.5 py-0.5 rounded font-bold">เวร ชป.${App.getShiftFromIso(App.state.selectedDate)}</span>
            </div>
            <button onclick="App.registry.selectDate(null)" class="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold">แสดงทั้งหมดทุกวัน</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function render() {
    const container = document.getElementById('tab-registry');
    const list = getFilteredCases();

    // จัดกลุ่มตามวันที่รับแจ้งเหตุ
    const groups = {};
    list.forEach(c => {
      const key = c.reportDate || 'ไม่ระบุวันที่';
      if (!groups[key]) groups[key] = [];
      groups[key].push(c);
    });

    container.innerHTML = `
      <div class="space-y-4">
        ${renderCalendar()}

        <!-- ค้นหาและตัวกรอง -->
       <!-- ค้นหาและตัวกรอง -->
        <div class="tone-light accent-blue grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <input id="registry-search-input" type="text" class="field-input" value="${App.escapeHtml(filters.query)}" placeholder="🔍 ค้นหาคดี, ผู้เสียหาย, ตำบล, เจ้าหน้าที่..." oninput="App.registry.setFilter('query', this.value)" />
         <select class="field-input" onchange="App.registry.setFilter('folder', this.value)">
            <option value="all" ${filters.folder === 'all' ? 'selected' : ''}>ทุกแฟ้มคดี</option>
            <option value="111" ${filters.folder === '111' ? 'selected' : ''}>📁 เหตุ 111</option>
            <option value="231" ${filters.folder === '231' ? 'selected' : ''}>📁 เหตุ 231</option>
            <option value="อนาจาร" ${filters.folder === 'อนาจาร' ? 'selected' : ''}>📁 เหตุ อนาจาร</option>
          </select>
          <select class="field-input" onchange="App.registry.setFilter('status', this.value)">
            <option value="all" ${filters.status === 'all' ? 'selected' : ''}>ทุกสถานะ</option>
            <option value="อยู่ระหว่างสืบสวน" ${filters.status === 'อยู่ระหว่างสืบสวน' ? 'selected' : ''}>อยู่ระหว่างสืบสวน</option>
            <option value="จับกุมแล้ว" ${filters.status === 'จับกุมแล้ว' ? 'selected' : ''}>จับกุมแล้ว</option>
            <option value="ปิดคดี" ${filters.status === 'ปิดคดี' ? 'selected' : ''}>ปิดคดี</option>
          </select>
          <select class="field-input" onchange="App.registry.setFilter('cctv', this.value)">
            <option value="all" ${filters.cctv === 'all' ? 'selected' : ''}>กล้อง CCTV ทั้งหมด</option>
            <option value="มีกล้อง" ${filters.cctv === 'มีกล้อง' ? 'selected' : ''}>🟢 มีกล้อง</option>
            <option value="ไม่มีกล้อง" ${filters.cctv === 'ไม่มีกล้อง' ? 'selected' : ''}>🔴 ไม่มีกล้อง</option>
          </select>
        </div>

        <!-- รายการคดีจัดกลุ่มตามวันรับแจ้ง -->
        <div class="space-y-4">
          ${Object.keys(groups).length ? Object.entries(groups).map(([dateKey, items]) => `
            <div class="space-y-2">
              <div class="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-500/15 border app-border text-xs font-bold">
                <span>🗓️ วันที่รับแจ้ง: ${App.formatThaiDate(dateKey)}</span>
                <span class="shift-${App.getShiftFromIso(dateKey)} px-2 py-0.5 rounded-md">ชป.${App.getShiftFromIso(dateKey)} • ${items.length} คดี</span>
              </div>
              <div class="grid grid-cols-1 gap-2.5">
                ${items.map((c, idx) => `
                  <div onclick="App.registry.openModal('${c.id}')"
                    class="${idx % 2 === 0 ? 'tone-dark' : 'tone-light'} ${c.folder === '111' ? 'accent-gold' : c.folder === '231' ? 'accent-red' : 'accent-green'} cursor-pointer hover:opacity-95 transition flex flex-col sm:flex-row gap-3 justify-between">
                    <div class="min-w-0 flex-1 space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${c.folder === '111' ? 'bg-amber-500/20 text-amber-400' : c.folder === '231' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}">เหตุ ${c.folder}</span>
                        <span class="font-bold text-sm">${App.escapeHtml(c.type)}</span>
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border app-border">${App.escapeHtml(c.status)}</span>
                      </div>
                      <div class="text-xs app-muted">🎯 ${App.escapeHtml(App.formatAddress(c.location))}</div>
                      <div class="text-xs">🧑 ผู้เสียหาย: ${App.escapeHtml(c.victim?.name || '-')} | 👮 เวรสืบสวน: ${App.escapeHtml(c.detective || '-')}</div>
                      <div class="text-[11px] app-muted">⏰ เหตุเกิด: ${App.formatThaiDate(c.incidentDate, true)} ${c.incidentTime || '-'} น. • 📹 ${c.cctv}</div>
                    </div>

                    <!-- กล่องเวลารับแจ้งเหตุชัดเจน -->
                    <div class="sm:w-36 shrink-0 rounded-xl p-2.5 bg-rose-500/15 border border-rose-500/40 flex flex-row sm:flex-col items-center justify-between sm:justify-center text-center">
                      <div class="text-[11px] font-bold text-rose-400">🚨 รับแจ้งเหตุ</div>
                      <div class="text-base font-extrabold text-rose-300">${c.reportTime || '--:--'} น.</div>
                      <div class="text-[11px] app-muted">${App.formatThaiDate(c.reportDate, true)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('') : `<div class="tone-dark accent-blue text-center py-8 app-muted text-sm">ไม่พบข้อมูลคดีตามเงื่อนไขที่เลือก</div>`}
        </div>
      </div>
    `;
  }

  function openModal(id) {
    const c = App.state.cases.find(x => x.id === id);
    if (!c) return;
    confirmDeleteId = null;

    const html = `
      <div class="space-y-3 text-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${c.folder === '111' ? 'bg-amber-500/20 text-amber-400' : c.folder === '231' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}">แฟ้มเหตุ ${c.folder} : ${App.escapeHtml(c.type)}</span>
          <select class="field-input !w-auto text-xs font-bold" onchange="App.registry.updateStatus('${c.id}', this.value)">
            ${['อยู่ระหว่างสืบสวน', 'จับกุมแล้ว', 'ปิดคดี'].map(st => `<option value="${st}" ${c.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs p-3 rounded-xl border app-border">
          <div><b>⏰ เหตุเกิด:</b> ${App.formatThaiDate(c.incidentDate, true)} ${c.incidentTime || '-'} น.</div>
          <div><b>🚨 รับแจ้ง:</b> ${App.formatThaiDate(c.reportDate, true)} ${c.reportTime || '-'} น.</div>
          <div class="sm:col-span-2"><b>🎯 สถานที่:</b> ${App.escapeHtml(App.formatAddress(c.location))}</div>
          <div><b>👮 พงส.:</b> ${App.escapeHtml(c.investigator || '-')}</div>
          <div><b>🕵️ เวรสืบสวน:</b> ${App.escapeHtml(c.detective || '-')}</div>
          <div class="sm:col-span-2"><b>🧑 ผู้เสียหาย:</b> ${App.escapeHtml(c.victim?.name || '-')} ${c.victim?.phone ? `(โทร ${App.escapeHtml(c.victim.phone)})` : ''}</div>
          <div class="sm:col-span-2"><b>🏠 ที่อยู่:</b> ${App.escapeHtml(App.formatAddress(c.victim?.address))}</div>
    ${c.folder === '111'
            ? `<div class="sm:col-span-2"><b>📦 ทรัพย์สินที่สูญหาย:</b> ${App.escapeHtml((c.items || []).join(', ') || '-')}</div>`
            : c.folder === 'อนาจาร'
              ? `<div class="sm:col-span-2"><b>🩹 ได้รับบาดเจ็บ/เสียหาย:</b> ${App.escapeHtml((c.injuries || []).join(', ') || '-')}</div>`
              : `<div class="sm:col-span-2"><b>🩹 บาดเจ็บ:</b> ${App.escapeHtml((c.injuries || []).join(', ') || '-')}</div>`}
          <div class="sm:col-span-2"><b>🚷 พฤติการณ์:</b> ${App.escapeHtml(c.details || '-')}</div>
          <div class="sm:col-span-2"><b>📹 กล้อง CCTV:</b> ${App.escapeHtml(c.cctv)} ${c.cctvNote ? `(${App.escapeHtml(c.cctvNote)})` : ''}</div>
        </div>
        <div class="flex flex-wrap justify-end gap-2 pt-2">
          <button onclick="App.registry.copyCaseLine('${c.id}')" class="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">📋 คัดลอกส่ง LINE</button>
          <button id="btn-del-case" onclick="App.registry.deleteCase('${c.id}')" class="px-3.5 py-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/40 text-xs font-bold">🗑️ ลบคดี</button>
        </div>
      </div>
    `;
    App.openModal(`แฟ้มคดี #${c.id.slice(-4)}`, html);
  }

  return {
    render,
    openModal,
    changeMonth(delta) {
      App.state.calMonth += delta;
      if (App.state.calMonth < 0) { App.state.calMonth = 11; App.state.calYear--; }
      if (App.state.calMonth > 11) { App.state.calMonth = 0; App.state.calYear++; }
      render();
    },
    goToday() {
      const now = new Date();
      App.state.calYear = now.getFullYear();
      App.state.calMonth = now.getMonth();
      render();
    },
    selectDate(iso) {
      App.state.selectedDate = App.state.selectedDate === iso ? null : iso;
      render();
    },
  setFilter(k, v) {
      filters[k] = v;
      render();
      if (k === 'query') {
        const input = document.getElementById('registry-search-input');
        if (input) {
          input.focus();
          const len = input.value.length;
          input.setSelectionRange(len, len);
        }
      }
    },
    updateStatus(id, status) {
      const c = App.state.cases.find(x => x.id === id);
      if (c) {
        c.status = status;
        App.syncCase(c);
        render();
        App.showToast(`เปลี่ยนสถานะเป็น "${status}" แล้ว`);
      }
    },
   copyCaseLine(id) {
      const c = App.state.cases.find(x => x.id === id);
      if (!c) return;
      const lines = [
        `⛔ ${c.folder !== '231' ? 'เหตุ' : 'เหตุทำร้ายร่างกาย'} : ${c.type || '-'}`,
        `⏰ เหตุเกิด : ${App.formatThaiDate(c.incidentDate, true)}${c.incidentTime ? ` เวลา ${c.incidentTime} น.` : ''}`,
        `🚨 รับแจ้ง : ${App.formatThaiDate(c.reportDate, true)}${c.reportTime ? ` เวลา ${c.reportTime} น.` : ''}`,
    `🎯 สถานที่เกิดเหตุ : ${App.formatAddress(c.location)}`,
        `👮 พงส. : ${c.investigator || '-'}`,
        `🕵️ เวรสืบสวน : ${c.detective || '-'}`,
        `🧑 ผู้เสียหาย : ${c.victim?.name || '-'}${c.victim?.age ? ` อายุ ${c.victim.age} ปี` : ''}${c.victim?.phone ? ` โทร ${c.victim.phone}` : ''}`,
        `🏠 ที่อยู่ : ${App.formatAddress(c.victim?.address)}`
      ];
     if (c.folder !== '231') {
        if (c.folder === 'อนาจาร') {
          lines.push(`🩹 ได้รับบาดเจ็บ/เสียหาย : ${(c.injuries || []).length ? c.injuries.join(', ') : '-'}`);
        } else {
          lines.push(`📦 ทรัพย์สินที่สูญหาย : ${(c.items || []).length ? c.items.join(', ') : '-'}`);
        }
     lines.push(`🚷 พฤติการณ์ : ${c.details || '-'}`);
        const validSus = (c.suspects || []).filter(s => (s.name || '').trim() || (s.age || '').trim() || (s.vehicle || '').trim());
        if (validSus.length) {
          const sus = validSus.map(s => `${(s.name || '').trim() || 'ไม่ทราบชื่อ'}${(s.age || '').trim() ? ` (${s.age.trim()} ปี)` : ''}${(s.vehicle || '').trim() ? ` ยานพาหนะ: ${s.vehicle.trim()}` : ''}`).join(', ');
          lines.push(`👤 ผู้ก่อเหตุ/ผู้ต้องสงสัย : ${sus}`);
        }
      } else {
        lines.push(`🩹 ได้รับบาดเจ็บ บริเวณ : ${(c.injuries || []).length ? c.injuries.join(', ') : '-'}`);
        if (c.unknownSuspect) {
          lines.push(`👤 ผู้ก่อเหตุ : ไม่รู้ตัวผู้ก่อเหตุ`);
        } else {
          const validSus = (c.suspects || []).filter(s => (s.name || '').trim() || (s.age || '').trim() || (s.weapon || '').trim());
          if (validSus.length) {
            const sus = validSus.map(s => `${(s.name || '').trim() || 'ไม่ทราบชื่อ'}${(s.age || '').trim() ? ` อายุ ${s.age.trim()} ปี` : ''}${(s.weapon || '').trim() ? ` อาวุธ: ${s.weapon.trim()}` : ''}`).join(' / ');
            lines.push(`👤 ผู้ก่อเหตุ : ${sus}`);
          }
        }
        lines.push(`🚷 พฤติการณ์ : ${c.details || '-'}`);
        const wit = (c.witnesses || []).map(w => `${w.name || '-'}${w.age ? ` (${w.age} ปี)` : ''}${w.contact ? ` ${w.contact}` : ''}`).join(' / ');
        lines.push(`🗣️ พยาน : ${wit || '-'}`);
      }
 const cctvLabel = c.cctv === 'มีกล้อง'
        ? 'มีกล้องวงจรปิด'
        : c.cctv === 'ไม่มีกล้อง'
          ? 'ไม่มีกล้องวงจรปิด'
          : (c.cctv || '-');
      lines.push(`📹 กล้องวงจรปิด : ${cctvLabel}${c.cctvNote ? ` (${c.cctvNote})` : ''}`);

      navigator.clipboard.writeText(lines.join('\n'))
        .then(() => App.showToast('คัดลอกรายงาน LINE แล้ว'))
        .catch(() => App.showToast('ไม่สามารถคัดลอกได้ กรุณาลองใหม่อีกครั้ง', 'error'));
    },
    deleteCase(id) {
      if (confirmDeleteId !== id) {
        confirmDeleteId = id;
        const btn = document.getElementById('btn-del-case');
        if (btn) {
          btn.textContent = '⚠️ กดอีกครั้งเพื่อยืนยันการลบ';
          btn.className = 'px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold';
        }
        return;
      }
      App.state.cases = App.state.cases.filter(x => x.id !== id);
      App.removeCaseFromSheet(id);
      App.updateTotalBadge();
      App.closeModal();
      render();
      App.showToast('ลบข้อมูลคดีเรียบร้อยแล้ว', 'info');
    }
  };
})();
