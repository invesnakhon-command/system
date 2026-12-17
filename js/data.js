window.App = window.App || {};

App.STORAGE_KEYS = {
  CASES: 'police_nst_cases_v2',
  SUSPECTS: 'police_nst_suspects_v2',
  REPORTS: 'police_nst_reports_v1',
  USERS: 'police_nst_users_v2',
  CONTACTS: 'police_nst_contacts_v1',
  CURRENT_USER: 'police_nst_current_user_v2',
  THEME: 'police_theme_mode'
};

App.state = {
  cases: [],
  suspects: [],
  reports: [],
  users: [],
  contacts: [],
  currentUser: null,
  activeTab: 'incident',
  activeFolder: '111',
  theme: 'dark',
  calYear: 2026,
  calMonth: 11, // 11 = ธันวาคม 2569
  selectedDate: null,
  workRole: 'investigator'
};

App.THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

App.THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

// คำนวณเวร ชป.1 / ชป.2 / ชป.3 อ้างอิง 1 ธ.ค. 2569 = ชป.1
App.getShiftForDate = function (year, monthIdx, day) {
  const anchor = Date.UTC(2026, 11, 1);
  const target = Date.UTC(year, monthIdx, day);
  const diffDays = Math.round((target - anchor) / 86400000);
  const idx = ((diffDays % 3) + 3) % 3;
  return idx + 1; // 1, 2, 3
};

App.getShiftFromIso = function (isoDate) {
  if (!isoDate) return 1;
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return 1;
  return App.getShiftForDate(y, m - 1, d);
};
App.formatThaiDate = function (isoDate, short = false) {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const monthName = short ? App.THAI_MONTHS_SHORT[m - 1] : App.THAI_MONTHS[m - 1];
  return `${d} ${monthName} ${y + 543}`;
};

