/** รายการหน้าจอทั้งหมด (ข้อ 1) + เส้นทาง URL + สิทธิ์ตามตำแหน่ง (ข้อ 2.1 / A-04) */
import { matchPath } from 'react-router-dom';
import type { Role } from '../types';

export interface ScreenDef {
  t: string;          // ชื่อหน้าจอ
  path?: string;      // เส้นทาง (ไม่มี = Modal/แผงที่เปิดบนหน้าอื่น)
  star?: boolean;     // ⭐ รอบแรก
  built?: boolean;    // ทำบางส่วนแล้ว (ไม่มี ⭐)
  auth?: boolean;     // หน้าก่อนเข้าสู่ระบบ
  r: Role[];          // ตำแหน่งที่เข้าได้
}
const ALL: Role[] = ['owner', 'sales', 'wh'], OS: Role[] = ['owner', 'sales'], OW: Role[] = ['owner', 'wh'], OO: Role[] = ['owner'], DR: Role[] = ['driver'];

export const SCREENS: Record<string, ScreenDef> = {
  'A-01': { t: 'เข้าสู่ระบบ', path: '/login', star: true, auth: true, r: [] },
  'A-02': { t: 'ลืมรหัสผ่าน / ตั้งรหัสผ่านใหม่ / ตั้งรหัสครั้งแรก', path: '/password', star: true, auth: true, r: [] },
  'A-03': { t: 'ข้อมูลของฉัน', path: '/me', r: [...ALL, 'driver'] },
  'A-04': { t: 'โครงหน้าหลักและเมนูตามตำแหน่ง', path: '/layout', star: true, r: ALL },
  'A-05': { t: 'หน้าแรก (Dashboard)', path: '/dashboard', star: true, r: ALL },
  'A-06': { t: 'แผงแจ้งเตือน', built: true, r: ALL },
  'A-07': { t: 'ผลการค้นหา', path: '/search', built: true, r: ALL },
  'A-08': { t: 'สถานะพิเศษของระบบ', path: '/states', built: true, r: ALL },
  'B-01': { t: 'ข้อมูลลูกค้า', path: '/customers', r: OS },
  'B-02': { t: 'รายการออเดอร์', path: '/orders', star: true, r: OS },
  'B-03': { t: 'สร้าง / แก้ไขใบเสนอราคา', path: '/quotes/edit', star: true, r: OS },
  'B-04': { t: 'ส่งเอกสารทางอีเมล', built: true, r: OS },
  'B-05': { t: 'รายละเอียดออเดอร์', path: '/orders/:id', star: true, r: OS },
  'B-06': { t: 'ยืนยันรับเงิน', star: true, r: OS },
  'B-07': { t: 'ยกเลิกเอกสาร / ใบลดหนี้ / คืนเงิน', star: true, r: OS },
  'B-08': { t: 'ยืนยันก่อนออกใบกำกับภาษี', star: true, r: OS },
  'B-09': { t: 'ใบเสร็จรับเงิน/ใบกำกับภาษี (A4)', path: '/docs/:no', star: true, r: OS },
  'B-10': { t: 'ใบส่งสินค้า (A4)', path: '/docs-dn', r: ALL },
  'B-11': { t: 'ใบลดหนี้ (A4)', path: '/docs-cn', r: OS },
  'B-12': { t: 'กระทบยอดเงินสดจากฝ่ายจัดส่ง', path: '/finance/cash', star: true, r: OS },
  'B-13': { t: 'งานติดตามเช็คและต้นฉบับเอกสารภาษี', path: '/finance/cheques', r: OS },
  'C-01': { t: 'สินค้าและสต็อก', path: '/products', star: true, r: ALL },
  'C-02': { t: 'Stock Card', path: '/products/:id/stock-card', r: OW },
  'C-03': { t: 'รับสินค้าเข้าคลัง', path: '/receiving', star: true, r: OW },
  'C-04': { t: 'ข้อมูลผู้ขาย', path: '/vendors', r: OW },
  'C-05': { t: 'จัดสรรสินค้าให้ยอดค้างส่ง', path: '/allocation', r: OW },
  'C-06': { t: 'ตรวจนับและปรับยอดสต็อก', path: '/stock-count', r: OW },
  'C-07': { t: 'เคลมและคลังชำรุด', path: '/claims', r: OW },
  'C-08': { t: 'จัดเตรียมสินค้าและคิวจัดส่ง', path: '/dispatch', r: OW },
  'C-09': { t: 'รับสินค้าคืนจากการส่งไม่สำเร็จ', r: OW },
  'C-10': { t: 'เอกสารสรุปสต็อกประจำเดือน (A4)', path: '/reports/monthly-stock', star: true, r: OW },
  'D-01': { t: 'คิวงานวันนี้', path: '/m/jobs', star: true, r: DR },
  'D-02': { t: 'ยืนยันส่งมอบ', path: '/m/deliver/:job', star: true, r: DR },
  'D-03': { t: 'บันทึกรับเงินงวดที่ 2', path: '/m/collect/:job', star: true, r: DR },
  'D-04': { t: 'บันทึกเคลม', path: '/m/claim', r: DR },
  'D-05': { t: 'เงินสดของฉัน', path: '/m/cash', built: true, r: DR },
  'D-06': { t: 'สถานะพิเศษบนมือถือ', path: '/m/states', built: true, r: DR },
  'E-01': { t: 'รายงาน', path: '/reports', star: true, r: ALL },
  'E-02': { t: 'รายการรออนุมัติ', path: '/approvals', r: OO },
  'E-03': { t: 'ตั้งค่าระบบ', path: '/settings', star: true, r: OO },
  'E-04': { t: 'จัดการผู้ใช้และสิทธิ์', path: '/users', r: OO },
  'E-05': { t: 'ประวัติการใช้งาน (Audit Log)', path: '/audit-log', r: OO },
  'E-06': { t: 'นำเข้าข้อมูลจาก Excel', path: '/import', r: OO },
};
export const STAR = Object.keys(SCREENS).filter((k) => SCREENS[k].star);
export const GROUPS: Record<string, string> = { A: 'A ส่วนกลาง', B: 'B งานขาย', C: 'C คลังสินค้า', D: 'D ฝ่ายจัดส่ง (มือถือ)', E: 'E เจ้าของและผู้ดูแลระบบ' };
/** หน้าที่ทำเสร็จแล้วในโค้ด (ที่เหลือแสดงหน้า "รอบถัดไป") */
export const IMPLEMENTED = new Set(['A-01', 'A-02', 'A-04', 'A-05', 'A-07', 'A-08', 'B-02', 'B-03', 'B-05', 'B-09', 'B-12', 'C-01', 'C-03', 'C-10', 'D-01', 'D-02', 'D-03', 'D-05', 'D-06', 'E-01', 'E-03']);

