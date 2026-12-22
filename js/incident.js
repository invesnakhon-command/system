App.incident = (function () {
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

    // แยกชื่อเวรสืบสวนที่เลือกไว้แล้วออกจากคำที่กำลังพิมพ์ต่อ (แม้ไม่ได้พิมพ์เครื่องหมาย , คั่น)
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

  function createEmptyForm(folder) {
    const today = App.getTodayIso();
    const now = App.getNowTime();
    return {
      savedId: null,
      isSaved: false,
      is241: false,
     type: '',
      incidentDate: today,
      incidentTime: '',
      isContinuousTime: false,
      incidentEndDate: '',
      incidentEndTime: '',
      reportDate: today,
      reportTime: now,
      location: { house: '', road: '', soi: '', moo: '', tambon: '', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
      investigator: '',
      detective: '',
   victim: {
        name: '', age: '', phone: '',
        address: { house: '', road: '', soi: '', moo: '', tambon: '', amphoe: 'เมือง', province: 'นครศรีธรรมราช' }
      },
        finder: { name: '', age: '', address: '', phone: '' },
      reporter: { name: '', age: '', address: '', phone: '' },
   items: ['', '', ''],
      damagedItems: ['', '', ''],
      injuries: ['', '', ''],
      details: '',
      motive: '',
      bodyCondition: '',
     unknownSuspect: false,
      suspects: [{ name: '', age: '', weapon: '', vehicle: '' }],
     witnesses: [{ name: '', age: '', contact: '' }],
          cctv: '',
      cctvNote: '',
            woundStatus: 'ไม่พบบาดแผล',
      lostItemStatus: 'ไม่มีทรัพย์สินสูญหาย',
      familyConsent: 'ญาติไม่ติดใจ',
      doctorOpinion: '',
      doctorDeathHours: '',
      additionalInfo: ''
    };
  }

  // ===== รายการหัวข้อบันทึกเหตุอื่นๆ ในปุ่มเมนู ☰ (เพิ่มหัวข้อใหม่ในอนาคตได้ที่นี่) =====
    const EXTRA_FOLDERS = [
    {
      id: 'พบศพ',
      label: 'เหตุพบศพ',
      icon: '⚰️',
      desc: 'บันทึกเหตุพบศพ (หัวข้อเหมือนเหตุ 241 ทุกประการ)',
      quickTypes: ['เสียชีวิตไม่ทราบสาเหตุ', 'ผูกคอเสียชีวิต', 'จมน้ำเสียชีวิต', 'เสียชีวิตจากโรคประจำตัว']
    },
       {
      id: 'บุกรุก',
      label: 'เหตุบุกรุก',
      icon: '🚪',
      desc: 'บันทึกเหตุบุกรุกเคหสถาน / พื้นที่ส่วนบุคคล',
      quickTypes: ['บุกรุกเคหสถาน', 'บุกรุกในเวลากลางคืน', 'บุกรุกและทำให้เสียทรัพย์']
    },
       {
      id: 'อนาจาร',
      label: 'เหตุอนาจาร',
      icon: '🙅‍♀️',
      desc: 'บันทึกเหตุกระทำอนาจาร / ลวนลาม / คุกคามทางเพศ',
      quickTypes: ['กระทำอนาจาร', 'อนาจารในที่สาธารณะ', 'ลวนลาม', 'คุกคามทางเพศ']
    },
    {
      id: 'เหตุอื่นๆ',
      label: 'เหตุอื่นๆ ทั่วไป',
      icon: '📌',
      desc: 'บันทึกเหตุทั่วไปที่ไม่อยู่ในแฟ้ม 111 / 231 / คนหาย',
      quickTypes: ['เหตุทะเลาะวิวาท', 'เหตุเดือดร้อนรำคาญ', 'พบวัตถุต้องสงสัย']
    }

    // วิธีเพิ่มหัวข้อใหม่: ก๊อปปี้ชุดนี้ไปวางต่อท้ายแล้วเอา // ออก
    // ,{
    //   id: 'ยาเสพติด',
    //   label: 'เหตุ ยาเสพติด',
    //   icon: '💊',
    //   desc: 'แจ้งเบาะแสหรือเหตุเกี่ยวกับยาเสพติด',
    //   quickTypes: ['ครอบครองยาเสพติด', 'จำหน่ายยาเสพติด', 'เสพยาเสพติด']
    // }
  ];

  const forms = {
    '111': createEmptyForm('111'),
    '231': createEmptyForm('231'),
    'คนหาย': createEmptyForm('คนหาย')
  };
  EXTRA_FOLDERS.forEach(item => {
    if (!forms[item.id]) forms[item.id] = createEmptyForm(item.id);
  });

  function renderAddressFields(prefix, obj) {
    const fields = [
 { key: 'house', label: prefix === 'location' ? 'สถานที่/บ้านเลขที่' : 'บ้านเลขที่', placeholder: 'เช่น 123/4' },
     { key: 'soi', label: 'ซ. (ซอย)', placeholder: 'เช่น ท่าวัง 2' },
      { key: 'road', label: 'ถ. (ถนน)', placeholder: 'เช่น ราชดำเนิน' },
      { key: 'moo', label: 'ม. (หมู่ที่)', placeholder: 'เช่น 5' },
      { key: 'tambon', label: 'ต. (ตำบล)', placeholder: 'เช่น ท่าวัง' },
      { key: 'amphoe', label: 'อ. (อำเภอ)', placeholder: 'เมือง', clearDefault: 'เมือง' },
      { key: 'province', label: 'จ. (จังหวัด)', placeholder: 'นครศรีธรรมราช', clearDefault: 'นครศรีธรรมราช' }
    ];
    return `
 <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        ${fields.map((f, idx) => {
        const isDefVal = f.clearDefault && String(obj[f.key] || '').trim() === f.clearDefault;
          const isSuggestField = ['soi', 'road', 'tambon', 'amphoe'].includes(f.key);
          return `
          <div class="${idx === 6 ? 'col-span-2 sm:col-span-3' : ''} min-w-0">
            <label class="block text-[11px] app-muted mb-1">${f.label}</label>
            <input id="addr-${prefix}-${f.key}" type="text" class="field-input ${isDefVal ? 'addr-default-value' : ''}" value="${App.escapeHtml(obj[f.key])}" placeholder="${f.placeholder}"
              ${f.clearDefault ? `onfocus="if(this.value==='${f.clearDefault}'){this.value='';this.classList.remove('addr-default-value');App.incident.updateAddr('${prefix}','${f.key}','',this);}"` : ''}
              ${f.clearDefault ? `onkeydown="if(event.key==='Enter'){event.preventDefault();this.value='${f.clearDefault}';this.classList.add('addr-default-value');App.incident.updateAddr('${prefix}','${f.key}','${f.clearDefault}',this);}"` : ''}
              ${isSuggestField ? `onblur="setTimeout(()=>App.incident.hideBkkSuggest('${prefix}'),220)"` : ''}
              oninput="App.incident.updateAddr('${prefix}','${f.key}',this.value,this)" />
          </div>
        `;
        }).join('')}
      </div>
    `;
  }

function buildLinePreview(folder) {
    const f = forms[folder];
    const isFoundBody = folder === 'พบศพ';
    const isMissingPerson = folder === 'คนหาย';
    const is231Like = folder === '231' || isFoundBody;
    const is241Like = (folder === '231' && f.is241) || isFoundBody;
    const lines = [];
    if (isFoundBody) {
      lines.push(`⛔ เหตุพบศพ : ${f.type || '-'}`);
    } else if (isMissingPerson) {
      lines.push(`⛔ เหตุคนหาย : ${f.type || '-'}`);
    } else if (folder !== '231') {
      lines.push(`⛔ เหตุ : ${f.type || '-'}`);
    } else {
      lines.push(`⛔ ${f.is241 ? 'เหตุฆ่าผู้อื่น' : 'เหตุทำร้ายร่างกาย'} : ${f.type || '-'}`);
    }
    const incStart = `${f.incidentDate ? App.formatThaiDate(f.incidentDate, true) : '-'}${f.incidentTime ? ' เวลา ' + f.incidentTime + ' น.' : ''}`;
    const incEndParts = [];
    if (f.incidentEndDate) incEndParts.push(App.formatThaiDate(f.incidentEndDate, true));
    if (f.incidentEndTime) incEndParts.push(`เวลา ${f.incidentEndTime} น.`);
    const incEnd = f.isContinuousTime && incEndParts.length ? ` ถึง ${incEndParts.join(' ')}` : '';
    lines.push(`⏰ เหตุเกิด : ${incStart}${incEnd}`.trim());
    lines.push(`🚨 รับแจ้ง : ${f.reportDate ? App.formatThaiDate(f.reportDate, true) : '-'} ${f.reportTime ? 'เวลา ' + f.reportTime + ' น.' : ''}`.trim());
    lines.push(`🎯 ${isFoundBody ? 'สถานที่พบศพ' : 'สถานที่เกิดเหตุ'} : ${App.formatAddress(f.location)}`);
    lines.push(`👮 พงส. : ${f.investigator || '-'}`);
    lines.push(`🕵️ เวรสืบสวน : ${f.detective || '-'}`);
       const victimAddr = App.formatAddress(f.victim.address);
    if (isFoundBody) {
      lines.push(`🧑 ผู้เสียชีวิต : ${f.victim.name || '-'}${f.victim.age ? ` อายุ ${f.victim.age} ปี` : ''}${victimAddr !== '-' ? ` ที่อยู่ ${victimAddr}` : ''}`);
      lines.push(`🔍 สภาพศพ : ${f.bodyCondition || '-'}`);
      lines.push(`👁️ ผู้พบศพ : ${f.finder.name || '-'}${f.finder.age ? ` อายุ ${f.finder.age} ปี` : ''}${f.finder.phone ? ` โทร ${f.finder.phone}` : ''}`);
      if (f.finder.address.trim()) lines.push(`🏠 ที่อยู่ผู้พบศพ : ${f.finder.address.trim()}`);
      if (f.woundStatus === 'พบบาดแผล') {
        const validInj = f.injuries.map(s => s.trim()).filter(Boolean);
        lines.push(`🩹 พบบาดแผลบริเวณ :`);
        if (validInj.length) validInj.forEach((it, i) => lines.push(`${i + 1}. ${it}`));
        else lines.push('-');
      } else {
        lines.push(`🩹 บาดแผล : ไม่พบบาดแผล`);
      }
      lines.push(`🚷 พฤติการณ์ : ${f.details || '-'}`);
      lines.push(`👨‍👩‍👧‍👦 ญาติผู้เสียชีวิต : ${f.familyConsent || 'ญาติไม่ติดใจ'}`);
      const docOp = (f.doctorOpinion || '').trim();
      const docHrs = (f.doctorDeathHours || '').trim();
      lines.push(`🩺 แพทย์เวร ชันสูตร : เบื้องต้น แพทย์เวรฯสันนิษฐานว่า ${docOp || '-'}${docHrs ? ` เสียชีวิตมาแล้ว ${docHrs} ชม.` : ''}`);
      return lines.join('\n');
    }

           lines.push(`🧑 ${is241Like ? 'ผู้เสียชีวิต' : isMissingPerson ? 'ผู้สูญหาย' : 'ผู้เสียหาย'} : ${f.victim.name || '-'}${f.victim.age ? ` อายุ ${f.victim.age} ปี` : ''}${victimAddr !== '-' ? ` ที่อยู่ ${victimAddr}` : ''}`);
    if (f.victim.phone && f.victim.phone.trim()) {
      lines.push(`📞 โทร : ${f.victim.phone.trim()}`);
    }

    if (isMissingPerson) {
      lines.push(`📢 ผู้แจ้ง : ${f.reporter.name || '-'}${f.reporter.age ? ` อายุ ${f.reporter.age} ปี` : ''}${f.reporter.phone ? ` โทร ${f.reporter.phone}` : ''}`);
      if (f.reporter.address.trim()) lines.push(`🏠 ที่อยู่ผู้แจ้ง : ${f.reporter.address.trim()}`);
    }

    if (is241Like) {
      lines.push(`👁️ ผู้พบศพ : ${f.finder.name || '-'}${f.finder.age ? ` อายุ ${f.finder.age} ปี` : ''}${f.finder.phone ? ` โทร ${f.finder.phone}` : ''}`);
      if (f.finder.address.trim()) lines.push(`🏠 ที่อยู่ผู้พบศพ : ${f.finder.address.trim()}`);
    }

    if (!is231Like) {
      if (folder === 'อนาจาร') {
        const validInj = f.injuries.map(s => s.trim()).filter(Boolean);
        lines.push(`🩹 ได้รับบาดเจ็บ/เสียหาย :`);
        if (validInj.length) validInj.forEach((it, i) => lines.push(`   ${i + 1}. ${it}`));
        else lines.push('   -');
      } else if (folder === '111') {
        const isOnlyDamaged = String(f.type || '').trim() === 'ทำให้เสียทรัพย์';
        if (!isOnlyDamaged) {
          const validItems = f.items.map(s => s.trim()).filter(Boolean);
          lines.push(`📦 ทรัพย์สินที่สูญหาย :`);
          if (validItems.length) validItems.forEach((it, i) => lines.push(`${i + 1}. ${it}`));
          else lines.push('-');
        }
               if (String(f.type || '').includes('ทำให้เสียทรัพย์')) {
          const validDamaged = (f.damagedItems || []).map(s => s.trim()).filter(Boolean);
          lines.push(`💥 ทรัพย์สินที่ได้รับความเสียหาย :`);
          if (validDamaged.length) validDamaged.forEach((it, i) => lines.push(`${i + 1}. ${it}`));
          else lines.push('-');
        }
      } else if (folder === 'บุกรุก') {
        if (f.lostItemStatus === 'มีทรัพย์สินสูญหาย') {
          const validItems = f.items.map(s => s.trim()).filter(Boolean);
          lines.push(`📦 ทรัพย์สินที่สูญหาย :`);
          if (validItems.length) validItems.forEach((it, i) => lines.push(`${i + 1}. ${it}`));
          else lines.push('-');
        } else {
          lines.push(`📦 ทรัพย์สินที่สูญหาย : ไม่มีทรัพย์สินสูญหาย`);
        }
      }
           lines.push(`🚷 พฤติการณ์ : ${f.details || '-'}`);
      if (isMissingPerson) {
        lines.push(`❓ มูลเหตุ : ${f.motive || '-'}`);
      }
    } else {
      const validInj = f.injuries.map(s => s.trim()).filter(Boolean);
      lines.push(`🩹 ${is241Like ? 'พบบาดแผลบริเวณ' : 'ได้รับบาดเจ็บ บริเวณ'} :`);
      if (validInj.length) validInj.forEach((it, i) => lines.push(`${i + 1}. ${it}`));
      else lines.push('-');
      lines.push(`🚷 พฤติการณ์ : ${f.details || '-'}`);
      if (is241Like) {
        lines.push(`🔍 สภาพศพ : ${f.bodyCondition || '-'}`);
      }
      const validWit = f.witnesses.filter(w => w.name.trim() || w.contact.trim());
      lines.push(`🗣️ พยาน : ${validWit.length ? validWit.map(w => `${w.name || '-'}${w.age ? ` (${w.age} ปี)` : ''}${w.contact ? ` ${w.contact}` : ''}`).join(' / ') : '-'}`);
    }

    if (f.cctv) {
      const cctvLabel = f.cctv === 'มีกล้อง'
        ? 'มีกล้องวงจรปิด'
        : f.cctv === 'ไม่มีกล้อง'
          ? 'ไม่มีกล้องวงจรปิด'
          : f.cctv;
      lines.push(`📹 กล้องวงจรปิด : ${cctvLabel}${f.cctvNote ? ` (${f.cctvNote})` : ''}`);
    }

       if (!is231Like) {
      if (!isMissingPerson) {
        const validSus = f.suspects.filter(s => s.name.trim() || s.age.trim() || (s.vehicle || '').trim());
        if (validSus.length) {
          lines.push(`👤 ผู้ก่อเหตุ/ผู้ต้องสงสัย : ${validSus.map(s => `${s.name.trim() || 'ไม่ทราบชื่อ'}${s.age.trim() ? ` (${s.age.trim()} ปี)` : ''}${(s.vehicle || '').trim() ? ` ยานพาหนะ: ${s.vehicle.trim()}` : ''}`).join(', ')}`);
        }
      }
    } else {
      if (f.unknownSuspect) {
        lines.push(`👤 ผู้ก่อเหตุ : ไม่รู้ตัวผู้ก่อเหตุ`);
      } else {
        const validSus = f.suspects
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
    return lines.join('\n');
  }
function render() {
    const container = document.getElementById('tab-incident');
    const folder = App.state.activeFolder;
    const f = forms[folder];
    const is111 = folder === '111';
    const is231 = folder === '231';
    const isAnajan = folder === 'อนาจาร';
    const isFoundBody = folder === 'พบศพ';
    const isTrespass = folder === 'บุกรุก';
    const isMissingPerson = folder === 'คนหาย';
    const is231Like = is231 || isFoundBody;
    const is241Like = (is231 && f.is241) || isFoundBody;
    const extraMeta = EXTRA_FOLDERS.find(x => x.id === folder) || null;
    const isExtra = !!extraMeta;
    const isAndroid = /Android/i.test(navigator.userAgent);
        const accent = is111 ? 'accent-gold' : is231 ? 'accent-red' : isMissingPerson ? 'accent-green' : 'accent-indigo';
    const folderBodyClass = is111 ? 'folder-body-111' : is231 ? 'folder-body-231' : isMissingPerson ? 'folder-body-anajan' : 'folder-body-extra';

    const quickTypes = is111
      ? ['ลักทรัพย์', 'ชิงทรัพย์', 'วิ่งราวทรัพย์', 'ปล้นทรัพย์', 'ทำให้เสียทรัพย์']
      : is231
        ? ['ด้วยอาวุธมีด', 'ด้วยอาวุธปืน', 'ด้วยของแข็ง']
        : isMissingPerson
          ? ['พลัดหลง', 'หนีออกจากบ้าน', 'ขาดการติดต่อ', 'ผู้สูงอายุ/ผู้ป่วยหลงทาง', 'ถูกชักชวน/ล่อลวง']
          : (extraMeta?.quickTypes || []);
    const typeParts = String(f.type || '').split(',').map(s => s.trim()).filter(Boolean);
    const hasDamagedType = is111 && String(f.type || '').includes('ทำให้เสียทรัพย์');
    const isOnlyDamagedType = is111 && String(f.type || '').trim() === 'ทำให้เสียทรัพย์';

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <!-- คอลัมน์ซ้าย: ฟอร์มบันทึก -->
        <div class="lg:col-span-7 min-w-0">
                   <!-- หัวแฟ้ม 111 / 231 / คนหาย + ปุ่มเมนู ☰ -->
          <div class="flex items-stretch gap-1">
            <button onclick="App.incident.switchFolder('111')" class="folder-tab flex-1 min-w-0 flex items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-[13px] ${is111 ? 'active-111' : ''}"><span class="text-sm sm:text-[1.05rem] leading-none">🪎</span><span class="truncate">เหตุ 111</span></button>
            <button onclick="App.incident.switchFolder('231')" class="folder-tab flex-1 min-w-0 flex items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-[13px] ${is231 ? 'active-231' : ''}"><span class="text-sm sm:text-[1.05rem] leading-none">⚔️</span><span class="truncate">เหตุ 231</span></button>
            <button onclick="App.incident.switchFolder('คนหาย')" class="folder-tab flex-1 min-w-0 flex items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-[13px] ${isMissingPerson ? 'active-anajan' : ''}"><span class="text-sm sm:text-[1.05rem] leading-none">🚶‍♂️</span><span class="truncate">เหตุ คนหาย</span></button>
            <button type="button" onclick="App.incident.openExtraMenu()" title="เมนูบันทึกเหตุอื่นๆ" aria-label="เมนูบันทึกเหตุอื่นๆ"
              class="folder-tab !w-11 shrink-0 flex items-center justify-center text-base font-extrabold ${isExtra ? 'active-extra' : ''}">
              ☰
            </button>
          </div>

          <div class="p-3 sm:p-4 app-surface ${folderBodyClass} flex flex-col gap-3">
            ${isExtra ? `
              <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/35 text-xs">
                <div class="flex items-center gap-1.5 font-bold text-indigo-300 min-w-0">
                  <span class="text-base leading-none">${extraMeta.icon || '📌'}</span>
                  <span class="truncate">กำลังบันทึก: ${App.escapeHtml(extraMeta.label)}</span>
                </div>
                <button type="button" onclick="App.incident.openExtraMenu()"
                  class="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 font-bold whitespace-nowrap shrink-0 transition">
                  เปลี่ยนหัวข้อ ▾
                </button>
              </div>
            ` : ''}

                        <!-- 0. ปุ่มสแกนภาพบันทึกประจำวัน (AI อ่านและกรอกฟอร์มอัตโนมัติ) -->
            <div class="p-2.5 rounded-xl border border-sky-500/40 bg-sky-500/10 flex items-center justify-between gap-2.5">
              <div class="min-w-0">
                <div class="font-bold text-xs sm:text-sm text-sky-400 truncate">🤖 อ่านภาพบันทึกประจำวันอัตโนมัติ</div>
                <div class="text-[11px] app-muted truncate">ถ่ายหรือเลือกภาพบันทึกประจำวันเพื่อกรอกข้อมูลลงช่อง</div>
              </div>
              <label class="px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition flex items-center gap-1.5 ${isScanningLog ? 'bg-slate-600 text-slate-300 cursor-wait pointer-events-none' : 'bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer active:scale-95'}">
                <span>${isScanningLog ? '⏳ กำลังอ่านภาพ...' : '📷 เลือกภาพ'}</span>
                <input type="file" accept="image/*" class="hidden" ${isScanningLog ? 'disabled' : ''} onchange="App.incident.scanDailyLog(this)" />
              </label>
            </div>

            <!-- 1. ประเภทเหตุ -->
            <div class="tone-dark ${accent}">
              <div class="flex items-center justify-between gap-2 mb-2">
                <label class="font-bold text-sm">⛔ ${isFoundBody ? 'เหตุพบศพ' : isMissingPerson ? 'เหตุคนหาย' : is231 ? (f.is241 ? 'เหตุฆ่าผู้อื่น' : 'เหตุทำร้ายร่างกาย') : 'เหตุ'} <span class="text-red-400">*</span></label>
                ${is231 ? `
                  <button type="button" onclick="App.incident.toggle241()"
                    class="px-2.5 py-1 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 transition ${f.is241 ? 'bg-red-500 text-white border-red-500 shadow-sm' : 'bg-red-500/15 text-red-400 border-red-500/40 hover:bg-red-500/25'}">
                    ${f.is241 ? '✓ เหตุ 241' : 'เหตุ 241'}
                  </button>
                ` : ''}
              </div>
              <input type="text" class="field-input mb-2" value="${App.escapeHtml(f.type)}"
                placeholder="${isFoundBody ? 'กรอกลักษณะเหตุพบศพ หรือกดเลือกคำแนะนำ' : isMissingPerson ? 'กรอกลักษณะเหตุคนหาย หรือกดเลือกคำแนะนำ' : is231 ? (f.is241 ? 'กรอกเหตุฆ่าผู้อื่น หรือกดเลือกคำแนะนำ' : 'กรอกเหตุทำร้ายร่างกาย หรือกดเลือกคำแนะนำ') : 'กรอกประเภทเหตุ หรือกดเลือกจากคำแนะนำ'}"
                oninput="App.incident.updateField('type', this.value)" />
            <div class="flex flex-wrap gap-1.5 items-center">
                <span class="text-xs app-muted">คำแนะนำด่วน:</span>
                ${quickTypes.map(t => {
                  const isActive = is111 ? typeParts.includes(t) : f.type === t;
                  const label = is111 && t === 'ทำให้เสียทรัพย์' && isActive ? `✓ ${t}` : t;
                  return `
                                  <button type="button" onclick="App.incident.setType('${t}')"
                    class="px-2.5 py-1 rounded-lg text-xs font-semibold border ${isActive
                      ? (is231 ? 'bg-red-500 text-white border-red-500' : isMissingPerson ? 'bg-emerald-500 text-slate-950 border-emerald-500' : 'bg-amber-500 text-slate-950 border-amber-500')
                      : (is231 ? 'border-red-500/40 text-red-400 hover:bg-red-500/15' : isMissingPerson ? 'border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/15' : 'border-amber-500/40 text-amber-400 hover:bg-amber-500/15')}">${label}</button>
                `;
                }).join('')}
              </div>
            </div>
         <!-- 2. วันเวลาเกิดเหตุ & รับแจ้ง -->
            <div class="tone-light ${accent} space-y-3">
             <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <label class="font-bold text-sm">⏰ เหตุเกิด <span class="text-red-400">*</span></label>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="App.incident.toggleContinuousTime()"
                      class="px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition ${f.isContinuousTime ? 'bg-sky-500 text-slate-950 border-sky-500 font-bold' : 'bg-sky-500/15 text-sky-400 border-sky-500/40 hover:bg-sky-500/25'}">
                      ${f.isContinuousTime ? '✓ เวลาต่อเนื่อง' : '+ เวลาต่อเนื่อง'}
                    </button>
                    <button type="button" onclick="App.incident.setNow('incident')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/40 whitespace-nowrap">เวลาปัจจุบัน</button>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <input type="date" class="field-input" value="${f.incidentDate}" oninput="App.incident.updateField('incidentDate', this.value)" />
                  ${isAndroid
                    ? `<input type="text" inputmode="numeric" maxlength="5" class="field-input h-10" value="${App.escapeHtml(f.incidentTime)}" placeholder="เช่น 18:54" oninput="App.incident.onTimeTextInput('incidentTime', this)" onblur="App.incident.onTimeTextBlur('incidentTime', this)" />`
                    : `<input type="time" class="field-input" value="${f.incidentTime}" oninput="App.incident.updateField('incidentTime', this.value)" />`}
                </div>
                ${f.isContinuousTime ? `
                  <div class="mt-2.5 pt-2.5 border-t app-border">
                    <div class="flex items-center justify-between gap-2 mb-1.5">
                      <span class="text-xs font-bold text-sky-400">ถึงวันที่ / เวลา</span>
                      <button type="button" onclick="App.incident.setNow('incidentEnd')" class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/35 whitespace-nowrap shrink-0">เวลาปัจจุบัน</button>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <input type="date" class="field-input" value="${f.incidentEndDate || ''}" oninput="App.incident.updateField('incidentEndDate', this.value)" />
                      ${isAndroid
                        ? `<input type="text" inputmode="numeric" maxlength="5" class="field-input h-10" value="${App.escapeHtml(f.incidentEndTime || '')}" placeholder="เช่น 09:00" oninput="App.incident.onTimeTextInput('incidentEndTime', this)" onblur="App.incident.onTimeTextBlur('incidentEndTime', this)" />`
                        : `<input type="time" class="field-input" value="${f.incidentEndTime || ''}" oninput="App.incident.updateField('incidentEndTime', this.value)" />`}
                    </div>
                  </div>
                ` : ''}
              </div>
              <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <label class="font-bold text-sm">🚨 รับแจ้ง <span class="text-red-400">*</span></label>
                  <button type="button" onclick="App.incident.setNow('report')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/40 whitespace-nowrap shrink-0">เวลาปัจจุบัน</button>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <input type="date" class="field-input" value="${f.reportDate}" oninput="App.incident.updateField('reportDate', this.value)" />
                  ${isAndroid
                    ? `<input type="text" inputmode="numeric" maxlength="5" class="field-input h-10" value="${App.escapeHtml(f.reportTime)}" placeholder="เช่น 18:54" oninput="App.incident.onTimeTextInput('reportTime', this)" onblur="App.incident.onTimeTextBlur('reportTime', this)" />`
                    : `<input type="time" class="field-input" value="${f.reportTime}" oninput="App.incident.updateField('reportTime', this.value)" />`}
                </div>
              </div>
            </div>

                       <!-- 3. สถานที่เกิดเหตุ / สถานที่พบศพ -->
            <div class="tone-dark ${accent}">
              <div class="font-bold text-sm mb-2">🎯 ${isFoundBody ? 'สถานที่พบศพ' : 'สถานที่เกิดเหตุ'}</div>
              ${renderAddressFields('location', f.location)}
            </div>

         <!-- 4. พนักงานสอบสวน (พงส.) -->
            <div class="tone-light ${accent}">
              <label class="block font-bold text-sm mb-2">👮 พนักงานสอบสวน (พงส.)</label>
              <input id="investigator-input" type="text" class="field-input" value="${App.escapeHtml(f.investigator)}" placeholder="พิมพ์ชื่อ หรือยศ+ชื่อ พงส. เพื่อเลือกด่วน..." autocomplete="off" oninput="App.incident.onInvestigatorInput(this.value)" />
              <div id="investigator-suggestions" class="flex flex-wrap gap-1.5 mt-2 hidden"></div>
            </div>

         <!-- 5. เวรสืบสวน -->
            <div class="tone-dark ${accent}">
              <label class="block font-bold text-sm mb-2">🕵️ เวรสืบสวน</label>
              <input id="detective-input" type="text" class="field-input" value="${App.escapeHtml(f.detective)}" placeholder="พิมพ์ชื่อเพื่อเลือกด่วน (หลายคนคั่นด้วย , )" autocomplete="off" oninput="App.incident.onDetectiveInput(this.value)" />
              <div id="detective-suggestions" class="flex flex-wrap gap-1.5 mt-2 hidden"></div>
            </div>

            <!-- 5. ผู้เสียหาย / ผู้เสียชีวิต / ผู้สูญหาย -->
            <div class="tone-dark ${accent} space-y-2.5">
              <div class="font-bold text-sm">🧑 ${is241Like ? 'ผู้เสียชีวิต' : isMissingPerson ? 'ผู้สูญหาย' : 'ผู้เสียหาย'}</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div class="sm:col-span-2">
                  <label class="block text-[11px] app-muted mb-1">ชื่อ - สกุล</label>
                  <input type="text" class="field-input" value="${App.escapeHtml(f.victim.name)}" placeholder="ชื่อ-สกุล ${is241Like ? 'ผู้เสียชีวิต' : isMissingPerson ? 'ผู้สูญหาย' : 'ผู้เสียหาย'}" oninput="App.incident.updateVictim('name', this.value)" />
                </div>
                <div>
                  <label class="block text-[11px] app-muted mb-1">อายุ (ปี)</label>
                  <input type="number" class="field-input" value="${App.escapeHtml(f.victim.age)}" placeholder="อายุ" oninput="App.incident.updateVictim('age', this.value)" />
                </div>
              </div>
            <div class="pt-1 border-t app-border">
              <div class="flex items-center justify-between gap-2 mb-1.5">
                  <div class="font-bold text-sm">🏠 ที่อยู่</div>
                                  <button type="button" onclick="App.incident.copyLocationToVictim()"
                    class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap shrink-0 transition active:scale-95 ${is231 ? 'bg-red-500/20 text-red-400 border-red-500/40 hover:bg-red-500/30' : isMissingPerson ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30'}">
                    ที่อยู่เดียวกับที่เกิดเหตุ
                  </button>
                </div>
                ${renderAddressFields('victim', f.victim.address)}
              </div>
                                                ${!isFoundBody ? `
                <div>
                  <label class="block text-[11px] app-muted mb-1">📞 เบอร์โทร</label>
                  <input type="tel" inputmode="numeric" maxlength="11" class="field-input" value="${App.escapeHtml(f.victim.phone)}" placeholder="08x-xxxxxxx" oninput="App.incident.onPhoneInput('victim', this)" />
                </div>
              ` : ''}
            </div>

            ${isMissingPerson ? `
              <!-- 5.2 (คนหาย). ผู้แจ้ง -->
              <div class="tone-light ${accent} space-y-2.5">
                <div class="font-bold text-sm">📢 ผู้แจ้ง</div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div class="sm:col-span-2">
                    <label class="block text-[11px] app-muted mb-1">ชื่อ - สกุล</label>
                    <input type="text" class="field-input" value="${App.escapeHtml(f.reporter.name)}" placeholder="ชื่อ-สกุล ผู้แจ้ง" oninput="App.incident.updateReporter('name', this.value)" />
                  </div>
                  <div>
                    <label class="block text-[11px] app-muted mb-1">อายุ (ปี)</label>
                    <input type="number" class="field-input" value="${App.escapeHtml(f.reporter.age)}" placeholder="อายุ" oninput="App.incident.updateReporter('age', this.value)" />
                  </div>
                </div>
                <div>
                  <label class="block text-[11px] app-muted mb-1">🏠 ที่อยู่</label>
                  <input type="text" class="field-input" value="${App.escapeHtml(f.reporter.address)}" placeholder="ที่อยู่ผู้แจ้ง" oninput="App.incident.updateReporter('address', this.value)" />
                </div>
                <div>
                  <label class="block text-[11px] app-muted mb-1">📞 โทร</label>
                  <input type="tel" inputmode="numeric" maxlength="11" class="field-input" value="${App.escapeHtml(f.reporter.phone)}" placeholder="08x-xxxxxxx" oninput="App.incident.onPhoneInput('reporter', this)" />
                </div>
              </div>
            ` : ''}

            ${isFoundBody ? `
              <!-- 5.0 (พบศพ). สภาพศพ (ต่อท้ายผู้เสียชีวิต) -->
              <div class="tone-light ${accent}">
                <label class="block font-bold text-sm mb-2">🔍 สภาพศพ</label>
                <textarea rows="3" class="field-input" placeholder="รายละเอียดสภาพศพ การแต่งกาย ท่าทาง..." oninput="App.incident.updateField('bodyCondition', this.value)">${App.escapeHtml(f.bodyCondition)}</textarea>
              </div>
            ` : ''}

            ${is241Like ? `
              <!-- 5.1 (241 / พบศพ). ผู้พบศพ -->
              <div class="${isFoundBody ? 'tone-dark' : 'tone-light'} ${accent} space-y-2.5">
                <div class="font-bold text-sm">👁️ ผู้พบศพ</div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div class="sm:col-span-2">
                    <label class="block text-[11px] app-muted mb-1">ชื่อ - สกุล</label>
                    <input type="text" class="field-input" value="${App.escapeHtml(f.finder.name)}" placeholder="ชื่อ-สกุล ผู้พบศพ" oninput="App.incident.updateFinder('name', this.value)" />
                  </div>
                  <div>
                    <label class="block text-[11px] app-muted mb-1">อายุ (ปี)</label>
                    <input type="number" class="field-input" value="${App.escapeHtml(f.finder.age)}" placeholder="อายุ" oninput="App.incident.updateFinder('age', this.value)" />
                  </div>
                </div>
                <div>
                  <label class="block text-[11px] app-muted mb-1">🏠 ที่อยู่</label>
                  <input type="text" class="field-input" value="${App.escapeHtml(f.finder.address)}" placeholder="ที่อยู่ผู้พบศพ" oninput="App.incident.updateFinder('address', this.value)" />
                </div>
                <div>
                  <label class="block text-[11px] app-muted mb-1">📞 โทร</label>
                  <input type="tel" inputmode="numeric" maxlength="11" class="field-input" value="${App.escapeHtml(f.finder.phone)}" placeholder="08x-xxxxxxx" oninput="App.incident.onPhoneInput('finder', this)" />
                </div>
              </div>
            ` : ''}

            ${isFoundBody ? `
              <!-- 6 (พบศพ). บาดแผล -->
              <div class="tone-light ${accent} space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="font-bold text-sm">🩹 บาดแผล</div>
                  ${f.woundStatus === 'พบบาดแผล' ? `<button type="button" onclick="App.incident.addRow('injuries')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 whitespace-nowrap shrink-0">+ เพิ่มรายการ</button>` : ''}
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" onclick="App.incident.setWoundStatus('ไม่พบบาดแผล')"
                    class="py-2 rounded-xl text-xs font-bold border transition ${f.woundStatus !== 'พบบาดแผล' ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400' : 'app-border app-muted'}">
                    ${f.woundStatus !== 'พบบาดแผล' ? '✓ ' : ''}ไม่พบบาดแผล
                  </button>
                  <button type="button" onclick="App.incident.setWoundStatus('พบบาดแผล')"
                    class="py-2 rounded-xl text-xs font-bold border transition ${f.woundStatus === 'พบบาดแผล' ? 'bg-red-500/25 border-red-500 text-red-400' : 'app-border app-muted'}">
                    ${f.woundStatus === 'พบบาดแผล' ? '✓ ' : ''}พบบาดแผล
                  </button>
                </div>
                ${f.woundStatus === 'พบบาดแผล' ? `
                  <div class="space-y-2 pt-1">
                    ${f.injuries.map((inj, i) => `
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="text-xs font-bold text-indigo-300 w-5 shrink-0">${i + 1}.</span>
                        <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(inj)}" placeholder="บริเวณที่พบบาดแผล ${i + 1}..." oninput="App.incident.updateArray('injuries', ${i}, this.value)" />
                        ${f.injuries.length > 1 ? `<button type="button" onclick="App.incident.removeRow('injuries', ${i})" class="px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>

              <!-- 7 (พบศพ). พฤติการณ์ -->
              <div class="tone-dark ${accent}">
                <label class="block font-bold text-sm mb-2">🚷 พฤติการณ์</label>
                <textarea rows="7" class="field-input" placeholder="รายละเอียดพฤติการณ์..." oninput="App.incident.updateField('details', this.value)">${App.escapeHtml(f.details)}</textarea>
              </div>

              <!-- 8 (พบศพ). ญาติผู้เสียชีวิต -->
              <div class="tone-light ${accent} space-y-2">
                <div class="font-bold text-sm">👨‍👩‍👧‍👦 ญาติผู้เสียชีวิต</div>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" onclick="App.incident.setFamilyConsent('ญาติไม่ติดใจ')"
                    class="py-2 rounded-xl text-xs font-bold border transition ${f.familyConsent !== 'ญาติติดใจ' ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400' : 'app-border app-muted'}">
                    ${f.familyConsent !== 'ญาติติดใจ' ? '✓ ' : ''}ญาติไม่ติดใจ
                  </button>
                  <button type="button" onclick="App.incident.setFamilyConsent('ญาติติดใจ')"
                    class="py-2 rounded-xl text-xs font-bold border transition ${f.familyConsent === 'ญาติติดใจ' ? 'bg-red-500/25 border-red-500 text-red-400' : 'app-border app-muted'}">
                    ${f.familyConsent === 'ญาติติดใจ' ? '✓ ' : ''}ญาติติดใจ
                  </button>
                </div>
              </div>

              <!-- 9 (พบศพ). แพทย์เวร ชันสูตร -->
              <div class="tone-dark ${accent} space-y-2.5">
                <div class="font-bold text-sm">🩺 แพทย์เวร ชันสูตร</div>
                <div>
                  <label class="block text-xs font-semibold app-muted mb-1">เบื้องต้น แพทย์เวรฯสันนิษฐานว่า</label>
                  <textarea rows="3" class="field-input" placeholder="ระบุผลการสันนิษฐานเบื้องต้นของแพทย์เวร..." oninput="App.incident.updateField('doctorOpinion', this.value)">${App.escapeHtml(f.doctorOpinion || '')}</textarea>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-semibold whitespace-nowrap shrink-0">เสียชีวิตมาแล้ว</span>
                  <input type="text" class="field-input w-28 text-center font-bold" value="${App.escapeHtml(f.doctorDeathHours || '')}" placeholder="เช่น 2-3" oninput="App.incident.updateField('doctorDeathHours', this.value)" />
                  <span class="text-xs font-semibold whitespace-nowrap shrink-0">ชม.</span>
                </div>
              </div>
            ` : !is231 ? `

             <!-- 6 (111 / อนาจาร). ทรัพย์สินที่สูญหาย หรือ ได้รับบาดเจ็บ/เสียหาย -->
              ${isAnajan ? `
                <div class="tone-light ${accent} space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <div class="font-bold text-sm">🩹 ได้รับบาดเจ็บ/เสียหาย</div>
                    <button type="button" onclick="App.incident.addRow('injuries')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 whitespace-nowrap shrink-0">+ เพิ่มรายการ</button>
                  </div>
                  ${f.injuries.map((inj, i) => `
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="text-xs font-bold text-emerald-400 w-5 shrink-0">${i + 1}.</span>
                      <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(inj)}" placeholder="รายการบาดเจ็บ/เสียหายที่ ${i + 1}..." oninput="App.incident.updateArray('injuries', ${i}, this.value)" />
                      ${f.injuries.length > 1 ? `<button type="button" onclick="App.incident.removeRow('injuries', ${i})" class="px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                    </div>
                  `).join('')}
                </div>
                      ` : is111 ? `
                <div class="tone-light ${accent} space-y-2">
                  <div id="lost-items-box" class="space-y-2 ${isOnlyDamagedType ? 'hidden' : ''}">
                    <div class="flex items-center justify-between gap-2">
                      <div class="font-bold text-sm">📦 ทรัพย์สินที่สูญหาย</div>
                      <button type="button" onclick="App.incident.addRow('items')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/40 whitespace-nowrap shrink-0">+ เพิ่มรายการ</button>
                    </div>
                    ${f.items.map((item, i) => `
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="text-xs font-bold text-amber-400 w-5 shrink-0">${i + 1}.</span>
                        <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(item)}" placeholder="รายการทรัพย์สินที่ ${i + 1}..." oninput="App.incident.updateArray('items', ${i}, this.value)" />
                        ${f.items.length > 1 ? `<button type="button" onclick="App.incident.removeRow('items', ${i})" class="px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                      </div>
                    `).join('')}
                  </div>

                  <div id="damaged-items-box" class="${isOnlyDamagedType ? '' : 'pt-3 mt-2 border-t app-border '}space-y-2 ${hasDamagedType ? '' : 'hidden'}">
                    <div class="flex items-center justify-between gap-2">
                      <div class="font-bold text-sm">💥 ทรัพย์สินที่ได้รับความเสียหาย</div>
                      <button type="button" onclick="App.incident.addRow('damagedItems')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/40 whitespace-nowrap shrink-0">+ เพิ่มรายการ</button>
                    </div>
                    ${(f.damagedItems || ['', '', '']).map((item, i) => `
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="text-xs font-bold text-amber-400 w-5 shrink-0">${i + 1}.</span>
                        <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(item)}" placeholder="รายการทรัพย์สินที่ได้รับความเสียหายที่ ${i + 1}..." oninput="App.incident.updateArray('damagedItems', ${i}, this.value)" />
                        ${(f.damagedItems || []).length > 1 ? `<button type="button" onclick="App.incident.removeRow('damagedItems', ${i})" class="px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                      </div>
                    `).join('')}
                                   </div>
                </div>
              ` : isTrespass ? `
                <div class="tone-light ${accent} space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="font-bold text-sm">📦 ทรัพย์สินที่สูญหาย</div>
                    ${f.lostItemStatus === 'มีทรัพย์สินสูญหาย' ? `<button type="button" onclick="App.incident.addRow('items')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 whitespace-nowrap shrink-0">+ เพิ่มรายการ</button>` : ''}
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <button type="button" onclick="App.incident.setLostItemStatus('ไม่มีทรัพย์สินสูญหาย')"
                      class="py-2 rounded-xl text-xs font-bold border transition ${f.lostItemStatus !== 'มีทรัพย์สินสูญหาย' ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400' : 'app-border app-muted'}">
                      ${f.lostItemStatus !== 'มีทรัพย์สินสูญหาย' ? '✓ ' : ''}ไม่มีทรัพย์สินสูญหาย
                    </button>
                    <button type="button" onclick="App.incident.setLostItemStatus('มีทรัพย์สินสูญหาย')"
                      class="py-2 rounded-xl text-xs font-bold border transition ${f.lostItemStatus === 'มีทรัพย์สินสูญหาย' ? 'bg-amber-500/25 border-amber-500 text-amber-400' : 'app-border app-muted'}">
                      ${f.lostItemStatus === 'มีทรัพย์สินสูญหาย' ? '✓ ' : ''}มีทรัพย์สินสูญหาย
                    </button>
                  </div>
                  ${f.lostItemStatus === 'มีทรัพย์สินสูญหาย' ? `
                    <div class="space-y-2 pt-1">
                      ${f.items.map((item, i) => `
                        <div class="flex items-center gap-2 min-w-0">
                          <span class="text-xs font-bold text-indigo-300 w-5 shrink-0">${i + 1}.</span>
                          <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(item)}" placeholder="รายการทรัพย์สินที่ ${i + 1}..." oninput="App.incident.updateArray('items', ${i}, this.value)" />
                          ${f.items.length > 1 ? `<button type="button" onclick="App.incident.removeRow('items', ${i})" class="px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              ` : ''}

         <!-- 7 (111). พฤติการณ์ -->

              <div class="tone-dark ${accent}">
                <label class="block font-bold text-sm mb-2">🚷 พฤติการณ์</label>
                <textarea rows="7" class="field-input" placeholder="รายละเอียดพฤติการณ์..." oninput="App.incident.updateField('details', this.value)">${App.escapeHtml(f.details)}</textarea>
              </div>

              ${isMissingPerson ? `
                <!-- 7.1 (คนหาย). มูลเหตุ -->
                <div class="tone-light ${accent}">
                  <label class="block font-bold text-sm mb-2">❓ มูลเหตุ</label>
                  <textarea rows="3" class="field-input" placeholder="ระบุมูลเหตุ หรือสาเหตุการหายตัว..." oninput="App.incident.updateField('motive', this.value)">${App.escapeHtml(f.motive || '')}</textarea>
                </div>
              ` : ''}

              <!-- 8 (111). กล้องวงจรปิด -->
              <div class="${isMissingPerson ? 'tone-dark' : 'tone-light'} ${accent} space-y-2">
                <div class="font-bold text-sm">📹 กล้องวงจรปิด (CCTV)</div>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" onclick="App.incident.setCctv('มีกล้อง')" class="py-2 rounded-xl text-xs font-bold border ${f.cctv === 'มีกล้อง' ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400' : 'app-border app-muted'}">🟢 มีกล้องวงจรปิด</button>
                  <button type="button" onclick="App.incident.setCctv('ไม่มีกล้อง')" class="py-2 rounded-xl text-xs font-bold border ${f.cctv === 'ไม่มีกล้อง' ? 'bg-red-500/25 border-red-500 text-red-400' : 'app-border app-muted'}">🔴 ไม่มีกล้องวงจรปิด</button>
                </div>
                <input type="text" class="field-input" value="${App.escapeHtml(f.cctvNote)}" placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับกล้อง..." oninput="App.incident.updateField('cctvNote', this.value)" />
              </div>

              ${!isMissingPerson ? `
                <!-- 9 (111 / อนาจาร). ผู้ก่อเหตุ -->
                <div class="tone-dark ${accent} space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <div class="font-bold text-sm">👤 ผู้ก่อเหตุ / ผู้ต้องสงสัย</div>
                    <button type="button" onclick="App.incident.addRow('suspects')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/40 whitespace-nowrap shrink-0">+ เพิ่มผู้ก่อเหตุ</button>
                  </div>
                  ${f.suspects.map((s, i) => `
                    <div class="p-2 rounded-xl border app-border space-y-1.5">
                      <div class="flex gap-2 items-center min-w-0">
                        <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(s.name)}" placeholder="ชื่อ-สกุล / ฉายา / รูปพรรณ" oninput="App.incident.updateRow('suspects', ${i}, 'name', this.value)" />
                        <input type="text" class="field-input w-20 shrink-0" value="${App.escapeHtml(s.age)}" placeholder="อายุ" oninput="App.incident.updateRow('suspects', ${i}, 'age', this.value)" />
                        ${f.suspects.length > 1 ? `<button type="button" onclick="App.incident.removeRow('suspects', ${i})" class="px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                      </div>
                      <input type="text" class="field-input" value="${App.escapeHtml(s.vehicle || '')}" placeholder="ยานพาหนะ (เช่น จยย. เวฟ สีดำ ทะเบียน...)" oninput="App.incident.updateRow('suspects', ${i}, 'vehicle', this.value)" />
                    </div>
                  `).join('')}
                </div>
              ` : ''}

            ` : `
                 <!-- 6 (231/241/พบศพ). บาดเจ็บ / พบบาดแผล -->
              <div class="tone-light ${accent} space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="font-bold text-sm">🩹 ${is241Like ? 'พบบาดแผลบริเวณ' : 'ได้รับบาดเจ็บ บริเวณ'}</div>
                  <button type="button" onclick="App.incident.addRow('injuries')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/40 whitespace-nowrap shrink-0">+ เพิ่มรายการ</button>
                </div>
                ${f.injuries.map((inj, i) => `
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="text-xs font-bold text-red-400 w-5 shrink-0">${i + 1}.</span>
                    <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(inj)}" placeholder="${is241Like ? 'บริเวณที่พบบาดแผล' : 'บริเวณที่บาดเจ็บ'} ${i + 1}..." oninput="App.incident.updateArray('injuries', ${i}, this.value)" />
                    ${f.injuries.length > 1 ? `<button type="button" onclick="App.incident.removeRow('injuries', ${i})" class="px-2 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                  </div>
                `).join('')}
              </div>

            <!-- 7 (231/พบศพ). พฤติการณ์ -->
              <div class="tone-dark ${accent}">
                <label class="block font-bold text-sm mb-2">🚷 พฤติการณ์</label>
                <textarea rows="7" class="field-input" placeholder="รายละเอียดพฤติการณ์..." oninput="App.incident.updateField('details', this.value)">${App.escapeHtml(f.details)}</textarea>
              </div>

              ${is241Like ? `
                <!-- 7.1 (241/พบศพ). สภาพศพ -->
                <div class="tone-light ${accent}">
                  <label class="block font-bold text-sm mb-2">🔍 สภาพศพ</label>
                  <textarea rows="3" class="field-input" placeholder="รายละเอียดสภาพศพ การแต่งกาย ท่าทาง..." oninput="App.incident.updateField('bodyCondition', this.value)">${App.escapeHtml(f.bodyCondition)}</textarea>
                </div>
              ` : ''}

              <!-- 8 (231). พยาน -->
              <div class="tone-light ${accent} space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="font-bold text-sm">🗣️ พยาน</div>
                  <button type="button" onclick="App.incident.addRow('witnesses')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/40 whitespace-nowrap shrink-0">+ เพิ่มพยาน</button>
                </div>
                ${f.witnesses.map((w, i) => `
                  <div class="p-2 rounded-xl border app-border space-y-1.5">
                    <div class="flex gap-2 min-w-0">
                      <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(w.name)}" placeholder="ชื่อ-สกุล / ฉายา" oninput="App.incident.updateRow('witnesses', ${i}, 'name', this.value)" />
                      <input type="text" class="field-input w-20 shrink-0" value="${App.escapeHtml(w.age)}" placeholder="อายุ (ปี)" oninput="App.incident.updateRow('witnesses', ${i}, 'age', this.value)" />
                      ${f.witnesses.length > 1 ? `<button type="button" onclick="App.incident.removeRow('witnesses', ${i})" class="px-2 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                    </div>
                    <input type="text" class="field-input" value="${App.escapeHtml(w.contact)}" placeholder="ที่อยู่ / โทร / รายละเอียด" oninput="App.incident.updateRow('witnesses', ${i}, 'contact', this.value)" />
                  </div>
                `).join('')}
              </div>

              <!-- 9 (231). กล้องวงจรปิด -->
              <div class="tone-dark ${accent} space-y-2">
                <div class="font-bold text-sm">📹 กล้องวงจรปิด (CCTV)</div>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" onclick="App.incident.setCctv('มีกล้อง')" class="py-2 rounded-xl text-xs font-bold border ${f.cctv === 'มีกล้อง' ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400' : 'app-border app-muted'}">🟢 มีกล้องวงจรปิด</button>
                  <button type="button" onclick="App.incident.setCctv('ไม่มีกล้อง')" class="py-2 rounded-xl text-xs font-bold border ${f.cctv === 'ไม่มีกล้อง' ? 'bg-red-500/25 border-red-500 text-red-400' : 'app-border app-muted'}">🔴 ไม่มีกล้องวงจรปิด</button>
                </div>
                <input type="text" class="field-input" value="${App.escapeHtml(f.cctvNote)}" placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับกล้อง..." oninput="App.incident.updateField('cctvNote', this.value)" />
              </div>

              <!-- 10 (231). ผู้ก่อเหตุ (หลังกล้องวงจรปิด) -->
              <div class="tone-light ${accent} space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="font-bold text-sm">👤 ผู้ก่อเหตุ / ผู้ต้องสงสัย</div>
                  <button type="button" onclick="App.incident.toggleUnknownSuspect()"
                    class="px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${f.unknownSuspect ? 'bg-red-500 text-white border-red-500' : 'border-red-500/40 text-red-400'}">
                    ${f.unknownSuspect ? '✓ ไม่รู้ตัวผู้ก่อเหตุ' : 'ไม่รู้ตัวผู้ก่อเหตุ'}
                  </button>
                </div>
                ${!f.unknownSuspect ? `
                  <div class="space-y-2">
                    ${f.suspects.map((s, i) => `
                      <div class="p-2 rounded-xl border app-border space-y-1.5">
                        <div class="flex gap-2 min-w-0">
                          <input type="text" class="field-input flex-1 min-w-0" value="${App.escapeHtml(s.name)}" placeholder="ชื่อ-สกุล / ฉายา" oninput="App.incident.updateRow('suspects', ${i}, 'name', this.value)" />
                          <input type="text" class="field-input w-20 shrink-0" value="${App.escapeHtml(s.age)}" placeholder="อายุ (ปี)" oninput="App.incident.updateRow('suspects', ${i}, 'age', this.value)" />
                          ${f.suspects.length > 1 ? `<button type="button" onclick="App.incident.removeRow('suspects', ${i})" class="px-2 rounded-lg bg-red-500/20 text-red-400 text-xs shrink-0">✕</button>` : ''}
                        </div>
                        <input type="text" class="field-input" value="${App.escapeHtml(s.weapon)}" placeholder="อาวุธที่ใช้ก่อเหตุ" oninput="App.incident.updateRow('suspects', ${i}, 'weapon', this.value)" />
                        <input type="text" class="field-input" value="${App.escapeHtml(s.vehicle || '')}" placeholder="ยานพาหนะ (เช่น จยย. เวฟ สีดำ ทะเบียน...)" oninput="App.incident.updateRow('suspects', ${i}, 'vehicle', this.value)" />
                      </div>
                    `).join('')}
                    <button type="button" onclick="App.incident.addRow('suspects')" class="w-full py-1.5 rounded-lg text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30">+ เพิ่มผู้ก่อเหตุ</button>
                  </div>
                ` : `<div class="text-xs app-muted italic">ระบุเป็น "ไม่รู้ตัวผู้ก่อเหตุ" ในรายงานแล้ว</div>`}
              </div>
        `}

                              <!-- ข้อมูลเพิ่มเติม(ถ้ามี) (ไม่แสดงในพรีวิว LINE) -->
            <div class="${(!is231Like || isFoundBody) ? 'tone-light' : 'tone-dark'} ${accent}">
              <label class="block font-bold text-sm mb-2">📝 ข้อมูลเพิ่มเติม(ถ้ามี)</label>
              <textarea rows="6" class="field-input" placeholder="บันทึกข้อมูลเพิ่มเติมต่างๆ (ไม่แสดงในพรีวิวข้อความ LINE)..." oninput="App.incident.updateField('additionalInfo', this.value)">${App.escapeHtml(f.additionalInfo || '')}</textarea>
            </div>
          </div>
        </div>

        <!-- คอลัมน์ขวา: พรีวิวข้อความรายงาน LINE -->
        <div class="lg:col-span-5 min-w-0 lg:sticky lg:top-20">
          <div class="app-surface border app-border rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between">
            <div class="font-bold text-sm">💬 พรีวิวข้อความรายงาน LINE</div>
                         <span class="text-[11px] px-2 py-0.5 rounded-full ${is111 ? 'bg-amber-500/20 text-amber-400' : is231 ? 'bg-red-500/20 text-red-400' : isMissingPerson ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-300'}">${isExtra ? App.escapeHtml(extraMeta.label) : `แฟ้มเหตุ ${folder}`}</span>
            </div>
            <div id="line-preview-text" class="preview-box rounded-xl p-3 min-h-[220px]">${App.escapeHtml(buildLinePreview(folder))}</div>

            <!-- ปุ่มควบคุม 3 ปุ่มเรียงตามลำดับ -->
            <div class="flex flex-col gap-2">
           <button type="button" onclick="App.incident.saveCase()" class="w-full py-2.5 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-400 text-slate-950 transition">
                ${f.savedId ? '💾 บันทึกการแก้ไขคดี' : '💾 บันทึกข้อมูลคดี'}
              </button>
              <button id="btn-copy-line" type="button" onclick="App.incident.copyLine()" ${f.isSaved ? '' : 'disabled'}
                class="w-full py-2.5 rounded-xl font-bold text-sm transition ${f.isSaved ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer' : 'bg-slate-700/60 text-slate-400 cursor-not-allowed'}">
                ${f.isSaved ? '📋 คัดลอกข้อความ' : '🔒 คัดลอกข้อความ (กรุณาบันทึกข้อมูลก่อน)'}
              </button>
              <button type="button" onclick="App.incident.resetForm()" class="w-full py-2 rounded-xl font-semibold text-xs border app-border app-muted hover:text-red-400 hover:border-red-400/50 transition">
                🔄 ล้างฟอร์ม / เริ่มเคสใหม่
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function refreshPreviewOnly() {
    const folder = App.state.activeFolder;
    forms[folder].isSaved = false;
    const pre = document.getElementById('line-preview-text');
    if (pre) pre.textContent = buildLinePreview(folder);
    const btn = document.getElementById('btn-copy-line');
    if (btn) {
      btn.disabled = true;
      btn.className = 'w-full py-2.5 rounded-xl font-bold text-sm transition bg-slate-700/60 text-slate-400 cursor-not-allowed';
      btn.textContent = '🔒 คัดลอกข้อความ (กรุณาบันทึกข้อมูลก่อน)';
    }
  }

let lastSavedNote = null;

  function openSaveToNotesModal(lineText, extraText, titleText) {
    const cleanLine = String(lineText || '').trim();
    const cleanExtra = String(extraText || '').trim();
    if (!cleanLine && !cleanExtra) return;

    const fullText = cleanExtra
      ? `${cleanLine}\n\n────────────────────\n📝 ข้อมูลเพิ่มเติม :\n${cleanExtra}`
      : cleanLine;

    lastSavedNote = {
      title: titleText || 'บันทึกเหตุ สภ.เมืองนครศรีธรรมราช',
      text: fullText
    };

    const html = `
      <div class="space-y-3">
        <div class="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <span class="text-xl shrink-0">✅</span>
          <div class="min-w-0">
            <p class="text-sm font-bold text-emerald-400">บันทึกข้อมูลคดีเรียบร้อยแล้ว</p>
            <p class="text-xs app-muted">ต้องการส่งสำเนาข้อความ${cleanExtra ? ' (รวมข้อมูลเพิ่มเติม)' : ''} ไปเก็บในแอปโน้ตไหม?</p>
          </div>
        </div>

        <div class="rounded-xl border app-border bg-black/20 p-3 max-h-56 overflow-y-auto">
          <pre class="text-xs whitespace-pre-wrap break-words font-sans leading-relaxed">${App.escapeHtml(fullText)}</pre>
        </div>

      <div class="flex items-center gap-2 pt-1">
          <button type="button" onclick="App.incident.shareToNotes()"
            class="flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 active:scale-[0.98] transition flex items-center justify-center gap-1.5 whitespace-nowrap">
            <span>📝</span><span>ส่งเข้าแอปโน้ต</span>
          </button>
          <button type="button" onclick="App.incident.copySavedNote()"
            class="flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white active:scale-[0.98] transition flex items-center justify-center gap-1.5 whitespace-nowrap">
            <span>📋</span><span>คัดลอกข้อความ</span>
          </button>
          <button type="button" onclick="App.closeModal()"
            class="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border app-border app-muted hover:border-slate-400 active:scale-[0.98] transition shrink-0">
            ปิด
          </button>
        </div>
      </div>
    `;

    App.openModal('เก็บสำเนาลงแอปโน้ต', html);
  }

  async function shareToNotes() {
    if (!lastSavedNote) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: lastSavedNote.title,
          text: lastSavedNote.text
        });
        App.closeModal();
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    // กรณีเปิดบนคอมพิวเตอร์หรือเบราว์เซอร์ที่ไม่รองรับ Share Sheet: คัดลอกทั้งหมดแทน
    try {
      await navigator.clipboard.writeText(lastSavedNote.text);
      App.showToast('คัดลอกข้อความ (รวมข้อมูลเพิ่มเติม) แล้ว วางในแอปโน้ตได้เลย', 'success');
    } catch (_) {
      App.showToast('ไม่สามารถเปิดหน้าต่างแชร์ได้ กรุณาคัดลอกจากช่องตัวอย่าง', 'error');
    }
   App.closeModal();
  }

  async function copySavedNote() {
    if (!lastSavedNote || !lastSavedNote.text) return;
    try {
      await navigator.clipboard.writeText(lastSavedNote.text);
      App.showToast('คัดลอกข้อความเรียบร้อยแล้ว');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = lastSavedNote.text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        App.showToast('คัดลอกข้อความเรียบร้อยแล้ว');
      } catch {
        App.showToast('ไม่สามารถคัดลอกได้ กรุณาคัดลอกจากกล่องตัวอย่าง', 'error');
      }
      ta.remove();
    }
  }

   function openExtraMenu() {
    const active = App.state.activeFolder;
    const html = `
      <div class="space-y-2.5 text-sm">
        <p class="text-xs app-muted">เลือกหัวข้อบันทึกเหตุอื่นๆ ที่ต้องการใช้งาน:</p>
        <div class="space-y-2">
          ${EXTRA_FOLDERS.map(item => {
            const isAct = active === item.id;
            return `
              <button type="button" onclick="App.incident.selectExtraFolder('${App.escapeHtml(item.id)}')"
                class="w-full text-left p-3 rounded-xl border transition active:scale-[0.99] flex items-center justify-between gap-3 ${isAct
                  ? 'border-indigo-400 bg-indigo-500/20'
                  : 'app-border hover:border-indigo-400/60 bg-black/15'}">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-xl shrink-0">
                    ${item.icon || '📌'}
                  </div>
                  <div class="min-w-0">
                    <div class="font-bold text-sm truncate">${App.escapeHtml(item.label)}</div>
                    ${item.desc ? `<div class="text-[11px] app-muted truncate">${App.escapeHtml(item.desc)}</div>` : ''}
                  </div>
                </div>
                <span class="text-xs font-bold shrink-0 ${isAct ? 'text-indigo-300' : 'app-muted'}">
                  ${isAct ? '✓ เลือกอยู่' : 'เลือก ➔'}
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
    App.openModal('☰ เมนูบันทึกเหตุอื่นๆ', html);
  }

  function selectExtraFolder(folderId) {
    if (!forms[folderId]) forms[folderId] = createEmptyForm(folderId);
    App.state.activeFolder = folderId;
    App.closeModal();
    render();
  }

   let isScanningLog = false;

  // คงความคมชัดระดับ 1800px / 0.88 เพื่อไม่ให้สระและวรรณยุกต์ภาษาไทยแตกหรือเพี้ยน
  function prepareLogImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ภาพได้'));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้อง'));
        img.onload = () => {
          const maxSide = 1800;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          resolve({
            mimeType: 'image/jpeg',
            base64: dataUrl.split(',')[1]
          });
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // เทียบชื่อ พงส. ที่ AI อ่านได้กับรายชื่อจริงของโรงพักเพื่อลดตัวสะกดผิด
  function matchOfficialInvestigator(rawName) {
    const clean = stripRank(rawName);
    if (!clean) return String(rawName || '').trim();
    const first = clean.split(' ')[0];
    const hit = INVESTIGATORS.find(n => stripRank(n) === clean)
      || INVESTIGATORS.find(n => first && stripRank(n).split(' ')[0] === first);
    return hit || String(rawName || '').trim();
  }

  function formatPhoneStr(raw) {
    const digits = String(raw || '').replace(/\D/g, '').slice(0, 10);
    return digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits;
  }

  function mergeAddr(target, src) {
    if (!src || typeof src !== 'object') return;
    ['house', 'soi', 'road', 'moo', 'tambon', 'amphoe', 'province'].forEach(k => {
      const val = String(src[k] || '').trim();
      if (val) target[k] = val;
    });
  }

  async function scanDailyLog(inputEl) {
    const file = inputEl?.files?.[0];
    if (!file || isScanningLog) return;
    inputEl.value = '';

    isScanningLog = true;
    render();
    App.showToast('กำลังส่งภาพให้ AI อ่านบันทึกประจำวัน...', 'info');

    try {
      const { base64, mimeType } = await prepareLogImage(file);
      const folder = App.state.activeFolder;
      const res = await fetch(App.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'parseDailyLog',
          folder,
          mimeType,
          imageBase64: base64
        })
      });
      const json = await res.json();
      if (!json.ok || !json.data) {
        throw new Error(json.error || 'อ่านภาพไม่สำเร็จ');
      }

      const d = json.data;
      const f = forms[folder];

      if (d.type) f.type = String(d.type).trim();
      if (d.incidentDate) f.incidentDate = String(d.incidentDate).trim();
      if (d.incidentTime) f.incidentTime = String(d.incidentTime).trim();
      if (d.incidentEndDate || d.incidentEndTime) {
        f.isContinuousTime = true;
        if (d.incidentEndDate) f.incidentEndDate = String(d.incidentEndDate).trim();
        if (d.incidentEndTime) f.incidentEndTime = String(d.incidentEndTime).trim();
      }
      if (d.reportDate) f.reportDate = String(d.reportDate).trim();
      if (d.reportTime) f.reportTime = String(d.reportTime).trim();

      mergeAddr(f.location, d.location);
      if (d.investigator) f.investigator = matchOfficialInvestigator(d.investigator);

      if (d.victim && typeof d.victim === 'object') {
        if (d.victim.name) f.victim.name = String(d.victim.name).trim();
        if (d.victim.age) f.victim.age = String(d.victim.age).replace(/\D/g, '');
        if (d.victim.phone) f.victim.phone = formatPhoneStr(d.victim.phone);
        mergeAddr(f.victim.address, d.victim.address);
      }

      if (Array.isArray(d.items) && d.items.filter(Boolean).length) {
        f.items = d.items.map(x => String(x).trim()).filter(Boolean);
        if (folder === 'บุกรุก') f.lostItemStatus = 'มีทรัพย์สินสูญหาย';
      }
      if (Array.isArray(d.damagedItems) && d.damagedItems.filter(Boolean).length) {
        f.damagedItems = d.damagedItems.map(x => String(x).trim()).filter(Boolean);
      }
      if (Array.isArray(d.injuries) && d.injuries.filter(Boolean).length) {
        f.injuries = d.injuries.map(x => String(x).trim()).filter(Boolean);
        if (folder === 'พบศพ') f.woundStatus = 'พบบาดแผล';
      }
      if (d.details) f.details = String(d.details).trim();

      if (Array.isArray(d.suspects)) {
        const cleanSus = d.suspects
          .filter(s => s && (s.name || s.age || s.weapon || s.vehicle))
          .map(s => ({
            name: String(s.name || '').trim(),
            age: String(s.age || '').trim(),
            weapon: String(s.weapon || '').trim(),
            vehicle: String(s.vehicle || '').trim()
          }));
        if (cleanSus.length) {
          f.suspects = cleanSus;
          f.unknownSuspect = false;
        }
      }

      if (Array.isArray(d.witnesses)) {
        const cleanWit = d.witnesses
          .filter(w => w && (w.name || w.contact))
          .map(w => ({
            name: String(w.name || '').trim(),
            age: String(w.age || '').trim(),
            contact: String(w.contact || '').trim()
          }));
        if (cleanWit.length) f.witnesses = cleanWit;
      }

      if (d.cctv === 'มีกล้อง' || d.cctv === 'ไม่มีกล้อง') f.cctv = d.cctv;
      if (d.cctvNote) f.cctvNote = String(d.cctvNote).trim();

      f.isSaved = false;
      App.showToast('อ่านภาพและกรอกข้อมูลแล้ว กรุณาตรวจทานก่อนบันทึก');
    } catch (err) {
      console.error(err);
      App.showToast('อ่านภาพไม่สำเร็จ: ' + (err.message || 'กรุณาลองใหม่'), 'error');
    } finally {
      isScanningLog = false;
      render();
    }
  }

  return {
    scanDailyLog,
    shareToNotes,
    copySavedNote,
    openExtraMenu,
    selectExtraFolder,
    render,
    switchFolder(folder) {
      App.state.activeFolder = folder;
      render();
    },

updateField(key, val) {
      forms[App.state.activeFolder][key] = val;
      if (key === 'type' && App.state.activeFolder === '111') {
        const trimmed = String(val || '').trim();
        const hasDamaged = trimmed.includes('ทำให้เสียทรัพย์');
        const isOnlyDamaged = trimmed === 'ทำให้เสียทรัพย์';
        const lostBox = document.getElementById('lost-items-box');
        const damBox = document.getElementById('damaged-items-box');
        if (lostBox) lostBox.classList.toggle('hidden', isOnlyDamaged);
        if (damBox) {
          damBox.classList.toggle('hidden', !hasDamaged);
          ['pt-3', 'mt-2', 'border-t', 'app-border'].forEach(cls => damBox.classList.toggle(cls, !isOnlyDamaged));
        }
      }
      refreshPreviewOnly();
    },
    onTimeTextInput(key, inputEl) {
      const digits = String(inputEl.value || '').replace(/\D/g, '').slice(0, 4);
      const formatted = digits.length > 2
        ? `${digits.slice(0, 2)}:${digits.slice(2)}`
        : digits;
      inputEl.value = formatted;
      forms[App.state.activeFolder][key] = formatted;
      refreshPreviewOnly();
    },
    onTimeTextBlur(key, inputEl) {
      let digits = String(inputEl.value || '').replace(/\D/g, '').slice(0, 4);
      if (!digits) {
        inputEl.value = '';
        forms[App.state.activeFolder][key] = '';
        refreshPreviewOnly();
        return;
      }
      if (digits.length === 3) digits = '0' + digits; // เช่น พิมพ์ 930 ➔ 09:30
      if (digits.length === 4) {
        const hh = Math.min(23, parseInt(digits.slice(0, 2), 10));
        const mm = Math.min(59, parseInt(digits.slice(2, 4), 10));
        const normalized = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        inputEl.value = normalized;
        forms[App.state.activeFolder][key] = normalized;
        refreshPreviewOnly();
      }
    },
    onInvestigatorInput(val) {
      forms[App.state.activeFolder].investigator = val;
      refreshPreviewOnly();
      const box = document.getElementById('investigator-suggestions');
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
          if (cleanQ) {
            return stripRank(name).includes(cleanQ) || name.includes(rawQ);
          }
          return name.includes(rawQ);
        });

      if (!matches.length || (matches.length === 1 && matches[0].name === rawQ)) {
        box.innerHTML = '';
        box.classList.add('hidden');
        return;
      }

      box.innerHTML = matches.slice(0, 10).map(({ name, idx }) => `
        <button type="button" onclick="App.incident.selectInvestigator(${idx})"
          class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-amber-500/40 bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 transition text-left">
          👮 ${App.escapeHtml(name)}
        </button>
      `).join('');
      box.classList.remove('hidden');
    },
  selectInvestigator(idx) {
      const name = INVESTIGATORS[idx];
      if (!name) return;
      forms[App.state.activeFolder].investigator = name;
      const input = document.getElementById('investigator-input');
      if (input) input.value = name;
      const box = document.getElementById('investigator-suggestions');
      if (box) {
        box.innerHTML = '';
        box.classList.add('hidden');
      }
      refreshPreviewOnly();
    },
   onDetectiveInput(val) {
      forms[App.state.activeFolder].detective = val;
      refreshPreviewOnly();
      const box = document.getElementById('detective-suggestions');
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
          if (cleanQ) {
            return stripRank(name).includes(cleanQ) || name.includes(rawQ);
          }
          return name.includes(rawQ);
        });

      if (!matches.length || (matches.length === 1 && matches[0].name === rawQ)) {
        box.innerHTML = '';
        box.classList.add('hidden');
        return;
      }

      box.innerHTML = matches.slice(0, 10).map(({ name, idx }) => `
        <button type="button" onclick="App.incident.selectDetective(${idx})"
          class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-amber-500/40 bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 transition text-left">
          🕵️ ${App.escapeHtml(name)}
        </button>
      `).join('');
      box.classList.remove('hidden');
    },
    selectDetective(idx) {
      const name = DETECTIVES[idx];
      if (!name) return;
      const currentVal = forms[App.state.activeFolder].detective || '';
      const { picked } = parseDetectiveInput(currentVal);
      if (!picked.includes(name)) picked.push(name);
      const finalVal = picked.join(', ');

      forms[App.state.activeFolder].detective = finalVal;
      const input = document.getElementById('detective-input');
      if (input) {
        input.value = finalVal;
        input.focus();
        input.setSelectionRange(finalVal.length, finalVal.length);
      }
      const box = document.getElementById('detective-suggestions');
      if (box) {
        box.innerHTML = '';
        box.classList.add('hidden');
      }
      refreshPreviewOnly();
    },
  setType(val) {
      const folder = App.state.activeFolder;
      const f = forms[folder];
      if (folder === '111') {
        const parts = String(f.type || '').split(',').map(s => s.trim()).filter(Boolean);
        if (val === 'ทำให้เสียทรัพย์') {
          const idx = parts.indexOf('ทำให้เสียทรัพย์');
          if (idx >= 0) parts.splice(idx, 1);
          else parts.push('ทำให้เสียทรัพย์');
          f.type = parts.join(', ');
        } else {
          const hasDamaged = parts.includes('ทำให้เสียทรัพย์');
          f.type = hasDamaged ? `${val}, ทำให้เสียทรัพย์` : val;
        }
      } else {
        f.type = val;
      }
      f.isSaved = false;
      render();
    },
   setNow(kind) {
      const f = forms[App.state.activeFolder];
      f[kind + 'Date'] = App.getTodayIso();
      f[kind + 'Time'] = App.getNowTime();
      f.isSaved = false;
      render();
    },
    toggleContinuousTime() {
      const f = forms[App.state.activeFolder];
      f.isContinuousTime = !f.isContinuousTime;
      if (f.isContinuousTime && !f.incidentEndDate) {
        f.incidentEndDate = App.getTodayIso();
      }
      f.isSaved = false;
      render();
    },
  updateAddr(prefix, key, val, inputEl) {
      const f = forms[App.state.activeFolder];
      const addr = prefix === 'location' ? f.location : f.victim.address;
      const prevVal = String(addr[key] || '');
      addr[key] = val;

      // เมื่อลบข้อความในช่อง ซอย / ถนน / ตำบล จนว่าง ให้ล้างช่องที่เชื่อมกันออกด้วย
      // (ไม่ลบช่อง สถานที่/บ้านเลขที่ และคงค่า อ.เมือง จ.นครศรีธรรมราช ไว้)
      const linkedKeys = ['soi', 'road', 'tambon'];
      if (linkedKeys.includes(key) && prevVal.trim() !== '' && String(val || '').trim() === '') {
        linkedKeys.forEach(k => {
          if (k === key) return;
          addr[k] = '';
          const el = document.getElementById(`addr-${prefix}-${k}`);
          if (el) el.value = '';
        });

        // หากก่อนหน้าเป็นพื้นที่ กทม. ให้คืนค่า อ.เมือง จ.นครศรีธรรมราช กลับมาเหมือนเดิม
        if (addr.province === 'กทม.' || String(addr.amphoe || '').includes('เขต')) {
          addr.amphoe = 'เมือง';
          addr.province = 'นครศรีธรรมราช';
          const aEl = document.getElementById(`addr-${prefix}-amphoe`);
          const pEl = document.getElementById(`addr-${prefix}-province`);
          if (aEl) {
            aEl.value = 'เมือง';
            aEl.classList.add('addr-default-value');
          }
          if (pEl) {
            pEl.value = 'นครศรีธรรมราช';
            pEl.classList.add('addr-default-value');
          }
        }
      }

      // สลับสีข้อความเหลืองเมื่อตรงกับค่าเริ่มต้น (เมือง / นครศรีธรรมราช)
      const defaultMap = { amphoe: 'เมือง', province: 'นครศรีธรรมราช' };
      const targetEl = inputEl || document.getElementById(`addr-${prefix}-${key}`);
      if (targetEl && defaultMap[key]) {
        targetEl.classList.toggle('addr-default-value', String(val || '').trim() === defaultMap[key]);
      }

    // เมื่อพิมพ์คำว่า แขวง หรือ เขต ให้เติม กทม. ในช่องจังหวัดอัตโนมัติ
      if (key === 'tambon' || key === 'amphoe') {
        const isBkk = (addr.tambon || '').includes('แขวง') || (addr.amphoe || '').includes('เขต');
        if (isBkk && addr.province !== 'กทม.') {
          addr.province = 'กทม.';
          const provEl = document.getElementById(`addr-${prefix}-province`);
          if (provEl) {
            provEl.value = 'กทม.';
            provEl.classList.remove('addr-default-value');
          }
        }
       if (key === 'tambon') {
          App.incident.renderTambonSuggest(prefix, val);
        } else {
          App.incident.renderBkkSuggest(prefix, key, val);
        }
      } else if (key === 'soi' || key === 'road') {
        App.incident.renderLocalSuggest(prefix, key, val);
      }
      refreshPreviewOnly();
    },
   getSuggestBox() {
      let box = document.getElementById('global-addr-suggest');
      if (!box) {
        box = document.createElement('div');
        box.id = 'global-addr-suggest';
        box.className = 'hidden fixed left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-[9999] max-h-52 overflow-y-auto backdrop-blur-md rounded-2xl border-2 border-amber-500/60 app-surface p-2.5 space-y-1.5 shadow-2xl';
        document.body.appendChild(box);
        if (window.visualViewport && !window._addrSuggestVpBound) {
          window._addrSuggestVpBound = true;
          const syncPos = () => {
            const el = document.getElementById('global-addr-suggest');
            if (el && !el.classList.contains('hidden')) {
              App.incident.positionSuggestBox(el);
            }
          };
          window.visualViewport.addEventListener('scroll', syncPos);
          window.visualViewport.addEventListener('resize', syncPos);
        }
      }
      return box;
    },
    positionSuggestBox(box) {
      if (!box) return;
      const vpTop = window.visualViewport ? window.visualViewport.offsetTop : 0;
      box.style.top = `${Math.round(vpTop + 56)}px`;
    },
    renderLocalSuggest(prefix, key, val) {
      const box = App.incident.getSuggestBox();
      if (!box) return;

      const q = String(val || '').trim().replace(/^(ซอย|ซ\.|ถนน|ถ\.)\s*/g, '').toLowerCase();
      if (q.length < 2) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      const norm = (s) => String(s || '').trim();
      const seen = new Set();
      const results = [];

      const pushItem = (item, fromHistory) => {
        const soi = key === 'road' ? '' : norm(item.soi);
        const road = norm(item.road);
        const tambon = norm(item.tambon);
        const amphoe = norm(item.amphoe) || 'เมือง';
        const province = norm(item.province) || 'นครศรีธรรมราช';

        if (key === 'soi' && !soi) return;
        if (key === 'road' && !road) return;
        if (!tambon && !road) return;

        const targetText = (key === 'soi' ? soi : road).toLowerCase();
        if (!targetText.includes(q)) return;

        const dedupeKey = `${soi}|${road}|${tambon}|${amphoe}|${province}`.toLowerCase();
        if (seen.has(dedupeKey)) return;
        seen.add(dedupeKey);

        results.push({
          soi, road, tambon, amphoe, province,
          fromHistory,
          exact: targetText === q,
          starts: targetText.startsWith(q)
        });
      };

      // 1. ดึงจากประวัติคดีเก่าก่อนเสมอ
      const cases = App.state?.cases || [];
      for (let i = cases.length - 1; i >= 0; i--) {
        const c = cases[i];
        if (c?.location) pushItem(c.location, true);
        if (c?.victim?.address) pushItem(c.victim.address, true);
      }

      // 2. ตามด้วยฐานข้อมูลถนน/ซอยหลักในเขตเทศบาลนครนครศรีฯ
      (App.NAKHON_AREAS || []).forEach(item => pushItem(item, false));

      results.sort((a, b) =>
        (Number(b.fromHistory) - Number(a.fromHistory)) ||
        (Number(b.exact) - Number(a.exact)) ||
        (Number(b.starts) - Number(a.starts))
      );

      const top = results.slice(0, 6);
      if (!top.length) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      App.incident._suggestCache = App.incident._suggestCache || {};
      App.incident._suggestCache[prefix] = top;

      const formatLabel = (it) => {
        const parts = [];
        if (it.soi) parts.push(it.soi.startsWith('ซ.') ? it.soi : `ซ.${it.soi}`);
        if (it.road) parts.push(it.road.startsWith('ถ.') ? it.road : `ถ.${it.road}`);
        if (it.tambon) parts.push(it.tambon.includes('แขวง') ? it.tambon : `ต.${it.tambon}`);
        if (it.amphoe) parts.push(it.amphoe.includes('เขต') ? it.amphoe : `อ.${it.amphoe}`);
        if (it.province) parts.push(/^(กทม\.?|กรุงเทพ)/.test(it.province) ? it.province : `จ.${it.province}`);
        return parts.join(' ');
      };

      box.innerHTML = `
        <div class="flex items-center justify-between px-1 pb-1 text-[11px] app-muted">
          <span>📍 แนะนำ${key === 'soi' ? 'ซอย' : 'ถนน'} (แตะเพื่อเติมอัตโนมัติ)</span>
          <button type="button" onclick="App.incident.hideBkkSuggest('${prefix}')" class="px-1.5 py-0.5 rounded hover:bg-slate-500/20">✕</button>
        </div>
        <div class="flex flex-col gap-1">
          ${top.map((item, idx) => `
            <button type="button"
              onmousedown="event.preventDefault()"
              onclick="App.incident.pickLocalArea('${prefix}', ${idx})"
              class="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold border transition active:scale-[0.99] flex items-center justify-between gap-2 ${item.fromHistory
                ? 'border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20'
                : 'border-amber-500/25 bg-amber-500/10 hover:bg-amber-500/20'}">
              <span class="truncate">${App.escapeHtml(formatLabel(item))}</span>
              <span class="text-[10px] shrink-0 px-1.5 py-0.5 rounded ${item.fromHistory ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}">
                ${item.fromHistory ? 'คดีเก่า' : 'พื้นที่หลัก'}
              </span>
            </button>
          `).join('')}
        </div>
      `;
     App.incident.positionSuggestBox(box);
      box.classList.remove('hidden');
    },
    pickLocalArea(prefix, idx) {
      const item = App.incident._suggestCache?.[prefix]?.[idx];
      if (!item) return;

      const f = forms[App.state.activeFolder];
      const addr = prefix === 'location' ? f.location : f.victim.address;

      if (item.soi) addr.soi = item.soi;
      if (item.road) addr.road = item.road;
      if (item.tambon) addr.tambon = item.tambon;
      if (item.amphoe) addr.amphoe = item.amphoe;
      if (item.province) addr.province = item.province;

      const defaultMap = { amphoe: 'เมือง', province: 'นครศรีธรรมราช' };
      ['soi', 'road', 'tambon', 'amphoe', 'province'].forEach(k => {
        const el = document.getElementById(`addr-${prefix}-${k}`);
        if (el) {
          el.value = addr[k] || '';
          if (defaultMap[k]) {
            el.classList.toggle('addr-default-value', String(el.value).trim() === defaultMap[k]);
          }
        }
      });

      App.incident.hideBkkSuggest(prefix);
      refreshPreviewOnly();
    },
   renderTambonSuggest(prefix, val) {
      const box = App.incident.getSuggestBox();
      if (!box) return;

      const q = String(val || '').trim().replace(/^(แขวง|ตำบล|ต\.)\s*/g, '').toLowerCase();
      if (q.length < 2) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      const norm = (s) => String(s || '').trim();
      const seen = new Set();
      const results = [];

      const pushTambon = (tambonRaw, amphoeRaw, provinceRaw, source) => {
        const tambon = norm(tambonRaw);
        if (!tambon) return;
        const amphoe = norm(amphoeRaw) || 'เมือง';
        const province = norm(provinceRaw) || 'นครศรีธรรมราช';

        const cleanT = tambon.replace(/^(แขวง|ตำบล|ต\.)\s*/g, '').toLowerCase();
        if (!cleanT.includes(q)) return;

        const dedupeKey = `${cleanT}|${amphoe.replace(/^(เขต|อำเภอ|อ\.)\s*/g, '')}|${province}`.toLowerCase();
        if (seen.has(dedupeKey)) return;
        seen.add(dedupeKey);

        results.push({
          soi: '',
          road: '',
          tambon,
          amphoe,
          province,
          source,
          exact: cleanT === q,
          starts: cleanT.startsWith(q)
        });
      };

      // 1. ดึงเฉพาะ ต. อ. จ. จากประวัติคดีเก่า (ไม่เอาชื่อซอยและถนน)
      const cases = App.state?.cases || [];
      for (let i = cases.length - 1; i >= 0; i--) {
        const c = cases[i];
        if (c?.location?.tambon) pushTambon(c.location.tambon, c.location.amphoe, c.location.province, 'history');
        if (c?.victim?.address?.tambon) pushTambon(c.victim.address.tambon, c.victim.address.amphoe, c.victim.address.province, 'history');
      }

      // 2. ตำบลทั้งหมดใน อ.เมือง จ.นครศรีธรรมราช และจากฐานข้อมูลพื้นที่หลัก (ตัดชื่อถนนออก)
      const mueangTambons = [
        'ในเมือง', 'ท่าวัง', 'คลัง', 'โพธิ์เสด็จ', 'ปากนคร', 'ปากพูน',
        'ท่าซัก', 'ท่าเรือ', 'ท่างิ้ว', 'ท่าไร่', 'นาเคียน', 'นาทราย',
        'บางจาก', 'ไชยมนตรี', 'มะม่วงสองต้น', 'กำแพงเซา'
      ];
      mueangTambons.forEach(t => pushTambon(t, 'เมือง', 'นครศรีธรรมราช', 'local'));
      (App.NAKHON_AREAS || []).forEach(item => {
        if (item.tambon) pushTambon(item.tambon, item.amphoe, item.province, 'local');
      });

      // 3. แขวง/เขต กทม.
      if (App.BKK_AREAS) {
        for (const [amphoe, subList] of Object.entries(App.BKK_AREAS)) {
          for (const t of subList) {
            pushTambon(`แขวง${t}`, `เขต${amphoe}`, 'กทม.', 'bkk');
          }
        }
      }

      const priority = { history: 3, local: 2, bkk: 1 };
      results.sort((a, b) =>
        (priority[b.source] - priority[a.source]) ||
        (Number(b.exact) - Number(a.exact)) ||
        (Number(b.starts) - Number(a.starts))
      );

      const top = results.slice(0, 6);
      if (!top.length) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      App.incident._suggestCache = App.incident._suggestCache || {};
      App.incident._suggestCache[prefix] = top;

      const formatLabel = (it) => {
        const t = it.tambon.includes('แขวง') ? it.tambon : `ต.${it.tambon}`;
        const a = it.amphoe.includes('เขต') ? it.amphoe : `อ.${it.amphoe}`;
        const p = /^(กทม\.?|กรุงเทพ)/.test(it.province) ? it.province : `จ.${it.province}`;
        return `${t} ${a} ${p}`;
      };

      box.innerHTML = `
        <div class="flex items-center justify-between px-1 pb-1 text-[11px] app-muted">
          <span>📍 แนะนำตำบล/แขวง (แตะเพื่อเติมอัตโนมัติ)</span>
          <button type="button" onclick="App.incident.hideBkkSuggest()" class="px-1.5 py-0.5 rounded hover:bg-slate-500/20">✕</button>
        </div>
        <div class="flex flex-col gap-1">
          ${top.map((item, idx) => `
            <button type="button"
              onmousedown="event.preventDefault()"
              onclick="App.incident.pickLocalArea('${prefix}', ${idx})"
              class="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold border transition active:scale-[0.99] flex items-center justify-between gap-2 ${item.source === 'history'
                ? 'border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20'
                : 'border-amber-500/25 bg-amber-500/10 hover:bg-amber-500/20'}">
              <span class="truncate">${App.escapeHtml(formatLabel(item))}</span>
              <span class="text-[10px] shrink-0 px-1.5 py-0.5 rounded ${item.source === 'history' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}">
                ${item.source === 'history' ? 'คดีเก่า' : item.source === 'bkk' ? 'กทม.' : 'พื้นที่หลัก'}
              </span>
            </button>
          `).join('')}
        </div>
      `;
      App.incident.positionSuggestBox(box);
      box.classList.remove('hidden');
    },
    renderBkkSuggest(prefix, key, val) {
      const box = App.incident.getSuggestBox();
      if (!box || !App.BKK_AREAS) return;

      const q = String(val || '').trim().replace(/^(แขวง|เขต|ต\.|อ\.)\s*/g, '');
      if (q.length < 2) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      const matches = [];
      if (key === 'tambon') {
        for (const [amphoe, subList] of Object.entries(App.BKK_AREAS)) {
          for (const tambon of subList) {
            if (tambon.includes(q)) {
              matches.push({ tambon, amphoe, exact: tambon === q });
            }
          }
        }
      } else if (key === 'amphoe') {
        for (const amphoe of Object.keys(App.BKK_AREAS)) {
          if (amphoe.includes(q)) {
            matches.push({ tambon: '', amphoe, exact: amphoe === q });
          }
        }
      }

      matches.sort((a, b) => Number(b.exact) - Number(a.exact));
      const top = matches.slice(0, 6);

      if (!top.length) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      box.innerHTML = `
        <div class="flex items-center justify-between px-1 pb-1 text-[11px] app-muted">
          <span>📍 แนะนำพื้นที่ กทม. (แตะเพื่อเติมอัตโนมัติ)</span>
          <button type="button" onclick="App.incident.hideBkkSuggest('${prefix}')" class="px-1.5 py-0.5 rounded hover:bg-slate-500/20">✕</button>
        </div>
        <div class="flex flex-col gap-1">
          ${top.map(item => `
          <button type="button"
              onmousedown="event.preventDefault()"
              onclick="App.incident.pickBkkArea('${prefix}','${item.tambon}','${item.amphoe}')"
              class="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold border border-amber-500/25 bg-amber-500/10 hover:bg-amber-500/20 active:scale-[0.99] transition flex items-center justify-between gap-2">
              <span class="truncate">${item.tambon ? `แขวง${item.tambon} • เขต${item.amphoe} กทม.` : `เขต${item.amphoe} • กทม.`}</span>
              <span class="text-[10px] text-amber-400 shrink-0">เลือก</span>
            </button>
          `).join('')}
        </div>
      `;
      App.incident.positionSuggestBox(box);
      box.classList.remove('hidden');
    },
    pickBkkArea(prefix, tambon, amphoe) {
      const f = forms[App.state.activeFolder];
      const addr = prefix === 'location' ? f.location : f.victim.address;

      if (tambon) {
        addr.tambon = `แขวง${tambon}`;
      } else if (addr.tambon && App.BKK_AREAS?.[amphoe]) {
        const cleanT = addr.tambon.trim().replace(/^(แขวง|ต\.)\s*/g, '');
        if (App.BKK_AREAS[amphoe].includes(cleanT)) {
          addr.tambon = `แขวง${cleanT}`;
        }
      }
      addr.amphoe = `เขต${amphoe}`;
      addr.province = 'กทม.';

      const tEl = document.getElementById(`addr-${prefix}-tambon`);
      const aEl = document.getElementById(`addr-${prefix}-amphoe`);
      const pEl = document.getElementById(`addr-${prefix}-province`);
      if (tEl) tEl.value = addr.tambon || '';
      if (aEl) {
        aEl.value = addr.amphoe;
        aEl.classList.remove('addr-default-value');
      }
      if (pEl) {
        pEl.value = addr.province;
        pEl.classList.remove('addr-default-value');
      }

      App.incident.hideBkkSuggest(prefix);
      refreshPreviewOnly();
    },
   hideBkkSuggest() {
      const box = document.getElementById('global-addr-suggest');
      if (box) {
        box.classList.add('hidden');
        box.innerHTML = '';
      }
    },
  updateVictim(key, val) {
      forms[App.state.activeFolder].victim[key] = val;
      refreshPreviewOnly();
    },
    copyLocationToVictim() {
      const f = forms[App.state.activeFolder];
      f.victim.address = structuredClone(f.location);
      const defaultMap = { amphoe: 'เมือง', province: 'นครศรีธรรมราช' };
      const keys = ['house', 'road', 'soi', 'moo', 'tambon', 'amphoe', 'province'];
      let updatedDom = false;
      keys.forEach(key => {
        const el = document.getElementById(`addr-victim-${key}`);
        if (el) {
          el.value = f.victim.address[key] || '';
          if (defaultMap[key]) {
            el.classList.toggle('addr-default-value', String(el.value).trim() === defaultMap[key]);
          }
          updatedDom = true;
        }
      });
      if (updatedDom) {
        refreshPreviewOnly();
      } else {
        f.isSaved = false;
        render();
      }
      App.showToast('เติมที่อยู่เดียวกับที่เกิดเหตุแล้ว');
    },
     updateFinder(key, val) {
      forms[App.state.activeFolder].finder[key] = val;
      refreshPreviewOnly();
    },
    updateReporter(key, val) {
      forms[App.state.activeFolder].reporter[key] = val;
      refreshPreviewOnly();
    },
    onPhoneInput(target, inputEl) {
      const digits = String(inputEl.value || '').replace(/\D/g, '').slice(0, 10);
      const formatted = digits.length > 3
        ? `${digits.slice(0, 3)}-${digits.slice(3)}`
        : digits;
      inputEl.value = formatted;
      const f = forms[App.state.activeFolder];
      if (target === 'finder') f.finder.phone = formatted;
      else if (target === 'reporter') f.reporter.phone = formatted;
      else f.victim.phone = formatted;
      refreshPreviewOnly();
    },
    updateArray(arrKey, idx, val) {
      forms[App.state.activeFolder][arrKey][idx] = val;
      refreshPreviewOnly();
    },
    updateRow(arrKey, idx, field, val) {
      forms[App.state.activeFolder][arrKey][idx][field] = val;
      refreshPreviewOnly();
    },
  addRow(arrKey) {
      const f = forms[App.state.activeFolder];
      if (arrKey === 'suspects') f.suspects.push({ name: '', age: '', weapon: '', vehicle: '' });
      if (arrKey === 'witnesses') f.witnesses.push({ name: '', age: '', contact: '' });
     if (arrKey === 'items') f.items.push('');
      if (arrKey === 'damagedItems') f.damagedItems.push('');
      if (arrKey === 'injuries') f.injuries.push('');
      f.isSaved = false;
      render();
    },
    removeRow(arrKey, idx) {
      forms[App.state.activeFolder][arrKey].splice(idx, 1);
      forms[App.state.activeFolder].isSaved = false;
      render();
    },
   toggle241() {
      const f = forms[App.state.activeFolder];
      f.is241 = !f.is241;
      f.isSaved = false;
      render();
    },
    toggleUnknownSuspect() {
      const f = forms[App.state.activeFolder];
      f.unknownSuspect = !f.unknownSuspect;
      f.isSaved = false;
      render();
    },
       setCctv(val) {
      const f = forms[App.state.activeFolder];
      f.cctv = (f.cctv === val) ? '' : val;
      f.isSaved = false;
      render();
    },
        setWoundStatus(val) {
      const f = forms[App.state.activeFolder];
      f.woundStatus = val;
      f.isSaved = false;
      render();
    },
    setLostItemStatus(val) {
      const f = forms[App.state.activeFolder];
      f.lostItemStatus = val;
      if (val === 'มีทรัพย์สินสูญหาย' && (!Array.isArray(f.items) || f.items.length === 0)) {
        f.items = ['', '', ''];
      }
      f.isSaved = false;
      render();
    },
    setFamilyConsent(val) {
      const f = forms[App.state.activeFolder];
      f.familyConsent = val;
      f.isSaved = false;
      render();
    },
    saveCase() {
      const folder = App.state.activeFolder;
      const f = forms[folder];
      if (!f.type.trim() || !f.reportDate) {
        App.showToast('กรุณากรอกประเภทเหตุ และวันที่รับแจ้งให้ครบถ้วน', 'error');
        return;
      }

          const is241Like = (folder === '231' && !!f.is241) || folder === 'พบศพ';
      const payload = {
        id: f.savedId || ('case-' + Date.now()),
        folder,
        is241: is241Like,
        type: f.type.trim(),
        status: 'อยู่ระหว่างสืบสวน',
        incidentDate: f.incidentDate,
        incidentTime: f.incidentTime,
        isContinuousTime: !!f.isContinuousTime,
        incidentEndDate: f.isContinuousTime ? (f.incidentEndDate || '') : '',
        incidentEndTime: f.isContinuousTime ? (f.incidentEndTime || '') : '',
        reportDate: f.reportDate,
        reportTime: f.reportTime,
        location: structuredClone(f.location),
        investigator: f.investigator.trim(),
        detective: f.detective.trim(),
              victim: structuredClone(f.victim),
        finder: is241Like ? structuredClone(f.finder) : null,
        reporter: folder === 'คนหาย' ? structuredClone(f.reporter) : null,
                items: (folder === '111' && String(f.type || '').trim() === 'ทำให้เสียทรัพย์') || (folder === 'บุกรุก' && f.lostItemStatus !== 'มีทรัพย์สินสูญหาย') || folder === 'คนหาย'
          ? []
          : f.items.map(x => x.trim()).filter(Boolean),
        damagedItems: folder === '111' && String(f.type || '').includes('ทำให้เสียทรัพย์')
          ? (f.damagedItems || []).map(x => x.trim()).filter(Boolean)
          : [],
        lostItemStatus: folder === 'บุกรุก' ? (f.lostItemStatus || 'ไม่มีทรัพย์สินสูญหาย') : '',
        woundStatus: folder === 'พบศพ' ? (f.woundStatus || 'ไม่พบบาดแผล') : '',
        familyConsent: folder === 'พบศพ' ? (f.familyConsent || 'ญาติไม่ติดใจ') : '',
        doctorOpinion: folder === 'พบศพ' ? (f.doctorOpinion || '').trim() : '',
        doctorDeathHours: folder === 'พบศพ' ? (f.doctorDeathHours || '').trim() : '',
        injuries: (folder === 'พบศพ' && f.woundStatus !== 'พบบาดแผล') ? [] : f.injuries.map(x => x.trim()).filter(Boolean),
              details: f.details.trim(),
        motive: folder === 'คนหาย' ? (f.motive || '').trim() : '',
        bodyCondition: is241Like ? f.bodyCondition.trim() : '',
        unknownSuspect: (folder === 'พบศพ' || folder === 'คนหาย') ? false : f.unknownSuspect,
        suspects: (folder === 'พบศพ' || folder === 'คนหาย' || f.unknownSuspect) ? [] : f.suspects.filter(s => s.name.trim() || s.age.trim() || s.weapon.trim() || (s.vehicle || '').trim()),
        witnesses: folder === 'พบศพ' ? [] : f.witnesses.filter(w => w.name.trim() || w.contact.trim()),
        cctv: folder === 'พบศพ' ? '' : f.cctv,
        cctvNote: folder === 'พบศพ' ? '' : f.cctvNote.trim(),
        additionalInfo: (f.additionalInfo || '').trim()
      };
      if (folder === 'พบศพ' && payload.victim) payload.victim.phone = '';

           const curUser = App.state.currentUser;
      const actor = curUser && curUser.username
        ? { username: String(curUser.username).trim(), fullName: curUser.fullName || '', at: new Date().toISOString() }
        : null;

      const existingIdx = App.state.cases.findIndex(c => c.id === payload.id);
      if (existingIdx >= 0) {
        const oldCase = App.state.cases[existingIdx];
        payload.status = oldCase.status;
        payload.createdBy = oldCase.createdBy || null;
        payload.updatedBy = actor || oldCase.updatedBy || null;
        App.state.cases[existingIdx] = payload;
        App.showToast('อัปเดตข้อมูลคดีเรียบร้อยแล้ว');
      } else {
        payload.createdBy = actor;
        payload.updatedBy = null;
        App.state.cases.unshift(payload);
        App.showToast('บันทึกข้อมูลคดีใหม่สำเร็จ ปลดล็อกปุ่มคัดลอกแล้ว');
      }


     f.savedId = payload.id;
      f.isSaved = true;
      App.syncCase(payload);
      App.updateTotalBadge();
      render();

      const activeFolder = App.state.activeFolder;
      const noteLineText = buildLinePreview(activeFolder);
     const noteExtraText = String(f.additionalInfo || '').trim();
      const noteTitle = `บันทึกเหตุ ${f.type || activeFolder || ''}`.trim();
      openSaveToNotesModal(noteLineText, noteExtraText, noteTitle);
    },
    copyLine() {
      const folder = App.state.activeFolder;
      if (!forms[folder].isSaved) return;
      const text = buildLinePreview(folder);
      navigator.clipboard.writeText(text)
        .then(() => App.showToast('คัดลอกข้อความรายงาน LINE แล้ว'))
        .catch(() => App.showToast('ไม่สามารถคัดลอกได้ กรุณาคัดลอกจากกล่องพรีวิว', 'error'));
    },
  loadCaseForEdit(c) {
      if (!c) return;
      const folder = forms[c.folder] ? c.folder : '111';
      const base = createEmptyForm(folder);
      const parseObj = (val, fallback) => {
        if (typeof val === 'string') {
          try { return { ...fallback, ...JSON.parse(val) }; } catch { return { ...fallback }; }
        }
        return val && typeof val === 'object' ? { ...fallback, ...val } : { ...fallback };
      };
      const rawVictim = parseObj(c.victim, base.victim);
      const victimAddr = parseObj(rawVictim.address, base.victim.address);
      const items = Array.isArray(c.items) && c.items.length ? [...c.items] : base.items;
      const damagedItems = Array.isArray(c.damagedItems) && c.damagedItems.length ? [...c.damagedItems] : base.damagedItems;
      const injuries = Array.isArray(c.injuries) && c.injuries.length ? [...c.injuries] : base.injuries;
      const suspects = Array.isArray(c.suspects) && c.suspects.length
        ? c.suspects.map(s => ({ name: s.name || '', age: s.age || '', weapon: s.weapon || '', vehicle: s.vehicle || '' }))
        : base.suspects;
      const witnesses = Array.isArray(c.witnesses) && c.witnesses.length
        ? c.witnesses.map(w => ({ name: w.name || '', age: w.age || '', contact: w.contact || '' }))
        : base.witnesses;

      forms[folder] = {
        ...base,
        savedId: c.id,
        isSaved: true,
        is241: !!c.is241,
        type: c.type || '',
       incidentDate: c.incidentDate || '',
        incidentTime: c.incidentTime || '',
        isContinuousTime: !!(c.isContinuousTime || c.incidentEndDate || c.incidentEndTime),
        incidentEndDate: c.incidentEndDate || '',
        incidentEndTime: c.incidentEndTime || '',
        reportDate: c.reportDate || '',
        reportTime: c.reportTime || '',
        location: parseObj(c.location, base.location),
        investigator: c.investigator || '',
        detective: c.detective || '',
               victim: { ...rawVictim, address: victimAddr },
       finder: parseObj(c.finder, base.finder),
        reporter: parseObj(c.reporter, base.reporter),
        items,
        damagedItems,
        injuries,
        details: c.details || '',
        motive: c.motive || '',
        bodyCondition: c.bodyCondition || '',
        unknownSuspect: !!c.unknownSuspect,
              suspects,
        witnesses,
        cctv: c.cctv || '',
        cctvNote: c.cctvNote || '',
        woundStatus: c.woundStatus || ((c.injuries || []).length ? 'พบบาดแผล' : 'ไม่พบบาดแผล'),
        lostItemStatus: c.lostItemStatus || ((c.items || []).length ? 'มีทรัพย์สินสูญหาย' : 'ไม่มีทรัพย์สินสูญหาย'),
        familyConsent: c.familyConsent || 'ญาติไม่ติดใจ',
        doctorOpinion: c.doctorOpinion || '',
        doctorDeathHours: c.doctorDeathHours || '',
        additionalInfo: c.additionalInfo || ''
      };
      App.state.activeFolder = folder;
      App.switchTab('incident');
      App.showToast('โหลดข้อมูลคดีมาแก้ไขแล้ว แก้เสร็จกดบันทึกเพื่ออัปเดต', 'info');
    },
    resetForm() {
      const folder = App.state.activeFolder;
      forms[folder] = createEmptyForm(folder);
      render();
      App.showToast('ล้างฟอร์มเรียบร้อย พร้อมเริ่มเคสใหม่', 'info');
    }
  };
})();