App.getTodayIso = function () {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

App.getNowTime = function () {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

App.formatAddress = function (addr) {
  if (!addr) return '-';
  const parts = [];
  if (addr.house && addr.house.trim()) {
    const h = addr.house.trim();
    parts.push(/^[0-9๐-๙]/.test(h) ? `บ้านเลขที่ ${h}` : h);
  }
  if (addr.road) parts.push(`ถ.${addr.road}`);
  if (addr.soi) parts.push(`ซ.${addr.soi}`);
  if (addr.moo) parts.push(`ม.${addr.moo}`);
  if (addr.tambon && addr.tambon.trim()) {
    const t = addr.tambon.trim();
    parts.push(t.includes('แขวง') ? t : `ต.${t}`);
  }
  if (addr.amphoe && addr.amphoe.trim()) {
    const a = addr.amphoe.trim();
    parts.push(a.includes('เขต') ? a : `อ.${a}`);
  }
  if (addr.province && addr.province.trim()) {
    const p = addr.province.trim();
    parts.push(/^(กทม\.?|กรุงเทพ)/.test(p) ? p : `จ.${p}`);
  }
  return parts.length ? parts.join(' ') : '-';
};

App.escapeHtml = function (str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

App.showToast = function (msg, type = 'success') {
  const box = document.getElementById('toast-container');
  const el = document.createElement('div');
  const color = type === 'error'
    ? 'bg-red-600 text-white'
    : type === 'info'
      ? 'bg-blue-600 text-white'
      : 'bg-emerald-600 text-white';
  el.className = `${color} px-4 py-2.5 rounded-xl shadow-lg text-sm font-semibold pointer-events-auto transition-opacity`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 2400);
};

// ข้อมูลตัวอย่างเริ่มต้น (7 คดี + ผู้ต้องหา 3 ราย)
App.SEED_CASES = [
  {
    id: 'case-101', folder: '111', type: 'ลักทรัพย์', status: 'อยู่ระหว่างสืบสวน',
    incidentDate: '2026-12-01', incidentTime: '02:15',
    reportDate: '2026-12-01', reportTime: '07:30',
    location: { house: '112/4', road: 'ราชดำเนิน', soi: 'ท่าวัง 2', moo: '', tambon: 'ท่าวัง', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
    investigator: 'ร.ต.อ.สมชาย ใจดี', detective: 'ด.ต.ธีรยุทธฯ',
    victim: { name: 'นายสมศักดิ์ มั่นคง', age: '42', phone: '081-234-5678', address: { house: '112/4', road: 'ราชดำเนิน', soi: '', moo: '', tambon: 'ท่าวัง', amphoe: 'เมือง', province: 'นครศรีธรรมราช' } },
    items: ['รถจักรยานยนต์ ฮอนด้า เวฟ 110i สีแดง-ดำ', 'เงินสด 4,500 บาท'],
    details: 'คนร้ายอาศัยช่วงกลางดึกงัดประตูรั้วเข้ามาลักเอารถจักรยานยนต์ที่จอดไว้หน้าบ้านหลบหนีไป',
    suspects: [{ name: 'ชายไทยไม่ทราบชื่อ สวมเสื้อคลุมสีดำ', age: 'ประมาณ 25-30', weapon: '' }],
    unknownSuspect: false,
    cctv: 'มีกล้อง', cctvNote: 'กล้องหน้าปากซอยจับภาพเส้นทางหลบหนีได้'
  },
  {
    id: 'case-102', folder: '231', type: 'ด้วยอาวุธมีด', status: 'จับกุมแล้ว',
    incidentDate: '2026-12-01', incidentTime: '00:40',
    reportDate: '2026-12-01', reportTime: '01:05',
    location: { house: '', road: 'พัฒนาการคูขวาง', soi: '', moo: '', tambon: 'คลัง', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
    investigator: 'พ.ต.ต.วิชัย เก่งกล้า', detective: 'ด.ต.พิสิฐฯ',
    victim: { name: 'นายอนุชา ศรีสุข', age: '24', phone: '089-876-5432', address: { house: '55', road: '', soi: '', moo: '3', tambon: 'ปากนคร', amphoe: 'เมือง', province: 'นครศรีธรรมราช' } },
    injuries: ['แขนซ้ายถูกฟันยาว 8 ซม.', 'แผ่นหลังมีรอยถลอก'],
    details: 'มีปากเสียงกันหน้าร้านสะดวกซื้อ ก่อนผู้ก่อเหตุชักมีดพร้าฟันเข้าที่แขนซ้ายผู้เสียหายแล้วขี่รถหลบหนี',
    suspects: [{ name: 'นายเอก (ฉายา เอก คูขวาง)', age: '26', weapon: 'มีดพร้า' }],
    unknownSuspect: false,
    witnesses: [{ name: 'น.ส.กานดา พูนสุข', age: '22', contact: 'พนักงานร้านสะดวกซื้อ โทร 082-111-2233' }],
    cctv: 'มีกล้อง', cctvNote: 'กล้องหน้าร้านบันทึกเหตุการณ์ชัดเจน'
  },
  {
    id: 'case-103', folder: '111', type: 'ลักทรัพย์', status: 'อยู่ระหว่างสืบสวน',
    incidentDate: '2026-11-30', incidentTime: '14:20',
    reportDate: '2026-11-30', reportTime: '16:00',
    location: { house: '88/9', road: 'อ้อมค่ายวชิราวุธ', soi: '', moo: '5', tambon: 'ปากพูน', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
    investigator: 'ร.ต.อ.สมชาย ใจดี', detective: 'ด.ต.ธีรยุทธฯ',
    victim: { name: 'นางมาลี แสงทอง', age: '51', phone: '086-555-4433', address: { house: '88/9', road: 'อ้อมค่ายวชิราวุธ', soi: '', moo: '5', tambon: 'ปากพูน', amphoe: 'เมือง', province: 'นครศรีธรรมราช' } },
    items: ['โทรศัพท์มือถือ iPhone 15', 'เงินสด 8,000 บาท', 'สร้อยคอทองคำ 1 บาท'],
    details: 'คนร้ายงัดหน้าต่างหลังบ้านช่วงไม่มีคนอยู่ รื้อค้นทรัพย์สินในห้องนอน',
    suspects: [],
    unknownSuspect: true,
    cctv: 'ไม่มีกล้อง', cctvNote: 'บริเวณหลังบ้านเป็นสวนมืด ไม่มีกล้องวงจรปิด'
  },
  {
    id: 'case-104', folder: '111', type: 'วิ่งราวทรัพย์', status: 'จับกุมแล้ว',
    incidentDate: '2026-11-29', incidentTime: '19:10',
    reportDate: '2026-11-29', reportTime: '19:35',
    location: { house: '', road: 'ศรีปราชญ์', soi: '', moo: '', tambon: 'ท่าวัง', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
    investigator: 'ร.ต.ท.ณัฐพล รักชาติ', detective: 'ด.ต.พิสิฐฯ',
    victim: { name: 'น.ส.สุภาพร ใจงาม', age: '31', phone: '084-321-9876', address: { house: '19', road: 'ศรีปราชญ์', soi: '', moo: '', tambon: 'ท่าวัง', amphoe: 'เมือง', province: 'นครศรีธรรมราช' } },
    items: ['กระเป๋าสะพายข้าง', 'โทรศัพท์มือถือ Samsung', 'เงินสด 2,200 บาท'],
    details: 'คนร้ายขี่รถจักรยานยนต์ประกบด้านซ้ายแล้วกระชากกระเป๋าสะพายขณะผู้เสียหายเดินริมทาง',
    suspects: [{ name: 'นายบอย ท่าศาลา', age: '23', weapon: '' }],
    unknownSuspect: false,
    cctv: 'มีกล้อง', cctvNote: 'กล้องเทศบาลจับภาพทะเบียนรถได้บางส่วน'
  },
  {
    id: 'case-105', folder: '231', type: 'ด้วยของแข็ง', status: 'อยู่ระหว่างสืบสวน',
    incidentDate: '2026-11-28', incidentTime: '22:45',
    reportDate: '2026-11-28', reportTime: '23:20',
    location: { house: '', road: 'กะโรม', soi: 'วัดโพธิ์', moo: '1', tambon: 'โพธิ์เสด็จ', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
    investigator: 'พ.ต.ต.วิชัย เก่งกล้า', detective: 'ด.ต.ธีรยุทธฯ',
    victim: { name: 'นายธนกฤต ยอดเยี่ยม', age: '29', phone: '087-666-7788', address: { house: '44/1', road: 'กะโรม', soi: '', moo: '1', tambon: 'โพธิ์เสด็จ', amphoe: 'เมือง', province: 'นครศรีธรรมราช' } },
    injuries: ['ศีรษะแตกเย็บ 5 เข็ม'],
    details: 'กลุ่มวัยรุ่น 2 คนใช้ท่อนเหล็กตีศีรษะผู้เสียหายขณะจอดรถติดไฟแดงแล้วหลบหนีไปทางแยกเบญจมฯ',
    suspects: [],
    unknownSuspect: true,
    witnesses: [{ name: 'นายประเสริฐ ดีมาก', age: '45', contact: 'วิน จยย. ปากซอย' }],
    cctv: 'ไม่มีกล้อง', cctvNote: 'กล้องจุดใกล้เคียงชำรุด'
  },
  {
    id: 'case-106', folder: '111', type: 'ลักทรัพย์', status: 'อยู่ระหว่างสืบสวน',
    incidentDate: '2026-11-27', incidentTime: '03:30',
    reportDate: '2026-11-27', reportTime: '08:15',
    location: { house: '204', road: 'เทิดพระเกียรติ', soi: '', moo: '2', tambon: 'ปากนคร', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
    investigator: 'ร.ต.ท.ณัฐพล รักชาติ', detective: 'ด.ต.พิสิฐฯ',
    victim: { name: 'นายวิรัช ช่างไฟ', age: '47', phone: '083-999-1122', address: { house: '204', road: 'เทิดพระเกียรติ', soi: '', moo: '2', tambon: 'ปากนคร', amphoe: 'เมือง', province: 'นครศรีธรรมราช' } },
    items: ['สายไฟทองแดง 3 ม้วน', 'สว่านไฟฟ้าไร้สาย'],
    details: 'คนร้ายตัดรั้วลวดหนามเข้าไปลักสายไฟและเครื่องมือช่างในโกดังเก็บอุปกรณ์',
    suspects: [],
    unknownSuspect: true,
    cctv: 'ไม่มีกล้อง', cctvNote: 'โกดังไม่มีการติดตั้งกล้อง'
  },
  {
    id: 'case-107', folder: '111', type: 'ทำให้เสียทรัพย์', status: 'ปิดคดี',
    incidentDate: '2026-11-27', incidentTime: '11:00',
    reportDate: '2026-11-27', reportTime: '11:45',
    location: { house: '15/2', road: 'ยมราช', soi: '', moo: '', tambon: 'ในเมือง', amphoe: 'เมือง', province: 'นครศรีธรรมราช' },
    investigator: 'ร.ต.อ.สมชาย ใจดี', detective: 'ด.ต.ธีรยุทธฯ',
    victim: { name: 'น.ส.พรทิพย์ งามตา', age: '36', phone: '085-444-3322', address: { house: '15/2', road: 'ยมราช', soi: '', moo: '', tambon: 'ในเมือง', amphoe: 'เมือง', province: 'นครศรีธรรมราช' } },
    items: ['กระจกรถยนต์ด้านข้างแตก'],
    details: 'คนร้ายใช้ก้อนหินทุบกระจกรถยนต์ที่จอดริมถนนได้รับความเสียหาย',
    suspects: [{ name: 'นายโต้ง ในเมือง', age: '34', weapon: 'ก้อนหิน' }],
    unknownSuspect: false,
    cctv: 'มีกล้อง', cctvNote: 'กล้องหน้าร้านค้าข้างเคียงชัดเจน'
  }
];

App.SEED_SUSPECTS = [
  {
    id: 'sus-1', name: 'นายเอกชัย บุญมี', alias: 'เอก คูขวาง', age: '26',
    idCard: '1-8099-00412-34-1',
    address: '45/2 ถ.พัฒนาการคูขวาง ต.คลัง อ.เมือง จ.นครศรีธรรมราช',
    charge: 'ทำร้ายร่างกายผู้อื่นจนได้รับอันตรายแก่กาย',
    stolenProperty: '',
    arrestDate: '2026-12-01', arrestTeam: 'ชป.3',
    photoTr14: '', photoCurrent: ''
  },
  {
    id: 'sus-2', name: 'นายบอย ใจกล้า', alias: 'บอย ท่าศาลา', age: '23',
    idCard: '1-8011-00823-11-5',
    address: '109 ม.4 ต.โพธิ์เสด็จ อ.เมือง จ.นครศรีธรรมราช',
    charge: 'วิ่งราวทรัพย์โดยใช้ยานพาหนะ',
    stolenProperty: 'โทรศัพท์มือถือ, เงินสด',
    arrestDate: '2026-11-29', arrestTeam: 'ชป.1',
    photoTr14: '', photoCurrent: ''
  },
  {
    id: 'sus-3', name: 'นายสมปอง รักดี', alias: 'โต้ง ในเมือง', age: '34',
    idCard: '1-8099-00119-88-9',
    address: '12 ถ.ยมราช ต.ในเมือง อ.เมือง จ.นครศรีธรรมราช',
    charge: 'ลักทรัพย์ในเวลากลางคืน',
    stolenProperty: 'รถจักรยานยนต์, สายไฟทองแดง',
    arrestDate: '2026-11-27', arrestTeam: 'ชป.2',
    photoTr14: '', photoCurrent: ''
  }
];

App.loadData = function () {
  try {
    const rawCases = localStorage.getItem(App.STORAGE_KEYS.CASES);
    const parsedCases = rawCases ? JSON.parse(rawCases) : null;
    App.state.cases = Array.isArray(parsedCases) && parsedCases.length ? parsedCases : structuredClone(App.SEED_CASES);
  } catch {
    App.state.cases = structuredClone(App.SEED_CASES);
  }

  try {
    const rawSuspects = localStorage.getItem(App.STORAGE_KEYS.SUSPECTS);
    const parsedSuspects = rawSuspects ? JSON.parse(rawSuspects) : null;
    App.state.suspects = Array.isArray(parsedSuspects) && parsedSuspects.length ? parsedSuspects : structuredClone(App.SEED_SUSPECTS);
  } catch {
    App.state.suspects = structuredClone(App.SEED_SUSPECTS);
  }

 try {
    const rawReports = localStorage.getItem(App.STORAGE_KEYS.REPORTS);
    const parsedReports = rawReports ? JSON.parse(rawReports) : null;
    App.state.reports = Array.isArray(parsedReports) ? parsedReports : [];
  } catch {
    App.state.reports = [];
  }

    try {
    const rawUsers = localStorage.getItem(App.STORAGE_KEYS.USERS);
    const parsedUsers = rawUsers ? JSON.parse(rawUsers) : null;
    App.state.users = Array.isArray(parsedUsers) ? parsedUsers : [];
  } catch {
    App.state.users = [];
  }

  try {
    const rawContacts = localStorage.getItem(App.STORAGE_KEYS.CONTACTS);
    const parsedContacts = rawContacts ? JSON.parse(rawContacts) : null;
    App.state.contacts = Array.isArray(parsedContacts) ? parsedContacts : [];
  } catch {
    App.state.contacts = [];
  }

  try {
    const rawCur = localStorage.getItem(App.STORAGE_KEYS.CURRENT_USER);
    const parsedCur = rawCur ? JSON.parse(rawCur) : null;
    App.state.currentUser = parsedCur && parsedCur.username ? parsedCur : null;
  } catch {
    App.state.currentUser = null;
  }

  try {
    const savedTheme = localStorage.getItem(App.STORAGE_KEYS.THEME);
    App.state.theme = savedTheme === 'light' ? 'light' : 'dark';
  } catch {
    App.state.theme = 'dark';
  }
};
App.saveReports = function () {
  try {
    localStorage.setItem(App.STORAGE_KEYS.REPORTS, JSON.stringify(App.state.reports));
  } catch (e) {
    App.showToast('บันทึกประวัติการส่งมอบไม่สำเร็จ (พื้นที่เครื่องเต็ม)', 'error');
  }
};

App.saveCases = function () {
  try {
    localStorage.setItem(App.STORAGE_KEYS.CASES, JSON.stringify(App.state.cases));
  } catch (e) {
    App.showToast('บันทึกข้อมูลลงเครื่องไม่สำเร็จ (พื้นที่เต็ม)', 'error');
  }
};

App.saveSuspects = function () {
  try {
    localStorage.setItem(App.STORAGE_KEYS.SUSPECTS, JSON.stringify(App.state.suspects));
  } catch (e) {
    App.showToast('บันทึกประวัติผู้ต้องหาไม่สำเร็จ (พื้นที่เต็ม)', 'error');
  }
};
// วาง Web App URL ที่ได้จากการ Deploy Apps Script
App.API_URL = 'https://script.google.com/macros/s/AKfycbyeNUhGvIVbgEcxUSl3z4WZYw75i6fq-oSOZEwK3PGU2k1lC9I39qR9pXnfnVC-Ffj9/exec';

// ส่งข้อมูลไป Google Sheet (ใช้ text/plain เพื่อเลี่ยง CORS Preflight)
App.apiPost = async function (payload) {
  if (!App.API_URL || App.API_URL.includes('วาง_ID_ของคุณที่นี่')) return;
  try {
    const res = await fetch(App.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Sync failed');
  } catch (err) {
    console.error(err);
    App.showToast('บันทึกในเครื่องแล้ว แต่ซิงค์ Google Sheet ไม่สำเร็จ', 'error');
  }
};

// โหลดข้อมูลล่าสุดจาก Google Sheet ตอนเปิดเว็บ
App.syncFromSheet = async function (silent = false) {
  if (!App.API_URL || App.API_URL.includes('วาง_ID_ของคุณที่นี่')) return;
  try {
    const res = await fetch(App.API_URL);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);

    if (Array.isArray(json.cases) && json.cases.length > 0) {
      App.state.cases = json.cases;
      App.saveCases();
    }
    if (Array.isArray(json.suspects) && json.suspects.length > 0) {
      App.state.suspects = json.suspects;
      App.saveSuspects();
    }
    if (Array.isArray(json.contacts)) {
      App.state.contacts = json.contacts;
      App.saveContacts();
    }
   const localUsers = Array.isArray(App.state.users) ? App.state.users : [];
    const sheetUsers = Array.isArray(json.users) ? json.users : [];
    const cur = App.state.currentUser;

    // ใช้รายชื่อจากชีตเป็นหลัก และถ้าบัญชีที่ล็อกอินค้างไว้ในเครื่องยังไม่อยู่ในชีต ให้ซิงค์ขึ้นอัตโนมัติทันที
    const mergedUsers = sheetUsers.length > 0 ? [...sheetUsers] : [...localUsers];
    if (cur && cur.username) {
      const curKey = String(cur.username).trim();
      const existsInSheet = sheetUsers.some(u => String(u.username).trim() === curKey);
      if (!existsInSheet) {
        const localRec = localUsers.find(u => String(u.username).trim() === curKey) || {
          id: 'usr-' + curKey,
          username: curKey,
          fullName: cur.fullName || '',
          pinHash: '',
          createdAt: new Date().toISOString()
        };
        if (!mergedUsers.some(u => String(u.username).trim() === curKey)) {
          mergedUsers.push(localRec);
        }
        App.apiPost({ action: 'upsertUser', data: localRec });
      }
    }
    if (mergedUsers.length > 0) {
      App.state.users = mergedUsers;
      App.saveUsers();
    }

    App.updateTotalBadge();
    if (App.state.activeTab !== 'incident') {
      App.switchTab(App.state.activeTab);
    }
    if (!silent) App.showToast('ซิงค์ข้อมูลจาก Google Sheet ล่าสุดแล้ว');
  } catch (err) {
    console.error(err);
    if (!silent) App.showToast('ไม่สามารถดึงข้อมูลจาก Google Sheet ได้', 'error');
  }
};

App.syncCase = function (caseObj) {
  App.saveCases();
  return App.apiPost({ action: 'upsertCase', data: caseObj });
};

App.removeCaseFromSheet = function (id) {
  App.saveCases();
  return App.apiPost({ action: 'deleteCase', id });
};

App.syncSuspect = function (suspectObj) {
  App.saveSuspects();
  return App.apiPost({ action: 'upsertSuspect', data: suspectObj });
};

App.removeSuspectFromSheet = function (id) {
  App.saveSuspects();
  return App.apiPost({ action: 'deleteSuspect', id });
};

App.syncReport = function (reportObj) {
  App.saveReports();
};

App.removeReportFromSheet = function (id) {
  App.saveReports();
};

App.saveUsers = function () {
  try {
    localStorage.setItem(App.STORAGE_KEYS.USERS, JSON.stringify(App.state.users));
  } catch (e) {
    App.showToast('บันทึกข้อมูลผู้ใช้ไม่สำเร็จ', 'error');
  }
};

App.saveCurrentUser = function () {
  try {
    if (App.state.currentUser) {
      localStorage.setItem(App.STORAGE_KEYS.CURRENT_USER, JSON.stringify(App.state.currentUser));
    } else {
      localStorage.removeItem(App.STORAGE_KEYS.CURRENT_USER);
    }
  } catch {}
};

App.syncUser = function (userObj) {
  App.saveUsers();
  return App.apiPost({ action: 'upsertUser', data: userObj });
};

App.saveContacts = function () {
  try {
    localStorage.setItem(App.STORAGE_KEYS.CONTACTS, JSON.stringify(App.state.contacts || []));
  } catch {}
};

App.findContactByName = function (officerName) {
  if (!App.state.currentUser || !officerName) return null;
  const list = App.state.contacts || [];
  if (!list.length) return null;
  const stripRank = (s) => String(s || '')
    .trim()
    .replace(/^(ว่าที่\s*)?(พล\.?\s*ต\.?\s*[อทต]\.?|พ\.?\s*ต\.?\s*[อทต]\.?|ร\.?\s*ต\.?\s*[อทต]\.?|จ\.?\s*ส\.?\s*ต\.?|ด\.?\s*ต\.?|ส\.?\s*ต\.?\s*[อทต]\.?)\s*(หญิง\s*)?/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const target = stripRank(officerName);
  if (!target) return null;
  const targetFirst = target.split(' ')[0];
  return list.find(c => stripRank(c.name) === target)
    || list.find(c => targetFirst && stripRank(c.name).split(' ')[0] === targetFirst)
    || null;
};
window.App = window.App || {};
App.BKK_AREAS = {
  'พระนคร': ['พระบรมมหาราชวัง', 'วังบูรพาภิรมย์', 'วัดราชบพิธ', 'สำราญราษฎร์', 'ศาลเจ้าพ่อเสือ', 'เสาชิงช้า', 'บวรนิเวศ', 'ตลาดยอด', 'ชนะสงคราม', 'บ้านพานถม', 'บางขุนพรหม', 'วัดสามพระยา'],
  'ดุสิต': ['ดุสิต', 'วชิรพยาบาล', 'สวนจิตรลดา', 'สี่แยกมหานาค', 'ถนนนครไชยศรี'],
  'หนองจอก': ['กระทุ่มราย', 'หนองจอก', 'คลองสิบ', 'คลองสิบสอง', 'โคกแฝด', 'คู้ฝั่งเหนือ', 'ลำผักชี', 'ลำต้อยติ่ง'],
  'บางรัก': ['มหาพฤฒาราม', 'สีลม', 'สุริยวงศ์', 'บางรัก', 'สี่พระยา'],
  'บางเขน': ['อนุสาวรีย์', 'ท่าแร้ง'],
  'บางกะปิ': ['คลองจั่น', 'หัวหมาก'],
  'ปทุมวัน': ['รองเมือง', 'วังใหม่', 'ปทุมวัน', 'ลุมพินี'],
  'ป้อมปราบศัตรูพ่าย': ['ป้อมปราบ', 'วัดเทพศิรินทร์', 'คลองมหานาค', 'บ้านบาตร', 'วัดโสมนัส'],
  'พระโขนง': ['บางจาก', 'พระโขนงใต้'],
  'มีนบุรี': ['มีนบุรี', 'แสนแสบ'],
  'ลาดกระบัง': ['ลาดกระบัง', 'คลองสองต้นนุ่น', 'คลองสามประเวศ', 'ลำปลาทิว', 'ทับยาว', 'ขุมทอง'],
  'ยานนาวา': ['ช่องนนทรี', 'บางโพงพาง'],
  'สัมพันธวงศ์': ['จักรวรรดิ', 'สัมพันธวงศ์', 'ตลาดน้อย'],
  'พญาไท': ['สามเสนใน', 'พญาไท'],
  'ธนบุรี': ['วัดกัลยาณ์', 'หิรัญรูจี', 'บางยี่เรือ', 'บุคคโล', 'ตลาดพลู', 'ดาวคะนอง', 'สำเหร่'],
  'บางกอกใหญ่': ['วัดอรุณ', 'วัดท่าพระ'],
  'ห้วยขวาง': ['ห้วยขวาง', 'บางกะปิ', 'สามเสนนอก'],
  'คลองสาน': ['สมเด็จเจ้าพระยา', 'คลองสาน', 'บางลำภูล่าง', 'คลองต้นไทร'],
  'ตลิ่งชัน': ['คลองชักพระ', 'ตลิ่งชัน', 'ฉิมพลี', 'บางพรม', 'บางระมาด', 'บางเชือกหนัง'],
  'บางกอกน้อย': ['ศิริราช', 'บ้านช่างหล่อ', 'บางขุนนนท์', 'บางขุนศรี', 'อรุณอมรินทร์'],
  'บางขุนเทียน': ['ท่าข้าม', 'แสมดำ'],
  'ภาษีเจริญ': ['บางหว้า', 'บางด้วน', 'บางจาก', 'บางแวก', 'คลองขวาง', 'ปากคลองภาษีเจริญ', 'คูหาสวรรค์'],
  'หนองแขม': ['หนองแขม', 'หนองค้างพลู'],
  'ราษฎร์บูรณะ': ['ราษฎร์บูรณะ', 'บางปะกอก'],
  'บางพลัด': ['บางพลัด', 'บางอ้อ', 'บางบำหรุ', 'บางยี่ขัน'],
  'ดินแดง': ['ดินแดง', 'รัชดาภิเษก'],
  'บึงกุ่ม': ['คลองกุ่ม', 'นวมินทร์', 'นวลจันทร์'],
  'สาทร': ['ทุ่งวัดดอน', 'ยานนาวา', 'ทุ่งมหาเมฆ'],
  'บางซื่อ': ['บางซื่อ', 'วงศ์สว่าง'],
  'จตุจักร': ['ลาดยาว', 'เสนานิคม', 'จันทรเกษม', 'จอมพล', 'จตุจักร'],
  'บางคอแหลม': ['บางคอแหลม', 'วัดพระยาไกร', 'บางโคล่'],
  'ประเวศ': ['ประเวศ', 'หนองบอน', 'ดอกไม้'],
  'คลองเตย': ['คลองเตย', 'คลองตัน', 'พระโขนง'],
  'สวนหลวง': ['สวนหลวง', 'อ่อนนุช', 'พัฒนาการ'],
  'จอมทอง': ['บางขุนเทียน', 'บางค้อ', 'บางมด', 'จอมทอง'],
  'ดอนเมือง': ['สีกัน', 'ดอนเมือง', 'สนามบิน'],
  'ราชเทวี': ['ทุ่งพญาไท', 'ถนนพญาไท', 'ถนนเพชรบุรี', 'มักกะสัน'],
  'ลาดพร้าว': ['ลาดพร้าว', 'จรเข้บัว'],
  'วัฒนา': ['คลองเตยเหนือ', 'คลองตันเหนือ', 'พระโขนงเหนือ'],
  'บางแค': ['บางแค', 'บางแคเหนือ', 'บางไผ่', 'หลักสอง'],
  'หลักสี่': ['ทุ่งสองห้อง', 'ตลาดบางเขน'],
  'สายไหม': ['สายไหม', 'ออเงิน', 'คลองถนน'],
  'คันนายาว': ['คันนายาว', 'รามอินทรา'],
  'สะพานสูง': ['สะพานสูง', 'ราษฎร์พัฒนา', 'ทับช้าง'],
  'วังทองหลาง': ['วังทองหลาง', 'สะพานสอง', 'คลองเจ้าคุณสิงห์', 'พลับพลา'],
  'คลองสามวา': ['สามวาตะวันตก', 'สามวาตะวันออก', 'บางชัน', 'ทรายกองดิน', 'ทรายกองดินใต้'],
  'บางนา': ['บางนาเหนือ', 'บางนาใต้'],
  'ทวีวัฒนา': ['ทวีวัฒนา', 'ศาลาธรรมสพน์'],
  'ทุ่งครุ': ['บางมด', 'ทุ่งครุ'],
  'บางบอน': ['บางบอนเหนือ', 'บางบอนใต้', 'คลองบางพราน', 'คลองบางบอน']
};
