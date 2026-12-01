App.dashboard = (function () {
  const filters = { folder: 'all', status: 'all' };
  let charts = [];

  function destroyCharts() {
    charts.forEach(ch => ch.destroy());
    charts = [];
  }

  function render() {
    destroyCharts();
    const container = document.getElementById('tab-dashboard');
    const data = App.state.cases.filter(c => {
      if (filters.folder !== 'all' && c.folder !== filters.folder) return false;
      if (filters.status !== 'all' && c.status !== filters.status) return false;
      return true;
    });

    const total = data.length;
    const withCctv = data.filter(c => c.cctv === 'มีกล้อง').length;
    const cctvPct = total ? Math.round((withCctv / total) * 100) : 0;
    const knownSuspect = data.filter(c => !c.unknownSuspect && (c.suspects || []).length > 0).length;
    const cluePct = total ? Math.round((knownSuspect / total) * 100) : 0;

    // ภาระงานเจ้าหน้าที่
    const roleKey = App.state.workRole; // investigator | detective
    const workload = {};
    data.forEach(c => {
      const name = (c[roleKey] || 'ไม่ระบุ').trim();
      workload[name] = (workload[name] || 0) + 1;
    });
    const workloadRows = Object.entries(workload).sort((a, b) => b[1] - a[1]);

    // จุดบอดกล้อง
    const blindSpots = data.filter(c => c.cctv === 'ไม่มีกล้อง');

    // อาวุธ (231) & ทรัพย์เป้าหมาย (111)
    const weapons = {};
    const props = {};
    data.forEach(c => {
      if (c.folder === '231') {
        (c.suspects || []).forEach(s => { if (s.weapon) weapons[s.weapon] = (weapons[s.weapon] || 0) + 1; });
      } else {
        (c.items || []).forEach(it => { props[it] = (props[it] || 0) + 1; });
      }
    });

    container.innerHTML = `
      <div class="space-y-4">
        <!-- ตัวกรอง -->
        <div class="tone-dark accent-blue flex flex-wrap gap-2 items-center justify-between">
          <div class="font-bold text-sm">📊 ตัวกรองสถิติแบบเรียลไทม์</div>
          <div class="flex gap-2">
           <select class="field-input !w-auto text-xs" onchange="App.dashboard.setFilter('folder', this.value)">
              <option value="all" ${filters.folder === 'all' ? 'selected' : ''}>ทุกแฟ้มคดี</option>
              <option value="111" ${filters.folder === '111' ? 'selected' : ''}>เหตุ 111</option>
              <option value="231" ${filters.folder === '231' ? 'selected' : ''}>เหตุ 231</option>
              <option value="อนาจาร" ${filters.folder === 'อนาจาร' ? 'selected' : ''}>เหตุ อนาจาร</option>
            </select>
            </select>
            <select class="field-input !w-auto text-xs" onchange="App.dashboard.setFilter('status', this.value)">
              <option value="all" ${filters.status === 'all' ? 'selected' : ''}>ทุกสถานะ</option>
              <option value="อยู่ระหว่างสืบสวน" ${filters.status === 'อยู่ระหว่างสืบสวน' ? 'selected' : ''}>อยู่ระหว่างสืบสวน</option>
              <option value="จับกุมแล้ว" ${filters.status === 'จับกุมแล้ว' ? 'selected' : ''}>จับกุมแล้ว</option>
              <option value="ปิดคดี" ${filters.status === 'ปิดคดี' ? 'selected' : ''}>ปิดคดี</option>
            </select>
          </div>
        </div>

        <!-- การ์ด KPI 3 หัวข้อเท่านั้น -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="tone-light accent-gold">
            <div class="text-xs app-muted">คดีรับแจ้งทั้งหมด</div>
            <div class="text-3xl font-extrabold text-amber-400 mt-1">${total} <span class="text-sm font-normal app-muted">คดี</span></div>
          </div>
          <div class="tone-dark accent-blue">
            <div class="text-xs app-muted">ความครอบคลุมกล้อง CCTV</div>
            <div class="text-3xl font-extrabold text-emerald-400 mt-1">${cctvPct}% <span class="text-xs font-normal app-muted">(${withCctv}/${total} คดี)</span></div>
          </div>
          <div class="tone-light accent-indigo">
            <div class="text-xs app-muted">อัตราการทราบตัว/มีเบาะแสผู้ก่อเหตุ</div>
            <div class="text-3xl font-extrabold text-indigo-400 mt-1">${cluePct}% <span class="text-xs font-normal app-muted">(${knownSuspect}/${total} คดี)</span></div>
          </div>
        </div>

        <!-- กราฟ 4 รูปแบบ -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div class="tone-dark accent-blue">
            <div class="font-bold text-sm mb-2">1. สัดส่วนประเภทคดี</div>
            <div class="h-56"><canvas id="chart-type"></canvas></div>
          </div>
          <div class="tone-light accent-blue">
            <div class="font-bold text-sm mb-2">2. ช่วงเวลาเกิดเหตุ (4 ช่วงเวรสายตรวจ)</div>
            <div class="h-56"><canvas id="chart-shift"></canvas></div>
          </div>
          <div class="tone-light accent-gold">
            <div class="font-bold text-sm mb-2">3. อันดับพื้นที่เสี่ยงรายตำบล</div>
            <div class="h-56"><canvas id="chart-tambon"></canvas></div>
          </div>
          <div class="tone-dark accent-red">
            <div class="font-bold text-sm mb-2">4. เปรียบเทียบสถานะคดี (เหตุ 111 vs เหตุ 231)</div>
            <div class="h-56"><canvas id="chart-status"></canvas></div>
          </div>
        </div>

        <!-- แผงข่าวกรองและภาระงาน -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div class="tone-dark accent-blue space-y-2">
            <div class="flex items-center justify-between">
              <div class="font-bold text-sm">👮 ภาระงานเจ้าหน้าที่</div>
              <div class="flex gap-1 text-xs">
                <button onclick="App.dashboard.setRole('investigator')" class="px-2 py-1 rounded-lg border ${roleKey === 'investigator' ? 'bg-blue-500 text-white border-blue-500' : 'app-border app-muted'}">พงส.</button>
                <button onclick="App.dashboard.setRole('detective')" class="px-2 py-1 rounded-lg border ${roleKey === 'detective' ? 'bg-blue-500 text-white border-blue-500' : 'app-border app-muted'}">เวรสืบสวน</button>
              </div>
            </div>
            <div class="space-y-1.5 text-xs">
              ${workloadRows.map(([name, cnt]) => `
                <div class="flex items-center justify-between p-2 rounded-lg border app-border">
                  <span>${App.escapeHtml(name)}</span>
                  <span class="font-bold text-amber-400">${cnt} คดี</span>
                </div>
              `).join('') || '<div class="app-muted">ไม่มีข้อมูล</div>'}
            </div>
          </div>

          <div class="tone-light accent-red space-y-2">
            <div class="font-bold text-sm">📹 จุดบอดกล้องวงจรปิด (${blindSpots.length} จุด)</div>
            <div class="space-y-1.5 text-xs max-h-44 overflow-y-auto">
              ${blindSpots.map(b => `
                <div class="p-2 rounded-lg border border-red-500/30 bg-red-500/10">
                  <div class="font-bold">${App.escapeHtml(b.type)} — ต.${App.escapeHtml(b.location?.tambon || '-')}</div>
                  <div class="app-muted">${App.escapeHtml(b.cctvNote || 'ไม่มีกล้องในจุดเกิดเหตุ')}</div>
                </div>
              `).join('') || '<div class="app-muted">ไม่พบจุดบอดกล้อง</div>'}
            </div>
          </div>
        </div>
      </div>
    `;

    buildCharts(data);
  }

  function buildCharts(data) {
    const isLight = App.state.theme === 'light';
    const textColor = isLight ? '#1e293b' : '#cbd5e1';
    const gridColor = isLight ? 'rgba(148,163,184,0.3)' : 'rgba(148,163,184,0.15)';
    const commonOpts = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textColor, font: { family: 'Sarabun' } } } },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor } }
      }
    };

    // 1. ประเภทคดี
    const typeCounts = {};
    data.forEach(c => { typeCounts[c.type] = (typeCounts[c.type] || 0) + 1; });
    charts.push(new Chart(document.getElementById('chart-type'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(typeCounts),
        datasets: [{ data: Object.values(typeCounts), backgroundColor: ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899'] }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: textColor } } } }
    }));

  // 2. ช่วงเวลา 4 เวร
    const slots = [0, 0, 0, 0];
    data.forEach(c => {
      if (!c.incidentTime || !c.incidentTime.includes(':')) return;
      const h = parseInt(c.incidentTime.split(':')[0], 10);
      if (Number.isNaN(h)) return;
      if (h < 6) slots[0]++;
      else if (h < 12) slots[1]++;
      else if (h < 18) slots[2]++;
      else slots[3]++;
    });
  charts.push(new Chart(document.getElementById('chart-tambon'), {
      type: 'bar',
      data: {
        labels: sortedT.map(x => 'ต.' + x[0]),
        datasets: [{ label: 'จำนวนคดี', data: sortedT.map(x => x[1]), backgroundColor: '#f59e0b', borderRadius: 6 }]
      },
      options: {
        ...commonOpts,
        indexAxis: 'y',
        scales: {
          x: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
      }
    }));
    // 3. พื้นที่เสี่ยงรายตำบล
    const tambons = {};
    data.forEach(c => {
      const t = c.location?.tambon || 'ไม่ระบุ';
      tambons[t] = (tambons[t] || 0) + 1;
    });
    const sortedT = Object.entries(tambons).sort((a, b) => b[1] - a[1]).slice(0, 6);
    charts.push(new Chart(document.getElementById('chart-tambon'), {
      type: 'bar',
      data: {
        labels: sortedT.map(x => 'ต.' + x[0]),
        datasets: [{ label: 'จำนวนคดี', data: sortedT.map(x => x[1]), backgroundColor: '#f59e0b', borderRadius: 6 }]
      },
      options: { ...commonOpts, indexAxis: 'y' }
    }));

  // 4. สถานะ 111 vs 231 vs อนาจาร
    const statuses = ['อยู่ระหว่างสืบสวน', 'จับกุมแล้ว', 'ปิดคดี'];
    const c111 = statuses.map(s => data.filter(c => c.folder === '111' && c.status === s).length);
    const c231 = statuses.map(s => data.filter(c => c.folder === '231' && c.status === s).length);
    const cAnajan = statuses.map(s => data.filter(c => c.folder === 'อนาจาร' && c.status === s).length);
    charts.push(new Chart(document.getElementById('chart-status'), {
      type: 'bar',
      data: {
        labels: statuses,
        datasets: [
          { label: 'เหตุ 111', data: c111, backgroundColor: '#f59e0b', borderRadius: 6 },
          { label: 'เหตุ 231', data: c231, backgroundColor: '#ef4444', borderRadius: 6 },
          { label: 'เหตุ อนาจาร', data: cAnajan, backgroundColor: '#10b981', borderRadius: 6 }
        ]
      },
      options: commonOpts
    }));
  }

  return {
    render,
    setFilter(k, v) { filters[k] = v; render(); },
    setRole(r) { App.state.workRole = r; render(); }
  };
})();
