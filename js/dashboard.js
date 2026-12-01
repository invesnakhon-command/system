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
    const count111 = data.filter(c => c.folder === '111').length;
    const count231 = data.filter(c => c.folder === '231').length;
    const countAnajan = data.filter(c => c.folder === 'อนาจาร').length;
    const solvedCount = data.filter(c => c.status === 'จับกุมแล้ว' || c.status === 'ปิดคดี').length;
    const activeCount = data.filter(c => c.status === 'อยู่ระหว่างสืบสวน').length;

    // ภาระงานเจ้าหน้าที่
    const roleKey = App.state.workRole; // investigator | detective
    const workload = {};
    data.forEach(c => {
      const name = (c[roleKey] || 'ไม่ระบุ').trim();
      workload[name] = (workload[name] || 0) + 1;
    });
    const workloadRows = Object.entries(workload).sort((a, b) => b[1] - a[1]);
    const maxWorkload = workloadRows.length ? workloadRows[0][1] : 1;

    // จุดบอดกล้อง
    const blindSpots = data.filter(c => c.cctv === 'ไม่มีกล้อง');

    const folderPills = [
      { val: 'all', label: 'ทั้งหมด', activeClass: 'active-all' },
      { val: '111', label: 'เหตุ 111', activeClass: 'active-111' },
      { val: '231', label: 'เหตุ 231', activeClass: 'active-231' },
      { val: 'อนาจาร', label: 'เหตุ อนาจาร', activeClass: 'active-anajan' }
    ];

    container.innerHTML = `
      <div class="space-y-4">
        <!-- แถบตัวกรองแบบทันสมัย -->
        <div class="dash-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5">
            ${folderPills.map(p => `
              <button type="button" onclick="App.dashboard.setFilter('folder', '${p.val}')"
                class="dash-pill ${filters.folder === p.val ? p.activeClass : ''}">
                ${p.label}
              </button>
            `).join('')}
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs app-muted shrink-0">สถานะ:</span>
            <select class="field-input !w-auto !py-1.5 text-xs font-semibold" onchange="App.dashboard.setFilter('status', this.value)">
              <option value="all" ${filters.status === 'all' ? 'selected' : ''}>ทุกสถานะ</option>
              <option value="อยู่ระหว่างสืบสวน" ${filters.status === 'อยู่ระหว่างสืบสวน' ? 'selected' : ''}>อยู่ระหว่างสืบสวน</option>
              <option value="จับกุมแล้ว" ${filters.status === 'จับกุมแล้ว' ? 'selected' : ''}>จับกุมแล้ว</option>
              <option value="ปิดคดี" ${filters.status === 'ปิดคดี' ? 'selected' : ''}>ปิดคดี</option>
            </select>
          </div>
        </div>

        <!-- การ์ดสรุปคดีรับแจ้งทั้งหมด (Hero Card) -->
        <div class="dash-hero">
          <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
                <svg class="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  <path d="m9 12 2 2 4-4"/>
                </svg>
              </div>
              <div>
                <div class="text-xs font-semibold app-muted uppercase tracking-wide">คดีรับแจ้งทั้งหมด</div>
                <div class="flex items-baseline gap-2 mt-0.5">
                  <span class="text-3xl sm:text-4xl font-extrabold text-amber-400 leading-none">${total}</span>
                  <span class="text-sm font-semibold app-muted">คดี</span>
                </div>
              </div>
            </div>

            <!-- สัดส่วนย่อยแยกตามแฟ้มและสถานะ -->
            <div class="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <div class="px-3 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center justify-between sm:justify-start gap-2">
                <span class="text-[11px] font-semibold text-amber-400">เหตุ 111</span>
                <span class="text-sm font-extrabold">${count111}</span>
              </div>
              <div class="px-3 py-2 rounded-xl border border-red-500/30 bg-red-500/10 flex items-center justify-between sm:justify-start gap-2">
                <span class="text-[11px] font-semibold text-red-400">เหตุ 231</span>
                <span class="text-sm font-extrabold">${count231}</span>
              </div>
              <div class="px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between sm:justify-start gap-2">
                <span class="text-[11px] font-semibold text-emerald-400">อนาจาร</span>
                <span class="text-sm font-extrabold">${countAnajan}</span>
              </div>
              <div class="px-3 py-2 rounded-xl border app-border bg-slate-500/10 flex items-center justify-between sm:justify-start gap-2">
                <span class="text-[11px] font-semibold app-muted">สืบสวน / ปิดแล้ว</span>
                <span class="text-sm font-extrabold"><span class="text-sky-400">${activeCount}</span> / <span class="text-emerald-400">${solvedCount}</span></span>
              </div>
            </div>
          </div>
        </div>

        <!-- กราฟ 4 รูปแบบ -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="dash-card">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-500/20 text-blue-400">01</span>
                <span class="font-bold text-sm">สัดส่วนประเภทคดี</span>
              </div>
              <span class="text-[11px] app-muted">${total} คดี</span>
            </div>
            <div class="h-60 relative">
              ${total ? `<canvas id="chart-type"></canvas>` : `<div class="h-full flex items-center justify-center text-xs app-muted">ยังไม่มีข้อมูลคดีตามเงื่อนไข</div>`}
            </div>
          </div>

          <div class="dash-card">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-sky-500/20 text-sky-400">02</span>
                <span class="font-bold text-sm">ช่วงเวลาเกิดเหตุ (4 ช่วงเวรสายตรวจ)</span>
              </div>
            </div>
            <div class="h-60 relative"><canvas id="chart-shift"></canvas></div>
          </div>

          <div class="dash-card">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-500/20 text-amber-400">03</span>
                <span class="font-bold text-sm">อันดับพื้นที่เสี่ยงรายตำบล</span>
              </div>
              <span class="text-[11px] app-muted">Top 6</span>
            </div>
            <div class="h-60 relative">
              ${total ? `<canvas id="chart-tambon"></canvas>` : `<div class="h-full flex items-center justify-center text-xs app-muted">ยังไม่มีข้อมูลพื้นที่</div>`}
            </div>
          </div>

          <div class="dash-card">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-red-500/20 text-red-400">04</span>
                <span class="font-bold text-sm">เปรียบเทียบสถานะคดีแยกตามแฟ้ม</span>
              </div>
            </div>
            <div class="h-60 relative"><canvas id="chart-status"></canvas></div>
          </div>
        </div>

        <!-- แผงข่าวกรองและภาระงาน -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- ภาระงานเจ้าหน้าที่ -->
          <div class="dash-card space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-sm">👮</span>
                <div>
                  <div class="font-bold text-sm leading-tight">ภาระงานเจ้าหน้าที่</div>
                  <div class="text-[11px] app-muted">จัดอันดับตามจำนวนคดีที่รับผิดชอบ</div>
                </div>
              </div>
              <div class="inline-flex p-0.5 rounded-xl border app-border bg-slate-500/10 text-xs">
                <button type="button" onclick="App.dashboard.setRole('investigator')" class="px-2.5 py-1 rounded-lg font-semibold transition ${roleKey === 'investigator' ? 'bg-blue-500 text-white shadow-sm' : 'app-muted'}">พงส.</button>
                <button type="button" onclick="App.dashboard.setRole('detective')" class="px-2.5 py-1 rounded-lg font-semibold transition ${roleKey === 'detective' ? 'bg-blue-500 text-white shadow-sm' : 'app-muted'}">เวรสืบสวน</button>
              </div>
            </div>

            <div class="space-y-2.5 text-xs max-h-56 overflow-y-auto pr-1">
              ${workloadRows.map(([name, cnt], idx) => {
                const pct = Math.round((cnt / maxWorkload) * 100);
                return `
                  <div class="p-2.5 rounded-xl border app-border space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="w-5 h-5 rounded-md text-[10px] font-extrabold flex items-center justify-center shrink-0 ${idx === 0 ? 'bg-amber-500 text-slate-950' : 'bg-slate-500/20 app-muted'}">${idx + 1}</span>
                        <span class="font-semibold truncate">${App.escapeHtml(name)}</span>
                      </div>
                      <span class="font-extrabold text-amber-400 shrink-0">${cnt} คดี</span>
                    </div>
                    <div class="dash-progress-track">
                      <div class="dash-progress-fill" style="width: ${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('') || '<div class="text-center py-6 app-muted">ไม่มีข้อมูลภาระงาน</div>'}
            </div>
          </div>

          <!-- จุดบอดกล้องวงจรปิด -->
          <div class="dash-card space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center text-sm">📹</span>
                <div>
                  <div class="font-bold text-sm leading-tight">จุดบอดกล้องวงจรปิด</div>
                  <div class="text-[11px] app-muted">พื้นที่เกิดเหตุที่ยังไม่มีกล้อง CCTV</div>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-red-500/15 text-red-400 border border-red-500/30">${blindSpots.length} จุด</span>
            </div>

            <div class="space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
              ${blindSpots.map(b => `
                <div class="p-2.5 rounded-xl border border-red-500/25 bg-red-500/5 flex items-start gap-2.5">
                  <span class="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0"></span>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center justify-between gap-1">
                      <span class="font-bold truncate">${App.escapeHtml(b.type)}</span>
                      <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-500/15 text-red-400 shrink-0">ต.${App.escapeHtml(b.location?.tambon || 'ไม่ระบุ')}</span>
                    </div>
                    <div class="app-muted mt-0.5 leading-relaxed">${App.escapeHtml(b.cctvNote || 'ไม่มีกล้องในจุดเกิดเหตุ')}</div>
                  </div>
                </div>
              `).join('') || '<div class="text-center py-6 app-muted">ไม่พบจุดบอดกล้องวงจรปิด</div>'}
            </div>
          </div>
        </div>
      </div>
    `;

    buildCharts(data);
  }

  function buildCharts(data) {
    const isLight = App.state.theme === 'light';
    const textColor = isLight ? '#334155' : '#cbd5e1';
    const gridColor = isLight ? 'rgba(148, 163, 184, 0.25)' : 'rgba(148, 163, 184, 0.12)';
    const tooltipStyle = {
      backgroundColor: isLight ? 'rgba(15, 23, 42, 0.92)' : 'rgba(15, 23, 42, 0.96)',
      titleColor: '#f8fafc',
      bodyColor: '#e2e8f0',
      borderColor: 'rgba(148, 163, 184, 0.25)',
      borderWidth: 1,
      padding: 10,
      cornerRadius: 10,
      titleFont: { family: 'Sarabun', weight: 'bold' },
      bodyFont: { family: 'Sarabun' }
    };

    const commonOpts = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: textColor,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            padding: 14,
            font: { family: 'Sarabun', size: 12 }
          }
        },
        tooltip: tooltipStyle
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { family: 'Sarabun', size: 11 } },
          grid: { display: false },
          border: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: { color: textColor, stepSize: 1, font: { family: 'Sarabun', size: 11 } },
          grid: { color: gridColor, borderDash: [4, 4] },
          border: { display: false }
        }
      }
    };

    // 1. สัดส่วนประเภทคดี (Doughnut แบบวงแหวนทันสมัย)
    const elType = document.getElementById('chart-type');
    if (elType && data.length) {
      const typeCounts = {};
      data.forEach(c => { typeCounts[c.type] = (typeCounts[c.type] || 0) + 1; });
      charts.push(new Chart(elType, {
        type: 'doughnut',
        data: {
          labels: Object.keys(typeCounts),
          datasets: [{
            data: Object.values(typeCounts),
            backgroundColor: ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899'],
            borderWidth: 0,
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: textColor,
                usePointStyle: true,
                pointStyle: 'circle',
                boxWidth: 8,
                padding: 12,
                font: { family: 'Sarabun', size: 12 }
              }
            },
            tooltip: tooltipStyle
          }
        }
      }));
    }

    // 2. ช่วงเวลาเกิดเหตุ 4 ช่วงเวร
    const elShift = document.getElementById('chart-shift');
    if (elShift) {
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
      charts.push(new Chart(elShift, {
        type: 'bar',
        data: {
          labels: ['ดึก (00-06)', 'เช้า (06-12)', 'บ่าย (12-18)', 'ค่ำ (18-24)'],
          datasets: [{
            label: 'จำนวนคดี',
            data: slots,
            backgroundColor: ['#6366f1', '#0ea5e9', '#f59e0b', '#f43f5e'],
            borderRadius: 8,
            maxBarThickness: 42
          }]
        },
        options: {
          ...commonOpts,
          plugins: { ...commonOpts.plugins, legend: { display: false } }
        }
      }));
    }

    // 3. พื้นที่เสี่ยงรายตำบล
    const elTambon = document.getElementById('chart-tambon');
    if (elTambon && data.length) {
      const tambons = {};
      data.forEach(c => {
        const t = c.location?.tambon || 'ไม่ระบุ';
        tambons[t] = (tambons[t] || 0) + 1;
      });
      const sortedT = Object.entries(tambons).sort((a, b) => b[1] - a[1]).slice(0, 6);
      charts.push(new Chart(elTambon, {
        type: 'bar',
        data: {
          labels: sortedT.map(x => 'ต.' + x[0]),
          datasets: [{
            label: 'จำนวนคดี',
            data: sortedT.map(x => x[1]),
            backgroundColor: '#f59e0b',
            borderRadius: 8,
            maxBarThickness: 24
          }]
        },
        options: {
          ...commonOpts,
          indexAxis: 'y',
          plugins: { ...commonOpts.plugins, legend: { display: false } },
          scales: {
            x: {
              beginAtZero: true,
              ticks: { color: textColor, stepSize: 1, font: { family: 'Sarabun', size: 11 } },
              grid: { color: gridColor, borderDash: [4, 4] },
              border: { display: false }
            },
            y: {
              ticks: { color: textColor, font: { family: 'Sarabun', size: 11 } },
              grid: { display: false },
              border: { display: false }
            }
          }
        }
      }));
    }

    // 4. สถานะ 111 vs 231 vs อนาจาร
    const elStatus = document.getElementById('chart-status');
    if (elStatus) {
      const statuses = ['อยู่ระหว่างสืบสวน', 'จับกุมแล้ว', 'ปิดคดี'];
      const c111 = statuses.map(s => data.filter(c => c.folder === '111' && c.status === s).length);
      const c231 = statuses.map(s => data.filter(c => c.folder === '231' && c.status === s).length);
      const cAnajan = statuses.map(s => data.filter(c => c.folder === 'อนาจาร' && c.status === s).length);
      charts.push(new Chart(elStatus, {
        type: 'bar',
        data: {
          labels: statuses,
          datasets: [
            { label: 'เหตุ 111', data: c111, backgroundColor: '#f59e0b', borderRadius: 6, maxBarThickness: 26 },
            { label: 'เหตุ 231', data: c231, backgroundColor: '#ef4444', borderRadius: 6, maxBarThickness: 26 },
            { label: 'เหตุ อนาจาร', data: cAnajan, backgroundColor: '#10b981', borderRadius: 6, maxBarThickness: 26 }
          ]
        },
        options: commonOpts
      }));
    }
  }

  return {
    render,
    setFilter(k, v) { filters[k] = v; render(); },
    setRole(r) { App.state.workRole = r; render(); }
  };
})();
