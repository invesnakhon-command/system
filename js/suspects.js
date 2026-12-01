App.suspects = (function () {
  function emptyForm() {
    return {
      editId: null, name: '', alias: '', age: '', idCard: '',
      address: '', charge: '', stolenProperty: '',
      arrestDate: App.getTodayIso(), arrestTeam: '',
      photoTr14: '', photoCurrent: ''
    };
  }

  let form = emptyForm();
  const filter = { query: '', team: 'all' };
  let confirmDeleteId = null;

  // ดึงสถิติทรัพย์ที่ถูกลักบ่อยจากคดี เหตุ 111
  function getFrequentStolenItems() {
    const counts = {};
    const buckets = [
      { key: 'เงินสด', regex: /เงินสด|บาท/ },
      { key: 'รถจักรยานยนต์', regex: /รถจักรยานยนต์|จยย|เวฟ|มอเตอร์ไซค์/ },
      { key: 'โทรศัพท์มือถือ', regex: /โทรศัพท์|มือถือ|iphone|samsung/i },
      { key: 'ทองคำ/สร้อยคอ', regex: /ทอง|สร้อย|แหวน/ },
      { key: 'สายไฟ/ทองแดง', regex: /สายไฟ|ทองแดง/ },
      { key: 'กระเป๋า', regex: /กระเป๋า/ }
    ];
    App.state.cases.filter(c => c.folder === '111').forEach(c => {
      (c.items || []).forEach(raw => {
        const hit = buckets.find(b => b.regex.test(raw));
        const label = hit ? hit.key : raw.split(' ')[0];
        if (label) counts[label] = (counts[label] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }

  function compressImage(file, cb) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const maxW = 260;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        cb(canvas.toDataURL('image/jpeg', 0.62));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function render() {
    const container = document.getElementById('tab-suspects');
    const freqItems = getFrequentStolenItems();
    const teams = ['ชป.1', 'ชป.2', 'ชป.3', 'ชป.4', 'ชป.5', 'ชป.ยาเสพติด'];
    const charges = ['ลักทรัพย์', 'วิ่งราวทรัพย์', 'ชิงทรัพย์', 'ทำร้ายร่างกาย', 'ยาเสพติด'];

    const filtered = App.state.suspects.filter(s => {
      if (filter.team !== 'all' && s.arrestTeam !== filter.team) return false;
     if (filter.query.trim()) {
        const q = filter.query.toLowerCase();
        const hay = `${s.name || ''} ${s.alias || ''} ${s.idCard || ''} ${s.charge || ''} ${s.stolenProperty || ''} ${s.address || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    container.innerHTML = `
      <div class="space-y-5">
        <!-- ฟอร์มบันทึกผู้ต้องหา (อยู่ด้านบนสุด) -->
        <div class="app-surface border app-border rounded-2xl p-3 sm:p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="font-bold text-base">📝 ${form.editId ? 'แก้ไขประวัติผู้ต้องหา' : 'ฟอร์มบันทึกผู้ต้องหา'}</h2>
            ${form.editId ? `<button onclick="App.suspects.resetForm()" class="text-xs text-amber-400 underline">ยกเลิกการแก้ไข</button>` : ''}
          </div>

          <!-- 1. ภาพผู้ต้องหา 2 ช่องขนาดกะทัดรัด เรียงคู่แนวนอนตลอด -->
          <div class="tone-dark accent-indigo">
            <div class="font-bold text-xs mb-2 text-center">📷 ภาพถ่ายผู้ต้องหา (ทร.14 / ปัจจุบัน)</div>
            <div class="grid grid-cols-2 gap-3 max-w-md mx-auto items-start">
              ${[
                { key: 'photoTr14', title: 'ภาพ ทร.14 (ทะเบียนราษฎร)' },
                { key: 'photoCurrent', title: 'ภาพถ่ายปัจจุบัน' }
              ].map(slot => `
                <div class="flex flex-col items-center gap-1.5">
                  <div class="text-[11px] font-semibold text-center truncate w-full">${slot.title}</div>
                  <div class="w-full h-28 sm:h-32 rounded-xl border border-dashed app-border overflow-hidden flex items-center justify-center bg-black/20">
                    ${form[slot.key]
                      ? `<img src="${form[slot.key]}" class="w-full h-full object-cover" />`
                      : `<span class="text-xs app-muted">ยังไม่มีภาพ</span>`}
                  </div>
                  <div class="flex gap-1 w-full">
                    <label class="flex-1 text-center py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[11px] font-bold cursor-pointer">
                      เลือกรูป
                      <input type="file" accept="image/*" class="hidden" onchange="App.suspects.uploadPhoto('${slot.key}', this)" />
                    </label>
                    ${form[slot.key] ? `<button type="button" onclick="App.suspects.clearPhoto('${slot.key}')" class="px-2 py-1 rounded-lg bg-red-500/20 text-red-400 text-[11px]">ลบ</button>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 2. ข้อมูลส่วนตัว -->
          <div class="tone-light accent-indigo grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-bold mb-1">ชื่อ - นามสกุล *</label>
              <input type="text" class="field-input" value="${App.escapeHtml(form.name)}" oninput="App.suspects.setField('name', this.value)" placeholder="ชื่อ-สกุล ผู้ต้องหา" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">ฉายา</label>
              <input type="text" class="field-input" value="${App.escapeHtml(form.alias)}" oninput="App.suspects.setField('alias', this.value)" placeholder="ฉายา (ถ้ามี)" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">อายุ / วันเกิด</label>
              <input type="text" class="field-input" value="${App.escapeHtml(form.age)}" oninput="App.suspects.setField('age', this.value)" placeholder="เช่น 28 ปี" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">เลขบัตรประชาชน 13 หลัก</label>
              <input type="text" class="field-input" maxlength="17" value="${App.escapeHtml(form.idCard)}" oninput="App.suspects.formatIdCard(this)" placeholder="X-XXXX-XXXXX-XX-X" />
            </div>
          </div>

          <!-- 3. ที่อยู่ (ก่อนข้อหา) -->
          <div class="tone-dark accent-indigo">
            <label class="block text-xs font-bold mb-1">🏠 ที่อยู่</label>
            <input type="text" class="field-input" value="${App.escapeHtml(form.address)}" oninput="App.suspects.setField('address', this.value)" placeholder="บ้านเลขที่ ถนน หมู่ ตำบล อำเภอ จังหวัด" />
          </div>

          <!-- 4. ข้อหา & ทรัพย์ที่ถูกประทุษกรรม -->
          <div class="tone-light accent-indigo space-y-3">
            <div>
              <label class="block text-xs font-bold mb-1">⚖️ ข้อหา</label>
              <input type="text" class="field-input mb-1.5" value="${App.escapeHtml(form.charge)}" oninput="App.suspects.setField('charge', this.value)" placeholder="ระบุข้อหา" />
              <div class="flex flex-wrap gap-1">
                ${charges.map(ch => `<button type="button" onclick="App.suspects.setField('charge','${ch}',true)" class="px-2 py-0.5 rounded-md text-[11px] border border-indigo-400/40 text-indigo-300">${ch}</button>`).join('')}
              </div>
            </div>

            <div class="pt-2 border-t app-border">
              <label class="block text-xs font-bold mb-1">🗃 ทรัพย์ที่ถูกประทุษกรรม</label>
              <input type="text" class="field-input mb-1.5" value="${App.escapeHtml(form.stolenProperty)}" oninput="App.suspects.setField('stolenProperty', this.value)" placeholder="กรอก หรือกดเลือกจากประวัติเหตุ 111" />
              <div class="flex flex-wrap gap-1 items-center">
                <span class="text-[11px] app-muted">พบบ่อยในเหตุ 111:</span>
                ${freqItems.map(([label, cnt]) => `
                  <button type="button" onclick="App.suspects.appendProperty('${App.escapeHtml(label)}')"
                    class="px-2 py-0.5 rounded-md text-[11px] bg-amber-500/15 text-amber-400 border border-amber-500/40">
                    + ${App.escapeHtml(label)} (${cnt})
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- 5. วันที่จับกุม & ชุดจับกุม -->
          <div class="tone-dark accent-indigo space-y-2.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="text-xs font-bold">📅 วันที่จับกุม</label>
                  <button type="button" onclick="App.suspects.setField('arrestDate', App.getTodayIso(), true)" class="text-[11px] text-amber-400 font-bold">วันนี้</button>
                </div>
                <input type="date" class="field-input" value="${form.arrestDate}" oninput="App.suspects.setField('arrestDate', this.value)" />
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">🚓 ชุดจับกุม</label>
                <input type="text" class="field-input mb-1.5" value="${App.escapeHtml(form.arrestTeam)}" oninput="App.suspects.setField('arrestTeam', this.value)" placeholder="เช่น ชป.3" />
                <div class="flex flex-wrap gap-1">
                  ${teams.map(t => `<button type="button" onclick="App.suspects.setField('arrestTeam','${t}',true)" class="px-2 py-0.5 rounded-md text-[11px] border ${form.arrestTeam === t ? 'bg-indigo-500 text-white border-indigo-500' : 'border-indigo-400/40 text-indigo-300'}">${t}</button>`).join('')}
                </div>
              </div>
            </div>
          </div>

          <button type="button" onclick="App.suspects.save()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm">
            💾 ${form.editId ? 'บันทึกการแก้ไขประวัติผู้ต้องหา' : 'บันทึกประวัติผู้ต้องหา'}
          </button>
        </div>

        <!-- ทำเนียบและประวัติผู้ต้องหา (อยู่ด้านล่างสุด) -->
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="font-bold text-base">🗂️ ทำเนียบและประวัติผู้ต้องหา (${filtered.length} ราย)</h2>
          <div class="flex flex-wrap gap-2 w-full sm:w-auto">
              <input id="suspect-search-input" type="text" class="field-input sm:w-56 text-xs" value="${App.escapeHtml(filter.query)}" placeholder="🔍 ค้นหาชื่อ, ฉายา, ทรัพย์..." oninput="App.suspects.setFilter('query', this.value)" />
              <select class="field-input !w-auto text-xs" onchange="App.suspects.setFilter('team', this.value)">
                <option value="all" ${filter.team === 'all' ? 'selected' : ''}>ทุกชุดจับกุม</option>
                ${teams.map(t => `<option value="${t}" ${filter.team === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${filtered.map((s, idx) => `
              <div onclick="App.suspects.openModal('${s.id}')" class="${idx % 2 === 0 ? 'tone-dark' : 'tone-light'} accent-indigo cursor-pointer space-y-2">
                <div class="flex gap-3 items-start">
                  <div class="grid grid-cols-2 gap-1.5 w-28 shrink-0">
                    <div class="h-14 rounded-lg border app-border overflow-hidden bg-black/20 flex items-center justify-center text-[9px] app-muted">
                      ${s.photoTr14 ? `<img src="${s.photoTr14}" class="w-full h-full object-cover" />` : 'ทร.14'}
                    </div>
                    <div class="h-14 rounded-lg border app-border overflow-hidden bg-black/20 flex items-center justify-center text-[9px] app-muted">
                      ${s.photoCurrent ? `<img src="${s.photoCurrent}" class="w-full h-full object-cover" />` : 'ปัจจุบัน'}
                    </div>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="font-bold text-sm truncate">${App.escapeHtml(s.name)} ${s.alias ? `<span class="text-amber-400">(${App.escapeHtml(s.alias)})</span>` : ''}</div>
                    <div class="text-xs app-muted truncate">⚖️ ${App.escapeHtml(s.charge || '-')}</div>
                    ${s.stolenProperty ? `<div class="text-xs text-amber-400 truncate mt-0.5">🗃 ${App.escapeHtml(s.stolenProperty)}</div>` : ''}
                    <div class="text-[11px] app-muted mt-1">🚓 ${App.escapeHtml(s.arrestTeam || '-')} • ${App.formatThaiDate(s.arrestDate, true)}</div>
                  </div>
                </div>
              </div>
            `).join('') || `<div class="tone-dark accent-indigo md:col-span-2 text-center py-6 app-muted text-sm">ไม่พบประวัติผู้ต้องหา</div>`}
          </div>
        </div>
      </div>
    `;
  }

  function openModal(id) {
    const s = App.state.suspects.find(x => x.id === id);
    if (!s) return;
    confirmDeleteId = null;

    const html = `
      <div class="space-y-3 text-sm">
        <div class="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div class="text-center">
            <div class="text-[11px] app-muted mb-1">ภาพ ทร.14</div>
            <div class="h-32 rounded-xl border app-border overflow-hidden bg-black/20 flex items-center justify-center text-xs app-muted">
              ${s.photoTr14 ? `<img src="${s.photoTr14}" class="w-full h-full object-cover" />` : 'ไม่มีภาพ'}
            </div>
          </div>
          <div class="text-center">
            <div class="text-[11px] app-muted mb-1">ภาพถ่ายปัจจุบัน</div>
            <div class="h-32 rounded-xl border app-border overflow-hidden bg-black/20 flex items-center justify-center text-xs app-muted">
              ${s.photoCurrent ? `<img src="${s.photoCurrent}" class="w-full h-full object-cover" />` : 'ไม่มีภาพ'}
            </div>
          </div>
        </div>
        <div class="p-3 rounded-xl border app-border space-y-1 text-xs">
          <div><b>ชื่อ-สกุล:</b> ${App.escapeHtml(s.name)} ${s.alias ? `(ฉายา: ${App.escapeHtml(s.alias)})` : ''}</div>
          <div><b>อายุ/วันเกิด:</b> ${App.escapeHtml(s.age || '-')} | <b>เลขบัตร:</b> ${App.escapeHtml(s.idCard || '-')}</div>
          <div><b>🏠 ที่อยู่:</b> ${App.escapeHtml(s.address || '-')}</div>
          <div><b>⚖️ ข้อหา:</b> ${App.escapeHtml(s.charge || '-')}</div>
          <div><b>🗃 ทรัพย์ที่ถูกประทุษกรรม:</b> ${App.escapeHtml(s.stolenProperty || '-')}</div>
          <div><b>📅 วันที่จับกุม:</b> ${App.formatThaiDate(s.arrestDate, true)} | <b>🚓 ชุดจับกุม:</b> ${App.escapeHtml(s.arrestTeam || '-')}</div>
        </div>
        <div class="flex flex-wrap justify-end gap-2">
          <button onclick="App.suspects.copyLine('${s.id}')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">📋 คัดลอก LINE</button>
          <button onclick="App.suspects.startEdit('${s.id}')" class="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">✏️ แก้ไข</button>
          <button id="btn-del-sus" onclick="App.suspects.remove('${s.id}')" class="px-3 py-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/40 text-xs font-bold">🗑️ ลบ</button>
        </div>
      </div>
    `;
    App.openModal(`ประวัติผู้ต้องหา: ${s.name}`, html);
  }

  return {
    render,
    openModal,
   setField(k, v, rerender = false) { form[k] = v; if (rerender) render(); },
    setFilter(k, v) {
      filter[k] = v;
      render();
      if (k === 'query') {
        const input = document.getElementById('suspect-search-input');
        if (input) {
          input.focus();
          const len = input.value.length;
          input.setSelectionRange(len, len);
        }
      }
    },
    formatIdCard(input) {
      const digits = input.value.replace(/\D/g, '').slice(0, 13);
      const parts = [digits.slice(0, 1), digits.slice(1, 5), digits.slice(5, 10), digits.slice(10, 12), digits.slice(12, 13)].filter(Boolean);
      const formatted = parts.join('-');
      input.value = formatted;
      form.idCard = formatted;
    },
    appendProperty(label) {
      const curr = form.stolenProperty.split(',').map(x => x.trim()).filter(Boolean);
      if (!curr.includes(label)) curr.push(label);
      form.stolenProperty = curr.join(', ');
      render();
    },
    uploadPhoto(key, input) {
      const file = input.files?.[0];
      if (!file) return;
      compressImage(file, dataUrl => { form[key] = dataUrl; render(); });
    },
    clearPhoto(key) { form[key] = ''; render(); },
    resetForm() { form = emptyForm(); render(); },
    save() {
      if (!form.name.trim()) {
        App.showToast('กรุณากรอกชื่อ-นามสกุลผู้ต้องหา', 'error');
        return;
      }
      const payload = { ...form, id: form.editId || ('sus-' + Date.now()) };
      delete payload.editId;
      const idx = App.state.suspects.findIndex(x => x.id === payload.id);
      if (idx >= 0) {
        App.state.suspects[idx] = payload;
        App.showToast('อัปเดตประวัติผู้ต้องหาแล้ว');
      } else {
        App.state.suspects.unshift(payload);
        App.showToast('บันทึกประวัติผู้ต้องหาใหม่เรียบร้อยแล้ว');
      }
      App.syncSuspect(payload);
      form = emptyForm();
      render();
    },
    startEdit(id) {
      const s = App.state.suspects.find(x => x.id === id);
      if (!s) return;
      form = { ...structuredClone(s), editId: s.id };
      App.closeModal();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    copyLine(id) {
      const s = App.state.suspects.find(x => x.id === id);
      if (!s) return;
      const text = [
        `👤 ชื่อ-สกุล : ${s.name}${s.alias ? ` (ฉายา ${s.alias})` : ''}`,
        `🆔 เลขบัตร : ${s.idCard || '-'} | อายุ : ${s.age || '-'}`,
        `🏠 ที่อยู่ : ${s.address || '-'}`,
        `⚖️ ข้อหา : ${s.charge || '-'}`,
        `🗃 ทรัพย์ที่ถูกประทุษกรรม : ${s.stolenProperty || '-'}`,
        `📅 วันที่จับกุม : ${App.formatThaiDate(s.arrestDate, true)} | 🚓 ชุดจับกุม : ${s.arrestTeam || '-'}`
      ].join('\n');
  navigator.clipboard.writeText(text)
        .then(() => App.showToast('คัดลอกประวัติผู้ต้องหาแล้ว'))
        .catch(() => App.showToast('ไม่สามารถคัดลอกได้ กรุณาลองใหม่อีกครั้ง', 'error'));
    },
    remove(id) {
      if (confirmDeleteId !== id) {
        confirmDeleteId = id;
        const btn = document.getElementById('btn-del-sus');
        if (btn) {
          btn.textContent = '⚠️ กดอีกครั้งเพื่อยืนยันการลบ';
          btn.className = 'px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-bold';
        }
        return;
      }
      App.state.suspects = App.state.suspects.filter(x => x.id !== id);
      App.removeSuspectFromSheet(id);
      App.closeModal();
      render();
      App.showToast('ลบประวัติผู้ต้องหาแล้ว', 'info');
    }
  };
})();
