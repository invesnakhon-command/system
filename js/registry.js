App.registry = (function () {
let officerMode = 'investigator'; // 'investigator' | 'detective'
 let selectedOfficer = '';
  let selectedSquad = '';
  let selectedSquadShift = '';
  let showCurrentShiftSummary = false;

 const SQUAD_CONFIG = [
    {
      id: 'ชป.1', num: '1', label: 'ชป.1',
      cardBg: 'bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/35 hover:border-emerald-400/70',
      activeBg: 'bg-gradient-to-br from-emerald-500/35 via-emerald-500/15 to-emerald-950/30 border-emerald-400 ring-1 ring-emerald-400/50 shadow-lg shadow-emerald-500/15',
      topBar: 'from-transparent via-emerald-400/80 to-transparent',
      badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      dot: 'bg-emerald-400',
      glow: 'bg-emerald-400/20',
      watermark: 'text-emerald-400'
    },
    {
      id: 'ชป.2', num: '2', label: 'ชป.2',
      cardBg: 'bg-gradient-to-br from-amber-500/20 via-amber-500/5 to-transparent border-amber-500/35 hover:border-amber-400/70',
      activeBg: 'bg-gradient-to-br from-amber-500/35 via-amber-500/15 to-amber-950/30 border-amber-400 ring-1 ring-amber-400/50 shadow-lg shadow-amber-500/15',
      topBar: 'from-transparent via-amber-400/80 to-transparent',
      badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      dot: 'bg-amber-400',
      glow: 'bg-amber-400/20',
      watermark: 'text-amber-400'
    },
    {
      id: 'ชป.3', num: '3', label: 'ชป.3',
      cardBg: 'bg-gradient-to-br from-red-500/20 via-red-500/5 to-transparent border-red-500/35 hover:border-red-400/70',
      activeBg: 'bg-gradient-to-br from-red-500/35 via-red-500/15 to-red-950/30 border-red-400 ring-1 ring-red-400/50 shadow-lg shadow-red-500/15',
      topBar: 'from-transparent via-red-400/80 to-transparent',
      badge: 'bg-red-500/15 text-red-400 border-red-500/30',
      dot: 'bg-red-400',
      glow: 'bg-red-400/20',
      watermark: 'text-red-400'
    }
  ];

 // คำนวณ ชป., วันผลัดเวร และเวลารับแจ้งสำหรับเรียงลำดับ (ตัดรอบ 08.00 น. / อ้างอิง 4 ธ.ค. 2569 หลัง 08.00 น. = ชป.1)
  function getDutyInfoFromReport(reportDate, reportTime) {
    if (!reportDate) return { squad: '', dutyDateStr: '', nextDateStr: '', reportTs: 0 };
    const m = String(reportDate).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return { squad: '', dutyDateStr: '', nextDateStr: '', reportTs: 0 };

    let year = parseInt(m[1], 10);
    if (year > 2400) year -= 543;
    const month = parseInt(m[2], 10);
    const day = parseInt(m[3], 10);

    let hour = 8, minute = 0;
    let dutyUtc = Date.UTC(year, month - 1, day);

    if (reportTime) {
      const tm = String(reportTime).trim().match(/^(\d{1,2})[:.](\d{2})/);
      if (tm) {
        hour = parseInt(tm[1], 10);
        minute = parseInt(tm[2], 10);
        if (hour * 60 + minute < 8 * 60) {
          dutyUtc -= 86400000; // ก่อน 08.00 น. นับเป็นเวรของวันก่อนหน้า
        }
      }
    }

    const fmtIso = (utcMs) => {
      const d = new Date(utcMs);
      const y = d.getUTCFullYear();
      const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
      const da = String(d.getUTCDate()).padStart(2, '0');
      return `${y}-${mo}-${da}`;
    };

    const anchorUtc = Date.UTC(2026, 11, 4); // 2026-12-04
    const diffDays = Math.round((dutyUtc - anchorUtc) / 86400000);
    const idx = ((diffDays % 3) + 3) % 3;

    return {
      squad: ['ชป.1', 'ชป.2', 'ชป.3'][idx],
      dutyDateStr: fmtIso(dutyUtc),
      nextDateStr: fmtIso(dutyUtc + 86400000),
      reportTs: Date.UTC(year, month - 1, day, hour, minute)
    };
  }

function getSquadFromReport(reportDate, reportTime) {
    return getDutyInfoFromReport(reportDate, reportTime).squad;
  }

  function formatIncidentPeriod(c) {
    const startDate = App.formatThaiDate ? App.formatThaiDate(c.incidentDate, true) : (c.incidentDate || '-');
    const startText = `${startDate}${c.incidentTime ? ` เวลา ${c.incidentTime} น.` : ''}`;
    const endParts = [];
    if (c.incidentEndDate) endParts.push(App.formatThaiDate ? App.formatThaiDate(c.incidentEndDate, true) : c.incidentEndDate);
    if (c.incidentEndTime) endParts.push(`เวลา ${c.incidentEndTime} น.`);
    return endParts.length ? `${startText} ถึง ${endParts.join(' ')}` : startText;
  }

  function getCasesBySquad(squadId) {
    const allCases = App.state.cases || [];
    return allCases
      .filter(c => getDutyInfoFromReport(c.reportDate, c.reportTime).squad === squadId)
      .sort((a, b) => {
        const ta = getDutyInfoFromReport(a.reportDate, a.reportTime).reportTs;
        const tb = getDutyInfoFromReport(b.reportDate, b.reportTime).reportTs;
        return ta - tb; // เรียงจากเวลารับแจ้งก่อน ➔ หลัง
      });
  }

  function getSquadShifts(squadId) {
    const cases = getCasesBySquad(squadId);
    const map = {};
    cases.forEach(c => {
      const info = getDutyInfoFromReport(c.reportDate, c.reportTime);
      if (!info.dutyDateStr) return;
      if (!map[info.dutyDateStr]) {
        map[info.dutyDateStr] = {
          dutyDateStr: info.dutyDateStr,
          nextDateStr: info.nextDateStr,
          cases: []
        };
      }
      map[info.dutyDateStr].cases.push(c);
    });
   // เรียงผลัดล่าสุดขึ้นก่อน (คดีในแต่ละผลัดเรียงเวลารับแจ้งก่อน ➔ หลังไว้แล้ว)
    return Object.values(map).sort((a, b) => b.dutyDateStr.localeCompare(a.dutyDateStr));
  }

  // ดึงผลัดเวรสำหรับปุ่ม "สรุปเหตุการณ์" (ตัดเปลี่ยนเป็น ชป. ถัดไปหลังเวลา 09.00 น. โดยไม่กระทบการนับเวร 08.00 น. ของคดี)
  function getCurrentSummaryShift() {
    const now = new Date();
    let dutyUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
   const nowMinutes = now.getHours() * 60 + now.getMinutes();
    if (nowMinutes < 9 * 60) {
      dutyUtc -= 86400000; // ก่อน 09.00 น. ยังแสดงและสรุปเหตุของผลัดเดิม
    }

    const fmtIso = (utcMs) => {
      const d = new Date(utcMs);
      const y = d.getUTCFullYear();
      const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
      const da = String(d.getUTCDate()).padStart(2, '0');
      return `${y}-${mo}-${da}`;
    };

    const anchorUtc = Date.UTC(2026, 11, 4); // 2026-12-04 = ชป.1
    const diffDays = Math.round((dutyUtc - anchorUtc) / 86400000);
    const idx = ((diffDays % 3) + 3) % 3;
    const squad = ['ชป.1', 'ชป.2', 'ชป.3'][idx];
    const dutyDateStr = fmtIso(dutyUtc);
    const nextDateStr = fmtIso(dutyUtc + 86400000);

    // ดึงเฉพาะคดีที่อยู่ในผลัดเวรนั้น (อิงเวลาเข้าเวร 08.00 น. ตามปกติ) และเรียงจากเวลารับแจ้งก่อน ➔ หลัง
    const cases = (App.state.cases || [])
      .filter(c => getDutyInfoFromReport(c.reportDate, c.reportTime).dutyDateStr === dutyDateStr)
      .sort((a, b) => {
        const ta = getDutyInfoFromReport(a.reportDate, a.reportTime).reportTs;
        const tb = getDutyInfoFromReport(b.reportDate, b.reportTime).reportTs;
        return ta - tb;
      });

    return { squad, dutyDateStr, nextDateStr, cases };
  }

  function buildCurrentShiftSummaryText(shiftObj) {
    if (!shiftObj || !shiftObj.cases.length) return '';
    const startThai = App.formatThaiDate ? App.formatThaiDate(shiftObj.dutyDateStr, true) : shiftObj.dutyDateStr;
    const endThai = App.formatThaiDate ? App.formatThaiDate(shiftObj.nextDateStr, true) : shiftObj.nextDateStr;

    const lines = [
      `📋สรุปเหตุประจำเวร ${shiftObj.squad}`,
      `🗓️ผลัดวันที่ ${startThai} (08.00 น.) – ${endThai} (07.59 น.)`,
      `📊รวมทั้งหมด ${shiftObj.cases.length} เหตุ`,
      ``
    ];

    shiftObj.cases.forEach((c, idx) => {
      const repDate = App.formatThaiDate ? App.formatThaiDate(c.reportDate, true) : (c.reportDate || '-');
      const incDate = App.formatThaiDate ? App.formatThaiDate(c.incidentDate, true) : (c.incidentDate || '-');
                   const isFoundBody = c.folder === 'พบศพ';
      const isMissingPerson = c.folder === 'คนหาย';
      const is231Like = c.folder === '231' || isFoundBody;
      const is241Like = (c.folder === '231' && c.is241) || isFoundBody;
      const victimLabel = is241Like ? 'ผู้เสียชีวิต' : isMissingPerson ? 'คนหาย' : 'ผู้เสียหาย';
      const victimAddr = App.formatAddress ? App.formatAddress(c.victim?.address) : '-';
      const cctvLabel = c.cctv === 'มีกล้อง'
        ? 'มีกล้องวงจรปิด'
        : c.cctv === 'ไม่มีกล้อง'
          ? 'ไม่มีกล้องวงจรปิด'
          : (c.cctv || '-');

      const rawType = (c.type || 'ไม่ระบุประเภทเหตุ').trim();
      let titleText = '';
           if (isFoundBody) {
        titleText = rawType.startsWith('เหตุ') ? rawType : `เหตุพบศพ (${rawType})`;
      } else if (isMissingPerson) {
        titleText = rawType.startsWith('เหตุ') ? rawType : `เหตุคนหาย (${rawType})`;
      } else if (c.folder === '231') {
        const prefix231 = c.is241 ? 'เหตุฆ่าผู้อื่น' : 'เหตุทำร้ายร่างกาย';
        titleText = rawType.startsWith('เหตุ') ? rawType : `${prefix231} (${rawType})`;
      } else {
        titleText = rawType.startsWith('เหตุ') ? rawType : `เหตุ${rawType}`;
      }

      lines.push(`      ⛔${idx + 1}.${titleText}`);
      lines.push(`⏰รับแจ้งเหตุ วันที่ ${repDate}${c.reportTime ? ` เวลา ${c.reportTime} น.` : ''}`);
      lines.push(`📆เหตุเกิด วันที่ ${formatIncidentPeriod(c)}`);
           lines.push(`🛡️${isFoundBody ? 'สถานที่พบศพ' : 'สถานที่เกิดเหตุ'} ${App.formatAddress ? App.formatAddress(c.location) : '-'}`);
           lines.push(`👱‍♂️${victimLabel} ${c.victim?.name || '-'}${c.victim?.age ? ` อายุ ${c.victim.age} ปี` : ''}${victimAddr && victimAddr !== '-' ? ` ที่อยู่ ${victimAddr}` : ''}`);
      if (!isFoundBody && c.victim?.phone && c.victim.phone.trim()) {
        lines.push(`📲เบอร์โทร ${c.victim.phone.trim()}`);
      }

      if (isFoundBody) {
        lines.push(`🔍สภาพศพ ${c.bodyCondition || '-'}`);
        lines.push(`👁️ผู้พบศพ ${c.finder?.name || '-'}${c.finder?.age ? ` อายุ ${c.finder.age} ปี` : ''}${c.finder?.phone ? ` โทร ${c.finder.phone}` : ''}`);
        if (c.finder?.address && c.finder.address.trim()) {
          lines.push(`🏠ที่อยู่ผู้พบศพ ${c.finder.address.trim()}`);
        }
        lines.push(`🛂พงส.เวร ${c.investigator || '-'}`);
        lines.push(`🛂เวรสืบสวน ${c.detective || '-'}`);
        if (c.woundStatus === 'พบบาดแผล') {
          const injuries = (c.injuries || []).map(it => String(it || '').trim()).filter(Boolean);
          lines.push(`🩹พบบาดแผลบริเวณ`);
          if (injuries.length) injuries.forEach((it, i) => lines.push(`${i + 1}.${it.replace(/^\d+\.\s*/, '')}`));
          else lines.push(`-`);
        } else {
          lines.push(`🩹บาดแผล ไม่พบบาดแผล`);
        }
        lines.push(`📕พฤติการณ์ ${c.details || '-'}`);
        lines.push(`👨‍👩‍👧‍👦ญาติผู้เสียชีวิต ${c.familyConsent || 'ญาติไม่ติดใจ'}`);
        const docOp = (c.doctorOpinion || '').trim();
        const docHrs = (c.doctorDeathHours || '').trim();
        lines.push(`🩺แพทย์เวร ชันสูตร เบื้องต้น แพทย์เวรฯสันนิษฐานว่า ${docOp || '-'}${docHrs ? ` เสียชีวิตมาแล้ว ${docHrs} ชม.` : ''}`);
        if (c.additionalInfo && c.additionalInfo.trim()) {
          lines.push(`📝ข้อมูลเพิ่มเติม ${c.additionalInfo.trim()}`);
        }
        return;
      }

           if (isMissingPerson) {
        lines.push(`📢ผู้แจ้ง ${c.reporter?.name || '-'}${c.reporter?.age ? ` อายุ ${c.reporter.age} ปี` : ''}${c.reporter?.phone ? ` โทร ${c.reporter.phone}` : ''}`);
        if (c.reporter?.address && c.reporter.address.trim()) {
          lines.push(`🏠ที่อยู่ผู้แจ้ง ${c.reporter.address.trim()}`);
        }
      }

      if (is241Like) {
        lines.push(`👁️ผู้พบศพ ${c.finder?.name || '-'}${c.finder?.age ? ` อายุ ${c.finder.age} ปี` : ''}${c.finder?.phone ? ` โทร ${c.finder.phone}` : ''}`);
        if (c.finder?.address && c.finder.address.trim()) {
          lines.push(`🏠ที่อยู่ผู้พบศพ ${c.finder.address.trim()}`);
        }
      }

      lines.push(`🛂พงส.เวร ${c.investigator || '-'}`);
      lines.push(`🛂เวรสืบสวน ${c.detective || '-'}`);

     if (c.folder === '111') {
        const items = (c.items || []).map(it => String(it || '').trim()).filter(Boolean);
        const isOnlyDamaged = String(c.type || '').trim() === 'ทำให้เสียทรัพย์' && !items.length;
        if (!isOnlyDamaged) {
          lines.push(`💰ทรัพย์สินที่สูญหาย`);
          if (items.length) {
            items.forEach((it, i) => {
              const cleanItem = it.replace(/^\d+\.\s*/, '');
              lines.push(`${i + 1}.${cleanItem}`);
            });
          } else {
            lines.push(`-`);
          }
        }
        if (String(c.type || '').includes('ทำให้เสียทรัพย์') || (c.damagedItems || []).length) {
          const damaged = (c.damagedItems || []).map(it => String(it || '').trim()).filter(Boolean);
          lines.push(`💥ทรัพย์สินที่ได้รับความเสียหาย`);
          if (damaged.length) {
            damaged.forEach((it, i) => {
              const cleanDam = it.replace(/^\d+\.\s*/, '');
              lines.push(`${i + 1}.${cleanDam}`);
            });
          } else {
            lines.push(`-`);
          }
        }
            } else if (c.folder === 'บุกรุก') {
        if (c.lostItemStatus === 'มีทรัพย์สินสูญหาย' || (c.items || []).length) {
          const items = (c.items || []).map(it => String(it || '').trim()).filter(Boolean);
          lines.push(`💰ทรัพย์สินที่สูญหาย`);
          if (items.length) {
            items.forEach((it, i) => lines.push(`${i + 1}.${it.replace(/^\d+\.\s*/, '')}`));
          } else {
            lines.push(`-`);
          }
                } else {
          lines.push(`💰ทรัพย์สินที่สูญหาย ไม่มีทรัพย์สินสูญหาย`);
        }
      } else if (!isMissingPerson) {
        const injLabel = c.folder === 'อนาจาร'
          ? 'ได้รับบาดเจ็บ/เสียหาย'
          : (c.is241 ? 'พบบาดแผลบริเวณ' : 'ได้รับบาดเจ็บ บริเวณ');
        const injuries = (c.injuries || []).map(it => String(it || '').trim()).filter(Boolean);
        lines.push(`🩹${injLabel}`);
        if (injuries.length) {
          injuries.forEach((it, i) => {
            const cleanInj = it.replace(/^\d+\.\s*/, '');
            lines.push(`${i + 1}.${cleanInj}`);
          });
        } else {
          lines.push(`-`);
        }
      }

           lines.push(`📕พฤติการณ์ ${c.details || '-'}`);
      if (isMissingPerson) {
        lines.push(`❓มูลเหตุ ${c.motive || '-'}`);
      }

           if (is241Like && c.bodyCondition) {
        lines.push(`🔍สภาพศพ ${c.bodyCondition}`);
      }
      if (is231Like && (c.witnesses || []).length) {
        const wit = c.witnesses
          .map(w => `${w.name || '-'}${w.age ? ` (${w.age} ปี)` : ''}${w.contact ? ` ${w.contact}` : ''}`)
          .join(' / ');
        lines.push(`🗣️พยาน ${wit}`);
      }

      lines.push(`▶️กล้องวงจรปิด ${cctvLabel}${c.cctvNote ? ` (${c.cctvNote})` : ''}`);

           if (!is231Like) {
        if (!isMissingPerson) {
          const validSus = (c.suspects || []).filter(s => (s.name || '').trim() || (s.age || '').trim() || (s.vehicle || '').trim());
          if (validSus.length) {
            const sus = validSus
              .map(s => `${(s.name || '').trim() || 'ไม่ทราบชื่อ'}${(s.age || '').trim() ? ` (${s.age.trim()} ปี)` : ''}${(s.vehicle || '').trim() ? ` ยานพาหนะ: ${s.vehicle.trim()}` : ''}`)
              .join(', ');
            lines.push(`👤ผู้ก่อเหตุ/ผู้ต้องสงสัย ${sus}`);
          }
        }
      } else {
        if (validSus.length) {
          const sus = validSus
            .map(s => `${(s.name || '').trim() || 'ไม่ทราบชื่อ'}${(s.age || '').trim() ? ` (${s.age.trim()} ปี)` : ''}${(s.vehicle || '').trim() ? ` ยานพาหนะ: ${s.vehicle.trim()}` : ''}`)
            .join(', ');
          lines.push(`👤ผู้ก่อเหตุ/ผู้ต้องสงสัย ${sus}`);
        }
      } else {
        if (c.unknownSuspect) {
          lines.push(`👤ผู้ก่อเหตุ ไม่รู้ตัวผู้ก่อเหตุ`);
        } else {
          const validSus = (c.suspects || [])
            .map(s => {
              const parts = [];
              if ((s.name || '').trim()) parts.push(s.name.trim());
              if ((s.age || '').trim()) parts.push(`อายุ ${s.age.trim()} ปี`);
              if ((s.weapon || '').trim()) parts.push(`อาวุธ: ${s.weapon.trim()}`);
              if ((s.vehicle || '').trim()) parts.push(`ยานพาหนะ: ${s.vehicle.trim()}`);
              return parts.join(' ');
            })
            .filter(Boolean);
          if (validSus.length) {
            lines.push(`👤ผู้ก่อเหตุ ${validSus.join(' / ')}`);
          }
        }
      }

      if (c.additionalInfo && c.additionalInfo.trim()) {
        lines.push(`📝ข้อมูลเพิ่มเติม ${c.additionalInfo.trim()}`);
      }
    });

    lines.push(`🔴 จึงเรียนมาเพื่อโปรดทราบ`);
    return lines.join('\n');
  }

 function renderCurrentShiftSummaryBox() {
    const todayIso = App.getTodayIso();
    if (filters.query.trim() || (App.state.selectedDate && App.state.selectedDate !== todayIso)) {
      return '';
    }
    const shift = getCurrentSummaryShift();
    const startThai = App.formatThaiDate ? App.formatThaiDate(shift.dutyDateStr, true) : shift.dutyDateStr;
    const endThai = App.formatThaiDate ? App.formatThaiDate(shift.nextDateStr, true) : shift.nextDateStr;
    const summaryText = showCurrentShiftSummary ? buildCurrentShiftSummaryText(shift) : '';

    return `
      <div class="space-y-2.5">
     <button type="button" onclick="App.registry.toggleCurrentShiftSummary()"
          class="w-full py-2.5 px-3.5 rounded-2xl text-sm font-bold transition active:scale-[0.99] flex items-center justify-center gap-2 ${showCurrentShiftSummary
            ? 'bg-emerald-600 text-white shadow-md'
            : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 hover:bg-emerald-500/25'}">
          <span class="text-base leading-none">📋</span>
          <span>${showCurrentShiftSummary
            ? `ซ่อนสรุปเหตุการณ์ ${App.escapeHtml(shift.squad)}`
            : `สรุปเหตุการณ์ ${App.escapeHtml(shift.squad)} (${shift.cases.length} เหตุ)`}</span>
        </button>

        ${showCurrentShiftSummary ? `
          <div class="p-3.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="text-xs font-bold text-emerald-400">
                  📝 สรุปเหตุประจำเวร ${App.escapeHtml(shift.squad)} (${shift.cases.length} เหตุ)
                </div>
                <div class="text-[11px] app-muted">
                  ผลัด ${App.escapeHtml(startThai)} (08.00 น.) – ${App.escapeHtml(endThai)} (07.59 น.)
                </div>
              </div>
              ${shift.cases.length ? `
                <button type="button" onclick="App.registry.copyCurrentShiftSummary()"
                  class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shrink-0">
                  📋 คัดลอกส่ง LINE
                </button>
              ` : ''}
            </div>
            ${shift.cases.length ? `
              <textarea id="current-shift-summary-text" rows="11"
                class="w-full p-2.5 rounded-xl border app-border bg-black/30 text-xs leading-relaxed outline-none">${App.escapeHtml(summaryText)}</textarea>
            ` : `
              <div class="text-xs app-muted text-center py-4 rounded-xl bg-black/20 border app-border">
                ยังไม่มีเหตุการณ์รับแจ้งในผลัดเวร ${App.escapeHtml(shift.squad)} (${App.escapeHtml(startThai)} – ${App.escapeHtml(endThai)})
              </div>
            `}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderSquadCard() {
   const folderBadge = (folder) => {
      if (folder === '231') return 'bg-red-500/20 text-red-400 border-red-500/30';
      if (folder === 'อนาจาร') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    };

   const squadShifts = selectedSquad ? getSquadShifts(selectedSquad) : [];
    const activeShift = squadShifts.find(s => s.dutyDateStr === selectedSquadShift) || squadShifts[0] || null;
    const matchedCases = activeShift ? activeShift.cases : [];

    return `
      <div class="dash-card space-y-3 mt-5">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-lg">🛡️</div>
          <div>
            <div class="font-bold text-sm">แยกคดีตามชุดปฏิบัติการ (ชป.1 – ชป.3)</div>
            <div class="text-[11px] app-muted">แตะที่ ชป. เพื่อดูรายการคดี (ดูข้อมูลเท่านั้น ห้ามแก้ไข)</div>
          </div>
        </div>

      <div class="grid grid-cols-3 gap-2.5">
          ${SQUAD_CONFIG.map(sq => {
            const count = getCasesBySquad(sq.id).length;
            const isSelected = selectedSquad === sq.id;
            return `
              <button type="button" onclick="App.registry.selectSquad('${sq.id}')"
                class="group relative overflow-hidden p-3 rounded-2xl border text-left transition-all duration-200 active:scale-[0.97] ${isSelected ? sq.activeBg : sq.cardBg}">
                <!-- แถบแสงด้านบน -->
                <div class="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${sq.topBar} ${isSelected ? 'opacity-100' : 'opacity-60'}"></div>
                <!-- แสงฟุ้งพื้นหลังมุมขวาล่าง -->
                <div class="pointer-events-none absolute -bottom-4 -right-2 w-20 h-20 rounded-full blur-2xl ${sq.glow}"></div>
                <!-- กราฟิกหมายเลข ชป. ขยับเข้าในกรอบและเพิ่มความชัด -->
                <div class="pointer-events-none select-none absolute right-2 bottom-0.5 font-black italic text-[62px] leading-none tracking-tighter drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] ${sq.watermark} transition-all duration-300 ${isSelected ? 'opacity-45 scale-105' : 'opacity-[0.28] group-hover:opacity-35'}">
                  ${sq.num}
                </div>

                <!-- เนื้อหาหลักด้านหน้า -->
                <div class="relative z-10 flex flex-col justify-between min-h-[82px]">
                  <div class="flex items-center justify-between gap-1">
                    <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${sq.badge}">
                      <span class="w-1.5 h-1.5 rounded-full ${sq.dot}"></span>
                      ${sq.label}
                    </div>
                    <span class="text-[10px] app-muted transition-transform duration-200 ${isSelected ? 'rotate-180' : ''}">▼</span>
                  </div>
                  <div class="mt-3 flex items-baseline gap-1">
                    <span class="text-2xl font-black leading-none tracking-tight">${count}</span>
                    <span class="text-[11px] font-semibold app-muted">คดี</span>
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>

       ${selectedSquad ? `
          <div id="squad-cases-panel" class="pt-3 border-t app-border space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs font-bold text-amber-400">
                📂 คดีของ ${App.escapeHtml(selectedSquad)} (${matchedCases.length} คดี)
              </div>
             <div class="flex items-center gap-1.5">
                <button type="button" onclick="App.registry.selectSquad('${selectedSquad}')"
                  class="px-2 py-1 rounded-lg text-[11px] app-muted hover:bg-white/10">✕ ปิด</button>
              </div>
            </div>

            ${squadShifts.length > 1 ? `
              <div class="flex items-center gap-2">
                <span class="text-[11px] app-muted shrink-0">🗓️ เลือกผลัด:</span>
                <select onchange="App.registry.selectSquadShift(this.value)"
                  class="flex-1 text-xs rounded-lg px-2.5 py-1.5 border app-border bg-black/25 outline-none">
                  ${squadShifts.map(sh => {
                    const labelDate = App.formatThaiDate ? App.formatThaiDate(sh.dutyDateStr, true) : sh.dutyDateStr;
                    const isAct = activeShift && sh.dutyDateStr === activeShift.dutyDateStr;
                    return `<option value="${sh.dutyDateStr}" ${isAct ? 'selected' : ''}>ผลัด ${App.escapeHtml(labelDate)} (${sh.cases.length} เหตุ)</option>`;
                  }).join('')}
                </select>
              </div>
            ` : ''}

           
         ${matchedCases.length ? `
              <div class="space-y-2.5">
                ${matchedCases.map(c => {
                  const leftAccent = c.folder === '231'
                    ? 'border-l-red-500'
                    : c.folder === 'อนาจาร'
                      ? 'border-l-emerald-500'
                      : 'border-l-amber-500';
                  const rawItems = c.items || c.lostItems || c.properties || [];
                  const lostText = Array.isArray(rawItems)
                    ? rawItems.map(it => (typeof it === 'string' ? it : (it?.name || it?.text || it?.detail || ''))).filter(Boolean).join(', ')
                    : String(rawItems || '').trim();
                  const incDate = App.formatThaiDate ? App.formatThaiDate(c.incidentDate, true) : (c.incidentDate || '-');
                  const repDate = App.formatThaiDate ? App.formatThaiDate(c.reportDate, true) : (c.reportDate || '-');
                  return `
                    <div onclick="App.registry.openModal('${c.id}', true)"
                      class="p-3.5 rounded-2xl border app-border border-l-4 ${leftAccent} bg-black/20 hover:border-amber-500/50 cursor-pointer transition space-y-1.5">
                                           <div class="flex items-start justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-2 min-w-0">
                          <span class="px-2 py-0.5 rounded-md text-xs font-extrabold border shrink-0 ${folderBadge(c.folder)}">เหตุ ${App.escapeHtml(c.folder || '111')}</span>
                          <span class="font-extrabold text-sm leading-snug">${App.escapeHtml(c.type || 'ไม่ระบุประเภทเหตุ')}</span>
                        </div>
                        ${renderCreatorBadge(c)}
                      </div>
                      <div class="text-xs app-muted leading-relaxed">
                        🎯 ${App.escapeHtml(App.formatAddress(c.location))}
                      </div>
                                         <div class="text-xs leading-relaxed">
                        🧑 ${(c.folder === '231' && c.is241) || c.folder === 'พบศพ' ? 'ผู้เสียชีวิต' : c.folder === 'คนหาย' ? 'คนหาย' : 'ผู้เสียหาย'}: ${App.escapeHtml(c.victim?.name || '-')}
                        <span class="app-muted mx-1">|</span>
                        👮 เวรสืบสวน: ${App.escapeHtml(c.detective || '-')}
                      </div>
                      ${lostText ? `
                        <div class="text-xs text-amber-400 truncate">
                          📦 ทรัพย์สินที่สูญหาย: ${App.escapeHtml(lostText)}
                        </div>
                      ` : ''}
                      <div class="text-[11px] app-muted">
                        ⏰ เหตุเกิด: ${App.escapeHtml(incDate)}${c.incidentTime ? ` ${App.escapeHtml(c.incidentTime)} น.` : ''} • 📹 ${App.escapeHtml(c.cctv || '-')}
                      </div>
                      <div class="mt-2 px-3 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-between gap-2">
                        <div class="text-xs font-bold text-rose-400 shrink-0">🚨 รับแจ้งเหตุ</div>
                        <div class="text-base font-extrabold text-rose-300 text-center">${App.escapeHtml(repDate)}</div>
                        <div class="text-xs font-semibold app-muted shrink-0">${App.escapeHtml(c.reportTime || '--:--')} น.</div>
                      </div>
                    </div>
                  `;
              }).join('')}
              </div>
            ` : `<div class="text-xs app-muted text-center py-3">ยังไม่มีคดีใน ${App.escapeHtml(selectedSquad)}</div>`}
          </div>
        ` : ''}
      </div>
    `;
  }

function normalizeOfficerName(name) {
    return String(name || '')
      .normalize('NFC')
      .replace(/[\u200B-\u200F\uFEFF\u00A0]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\.\s+/g, '.')
      .trim();
  }

  function getOfficerNames(c, mode) {
    if (mode === 'investigator') {
      const name = normalizeOfficerName(c.investigator);
      return name ? [name] : [];
    }
    const list = String(c.detective || '')
      .split(',')
      .map(s => normalizeOfficerName(s))
      .filter(Boolean);
    return Array.from(new Set(list));
  }

  function renderOfficerWorkload() {
    const allCases = App.state.cases || [];
    const counts = {};
    allCases.forEach(c => {
      getOfficerNames(c, officerMode).forEach(name => {
        counts[name] = (counts[name] || 0) + 1;
      });
    });

    const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const maxCount = ranked.length ? ranked[0][1] : 1;

    const matchedCases = selectedOfficer
      ? allCases.filter(c => getOfficerNames(c, officerMode).includes(selectedOfficer))
      : [];

   const folderBadge = (folder) => {
      if (folder === '231') return 'bg-red-500/20 text-red-400 border-red-500/30';
      if (folder === 'อนาจาร') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    };

    return `
      <div class="dash-card space-y-3 mt-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-lg">👮</div>
            <div>
              <div class="font-bold text-sm">ภาระงานเจ้าหน้าที่</div>
              <div class="text-[11px] app-muted">แตะที่ชื่อเพื่อดูคดีที่รับผิดชอบด้านล่าง</div>
            </div>
          </div>
          <div class="inline-flex p-1 rounded-full border app-border bg-black/20 text-xs font-bold">
            <button type="button" onclick="App.registry.setOfficerMode('investigator')"
              class="px-3 py-1 rounded-full transition ${officerMode === 'investigator' ? 'bg-sky-500 text-white shadow' : 'app-muted'}">
              พงส.
            </button>
            <button type="button" onclick="App.registry.setOfficerMode('detective')"
              class="px-3 py-1 rounded-full transition ${officerMode === 'detective' ? 'bg-sky-500 text-white shadow' : 'app-muted'}">
              เวรสืบสวน
            </button>
          </div>
        </div>

        ${ranked.length ? `
          <div class="space-y-2">
            ${ranked.map(([name, count], idx) => {
              const pct = Math.max(8, Math.round((count / maxCount) * 100));
              const isSelected = selectedOfficer === name;
              const encName = encodeURIComponent(name);
              return `
                <button type="button" onclick="App.registry.selectOfficer('${encName}')"
                  class="w-full text-left p-3 rounded-xl border transition ${isSelected ? 'border-amber-400 bg-amber-500/10' : 'app-border hover:border-amber-500/50 bg-black/10'}">
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${idx === 0 ? 'bg-amber-500 text-slate-950' : 'bg-white/10 app-muted'}">${idx + 1}</span>
                      <span class="font-bold text-sm truncate">${App.escapeHtml(name)}</span>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span class="text-xs font-extrabold text-amber-400">${count} คดี</span>
                      <span class="text-[10px] app-muted">${isSelected ? '▲' : '▼'}</span>
                    </div>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div class="h-full rounded-full bg-amber-400" style="width:${pct}%"></div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        ` : `<div class="text-xs app-muted text-center py-4">ยังไม่มีข้อมูลเจ้าหน้าที่</div>`}

               ${selectedOfficer ? `
          <div id="officer-cases-panel" class="pt-3 border-t app-border space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs font-bold text-amber-400">
                📂 คดีของ ${App.escapeHtml(selectedOfficer)} (${matchedCases.length} คดี)
              </div>
              <div class="flex items-center gap-1.5">
                ${(() => {
                  const ct = App.findContactByName ? App.findContactByName(selectedOfficer) : null;
                  if (!ct) return '';
                  const tel = String(ct.phone || '').replace(/[^\d+]/g, '');
                  return `<a href="tel:${tel}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition whitespace-nowrap">📞 โทร ${App.escapeHtml(ct.phone)}</a>`;
                })()}
                <button type="button" onclick="App.registry.selectOfficer('${encodeURIComponent(selectedOfficer)}')"
                  class="px-2 py-0.5 rounded-lg text-[11px] app-muted hover:bg-white/10">✕ ปิด</button>
              </div>
            </div>
          ${matchedCases.length ? `
              <div class="space-y-2">
                ${matchedCases.map(c => {
                  const is111 = !c.folder || c.folder === '111';
                  const is231 = c.folder === '231';
                  const rawItems = c.items || c.lostItems || c.properties || [];
                  const lostText = Array.isArray(rawItems)
                    ? rawItems.map(it => (typeof it === 'string' ? it : (it?.name || it?.text || it?.detail || ''))).filter(Boolean).join(', ')
                    : String(rawItems || '').trim();
                  const rawInjuries = c.injuries || [];
                  const injuryText = Array.isArray(rawInjuries)
                    ? rawInjuries.map(it => String(it || '').trim()).filter(Boolean).join(', ')
                    : String(rawInjuries || '').trim();

                  return `
                <div onclick="App.registry.openModal('${c.id}', true)"
                    class="p-3 rounded-xl border app-border bg-black/15 hover:border-amber-500/50 cursor-pointer transition space-y-1">
                    <div class="flex flex-wrap items-center justify-between gap-1.5">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-bold border ${folderBadge(c.folder)}">เหตุ ${App.escapeHtml(c.folder || '111')}</span>
                        <span class="font-bold text-xs truncate">${App.escapeHtml(c.type || 'ไม่ระบุประเภทเหตุ')}</span>
                      </div>
                    </div>
                    <div class="text-[11px] app-muted">
                      ⏰ ${App.escapeHtml(c.incidentDate || '-')}${c.incidentTime ? ` เวลา ${App.escapeHtml(c.incidentTime)} น.` : ''}
                      ${c.victim?.name ? ` • 🧑 ${App.escapeHtml(c.victim.name)}` : ''}
                    </div>
                    <div class="text-[11px] app-muted truncate">
                      📍 ${App.escapeHtml(App.formatAddress(c.location))}
                    </div>
                    ${is111
                      ? `<div class="text-[11px] text-amber-400 truncate">📦 ทรัพย์สินที่สูญหาย: ${App.escapeHtml(lostText || '-')}</div>`
                      : is231
                        ? `<div class="text-[11px] text-rose-400 truncate">🩹 ${c.is241 ? 'พบบาดแผลบริเวณ' : 'บาดเจ็บ'}: ${App.escapeHtml(injuryText || '-')}</div>`
                        : (injuryText ? `<div class="text-[11px] text-emerald-400 truncate">🩹 ได้รับบาดเจ็บ/เสียหาย: ${App.escapeHtml(injuryText)}</div>` : '')}
                  </div>
                `;
                }).join('')}
              </div>
            ` : `<div class="text-xs app-muted text-center py-3">ไม่พบคดี</div>`}
          </div>
        ` : ''}
      </div>
    `;
  }
const filters = { query: '', folder: 'all' };
  let confirmDeleteId = null;
  let showMonthPicker = false;

  function buildCaseSearchText(c) {
    const parts = [];
    const collect = (val) => {
      if (val === null || val === undefined || typeof val === 'boolean') return;
      if (typeof val === 'string' || typeof val === 'number') {
        const s = String(val).trim();
        if (s) parts.push(s);
        return;
      }
      if (Array.isArray(val)) {
        val.forEach(collect);
        return;
      }
      if (typeof val === 'object') {
        Object.values(val).forEach(collect);
      }
    };
    collect(c);

    // เพิ่มข้อความรูปแบบที่แสดงผลจริง (ที่อยู่เต็ม, วันที่ไทย, เวร ชป., สถานะกล้อง)
    if (App.formatAddress) {
      parts.push(App.formatAddress(c.location));
      parts.push(App.formatAddress(c.victim?.address));
    }
    if (App.formatThaiDate) {
      if (c.reportDate) {
        parts.push(App.formatThaiDate(c.reportDate, false));
        parts.push(App.formatThaiDate(c.reportDate, true));
      }
      if (c.incidentDate) {
        parts.push(App.formatThaiDate(c.incidentDate, false));
        parts.push(App.formatThaiDate(c.incidentDate, true));
      }
    }
    const squad = getSquadFromReport(c.reportDate, c.reportTime);
    if (squad) parts.push(squad);
    if (c.cctv === 'มีกล้อง') parts.push('มีกล้องวงจรปิด');
    if (c.cctv === 'ไม่มีกล้อง') parts.push('ไม่มีกล้องวงจรปิด');

    return parts.join(' ').toLowerCase();
  }

 function isCarryoverShiftTime() {
    const now = new Date();
    return (now.getHours() * 60 + now.getMinutes()) < 9 * 60;
  }

  function getActiveDutyDate() {
    const todayIso = App.getTodayIso();
    const selected = App.state.selectedDate;
    if (!selected) {
      if (filters.query.trim()) return null;
      return isCarryoverShiftTime() ? getCurrentSummaryShift().dutyDateStr : todayIso;
    }
    // กรณีเลือกวันปัจจุบันในช่วงก่อน 09.00 น. ให้ยังแสดงเหตุของเวรก่อนหน้าอยู่
    if (selected === todayIso && isCarryoverShiftTime()) {
      return getCurrentSummaryShift().dutyDateStr;
    }
    return selected;
  }

  function getFilteredCases() {
    const targetDate = getActiveDutyDate();
    const terms = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return App.state.cases.filter(c => {
      if (targetDate) {
        const caseDutyDate = getDutyInfoFromReport(c.reportDate, c.reportTime).dutyDateStr || c.reportDate;
        if (caseDutyDate !== targetDate) return false;
      }
      if (filters.folder !== 'all' && c.folder !== filters.folder) return false;
      if (terms.length) {
        const hay = buildCaseSearchText(c);
        if (!terms.every(t => hay.includes(t))) return false;
      }
     return true;
    }).sort((a, b) => `${a.reportDate || ''} ${a.reportTime || ''}`.localeCompare(`${b.reportDate || ''} ${b.reportTime || ''}`));
  }
  function renderCalendar() {
    const year = App.state.calYear;
    const month = App.state.calMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayIso = App.getTodayIso();

const dotsByDate = {};
    App.state.cases.forEach(c => {
      const dateKey = getDutyInfoFromReport(c.reportDate, c.reportTime).dutyDateStr || c.reportDate;
      if (!dateKey) return;
      if (!dotsByDate[dateKey]) dotsByDate[dateKey] = { '111': 0, '231': 0, 'อนาจาร': 0 };
      if (c.folder === '111') dotsByDate[dateKey]['111']++;
      else if (c.folder === '231') dotsByDate[dateKey]['231']++;
      else dotsByDate[dateKey]['อนาจาร']++;
    });
    let cells = '';
    for (let i = 0; i < firstDay; i++) cells += `<div class="p-1"></div>`;

for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const shift = App.getShiftForDate(year, month, d);
      const dots = dotsByDate[iso];
      const hasCases = dots && (dots['111'] || dots['231'] || dots['อนาจาร']);
      const isSelected = App.state.selectedDate === iso;
      const isToday = todayIso === iso;

      cells += `
        <button type="button" onclick="App.registry.selectDate('${iso}')"
          class="cal-cell ${isSelected ? 'is-selected' : isToday ? 'is-today' : hasCases ? 'has-cases' : ''}">
          <span class="cal-shift-tag shift-${shift}">ชป.${shift}</span>
          <span class="text-[15px] font-extrabold leading-none my-1 ${isToday ? 'text-blue-400' : isSelected ? 'text-amber-400' : ''}">${d}</span>
          <div class="flex items-center justify-center gap-1 h-2">
            ${dots?.['111'] ? `<span class="w-1.5 h-1.5 rounded-full bg-amber-400" title="เหตุ 111 (${dots['111']})"></span>` : ''}
            ${dots?.['231'] ? `<span class="w-1.5 h-1.5 rounded-full bg-red-500" title="เหตุ 231 (${dots['231']})"></span>` : ''}
            ${dots?.['อนาจาร'] ? `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400" title="เหตุ อนาจาร (${dots['อนาจาร']})"></span>` : ''}
          </div>
        </button>
      `;
    }

  const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    return `
      <div class="cal-card space-y-3">
        <!-- หัวปฏิทิน (กดเพื่อเลือกเดือนทั้งปี) -->
        <div class="flex items-center justify-between gap-2">
          <button type="button" onclick="App.registry.toggleMonthPicker()" class="flex items-center gap-2.5 text-left rounded-xl p-1 -m-1 hover:bg-slate-500/10 transition">
            <div class="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-base shrink-0">📅</div>
            <div>
            <div class="font-extrabold text-base leading-tight flex items-center gap-1.5">
                <span>${App.THAI_MONTHS[month]} ${year + 543}</span>
                <span class="text-xl leading-none text-amber-400">${showMonthPicker ? '▴' : '▾'}</span>
              </div>
              <div class="text-[11px] app-muted">${showMonthPicker ? 'เลือกเดือนที่ต้องการดูข้อมูล' : 'แตะที่นี่เพื่อเลือกเดือนทั้งปี'}</div>
            </div>
          </button>
          <div class="inline-flex items-center gap-1 p-1 rounded-xl border app-border bg-slate-500/10">
            <button type="button" onclick="App.registry.changeMonth(-1)" class="w-7 h-7 rounded-lg hover:bg-slate-500/20 flex items-center justify-center text-xs font-bold">◀</button>
            <button type="button" onclick="App.registry.goToday()" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-bold">วันนี้</button>
            <button type="button" onclick="App.registry.changeMonth(1)" class="w-7 h-7 rounded-lg hover:bg-slate-500/20 flex items-center justify-center text-xs font-bold">▶</button>
          </div>
        </div>

        ${showMonthPicker ? `
          <!-- หน้าต่างเลือกเดือนทั้งปี (12 เดือน) -->
          <div class="p-3 rounded-xl border app-border bg-slate-500/5 space-y-3">
            <div class="flex items-center justify-between">
              <button type="button" onclick="App.registry.changeYear(-1)" class="px-3 py-1 rounded-lg border app-border hover:bg-slate-500/20 text-xs font-bold">◀ ${year + 542}</button>
              <span class="font-extrabold text-sm text-amber-400">พ.ศ. ${year + 543}</span>
              <button type="button" onclick="App.registry.changeYear(1)" class="px-3 py-1 rounded-lg border app-border hover:bg-slate-500/20 text-xs font-bold">${year + 544} ▶</button>
            </div>
            <div class="grid grid-cols-3 gap-2">
              ${App.THAI_MONTHS.map((mName, idx) => {
                const isActive = idx === month;
                const isNow = year === curYear && idx === curMonth;
                return `
                  <button type="button" onclick="App.registry.selectMonth(${idx})"
                    class="py-2 px-1 rounded-xl text-xs font-bold border transition ${isActive
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : isNow
                        ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                        : 'app-border hover:border-amber-500/50'}">
                    ${mName}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : `
          <!-- หัวตารางวัน -->
          <div class="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold app-muted pt-1">
            <div class="text-red-400">อา</div><div>จ</div><div>อ</div><div>พ</div><div>พฤ</div><div>ศ</div><div class="text-blue-400">ส</div>
          </div>

          <!-- ตารางวันที่ -->
          <div class="grid grid-cols-7 gap-1.5">${cells}</div>
        `}
        <!-- คำอธิบายสัญลักษณ์ -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t app-border text-[11px] app-muted">
          <div class="flex flex-wrap items-center gap-2">
            <span class="flex items-center gap-1"><span class="cal-shift-tag shift-1">ชป.1</span></span>
            <span class="flex items-center gap-1"><span class="cal-shift-tag shift-2">ชป.2</span></span>
            <span class="flex items-center gap-1"><span class="cal-shift-tag shift-3">ชป.3</span></span>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>111</span>
            <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-red-500 inline-block"></span>231</span>
            <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>อนาจาร</span>
          </div>
        </div>

        ${App.state.selectedDate ? `
          <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs">
            <div class="font-semibold flex items-center flex-wrap gap-1.5">
              <span>แสดงวันที่ ${App.formatThaiDate(App.state.selectedDate)}</span>
              <span class="cal-shift-tag shift-${App.getShiftFromIso(App.state.selectedDate)}">เวร ชป.${App.getShiftFromIso(App.state.selectedDate)}</span>
            </div>
           <button type="button" onclick="App.registry.selectDate(null)" class="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold">กลับวันปัจจุบัน</button>
          </div>
        ` : ''}
      </div>
    `;
  }

 function render() {
    const container = document.getElementById('tab-registry');
    const list = getFilteredCases();
    const activeDate = getActiveDutyDate();
    const todayIso = App.getTodayIso();
    const isShowingCarryover = Boolean(
      activeDate &&
      activeDate !== todayIso &&
      isCarryoverShiftTime() &&
      (!App.state.selectedDate || App.state.selectedDate === todayIso)
    );

    // จัดกลุ่มตามวันที่ผลัดเวร (ช่วงก่อน 09.00 น. จะคงแสดงเหตุของเวรก่อนหน้าจนถึง 09.00 น.)
    const groups = {};
    if (activeDate) {
      groups[activeDate] = list;
    } else {
      list.forEach(c => {
        const key = getDutyInfoFromReport(c.reportDate, c.reportTime).dutyDateStr || c.reportDate || 'ไม่ระบุวันที่';
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
      });
    }

    container.innerHTML = `
      <div class="space-y-4">
        ${renderCalendar()}

       <!-- ค้นหาและตัวกรอง -->
        <div class="tone-light accent-blue grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input id="registry-search-input" type="text" class="field-input sm:col-span-2" value="${App.escapeHtml(filters.query)}" placeholder="🔍 ค้นหาได้ทุกคำ (คดี, ชื่อ, เบอร์โทร, ที่อยู่, ทรัพย์สิน, พฤติการณ์...)" oninput="App.registry.setFilter('query', this.value)" />
          <select class="field-input" onchange="App.registry.setFilter('folder', this.value)">
            <option value="all" ${filters.folder === 'all' ? 'selected' : ''}>ทุกแฟ้มคดี</option>
            <option value="111" ${filters.folder === '111' ? 'selected' : ''}>📁 เหตุ 111</option>
            <option value="231" ${filters.folder === '231' ? 'selected' : ''}>📁 เหตุ 231</option>
            <option value="อนาจาร" ${filters.folder === 'อนาจาร' ? 'selected' : ''}>📁 เหตุ อนาจาร</option>
          </select>
        </div>

      <!-- รายการคดีจัดกลุ่มตามวันรับแจ้ง -->
        <div id="registry-case-list" class="space-y-4 scroll-mt-24">
          ${Object.keys(groups).length ? Object.entries(groups).map(([dateKey, items]) => `
            <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-500/15 border app-border text-xs font-bold">
                <span>🗓️ ${isShowingCarryover ? `เวรวันที่: ${App.formatThaiDate(dateKey)} (แสดงถึง 09.00 น.)` : `วันที่รับแจ้ง: ${App.formatThaiDate(dateKey)}`}</span>
                <span class="shift-${App.getShiftFromIso(dateKey)} px-2 py-0.5 rounded-md shrink-0">ชป.${App.getShiftFromIso(dateKey)} • ${items.length} คดี</span>
              </div>
              ${items.length ? `
              <div class="grid grid-cols-1 gap-2.5">
                ${items.map((c, idx) => `
                  <div onclick="App.registry.openModal('${c.id}')"
                    class="${idx % 2 === 0 ? 'tone-dark' : 'tone-light'} ${c.folder === '111' ? 'accent-gold' : c.folder === '231' ? 'accent-red' : 'accent-green'} cursor-pointer hover:opacity-95 transition flex flex-col sm:flex-row gap-3 justify-between">
                    <div class="min-w-0 flex-1 space-y-1">
                                       <div class="flex items-start justify-between gap-2">
                      <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${c.folder === '111' ? 'bg-amber-500/20 text-amber-400' : c.folder === '231' ? 'bg-red-500/20 text-red-400' : c.folder === 'อนาจาร' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-300'}">เหตุ ${c.folder}</span>
                        <span class="font-bold text-sm">${App.escapeHtml(c.type)}</span>
                      </div>
                      ${renderCreatorBadge(c)}
                    </div>
                                      <div class="text-xs app-muted">🎯 ${App.escapeHtml(App.formatAddress(c.location))}</div>
                      <div class="text-xs">🧑 ${(c.folder === '231' && c.is241) || c.folder === 'พบศพ' ? 'ผู้เสียชีวิต' : c.folder === 'คนหาย' ? 'คนหาย' : 'ผู้เสียหาย'}: ${App.escapeHtml(c.victim?.name || '-')} | 👮 เวรสืบสวน: ${App.escapeHtml(c.detective || '-')}</div>
                      ${c.folder === '111' ? `<div class="text-xs text-amber-400 truncate">📦 ทรัพย์สินที่สูญหาย: ${App.escapeHtml((c.items || []).join(', ') || '-')}</div>` : ''}
                      <div class="text-[11px] app-muted">⏰ เหตุเกิด: ${App.formatThaiDate(c.incidentDate, true)} ${c.incidentTime || '-'} น. • 📹 ${c.cctv}</div>
                    </div>

                   <!-- กล่องวันเวลารับแจ้งเหตุชัดเจน -->
                   <div class="sm:w-36 shrink-0 rounded-xl p-2.5 bg-rose-500/15 border border-rose-500/40 flex flex-row sm:flex-col items-center justify-between sm:justify-center text-center gap-1">
                      <div class="text-[11px] font-bold text-rose-400">🚨 รับแจ้งเหตุ</div>
                      <div class="text-base font-extrabold text-rose-300">${App.formatThaiDate(c.reportDate, true)}</div>
                      <div class="text-xs font-semibold app-muted">${c.reportTime || '--:--'} น.</div>
                    </div>
                  </div>
                `).join('')}
              </div>
              ` : `<div class="tone-dark accent-blue text-center py-6 app-muted text-sm">ยังไม่มีข้อมูลคดีรับแจ้งในวันที่ ${App.formatThaiDate(dateKey)}</div>`}
            </div>
          `).join('') : `<div class="tone-dark accent-blue text-center py-8 app-muted text-sm">ไม่พบข้อมูลคดีตามเงื่อนไขที่เลือก</div>`}
  </div>
   ${renderCurrentShiftSummaryBox()}
    ${renderOfficerWorkload()}
   ${renderSquadCard()}
  </div>
  `;
}

   function formatShortCreatorName(fullName, username) {
    const clean = String(fullName || '').trim().replace(/\s+/g, ' ');
    if (!clean) return `NST ${username}`;
    if (clean.endsWith('ฯ')) return clean;
    const normalized = clean.replace(/\.\s+/g, '.').replace(/^(ว่าที่)\s+/g, '$1 ');
    const parts = normalized.split(' ');
    const shortName = parts.length > 1 && !/^(ว่าที่|หญิง)$/.test(parts[parts.length - 2])
      ? parts.slice(0, -1).join(' ')
      : normalized;
    return `${shortName}ฯ`;
  }

  function renderCreatorBadge(c) {
    const creator = String(c?.createdBy?.username || '').trim();
    if (!creator) return '';
    const curUser = String(App.state.currentUser?.username || '').trim();
    const isMine = !!(curUser && curUser === creator);
    const fullName = c?.createdBy?.fullName
      || (App.state.users || []).find(u => String(u.username || '').trim() === creator)?.fullName
      || '';
    const label = formatShortCreatorName(fullName, creator);
    const cls = isMine
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35'
      : 'bg-sky-500/15 text-sky-400 border-sky-500/35';
    return `<span title="${App.escapeHtml(fullName ? `${fullName} (NST ${creator})` : `NST ${creator}`)}" class="px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 ${cls}">✍️ ${App.escapeHtml(label)}</span>`;
  }

  function canManageCase(c) {
    if (!c) return false;
    if (App.isCommander && App.isCommander()) return false;
    const curUser = String(App.state.currentUser?.username || '').trim();
    const creator = String(c.createdBy?.username || '').trim();
    if (!curUser || !creator) return false;
    return curUser === creator;
  }

  function openModal(id, readOnly = false) {
    const c = App.state.cases.find(x => x.id === id);
    if (!c) return;
    if (!canManageCase(c)) readOnly = true;
    confirmDeleteId = null;

    const html = `
      <div class="space-y-3 text-sm">
    <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${c.folder === '111' ? 'bg-amber-500/20 text-amber-400' : c.folder === '231' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}">แฟ้มเหตุ ${c.folder} : ${App.escapeHtml(c.type)}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs p-3 rounded-xl border app-border">
        <div><b>⏰ เหตุเกิด:</b> ${App.escapeHtml(formatIncidentPeriod(c))}</div>
          <div><b>🚨 รับแจ้ง:</b> ${App.formatThaiDate(c.reportDate, true)} ${c.reportTime || '-'} น.</div>
          <div class="sm:col-span-2"><b>🎯 ${c.folder === 'พบศพ' ? 'สถานที่พบศพ' : 'สถานที่'}:</b> ${App.escapeHtml(App.formatAddress(c.location))}</div>
            <div><b>👮 พงส.:</b> ${App.escapeHtml(c.investigator || '-')}${(() => {
            const ct = App.findContactByName ? App.findContactByName(c.investigator) : null;
            if (!ct) return '';
            const tel = String(ct.phone || '').replace(/[^\d+]/g, '');
            return ` <a href="tel:${tel}" onclick="event.stopPropagation()" class="inline-flex items-center gap-0.5 ml-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold whitespace-nowrap">📞 ${App.escapeHtml(ct.phone)}</a>`;
          })()}</div>
          <div><b>🕵️ เวรสืบสวน:</b> ${App.escapeHtml(c.detective || '-')}</div>
                                              <div class="sm:col-span-2"><b>🧑 ${(c.folder === '231' && c.is241) || c.folder === 'พบศพ' ? 'ผู้เสียชีวิต' : c.folder === 'คนหาย' ? 'คนหาย' : 'ผู้เสียหาย'}:</b> ${App.escapeHtml(c.victim?.name || '-')}${c.folder !== 'พบศพ' && c.victim?.phone ? ` (โทร ${App.escapeHtml(c.victim.phone)})` : ''}</div>
          <div class="sm:col-span-2"><b>🏠 ที่อยู่:</b> ${App.escapeHtml(App.formatAddress(c.victim?.address))}</div>
          ${c.folder === 'คนหาย' ? `<div class="sm:col-span-2"><b>📢 ผู้แจ้ง:</b> ${App.escapeHtml(c.reporter?.name || '-')}${c.reporter?.age ? ` อายุ ${App.escapeHtml(c.reporter.age)} ปี` : ''}${c.reporter?.phone ? ` (โทร ${App.escapeHtml(c.reporter.phone)})` : ''}${c.reporter?.address ? ` • ที่อยู่: ${App.escapeHtml(c.reporter.address)}` : ''}</div>` : ''}
          ${c.folder === 'พบศพ' ? `<div class="sm:col-span-2"><b>🔍 สภาพศพ:</b> ${App.escapeHtml(c.bodyCondition || '-')}</div>` : ''}
          ${(c.folder === '231' && c.is241) || c.folder === 'พบศพ' ? `<div class="sm:col-span-2"><b>👁️ ผู้พบศพ:</b> ${App.escapeHtml(c.finder?.name || '-')}${c.finder?.age ? ` อายุ ${App.escapeHtml(c.finder.age)} ปี` : ''}${c.finder?.phone ? ` (โทร ${App.escapeHtml(c.finder.phone)})` : ''}${c.finder?.address ? ` • ที่อยู่: ${App.escapeHtml(c.finder.address)}` : ''}</div>` : ''}
          ${c.folder === 'พบศพ'
            ? `<div class="sm:col-span-2"><b>🩹 บาดแผล:</b> ${c.woundStatus === 'พบบาดแผล' ? App.escapeHtml((c.injuries || []).join(', ') || 'พบบาดแผล') : 'ไม่พบบาดแผล'}</div>`
                        : c.folder === '111'
              ? `${(String(c.type || '').trim() === 'ทำให้เสียทรัพย์' && !(c.items || []).length) ? '' : `<div class="sm:col-span-2"><b>📦 ทรัพย์สินที่สูญหาย:</b> ${App.escapeHtml((c.items || []).join(', ') || '-')}</div>`}${(String(c.type || '').includes('ทำให้เสียทรัพย์') || (c.damagedItems || []).length) ? `<div class="sm:col-span-2"><b>💥 ทรัพย์สินที่ได้รับความเสียหาย:</b> ${App.escapeHtml((c.damagedItems || []).join(', ') || '-')}</div>` : ''}`
              : c.folder === 'บุกรุก'
                ? `<div class="sm:col-span-2"><b>📦 ทรัพย์สินที่สูญหาย:</b> ${c.lostItemStatus === 'มีทรัพย์สินสูญหาย' || (c.items || []).length ? App.escapeHtml((c.items || []).join(', ') || '-') : 'ไม่มีทรัพย์สินสูญหาย'}</div>`
                : c.folder === 'คนหาย'
                  ? ''
                : c.folder === 'อนาจาร'
                ? `<div class="sm:col-span-2"><b>🩹 ได้รับบาดเจ็บ/เสียหาย:</b> ${App.escapeHtml((c.injuries || []).join(', ') || '-')}</div>`
                : `<div class="sm:col-span-2"><b>🩹 ${c.is241 ? 'พบบาดแผลบริเวณ' : 'บาดเจ็บ'}:</b> ${App.escapeHtml((c.injuries || []).join(', ') || '-')}</div>`}
          <div class="sm:col-span-2"><b>🚷 พฤติการณ์:</b> ${App.escapeHtml(c.details || '-')}</div>
          ${c.folder === 'คนหาย' ? `<div class="sm:col-span-2"><b>❓ มูลเหตุ:</b> ${App.escapeHtml(c.motive || '-')}</div>` : ''}
          ${c.folder === '231' && c.is241 ? `<div class="sm:col-span-2"><b>🔍 สภาพศพ:</b> ${App.escapeHtml(c.bodyCondition || '-')}</div>` : ''}
          ${c.folder === 'พบศพ' ? `
            <div class="sm:col-span-2"><b>👨‍👩‍👧‍👦 ญาติผู้เสียชีวิต:</b> ${App.escapeHtml(c.familyConsent || 'ญาติไม่ติดใจ')}</div>
            <div class="sm:col-span-2"><b>🩺 แพทย์เวร ชันสูตร:</b> เบื้องต้น แพทย์เวรฯสันนิษฐานว่า ${App.escapeHtml(c.doctorOpinion || '-')}${c.doctorDeathHours ? ` เสียชีวิตมาแล้ว ${App.escapeHtml(c.doctorDeathHours)} ชม.` : ''}</div>
          ` : `<div class="sm:col-span-2"><b>📹 กล้อง CCTV:</b> ${App.escapeHtml(c.cctv)} ${c.cctvNote ? `(${App.escapeHtml(c.cctvNote)})` : ''}</div>`}
          ${c.additionalInfo ? `<div class="sm:col-span-2 whitespace-pre-wrap"><b>📝 ข้อมูลเพิ่มเติม:</b> ${App.escapeHtml(c.additionalInfo)}</div>` : ''}
          ${(c.createdBy?.username || c.updatedBy?.username) ? `
            <div class="sm:col-span-2 pt-2 mt-1 border-t app-border text-[11px] app-muted space-y-0.5">
              ${c.createdBy?.username ? `<div>✍️ <b>บันทึกโดย:</b> <span class="text-emerald-400 font-semibold">NST ${App.escapeHtml(c.createdBy.username)}</span>${c.createdBy.fullName ? ` (${App.escapeHtml(c.createdBy.fullName)})` : ''}</div>` : ''}
              ${c.updatedBy?.username ? `<div>✏️ <b>แก้ไขล่าสุดโดย:</b> <span class="text-amber-400 font-semibold">NST ${App.escapeHtml(c.updatedBy.username)}</span>${c.updatedBy.fullName ? ` (${App.escapeHtml(c.updatedBy.fullName)})` : ''}</div>` : ''}
            </div>
          ` : ''}
        </div>

     <div class="flex flex-wrap justify-end gap-2 pt-2">
          <button onclick="App.registry.copyCaseLine('${c.id}')" class="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">📋 คัดลอกส่ง LINE</button>
          ${!readOnly ? `
            <button onclick="App.registry.editCase('${c.id}')" class="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">✏️ แก้ไขข้อมูล</button>
            <button id="btn-del-case" onclick="App.registry.deleteCase('${c.id}')" class="px-3.5 py-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/40 text-xs font-bold">🗑️ ลบคดี</button>
          ` : ''}
        </div>
      </div>
    `;
    App.openModal(`แฟ้มคดี #${c.id.slice(-4)}`, html);
  }

return {
    render,
    openModal,
    toggleCurrentShiftSummary() {
      showCurrentShiftSummary = !showCurrentShiftSummary;
      render();
    },
    copyCurrentShiftSummary() {
      const el = document.getElementById('current-shift-summary-text');
      if (!el || !el.value) return;
      const done = () => App.showToast('คัดลอกสรุปเหตุส่ง LINE เรียบร้อยแล้ว');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(el.value).then(done).catch(() => {
          el.select();
          document.execCommand('copy');
          done();
        });
      } else {
        el.select();
        document.execCommand('copy');
        done();
      }
    },
  selectSquad(squadId) {
      selectedSquad = (selectedSquad === squadId) ? '' : squadId;
      selectedSquadShift = '';
      render();
      if (selectedSquad) {
        const panel = document.getElementById('squad-cases-panel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
    selectSquadShift(dutyDateStr) {
      selectedSquadShift = dutyDateStr || '';
      render();
    },
    setOfficerMode(mode) {
      officerMode = mode;
      selectedOfficer = '';
      render();
    },
    selectOfficer(encodedName) {
      const name = decodeURIComponent(encodedName);
      selectedOfficer = (selectedOfficer === name) ? '' : name;
      render();
      if (selectedOfficer) {
        const panel = document.getElementById('officer-cases-panel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
        editCase(id) {
      const c = App.state.cases.find(x => x.id === id);
      if (!c) return;
      if (!canManageCase(c)) {
        App.showToast('แก้ไขได้เฉพาะผู้ที่บันทึกเหตุนี้เท่านั้น', 'error');
        return;
      }
      App.closeModal();
      App.incident.loadCaseForEdit(c);
    },
   toggleMonthPicker() {
      showMonthPicker = !showMonthPicker;
      render();
    },
    changeYear(delta) {
      App.state.calYear += delta;
      render();
    },
    selectMonth(mIdx) {
      App.state.calMonth = mIdx;
      showMonthPicker = false;
      render();
    },
    resetToCurrentMonth() {
      const now = new Date();
      App.state.calYear = now.getFullYear();
      App.state.calMonth = now.getMonth();
      App.state.selectedDate = null;
      showMonthPicker = false;
    },
    changeMonth(delta) {
      showMonthPicker = false;
      App.state.calMonth += delta;
      if (App.state.calMonth < 0) { App.state.calMonth = 11; App.state.calYear--; }
      if (App.state.calMonth > 11) { App.state.calMonth = 0; App.state.calYear++; }
      render();
    },
    goToday() {
      this.resetToCurrentMonth();
      render();
    },
    selectDate(iso) {
      App.state.selectedDate = App.state.selectedDate === iso ? null : iso;
      render();
      if (App.state.selectedDate) {
        setTimeout(() => {
          const target = document.getElementById('registry-case-list');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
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
      copyCaseLine(id) {
      const c = App.state.cases.find(x => x.id === id);
      if (!c) return;
           const isFoundBody = c.folder === 'พบศพ';
      const isMissingPerson = c.folder === 'คนหาย';
      const is231Like = c.folder === '231' || isFoundBody;
      const is241Like = (c.folder === '231' && c.is241) || isFoundBody;
      const lines = [
        `⛔ ${isFoundBody ? 'เหตุพบศพ' : isMissingPerson ? 'เหตุคนหาย' : c.folder !== '231' ? 'เหตุ' : (c.is241 ? 'เหตุฆ่าผู้อื่น' : 'เหตุทำร้ายร่างกาย')} : ${c.type || '-'}`,
        `⏰ เหตุเกิด : ${formatIncidentPeriod(c)}`,
        `🚨 รับแจ้ง : ${App.formatThaiDate(c.reportDate, true)}${c.reportTime ? ` เวลา ${c.reportTime} น.` : ''}`,
               `🎯 ${isFoundBody ? 'สถานที่พบศพ' : 'สถานที่เกิดเหตุ'} : ${App.formatAddress(c.location)}`,
        `👮 พงส. : ${c.investigator || '-'}`,
        `🕵️ เวรสืบสวน : ${c.detective || '-'}`,
                `🧑 ${is241Like ? 'ผู้เสียชีวิต' : isMissingPerson ? 'คนหาย' : 'ผู้เสียหาย'} : ${c.victim?.name || '-'}${c.victim?.age ? ` อายุ ${c.victim.age} ปี` : ''}${App.formatAddress(c.victim?.address) !== '-' ? ` ที่อยู่ ${App.formatAddress(c.victim?.address)}` : ''}`,
        ...(!isFoundBody && c.victim?.phone && c.victim.phone.trim() ? [`📞 โทร : ${c.victim.phone.trim()}`] : [])
      ];
      if (isMissingPerson) {
        lines.push(`📢 ผู้แจ้ง : ${c.reporter?.name || '-'}${c.reporter?.age ? ` อายุ ${c.reporter.age} ปี` : ''}${c.reporter?.phone ? ` โทร ${c.reporter.phone}` : ''}`);
        if (c.reporter?.address?.trim()) lines.push(`🏠 ที่อยู่ผู้แจ้ง : ${c.reporter.address.trim()}`);
      }
      if (isFoundBody) {
        lines.push(`🔍 สภาพศพ : ${c.bodyCondition || '-'}`);
        lines.push(`👁️ ผู้พบศพ : ${c.finder?.name || '-'}${c.finder?.age ? ` อายุ ${c.finder.age} ปี` : ''}${c.finder?.phone ? ` โทร ${c.finder.phone}` : ''}`);
        if (c.finder?.address?.trim()) lines.push(`🏠 ที่อยู่ผู้พบศพ : ${c.finder.address.trim()}`);
        if (c.woundStatus === 'พบบาดแผล') {
          lines.push(`🩹 พบบาดแผลบริเวณ : ${(c.injuries || []).length ? c.injuries.join(', ') : '-'}`);
        } else {
          lines.push(`🩹 บาดแผล : ไม่พบบาดแผล`);
        }
        lines.push(`🚷 พฤติการณ์ : ${c.details || '-'}`);
        lines.push(`👨‍👩‍👧‍👦 ญาติผู้เสียชีวิต : ${c.familyConsent || 'ญาติไม่ติดใจ'}`);
        const docOp = (c.doctorOpinion || '').trim();
        const docHrs = (c.doctorDeathHours || '').trim();
        lines.push(`🩺 แพทย์เวร ชันสูตร : เบื้องต้น แพทย์เวรฯสันนิษฐานว่า ${docOp || '-'}${docHrs ? ` เสียชีวิตมาแล้ว ${docHrs} ชม.` : ''}`);
        navigator.clipboard.writeText(lines.join('\n'))
          .then(() => App.showToast('คัดลอกรายงาน LINE แล้ว'))
          .catch(() => App.showToast('ไม่สามารถคัดลอกได้ กรุณาลองใหม่อีกครั้ง', 'error'));
        return;
      }
      if (is241Like) {
        lines.push(`👁️ ผู้พบศพ : ${c.finder?.name || '-'}${c.finder?.age ? ` อายุ ${c.finder.age} ปี` : ''}${c.finder?.phone ? ` โทร ${c.finder.phone}` : ''}`);
        if (c.finder?.address?.trim()) lines.push(`🏠 ที่อยู่ผู้พบศพ : ${c.finder.address.trim()}`);
      }
      if (!is231Like) {
        if (c.folder === 'อนาจาร') {
          lines.push(`🩹 ได้รับบาดเจ็บ/เสียหาย : ${(c.injuries || []).length ? c.injuries.join(', ') : '-'}`);
        } else if (c.folder === '111') {
          const isOnlyDamaged = String(c.type || '').trim() === 'ทำให้เสียทรัพย์' && !(c.items || []).length;
          if (!isOnlyDamaged) {
            lines.push(`📦 ทรัพย์สินที่สูญหาย : ${(c.items || []).length ? c.items.join(', ') : '-'}`);
          }
                   if (String(c.type || '').includes('ทำให้เสียทรัพย์') || (c.damagedItems || []).length) {
            lines.push(`💥 ทรัพย์สินที่ได้รับความเสียหาย : ${(c.damagedItems || []).length ? c.damagedItems.join(', ') : '-'}`);
          }
        } else if (c.folder === 'บุกรุก') {
          if (c.lostItemStatus === 'มีทรัพย์สินสูญหาย' || (c.items || []).length) {
            lines.push(`📦 ทรัพย์สินที่สูญหาย : ${(c.items || []).length ? c.items.join(', ') : '-'}`);
          } else {
            lines.push(`📦 ทรัพย์สินที่สูญหาย : ไม่มีทรัพย์สินสูญหาย`);
          }
        }
             lines.push(`🚷 พฤติการณ์ : ${c.details || '-'}`);
        if (isMissingPerson) {
          lines.push(`❓ มูลเหตุ : ${c.motive || '-'}`);
        }
      } else {
        lines.push(`🩹 ${is241Like ? 'พบบาดแผลบริเวณ' : 'ได้รับบาดเจ็บ บริเวณ'} : ${(c.injuries || []).length ? c.injuries.join(', ') : '-'}`);
        lines.push(`🚷 พฤติการณ์ : ${c.details || '-'}`);
        if (is241Like) {
          lines.push(`🔍 สภาพศพ : ${c.bodyCondition || '-'}`);
        }
        const wit = (c.witnesses || []).map(w => `${w.name || '-'}${w.age ? ` (${w.age} ปี)` : ''}${w.contact ? ` ${w.contact}` : ''}`).join(' / ');
        lines.push(`🗣️ พยาน : ${wit || '-'}`);
      }
      const cctvLabel = c.cctv === 'มีกล้อง'
        ? 'มีกล้องวงจรปิด'
        : c.cctv === 'ไม่มีกล้อง'
          ? 'ไม่มีกล้องวงจรปิด'
          : (c.cctv || '-');
      lines.push(`📹 กล้องวงจรปิด : ${cctvLabel}${c.cctvNote ? ` (${c.cctvNote})` : ''}`);

          if (!is231Like) {
        if (!isMissingPerson) {
          const validSus = (c.suspects || []).filter(s => (s.name || '').trim() || (s.age || '').trim() || (s.vehicle || '').trim());
          if (validSus.length) {
            const sus = validSus.map(s => `${(s.name || '').trim() || 'ไม่ทราบชื่อ'}${(s.age || '').trim() ? ` (${s.age.trim()} ปี)` : ''}${(s.vehicle || '').trim() ? ` ยานพาหนะ: ${s.vehicle.trim()}` : ''}`).join(', ');
            lines.push(`👤 ผู้ก่อเหตุ/ผู้ต้องสงสัย : ${sus}`);
          }
        }
      } else {
        if (c.unknownSuspect) {
          lines.push(`👤 ผู้ก่อเหตุ : ไม่รู้ตัวผู้ก่อเหตุ`);
        } else {
          const validSus = (c.suspects || [])
            .map(s => {
              const parts = [];
              if ((s.name || '').trim()) parts.push(s.name.trim());
              if ((s.age || '').trim()) parts.push(`อายุ ${s.age.trim()} ปี`);
              if ((s.weapon || '').trim()) parts.push(`อาวุธ: ${s.weapon.trim()}`);
              if ((s.vehicle || '').trim()) parts.push(`ยานพาหนะ: ${s.vehicle.trim()}`);
              return parts.join(' ');
            })
            .filter(Boolean);
          if (validSus.length) {
            lines.push(`👤 ผู้ก่อเหตุ : ${validSus.join(' / ')}`);
          }
        }
      }

      navigator.clipboard.writeText(lines.join('\n'))
        .then(() => App.showToast('คัดลอกรายงาน LINE แล้ว'))
        .catch(() => App.showToast('ไม่สามารถคัดลอกได้ กรุณาลองใหม่อีกครั้ง', 'error'));
    },
      deleteCase(id) {
      const c = App.state.cases.find(x => x.id === id);
      if (!canManageCase(c)) {
        App.showToast('ลบคดีได้เฉพาะผู้ที่บันทึกเหตุนี้เท่านั้น', 'error');
        return;
      }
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