export const allowed = (code: string, role: Role) => {
  const s = SCREENS[code];
  return !!s && (!!s.auth || s.r.includes(role));
};
/** หารหัสหน้าจอจาก URL ปัจจุบัน (ใช้กับแถบ Mockup และการตรวจสิทธิ์) */
export function codeFromPath(pathname: string): string {
  // เส้นทางที่เจาะจงกว่าต้องมาก่อน
  const entries = Object.entries(SCREENS).filter(([, s]) => s.path)
    .sort((a, b) => (b[1].path!.split('/').length - a[1].path!.split('/').length) || (a[1].path!.includes(':') ? 1 : -1));
  for (const [code, s] of entries) if (matchPath({ path: s.path!, end: true }, pathname)) return code;
  return 'A-05';
}

export type MenuItem = { code: string; label: string; icon: string; badge?: number } | { sec: string };
/**
 * เมนูด้านข้าง: เหลือเฉพาะเมนูหลักที่ใช้ประจำ เพื่อให้ใช้งานง่าย (ไม่มีหัวข้อย่อย)
 * เมนูขั้นสูง/ใช้นาน ๆ ครั้งถูกตัดจากแถบข้าง แต่ยังเปิดได้จากแถบ Mockup ด้านบน:
 *   ผู้ขาย (C-04), จัดสรรสินค้า (C-05), ตรวจนับ (C-06), เคลม (C-07),
 *   เช็คและต้นฉบับ (B-13), ผู้ใช้ (E-04), นำเข้าข้อมูล (E-06), Audit Log (E-05)
 */
export const MENU: Record<Exclude<Role, 'driver'>, MenuItem[]> = {
  owner: [
    { code: 'A-05', label: 'หน้าแรก', icon: 'home' }, { code: 'B-02', label: 'ออเดอร์', icon: 'doc' }, { code: 'B-01', label: 'ลูกค้า', icon: 'users' },
    { code: 'C-01', label: 'สินค้าและสต็อก', icon: 'box' }, { code: 'C-03', label: 'รับสินค้า', icon: 'inbox' }, { code: 'C-08', label: 'จัดเตรียมและจัดส่ง', icon: 'truck' },
    { code: 'B-12', label: 'กระทบยอดเงินสด', icon: 'cash' }, { code: 'E-01', label: 'รายงาน', icon: 'chart' },
    { code: 'E-02', label: 'รออนุมัติ', icon: 'check', badge: 3 }, { code: 'E-03', label: 'ตั้งค่าระบบ', icon: 'sliders' },
  ],
  sales: [
    { code: 'A-05', label: 'หน้าแรก', icon: 'home' }, { code: 'B-02', label: 'ออเดอร์', icon: 'doc' }, { code: 'B-01', label: 'ลูกค้า', icon: 'users' },
    { code: 'B-12', label: 'กระทบยอดเงินสด', icon: 'cash' }, { code: 'E-01', label: 'รายงาน (ยอดขาย)', icon: 'chart' },
  ],
  wh: [
    { code: 'A-05', label: 'หน้าแรก', icon: 'home' }, { code: 'C-01', label: 'สินค้าและสต็อก', icon: 'box' }, { code: 'C-03', label: 'รับสินค้า', icon: 'inbox' },
    { code: 'C-08', label: 'จัดเตรียมและจัดส่ง', icon: 'truck' }, { code: 'E-01', label: 'รายงาน (สต็อก)', icon: 'chart' },
  ],
};
/** หน้าลูกที่ให้เมนูแม่เป็นสีที่เลือก */
export const PARENT: Record<string, string> = { 'B-03': 'B-02', 'B-05': 'B-02', 'B-09': 'B-02', 'C-10': 'E-01', 'C-02': 'C-01' };
